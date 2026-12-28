// Videos con filmaciones reales de banco (Mixkit, licencia gratuita). NO son trabajos de DZ.
// Uso (desde la raíz del repo): node redes/videos/realistas.js
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const tmp = path.join(os.tmpdir(), 'dz-clips'), out = path.join(__dirname, 'salida-realistas');
fs.mkdirSync(tmp, { recursive: true }); fs.mkdirSync(out, { recursive: true });

// [clip de Mixkit, segundo de inicio, encuadre horizontal 0-1, etiqueta, título, título dorado]
const V = {
  '1-cosecha': [
    [45782, 2, .5, 'Embolsadoras', '¿Lista para', 'la cosecha?'],
    [15129, 1, .5, 'Nuestra especialidad', 'Reparación de', 'embolsadoras'],
    [47292, 2, .3, 'Revisamos cada parte', 'Túnel, sinfín,', 'frenos e hidráulica'],
    [25075, 3, 0, 'Antes y durante la campaña', 'En el taller', 'o a campo']],
  '2-taller': [
    [47290, 6, .5, 'Taller en San Francisco', 'Si es del campo,', 'lo arreglamos'],
    [21082, 3, .4, 'Reparación', 'Soldadura', 'y refuerzos'],
    [47291, 4, .35, 'Cementado', 'Cuchillas', 'y sinfines'],
    [47294, 3, .45, 'Con planos de ingeniería', 'Palas frontales', 'a medida']],
  '3-campo': [
    [16033, 4, .3, 'Trabajos a campo', '¿Se te rompió', 'en el lote?'],
    [10015, 2, .12, 'Antes de sembrar', 'Reparamos tu', 'sembradora'],
    [14733, 3, .55, 'A tiempo para aplicar', 'Reparamos tu', 'pulverizadora'],
    [17764, 3, .5, 'Sin mover la máquina', 'Vamos hasta', 'tu campo']],
};
const font = (w, s, f) => `@font-face{font-family:M;font-weight:${w};font-style:${s};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname, 'fonts', f)).toString('base64')})}`;
const css = font(600,'normal','montserrat-latin-600-normal.woff2') + font(800,'normal','montserrat-latin-800-normal.woff2') + font(800,'italic','montserrat-latin-800-italic.woff2') + `
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;font-family:M;color:#fff;font-weight:600}
.v{position:absolute;inset:0;background:linear-gradient(#000000a6,#0000 20%,#0000 55%,#000000d9 85%)}
.logo{position:absolute;top:64px;left:80px;font:italic 800 76px/1 M;display:flex;gap:18px;align-items:center}
.logo small{font:800 22px/1.2 M;letter-spacing:2px;text-transform:uppercase}
.txt{position:absolute;left:80px;right:80px;bottom:110px}
.tag{display:inline-block;background:#E41C1C;font-size:28px;font-weight:800;padding:12px 22px;margin-bottom:26px;text-transform:uppercase;letter-spacing:2px}
h1{font:italic 800 80px/1.08 M;text-transform:uppercase;text-shadow:0 2px 20px #0008}h1 em{display:block;color:#E5C16C}
.fin{position:absolute;inset:0;background:#101010;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.fin img{width:380px;margin-bottom:60px}.fin h1{font-size:68px}
.btn{background:#E41C1C;font-size:38px;font-weight:800;padding:30px 48px;border-radius:8px;margin-top:56px}
.tel{font-size:56px;font-weight:800;margin-top:36px}p{font-size:34px;margin-top:26px}`;
const logoPng = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, '../../web01/img/logo.png')).toString('base64');
const ff = a => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a], { stdio: 'inherit' });
const enc = ['-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', '30'];
const D = 3;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  const png = async (html, file) => {
    await p.setContent(`<style>${css}</style>${html}`);
    await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())]));
    await p.screenshot({ path: file, omitBackground: true });
  };
  for (const [name, scenes] of Object.entries(V)) {
    const parts = [];
    for (const [i, [id, ss, x, tag, a, gold]] of scenes.entries()) {
      const clip = path.join(tmp, id + '.mp4');
      if (!fs.existsSync(clip)) execFileSync('curl', ['-sfL', '-o', clip, `https://assets.mixkit.co/videos/${id}/${id}-720.mp4`]);
      const over = path.join(tmp, `${name}-${i}.png`), seg = path.join(tmp, `${name}-${i}.mp4`);
      await png(`<div class="v"></div><div class="logo">DZ<small>Reparaciones<br>agrícolas</small></div><div class="txt"><span class="tag">${tag}</span><h1>${a}<em>${gold}</em></h1></div>`, over);
      // crop: recorta las franjas negras de algunos clips y pasa a 4:5
      ff(['-ss', String(ss), '-t', String(D), '-i', clip, '-loop', '1', '-t', String(D), '-i', over, '-filter_complex',
        `[0:v]crop=ih*0.94*4/5:ih*0.94:(iw-ow)*${x}:(ih-oh)/2,scale=1080:1350:flags=lanczos,unsharp=5:5:0.5,fps=30,setsar=1[v];[v][1:v]overlay=shortest=1`,
        '-an', ...enc, seg]);
      parts.push(seg);
    }
    const end = path.join(tmp, name + '-fin.png'), endv = path.join(tmp, name + '-fin.mp4');
    await png(`<div class="fin"><img src="${logoPng}"><h1>Contanos qué le pasa<em>a tu máquina</em></h1><div class="btn">Quiero mi presupuesto</div><div class="tel">(03564) 15576893</div><p>Parque Industrial · San Francisco, Córdoba</p></div>`, end);
    ff(['-loop', '1', '-t', String(D), '-i', end, '-vf', 'fade=in:st=0:d=0.3,setsar=1', ...enc, endv]);
    parts.push(endv);
    const list = path.join(tmp, name + '.txt');
    fs.writeFileSync(list, parts.map(f => `file '${f}'`).join('\n'));
    ff(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', path.join(out, `dz-real-${name}.mp4`)]);
    console.log('listo', name);
  }
  await b.close();
})();
