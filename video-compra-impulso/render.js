// Renderiza a animação quadro a quadro e gera o MP4 final com áudio.
//   node render.js              -> saida/compra-impulso.mp4
//   node render.js --stills 2,6 -> só PNGs de conferência nesses segundos
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const FPS = 30;
const DIR = __dirname, OUT = path.join(DIR, 'saida');
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto('file://' + path.join(DIR, 'index.html') + '?render=1');
  await page.evaluate(async () => { await document.fonts.load('900 50px Inter'); await document.fonts.load('700 50px Inter'); await document.fonts.ready; });
  const { total, sfx } = await page.evaluate(() => ({ total: window.TOTAL, sfx: window.SFX }));
  const grab = t => page.evaluate(t => { window.renderFrame(t); return document.getElementById('c').toDataURL('image/png').slice(22); }, t);

  const si = process.argv.indexOf('--stills');
  if (si > 0) {
    for (const s of process.argv[si + 1].split(',').map(Number)) {
      fs.writeFileSync(path.join(OUT, `still_${s}.png`), Buffer.from(await grab(s), 'base64'));
    }
    await browser.close(); return;
  }

  fs.writeFileSync(path.join(OUT, 'sfx.json'), JSON.stringify({ total, sfx }, null, 1));
  const mute = path.join(OUT, 'video_mudo.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', mute], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(total * FPS);
  for (let i = 0; i < n; i++) {
    const buf = Buffer.from(await grab(i / FPS), 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`quadro ${i}/${n}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();

  execFileSync('python3', [path.join(DIR, 'audio.py'), path.join(OUT, 'sfx.json'), path.join(OUT, 'audio.wav')], { stdio: 'inherit' });
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mute, '-i', path.join(OUT, 'audio.wav'),
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', path.join(OUT, 'compra-impulso.mp4')], { stdio: 'inherit' });
  fs.unlinkSync(mute);
  console.log('pronto: saida/compra-impulso.mp4');
})();
