import * as K from './kit.js';
const {THREE,V,sin,cos,PI,abs,min,max,pow,floor,cl,mix,ss,back,rng,C,cmix,noise,clay,low,lit,M,G,sph,box,cyl,cap,lathe,ico,lump,glow,world,camera,track,stars,motes,inst,rain,terrain,label,puffTree,flower,cloud,mount,house,mosque,lantern,sheep,chibi,coinGeo,goldM,rays,tex}=K;
// 1. Doa langsai hutang: claymation, light comedy on the debt monster-boulder, never on the doa itself
export const hutang=ctx=>{ctx.theme={title:'#fff1b8',hi:'#ffd23f',ar:'#fff',panel:'rgba(70,34,18,.62)',edge:'rgba(255,220,150,.35)'};
  const s=world(ctx.R,{top:'#5aa9d6',mid:'#f7c98b',bot:'#d98d55',key:2.6,keyP:[4,8,6],hemi:1.0,env:.4,ext:7,fog:[16,40]}),cam=camera(ctx);
  s.add(M(lump(cyl(7,7.4,.8,48),.02,1),clay('#8fbf5a',{b:3}),0,-.42,0));
  const path=M(cyl(1.5,1.6,.06,32),clay('#e2b579',{b:3}),0,-.01,.6);path.scale.z=1.3;s.add(path);
  const hs=[[-3.4,-2.2,'#f2d3a2','#c4563b',.5],[3.5,-2.4,'#bfe0d8','#2f7f86',-.5],[-1.6,-4,'#f7e3c0','#8a5a9b',.2],[2,-4.3,'#f5c7b0','#b8892f',-.2]].map(([x,z,c,r,y])=>{const h=house(c,r);h.position.set(x,0,z);h.rotation.y=y;h.scale.setScalar(1.35);s.add(h);return h});
  [[-4.6,.2],[4.7,.1],[-2.9,-4.6],[3.6,-4.7],[0,-5.6]].forEach(([x,z],i)=>{const t=puffTree({seed:i+2});t.position.set(x,0,z);s.add(t)});
  const cl2=[-3.5,.6,4].map((x,i)=>{const c=cloud(i+1,'#fff7ea');c.position.set(x*1.7,6.6+i*.5,-11);c.scale.setScalar(1.3);s.add(c);return c});
  const man=chibi({baju:'#5c7c4e',hat:'songkok',glasses:1,beard:0,size:1.25});s.add(man);
  // boulder with a grumpy face
  const rock=G(M(lump(sph(1,40,30),.22,1.5,3),clay('#6f6470',{b:4})));const eye=[-1,1].map(q=>{const e=G(M(sph(.17,16,12),lit('#fff')),M(sph(.08,12,10),lit('#1a1015'),0,-.02,.13));e.position.set(q*.3,.18,.92);rock.add(e);const b=M(box(.36,.09,.1),clay('#2e2530'),q*.3,.4,1.0);b.rotation.z=q*.4;rock.add(b);return e});
  const mth=M(new THREE.TorusGeometry(.2,.045,8,20,PI),lit('#2a141c'),0,-.62,.86);const lab=label('HUTANG',1.25,.36,{s:118,c:'#ffd23f'});lab.position.set(0,-.2,1.07);rock.add(mth,lab);s.add(rock);
  const bt=tex(128,170,(g,w,h)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,w,h);g.fillStyle='#d8372a';g.font='900 44px Inter';g.textAlign='center';g.fillText('BIL',w/2,48);g.fillStyle='#b9ab98';for(let i=0;i<5;i++)g.fillRect(16,66+i*17,96-(i%2)*30,7)});
  const n=26,r=rng(8),P=Array.from({length:n},()=>[r(),r(),r(),r()]);const bills=P.map((p,i)=>{const w=[-1,1].map(q=>{const g=new THREE.PlaneGeometry(.21,.52);g.translate(q*.105,0,0);const uv=g.attributes.uv;for(let k=0;k<4;k++)uv.setX(k,uv.getX(k)*.5+(q>0?.5:0));return new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:bt,side:THREE.DoubleSide,roughness:.9}))});w.forEach(m=>m.castShadow=true);const g=G(...w);g.w=w;s.add(g);return g});
  const coins=inst(coinGeo(),goldM(),60,()=>{});s.add(coins);const tree=puffTree({seed:9,fruit:'#ffc62e',cols:['#5fb34f','#74c455','#4b9a45']});s.add(tree);
  const Fl=['#ff7d8a','#ffd24a','#fff','#c58bff','#ff9d4d'].flatMap((c,i)=>[0,1,2].map(j=>{const f=flower(c,1.1),a=(i*3+j)/15*2*PI;f.position.set(cos(a)*(2.3+.5*(j%2)),0,sin(a)*1.7+.5);s.add(f);return f}));
  const ry=rays('#fff0b0',12,9,.1);ry.position.set(0,2.2,-3);s.add(ry);
  const upd=t=>{const heavy=1-ss(4.4,15.4,t),lift=ss(15.6,19,t),free=ss(16,17.4,t),end=ss(37,38,t);
    s.sky(cmix('#5d6b82','#48b2e8',1-heavy).getStyle(),cmix('#c9a58c','#ffdb9a',1-heavy).getStyle(),cmix('#8b6a55','#e8a868',1-heavy).getStyle());s.key.intensity=mix(1.7,2.9,1-heavy);
    const wob=sin(t*7)*.035*heavy;man.position.set(wob,0,.6);man.body.rotation.x=.42*heavy;man.body.rotation.z=wob*1.2;man.head.rotation.x=-.3*heavy-.12*(t>4.4)*(1-end);man.legs.forEach((l,i)=>{l.rotation.x=-.2*heavy;l.rotation.z=(i?1:-1)*.22*heavy});
    if(t<4.4)man.arm('hips');else if(t<36.8)man.arm('hips','doa',ss(4.4,5.6,t));else man.arm('doa','up',ss(37,38,t));
    man.position.y=end*abs(sin((t-37)*5))*.32*(t<41.4);
    man.face(t,t<4.4?{sad:1,brow:-.45,wide:1.15,look:sin(t*2)*.8}:t<16?{closed:1,brow:-.3,sad:heavy>.5}:t<37?{closed:'happy',brow:.1,blush:.6}:{open:.5+.3*sin(t*8),brow:.15,browY:.05,blush:.7});
    const sc=mix(.42,1.2,heavy)*(1+.02*sin(t*9)*heavy);const fall=ss(15.6,17.2,t);rock.scale.set(sc*(1+.05*sin(t*6)),sc*(1-.05*sin(t*6)),sc);
    if(t<15.6)rock.position.set(wob*2,2.62+sc*.45+(1-heavy)*.42,-.18);else{const u=fall;rock.position.set(mix(0,3.1,u),mix(2.95,.35,u*u)+sin(u*PI)*1.2,mix(-.18,1.4,u));rock.rotation.z=-u*6.28;if(t>17.2){rock.position.x=3.1+pow(max(0,t-19),1.6)*.5;rock.rotation.z=-6.28-(rock.position.x-3.1)*2.4}}
    rock.visible=rock.position.x<9;eye.forEach(e=>e.children[1].position.x=sin(t*1.7)*.05);mth.rotation.z=t>15?PI:0;mth.position.y=t>15?-.45:-.62;
    bills.forEach((b,i)=>{const p=P[i],a=p[0]*2*PI,R=1.0+p[1]*1.4,go=cl((t-15.8-p[2]*2)/7),fl=ss(0,.12,go);const px=cos(a)*R*(1+.5*p[3]),pz=.5+sin(a)*R*.8,py=t<4?.05+i*.012:.05+i*.012+.12*abs(sin(t*4+i))*(1-heavy);
      const u=go*7;b.position.set(px+fl*(sin(u*1.7+i)*.9+px*u*.22),py+fl*(u*.95+.3*sin(u*6+i)),pz-fl*u*.45);b.rotation.set(mix(-PI/2,-.9,fl),0,a*(1-fl)+sin(u+i)*.5);const fp=fl*(.75+.6*sin(t*17+i));b.w[0].rotation.y=fp;b.w[1].rotation.y=-fp;b.visible=go<1});
    coins.go(t);for(let i=0;i<60;i++){}
    const gr=back(23,25,t);tree.position.set(-1.9,0,.2);tree.scale.setScalar(max(.001,1.15*gr*(t>23)));Fl.forEach((f,i)=>f.scale.setScalar(max(.001,1.15*(t>18+i*.25)*back(18+i*.25,18.7+i*.25,t))));ry.visible=t>15.6;ry.rotation.z=t*.12;ry.children.forEach(m=>m.material.opacity=.09*lift);
    hs.forEach((h,i)=>h.rotation.z=.012*sin(t*2+i));cl2.forEach((c,i)=>c.position.x+=0);
    const[p,l,f]=track([[0,[.5,2.2,7.4],[0,2.2,0],48],[4.4,[0,2.8,10.2],[0,2.2,0],44],[15.4,[-.7,2.5,8],[0,2.0,0],44],[18,[0,2.9,10],[0,2.1,0],44],[29.6,[1.3,2.5,8.4],[-.4,1.7,0],44],[37,[0,2.4,8.6],[0,1.8,0],44],[42.2,[.3,2.2,7.4],[0,1.8,0],44]],t);cam.aim(p,l,f)};
  const cr=rng(21),CP=Array.from({length:60},()=>[cr(),cr(),cr(),cr()]);coins.go=t=>{const o=new THREE.Object3D();for(let i=0;i<60;i++){const[a,b,c,d]=CP[i],t0=22.5+a*12,u=t-t0,x=(b-.5)*6,z=.3+(c-.35)*3.4;o.position.set(x,max(.08,7-u*u*4.9),z);const land=u>1.19,bn=land?abs(sin((u-1.19)*8))*.5*Math.exp(-(u-1.19)*3):0;o.position.y+=bn;o.rotation.set(land?PI/2-bn:u*7+d*6,u*5*(land?0:1)+d*6,0);o.scale.setScalar(u>0&&abs(x)>.5?1:.0001);o.updateMatrix();coins.setMatrixAt(i,o.matrix)}coins.instanceMatrix.needsUpdate=true};
  return{scene:s,cam,update:upd,fps:12,vig:.28}};

// 5. Ibrahim 12: storybook; stepping stones light up only when the child dares to step
export const ibrahim=ctx=>{ctx.theme={title:'#ffe9a8',hi:'#ffd64a',ar:'#fff',panel:'rgba(30,20,80,.45)',edge:'rgba(190,170,255,.35)'};
  const s=world(ctx.R,{top:'#1c1760',mid:'#6d55b8',bot:'#2a1d66',key:1.7,keyC:'#cfd4ff',keyP:[-4,8,4],hemi:1.0,hs:'#a79bff',hg:'#4a2f80',env:.35,ext:8,fog:[9,34],rim:'#ff9ad0',rimI:1.4}),cam=camera(ctx);
  const N=26,sp=1.05,X=i=>sin(i*.42)*1.1,Z=i=>-i*sp,st=[],cols=['#8fd3ff','#ffc0dc','#ffe08a','#b8f0c0','#d3b8ff'];for(let i=0;i<N;i++){const m=G(M(lump(cyl(.52,.36,.34,22),.08,2,i),clay(cols[i%5],{emissive:cols[i%5],emissiveIntensity:.0}),0,-.17,0),glow(cols[i%5],2.6,.0));s.add(m);st.push(m)}
  const kid=chibi({skin:'#f3c39b',baju:'#ff7a59',seluar:'#3d5a9c',hat:'kopiah',size:.92,kasut:'#ffd24a'});s.add(kid);const lan=lantern('#ffc04a');lan.scale.setScalar(.8);const pl=new THREE.PointLight('#ffb45a',5,6,1.6);s.add(lan,pl);
  s.add(stars(500,90,4,1.5,false));const cs=Array.from({length:22},(_,i)=>{const c=cloud(i+3,i%2?'#8f7ae0':'#b08be8',{transparent:true,opacity:.96});c.position.set((i%2?1:-1)*(2.6+(i*37%7)*.7),-1.9-(i%3)*.5,2-i*1.45);c.scale.setScalar(1.3+(i%4)*.3);s.add(c);return c});
  const fish=[0,1,2].map(i=>{const w=G(M(lump(sph(.5,24,16),.03),clay('#7fb8ff')),M(new THREE.ConeGeometry(.3,.5,14),clay('#7fb8ff'),-.72,.05,0),M(sph(.05,8,8),lit('#1a1530'),.36,.08,.3));w.children[0].scale.set(1.25,.8,.8);w.children[1].rotation.z=-1.2;s.add(w);return w});
  const end=G(M(lump(cyl(2.6,1.5,1.2,36),.07,1.1),clay('#7fcf6a',{b:3}),0,-.62,0));const mq=mosque('#4fc79a','#fff3de');mq.scale.setScalar(.62);mq.position.set(0,-.02,-.9);end.add(mq);[-1.8,1.8,-1.3,1.4].forEach((x,i)=>{const t=puffTree({seed:i+3,cols:['#57b86a','#7ad07a','#ff9fc0']});t.position.set(x,0,i<2?.1:1);t.scale.setScalar(.62);end.add(t)});const eg=glow('#ffe2a0',11,.55);eg.position.set(0,1.4,-2);end.add(eg);s.add(end);const el=new THREE.PointLight('#ffd08a',16,10,1.4);el.position.set(0,2.4,1);end.add(el);
  const fire=motes(70,'#ffe08a',.2,(i,[a,b,c,d],t)=>[(a-.5)*9+sin(t*.8+i)*.4,b*4-1+sin(t+i*2)*.3,3-c*28]);s.add(fire);
  const T0=1.2,T1=20.4,Nst=17,stepAt=t=>{const u=cl((t-T0)/(T1-T0))*Nst,k=floor(u),f=u-k;return k+ss(.3,1,f)};
  const last=Nst;end.position.set(X(last),0,Z(last)-1.9);
  return{scene:s,cam,vig:.3,update:t=>{const p=stepAt(t),x=mix(X(floor(p)),X(floor(p)+1),p%1),z=Z(p),hop=sin((p%1)*PI);const rise=ss(16,18.5,t);s.sky(cmix('#1c1760','#4a5fc8',rise).getStyle(),cmix('#6d55b8','#ffab9a',rise).getStyle(),cmix('#2a1d66','#7a4fa8',rise).getStyle());s.key.intensity=1.7+rise;
    st.forEach((m,i)=>{const on=i<=0?1:back(i-1.15,i-.55,p)*(p>i-1.15);const v=i>Nst?0:max(0,on);m.visible=v>.01;m.position.set(X(i),mix(-1.2,0,v)-.06*(abs(p-i)<.12?1:0),Z(i));m.scale.setScalar(max(.001,v));const h=max(0,1-abs(p-i)*.55);m.children[0].material.emissiveIntensity=.12+.5*h;m.children[1].material.opacity=.08+.4*h});
    kid.position.set(x,hop*.42,z);const w=(p%1)>0&&(p%1)<1&&t<T1;kid.rotation.y=PI+(t>T1?mix(0,PI,ss(T1,T1+.9,t)):-(X(p+.5)-X(p))*.35);if(t<T0)kid.arm('down');kid.legs.forEach((l,i)=>l.rotation.x=(i?1:-1)*(floor(p)%2?1:-1)*hop*.9);kid.arm('down',null,1,0);kid.arm('give',null,1,1);kid.arms[1].rotation.x=-1.15+.1*sin(t*3);if(t>T1+.4)kid.arm('down','up',ss(T1+.4,T1+1.1,t),0);
    kid.head.rotation.x=t<T0?.35:.08;kid.head.rotation.z=.06*sin(t*3);kid.face(t,t>T1?{open:.5,closed:'happy',blush:.7}:{});
    const hand=V();kid.updateMatrixWorld(true);kid.arms[1].el.children[1].getWorldPosition(hand);lan.position.copy(hand).add(V(0,-.4,0));lan.rotation.z=.15*sin(t*4);pl.position.copy(lan.position);fire.go(t);
    cs.forEach((c,i)=>{c.position.y=-1.9-(i%3)*.5+.15*sin(t*.7+i)});fish.forEach((f,i)=>{const u=t*.35+i*2.1;f.position.set(x+sin(u)*4.2,1.4+sin(t*.9+i*2)*.8,z-4-i*1.7);f.rotation.y=cos(u)>0?0:PI;f.rotation.z=.15*sin(t*2+i)});
    const o=track([[0,[1.6,2.5,4.6],[0,.6,-1.2],46],[2.5,[1.2,2.9,5.6],[0,.5,-2.2],46],[10,[-2.4,2.2,5],[0,.6,-1.8],46],[16,[2.2,3.1,5.4],[0,.7,-3],46],[T1,[.4,1.9,4.7],[0,1.0,-1.6],44],[25,[0,1.8,4.8],[0,1.15,-1],44]],t);cam.aim([x*.5+o[0][0],o[0][1],z+o[0][2]],[x*.7+o[1][0],o[1][1],z+o[1][2]],o[2])}}};

// 10. Halu'a: voxel world, a block kid whose weather follows the heart
const vox=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:.9,...o});
const vbox=(w,h,d,c,x=0,y=0,z=0,o)=>M(box(w,h,d),vox(c,o),x,y,z);
export const vkid=(o={})=>{const g=G(),sk=o.skin??'#dba27a',b=o.baju??'#3f9b8f';const body=G(vbox(.62,.7,.34,b,0,.35,0),vbox(.1,.3,.02,'#f2d17a',0,.5,.18));body.position.y=.55;const legs=[-1,1].map(q=>{const l=G(vbox(.27,.55,.3,o.pants??'#2e5f7a',0,-.27,0),vbox(.29,.13,.38,'#2b2320',0,-.49,.04));l.position.set(q*.16,.55,0);g.add(l);return l});
  const arms=[-1,1].map(q=>{const a=G(vbox(.22,.36,.26,b,0,-.14,0)),e=G(vbox(.2,.3,.24,sk,0,-.13,0));e.position.y=-.3;a.add(e);a.el=e;a.s=q;a.position.set(q*.43,.62,0);body.add(a);return a});
  const head=G(vbox(.78,.72,.72,sk,0,.36,0),vbox(.84,.2,.78,o.cap??'#f6f1e4',0,.72,0),vbox(.74,.1,.68,o.cap??'#f6f1e4',0,.87,0),vbox(.1,.1,.06,'#c98a66',0,.3,.38));head.position.y=.72;body.add(head);
  const eyes=[-1,1].map(q=>{const e=G(vbox(.17,.17,.02,'#ffffff',0,0,0),vbox(.09,.15,.02,'#2a1a14',0,0,.012));e.position.set(q*.19,.42,.365);head.add(e);return e}),lid=[-1,1].map(q=>{const e=vbox(.18,.04,.02,'#3a221a',q*.19,.4,.367);head.add(e);return e}),br=[-1,1].map(q=>{const e=vbox(.2,.05,.03,'#2a1a14',q*.19,.56,.37);head.add(e);return e});
  const m=vbox(.22,.05,.02,'#7a2f28',0,.17,.367),mc=[-1,1].map(q=>{const e=vbox(.06,.05,.02,'#7a2f28',q*.13,.17,.367);head.add(e);return e});head.add(m);const tr=[-1,1].map(q=>{const e=vbox(.07,.1,.04,'#6cc8ff',q*.19,.3,.38,{emissive:'#2a90ff',emissiveIntensity:.6});head.add(e);return e});
  g.face=(t,f={})=>{const bl=(t%3.1)>2.98||f.closed;eyes.forEach(e=>{e.visible=!bl;e.children[1].position.x=(f.look??0)*.04});lid.forEach(e=>e.visible=!!bl);br.forEach((e,i)=>{e.rotation.z=(i?-1:1)*(f.brow??0);e.position.y=.56+(f.by??0)});const op=f.open??0;m.scale.set(1-op*.2,1+op*4,1);mc.forEach(e=>e.position.y=.17+(f.sad?-.045:.045));mc.forEach(e=>e.visible=op<.3);tr.forEach((e,i)=>{const u=(t*1.1+i*.5)%1;e.visible=!!f.tears;e.position.y=.32-floor(u*6)/6*.42})};
  const PZ={down:[0,.05,0],hug:[-1.15,-.25,-.75],up:[-2.7,.15,0],head:[-2.35,-.25,-.9],qiyam:[-.75,-.3,-1.0],doa:[-1.0,-.12,-1.0]};g.arm=(a,b,k=1)=>{const A=PZ[a],B=PZ[b??a];arms.forEach(q=>{const v=A.map((x,j)=>mix(x,B[j],k));q.rotation.set(v[0],0,q.s*v[1]);q.el.rotation.x=v[2]})};
  g.solat=(r,j)=>{body.rotation.x=mix(1.35*r,1.75,j);body.position.y=mix(.55,.34,j);body.position.z=mix(-.12*r,-.25,j);legs.forEach(l=>{l.rotation.x=1.5*j;l.position.y=mix(.55,.17,j)})};
  g.add(body);Object.assign(g,{body,head,arms,legs});return g};
export const halua=ctx=>{ctx.theme={title:'#fff3a8',hi:'#ffdf3d',ar:'#fff',panel:'rgba(18,34,60,.6)',edge:'rgba(255,255,255,.35)'};
  const s=world(ctx.R,{top:'#3fa2ee',mid:'#bfe6ff',bot:'#8fcf9a',key:2.6,keyP:[5,9,6],hemi:1.1,env:.25,ext:9,fog:[18,48]}),cam=camera(ctx),r=rng(5);
  const H=(x,z)=>floor(max(0,(abs(x)-3)*.5+(-z-3)*.42)*(.6+.6*abs(noise(x*.3,z*.3))))*.5,cells=[];for(let x=-13;x<=13;x++)for(let z=-15;z<=5;z++)cells.push([x*.7,z*.7,H(x*.7,z*.7)]);
  const top=['#6cbf4a','#74c852','#64b444'].map((c,k)=>inst(box(.7,.7,.7),vox(c),cells.filter((_,i)=>i%3===k).length,()=>{}));top.forEach((m,k)=>{const L=cells.filter((_,i)=>i%3===k);m.go=()=>{const o=new THREE.Object3D();L.forEach(([x,z,h],i)=>{o.position.set(x,h-.35,z);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true};m.go();s.add(m)});
  const tr=[[-3.6,-2],[3.8,-2.6],[-5,-4.8],[5.3,-5],[-2,-6],[2.2,-6.4]].map(([x,z],i)=>{const g=G(vbox(.32,1.2,.32,'#7b4f2e',0,.6,0));[[1.4,.7,1.4,1.4],[1,.6,1,1.95],[1.1,.35,1.1,1.1]].forEach(([a,b,c,y],k)=>g.add(vbox(a,b,c,['#3f9b45','#55b04d','#378c40'][k],0,y,0)));g.position.set(x,H(x,z),z);s.add(g);return g});
  const kid=vkid();s.add(kid);const cd=G();[[1.7,.4,1,0,0],[1.1,.4,.8,.2,.35],[.7,.35,.7,-.45,.32]].forEach(([w,h,d,x,y])=>cd.add(vbox(w,h,d,'#5b6478',x,y,0)));s.add(cd);
  const rn=inst(box(.05,.26,.05),vox('#7fd0ff',{emissive:'#3a9cf0',emissiveIntensity:.5}),46,()=>{});s.add(rn);const bolt=G(vbox(.14,.5,.08,'#fff27a',0,0,0,{emissive:'#ffe23a',emissiveIntensity:2}),vbox(.14,.45,.08,'#fff27a',.13,-.38,0,{emissive:'#ffe23a',emissiveIntensity:2}));s.add(bolt);
  const bro=G(vbox(.34,.3,.34,'#c9483a',-.12,.15,0),vbox(.16,.12,.36,'#c9483a',.2,.06,.02));s.add(bro);  // broken toy blocks
  const gp=[];for(let y=0;y<4;y++)for(let i=0;i<5-y;i++)gp.push([(i-(4-y)/2)*.34,y*.24]);const gold=gp.map(([x,y])=>{const g=vbox(.32,.22,.3,'#ffc527',x,y+.11,0,{metalness:.6,roughness:.3,emissive:'#a86a00',emissiveIntensity:.35});s.add(g);return g});
  const cat=G(vbox(.5,.3,.28,'#f0a04b',0,.32,0),vbox(.34,.3,.3,'#f0a04b',.36,.52,0),vbox(.08,.1,.08,'#e08a36',.28,.7,.09),vbox(.08,.1,.08,'#e08a36',.28,.7,-.09),vbox(.02,.07,.05,'#1b1210',.535,.55,.08),vbox(.02,.07,.05,'#1b1210',.535,.55,-.08),vbox(.35,.07,.07,'#e08a36',-.38,.5,0));[-.18,.18].forEach(x=>[-.09,.09].forEach(z=>cat.add(vbox(.08,.2,.08,'#e08a36',x,.1,z))));s.add(cat);
  const mat=G(vbox(1.1,.05,2,'#b5383f',0,.03,0),vbox(.85,.052,1.7,'#e8b84e',0,.032,0),vbox(.72,.054,1.55,'#8f2733',0,.034,0),vbox(.36,.056,.5,'#e8b84e',0,.036,-.45));s.add(mat);
  const fl=Array.from({length:40},(_,i)=>{const a=i*2.4,R=1.3+.17*i%3.4,g=G(vbox(.06,.24,.06,'#3f9b45',0,.12,0),vbox(.2,.12,.2,['#ff6f91','#ffd23f','#fff','#a98bff'][i%4],0,.28,0));g.position.set(cos(a)*R*1.2,0,sin(a)*R*.8);s.add(g);return g});
  const sun=G(vbox(1.4,1.4,.3,'#fff2a8',0,0,0,{emissive:'#ffd84a',emissiveIntensity:1.6}),glow('#ffe08a',7,.6));s.add(sun);
  const T1=ctx.at(20),T2=ctx.at(21),T3=ctx.at(22),T4=ctx.at(23);
  return{scene:s,cam,vig:.25,update:t=>{const bad=ss(T1-.4,T1+.6,t)*(1-ss(T2-.4,T2+.4,t)),greed=ss(T2-.2,T2+.6,t)*(1-ss(T3-.3,T3+.5,t)),pr=ss(T3-.1,T3+1,t),gr=max(bad,.45*(1-pr)*(t<T1?ss(0,4,t):.7));
    const A=C('#3fa2ee').lerp(C('#39415a'),gr).lerp(C('#4fb0f5'),pr),B=C('#bfe6ff').lerp(C('#7c8597'),gr).lerp(C('#ffe6b0'),pr);s.sky(A.getStyle(),B.getStyle(),B.getStyle());s.key.intensity=mix(2.6,1.3,gr)+pr*.4;
    kid.position.set(0,0,0);kid.rotation.set(0,0,0);kid.solat(0,0);kid.head.rotation.set(0,0,0);kid.legs.forEach(l=>l.rotation.x=0);
    if(t<T1){kid.position.x=sin(t*2.1)*.7;kid.rotation.y=cos(t*2.1)*1.0;kid.legs.forEach((l,i)=>l.rotation.x=(i?1:-1)*sin(t*11)*.6);kid.arm('down','head',ss(2,2.8,t));kid.face(t,{sad:1,brow:.35,by:.03,look:sin(t*5)})}
    else if(t<T2){kid.arm('head');kid.head.rotation.z=sin(t*16)*.07;kid.position.y=-.0;kid.face(t,{sad:1,open:.7+.3*sin(t*14),brow:.45,by:.03,tears:1})}
    else if(t<T3){const lk=sin((t-T2)*3);kid.arm('hug');kid.head.rotation.y=lk*.5;kid.rotation.z=lk*.05;kid.face(t,{look:lk,brow:-.4,by:-.03})}
    else{const u=t-T3,k=min(1,u/1.2);kid.rotation.y=PI*.0+ss(.4,1.6,u)*2.55;kid.arm('hug','qiyam',k);const c=t-T4,rk=ss(-3,-2,c)*(1-ss(-.4,.4,c)),sj=ss(1,2.2,c)*(1-ss(7.4,8.6,c));kid.solat(rk,sj);if(c>8.4)kid.arm('qiyam','doa',ss(8.4,9.2,c));kid.face(t,{closed:1})}
    cd.position.set(kid.position.x*.9,3.1-.6*0+back(T1-.6,T1+.2,t)*0+(1-gr)*3.5+3*pr,.1);cd.visible=cd.position.y<6;
    const o=new THREE.Object3D(),q=rng(9);for(let i=0;i<46;i++){const a=q(),b=q(),c=q();o.position.set(cd.position.x+(a-.5)*1.7,2.9-((b*3+t*5.5)%2.9),.1+(c-.5));o.scale.setScalar(bad>.5?1:.0001);o.updateMatrix();rn.setMatrixAt(i,o.matrix)}rn.instanceMatrix.needsUpdate=true;const f=((t-T1)%1.7);bolt.visible=bad>.8&&f>1.45;bolt.position.set(1.4,2.7,-.4);
    bro.position.set(.95,0,.7);bro.visible=t<T2+.3;bro.scale.setScalar(max(.001,1-ss(T2-.2,T2+.3,t)));
    gold.forEach((g,i)=>{const a=T2-.1+i*.07;const y=gp[i][1]+.11;g.position.set(gp[i][0],y+5*(1-ss(a,a+.45,t)),.62);g.visible=t>a&&t<T3+1.2;if(t>T3)g.position.x+=ss(T3,T3+1.1,t)*(5+i*.2),g.position.y+=sin(ss(T3,T3+1.1,t)*PI)*1.3});
    const cx=greed>0&&t<T3?mix(4,1.55,ss(T2+.6,T2+1.9,t)):mix(1.55,1.7,pr);cat.position.set(t<T2?4:cx,0,mix(.8,-1.5,pr));cat.rotation.y=mix(PI,PI*.62,pr);cat.position.y=abs(sin(t*9))*.08*(t<T2+1.9);
    mat.visible=t>T3;mat.position.set(-.05,0,-.35);mat.rotation.y=2.55;mat.scale.set(1,1,max(.01,ss(T3+.1,T3+.9,t)));
    fl.forEach((f,i)=>f.scale.setScalar(max(.001,(t>T4+i*.13?1:0)*back(T4+i*.13,T4+.5+i*.13,t))));sun.position.set(-2.4,mix(-2,5.2,ss(T3,T4+3,t)),-9);sun.rotation.z=t*.2;tr.forEach((g,i)=>g.rotation.z=sin(t*(bad>.5?6:1.5)+i)*(.01+.05*bad));
    const c=track([[0,[.4,1.9,4.4],[0,1.45,0],46],[3,[1.1,2.3,6],[0,1.5,0],44],[T1,[-.9,2.1,4.7],[0,1.75,0],46],[T2,[1.2,2.0,5.4],[.2,1.3,0],44],[T3,[2.3,2.6,5.8],[0,1.2,0],44],[T4+1,[4.0,2.4,3.6],[0,.95,-.2],44],[T4+7,[4.6,3.6,5.2],[0,1.4,-.6],46],[36.2,[2.6,2.4,4.6],[0,1.2,0],44]],t);cam.aim(...c)}}};
