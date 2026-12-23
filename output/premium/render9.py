"""Flat-illustration jemaah video: faceless imam with headset mic in front of a row of jemaah,
cream background, italic title, word-by-word Quran text + Malay translation.
usage: render9.py <scratch> <hadid|furqan|imran> [preview_frame]"""
import sys, json, math, subprocess, wave, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from multiprocessing import Pool
S, JOB = sys.argv[1], sys.argv[2]
KAABA = JOB.endswith("_kaaba"); OUTJOB = JOB; JOB = JOB.replace("_kaaba", "")
W, H, FPS, SS = 1080, 1920, 30, 2
OUT = f"{S}/v8/{OUTJOB}"; os.makedirs(OUT, exist_ok=True)

# ---------------- recitation jobs ----------------
OPEN = str.maketrans({"ٗ": "ࣰ", "ٞ": "ࣱ", "ٖ": "ࣲ"})
QJ = json.load(open(f"{S}/npm/qj/package/dist/quran.json"))
def verses(sura, nums): return {n: QJ[sura-1]["verses"][n-1]["text"].replace("۞", "").translate(OPEN).split() for n in nums}
def num(n): return "۝" + "".join(chr(0x660+int(c)) for c in str(n))
def from_stt(sg, ws):
    """word start times for Quran words ws from a Whisper segment (index-scaled when counts differ)"""
    st = [w[0] for w in sg["words"]]; n, m = len(ws), len(st)
    return [st[min(m-1, round(k*m/n))] for k in range(n)] if n != m else st

JJ = json.load(open(f"{S}/jobs/{JOB}.json")) if os.path.exists(f"{S}/jobs/{JOB}.json") else None
if JJ:   # generic job written by prep.py: audio, title, credit, look and aligned segments
    AUDIO = JJ["audio"]; TITLE = tuple(JJ["title"]); SPEC = []
    for ws, st, end, n_, tr in JJ["segs"]:
        if len(ws) > 10:
            h = len(ws)//2; SPEC += [(ws[:h], st[:h], st[h]-0.1, None, tr), (ws[h:], st[h:], end, n_, tr)]
        else: SPEC.append((ws, st, end, n_, tr))
elif JOB == "hadid":
    AUDIO = f"{S}/voice.wav"; V = verses(57, (28, 29))
    TITLE = ("Bacaan Surah Al-Hadid", "Ayat 28 – 29  •  Tenang Di Waktu Malam")
    SPEC = [(V[28][:11], [3.4, 6.2, 7.1, 8.1, 8.8, 9.2, 10.6, 11.9, 13.0, 14.0, 14.4], 19.75, None,
             "Wahai orang-orang yang beriman! Bertakwalah kepada Allah dan berimanlah kepada Rasul-Nya, nescaya Allah memberikan kepadamu dua bahagian daripada rahmat-Nya,"),
            (V[28][11:], [19.9, 21.0, 21.6, 22.5, 24.5, 25.0, 26.2, 26.9, 28.5, 29.5], 31.7, 28,
             "dan menjadikan untukmu cahaya yang dengannya kamu berjalan, serta Dia mengampunimu. Dan Allah Maha Pengampun, Maha Penyayang."),
            (V[29][:11], [32.0, 33.4, 34.1, 34.8, 35.8, 36.8, 38.0, 38.4, 39.7, 40.2, 41.5], 41.95, None,
             "supaya Ahli Kitab mengetahui bahawa mereka tidak berkuasa sedikit pun atas kurnia Allah,"),
            (V[29][11:-4], [42.1, 43.4, 45.1, 45.7, 46.4, 47.7, 48.1], 51.6, None,
             "dan bahawa kurnia itu di tangan Allah; Dia memberikannya kepada sesiapa yang Dia kehendaki."),
            (V[29][-4:], [52.0, 53.4, 54.0, 54.7], 999, 29, "Dan Allah mempunyai kurnia yang besar.")]
elif JOB == "furqan":
    AUDIO = f"{S}/v5/voice.wav"; V = verses(25, range(70, 74)); stt = json.load(open(f"{S}/v5/stt.json"))
    TITLE = ("Bacaan Surah Al-Furqan", "Ayat 70 – 73  •  Pintu Taubat Sentiasa Terbuka")
    TR = ["...dan Allah Maha Pengampun, Maha Penyayang.",
          "Dan sesiapa yang bertaubat dan beramal soleh, maka sesungguhnya dia bertaubat kepada Allah dengan sebenar-benar taubat.",
          "Dan mereka yang tidak menjadi saksi palsu, dan apabila mereka melalui perkara yang sia-sia, mereka melaluinya dengan menjaga kehormatan diri.",
          "Dan mereka yang apabila diberi peringatan dengan ayat-ayat Tuhan mereka, tidaklah mereka bersikap seperti orang yang pekak dan buta."]
    WS = [V[70][-4:], V[71], V[72], V[73]]
    SPEC = [(WS[k], from_stt(stt[k], WS[k]), stt[k+1]["start"]-0.15 if k < 3 else 999, 70+k, TR[k]) for k in range(4)]
elif JOB == "kursi":
    AUDIO = f"{S}/w1/voice.wav"; V = verses(2, (255,)); stt = json.load(open(f"{S}/w1/stt.json"))
    TITLE = ("Bacaan Ayat Kursi", "Al-Baqarah 255  •  Pelindung Diri")
    B = "بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ".split(); v = V[255]; assert len(v) == 50, len(v)
    CUT = [0, 7, 12, 19, 26, 32, 40, 44, 50]
    WS = [B] + [v[CUT[k]:CUT[k+1]] for k in range(8)]
    NUMS = [None]*8 + [255]
    TR = ["Dengan nama Allah Yang Maha Pemurah, lagi Maha Penyayang.",
          "Allah, tiada Tuhan melainkan Dia, Yang Maha Hidup, lagi Yang Kekal mentadbir (sekalian makhluk-Nya).",
          "Dia tidak mengantuk dan tidak tidur.",
          "Milik-Nya apa yang ada di langit dan apa yang ada di bumi.",
          "Tiada sesiapa yang dapat memberi syafaat di sisi-Nya melainkan dengan izin-Nya.",
          "Dia mengetahui apa yang ada di hadapan mereka dan apa yang ada di belakang mereka,",
          "dan mereka tidak mengetahui sesuatu pun daripada ilmu-Nya melainkan apa yang Dia kehendaki.",
          "Kursi-Nya meliputi langit dan bumi;",
          "dan tidak berat bagi-Nya menjaga kedua-duanya. Dan Dialah Yang Maha Tinggi, lagi Maha Besar."]
    SPEC = [(WS[k], from_stt(stt[k], WS[k]), stt[k+1]["start"]-0.15 if k < 8 else 999, NUMS[k], TR[k]) for k in range(9)]
elif JOB == "qalam":
    AUDIO = f"{S}/w3/voice.wav"; V = verses(68, range(1, 8))
    TITLE = ("Bacaan Surah Al-Qalam", "Ayat 1 – 7  •  Akhlak Yang Agung")
    ST = {1: [0.3, 2.7, 4.2, 5.0], 2: [7.7, 10.0, 12.5, 13.6, 14.5], 3: [16.6, 17.7, 18.8, 19.9, 20.8], 4: [22.4, 24.1, 25.0, 25.7],
          5: [28.0, 30.0], 6: [33.7, 35.3], 7: [37.7, 38.8, 40.1, 40.6, 41.4, 42.1, 42.8, 44.5, 46.0, 46.9, 47.8]}
    END = {1: 7.5, 2: 16.4, 3: 22.2, 4: 27.8, 5: 33.5, 6: 37.5, 7: 999}
    TR = {1: "Nun. Demi pena dan apa yang mereka tulis,",
          2: "dengan nikmat Tuhanmu, engkau (wahai Muhammad) bukanlah seorang yang gila.",
          3: "Dan sesungguhnya bagimu pahala yang tidak putus-putus.",
          4: "Dan sesungguhnya engkau benar-benar berakhlak yang sangat agung.",
          5: "Maka engkau akan melihat, dan mereka pun akan melihat,",
          6: "siapakah di antara kamu yang gila.",
          7: "Sesungguhnya Tuhanmu, Dialah yang lebih mengetahui siapa yang sesat dari jalan-Nya, dan Dialah yang lebih mengetahui orang-orang yang mendapat petunjuk."}
    SPEC = [(V[n], ST[n], END[n], n, TR[n]) for n in range(1, 8)]
elif JOB == "kahf103":
    AUDIO = f"{S}/w4/voice.wav"; V = verses(18, (103, 104)); stt = json.load(open(f"{S}/w4/stt.json"))
    TITLE = ("Bacaan Surah Al-Kahf", "Ayat 103 – 104  •  Amalan Yang Sia-sia")
    WS = [V[103], V[104][:6], V[104][6:], V[104][6:]]; NUMS = [103, None, 104, 104]
    TR = ["Katakanlah: \"Mahukah Kami khabarkan kepada kamu tentang orang-orang yang paling rugi amalannya?",
          "Iaitu orang-orang yang sia-sia usahanya dalam kehidupan dunia,",
          "sedang mereka menyangka bahawa mereka berbuat sebaik-baiknya.\"",
          "sedang mereka menyangka bahawa mereka berbuat sebaik-baiknya.\""]
    SPEC = [(WS[k], from_stt(stt[k], WS[k]), stt[k+1]["start"]-0.15 if k < 3 else 999, NUMS[k], TR[k]) for k in range(4)]
elif JOB == "fatir":
    AUDIO = f"{S}/w5/voice.wav"; V = verses(35, (15, 16, 17)); stt = json.load(open(f"{S}/w5/stt.json"))
    TITLE = ("Bacaan Surah Fatir", "Ayat 15 – 17  •  Kita Yang Memerlukan Allah")
    TR = {15: "Wahai manusia! Kamulah yang memerlukan Allah, dan Allah, Dialah Yang Maha Kaya, lagi Maha Terpuji.",
          16: "Jika Dia menghendaki, nescaya Dia membinasakan kamu dan mendatangkan makhluk yang baharu.",
          17: "Dan yang demikian itu tidaklah sukar bagi Allah."}
    SPEC = [(V[n], from_stt(stt[k], V[n]), stt[k+1]["start"]-0.15 if k < 2 else 999, n, TR[n]) for k, n in enumerate((15, 16, 17))]
elif JOB in ("kahf10", "kahf4", "zalzalah"):
    D_ = {"kahf10": "w6", "kahf4": "w7", "zalzalah": "w8"}[JOB]
    AUDIO = f"{S}/{D_}/voice.wav"; stt = json.load(open(f"{S}/{D_}/stt.json"))
    TA = "أَعُوذُ بِٱللَّهِ مِنَ ٱلشَّيۡطَٰنِ ٱلرَّجِيمِ".split(); BS = "بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ".split()
    tTA = "Aku berlindung dengan Allah daripada syaitan yang direjam."; tBS = "Dengan nama Allah Yang Maha Pemurah, lagi Maha Penyayang."
    if JOB == "zalzalah":
        V = verses(99, range(1, 9)); TITLE = ("Bacaan Surah Az-Zalzalah", "Ayat 1 – 8  •  Setiap Amalan Akan Dilihat")
        SG = [(BS, None, tBS), (V[1], 1, "Apabila bumi digoncangkan dengan goncangannya yang dahsyat,"),
              (V[2], 2, "dan bumi mengeluarkan beban-beban beratnya,"), (V[3], 3, "dan manusia bertanya: \"Apa yang telah terjadi kepadanya?\""),
              (V[4] + [num(4)] + V[5], 5, "Pada hari itu bumi menceritakan beritanya, kerana sesungguhnya Tuhanmu telah memerintahkannya."),
              (V[6], 6, "Pada hari itu manusia keluar berkelompok-kelompok, untuk diperlihatkan kepada mereka (balasan) amalan mereka."),
              (V[7], 7, "Maka sesiapa yang berbuat kebaikan seberat zarah, nescaya dia akan melihatnya."),
              (V[8], 8, "Dan sesiapa yang berbuat kejahatan seberat zarah, nescaya dia akan melihatnya.")]
    else:
        V = verses(18, range(1, 11))
        K = {1: "Segala puji bagi Allah yang telah menurunkan Al-Kitab (Al-Quran) kepada hamba-Nya, dan Dia tidak menjadikan padanya sebarang kebengkokan.",
             2: "(Sebagai kitab) yang lurus, untuk memberi amaran tentang azab yang keras dari sisi-Nya, dan menggembirakan orang-orang beriman yang mengerjakan amal soleh, bahawa mereka akan mendapat balasan yang baik,",
             34: "mereka kekal di dalamnya selama-lamanya. Dan untuk memberi amaran kepada orang-orang yang berkata: \"Allah mempunyai anak.\""}
        if JOB == "kahf4":
            TITLE = ("Bacaan Surah Al-Kahf", "Ayat 1 – 4  •  Cahaya Di Hari Jumaat")
            SG = [(V[1], 1, K[1]), (V[2], 2, K[2]), (V[3] + [num(3)] + V[4], 4, K[34])]
        else:
            TITLE = ("Bacaan Surah Al-Kahf", "Ayat 1 – 10  •  Pelindung Dari Fitnah")
            SG = [(TA, None, tTA), (BS, None, tBS), (V[1], 1, K[1]),
                  (V[2][:11], None, "(Sebagai kitab) yang lurus, untuk memberi amaran tentang azab yang keras dari sisi-Nya, dan menggembirakan orang-orang beriman yang mengerjakan amal soleh,"),
                  (V[2][6:], 2, "dan menggembirakan orang-orang beriman yang mengerjakan amal soleh, bahawa mereka akan mendapat balasan yang baik,"),
                  (V[3] + [num(3)] + V[4], 4, K[34]),
                  (V[5][:7], None, "Mereka tidak mempunyai sebarang pengetahuan tentang hal itu, dan tidak juga nenek moyang mereka."),
                  (V[5][7:], 5, "Alangkah besarnya perkataan yang keluar dari mulut mereka; mereka tidak mengatakan melainkan dusta."),
                  (V[6][:5], None, "Maka barangkali engkau (wahai Muhammad) akan membinasakan dirimu kerana bersedih atas mereka,"),
                  (V[6][5:], 6, "jika mereka tidak beriman kepada keterangan ini."),
                  (V[7], 7, "Sesungguhnya Kami jadikan apa yang ada di bumi sebagai perhiasan baginya, untuk Kami menguji siapakah di antara mereka yang paling baik amalannya."),
                  (V[8], 8, "Dan sesungguhnya Kami akan menjadikan apa yang ada di atasnya tanah rata yang tandus."),
                  (V[9], 9, "Adakah engkau menyangka bahawa penghuni gua dan Ar-Raqim itu adalah antara tanda-tanda kekuasaan Kami yang menakjubkan?"),
                  (V[10][:7], None, "(Ingatlah) ketika para pemuda itu berlindung ke dalam gua, lalu mereka berdoa: \"Wahai Tuhan kami,"),
                  (V[10][7:11], None, "kurniakanlah kepada kami rahmat dari sisi-Mu,"),
                  (V[10][11:], 10, "dan sempurnakanlah bagi kami petunjuk yang lurus dalam urusan kami.\"")]
    assert len(SG) == len(stt), (len(SG), len(stt))
    SPEC = []
    for k, (ws, n_, tr) in enumerate(SG):   # long verses are shown in two halves so the text never covers the face
        st = from_stt(stt[k], ws); end = stt[k+1]["start"]-0.15 if k < len(SG)-1 else 999
        if len(ws) > 10:
            h = len(ws)//2; SPEC += [(ws[:h], st[:h], st[h]-0.1, None, tr), (ws[h:], st[h:], end, n_, tr)]
        else: SPEC.append((ws, st, end, n_, tr))
elif JOB in ("kahf2", "saff", "furqan67"):
    D_ = {"kahf2": "w9", "saff": "w10", "furqan67": "w11"}[JOB]
    AUDIO = f"{S}/{D_}/voice.wav"; stt = json.load(open(f"{S}/{D_}/stt.json"))
    if JOB == "kahf2":
        V = verses(18, (1, 2)); TITLE = ("Bacaan Surah Al-Kahf", "Ayat 1 – 2  •  Suara Merdu Qariah")
        SG = [(V[1], 1, "Segala puji bagi Allah yang telah menurunkan Al-Kitab (Al-Quran) kepada hamba-Nya, dan Dia tidak menjadikan padanya sebarang kebengkokan."),
              (V[2][:6], None, "(Sebagai kitab) yang lurus, untuk memberi amaran tentang azab yang keras dari sisi-Nya,"),
              (V[2][6:], 2, "dan menggembirakan orang-orang beriman yang mengerjakan amal soleh, bahawa mereka akan mendapat balasan yang baik.")]
    elif JOB == "saff":
        V = verses(61, (4,)); TITLE = ("Bacaan Surah As-Saff", "Ayat 4  •  Bersatu Dalam Saf")
        SG = [(V[4], 4, "Sesungguhnya Allah mengasihi orang-orang yang berjuang di jalan-Nya dalam barisan yang teratur, seakan-akan mereka satu bangunan yang tersusun kukuh.")]
    else:
        V = verses(25, (67,)); TITLE = ("Bacaan Surah Al-Furqan", "Ayat 67  •  Bersederhana Dalam Berbelanja")
        SG = [(V[67], 67, "Dan orang-orang yang apabila membelanjakan hartanya, tidak melampaui batas dan tidak pula kedekut; dan (perbelanjaan mereka) adalah pertengahan di antara keduanya.")]
    assert len(SG) == len(stt), (len(SG), len(stt))
    SPEC = []
    for k, (ws, n_, tr) in enumerate(SG):
        st = from_stt(stt[k], ws); end = stt[k+1]["start"]-0.15 if k < len(SG)-1 else 999
        if len(ws) > 10:
            h = len(ws)//2; SPEC += [(ws[:h], st[:h], st[h]-0.1, None, tr), (ws[h:], st[h:], end, n_, tr)]
        else: SPEC.append((ws, st, end, n_, tr))
elif JOB == "jinn":
    AUDIO = f"{S}/w12/voice.wav"; stt = json.load(open(f"{S}/w12/stt.json")); V = verses(72, range(1, 14))
    TITLE = ("Bacaan Surah Al-Jinn", "Ayat 1 – 13  •  Maqam Ajam")
    BS = "بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ".split()
    TJ = {1: "Katakanlah (wahai Muhammad): \"Telah diwahyukan kepadaku bahawa sekumpulan jin telah mendengar (Al-Quran), lalu mereka berkata: 'Sesungguhnya kami telah mendengar Al-Quran yang menakjubkan,",
          2: "yang memberi petunjuk ke jalan yang benar, lalu kami beriman kepadanya, dan kami tidak sekali-kali akan mempersekutukan sesuatu pun dengan Tuhan kami.",
          3: "Dan bahawa Maha Tinggi keagungan Tuhan kami; Dia tidak beristeri dan tidak beranak.",
          4: "Dan bahawa orang yang bodoh di antara kami selalu mengatakan perkataan yang melampaui batas terhadap Allah.",
          5: "Dan sesungguhnya kami menyangka bahawa manusia dan jin tidak sekali-kali akan mengatakan perkara dusta terhadap Allah.",
          6: "Dan bahawa ada beberapa lelaki dari kalangan manusia meminta perlindungan kepada beberapa lelaki dari kalangan jin, maka jin-jin itu menambahkan mereka dosa dan kesesatan.",
          7: "Dan bahawa mereka (manusia) menyangka sebagaimana kamu menyangka, bahawa Allah tidak akan membangkitkan sesiapa pun (sebagai rasul).",
          8: "Dan sesungguhnya kami telah mencari (berita) langit, lalu kami dapati langit itu penuh dengan penjaga yang kuat dan panah-panah api.",
          9: "Dan sesungguhnya kami dahulu biasa menduduki tempat-tempat di langit untuk mencuri dengar; tetapi sesiapa yang mencuri dengar sekarang, akan mendapati panah api yang mengintainya.",
          10: "Dan sesungguhnya kami tidak mengetahui sama ada keburukan yang dikehendaki bagi penduduk bumi, ataupun Tuhan mereka menghendaki kebaikan bagi mereka.",
          11: "Dan sesungguhnya di antara kami ada yang soleh dan ada yang tidak demikian; kami menempuh jalan yang berbeza-beza.",
          12: "Dan sesungguhnya kami yakin bahawa kami tidak dapat melemahkan Allah di bumi, dan tidak dapat melepaskan diri daripada-Nya dengan melarikan diri.",
          13: "Dan sesungguhnya ketika kami mendengar petunjuk (Al-Quran), kami beriman kepadanya. Maka sesiapa yang beriman kepada Tuhannya, dia tidak akan takut dirugikan dan tidak pula ditimpa kezaliman.'\""}
    SG = [(BS, None, "Dengan nama Allah Yang Maha Pemurah, lagi Maha Penyayang.")] + [(V[n], n, TJ[n]) for n in range(1, 14)]
    assert len(SG) == len(stt), (len(SG), len(stt))
    SPEC = []
    for k, (ws, n_, tr) in enumerate(SG):
        st = from_stt(stt[k], ws); end = stt[k+1]["start"]-0.15 if k < len(SG)-1 else 999
        if len(ws) > 10:
            h = len(ws)//2; SPEC += [(ws[:h], st[:h], st[h]-0.1, None, tr), (ws[h:], st[h:], end, n_, tr)]
        else: SPEC.append((ws, st, end, n_, tr))
elif JOB in ("nahl1", "nahl2", "nahl3"):
    pt = int(JOB[-1]); D_ = f"{S}/w15/p{pt}"; AUDIO = f"{D_}/voice.wav"; stt = json.load(open(f"{D_}/stt.json"))
    n_ = 71 + pt; v = verses(16, (n_,))[n_]
    TITLE = ("Bacaan Surah An-Nahl", f"Ayat {n_}  •  Bahagian {pt}/3")
    SG = {1: [(v[:6], "Dan Allah menjadikan bagi kamu pasangan (isteri) dari jenis kamu sendiri,"),
              (v[6:12], "dan menjadikan bagi kamu dari pasangan kamu, anak-anak dan cucu-cicit,"),
              (v[6:15], "dan menjadikan bagi kamu dari pasangan kamu, anak-anak dan cucu-cicit, serta memberi kamu rezeki dari yang baik-baik."),
              (v[15:], "Maka mengapa mereka beriman kepada yang batil, dan mengingkari nikmat Allah?")],
          2: [(v[:13], "Dan mereka menyembah selain Allah, sesuatu yang tidak berkuasa memberi rezeki kepada mereka sedikit pun dari langit dan bumi,"),
              (v[4:], "yang tidak berkuasa memberi rezeki kepada mereka sedikit pun dari langit dan bumi, dan tidak mampu berbuat apa-apa.")],
          3: [(v[:4], "Maka janganlah kamu mengadakan perumpamaan-perumpamaan bagi Allah."),
              (v[4:], "Sesungguhnya Allah mengetahui, sedang kamu tidak mengetahui.")]}[pt]
    assert len(SG) == len(stt), (len(SG), len(stt))
    SPEC = []
    for k, (ws, tr) in enumerate(SG):
        st = from_stt(stt[k], ws); end = stt[k+1]["start"]-0.15 if k < len(SG)-1 else 999; nn = n_ if k == len(SG)-1 else None
        if len(ws) > 10:
            h = len(ws)//2; SPEC += [(ws[:h], st[:h], st[h]-0.1, None, tr), (ws[h:], st[h:], end, nn, tr)]
        else: SPEC.append((ws, st, end, nn, tr))
elif JOB == "baqarah154":
    AUDIO = f"{S}/w14/voice.wav"; raw = json.load(open(f"{S}/w14/stt.json"))[:6]; V = verses(2, (154, 155, 156))
    TITLE = ("Bacaan Surah Al-Baqarah", "Ayat 154 – 156  •  Ujian & Kesabaran")
    GRP = [[0, 1], [2, 3], [4, 5]]
    SG = [(V[154], 154, "Dan janganlah kamu mengatakan (bahawa) sesiapa yang terbunuh di jalan Allah itu mati; bahkan mereka hidup, tetapi kamu tidak menyedarinya."),
          (V[155], 155, "Dan sungguh Kami akan menguji kamu dengan sedikit ketakutan, kelaparan, kekurangan harta, jiwa dan buah-buahan. Dan sampaikanlah berita gembira kepada orang-orang yang sabar,"),
          (V[155][-2:] + V[156], 156, "(Iaitu) orang-orang yang apabila ditimpa musibah, mereka berkata: \"Sesungguhnya kami milik Allah dan kepada-Nya kami kembali.\"")]
    stt = [dict(start=raw[g[0]]["start"], words=sum((raw[i]["words"] for i in g), [])) for g in GRP]
    SPEC = []
    for k, (ws, n_, tr) in enumerate(SG):
        st = from_stt(stt[k], ws); end = stt[k+1]["start"]-0.15 if k < len(SG)-1 else 999
        if len(ws) > 10:
            h = len(ws)//2; SPEC += [(ws[:h], st[:h], st[h]-0.1, None, tr), (ws[h:], st[h:], end, n_, tr)]
        else: SPEC.append((ws, st, end, n_, tr))
elif JOB == "yunus":
    AUDIO = f"{S}/w13/voice.wav"; raw = json.load(open(f"{S}/w13/stt.json"))[:16]; V = verses(10, range(62, 71))
    TITLE = ("Bacaan Surah Yunus", "Ayat 62 – 70  •  Wali-Wali Allah")
    GRP = {62: [0], 63: [1], 64: [2, 3], 65: [4], 66: [5, 6, 7], 67: [8, 9], 68: [10, 11, 12], 69: [13], 70: [14, 15]}
    TY = {62: "Ketahuilah! Sesungguhnya wali-wali Allah, tidak ada ketakutan terhadap mereka dan tidak pula mereka bersedih hati.",
          63: "(Iaitu) orang-orang yang beriman dan mereka sentiasa bertakwa.",
          64: "Bagi mereka berita gembira dalam kehidupan dunia dan di akhirat. Tidak ada perubahan bagi kalimat-kalimat Allah. Yang demikian itulah kemenangan yang besar.",
          65: "Dan janganlah engkau (Muhammad) berdukacita oleh perkataan mereka. Sesungguhnya kekuasaan itu seluruhnya milik Allah. Dialah Yang Maha Mendengar, lagi Maha Mengetahui.",
          66: "Ketahuilah! Sesungguhnya milik Allah sesiapa yang ada di langit dan sesiapa yang ada di bumi. Dan orang-orang yang menyembah sekutu selain Allah, tidaklah mengikut (sesuatu keyakinan); mereka hanya mengikut sangkaan, dan mereka hanyalah berdusta.",
          67: "Dialah yang menjadikan malam bagi kamu supaya kamu berehat padanya, dan menjadikan siang terang-benderang. Sesungguhnya pada yang demikian itu terdapat tanda-tanda bagi kaum yang mendengar.",
          68: "Mereka berkata: \"Allah mempunyai anak.\" Maha Suci Dia! Dialah Yang Maha Kaya; milik-Nya apa yang ada di langit dan di bumi. Kamu tidak mempunyai sebarang bukti tentang ini. Patutkah kamu mengatakan terhadap Allah apa yang kamu tidak ketahui?",
          69: "Katakanlah: \"Sesungguhnya orang-orang yang mengada-adakan dusta terhadap Allah tidak akan berjaya.\"",
          70: "(Bagi mereka) kesenangan sedikit di dunia, kemudian kepada Kamilah tempat kembali mereka, kemudian Kami rasakan kepada mereka azab yang berat, disebabkan kekufuran mereka."}
    stt = [dict(start=raw[g[0]]["start"], words=sum((raw[i]["words"] for i in g), [])) for g in GRP.values()]
    SG = [(V[n], n, TY[n]) for n in GRP]
    SPEC = []
    for k, (ws, n_, tr) in enumerate(SG):
        st = from_stt(stt[k], ws); end = stt[k+1]["start"]-0.15 if k < len(SG)-1 else 999
        if len(ws) > 10:
            h = len(ws)//2; SPEC += [(ws[:h], st[:h], st[h]-0.1, None, tr), (ws[h:], st[h:], end, n_, tr)]
        else: SPEC.append((ws, st, end, n_, tr))
elif JOB == "ahzab35":
    # segment times read off the reference clip's own subtitle changes; word starts spread over voiced audio
    AUDIO = f"{S}/a1/voice.wav"; V = verses(33, (35,)); v = V[35]
    TITLE = ("Bacaan Surah Al-Ahzab", "Ayat 35  •  Ganjaran Untuk Lelaki & Wanita Beriman")
    SG = [(v[0:3], 0.15, 4.2, "Sesungguhnya orang-orang Islam lelaki dan perempuan,"),
          (v[3:5], 4.3, 7.2, "orang-orang beriman lelaki dan perempuan,"),
          (v[5:7], 7.2, 11.0, "orang-orang yang taat lelaki dan perempuan,"),
          (v[7:9], 11.0, 13.7, "orang-orang yang benar lelaki dan perempuan,"),
          (v[9:11], 13.7, 17.2, "orang-orang yang sabar lelaki dan perempuan,"),
          (v[11:13], 17.2, 20.7, "orang-orang yang khusyuk lelaki dan perempuan,"),
          (v[13:15], 20.7, 26.5, "orang-orang yang bersedekah lelaki dan perempuan,"),
          (v[15:17], 26.5, 33.9, "orang-orang yang berpuasa lelaki dan perempuan,"),
          (v[17:19], 33.9, 36.9, "orang-orang lelaki yang memelihara kehormatan mereka,"),
          (v[19:20], 36.9, 38.7, "dan orang-orang perempuan yang memeliharanya,"),
          (v[20:23], 38.7, 44.0, "orang-orang lelaki yang banyak mengingati Allah,"),
          (v[20:23], 44.0, 48.2, "orang-orang lelaki yang banyak mengingati Allah,"),
          (v[23:27], 48.2, 53.5, "dan orang-orang perempuan yang banyak mengingati-Nya, Allah telah menyediakan bagi mereka"),
          (v[27:30], 53.5, 60.4, "keampunan dan pahala yang besar.")]
    with wave.open(AUDIO) as w_:
        a_ = np.frombuffer(w_.readframes(w_.getnframes()), np.int16).astype(np.float32).reshape(-1, w_.getnchannels()).mean(1); sr_ = w_.getframerate()
    hp = sr_//100; e_ = np.array([np.sqrt(np.mean(a_[i*hp:(i+1)*hp]**2)) for i in range(len(a_)//hp)])
    vo = e_ > np.percentile(e_, 35)
    def spread(ws, t0, t1):
        """start time of each word, spread over the voiced 10 ms frames in [t0, t1] by letter count"""
        idx = np.arange(int(t0*100), min(len(vo), int(t1*100))); idx = idx[vo[idx]]
        ln = np.array([sum(ch.isalpha() and not 0x64B <= ord(ch) <= 0x6DC for ch in w) for w in ws], float)
        c = np.concatenate([[0], np.cumsum(ln)])[:-1]/ln.sum()
        return [idx[min(len(idx)-1, int(f*len(idx)))]/100 for f in c]
    SPEC = [(ws, spread(ws, t0, t1), t1-0.1, 35 if k == len(SG)-1 else None, tr) for k, (ws, t0, t1, tr) in enumerate(SG)]
elif JOB == "kahf":
    AUDIO = f"{S}/v9/voice.wav"; V = verses(18, range(1, 11)); stt = json.load(open(f"{S}/v9/stt.json"))
    TITLE = ("Bacaan Surah Al-Kahf", "Ayat 1 – 10  •  Irama Jiharkah")
    B = "بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ".split()
    WS = [B, V[1][:7], V[1][7:], V[2][:8], V[2][6:], V[3], V[4], V[5][:7], V[5][7:12], V[5][12:], V[6], V[7], V[8],
          V[9][:6], V[9][6:], V[10][:11], V[10][6:11], V[10][11:]]
    NUMS = [None, None, 1, None, 2, 3, 4, None, None, 5, 6, 7, 8, None, 9, None, None, 10]
    TR = ["Dengan nama Allah Yang Maha Pemurah, lagi Maha Penyayang.",
          "Segala puji bagi Allah yang telah menurunkan Al-Kitab (Al-Quran) kepada hamba-Nya,",
          "dan Dia tidak menjadikan padanya sebarang kebengkokan.",
          "(Sebagai kitab) yang lurus, untuk memberi amaran tentang azab yang keras dari sisi-Nya, dan menggembirakan orang-orang yang beriman",
          "dan menggembirakan orang-orang beriman yang mengerjakan amal soleh, bahawa mereka akan mendapat balasan yang baik,",
          "mereka kekal di dalamnya selama-lamanya.",
          "Dan untuk memberi amaran kepada orang-orang yang berkata: \"Allah mempunyai anak.\"",
          "Mereka tidak mempunyai sebarang pengetahuan tentang hal itu, dan tidak juga nenek moyang mereka.",
          "Alangkah besarnya perkataan yang keluar dari mulut mereka;",
          "mereka tidak mengatakan melainkan dusta.",
          "Maka barangkali engkau (wahai Muhammad) akan membinasakan dirimu kerana bersedih atas mereka, jika mereka tidak beriman kepada keterangan ini.",
          "Sesungguhnya Kami jadikan apa yang ada di bumi sebagai perhiasan baginya, untuk Kami menguji siapakah di antara mereka yang paling baik amalannya.",
          "Dan sesungguhnya Kami akan menjadikan apa yang ada di atasnya tanah rata yang tandus.",
          "Adakah engkau menyangka bahawa penghuni gua dan Ar-Raqim itu",
          "adalah antara tanda-tanda kekuasaan Kami yang menakjubkan?",
          "(Ingatlah) ketika para pemuda itu berlindung ke dalam gua, lalu mereka berdoa: \"Wahai Tuhan kami, kurniakanlah kepada kami rahmat dari sisi-Mu,",
          "Wahai Tuhan kami, kurniakanlah kepada kami rahmat dari sisi-Mu,",
          "dan sempurnakanlah bagi kami petunjuk yang lurus dalam urusan kami.\""]
    SPEC = [(WS[k], from_stt(stt[k], WS[k]), stt[k+1]["start"]-0.15 if k < 17 else 999, NUMS[k], TR[k]) for k in range(18)]
else:
    AUDIO = f"{S}/v2/voice.wav"; V = verses(3, range(190, 195)); stt = json.load(open(f"{S}/v2/stt.json"))
    TITLE = ("Bacaan Surah Ali 'Imran", "Ayat 190 – 194  •  Renungan Ulul Albab")
    taawwudh = "أَعُوذُ بِٱللَّهِ مِنَ ٱلشَّيۡطَٰنِ ٱلرَّجِيمِ".split()
    WS = [taawwudh, V[190], V[191][:7], V[191][7:], V[192], V[193][:10], V[193][10:], V[194]]
    NUMS = [None, 190, None, 191, 192, None, 193, 194]
    TR = ["Aku berlindung dengan Allah daripada syaitan yang direjam.",
          "Sesungguhnya pada kejadian langit dan bumi, dan pada pertukaran malam dan siang, terdapat tanda-tanda bagi orang-orang yang berakal;",
          "(iaitu) orang-orang yang mengingati Allah semasa berdiri, duduk dan berbaring,",
          "serta memikirkan tentang kejadian langit dan bumi: \"Wahai Tuhan kami, tidaklah Engkau menciptakan semua ini dengan sia-sia. Maha Suci Engkau, maka peliharalah kami daripada azab neraka.\"",
          "Wahai Tuhan kami, sesungguhnya sesiapa yang Engkau masukkan ke dalam neraka, maka sungguh Engkau telah menghinakannya, dan tiada bagi orang-orang yang zalim seorang penolong pun.",
          "Wahai Tuhan kami, sesungguhnya kami telah mendengar seorang penyeru yang menyeru kepada iman: \"Berimanlah kamu kepada Tuhan kamu\", maka kami pun beriman.",
          "Wahai Tuhan kami, ampunkanlah dosa-dosa kami, hapuskanlah kesalahan-kesalahan kami, dan wafatkanlah kami bersama orang-orang yang berbakti.",
          "Wahai Tuhan kami, kurniakanlah kepada kami apa yang telah Engkau janjikan melalui rasul-rasul-Mu, dan janganlah Engkau hinakan kami pada hari kiamat. Sesungguhnya Engkau tidak memungkiri janji."]
    SPEC = [(WS[k], from_stt(stt[k], WS[k]), stt[k+1]["start"]-0.15 if k < 7 else 999, NUMS[k], TR[k]) for k in range(8)]

INTRO = {"nahl1": "Alhamdulillah sahabat, Surah An-Nahl ayat 72, bahagian satu. Dengar sampai habis, share dan follow jika bermanfaat.",
         "nahl2": "Sambungan Surah An-Nahl ayat 73, bahagian dua. Jangan lupa tonton bahagian satu.",
         "nahl3": "Bahagian terakhir Surah An-Nahl ayat 74. Share kepada sahabat yang perlu peringatan ini."}.get(JOB)
INTRO_WAV = f"{S}/w15/intro/intro{JOB[-1]}.wav"
if JJ and JJ.get("intro") and os.path.exists(JJ.get("intro_wav", "")): INTRO, INTRO_WAV = JJ["intro"], JJ["intro_wav"]
OFF = 0.0
if INTRO:   # the creator's own spoken intro first, level-matched to the recitation, then the recitation shifted by OFF
    def _rd(p_):
        with wave.open(p_) as w_: return np.frombuffer(w_.readframes(w_.getnframes()), np.int16).astype(np.float32).reshape(-1, w_.getnchannels()), w_.getframerate()
    q_, sr_ = _rd(AUDIO); v_, _ = _rd(INTRO_WAV)
    lv = lambda x: np.sqrt(np.mean(np.sort((x.mean(1)**2).reshape(-1)[: len(x)//1024*1024].reshape(-1, 1024).mean(1))[-len(x)//2048:]))
    gap = np.zeros((int(0.35*sr_), 2), np.float32)
    mix = np.concatenate([v_, gap, q_]); OFF = (len(v_)+len(gap))/sr_
    AUDIO = f"{OUT}/with_intro.wav"
    with wave.open(AUDIO, "wb") as w_:
        w_.setnchannels(2); w_.setsampwidth(2); w_.setframerate(sr_); w_.writeframes(np.clip(mix, -32768, 32767).astype(np.int16).tobytes())
    SPEC = [(ws, [x+OFF for x in st], t1+OFF, n_, tr) for ws, st, t1, n_, tr in SPEC]
with wave.open(AUDIO) as w:
    sr = w.getframerate(); ch = w.getnchannels()
    a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32).reshape(-1, ch).mean(1)/32768
DUR = len(a)/sr; NF = int(DUR*FPS); hop = sr//FPS
db = 20*np.log10(np.array([np.sqrt(np.mean(a[i*hop:(i+1)*hop]**2)+1e-12) for i in range(NF)]))
raw = np.clip((db-np.percentile(db, 10))/(np.percentile(db, 98)-np.percentile(db, 10)+1e-6), 0, 1)
ENV = np.zeros(NF); m = 0
for i, e in enumerate(raw): m += (e-m)*(0.3 if e > m else 0.06); ENV[i] = m
MOUTH = np.zeros(NF); m = 0
for i, e in enumerate(raw): m += (e-m)*(0.6 if e > m else 0.35); MOUTH[i] = m
MOUTH[:int(OFF*FPS)] = 0
SEGS = [dict(words=ws, starts=st, t0=st[0]-0.35, t1=min(t1, DUR-0.3), num=n_, tr=tr) for ws, st, t1, n_, tr in SPEC]

# ---------------- flat illustration ----------------
FEMALE = JOB in ("kahf2", "saff", "furqan67")
FACES = FEMALE or bool(JJ) or JOB.startswith("nahl") or JOB in ("jinn", "baqarah154", "yunus", "ahzab35", "qalam", "kahf103", "fatir", "kahf10", "kahf4", "zalzalah")
AVATAR = JOB in ("kahf103",)
INK = (52, 46, 44, 255)
SKIN, SKIN_SH = ((244, 214, 190, 255), (228, 192, 166, 255)) if JOB == "fatir" else ((232, 183, 140, 255), (214, 160, 118, 255))
def person(kop="white", baju=(246, 243, 236), mic=False, hair=(40, 38, 46), mouth=True, avatar=False):
    L = avatar if isinstance(avatar, dict) else {}
    closed = avatar == "fatir" or L.get("eyes") == "closed"
    beard = "full" if avatar == "fatir" else L.get("beard")
    mick = "stand" if avatar == "fatir" else L.get("mic")
    """faceless jemaah, hands folded (qiyam). 1000x1500 sprite drawn at SS"""
    s = SS; im = Image.new("RGBA", (1000*s, 1500*s), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    S_ = lambda *p: [v*s for v in p]
    lw = 5*s; bj = baju + (255,); bsh = tuple(int(c*0.92) for c in baju) + (255,)
    # body / baju with rounded shoulders
    d.rounded_rectangle(S_(150, 600, 850, 1600), radius=200*s, fill=bj, outline=INK, width=lw)
    d.rectangle(S_(150+3, 1100, 850-3, 1600), fill=bj); d.line(S_(150, 1100, 150, 1500), fill=INK, width=lw); d.line(S_(850, 1100, 850, 1500), fill=INK, width=lw)
    d.polygon(S_(760, 700, 845, 820, 845, 1500, 790, 1500), fill=bsh)
    # neck + collar
    d.rectangle(S_(440, 520, 560, 640), fill=SKIN_SH, outline=INK, width=lw)
    d.rounded_rectangle(S_(405, 600, 595, 655), radius=18*s, fill=bj, outline=INK, width=lw)
    d.line(S_(500, 655, 500, 1000), fill=INK, width=4*s)
    for y in (700, 790, 880, 970): d.ellipse(S_(488, y-12, 512, y+12), fill=bj, outline=INK, width=3*s)
    if L.get("scarf"):   # chequered scarf over the shoulders
        for sx in (-1, 1):
            pts = [(500+sx*95, 615), (500+sx*35, 650), (500+sx*70, 1120), (500+sx*190, 1120), (500+sx*300, 690)]
            d.polygon(S_(*sum(pts, ())), fill=(238, 238, 236, 255), outline=INK)
            for k in range(8):
                y = 690 + k*55; d.line(S_(500+sx*60, y, 500+sx*240, y-50), fill=(40, 40, 44, 255), width=6*s)
    # seam dashes on chest
    for x0 in (330, 670):
        for y in range(700, 1000, 28): d.line(S_(x0, y, x0 + (8 if x0 < 500 else -8), y+14), fill=(170, 165, 158, 255), width=2*s)
    # arms: upper arms down the sides, forearms folded across the chest
    def limb(p, q, wdt, col):
        d.line(S_(*p, *q), fill=INK, width=(wdt+10)*s, joint="curve")
        for pt in (p, q): r = (wdt+10)/2; d.ellipse(S_(pt[0]-r, pt[1]-r, pt[0]+r, pt[1]+r), fill=INK)
        d.line(S_(*p, *q), fill=col, width=wdt*s, joint="curve")
        for pt in (p, q): r = wdt/2; d.ellipse(S_(pt[0]-r, pt[1]-r, pt[0]+r, pt[1]+r), fill=col)
    limb((225, 720), (250, 1010), 140, bj); limb((775, 720), (750, 1010), 140, bsh)
    if L.get("pose") == "doa":   # berdoa: forearms up, both palms open and cupped in front of the chest
        limb((250, 1030), (360, 900), 125, bj); limb((750, 1030), (640, 900), 125, bsh)
        for cx_, sh_ in ((395, SKIN), (605, SKIN_SH)):
            d.rounded_rectangle(S_(cx_-85, 760, cx_+85, 930), radius=70*s, fill=sh_, outline=INK, width=lw)
            for k in range(4): d.line(S_(cx_-60+k*40, 790, cx_-60+k*40, 850), fill=INK, width=3*s)
            d.arc(S_(cx_-55, 860, cx_+55, 920), 200, 340, fill=INK, width=3*s)
    else:
        limb((250, 1030), (470, 1035), 125, bj); limb((750, 1030), (545, 1015), 125, bsh)
        # hands: left under, right over
        d.ellipse(S_(420, 990, 575, 1095), fill=SKIN_SH, outline=INK, width=lw)
        d.rounded_rectangle(S_(470, 960, 640, 1060), radius=48*s, fill=SKIN, outline=INK, width=lw)
        for k in range(3): d.arc(S_(470+k*32, 985, 520+k*32, 1045), 120, 240, fill=INK, width=3*s)
    # head
    d.ellipse(S_(310, 360, 380, 470), fill=SKIN_SH, outline=INK, width=lw); d.ellipse(S_(620, 360, 690, 470), fill=SKIN_SH, outline=INK, width=lw)
    if avatar is True:
        d.ellipse(S_(292, 360, 362, 470), fill=SKIN_SH, outline=INK, width=lw); d.ellipse(S_(638, 360, 708, 470), fill=SKIN_SH, outline=INK, width=lw)
    if avatar is True:     # round, fuller face; short black hair; goatee (from the user's photo)
        d.ellipse(S_(318, 185, 682, 600), fill=SKIN, outline=INK, width=lw)
        d.chord(S_(318, 150, 682, 470), 180, 360, fill=hair + (255,), outline=INK, width=lw)
        d.polygon(S_(330, 300, 360, 262, 470, 258, 560, 250, 650, 270, 672, 310, 640, 300, 540, 285, 420, 292), fill=hair + (255,))
        d.chord(S_(340, 270, 660, 420), 200, 340, fill=SKIN)
        d.polygon(S_(468, 552, 532, 552, 522, 598, 500, 606, 478, 598), fill=hair + (255,))
        d.line(S_(470, 484, 500, 478, 530, 484), fill=hair + (255,), width=6*s, joint="curve")
        d.arc(S_(440, 540, 560, 610), 20, 160, fill=SKIN_SH, width=3*s)
    else: d.ellipse(S_(330, 190, 670, 590), fill=SKIN, outline=INK, width=lw)
    for sx in (-1, 1) if avatar is not True else ():   # hair visible at the temples, under the kopiah rim
        xs = [500 + sx*v for v in (168, 120, 112, 160)]
        d.polygon(S_(xs[0], 300, xs[1], 300, xs[2], 345, xs[3], 410), fill=hair + (255,))
    if FACES:
        for ex in (430, 570) if closed else ():   # closed eyes, khusyuk
            d.arc(S_(ex-24, 392, ex+24, 424), 20, 160, fill=INK, width=5*s)
            for k in (-14, 0, 14): d.line(S_(ex+k, 421, ex+k*1.2, 429), fill=INK, width=2*s)
            d.arc(S_(ex-30, 350, ex+30, 384), 205, 335, fill=hair + (255,), width=9*s)
        for ex in (430, 570) if not closed else ():   # eyes, brows
            d.ellipse(S_(ex-24, 392, ex+24, 424), fill=(255, 255, 255, 255), outline=INK, width=3*s)
            d.ellipse(S_(ex-13, 398, ex+13, 424), fill=(46, 34, 30, 255)); d.ellipse(S_(ex-4, 401, ex+3, 408), fill=(255, 255, 255, 255))
            d.arc(S_(ex-24, 388, ex+24, 430), 200, 340, fill=INK, width=5*s)
            d.arc(S_(ex-30, 350, ex+30, 384), 205, 335, fill=hair + (255,), width=8*s)
        if L.get("glasses"):
            for ex in (430, 570): d.rounded_rectangle(S_(ex-44, 380, ex+44, 440), radius=16*s, outline=(30, 30, 34, 255), width=6*s)
            d.line(S_(474, 400, 526, 400), fill=(30, 30, 34, 255), width=5*s)
        d.arc(S_(480, 420, 522, 478), 270, 90, fill=(170, 110, 80, 255), width=4*s)          # nose
        bl = tuple(int(a*0.65 + b*0.35) for a, b in zip(SKIN[:3], (240, 160, 140))) + (255,)   # opaque: a translucent fill would punch a hole in the sprite
        d.ellipse(S_(370, 450, 420, 480), fill=bl); d.ellipse(S_(580, 450, 630, 480), fill=bl)
        if mouth: d.arc(S_(462, 490, 538, 530), 20, 160, fill=(150, 70, 60, 255), width=5*s)
        if beard in ("short", "stubble"):
            bc = hair + (255,)
            if beard == "short":
                d.chord(S_(335, 300, 665, 640), 22, 158, fill=bc)
                d.chord(S_(452, 486, 548, 540), 180, 360, fill=SKIN)
            else:
                d.ellipse(S_(476, 548, 524, 578), fill=bc)
            d.line(S_(466, 492, 484, 485, 500, 489, 516, 485, 534, 492), fill=bc, width=8*s, joint="curve")
        if beard == "full":   # full dark beard + moustache
            bc = (58, 40, 32, 255)
            d.chord(S_(322, 230, 678, 668), 14, 166, fill=bc)
            for sx in (-1, 1): d.polygon(S_(500+sx*170, 330, 500+sx*150, 330, 500+sx*150, 520, 500+sx*172, 500), fill=bc)
            d.chord(S_(452, 486, 548, 540), 180, 360, fill=SKIN)
            d.line(S_(462, 494, 482, 486, 500, 490, 518, 486, 538, 494), fill=bc, width=12*s, joint="curve")
            d.arc(S_(322, 230, 678, 668), 14, 166, fill=INK, width=lw)
    # kopiah
    def standmic():
        if mick == "stand":
            d.line(S_(150, 1500, 250, 900, 395, 660), fill=(34, 34, 38, 255), width=14*s, joint="curve")
            d.polygon(S_(380, 640, 440, 595, 462, 620, 405, 670), fill=(40, 40, 44, 255))
            d.ellipse(S_(425, 570, 485, 622), fill=(30, 30, 34, 255), outline=INK, width=4*s)
        elif mick == "condenser":
            d.line(S_(250, 1500, 300, 900, 380, 700), fill=(34, 34, 38, 255), width=14*s, joint="curve")
            d.rounded_rectangle(S_(350, 520, 430, 700), radius=36*s, fill=(196, 198, 204, 255), outline=INK, width=4*s)
            for y in range(540, 690, 14): d.line(S_(358, y, 422, y), fill=(150, 152, 160, 255), width=2*s)
            d.rectangle(S_(352, 640, 428, 652), fill=(120, 122, 130, 255))
    if kop is None:
        if L.get("hair") in ("short", "curly"):
            d.chord(S_(322, 160, 678, 450), 180, 360, fill=hair + (255,), outline=INK, width=lw)
            d.polygon(S_(326, 300, 360, 270, 500, 262, 640, 270, 674, 300), fill=hair + (255,))
            if L["hair"] == "curly":
                for k in range(13):
                    a = math.pi*(1 + k/12); x = 500 + 182*math.cos(a); y = 305 + 150*math.sin(a)
                    d.ellipse(S_(x-30, y-30, x+30, y+30), fill=hair + (255,))
        standmic()
        if avatar is True:   # collar trim like his work shirt
            # stand microphone in front, as in the photo
            d.line(S_(150, 1500, 250, 900, 395, 640), fill=(34, 34, 38, 255), width=14*s, joint="curve")
            d.polygon(S_(380, 620, 440, 575, 462, 600, 405, 650), fill=(40, 40, 44, 255))
            d.ellipse(S_(425, 548, 485, 600), fill=(190, 192, 198, 255), outline=INK, width=4*s)
            for k in range(3): d.line(S_(435+k*14, 556, 448+k*14, 594), fill=(140, 142, 150, 255), width=2*s)
            d.line(S_(410, 640, 590, 640), fill=(40, 160, 150, 255), width=5*s)
            d.line(S_(160, 760, 330, 690), fill=(40, 160, 150, 255), width=5*s); d.line(S_(840, 760, 670, 690), fill=(40, 160, 150, 255), width=5*s)
        return im.resize((1000, 1500), Image.LANCZOS)
    kc = {"grey": ((150, 152, 156), (118, 120, 126)), "maroon": ((132, 34, 40), (158, 62, 66)), "white": ((250, 249, 245), (205, 200, 190)), "black": ((58, 56, 60), (90, 88, 94)), "cream": ((240, 232, 214), (200, 188, 165))}[kop]
    d.chord(S_(318, 105, 682, 420), 180, 360, fill=kc[0] + (255,), outline=INK, width=lw)
    d.rectangle(S_(318, 262, 682, 318), fill=kc[0] + (255,)); d.line(S_(318, 262, 318, 318), fill=INK, width=lw); d.line(S_(682, 262, 682, 318), fill=INK, width=lw)
    d.arc(S_(318, 280, 682, 360), 180, 360, fill=INK, width=lw)
    for y in range(150, 300, 18):
        for x in range(340, 662, 18):
            if (x-500)**2/180**2 + (y-262)**2/150**2 < 0.92: d.ellipse(S_(x-2, y-2, x+2, y+2), fill=kc[1] + (255,))
    for x in range(330, 670, 22): d.line(S_(x, 270, x+10, 270), fill=kc[1] + (255,), width=2*s)
    d.ellipse(S_(450, 118, 550, 138), outline=kc[1] + (255,), width=2*s)
    standmic()
    if mic:   # headset: band over the head, boom to the mouth
        d.arc(S_(300, 220, 400, 470), 150, 260, fill=(40, 40, 44, 255), width=12*s)
        d.ellipse(S_(318, 385, 372, 455), fill=(40, 40, 44, 255))
        if FACES:
            d.line(S_(350, 440, 370, 500, 395, 540, 420, 556), fill=(40, 40, 44, 255), width=9*s, joint="curve")
            d.ellipse(S_(405, 538, 462, 576), fill=(30, 30, 34, 255)); d.ellipse(S_(416, 544, 436, 555), fill=(110, 110, 120, 255))
        else:
            d.line(S_(350, 440, 380, 500, 430, 530, 470, 538), fill=(40, 40, 44, 255), width=9*s, joint="curve")
            d.ellipse(S_(455, 518, 520, 560), fill=(30, 30, 34, 255)); d.ellipse(S_(468, 524, 490, 536), fill=(110, 110, 120, 255))
    return im.resize((1000, 1500), Image.LANCZOS)

def muslimah(hij=(214, 190, 214), dress=(236, 226, 240), closed=False, mic=False):
    """young woman in hijab, same face layout as person() so the lip-sync mouth lands right"""
    s = SS; im = Image.new("RGBA", (1000*s, 1500*s), (0, 0, 0, 0)); d = ImageDraw.Draw(im); S_ = lambda *p: [v*s for v in p]; lw = 5*s
    hc = hij + (255,); hs = tuple(int(c*0.9) for c in hij) + (255,); dc = dress + (255,)
    d.rounded_rectangle(S_(160, 760, 840, 1600), radius=220*s, fill=dc, outline=INK, width=lw)
    d.polygon(S_(290, 470, 710, 470, 830, 900, 500, 1000, 170, 900), fill=hc, outline=INK, width=lw)   # drape
    d.polygon(S_(600, 560, 820, 890, 660, 940), fill=hs)
    d.ellipse(S_(285, 140, 715, 650), fill=hc, outline=INK, width=lw)
    d.ellipse(S_(360, 232, 640, 600), fill=(250, 246, 248, 255))                                      # inner cap
    d.ellipse(S_(372, 248, 628, 592), fill=SKIN, outline=INK, width=lw)
    d.arc(S_(372, 230, 628, 420), 200, 340, fill=(250, 246, 248, 255), width=22*s)
    if closed:
        for ex in (440, 560):
            d.arc(S_(ex-22, 392, ex+22, 422), 20, 160, fill=INK, width=5*s)
            for k in (-12, 0, 12): d.line(S_(ex+k, 419, ex+k*1.25, 428), fill=INK, width=2*s)
    else:
        for ex in (440, 560):
            d.ellipse(S_(ex-22, 392, ex+22, 424), fill=(255, 255, 255, 255), outline=INK, width=3*s)
            d.ellipse(S_(ex-12, 398, ex+12, 424), fill=(60, 40, 32, 255)); d.ellipse(S_(ex-4, 401, ex+3, 408), fill=(255, 255, 255, 255))
            d.arc(S_(ex-22, 388, ex+22, 430), 200, 340, fill=INK, width=5*s)
    for ex in (440, 560): d.arc(S_(ex-28, 356, ex+28, 386), 205, 335, fill=(90, 62, 50, 255), width=6*s)
    d.arc(S_(484, 425, 516, 474), 270, 90, fill=(190, 130, 105, 255), width=4*s)
    d.ellipse(S_(385, 452, 430, 480), fill=(240, 150, 150, 110)); d.ellipse(S_(570, 452, 615, 480), fill=(240, 150, 150, 110))
    if not mic: d.arc(S_(466, 488, 534, 526), 20, 160, fill=(170, 80, 80, 255), width=5*s)
    if mic:   # studio condenser on a boom
        d.line(S_(120, 1500, 230, 960, 360, 700), fill=(34, 34, 38, 255), width=14*s, joint="curve")
        d.rounded_rectangle(S_(320, 560, 410, 760), radius=40*s, fill=(40, 40, 46, 255), outline=INK, width=4*s)
        for y in range(580, 740, 16): d.line(S_(330, y, 400, y), fill=(80, 80, 90, 255), width=2*s)
    return im.resize((1000, 1500), Image.LANCZOS)

def make_bg():
    y = np.linspace(0, 1, H)[:, None]
    top, mid, bot = np.array([243, 226, 176]), np.array([246, 238, 214]), np.array([252, 250, 245])
    col = np.where(y < 0.55, top + (mid-top)*(y/0.55), mid + (bot-mid)*((y-0.55)/0.45))
    img = np.repeat(col[:, None, :], W, 1).reshape(H, W, 3)
    img *= (1 - 0.018*(np.arange(H) % 6 < 3))[:, None, None]            # fine horizontal lines
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).convert("RGBA")
def make_mountain_bg():
    """night on a high summit: starry sky, moon, layered ridges far below, rocky peak the figure stands on"""
    y = np.linspace(0, 1, H)[:, None]
    c0, c1, c2 = np.array([8, 12, 34]), np.array([30, 36, 84]), np.array([84, 70, 110])
    col = np.where(y < 0.5, c0 + (c1-c0)*(y/0.5), c1 + (c2-c1)*np.clip((y-0.5)/0.25, 0, 1))
    im = Image.fromarray(np.repeat(col[:, None, :], W, 1).reshape(H, W, 3).astype(np.uint8)).convert("RGBA")
    r = np.random.default_rng(11); st = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(st)
    for k in range(420):
        x, yy = r.uniform(0, W), r.uniform(0, H*0.72)*r.uniform(0.35, 1); a = int(r.uniform(90, 255)); rr = r.choice([1, 1, 1.5, 2, 2.6])
        d.ellipse([x-rr, yy-rr, x+rr, yy+rr], fill=(255, 250, 235, a))
    for k in range(900):   # milky way band
        t_ = r.uniform(0, 1); x = W*t_ + r.normal(0, 60); yy = 120 + 520*t_ + r.normal(0, 55); d.point((x, yy), fill=(220, 210, 255, int(r.uniform(40, 120))))
    im.alpha_composite(st.filter(ImageFilter.GaussianBlur(0.6))); im.alpha_composite(st)
    gl = Image.new("RGBA", (W, H), (0, 0, 0, 0)); dg = ImageDraw.Draw(gl)
    dg.ellipse([800, 500, 1000, 700], fill=(255, 240, 200, 70)); im.alpha_composite(gl.filter(ImageFilter.GaussianBlur(60)))
    d = ImageDraw.Draw(im); d.ellipse([840, 540, 960, 660], fill=(255, 246, 220, 255)); d.ellipse([872, 526, 992, 646], fill=tuple(int(v) for v in col[int(0.3*H)]) + (255,))
    for k, (base, amp, colr) in enumerate([(1180, 90, (52, 52, 96)), (1290, 70, (40, 40, 78)), (1400, 60, (30, 30, 60))]):
        xs = np.arange(0, W+40, 40); ys = base - amp*np.abs(np.sin(xs/(170+60*k) + k*1.7)) - r.uniform(0, 25, len(xs))
        d.polygon([(0, H)] + list(zip(xs, ys)) + [(W, H)], fill=colr + (255,))
        if k == 1:
            for j in range(26): x = r.uniform(0, W); yl = 1330+r.uniform(0, 60); d.ellipse([x-2, yl-2, x+2, yl+2], fill=(255, 210, 120, 200))
    mist = Image.new("RGBA", (W, H), (0, 0, 0, 0)); dm = ImageDraw.Draw(mist)
    dm.rectangle([0, 1260, W, 1440], fill=(170, 170, 210, 60)); im.alpha_composite(mist.filter(ImageFilter.GaussianBlur(50)))
    return im
def make_rock():
    """summit rock in front of the praying figure's legs, with cool moonlight on its edge"""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    pts = [(0, 1700), (120, 1620), (260, 1560), (400, 1530), (540, 1500), (690, 1530), (830, 1570), (960, 1630), (W, 1680), (W, H), (0, H)]
    d.polygon(pts, fill=(26, 24, 40, 255)); d.line(pts[:9], fill=(120, 124, 170, 255), width=5)
    for a_, b_ in [((300, 1600), (380, 1700)), ((620, 1580), (560, 1720)), ((820, 1640), (900, 1760))]: d.line([a_, b_], fill=(48, 46, 66, 255), width=4)
    return im
def make_room_bg():
    """dark room at night: wall, window with crescent moon and stars, wooden floor, a prayer mat"""
    y = np.linspace(0, 1, H)[:, None]
    c0, c1 = np.array([14, 16, 34]), np.array([30, 28, 52])
    col = c0 + (c1-c0)*y
    im = Image.fromarray(np.repeat(col[:, None, :], W, 1).reshape(H, W, 3).astype(np.uint8)).convert("RGBA"); d = ImageDraw.Draw(im)
    d.rectangle([0, 1070, W, H], fill=(34, 24, 22, 255))                       # floor
    for k in range(8): d.line([(0, 1070+k*70+k*k*6), (W, 1070+k*70+k*k*6)], fill=(44, 32, 28, 255), width=3)
    wx0, wy0, wx1, wy1 = 640, 560, 960, 880                                       # window
    sky = Image.new("RGBA", (wx1-wx0, wy1-wy0), (20, 30, 70, 255)); ds = ImageDraw.Draw(sky); r = np.random.default_rng(3)
    for k in range(60): x_, y_ = r.uniform(0, wx1-wx0), r.uniform(0, wy1-wy0); rr = r.choice([1, 1.5, 2]); ds.ellipse([x_-rr, y_-rr, x_+rr, y_+rr], fill=(255, 250, 230, int(r.uniform(120, 255))))
    ds.ellipse([190, 50, 270, 130], fill=(255, 244, 214, 255)); ds.ellipse([212, 40, 292, 120], fill=(20, 30, 70, 255))
    im.alpha_composite(sky, (wx0, wy0))
    d.rectangle([wx0, wy0, wx1, wy1], outline=(70, 52, 40, 255), width=16); d.line([((wx0+wx1)//2, wy0), ((wx0+wx1)//2, wy1)], fill=(70, 52, 40, 255), width=10)
    d.line([(wx0, (wy0+wy1)//2), (wx1, (wy0+wy1)//2)], fill=(70, 52, 40, 255), width=10)
    gl = Image.new("RGBA", (W, H), (0, 0, 0, 0)); dg = ImageDraw.Draw(gl); dg.polygon([(wx0, wy1), (wx1, wy1), (wx1+120, 1200), (wx0-60, 1200)], fill=(120, 140, 220, 30))
    im.alpha_composite(gl.filter(ImageFilter.GaussianBlur(20)))
    # sejadah in perspective, mihrab end on the left
    mat = [(150, 1000), (930, 1000), (990, 1110), (90, 1110)]
    d.polygon(mat, fill=(128, 28, 40, 255), outline=(214, 170, 80, 255), width=6)
    d.polygon([(185, 1012), (895, 1012), (945, 1098), (135, 1098)], outline=(214, 170, 80, 255), width=3)
    d.polygon([(200, 1092), (205, 1030), (240, 1014), (275, 1030), (280, 1092)], outline=(214, 170, 80, 255), width=4)
    for k in range(6): x_ = 360+k*95; d.ellipse([x_, 1040, x_+40, 1070], outline=(190, 140, 70, 255), width=3)
    return im
def make_boy():
    """boy in sujud, side view facing left (towards the qibla), white baju and kopiah. Full-frame RGBA, drawn at 2x"""
    s = 2; im = Image.new("RGBA", (W*s, H*s), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    P = lambda *xy: [v*s for v in xy]; ink = (40, 34, 40, 255); bj, bs = (246, 244, 238, 255), (214, 212, 206, 255); lw = 6*s
    skin, skin_s = (232, 186, 146, 255), (212, 164, 124, 255)
    # feet / lower legs along the mat
    d.rounded_rectangle(P(600, 1030, 860, 1080), radius=24*s, fill=bs, outline=ink, width=lw)
    d.ellipse(P(830, 1040, 885, 1082), fill=skin_s, outline=ink, width=lw)
    # thigh + back + hips (one robe shape)
    d.polygon(P(430, 930, 520, 880, 650, 850, 720, 880, 730, 960, 690, 1060, 600, 1060, 560, 990, 470, 1010), fill=bj, outline=ink)
    d.line(P(430, 930, 520, 880, 650, 850, 720, 880, 730, 960, 690, 1060), fill=ink, width=lw, joint="curve")
    d.line(P(600, 1060, 640, 960), fill=bs, width=10*s)
    # arm: shoulder -> elbow -> hand flat on the mat
    d.line(P(470, 960, 430, 1035, 320, 1060), fill=ink, width=48*s, joint="curve"); d.line(P(470, 960, 430, 1035, 320, 1060), fill=bj, width=36*s, joint="curve")
    d.ellipse(P(268, 1046, 330, 1082), fill=skin, outline=ink, width=lw)
    # head down, forehead on the mat; kopiah towards the qibla
    d.ellipse(P(330, 960, 450, 1072), fill=skin, outline=ink, width=lw)
    d.chord(P(316, 950, 440, 1074), 110, 250, fill=bj, outline=ink, width=lw)
    d.arc(P(395, 1000, 430, 1040), 300, 60, fill=skin_s, width=4*s)       # ear
    return im.resize((W, H), Image.LANCZOS)
def draw_sujud(c, t, e):
    """candle with flickering flame and warm glow, then the boy (slow breathing, a faint sob now and then)"""
    fl = 0.85 + 0.1*math.sin(t*13.1) + 0.06*math.sin(t*7.3+1) + 0.04*math.sin(t*29)
    gl = GLOW.copy(); gl.putalpha(gl.split()[3].point(lambda v, f=fl: int(v*f))); c.alpha_composite(gl)
    d = ImageDraw.Draw(c); cx, top = 175, 930
    d.rectangle([cx-24, top, cx+24, 1045], fill=(246, 238, 220, 255), outline=(60, 50, 50, 255), width=4)
    d.ellipse([cx-24, top-8, cx+24, top+8], fill=(255, 250, 236, 255), outline=(60, 50, 50, 255), width=3)
    d.ellipse([cx-46, 1036, cx+46, 1056], fill=(170, 140, 90, 255), outline=(60, 50, 50, 255), width=3)
    h = 46*fl; sw = 3*math.sin(t*5.7)
    d.ellipse([cx-12+sw, top-8-h, cx+12+sw, top-4], fill=(255, 200, 90, 255)); d.ellipse([cx-6+sw, top-8-h*0.6, cx+6+sw, top-6], fill=(255, 246, 210, 255))
    d.line([(cx, top-10), (cx, top-2)], fill=(40, 30, 30, 255), width=3)
    sob = 2.2*max(0, math.sin(t*0.9))**8*math.sin(t*22); br = 0.012*math.sin(2*math.pi*t/4.2)
    b = BOY.resize((W, int(H*(1+br))), Image.BICUBIC); c.alpha_composite(b, (0, int(-1072*br + sob)))

    """Masjidil Haram at night: sky, clock tower, minarets, lit arcades, the Kaaba, white marble mataf"""
    y = np.linspace(0, 1, H)[:, None]
    c0, c1, c2 = np.array([12, 18, 44]), np.array([38, 46, 92]), np.array([120, 96, 96])
    col = np.where(y < 0.42, c0 + (c1-c0)*(y/0.42), c1 + (c2-c1)*np.clip((y-0.42)/0.12, 0, 1))
    im = Image.fromarray(np.repeat(col[:, None, :], W, 1).reshape(H, W, 3).astype(np.uint8)).convert("RGBA"); d = ImageDraw.Draw(im)
    r = np.random.default_rng(5)
    for k in range(120):
        x, yy = r.uniform(0, W), r.uniform(0, 600); rr = r.uniform(0.8, 2.0); d.ellipse([x-rr, yy-rr, x+rr, yy+rr], fill=(255, 255, 255, int(r.uniform(80, 220))))
    # clock tower
    d.polygon([(150, 1070), (150, 580), (190, 540), (190, 430), (230, 370), (270, 430), (270, 540), (310, 580), (310, 1070)], fill=(52, 56, 84, 255))
    d.ellipse([180, 450, 280, 550], fill=(230, 246, 236, 255)); d.ellipse([196, 466, 264, 534], fill=(196, 232, 210, 255))
    d.line([(230, 370), (230, 310)], fill=(220, 200, 120, 255), width=6); d.arc([214, 290, 246, 322], 300, 160, fill=(240, 214, 120, 255), width=5)
    # minarets
    for mx, top in ((80, 520), (1000, 480), (930, 560)):
        d.rectangle([mx-14, top, mx+14, 900], fill=(190, 186, 176, 255)); d.polygon([(mx-16, top), (mx, top-70), (mx+16, top)], fill=(170, 166, 158, 255))
        for yy in (top+60, top+180): d.rectangle([mx-20, yy, mx+20, yy+10], fill=(255, 220, 150, 255))
        d.ellipse([mx-5, top-90, mx+5, top-80], fill=(140, 255, 170, 255))
    # lit arcades (two tiers)
    d.rectangle([0, 820, W, 1080], fill=(206, 200, 188, 255))
    for row, (y0, y1) in enumerate(((840, 940), (960, 1060))):
        for x in range(-20, W, 70):
            d.rectangle([x+10, y0+30, x+56, y1], fill=(255, 214, 140, 255)); d.pieslice([x+10, y0+8, x+56, y0+52], 180, 360, fill=(255, 214, 140, 255))
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(glow); gd.rectangle([0, 830, W, 1070], fill=(255, 200, 120, 90))
    im = Image.alpha_composite(im, glow.filter(ImageFilter.GaussianBlur(40))); d = ImageDraw.Draw(im)
    # mataf floor
    d.rectangle([0, 1080, W, H], fill=(236, 234, 228, 255))
    for k in range(-12, 13): d.line([(W/2 + k*40, 1080), (W/2 + k*260, H)], fill=(222, 220, 214, 255), width=2)
    # Kaaba (front + side face)
    kx0, kx1, ky0, ky1 = 120, 640, 640, 1180
    d.polygon([(kx1, ky0), (kx1+120, ky0+40), (kx1+120, ky1-20), (kx1, ky1)], fill=(14, 14, 16, 255))
    d.rectangle([kx0, ky0, kx1, ky1], fill=(22, 22, 25, 255))
    for x in range(kx0+20, kx1, 36): d.line([(x, ky0), (x, ky1)], fill=(30, 30, 34, 255), width=2)
    for (a, b, c_, dd) in ((kx0, ky0+110, kx1, ky0+160), ):
        d.rectangle([a, b, c_, dd], fill=(196, 160, 70, 255))
        d.polygon([(kx1, b), (kx1+120, b+36), (kx1+120, dd+34), (kx1, dd)], fill=(170, 136, 58, 255))
        for x in range(a+12, c_-10, 30): d.arc([x, b+10, x+24, dd-10], 180, 360, fill=(120, 90, 30, 255), width=3)
    d.rectangle([kx0+40, ky0+230, kx0+110, ky0+330], fill=(160, 126, 54, 255))
    d.rectangle([kx1-150, ky1-300, kx1-70, ky1-40], fill=(200, 164, 76, 255), outline=(150, 116, 46, 255), width=4)
    d.rectangle([kx0, ky1-18, kx1, ky1], fill=(196, 190, 180, 255))
    return im
GUNUNG = bool(JJ) and JJ.get("scene") == "gunung"
SUJUD = bool(JJ) and JJ.get("scene") == "sujud"
BG = make_kaaba_bg() if KAABA else make_mountain_bg() if GUNUNG else make_room_bg() if SUJUD else make_bg()
if SUJUD:
    BOY = make_boy(); g_ = Image.new("RGBA", (W, H), (0, 0, 0, 0)); dg_ = ImageDraw.Draw(g_)
    dg_.ellipse([-260, 620, 620, 1380], fill=(255, 170, 70, 120)); dg_.ellipse([60, 820, 300, 1080], fill=(255, 210, 120, 140))
    GLOW = g_.filter(ImageFilter.GaussianBlur(90))
ROCK = make_rock() if GUNUNG else None
PHOTO = JOB in ()
if PHOTO:
    import cv2; sys.path.insert(0, S); import mouth
    _p = Image.open(f"{S}/w4/cut.png"); PH_ARR = np.asarray(_p.resize((int(_p.width*2.2), int(_p.height*2.2)), Image.LANCZOS)).copy()
    _a = PH_ARR[..., 3].astype(np.float32); _a[:, :60] *= np.linspace(0, 1, 60)[None, :]; PH_ARR[..., 3] = _a.astype(np.uint8)
    mouth.MX, mouth.MY, mouth.MW = 546, 334, 35
LOOKS = {"baqarah154": dict(skin=((236, 200, 170, 255), (218, 178, 146, 255)), kop="white", beard="short", eyes="closed", mic="stand", baju=(36, 36, 40)),
         "yunus": dict(skin=((118, 78, 56, 255), (100, 64, 46, 255)), kop=None, hair="short", glasses=True, beard="stubble", mic="stand", baju=(236, 196, 156)),
         "ahzab35": dict(skin=((240, 206, 178, 255), (222, 184, 154, 255)), kop="white", beard="full", eyes="closed", mic="stand", baju=(40, 40, 46), hair_col=(58, 40, 32)),
         "kahf10": dict(skin=((128, 86, 62, 255), (110, 72, 52, 255)), kop=None, hair="curly", eyes="closed", beard="stubble", mic="stand", baju=(250, 250, 250)),
         "kahf4": dict(skin=((222, 182, 148, 255), (204, 162, 128, 255)), kop="black", beard="short", eyes="closed", mic="condenser", scarf=True, baju=(46, 46, 52)),
         "jinn": dict(skin=((126, 86, 62, 255), (108, 72, 52, 255)), kop="grey", eyes="closed", beard="stubble", mic="stand", baju=(78, 108, 150)),
         "zalzalah": dict(skin=((118, 78, 56, 255), (100, 64, 46, 255)), kop=None, hair="short", glasses=True, beard="stubble", mic="stand", baju=(40, 40, 46))}
for _j in ("nahl1", "nahl2", "nahl3"): LOOKS[_j] = dict(skin=((236, 200, 170, 255), (218, 178, 146, 255)), kop="white", beard="short", eyes="closed", mic="stand", baju=(36, 36, 44))
if JJ: LOOKS[JOB] = {k: (tuple(tuple(x) for x in v) if k == "skin" else tuple(v) if isinstance(v, list) else v) for k, v in JJ["look"].items()}
if JOB in LOOKS:
    _lk = LOOKS[JOB]; _old = (SKIN, SKIN_SH); SKIN, SKIN_SH = _lk["skin"]
    FRONT = person(_lk["kop"], baju=_lk["baju"], mic=False, mouth=False, hair=_lk.get("hair_col", (24, 22, 26)), avatar=_lk).resize((1150, 1725), Image.LANCZOS)
    SKIN, SKIN_SH = _old
else: FRONT = person("maroon", baju=(250, 249, 246), mic=False, mouth=False, avatar="fatir").resize((1150, 1725), Image.LANCZOS) if JOB == "fatir" else (person(None, mic=False, mouth=False, avatar=True) if AVATAR else person("white", mic=True, mouth=not FACES)).resize((1150, 1725), Image.LANCZOS)
BACK = [(person("white", (244, 240, 232)), -330, 700, 0.78, 0.0), (person("white", (240, 232, 212)), -80, 640, 0.72, 1.3),
        (person("black", (238, 226, 200)), 830, 650, 0.74, 2.1), (person("white", (246, 243, 236)), 1130, 700, 0.8, 3.0)]
if FEMALE:
    _old = (SKIN, SKIN_SH); SKIN, SKIN_SH = (244, 214, 190, 255), (228, 192, 166, 255)
    FRONT = muslimah(closed=True, mic=True).resize((1150, 1725), Image.LANCZOS)
    BACK = [(muslimah((250, 248, 244), (240, 236, 230)), -330, 700, 0.78, 0.0), (muslimah((226, 212, 190), (236, 228, 214)), -80, 640, 0.72, 1.3),
            (muslimah((196, 214, 232), (226, 232, 240)), 830, 650, 0.74, 2.1), (muslimah((236, 200, 210), (244, 232, 236)), 1130, 700, 0.8, 3.0)]
    SKIN, SKIN_SH = _old
BACK_IMG = []
if KAABA or GUNUNG or SUJUD: BACK = []
for spr, x, y, sc, ph in BACK:
    sp = spr.resize((int(1000*sc), int(1500*sc)), Image.LANCZOS)
    arr = np.asarray(sp).astype(np.float32); arr[..., :3] = arr[..., :3]*0.9 + np.array([246, 236, 212])*0.1
    BACK_IMG.append((Image.fromarray(arr.astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6)), x, y, ph))
FADE = Image.new("RGBA", (W, H), (0, 0, 0, 0))
fa = np.zeros((H, W, 4), np.uint8); fa[..., :3] = (20, 18, 32) if GUNUNG or SUJUD else (252, 251, 248)
fa[..., 3] = (np.clip((np.arange(H)-1500)/420, 0, 1)**1.3*235).astype(np.uint8)[:, None]
FADE = Image.fromarray(fa, "RGBA")

# ---------------- text ----------------
FA = ImageFont.truetype(f"{S}/npm/font/package/files/amiri-quran-arabic-400-normal.woff", 74, layout_engine=ImageFont.Layout.RAQM)
FT = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Bold.otf", 37)
FTB = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Bold.otf", 48)
FTI = ImageFont.truetype("/usr/share/fonts/opentype/inter/InterDisplay-MediumItalic.otf", 62)
FTS = ImageFont.truetype("/usr/share/fonts/opentype/inter/InterDisplay-MediumItalic.otf", 36)
RTL = dict(direction="rtl"); LH = 116
def shadowed(im, r=6, k=2.4, col=(35, 25, 15)):
    al = im.split()[3].filter(ImageFilter.GaussianBlur(r)).point(lambda v: min(255, int(v*k)))
    sh = Image.new("RGBA", im.size, col + (0,)); sh.putalpha(al); return Image.alpha_composite(sh, im)
def word_sprite(wd, col):
    bb = FA.getbbox(wd, **RTL); im = Image.new("RGBA", (bb[2]-bb[0]+40, 280), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((20-bb[0], 40), wd, font=FA, fill=col, **RTL); return shadowed(im)
WHITE, GOLD, DIM = (255, 255, 255, 255), (250, 196, 60, 255), (255, 255, 255, 255)
for seg in SEGS:
    words = seg["words"] + ([num(seg["num"])] if seg["num"] else [])
    sp = FA.getlength(" ", **RTL); lines, cur, cw = [], [], 0
    for i, wd in enumerate(words):
        wl = FA.getlength(wd, **RTL)
        if cur and cw + sp + wl > 880: lines.append((cur, cw)); cur, cw = [], 0
        cw = cw + (sp if cur else 0) + wl; cur.append((i, wd, wl))
    lines.append((cur, cw)); pos = {}
    for li, (ln, lw) in enumerate(lines):
        x = W/2 + lw/2
        for i, wd, wl in ln: pos[i] = (x - wl, li*LH); x -= wl + sp
    seg["pos"], seg["nl"] = pos, (len(lines) if words else 0)
    seg["spr"] = {c: [word_sprite(wd, col) for wd in words] for c, col in (("g", GOLD), ("w", WHITE), ("d", DIM))}
    ft_, lh_ = (FT, 47) if words else (FTB, 62)
    tr = Image.new("RGBA", (W, 520), (0, 0, 0, 0)); d = ImageDraw.Draw(tr); y = 10; line, out = "", []
    for wd in seg["tr"].split():
        if ft_.getlength(line+" "+wd) > (860 if words else 900) and line: out.append(line); line = wd
        else: line = (line+" "+wd).strip()
    out.append(line)
    for ln in out: d.text((W/2, y), ln, font=ft_, fill=WHITE, anchor="ma"); y += lh_
    seg["tr_img"] = shadowed(tr, 4, 1.6)
    seg["tr_y"] = seg["nl"]*LH + 115 if words else 0
    seg["h"] = seg["tr_y"] + y
bb_ = np.zeros((1000, W, 4), np.uint8); yy_ = np.linspace(-1, 1, 1000)[:, None]
bb_[..., 3] = (np.exp(-(yy_*2.2)**2)*95).astype(np.uint8).repeat(W, 1); bb_[..., :3] = (60, 42, 24)
BAND = Image.fromarray(bb_, "RGBA")
TITLE_IMG = Image.new("RGBA", (W, 240), (0, 0, 0, 0)); td = ImageDraw.Draw(TITLE_IMG)
td.text((W/2, 20), TITLE[0], font=FTI, fill=(255, 255, 255, 255) if KAABA or GUNUNG or SUJUD else (28, 26, 24, 255), anchor="ma")
td.text((W/2, 105), TITLE[1], font=FTS, fill=(240, 220, 170, 255) if KAABA or GUNUNG or SUJUD else (60, 52, 40, 230), anchor="ma")
QARI = {"jinn": "Qari: Nidhoil Ibrahim  •  @nidhoil_ibrahim", "fatir": "Suara: @everyday.tilawah", "zalzalah": "Qari: Zakaria Mohammed", "yunus": "Qari: Zakaria Mohammed", "nahl1": "Qari: Muhammed Yahya Yildizhan", "nahl2": "Qari: Muhammed Yahya Yildizhan", "nahl3": "Qari: Muhammed Yahya Yildizhan", "baqarah154": "Sumber: Masjid As-Sunnah  •  @sunnahmoschee",
        "kahf4": "Qari: Adi Amar Haikal Husin", "kahf2": "Qariah: Mennatallah Ramadan", "saff": "Qariah: Mennatallah Ramadan",
        "furqan67": "Qariah: Mennatallah Ramadan", "qalam": "Suara: @qo_ran07", "kursi": "Qari: @muzammilhb"}.get(JOB) if not JJ else JJ["qari"]
if QARI:
    td.rounded_rectangle([W/2 - FTS.getlength(QARI)/2 - 26, 156, W/2 + FTS.getlength(QARI)/2 + 26, 212], radius=28,
                         fill=(255, 255, 255, 40) if KAABA or GUNUNG or SUJUD else (60, 46, 30, 28))
    td.text((W/2, 164), QARI, font=FTS, fill=(255, 255, 255, 255) if KAABA or GUNUNG or SUJUD else (70, 56, 36, 255), anchor="ma")
INTRO_IMG = None
if INTRO:
    FIN = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Bold.otf", 50)
    ti = Image.new("RGBA", (W, 520), (0, 0, 0, 0)); d_ = ImageDraw.Draw(ti); y_ = 10; line, out_ = "", []
    for wd in INTRO.split():
        if FIN.getlength(line+" "+wd) > 900 and line: out_.append(line); line = wd
        else: line = (line+" "+wd).strip()
    out_.append(line)
    for ln in out_: d_.text((W/2, y_), ln, font=FIN, fill=(255, 255, 255, 255), anchor="ma"); y_ += 66
    INTRO_IMG = shadowed(ti, 4, 1.6); INTRO_H = y_
if SUJUD: FRONT = Image.new("RGBA", (1150, 1725), (0, 0, 0, 0)); FACES = False
def smooth01(x): x = min(1, max(0, x)); return x*x*(3-2*x)

def frame(i):
    t = i/FPS; e = float(ENV[min(i, NF-1)])
    c = BG.copy()
    if KAABA:   # pilgrims in tawaf, moving across the mataf
        dd = ImageDraw.Draw(c); rr = np.random.default_rng(21)
        for k in range(140):
            lane = rr.uniform(0, 1); sz = 0.45 + 0.75*lane; yb = 1110 + 220*lane; v = (14 + 22*lane)*(1 if rr.uniform() < 0.5 else 1)
            x = (rr.uniform(0, W+200) + v*t) % (W+200) - 100
            col = (246, 246, 242, 255) if rr.uniform() < 0.7 else (40, 40, 46, 255)
            dd.ellipse([x-9*sz, yb-44*sz, x+9*sz, yb], fill=col); dd.ellipse([x-6*sz, yb-58*sz, x+6*sz, yb-44*sz], fill=(150, 108, 80, 255))
    for spr, x, y, ph in BACK_IMG:
        br = math.sin(2*math.pi*t/5.2 + ph)
        c.alpha_composite(spr, (int(x), int(y + 3*br)))
    if SUJUD: draw_sujud(c, t, e)
    # imam: breathing + slight sway, very slow push-in
    br = math.sin(2*math.pi*t/4.6); sc = 1.0 + 0.004*br + 0.008*e
    if PHOTO:   # real photo cut-out, jaw-drop lip-sync
        p = mouth.open_mouth(PH_ARR, min(13.0, 15*float(MOUTH[min(i, NF-1)])*(0.8+0.2*math.sin(t*17))))
        f = Image.fromarray(p, "RGBA").resize((int(PH_ARR.shape[1]*sc), int(PH_ARR.shape[0]*sc)), Image.BICUBIC)
        c.alpha_composite(f, (int(W/2 - 561*sc), int(1500 - PH_ARR.shape[0]*sc - 3*br)))
    f = FRONT.resize((int(1150*sc), int(1725*sc)), Image.BICUBIC)
    if FACES:
        k_ = 1.15*sc; md = ImageDraw.Draw(f); op = 34*float(MOUTH[min(i, NF-1)])*(0.75+0.25*math.sin(t*17))
        cx, cy = 500*k_, 500*k_
        md.chord([cx-30*k_, cy-6*k_, cx+30*k_, cy+(8+op)*k_], 0, 180, fill=(120, 40, 44, 255), outline=(110, 55, 50, 255), width=4)
        md.line([cx-30*k_, cy, cx+30*k_, cy], fill=(110, 55, 50, 255), width=4)
    if not PHOTO:
        f = f.rotate(0.5*math.sin(2*math.pi*t/7.7), resample=Image.BICUBIC, center=(575*sc, 1725*sc))
        if GUNUNG:   # smaller figure standing on the summit
            f = f.resize((int(f.width*0.7), int(f.height*0.7)), Image.BICUBIC)
            c.alpha_composite(f, (int(W/2 - f.width/2), int(560 - 4*br))); c.alpha_composite(ROCK)
        else: c.alpha_composite(f, (int(W/2 - 575*sc + (190 if KAABA else 0)), int(330 - 4*br - (1725*sc-1725))))
    c.alpha_composite(FADE)
    z = 1 + 0.05*t/DUR
    if z > 1.001:
        zw, zh = int(W/z), int(H/z); c = c.crop(((W-zw)//2, int((H-zh)*0.55), (W-zw)//2+zw, int((H-zh)*0.55)+zh)).resize((W, H), Image.BICUBIC)
    c.alpha_composite(TITLE_IMG, (0, 230))
    if INTRO_IMG is not None and t < OFF:
        fa_ = smooth01(t/0.3)*smooth01((OFF-0.15-t)/0.3)
        if fa_ > 0:
            ty = int(1320 - INTRO_H/2 + 14*(1-fa_)); band = BAND.copy(); band.putalpha(band.split()[3].point(lambda v, f=fa_: int(v*f)))
            im_ = INTRO_IMG.copy(); im_.putalpha(im_.split()[3].point(lambda v, f=fa_: int(v*f)))
            c.alpha_composite(band, (0, ty + INTRO_H//2 - 500)); c.alpha_composite(im_, (0, ty))
    for seg in SEGS:
        fa_ = smooth01((t-seg["t0"])/0.4)*smooth01((seg["t1"]-t)/0.4)
        if fa_ <= 0: continue
        lay = Image.new("RGBA", (W, 900), (0, 0, 0, 0)); nw = len(seg["words"])
        cur = max([k for k, s_ in enumerate(seg["starts"]) if s_ <= t + 0.05], default=-1)
        for k in range(len(seg["pos"])):
            x, y = seg["pos"][k]
            key = ("g" if cur == nw-1 else "d") if k == nw else ("g" if k == cur else "w" if k < cur else "d")
            lay.alpha_composite(seg["spr"][key][k], (int(x-20), int(y)))
        lay.alpha_composite(seg["tr_img"], (0, seg["tr_y"]))
        lay.putalpha(lay.split()[3].point(lambda v, f=fa_: int(v*f)))
        ty = int(min(1320 - seg["h"]/2, 1480 - seg["h"]) + 14*(1-fa_))
        band = BAND.copy(); band.putalpha(band.split()[3].point(lambda v, f=fa_: int(v*f)))
        c.alpha_composite(band, (0, ty + seg["h"]//2 - 500)); c.alpha_composite(lay, (0, ty))
    out = np.asarray(c.convert("RGB")).astype(np.float32)*(0.25+0.75*smooth01(t/0.8) if not INTRO else 1)*(0.25+0.75*smooth01((DUR-t)/1.0))
    return np.clip(out, 0, 255).astype(np.uint8).tobytes()

if __name__ == "__main__":
    if len(sys.argv) > 3:
        Image.frombytes("RGB", (W, H), frame(int(sys.argv[3]))).save(f"{OUT}/preview.png"); sys.exit()
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                           "-i", "-", "-i", AUDIO, "-c:v", "libx264", "-preset", "medium", "-crf", "19",
                           "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", f"{OUT}/final.mp4"], stdin=subprocess.PIPE)
    with Pool(4) as pool:
        for b in pool.imap(frame, range(NF), chunksize=4): ff.stdin.write(b)
    ff.stdin.close(); ff.wait()
