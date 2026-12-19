// Render Episod 2 untuk satu platform.
// Guna: node render_ep2.cjs data/tiktok.json [output.mp4] [preview t1,t2,...]
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {spawn,execFileSync}=require('child_process');
const dataFile=process.argv[2];if(!dataFile){console.error('Guna: node render_ep2.cjs data/<platform>.json [out.mp4]');process.exit(1)}
const data=JSON.parse(fs.readFileSync(dataFile));
const out=process.argv[3]||`episod2-${path.basename(dataFile,'.json')}.mp4`;
const prev=process.argv[4];
(async()=>{
  execFileSync('python3',[path.join(__dirname,'build.py')],{stdio:'inherit'});
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
  await p.goto('file://'+path.join(__dirname,'scene2.html'));
  await p.evaluate(()=>document.fonts.ready);
  const vw=JSON.parse(fs.readFileSync(path.join(__dirname,'voice_words.json')));
  const total=await p.evaluate(([d,v])=>window.setupEp2(d,v),[data,vw]);
  const TL=await p.evaluate(()=>window.getTL());
  console.log(`${data.entries.length} penduduk, tempoh ${total.toFixed(1)}s`);
  if(prev){fs.mkdirSync('preview',{recursive:true});for(const t of prev.split(',').map(Number)){const d=await p.evaluate(t=>window.renderFrame(t),t);fs.writeFileSync(`preview/p${t}.jpg`,Buffer.from(d.split(',')[1],'base64'))}await b.close();return}
  const music=path.join(__dirname,'.music.wav');execFileSync('python3',[path.join(__dirname,'music.py'),String(total),music]);
  const FPS=30,N=Math.ceil(total*FPS),od=(TL.outro*1000|0);
  const vol=`if(between(t,0,9.6)+between(t,${TL.outro.toFixed(2)},${(TL.outro+TL.outroLen).toFixed(2)}),0.18,0.5)`;
  const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',String(FPS),'-i','-',
    '-i',path.join(__dirname,'intro.mp3'),'-i',path.join(__dirname,data.mode==='update'?'outro_update.mp3':'outro.mp3'),'-i',music,
    '-filter_complex',`[1:a]adelay=300|300,volume=1.5[a1];[2:a]adelay=${od}|${od},volume=1.5[a2];[3:a]volume='${vol}':eval=frame[m];[a1][a2][m]amix=inputs=3:normalize=0,alimiter=limit=0.95[a]`,
    '-map','0:v','-map','[a]','-c:v','libx264','-pix_fmt','yuv420p','-crf','21','-preset','medium','-c:a','aac','-b:a','160k','-t',total.toFixed(2),'-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
  for(let i=0;i<N;i++){const d=await p.evaluate(t=>window.renderFrame(t),i/FPS);
    if(!ff.stdin.write(Buffer.from(d.split(',')[1],'base64')))await new Promise(r=>ff.stdin.once('drain',r));
    if(i%300===0)console.log('frame',i,'/',N)}
  ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();fs.unlinkSync(music);console.log('siap:',out);
})();
