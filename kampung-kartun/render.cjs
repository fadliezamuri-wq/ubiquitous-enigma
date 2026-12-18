// node render.js [preview t1,t2,...]  -> frames to ffmpeg -> kampung-kartun.mp4
const {chromium}=require('playwright');const fs=require('fs');const {spawn}=require('child_process');const path=require('path');
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
  await p.addInitScript(()=>{window.__render=true});
  await p.goto('file://'+path.resolve('scene.html'));
  await p.evaluate(w=>{window.setWords(w)},JSON.parse(fs.readFileSync('words.json')));
  await p.evaluate(()=>document.fonts.ready);
  const prev=process.argv[2]==='preview';
  if(prev){const ts=process.argv[3].split(',').map(Number);fs.mkdirSync('preview',{recursive:true});
    for(const t of ts){const d=await p.evaluate(t=>window.renderFrame(t),t);fs.writeFileSync(`preview/t${t}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
    await b.close();return}
  const FPS=30,N=Math.round(35*FPS);
  const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',String(FPS),'-i','-','-i','voice.mp3',
    '-af','adelay=0|0,apad','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-preset','medium','-c:a','aac','-b:a','160k','-t','35','-movflags','+faststart','kampung-kartun.mp4'],{stdio:['pipe','inherit','inherit']});
  for(let i=0;i<N;i++){const d=await p.evaluate(t=>window.renderFrame(t),i/FPS);
    if(!ff.stdin.write(Buffer.from(d.split(',')[1],'base64')))await new Promise(r=>ff.stdin.once('drain',r));
    if(i%150===0)console.log('frame',i,'/',N)}
  ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('done');
})();
