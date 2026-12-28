// Uso (desde la raíz del repo): node redes/videos/render.js  -> MP4 1080x1350, 30 fps, en redes/videos/salida
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
(async () => {
  const out = path.join(__dirname, 'salida'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  await Promise.all(['1-embolsadoras', '2-servicios', '3-diego'].map(async n => {
    const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
    p.on('pageerror', e => { console.error(e); process.exit(1); });
    await p.goto('file://' + path.join(__dirname, 'video.html') + '#' + n);
    await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode())); });
    const ff = spawn('ffmpeg', ['-y','-loglevel','error','-f','image2pipe','-framerate','30','-i','-',
      '-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart', path.join(out, `dz-${n}.mp4`)], { stdio: ['pipe','inherit','inherit'] });
    const frames = Math.round(await p.evaluate(() => TOTAL) * 30);
    for (let i = 0; i < frames; i++) {
      await p.evaluate(t => render(t), i / 30);
      if (!ff.stdin.write(await p.screenshot({ type: 'jpeg', quality: 93 }))) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise((r, j) => ff.on('close', c => c ? j(new Error('ffmpeg ' + c)) : r()));
    console.log('listo', n);
  }));
  await b.close();
})();
