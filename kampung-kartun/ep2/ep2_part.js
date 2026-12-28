// ================= EPISOD 2 — penduduk dari komen =================
// Data: {platform:"TikTok", entries:[{user, animal, name}]}
const EMOJI={lembu:'🐄',kerbau:'🐃',zirafah:'🦒',buaya:'🐊',naga:'🐉',sotong:'🦑',dinosaur:'🦖',gajah:'🐘',kuda:'🐎',singa:'🦁',monyet:'🐒',
  beruang:'🐻',anjing:'🐕',burung:'🐦',ikan:'🐟',katak:'🐸',ular:'🐍',panda:'🐼',rusa:'🦌',kancil:'🦌',penguin:'🐧','kura-kura':'🐢',penyu:'🐢',unta:'🐪',
  'biri-biri':'🐑',kambing_biri:'🐑',angsa:'🦢','burung hantu':'🦉',helang:'🦅',merak:'🦚',kakak_tua:'🦜','burung kakak tua':'🦜',tupai:'🐿️',tikus:'🐭',
  hamster:'🐹',landak:'🦔',kelawar:'🦇',lebah:'🐝',rama:'🦋','rama-rama':'🦋',siput:'🐌',ketam:'🦀',udang:'🦐',paus:'🐋',ikan_paus:'🐋',jerung:'🦈',
  dolfin:'🐬',lumba:'🐬','ikan lumba-lumba':'🐬',badak:'🦏',kuda_belang:'🦓','kuda belang':'🦓',kanggaru:'🦘',koala:'🐨',serigala:'🐺',musang:'🦊',
  rubah:'🦊',memerang:'🦦',orang_utan:'🦧','orang utan':'🦧',gorila:'🦍',flamingo:'🦩',kalkun:'🦃',ayam_belanda:'🦃','ayam belanda':'🦃',
  unicorn:'🦄',kucing_hitam:'🐈‍⬛',labah:'🕷️','labah-labah':'🕷️',semut:'🐜',kumbang:'🪲',cicak:'🦎',biawak:'🦎',iguana:'🦎',kuda_laut:'🐠'};
const DRAWN={'ayam racing':'ayam_racing','sugar glider':'sugar_glider','ikan laga':'ikan_laga',betta:'ikan_laga','kucing juling':'kucing_juling','kucing milo':'kucing_milo',kucing:'kucing',kambing:'kambing',itik:'itik',ayam:'ayam','anak ayam':'anak',arnab:'arnab',harimau:'harimau'};
const ICON={Threads:'🧵',TikTok:'🎵',Facebook:'📘',YouTube:'▶️',Instagram:'📸'};


// ---------- kucing khas (permintaan penonton) ----------
function catJuling(x,y,t,s,dir=1){
  cat(x,y,t,s,dir);
  g.save();g.translate(x,y);g.scale(s*dir,s);g.translate(52,-90);
  const w=Math.sin(t*2)*1.5; // mata bergoyang sikit
  ell(-7,-5,10,11,'#ffffff',INK,3);ell(16,-5,10,11,'#ffffff',INK,3);
  ell(-2+w*0.3,-3,5,6,INK);ell(11-w*0.3,-3,5,6,INK);   // anak mata ke tengah = juling
  ell(-1,-6,1.6,1.6,'#fff');ell(12,-6,1.6,1.6,'#fff');
  g.beginPath();g.moveTo(-2,12);g.quadraticCurveTo(5,18,12,12);g.lineWidth=3;g.strokeStyle=INK;g.stroke(); // senyum
  g.restore();
}
function catMilo(x,y,t,s,dir=1){
  cat(x,y,t,s,dir);
  g.save();g.translate(x,y);g.scale(s*dir,s);
  // baju hijau dengan tulisan MILO
  g.save();g.beginPath();g.ellipse(0,-55,58,32,0,0,Math.PI*2);g.clip();
  g.fillStyle='#1f7a3a';g.fillRect(-28,-90,62,70);g.restore();
  g.beginPath();g.ellipse(0,-55,58,32,0,0,Math.PI*2);g.lineWidth=5;g.strokeStyle=INK;g.stroke();
  g.save();g.translate(3,-56);g.scale(dir,1);g.font=`900 20px ${F}`;g.textAlign='center';g.textBaseline='middle';
  g.lineWidth=4;g.strokeStyle='#0d4a22';g.strokeText('MILO',0,0);g.fillStyle='#fff';g.fillText('MILO',0,0);g.restore();
  // cawan hijau dengan serbuk milo bertimbun + sudu
  const bob=Math.sin(t*6)*3;
  g.save();g.translate(96,-62+bob);
  g.beginPath();g.ellipse(0,-30,24,16,0,Math.PI,0);fs('#8a5a2e',4);           // timbunan serbuk
  for(const [dx,dy] of[[-10,-40],[6,-44],[14,-34],[-4,-48]])ell(dx,dy,3,2.5,'#5e3a1a');
  rr(-22,-30,44,46,8);fs('#1f7a3a',5);
  g.save();g.scale(dir,1);g.font=`900 13px ${F}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText('MILO',0,-8);g.restore();
  g.beginPath();g.ellipse(26,-6,8,11,0,-1.4,1.4);g.lineWidth=5;g.strokeStyle=INK;g.stroke();   // pemegang
  g.beginPath();g.moveTo(-6,-36);g.lineTo(-26,-66+bob);g.lineWidth=6;g.strokeStyle=INK;g.stroke();g.lineWidth=3;g.strokeStyle='#c9ccd1';g.stroke(); // sudu
  g.restore();
  // tangan pegang cawan
  ell(76,-56+bob,11,9,'#f0962f',INK,4);
  // comot serbuk milo di mulut + mulut mengunyah
  g.save();g.translate(52,-90);
  for(const [dx,dy] of[[4,14],[14,18],[20,12],[8,20]])ell(dx,dy,2.6,2.2,'#6b4322');
  const chew=Math.abs(Math.sin(t*8))*3;ell(8,14,5,2+chew,INK);
  g.restore();g.restore();
}
function bettaBowl(x,y,t,s,dir=1){
  g.save();g.translate(x,y);g.scale(s*dir,s);shadow(0,0,62);
  rr(-40,-14,80,16,6);fs('#b9814a',4);                                   // lapik kayu
  g.save();g.beginPath();g.arc(0,-74,60,0,Math.PI*2);g.clip();
  g.fillStyle='rgba(190,230,245,.55)';g.fillRect(-70,-140,140,140);
  g.fillStyle='#5bb7d6';g.fillRect(-70,-100,140,100);                    // air
  g.strokeStyle='#3f8f3a';g.lineWidth=6;g.lineCap='round';                // rumpai
  for(const [bx,h] of[[-30,40],[-18,28]]){g.beginPath();g.moveTo(bx,-16);g.quadraticCurveTo(bx+8+Math.sin(t*2)*5,-16-h/2,bx,-16-h);g.stroke()}
  const fx=Math.sin(t*1.3)*14,fy=-66+Math.sin(t*2.1)*5,fl=Math.sin(t*6)*0.18;
  g.save();g.translate(fx,fy);
  g.save();g.translate(-14,0);g.rotate(fl);                               // ekor kipas
  g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-20,-34,-46,-26,-44,2);g.bezierCurveTo(-46,28,-20,34,0,0);g.closePath();
  const gr=g.createLinearGradient(-44,0,0,0);gr.addColorStop(0,'#3a5bd6');gr.addColorStop(1,'#d6304a');g.fillStyle=gr;g.fill();g.lineWidth=3;g.strokeStyle=INK;g.stroke();g.restore();
  g.beginPath();g.moveTo(-6,-8);g.quadraticCurveTo(0,-30+fl*20,12,-10);g.closePath();fs('#b02a6a',3);   // sirip atas
  g.beginPath();g.moveTo(-6,8);g.quadraticCurveTo(2,30-fl*20,12,9);g.closePath();fs('#b02a6a',3);       // sirip bawah
  g.beginPath();g.ellipse(4,0,20,10,0,0,Math.PI*2);fs('#d6304a',3);
  ell(14,-2,3,3,INK);g.restore();
  for(let i=0;i<3;i++){const by=-30-((t*30+i*25)%70);ell(22+i*4,by,3,3,null,'rgba(255,255,255,.8)',2)}
  g.restore();
  g.beginPath();g.arc(0,-74,60,0,Math.PI*2);g.lineWidth=5;g.strokeStyle=INK;g.stroke();
  ell(0,-132,34,8,'rgba(220,245,255,.9)',INK,4);                          // bibir balang
  g.beginPath();g.arc(-22,-92,30,Math.PI*1.05,Math.PI*1.35);g.lineWidth=5;g.strokeStyle='rgba(255,255,255,.8)';g.stroke(); // kilauan
  g.restore();
}
DRAW.ikan_laga=bettaBowl;
function chickenRacing(x,y,t,s,dir=1){
  // garis laju di belakang
  g.save();g.translate(x,y);g.scale(s*dir,s);g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=5;g.lineCap='round';
  for(const [ly,l] of[[-50,50],[-70,70],[-90,40]]){const o=(t*200)%30;g.beginPath();g.moveTo(-70-o,ly);g.lineTo(-70-l-o,ly);g.stroke()}
  g.restore();
  chicken(x,y,t,s,dir);
  g.save();g.translate(x,y);g.scale(s*dir,s);
  ell(-4,-62,20,20,'#ffffff',INK,3);g.save();g.translate(-4,-61);g.scale(dir,1);txt('1',0,1,26,'#e23b3b');g.restore(); // nombor lumba
  const pk=(Math.sin(t*4)>0.85)?10:0;g.translate(30,-92+pk);
  g.beginPath();g.arc(-2,-6,30,Math.PI*1.02,Math.PI*1.98);g.closePath();fs('#e23b3b',5);                 // topi keledar
  g.beginPath();g.moveTo(-2,-36);g.lineTo(-2,-6);g.lineWidth=7;g.strokeStyle='#ffffff';g.stroke();
  rr(0,-14,26,14,6);fs('#2b2b2b',4);rr(4,-12,18,9,4);g.fillStyle='#7fd3ff';g.fill();                    // gogal
  g.beginPath();g.moveTo(0,-8);g.lineTo(-28,-4);g.lineWidth=4;g.strokeStyle='#2b2b2b';g.stroke();
  g.restore();
}
function sugarGlider(x,y,t,s,dir=1){
  g.save();g.translate(x,y-Math.abs(Math.sin(t*4))*6);g.scale(s*dir,s);shadow(0,Math.abs(Math.sin(t*4))*6,55);
  g.beginPath();g.moveTo(-40,-40);g.quadraticCurveTo(-90,-30,-100,-70+Math.sin(t*3)*6);g.lineWidth=20;g.strokeStyle=INK;g.lineCap='round';g.stroke();g.lineWidth=13;g.strokeStyle='#8f949c';g.stroke();
  ell(-101,-71+Math.sin(t*3)*6,7,7,'#2b2b2b');
  for(const lx of[-24,22]){rr(lx-7,-22,14,22,6);fs('#f3efe8',4)}
  g.beginPath();g.moveTo(-46,-46);g.quadraticCurveTo(0,-8,46,-46);g.quadraticCurveTo(0,-30,-46,-46);fs('#c9cdd2',3);  // selaput sayap
  g.beginPath();g.ellipse(0,-50,46,30,0,0,Math.PI*2);fs('#9aa0a6',5);
  g.beginPath();g.ellipse(4,-40,30,14,0,0,Math.PI*2);g.fillStyle='#f3efe8';g.fill();
  g.save();g.translate(42,-78);
  for(const [ex,ey] of[[-18,-26],[14,-28]]){g.beginPath();g.ellipse(ex,ey,13,17,0,0,Math.PI*2);fs('#9aa0a6',4);ell(ex,ey+2,7,10,'#f2b6c2')}
  ell(0,0,30,26,'#9aa0a6',INK,5);
  g.beginPath();g.moveTo(-4,-26);g.lineTo(-2,-2);g.lineWidth=7;g.strokeStyle='#3b3b3b';g.stroke();            // jalur hitam
  ell(10,10,14,10,'#f3efe8');
  ell(-12,-2,8,9,INK);ell(14,-2,8,9,INK);ell(-10,-5,2.5,2.5,'#fff');ell(16,-5,2.5,2.5,'#fff');               // mata besar
  ell(13,12,4,3,'#e2577a');
  g.restore();g.restore();
}
DRAW.ayam_racing=chickenRacing;DRAW.sugar_glider=sugarGlider;
DRAW.kucing_juling=catJuling;DRAW.kucing_milo=catMilo;

let DATA={platform:'',entries:[]},PEOPLE=[],TL={},VW={intro:[],outro:[]};

function setupEp2(data,vw){
  DATA=data;VW=vw;const N=data.entries.length;
  // placement: jittered grid over valid land
  const P=rng(1234),pts=[];
  const TREES=[[300,1050],[1720,1120],[250,2480],[1780,2500],[1600,2950],[380,2950],[1850,1850]];
  const ok=(x,y)=>!TREES.some(([tx,ty])=>Math.abs(x-tx)<210&&y>ty-400&&y<ty+60)&&Math.abs(y-riverY(x))>150&&!(x<730&&y>1150&&y<1770)&&!(Math.abs(x-1000)<330&&y<1250)&&!(Math.abs(x-1000)<300&&y>2420&&y<2720)&&!(x>1540&&x<1760&&y>1450&&y<1640);
  let sp=N<=20?230:N<=45?170:N<=90?125:95;
  for(let tries=0;pts.length<N&&tries<60;tries++){
    const cand=[];for(let y=1220;y<3000;y+=sp*0.5)for(let x=200;x<1820;x+=sp*0.5)cand.push([x+(P()-.5)*sp*.4,y+(P()-.5)*sp*.4]);
    for(let i=cand.length-1;i>0;i--){const j=Math.floor(P()*(i+1));[cand[i],cand[j]]=[cand[j],cand[i]]}
    for(const [xx,yy] of cand){if(pts.length>=N)break;if(!ok(xx,yy))continue;if(pts.some(p=>Math.hypot(p[0]-xx,p[1]-yy)<sp))continue;pts.push([xx,yy])}
    sp*=0.85;
  }
  // order: nearest-neighbour walk so the camera glides
  const order=[];let cur=[1000,1300];const left=pts.slice();
  while(left.length){let bi=0,bd=1e9;left.forEach((p,i)=>{const d=Math.hypot(p[0]-cur[0],p[1]-cur[1]);if(d<bd){bd=d;bi=i}});cur=left.splice(bi,1)[0];order.push(cur)}
  const scale=N<=10?1.3:N<=20?1.0:N<=45?0.85:N<=90?0.66:0.52;
  const slot=N<=12?1.6:N<=25?1.15:N<=50?0.8:N<=100?0.5:0.35;
  TL.introEnd=9.6;TL.paradeStart=9.8;TL.slot=slot;TL.paradeEnd=TL.paradeStart+N*slot+0.6;
  TL.overview=TL.paradeEnd;TL.outro=TL.overview+2.6;TL.outroLen=data.mode==='update'?13.7:12.6;TL.end=TL.outro+TL.outroLen+3.0;
  PEOPLE=data.entries.map((e,i)=>{const a=(e.animal||'').toLowerCase().trim();
    return{...e,key:DRAWN[a]||null,emoji:DRAWN[a]?null:(EMOJI[a]||EMOJI[a.replace(/ /g,'_')]||'🐾'),x:(order[i]||[1000,2000])[0],y:(order[i]||[1000,2000])[1],
      t0:TL.paradeStart+i*slot,dir:P()>.5?1:-1,s:scale}});
  PH2=null;return TL.end;
}

function drawResident(p,t,showTag){
  const k=p.key,s=p.s,born=prog(t,p.t0,0.45);if(born<=0)return;
  const sc=back(born),drop=(1-ease(born))*-160;
  g.save();g.translate(p.x,p.y+drop);g.scale(sc,sc);
  if(k)DRAW[k](0,0,t+p.x,s*1.0,p.dir);
  else{shadow(0,0,60*s);g.fillStyle='#000';g.font=`${150*s}px "Noto Color Emoji"`;g.textAlign='center';g.textBaseline='alphabetic';g.save();g.scale(p.dir,1);g.fillText(p.emoji,0,-6*s+Math.sin(t*3+p.x)*3);g.restore()}
  g.restore();
  if(showTag){const h=(k==='kambing'||k==='harimau'?230:k==='anak'?110:k?175:165)*s;nameTag(p.x,p.y+drop-h,p.name,back(prog(t,p.t0+0.25,0.35))*Math.max(0.75,s))}
}

function camEp2(t){
  const N=PEOPLE.length;
  if(t<2.6)return[1000,1900,0.5];
  if(t<TL.paradeStart){const u=ease(prog(t,2.6,4));return[1000,lerp(1900,1850,u),lerp(0.5,0.55,u)]}
  if(t<TL.overview&&N){const f=(t-TL.paradeStart)/TL.slot,i=clamp(Math.floor(f),0,N-1),u=ease(clamp((f-i)/0.6,0,1));
    const a=PEOPLE[Math.max(0,i-1)],b=PEOPLE[i],z=N<=10?1.2:N<=20?1.0:N<=45?0.85:0.7;
    const zz=i===0?lerp(0.55,z,ease(prog(t,TL.paradeStart,0.8))):z;return[lerp(a.x,b.x,u),lerp(a.y,b.y,u)-60,zz]}
  const last=PEOPLE[N-1]||{x:1000,y:1900};const u=ease(prog(t,TL.overview,1.6));
  return[lerp(last.x,1000,u),lerp(last.y,2000,u),lerp(N<=20?1:0.8,0.47,u)];
}

// caption for VO segments
let PH2=null;
function caption2(t){
  const segs=[[VW.intro,0.3],[DATA.mode==='update'?VW.outro_update:VW.outro,TL.outro]];
  for(const [ws,off] of segs){const tt=t-off;
    const ph=[];let cur=[];ws.forEach(w=>{cur.push(w);if(/[.!?,]$/.test(w[0])){ph.push(cur);cur=[]}});if(cur.length)ph.push(cur);
    const p=ph.find(p=>tt>=p[0][1]-0.1&&tt<p[p.length-1][2]+0.25);if(!p)continue;
    g.font=`900 60px ${F}`;let fz=60,sp=g.measureText(' ').width+12;const words=p.map(w=>w[0]);let tw=words.reduce((a,w)=>a+g.measureText(w).width+sp,-sp);
    if(tw>940){fz=Math.floor(60*940/tw);g.font=`900 ${fz}px ${F}`;sp=g.measureText(' ').width+10;tw=words.reduce((a,w)=>a+g.measureText(w).width+sp,-sp)}
    rr(W/2-tw/2-40,1610,tw+80,100,30);g.fillStyle='rgba(30,25,15,.55)';g.fill();
    let x=W/2-tw/2;p.forEach((w,i)=>{const ww=g.measureText(w[0]).width,on=tt>=w[1]-0.03,act=on&&(i===p.length-1||tt<p[i+1][1]-0.03);
      txt(w[0],x+ww/2,1660,fz,act?'#ffd23a':on?'#ffffff':'rgba(255,255,255,.45)');x+=ww+sp});
  }
}

function residentCard(t){
  if(t<TL.paradeStart||t>=TL.overview)return;
  const i=clamp(Math.floor((t-TL.paradeStart)/TL.slot),0,PEOPLE.length-1),p=PEOPLE[i],a=TL.paradeStart+i*TL.slot;
  const s=back(prog(t,a,Math.min(0.3,TL.slot*0.4)));
  g.save();g.translate(W/2,1600);g.scale(s,s);
  rr(-440,-95,880,190,40);fs('#fff7e0',7);
  ell(-340,0,70,70,'#ffe08a',INK,6);
  if(p.key){g.save();g.beginPath();g.arc(-340,0,66,0,Math.PI*2);g.clip();DRAW[p.key](-340+(p.key==='kambing'||p.key==='harimau'?-12:0),p.key==='anak'?30:48,t,p.key==='kambing'||p.key==='harimau'?0.38:p.key==='anak'?0.7:0.48,1);g.restore()}
  else{g.font='84px "Noto Color Emoji"';g.textAlign='center';g.textBaseline='middle';g.fillText(p.emoji,-340,6)}
  let nm=p.name;g.font=`900 66px ${F}`;while(g.measureText(nm).width>560&&nm.length>3)nm=nm.slice(0,-2)+'…';
  txt(nm,-245,-22,66,INK,'left');
  let us='@'+p.user;g.font=`800 38px ${F}`;while(g.measureText(us).width>560&&us.length>4)us=us.slice(0,-2)+'…';
  txt(us,-245,42,38,'#7a6a5a','left',800);
  g.restore();
  // counter
  bigText(`${i+1} / ${PEOPLE.length}`,W-150,200,46,'#ffffff',1);
}

function overlays2(t){
  // intro
  const qs=1-prog(t,2.7,0.5);
  if(qs>0){g.fillStyle=`rgba(70,70,80,${0.4*qs})`;g.fillRect(0,0,W,H);bigText('dulu... sunyi sepi',W/2,420,84,'#dfe6ea',back(prog(t,0.6,0.4))*qs)}
  woodSign(W/2,520,DATA.mode==='update'?[{t:'UPDATE',s:120,c:'#ffe066'},{t:'Penduduk Pertama!',s:64}]:[{t:'EPISOD 2',s:120,c:'#ffe066'},{t:'Penduduk Baru!',s:64}],inout(t,2.8,6.6,0.45),-0.02);
  if(t>2.8&&t<4.5)confetti(t,2.8);
  if(DATA.platform){const s=back(prog(t,3.2,0.4))*(1-prog(t,TL.paradeStart,0.3));
    if(s>0){g.save();g.translate(W/2,840);g.scale(s,s);g.font=`900 44px ${F}`;const lab=`${ICON[DATA.platform]||'⭐'} EDISI ${DATA.platform.toUpperCase()}`;const w=g.measureText(lab).width+70;
      rr(-w/2,-40,w,80,40);fs('#2f2a5a',6);txt(lab,0,2,44,'#fff');g.restore()}}
  woodSign(W/2,520,[{t:'TERIMA KASIH',s:90},{t:'semua yang komen! ❤️',s:56,c:'#ffe7a8'}],inout(t,6.7,TL.introEnd,0.4),0.02);
  residentCard(t);
  // overview
  const ov=back(prog(t,TL.overview+0.4,0.5))*(1-prog(t,TL.outro+4.3,0.3));
  if(ov>0)woodSign(W/2,1380,DATA.mode==='update'?[{t:`${PEOPLE.length} PENDUDUK PERTAMA!`,s:70},{t:'Terima kasih geng! 🎉',s:48,c:'#ffe7a8'}]:[{t:`${PEOPLE.length} PENDUDUK BARU!`,s:76},{t:'Kampung Kita dah meriah 🎉',s:48,c:'#ffe7a8'}],ov,-0.02);
  if(t>TL.overview+0.3&&t<TL.overview+3)confetti(t,TL.overview+0.3);
  if(DATA.mode==='update')woodSign(W/2,1380,[{t:'TAMBAH LAGI GAIS! 🙌',s:66},{t:'Kita nak meriah!',s:58,c:'#ffe7a8'}],inout(t,TL.outro+4.4,TL.outro+7.7,0.4),0.02);
  else woodSign(W/2,1380,[{t:'CARI HAIWAN KORANG 🔍',s:62},{t:'& tag kawan!',s:58,c:'#ffe7a8'}],inout(t,TL.outro+4.4,TL.outro+8.5,0.4),0.02);
  // end
  const e=back(prog(t,TL.outro+(DATA.mode==='update'?7.7:8.6),0.5));
  if(e>0){g.fillStyle=`rgba(25,30,15,${0.4*clamp((t-TL.outro-(DATA.mode==='update'?7.7:8.6))/0.4,0,1)})`;g.fillRect(0,0,W,H);
    if(DATA.mode==='update'){woodSign(W/2,780,[{t:'KOMEN SEKARANG!',s:72,c:'#ffe7a8'},{t:'HAIWAN + NAMA',s:100},{t:'Haiwan apa pun boleh 🐾',s:50,c:'#ffe7a8'}],e,-0.02);
      bigText('⏰ Tutup: Ahad 27 Dis, 9 malam',W/2,1220,50,'#ffffff',back(prog(t,TL.outro+10.4,0.4)));}
    else{woodSign(W/2,800,[{t:'NANTIKAN',s:64,c:'#ffe7a8'},{t:'EPISOD 3',s:120},{t:'Cabaran baru! 👀',s:60}],e,-0.02);
    bigText('Follow supaya tak terlepas!',W/2,1260,52,'#ffffff',back(prog(t,TL.outro+10,0.4)));}}
  g.save();rr(40,60,310,70,35);g.fillStyle='rgba(255,247,224,.92)';g.fill();g.lineWidth=4;g.strokeStyle=INK;g.stroke();txt('🌾 Kampung Kita',195,97,34,INK);g.restore();
}

function drawEp2(t){
  g.setTransform(1,0,0,1,0,0);
  const [cx,cy,z]=camEp2(t);
  g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-cx,-cy);
  ground(t);
  const items=[];
  items.push([riverY(1000)+130,()=>bridge(1000)]);
  items.push([1150,()=>house(1000,1150)]);
  items.push([2650,()=>gate(1000,2650,t)]);
  items.push([1600,()=>hay(1640,1600)]);
  for(const [x,y] of[[300,1050],[1720,1120],[250,2480],[1780,2500],[1600,2950],[380,2950],[1850,1850]])items.push([y,()=>palm(x,y,t,1.1)]);
  // Oyen & Labu from episode 1 are already residents
  items.push([1230,()=>{cat(1180,1230,t,1.2,-1);if(PEOPLE.length<=45)nameTag(1180,1015,'Oyen',1)}]);
  items.push([1700,()=>{goat(1430,1700,t,1.15,1);if(PEOPLE.length<=45)nameTag(1460,1430,'Labu',1)}]);
  const showAll=PEOPLE.length<=60;
  PEOPLE.forEach((p,i)=>items.push([p.y,()=>drawResident(p,t,showAll||t<TL.overview&&Math.abs(i-(t-TL.paradeStart)/TL.slot)<3)]));
  items.sort((a,b)=>a[0]-b[0]).forEach(i=>i[1]());
  g.restore();
  const vg=g.createRadialGradient(W/2,H/2,H*0.3,W/2,H/2,H*0.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(40,20,0,.25)');g.fillStyle=vg;g.fillRect(0,0,W,H);
  g.fillStyle='rgba(255,190,90,.07)';g.fillRect(0,0,W,H);
  overlays2(t);caption2(t);
}
window.setupEp2=setupEp2;
window.renderFrame=t=>{drawEp2(t);return cv.toDataURL('image/jpeg',0.9)};
window.getTL=()=>TL;
