// Server BentukBadan: laman statik + akaun + bayaran ToyyibPay + kandungan premium.
// Tiada pakej luar diperlukan (Node 20+).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { createStore } from "./lib/store.mjs";
import { createToyyibPay } from "./lib/toyyibpay.mjs";
import { createMailer, resetEmail, welcomeEmail } from "./lib/mail.mjs";
import { FAIL, senaraiPakej, emelEbook, emelPesananDiterima, emelAdminPesananBaru } from "./lib/ebook.mjs";
import { RECIPES, publicRecipe } from "./content/recipes.mjs";
import { MODULES, publicModule } from "./content/modules.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SESSION_DAYS = 30;
const MAX_BODY = 16 * 1024;

export function loadConfig(env = process.env) {
  const production = env.NODE_ENV === "production";
  let sessionSecret = env.SESSION_SECRET;
  if (!sessionSecret) {
    if (production) throw new Error("SESSION_SECRET wajib ditetapkan dalam production.");
    sessionSecret = crypto.randomBytes(32).toString("hex");
    console.warn("[amaran] SESSION_SECRET tiada; sesi log masuk akan hilang bila server restart.");
  }
  const port = Number(env.PORT || 3000);
  const cfg = {
    port,
    baseUrl: (env.BASE_URL || `http://localhost:${port}`).replace(/\/+$/, ""),
    dataDir: env.DATA_DIR || path.join(HERE, "data"),
    lamanUtamaEbook: env.LAMAN_UTAMA === "ebook", // "/" terus ke laman jualan ebook
    sessionSecret,
    priceCents: Math.round(Number(env.PRICE_RM || 49) * 100),
    refundDays: Number(env.REFUND_DAYS ?? 14),
    trustProxy: env.TRUST_PROXY === "1",
    secureCookie: env.COOKIE_SECURE ? env.COOKIE_SECURE === "1" : production,
    toyyib: env.TOYYIBPAY_SECRET_KEY && env.TOYYIBPAY_CATEGORY_CODE ? {
      base: env.TOYYIBPAY_BASE || "https://dev.toyyibpay.com",
      secretKey: env.TOYYIBPAY_SECRET_KEY,
      categoryCode: env.TOYYIBPAY_CATEGORY_CODE,
    } : null,
    demoMode: env.DEMO_MODE === "1",
    mail: { apiKey: env.RESEND_API_KEY, from: env.MAIL_FROM, base: env.RESEND_BASE || "https://api.resend.com" },
    ebook: {
      pakej: senaraiPakej(env),
      bank: { nama: env.BANK_NAMA || "Maybank", akaun: env.BANK_NO_AKAUN || "165125151114", pemilik: env.BANK_NAMA_PEMILIK ?? "FADLIE BIN ZAMURI" },
      lampir: env.EBOOK_LAMPIR !== "0", // lampirkan PDF dalam e-mel (selain pautan muat turun)
      whatsapp: String(env.WHATSAPP_NO ?? "60128468912").replace(/\D/g, "").replace(/^0/, "60"),
      dir: env.EBOOK_DIR || path.join(HERE, "buku", "keluaran"),
    },
    adminEmails: String(env.ADMIN_EMAILS || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean),
  };
  if (cfg.toyyib && cfg.demoMode) cfg.demoMode = false; // gateway sebenar sentiasa diutamakan
  if (production && cfg.demoMode) throw new Error("DEMO_MODE tidak dibenarkan dalam production.");
  return cfg;
}

/* ---------- utiliti ---------- */
function hashPassword(pw, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(pw, salt, 64).toString("hex");
  return { salt, hash };
}
function verifyPassword(pw, salt, hash) {
  const a = crypto.scryptSync(pw, salt, 64);
  const b = Buffer.from(hash, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
const b64 = (s) => Buffer.from(s).toString("base64url");

function json(res, status, data, headers = {}) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers });
  res.end(JSON.stringify(data));
}
function redirect(res, to) { res.writeHead(303, { location: to, "cache-control": "no-store" }); res.end(); }

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(Object.assign(new Error("Badan permintaan terlalu besar"), { status: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}
async function readJson(req) {
  if (!(req.headers["content-type"] || "").startsWith("application/json"))
    throw Object.assign(new Error("Content-Type mesti application/json"), { status: 415 });
  try { return JSON.parse((await readBody(req)) || "{}"); }
  catch (e) { if (e.status) throw e; throw Object.assign(new Error("JSON tidak sah"), { status: 400 }); }
}
function parseCookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || "").split(";")) {
    const i = part.indexOf("="); if (i < 0) continue;
    out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

function rateLimiter(limit, windowMs) {
  const hits = new Map();
  return (key) => {
    const now = Date.now();
    const h = hits.get(key);
    if (!h || h.reset < now) { hits.set(key, { n: 1, reset: now + windowMs }); return true; }
    h.n += 1; return h.n <= limit;
  };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STATIC_TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon" };

/* ---------- app ---------- */
export function createApp(cfg, { fetchImpl = fetch } = {}) {
  const store = createStore(cfg.dataDir);
  const pay = cfg.toyyib ? createToyyibPay({ ...cfg.toyyib, fetchImpl }) : null;
  const mailer = createMailer({ ...cfg.mail, fetchImpl });
  const publicDir = path.join(HERE, "public");
  const loginLimit = rateLimiter(10, 15 * 60 * 1000);
  const registerLimit = rateLimiter(10, 60 * 60 * 1000);
  const forgotLimit = rateLimiter(5, 60 * 60 * 1000);
  const ebookLimit = rateLimiter(10, 60 * 60 * 1000);
  const EB = cfg.ebook;

  function sign(v) { return crypto.createHmac("sha256", cfg.sessionSecret).update(v).digest("base64url"); }
  // `sv` (versi sesi) dinaikkan bila kata laluan ditukar, jadi semua sesi lama terbatal.
  function sessionCookie(user) {
    const exp = Date.now() + SESSION_DAYS * 864e5;
    const v = `${b64(user.id)}.${user.sv || 0}.${exp}`;
    return `sid=${v}.${sign(v)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}${cfg.secureCookie ? "; Secure" : ""}`;
  }
  const clearCookie = `sid=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${cfg.secureCookie ? "; Secure" : ""}`;
  function currentUser(req) {
    const sid = parseCookies(req).sid; if (!sid) return null;
    const parts = sid.split("."); if (parts.length !== 4) return null;
    const [uid, sv, exp, sig] = parts;
    const expected = sign(`${uid}.${sv}.${exp}`);
    if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    if (Number(exp) < Date.now()) return null;
    const user = store.userById(Buffer.from(uid, "base64url").toString());
    return user && String(user.sv || 0) === sv ? user : null;
  }
  const clientIp = (req) => (cfg.trustProxy && String(req.headers["x-forwarded-for"] || "").split(",")[0].trim()) || req.socket.remoteAddress;
  const isAdmin = (u) => !!u && cfg.adminEmails.includes(u.email);
  const userView = (u) => u && { name: u.name, email: u.email, paid: !!u.paid, ...(isAdmin(u) ? { admin: true } : {}) };
  const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");

  function createResetLink(user) {
    const token = crypto.randomBytes(32).toString("base64url");
    store.updateUser(user, { resetHash: sha256(token), resetExp: Date.now() + 60 * 60 * 1000 });
    return `${cfg.baseUrl}/?reset=${token}`;
  }
  function sendMail(to, msg) {
    mailer.send({ to, ...msg }).catch((e) => console.error("[e-mel gagal]", e.message));
  }

  async function verifyOrder(order) {
    if (!order) return false;
    if (order.status === "paid") return true;
    // Pesanan yang dah dipulangkan wang / gagal tak dibuka semula oleh callback lewat.
    if (order.status !== "pending" || !pay || !order.billCode) return false;
    const paid = await pay.isBillPaid(order.billCode, { orderId: order.id, amountCents: order.amountCents });
    if (paid && store.markPaid(order)) {
      const user = store.userById(order.userId);
      if (user) sendMail(user.email, welcomeEmail({ name: user.name, link: `${cfg.baseUrl}/#panduan` }));
    }
    return paid;
  }

  /* ---------- Ebook ---------- */
  const TOKEN_HARI = 30, HAD_MUAT_TURUN = 30;
  const ebookView = ({ tokenHash, ...o }) => ({ ...o, pakejNama: EB.pakej[o.pakej]?.nama || o.pakej });

  // Jana pautan muat turun baharu (pautan lama terbatal) dan hantar ebook ke e-mel pembeli.
  async function kirimEbook(order) {
    const pakej = EB.pakej[order.pakej];
    const token = crypto.randomBytes(24).toString("base64url");
    store.updateEbook(order, { tokenHash: sha256(token), tokenExp: Date.now() + TOKEN_HARI * 864e5, muatTurun: 0 });
    const pautan = pakej.buku.map((b) => `${cfg.baseUrl}/muat-turun/${token}/${b}`);
    let emailed = false, error = null;
    try {
      emailed = await mailer.send({ to: order.emel, ...emelEbook({ nama: order.nama, idPesanan: order.id, pakej, pautan, lampir: EB.lampir, dir: EB.dir }) });
      if (!emailed) error = "E-mel belum disambung (RESEND_API_KEY). Hantar pautan secara manual.";
    } catch (e) {
      console.error("[e-mel ebook gagal]", e.message);
      error = e.message.slice(0, 200);
    }
    store.updateEbook(order, emailed ? { emailedAt: new Date().toISOString(), emailError: null } : { emailError: error });
    return { emailed, error, pautan };
  }

  // Sahkan bayaran FPX terus dengan ToyyibPay (parameter callback tidak dipercayai).
  async function verifyEbook(order) {
    if (!order) return false;
    if (order.status === "paid") return true;
    if (order.status !== "pending" || !pay || !order.billCode) return false;
    const paid = await pay.isBillPaid(order.billCode, { orderId: order.id, amountCents: order.sen });
    if (paid && order.status === "pending") { // semak semula: callback dan pautan kembali mungkin tiba serentak
      store.updateEbook(order, { status: "paid", paidAt: new Date().toISOString() });
      await kirimEbook(order);
    }
    return paid;
  }

  function hantarFail(res, order, buku) {
    const f = FAIL[buku];
    const file = path.join(EB.dir, f.fail);
    fs.stat(file, (err, st) => {
      if (err) return json(res, 404, { error: "Fail belum tersedia. Sila hubungi kami." });
      store.updateEbook(order, { muatTurun: (order.muatTurun || 0) + 1 });
      res.writeHead(200, { "content-type": "application/pdf", "content-length": st.size, "cache-control": "private, no-store",
        "content-disposition": `attachment; filename="${f.fail}"` });
      fs.createReadStream(file).pipe(res);
    });
  }

  function requireAdmin(req, res) {
    const u = currentUser(req);
    if (!u) { json(res, 401, { error: "Sila log masuk." }); return null; }
    if (!isAdmin(u)) { json(res, 403, { error: "Bukan admin." }); return null; }
    return u;
  }
  const adminUserView = (u) => ({ id: u.id, name: u.name, email: u.email, phone: u.phone, paid: !!u.paid, paidAt: u.paidAt || null,
    createdAt: u.createdAt, note: u.note || "" });

  function hantarBuku(req, res, nama) {
    const user = currentUser(req);
    if (!user) return json(res, 401, { error: "Sila log masuk." });
    if (!user.paid) return json(res, 403, { error: "Akses Penuh belum dibeli." });
    const file = path.join(HERE, "buku", "keluaran", nama);
    fs.stat(file, (err, st) => {
      if (err) return json(res, 404, { error: "Buku belum dijana." });
      res.writeHead(200, { "content-type": "application/pdf", "content-length": st.size, "cache-control": "private, no-store",
        "content-disposition": `attachment; filename="${nama}"` });
      fs.createReadStream(file).pipe(res);
    });
  }

  const routes = {
    "GET /api/config": (req, res) => json(res, 200, {
      priceRm: cfg.priceCents / 100, refundDays: cfg.refundDays,
      payment: pay ? "toyyibpay" : cfg.demoMode ? "demo" : "none",
    }),

    "GET /api/catalog": (req, res) => json(res, 200, {
      recipes: RECIPES.map(publicRecipe), modules: MODULES.map(publicModule),
    }),

    "GET /api/me": (req, res) => json(res, 200, { user: userView(currentUser(req)) }),

    "POST /api/register": async (req, res) => {
      if (!registerLimit(clientIp(req))) return json(res, 429, { error: "Terlalu banyak cubaan. Cuba lagi sebentar." });
      const b = await readJson(req);
      const name = String(b.name || "").trim().slice(0, 80);
      const email = String(b.email || "").trim().toLowerCase();
      const phone = String(b.phone || "").replace(/[^\d+]/g, "");
      const password = String(b.password || "");
      if (name.length < 2) return json(res, 400, { error: "Sila isi nama penuh." });
      if (!EMAIL_RE.test(email) || email.length > 200) return json(res, 400, { error: "E-mel tidak sah." });
      if (!/^\+?\d{9,15}$/.test(phone)) return json(res, 400, { error: "Nombor telefon tidak sah (contoh 0123456789)." });
      if (password.length < 8 || password.length > 200) return json(res, 400, { error: "Kata laluan mesti sekurang-kurangnya 8 aksara." });
      if (store.userByEmail(email)) return json(res, 409, { error: "E-mel ini dah didaftarkan. Sila log masuk." });
      const { salt, hash } = hashPassword(password);
      const user = store.addUser({ name, email, phone, salt, hash });
      json(res, 201, { user: userView(user) }, { "set-cookie": sessionCookie(user) });
    },

    "POST /api/login": async (req, res) => {
      const b = await readJson(req);
      const email = String(b.email || "").trim().toLowerCase();
      if (!loginLimit(`${clientIp(req)}|${email}`)) return json(res, 429, { error: "Terlalu banyak cubaan. Cuba lagi dalam 15 minit." });
      const user = store.userByEmail(email);
      // Sentiasa jalankan scrypt supaya masa balasan sama walaupun e-mel tiada.
      const ok = user ? verifyPassword(String(b.password || ""), user.salt, user.hash)
        : (verifyPassword(String(b.password || ""), "0".repeat(32), "0".repeat(128)), false);
      if (!ok) return json(res, 401, { error: "E-mel atau kata laluan salah." });
      json(res, 200, { user: userView(user) }, { "set-cookie": sessionCookie(user) });
    },

    "POST /api/logout": (req, res) => json(res, 200, { ok: true }, { "set-cookie": clearCookie }),

    // Balasan sentiasa sama supaya orang tak boleh teka e-mel mana yang berdaftar.
    "POST /api/forgot": async (req, res) => {
      const b = await readJson(req);
      const email = String(b.email || "").trim().toLowerCase();
      const msg = { ok: true, message: "Jika e-mel ini berdaftar, pautan untuk tetapkan semula kata laluan telah dihantar. Semak peti masuk dan folder spam." };
      if (!forgotLimit(clientIp(req)) || !forgotLimit(`e|${email}`)) return json(res, 429, { error: "Terlalu banyak permintaan. Cuba lagi dalam sejam." });
      const user = store.userByEmail(email);
      if (user) sendMail(user.email, resetEmail({ name: user.name, link: createResetLink(user) }));
      json(res, 200, msg);
    },

    "POST /api/reset": async (req, res) => {
      const b = await readJson(req);
      const password = String(b.password || "");
      const user = b.token ? store.userByResetHash(sha256(String(b.token))) : null;
      if (!user || !(user.resetExp > Date.now())) return json(res, 400, { error: "Pautan tidak sah atau dah tamat tempoh. Minta pautan baharu." });
      if (password.length < 8 || password.length > 200) return json(res, 400, { error: "Kata laluan mesti sekurang-kurangnya 8 aksara." });
      const { salt, hash } = hashPassword(password);
      store.updateUser(user, { salt, hash, resetHash: null, resetExp: null, sv: (user.sv || 0) + 1 });
      json(res, 200, { user: userView(user) }, { "set-cookie": sessionCookie(user) });
    },

    /* ---------- Jualan ebook (tanpa akaun) ---------- */
    "GET /ebook": (req, res, url) => serveStatic(req, res, new URL("/ebook.html", url)),
    "GET /": (req, res, url) => serveStatic(req, res, new URL(cfg.lamanUtamaEbook ? "/ebook.html" : "/index.html", url)),

    "GET /api/ebook/config": (req, res) => json(res, 200, {
      pakej: Object.values(EB.pakej).map((p) => ({ id: p.id, nama: p.nama, harga: p.sen / 100, buku: p.buku })),
      bank: EB.bank, fpx: !!pay, whatsapp: EB.whatsapp,
    }),

    "POST /api/ebook/pesan": async (req, res) => {
      const b = await readJson(req);
      if (!ebookLimit(clientIp(req))) return json(res, 429, { error: "Terlalu banyak pesanan. Cuba lagi dalam sejam." });
      const nama = String(b.nama || "").trim().slice(0, 80);
      const emel = String(b.emel || "").trim().toLowerCase();
      const telefon = String(b.telefon || "").replace(/[^\d+]/g, "");
      const pakej = EB.pakej[b.pakej];
      const kaedah = b.kaedah === "fpx" ? "fpx" : b.kaedah === "bank" ? "bank" : null;
      if (nama.length < 2) return json(res, 400, { error: "Sila isi nama penuh." });
      if (!EMAIL_RE.test(emel) || emel.length > 200) return json(res, 400, { error: "Alamat e-mel tidak sah. Ebook akan dihantar ke e-mel ini." });
      if (!/^\+?\d{9,15}$/.test(telefon)) return json(res, 400, { error: "Nombor telefon tidak sah (contoh 0123456789)." });
      if (!pakej) return json(res, 400, { error: "Sila pilih pakej." });
      if (!kaedah) return json(res, 400, { error: "Sila pilih kaedah bayaran." });

      if (kaedah === "fpx") {
        if (!pay) return json(res, 503, { error: "Bayaran FPX belum tersedia. Sila guna pindahan bank." });
        const order = store.addEbook({ nama, emel, telefon, pakej: pakej.id, sen: pakej.sen, kaedah, status: "pending" });
        let billCode;
        try {
          billCode = await pay.createBill({
            orderId: order.id, amountCents: pakej.sen, name: nama, email: emel, phone: telefon,
            billName: "Ebook BentukBadan", description: pakej.nama,
            contentEmail: "Terima kasih! Ebook anda akan dihantar ke e-mel ini oleh BentukBadan dalam beberapa minit.",
            returnUrl: `${cfg.baseUrl}/ebook/kembali`, callbackUrl: `${cfg.baseUrl}/api/ebook/toyyibpay`,
          });
        } catch (e) {
          console.error(e);
          store.updateEbook(order, { status: "gagal" });
          return json(res, 502, { error: "Gateway bayaran tidak dapat dihubungi. Cuba lagi sebentar atau guna pindahan bank." });
        }
        store.updateEbook(order, { billCode });
        return json(res, 200, { id: order.id, url: pay.paymentUrl(billCode) });
      }

      // Pindahan bank: pembeli isi butiran pembayaran; pemilik semak akaun bank, kemudian sahkan di /admin.
      const p = b.pembayar || {};
      const pembayar = {
        nama: String(p.nama || "").trim().slice(0, 80),
        bank: String(p.bank || "").trim().slice(0, 60),
        rujukan: String(p.rujukan || "").trim().slice(0, 60),
        masa: String(p.masa || "").trim().slice(0, 40),
        nota: String(p.nota || "").trim().slice(0, 200),
      };
      if (pembayar.nama.length < 2) return json(res, 400, { error: "Sila isi nama pemilik akaun yang membuat bayaran." });
      if (pembayar.bank.length < 2) return json(res, 400, { error: "Sila pilih bank yang digunakan untuk membayar." });
      if (pembayar.rujukan.length < 3) return json(res, 400, { error: "Sila isi nombor rujukan transaksi daripada resit bank." });
      if (!pembayar.masa) return json(res, 400, { error: "Sila isi tarikh dan masa bayaran." });
      const order = store.addEbook({ nama, emel, telefon, pakej: pakej.id, sen: pakej.sen, kaedah, status: "semakan", pembayar });
      sendMail(emel, emelPesananDiterima({ nama, idPesanan: order.id, pakej }));
      for (const a of cfg.adminEmails) sendMail(a, emelAdminPesananBaru({ o: order, pakej, pautanAdmin: `${cfg.baseUrl}/admin` }));
      json(res, 201, { id: order.id, status: order.status });
    },

    "GET /api/ebook/status": (req, res, url) => {
      const o = store.ebookById(String(url.searchParams.get("id") || ""));
      if (!o) return json(res, 404, { error: "Pesanan tidak dijumpai." });
      json(res, 200, { id: o.id, status: o.status, emel: o.emel.replace(/^(.).*(@.*)$/, "$1***$2") });
    },

    "POST /api/ebook/toyyibpay": async (req, res) => {
      const form = new URLSearchParams(await readBody(req));
      try { await verifyEbook(store.ebookByBillCode(form.get("billcode") || "")); } catch (e) { console.error(e); }
      res.writeHead(200, { "content-type": "text/plain" }); res.end("OK");
    },

    "GET /ebook/kembali": async (req, res, url) => {
      const order = store.ebookByBillCode(url.searchParams.get("billcode") || "");
      let paid = false;
      try { paid = await verifyEbook(order); } catch (e) { console.error(e); }
      const id = order ? `&id=${encodeURIComponent(order.id)}` : "";
      redirect(res, `/ebook?status=${paid ? "berjaya" : url.searchParams.get("status_id") === "2" ? "menunggu" : "gagal"}${id}#pesan`);
    },

    /* ---------- Admin (akaun dalam ADMIN_EMAILS) ---------- */
    "GET /admin": (req, res, url) => serveStatic(req, res, new URL("/admin.html", url)),

    "GET /api/admin/summary": (req, res) => {
      if (!requireAdmin(req, res)) return;
      const users = store.allUsers(), orders = store.allOrders();
      const paidOrders = orders.filter((o) => o.status === "paid");
      json(res, 200, {
        stats: {
          users: users.length,
          paidUsers: users.filter((u) => u.paid).length,
          revenueRm: paidOrders.reduce((s, o) => s + (o.amountCents || 0), 0) / 100,
          pendingOrders: orders.filter((o) => o.status === "pending").length,
        },
        payment: pay ? "toyyibpay" : cfg.demoMode ? "demo" : "none",
        mail: mailer.enabled,
        ebook: store.allEbook().map(ebookView).reverse(),
        ebookStats: {
          jualanRm: store.allEbook().filter((o) => o.status === "paid").reduce((t, o) => t + o.sen, 0) / 100,
          semakan: store.allEbook().filter((o) => o.status === "semakan").length,
          gagalEmel: store.allEbook().filter((o) => o.status === "paid" && !o.emailedAt).length,
        },
        bank: EB.bank,
        users: users.map(adminUserView).reverse(),
        orders: orders.map((o) => ({ ...o, email: store.userById(o.userId)?.email || "" })).reverse(),
      });
    },

    "GET /api/admin/export.csv": (req, res) => {
      if (!requireAdmin(req, res)) return;
      // Elak "CSV injection" bila dibuka dalam Excel.
      const cell = (v) => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
      const rows = [["Nama", "E-mel", "Telefon", "Dah bayar", "Tarikh bayar", "Tarikh daftar", "Nota"],
        ...store.allUsers().map((u) => [u.name, u.email, u.phone, u.paid ? "Ya" : "Tidak", u.paidAt || "", u.createdAt, u.note || ""])];
      res.writeHead(200, { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="pelanggan-bentukbadan.csv"', "cache-control": "no-store" });
      res.end("﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n"));
    },

    "GET /api/premium": (req, res) => {
      const user = currentUser(req);
      if (!user) return json(res, 401, { error: "Sila log masuk." });
      if (!user.paid) return json(res, 403, { error: "Akses Penuh belum dibeli." });
      json(res, 200, {
        recipes: Object.fromEntries(RECIPES.map((r) => [r.id, { ing: r.ing, steps: r.steps }])),
        modules: Object.fromEntries(MODULES.map((m) => [m.n, m.body])),
      });
    },

    // Buku PDF untuk pembeli sahaja. Jana dengan: npm run buku / npm run buku:latihan
    "GET /api/premium/buku": (req, res) => hantarBuku(req, res, "BentukBadan-100-Hidangan.pdf"),
    "GET /api/premium/buku-latihan": (req, res) => hantarBuku(req, res, "BentukBadan-Buku-Latihan.pdf"),

    "POST /api/checkout": async (req, res) => {
      await readJson(req); // paksa JSON (perlindungan CSRF)
      const user = currentUser(req);
      if (!user) return json(res, 401, { error: "Sila log masuk dahulu." });
      if (user.paid) return json(res, 200, { paid: true });
      if (pay) {
        const order = store.addOrder({ userId: user.id, amountCents: cfg.priceCents, gateway: "toyyibpay" });
        let billCode;
        try {
          billCode = await pay.createBill({
            orderId: order.id, amountCents: cfg.priceCents, name: user.name, email: user.email, phone: user.phone,
            returnUrl: `${cfg.baseUrl}/bayaran/kembali`, callbackUrl: `${cfg.baseUrl}/api/toyyibpay/callback`,
          });
        } catch (e) {
          console.error(e);
          store.updateOrder(order, { status: "failed" });
          return json(res, 502, { error: "Gateway bayaran tidak dapat dihubungi. Cuba lagi sebentar." });
        }
        store.updateOrder(order, { billCode });
        return json(res, 200, { url: pay.paymentUrl(billCode) });
      }
      if (cfg.demoMode) {
        const order = store.addOrder({ userId: user.id, amountCents: cfg.priceCents, gateway: "demo" });
        store.markPaid(order);
        return json(res, 200, { paid: true, demo: true });
      }
      json(res, 503, { error: "Pembayaran belum disediakan oleh pemilik laman." });
    },

    // ToyyibPay hantar POST (form) ke sini selepas bayaran. Status disahkan semula melalui API.
    "POST /api/toyyibpay/callback": async (req, res) => {
      const form = new URLSearchParams(await readBody(req));
      const order = store.orderByBillCode(form.get("billcode") || "");
      try { await verifyOrder(order); } catch (e) { console.error(e); }
      res.writeHead(200, { "content-type": "text/plain" }); res.end("OK");
    },

    // Pelanggan dibawa balik ke sini: ?status_id=1&billcode=...&order_id=...
    "GET /bayaran/kembali": async (req, res, url) => {
      const order = store.orderByBillCode(url.searchParams.get("billcode") || "");
      let paid = false;
      try { paid = await verifyOrder(order); } catch (e) { console.error(e); }
      if (paid) return redirect(res, "/?bayar=berjaya");
      redirect(res, url.searchParams.get("status_id") === "2" ? "/?bayar=menunggu" : "/?bayar=gagal");
    },
  };

  const paramRoutes = [
    // Pautan muat turun ebook dalam e-mel pembeli.
    ["GET", /^\/muat-turun\/([\w-]{20,64})\/(resepi|latihan)$/, async (req, res, [token, buku]) => {
      const order = store.ebookByTokenHash(sha256(token));
      const halaman = (tajuk, isi) => { res.writeHead(410, { "content-type": "text/html; charset=utf-8" });
        res.end(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${tajuk}</title><body style="font-family:sans-serif;max-width:480px;margin:60px auto;padding:0 16px"><h1>${tajuk}</h1><p>${isi}</p><p><a href="/ebook">Kembali ke BentukBadan</a></p>`); };
      if (!order || order.status !== "paid" || !EB.pakej[order.pakej].buku.includes(buku))
        return halaman("Pautan tidak sah", "Pautan muat turun ini tidak sah. Sila semak e-mel terkini daripada kami.");
      if (order.tokenExp < Date.now()) return halaman("Pautan tamat tempoh", "Pautan ini telah tamat tempoh. Hubungi kami dengan nombor pesanan anda untuk mendapatkan pautan baharu.");
      if ((order.muatTurun || 0) >= HAD_MUAT_TURUN) return halaman("Had muat turun dicapai", "Had muat turun bagi pautan ini telah dicapai. Hubungi kami untuk mendapatkan pautan baharu.");
      hantarFail(res, order, buku);
    }],
    ["POST", /^\/api\/admin\/ebook\/([\w-]+)\/(sahkan|hantar|tolak|semak)$/, async (req, res, [id, tindakan]) => {
      const b = await readJson(req);
      if (!requireAdmin(req, res)) return;
      const order = store.ebookById(id);
      if (!order) return json(res, 404, { error: "Pesanan tidak dijumpai." });
      if (tindakan === "tolak") {
        if (order.status === "paid") return json(res, 409, { error: "Pesanan ini sudah dibayar." });
        store.updateEbook(order, { status: "ditolak", sebab: String(b.sebab || "").slice(0, 200) });
        return json(res, 200, { order: ebookView(order) });
      }
      if (tindakan === "semak") {
        try { await verifyEbook(order); } catch (e) { return json(res, 502, { error: "Tak dapat hubungi ToyyibPay: " + e.message }); }
        return json(res, 200, { order: ebookView(order) });
      }
      if (tindakan === "sahkan") {
        if (order.status === "paid") return json(res, 409, { error: "Pesanan ini sudah disahkan." });
        store.updateEbook(order, { status: "paid", paidAt: new Date().toISOString(), disahkanManual: true });
      } else if (order.status !== "paid") return json(res, 409, { error: "Sahkan bayaran dahulu." });
      const r = await kirimEbook(order);
      json(res, 200, { order: ebookView(order), emailed: r.emailed, error: r.error, pautan: r.pautan });
    }],
    // Beri / tarik balik akses secara manual (contoh: bayar melalui pindahan bank, atau pulang wang).
    ["POST", /^\/api\/admin\/users\/([\w-]+)\/access$/, async (req, res, [id]) => {
      const b = await readJson(req);
      if (!requireAdmin(req, res)) return;
      const user = store.userById(id);
      if (!user) return json(res, 404, { error: "Pengguna tidak dijumpai." });
      const note = String(b.note || "").slice(0, 200);
      if (b.paid) {
        if (!user.paid) {
          const amountCents = Math.max(0, Math.round(Number(b.amountRm || 0) * 100));
          store.markPaid(store.addOrder({ userId: user.id, amountCents, gateway: "manual", note }));
        }
      } else {
        for (const o of store.allOrders()) if (o.userId === user.id && o.status === "paid" && b.refunded) store.updateOrder(o, { status: "refunded" });
        store.updateUser(user, { paid: false, paidAt: null });
      }
      if (note) store.updateUser(user, { note });
      json(res, 200, { user: adminUserView(user) });
    }],
    // Jana pautan tetapkan semula kata laluan untuk dihantar sendiri (WhatsApp dsb.).
    ["POST", /^\/api\/admin\/users\/([\w-]+)\/reset-link$/, async (req, res, [id]) => {
      await readJson(req);
      if (!requireAdmin(req, res)) return;
      const user = store.userById(id);
      if (!user) return json(res, 404, { error: "Pengguna tidak dijumpai." });
      json(res, 200, { link: createResetLink(user), expiresInMinutes: 60 });
    }],
    // Semak semula status bayaran dengan ToyyibPay (jika callback terlepas).
    ["POST", /^\/api\/admin\/orders\/([\w-]+)\/verify$/, async (req, res, [id]) => {
      await readJson(req);
      if (!requireAdmin(req, res)) return;
      const order = store.orderById(id);
      if (!order) return json(res, 404, { error: "Pesanan tidak dijumpai." });
      try { await verifyOrder(order); } catch (e) { return json(res, 502, { error: "Tak dapat hubungi ToyyibPay: " + e.message }); }
      json(res, 200, { status: order.status });
    }],
  ];

  function serveStatic(req, res, url) {
    let rel = decodeURIComponent(url.pathname);
    if (rel.endsWith("/")) rel += "index.html";
    const file = path.normalize(path.join(publicDir, rel));
    if (!file.startsWith(publicDir + path.sep)) return json(res, 403, { error: "Dilarang" });
    fs.readFile(file, (err, buf) => {
      if (err) { res.writeHead(404, { "content-type": "text/plain; charset=utf-8" }); return res.end("Tidak dijumpai"); }
      res.writeHead(200, { "content-type": STATIC_TYPES[path.extname(file)] || "application/octet-stream", "cache-control": "no-cache" });
      res.end(buf);
    });
  }

  return http.createServer(async (req, res) => {
    res.setHeader("x-content-type-options", "nosniff");
    res.setHeader("x-frame-options", "DENY");
    res.setHeader("referrer-policy", "strict-origin-when-cross-origin");
    const url = new URL(req.url, "http://x");
    const handler = routes[`${req.method} ${url.pathname}`];
    try {
      if (handler) return await handler(req, res, url);
      for (const [method, re, fn] of paramRoutes) {
        const m = req.method === method && url.pathname.match(re);
        if (m) return await fn(req, res, m.slice(1));
      }
      if (url.pathname.startsWith("/api/")) return json(res, 404, { error: "Tidak dijumpai" });
      if (req.method === "GET" || req.method === "HEAD") return serveStatic(req, res, url);
      json(res, 405, { error: "Kaedah tidak dibenarkan" });
    } catch (e) {
      if (!e.status) console.error(e);
      if (!res.headersSent) json(res, e.status || 500, { error: e.status ? e.message : "Ralat server" });
    }
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const cfg = loadConfig();
  createApp(cfg).listen(cfg.port, () => {
    const mode = cfg.toyyib ? `ToyyibPay (${cfg.toyyib.base})` : cfg.demoMode ? "DEMO (tiada bayaran sebenar)" : "TIADA (butang beli dimatikan)";
    console.log(`BentukBadan berjalan di ${cfg.baseUrl}  ·  Bayaran: ${mode}`);
  });
}
