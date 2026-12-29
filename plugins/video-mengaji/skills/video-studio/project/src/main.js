import {THREE,cl,mix,ss,min,max} from './kit.js';
import * as A from './a.js'; import * as B from './b.js'; import * as Cc from './c.js'; import * as Dd from './d.js'; import * as Ee from './e.js'; import * as Ff from './f.js'; import * as Gg from './g.js';
const SC={...A,...B,...Cc,...Dd,...Ee,...Ff,...Gg};
let R,view,ctx,last=null,D,out,g,glc,cv;
const roundR=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
const wrap=(g,txt,w)=>{const o=[];let l='';for(const k of txt.split(' ')){const n=l?l+' '+k:k;if(g.measureText(n).width>w&&l){o.push(l);l=k}else l=n}o.push(l);return o};
const balance=(g,txt,w)=>{let L=wrap(g,txt,w),n=L.length;if(n<2)return L;let lo=w*.4;for(let x=w;x>lo;x-=w*.03){const q=wrap(g,txt,x);if(q.length>n)break;L=q}return L};
function subs(t){const W=ctx.W,H=ctx.H,wide=W>H,sg=D.segs,T=ctx.theme;
  // title + credit
  g.textAlign='center';g.textBaseline='middle';g.direction='ltr';const U=wide?1:1;
  const s0=wide?46:58,s1=wide?26:32;g.shadowColor=T.sh??'rgba(0,0,0,.75)';g.shadowBlur=18;
  if(wide){const a=t<9?1:cl(10-t);if(a>0){g.globalAlpha=a;g.font=`900 64px Inter`;g.fillStyle=T.title;g.fillText(D.title[0],W/2,96);g.font=`700 32px Inter`;g.fillStyle='#fff';g.fillText(D.title[1],W/2,152);g.globalAlpha=1}
    g.textAlign='left';g.font='700 26px Inter';g.fillStyle='rgba(255,255,255,.92)';g.fillText(D.qari,48,46);g.textAlign='center';if(t>10){g.globalAlpha=cl(t-10);g.textAlign='right';g.font='700 26px Inter';g.fillStyle=T.title;g.fillText(D.title[0],W-48,46);g.textAlign='center';g.globalAlpha=1}}
  else{g.font=`900 ${s0}px Inter`;while(g.measureText(D.title[0]).width>W-150){g.font=`900 ${parseInt(g.font.match(/(\d+)px/)[1])-2}px Inter`}g.fillStyle=T.title;g.fillText(D.title[0],W/2,176);g.font=`700 ${s1}px Inter`;g.fillStyle='#fff';g.fillText(D.title[1],W/2,232);g.font='700 30px Inter';g.fillStyle='rgba(255,255,255,.92)';g.fillText(D.qari,W/2,280)}
  // hook in the first seconds
  if(D.t0&&t<D.t0-.1)return introText(t,wide,W,H,T);
  let i=-1;for(let k=0;k<sg.length;k++)if(t>=sg[k].st[0]-.12&&t<sg[k].end)i=k;if(i<0&&!D.t0&&t<sg[0].st[0])i=0;if(i<0)return;const s=sg[i],a=min(cl((t-s.st[0]+.12)/.22),cl((s.end-t)/.12));const al=i===0&&t<1?1:max(.0,a);
  let fs=wide?66:78,lh,words=[...s.w];if(s.num)words.push(s.num);const mw=wide?W*.78:W-120;let lines,ws;const sp=()=>fs*.3;
  for(;;fs-=3){g.font=`${fs}px AmiriQ`;g.direction='rtl';ws=words.map(w=>g.measureText(w).width);lines=[[]];let x=0;words.forEach((w,k)=>{if(x+ws[k]>mw&&lines.at(-1).length){lines.push([]);x=0}lines.at(-1).push(k);x+=ws[k]+sp()});if(lines.length<=(wide?2:3)||fs<44)break}
  lh=fs*(wide?1.85:1.95);g.direction='ltr';const ts=wide?34:40;g.font=`700 ${ts}px Inter`;const TL=balance(g,s.tr,wide?W*.7:W-170),tl=ts*1.28;const hh=lines.length*lh+TL.length*tl+34,cy=wide?H-52-hh/2:1400,y0=cy-hh/2;
  g.globalAlpha=al;g.shadowBlur=0;
  if(T.panel){g.fillStyle=T.panel;if(wide){const gr=g.createLinearGradient(0,y0-90,0,y0+60);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,T.panel);g.fillStyle=gr;g.fillRect(0,y0-90,W,H-y0+90)}else{roundR(g,36,y0-60,W-72,hh+94,44);g.fill();if(T.edge){g.lineWidth=3;g.strokeStyle=T.edge;g.stroke()}}}
  g.shadowColor=T.sh??'rgba(0,0,0,.85)';g.shadowBlur=T.sh===null?0:14;
  lines.forEach((L,r)=>{const tw=L.reduce((q,k)=>q+ws[k],0)+sp()*(L.length-1);let x=W/2+tw/2;const y=y0+lh*(r+.52);for(const k of L){const st=s.st[min(k,s.st.length-1)],act=k<s.st.length?cl((t-st)/.18):cl((t-s.st.at(-1)-.8)/.2);g.font=`${fs}px AmiriQ`;g.direction='rtl';g.textAlign='right';
    g.fillStyle=T.ar;g.fillText(words[k],x,y);if(act>0){g.globalAlpha=al*act;g.fillStyle=T.hi;g.fillText(words[k],x,y);g.globalAlpha=al}x-=ws[k]+sp()}});
  g.direction='ltr';g.textAlign='center';g.font=`700 ${ts}px Inter`;g.fillStyle=T.tr??'#fff';TL.forEach((l,r)=>g.fillText(l,W/2,y0+lines.length*lh+30+tl*(r+.5)));g.globalAlpha=1;g.shadowBlur=0}
// the creator's own spoken hook, one line at a time, words lighting up as they are said
const introText=(t,wide,W,H,T)=>{const L=D.intro;let i=0;while(i<L.length-1&&t>=L[i+1][0][1]-.12)i++;const w=L[i],e=i<L.length-1?L[i+1][0][1]-.12:D.t0-.1,al=min(i||t>.3?cl((t-w[0][1]+.12)/.15):1,cl((e-t)/.12));let fs=wide?92:104;const mw=wide?W*.8:W-150;let rows;
  for(;;fs-=4){g.font=`900 ${fs}px Inter`;rows=[[]];let x=0;const sp=fs*.28;w.forEach(([s,a])=>{const q=g.measureText(s).width;if(x+q>mw&&rows.at(-1).length){rows.push([]);x=0}rows.at(-1).push([s,a,q]);x+=q+sp});if(rows.length<=(wide?1:3)&&rows.every(r=>r.reduce((q,k)=>q+k[2],0)+sp*(r.length-1)<=mw)||fs<50)break}
  const lh=fs*1.2,cy=wide?H-170:1380,sp=fs*.28;g.globalAlpha=al;g.textAlign='left';g.lineJoin='round';rows.forEach((r,j)=>{const tw=r.reduce((q,k)=>q+k[2],0)+sp*(r.length-1);let x=W/2-tw/2;const y=cy+(j-(rows.length-1)/2)*lh;for(const[s,a,q]of r){const k=cl((t-a)/.12),b=1+.12*Math.sin(Math.PI*cl((t-a)/.28));g.save();g.translate(x+q/2,y);g.scale(b,b);g.textAlign='center';g.lineWidth=fs*.2;g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=20;g.strokeStyle='rgba(12,12,22,.92)';g.strokeText(s,0,0);g.shadowBlur=0;g.fillStyle=k>.5?'#ffd23e':'#ffffff';g.fillText(s,0,0);g.restore();x+=q+sp}});g.globalAlpha=1;g.textAlign='center'};
window.init=async(name,scale)=>{D=await (await fetch(`/data/${name}.json`)).json();const M=await (await fetch('/meta.json')).json();Object.assign(D,M[name]);
  for(const[f,u,w]of[['AmiriQ','/pub/amiri.woff2','400'],['Inter','/pub/Inter-Bold.otf','700'],['Inter','/pub/Inter-Black.otf','900']]){const x=new FontFace(f,`url(${u})`,{weight:w});await x.load();document.fonts.add(x)}
  const W=D.wide?1920:1080,H=D.wide?1080:1920;out=document.createElement('canvas');out.width=W;out.height=H;g=out.getContext('2d');
  ctx={W,H,D,dur:D.dur,segs:D.segs,t0:D.t0,at:(v,p=0)=>D.segs.filter(s=>s.v===v)[p].st[0],theme:{title:'#ffd873',hi:'#ffcf4a',ar:'#ffffff',panel:'rgba(8,10,20,.42)'}};
  const F=SC[name];if(F.flat){cv=document.createElement('canvas');cv.width=W;cv.height=H;ctx.g=cv.getContext('2d')}else{glc=document.createElement('canvas');R=new THREE.WebGLRenderer({canvas:glc,antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W*scale,H*scale,false);R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;ctx.R=R}
  view=F(ctx);return D.dur};
window.frame=(t,q=.93)=>{const fps=view.fps??30,tq=Math.floor(t*fps+1e-4)/fps;if(tq!==last){view.update(tq);if(R){R.toneMappingExposure=(view.exp??1.0)*.92;R.render(view.scene,view.cam)}last=tq}
  g.globalAlpha=1;g.imageSmoothingQuality='high';g.drawImage(R?glc:cv,0,0,ctx.W,ctx.H);const f=view.fade?view.fade(tq):null;if(f&&f[1]>0){g.globalAlpha=f[1];g.fillStyle=f[0];g.fillRect(0,0,ctx.W,ctx.H);g.globalAlpha=1}
  if(view.vig!==0){const W=ctx.W,H=ctx.H,r=g.createRadialGradient(W/2,H*.45,min(W,H)*.45,W/2,H*.5,max(W,H)*.68);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,`rgba(0,0,0,${view.vig??.35})`);g.fillStyle=r;g.fillRect(0,0,W,H)}
  subs(t);return out.toDataURL('image/jpeg',q).slice(23)};
