// =====================================================================
//  Motor de animação: fundo preto + bonequinhos (compartilhado entre os vídeos)
// =====================================================================
const W = 1080, H = 1920, TAU = Math.PI * 2;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');

const WHITE = '#f4f4ee', YEL = '#ffd23f', GRN = '#3ddc84', RED = '#ff4d5e',
      BLUE = '#4dabff', GRAY = '#8b8b8b', DARK = '#161616', ORANGE = '#ff9f1c';
const FONT = 'Inter, "DejaVu Sans", sans-serif';

// ---------- utilidades ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const eOut = t => 1 - Math.pow(1 - t, 3);
const eIn = t => t * t * t;
const eIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eBack = t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
let BOIL = 0;                       // "fervura" do traço à mão (muda 8x por segundo)
const jit = (seed, amp = 2) => (hash(seed * 7.13 + BOIL * 1.37) - .5) * 2 * amp;
const brl = (v, dec = 2) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });

function stroke(c = WHITE, lw = 8) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; }

// linha "desenhada à mão"
function wl(x1, y1, x2, y2, seed = 0) {
  ctx.beginPath();
  ctx.moveTo(x1 + jit(seed + 2, 1), y1 + jit(seed + 3, 1));
  ctx.quadraticCurveTo((x1 + x2) / 2 + jit(seed, 2.2), (y1 + y2) / 2 + jit(seed + 1, 2.2), x2 + jit(seed + 4, 1), y2 + jit(seed + 5, 1));
  ctx.stroke();
}
// polilinha com progresso de desenho (efeito "traçando")
function poly(pts, p = 1, close = false, seed = 0, fill = null) {
  if (p <= 0) return;
  if (close) pts = [...pts, pts[0]];
  const segs = []; let L = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); L += d; }
  let target = L * p;
  ctx.beginPath();
  ctx.moveTo(pts[0][0] + jit(seed, 1.2), pts[0][1] + jit(seed + .5, 1.2));
  for (let i = 1; i < pts.length && target > 0; i++) {
    const d = segs[i - 1], k = Math.min(1, target / d);
    const x = lerp(pts[i - 1][0], pts[i][0], k), y = lerp(pts[i - 1][1], pts[i][1], k);
    ctx.lineTo(x + (k === 1 ? jit(seed + i, 1.2) : 0), y + (k === 1 ? jit(seed + i + .3, 1.2) : 0));
    target -= d;
  }
  if (fill && p >= 1) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.stroke();
}
function wcirc(x, y, r, seed = 0, p = 1, fill = null) {
  const n = Math.max(16, Math.floor(r / 2)), pts = [];
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * TAU; const rr = r + jit(seed + (i % n), r * .025 + .6); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  poly(pts, p, false, seed, fill);
}
function rrect(x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function wrect(x, y, w, h, seed = 0, p = 1, fill = null) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, true, seed, fill); }

// ---------- texto ----------
function font(size, weight = 900) { ctx.font = `${weight} ${size}px ${FONT}`; }
function txt(s, x, y, size, color = WHITE, align = 'center', weight = 900, outline = 0) {
  font(size, weight); ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (outline) { ctx.lineWidth = outline; ctx.strokeStyle = '#000'; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
// legenda com palavras que "pulam" na tela. *amarelo*  ~verde~  ^vermelho^
function caption(str, x, y, size, t, o = {}) {
  const rate = o.rate ?? .09, maxW = o.maxW ?? 940, lh = size * (o.lh ?? 1.14), weight = o.weight ?? 900;
  font(size, weight);
  const words = str.split(' ').map(w => {
    let color = o.color || WHITE, s = w;
    const m = w.match(/^([*~^])(.+)\1([.,!?:]*)$/);
    if (m) { color = m[1] === '*' ? YEL : m[1] === '~' ? GRN : RED; s = m[2] + m[3]; }
    return { s: s.replace(/_/g, ' '), color, w: ctx.measureText(s.replace(/_/g, ' ')).width };
  });
  const space = ctx.measureText(' ').width, lines = [[]]; let cw = 0;
  for (const w of words) {
    if (cw + w.w > maxW && lines[lines.length - 1].length) { lines.push([]); cw = 0; }
    lines[lines.length - 1].push(w); cw += w.w + space;
  }
  let idx = 0; const y0 = y - (lines.length - 1) * lh / 2;
  lines.forEach((ln, li) => {
    const lw = ln.reduce((a, w) => a + w.w, 0) + space * (ln.length - 1);
    let cx = o.align === 'left' ? x : x - lw / 2;
    for (const w of ln) {
      const p = prog(t, idx * rate, idx * rate + .28); idx++;
      if (p > 0) {
        ctx.save(); ctx.translate(cx + w.w / 2, y0 + li * lh); const sc = eBack(p); ctx.scale(sc, sc);
        ctx.globalAlpha *= clamp(p * 3);
        txt(w.s, 0, 0, size, w.color, 'center', weight, size * .16);
        ctx.restore();
      }
      cx += w.w + space;
    }
  });
}
function pop(t, a, d = .35) { return eBack(prog(t, a, a + d)); }

// ---------- bonequinho ----------
const dir = a => [Math.sin(a * Math.PI / 180), Math.cos(a * Math.PI / 180)]; // 0 = para baixo, 90 = direita, 180 = cima
function man(x, y, s, P = {}, seed = 0) {
  const c = P.color || WHITE;
  ctx.save(); stroke(c, (P.lw || 9) * s);
  const hr = 40 * s, body = 125 * s, ul = 60 * s, ll = 60 * s, ua = 52 * s, la = 52 * s;
  const lean = (P.lean || 0) * Math.PI / 180;
  const lL = P.lL || [-14, -4], lR = P.lR || [14, 4];
  const drop = a => ul * Math.cos(a[0] * Math.PI / 180) + ll * Math.cos(a[1] * Math.PI / 180);
  const hip = [x, y - Math.max(drop(lL), drop(lR)) - (P.jump || 0) * s];
  const neck = [hip[0] + Math.sin(lean) * body, hip[1] - Math.cos(lean) * body];
  const sh = [lerp(neck[0], hip[0], .1), lerp(neck[1], hip[1], .1)];
  const limb = (o, a, l1, l2, sd) => {
    const d1 = dir(a[0]), d2 = dir(a[1]);
    const k = [o[0] + d1[0] * l1, o[1] + d1[1] * l1], e = [k[0] + d2[0] * l2, k[1] + d2[1] * l2];
    poly([o, k, e], 1, false, sd); return e;
  };
  limb(hip, lL, ul, ll, seed + 10); limb(hip, lR, ul, ll, seed + 20);
  wl(hip[0], hip[1], neck[0], neck[1], seed + 5);
  const hL = limb(sh, P.aL || [-22, -8], ua, la, seed + 30);
  const hR = limb(sh, P.aR || [22, 8], ua, la, seed + 40);
  const hc = [neck[0] + Math.sin(lean) * hr * 1.02, neck[1] - Math.cos(lean) * hr * 1.02];
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(hc[0], hc[1], hr, 0, TAU); ctx.fill();
  wcirc(hc[0], hc[1], hr, seed + 50);
  face(hc[0], hc[1], hr, P.face || 'smile', P.look || 0, s, c);
  ctx.restore();
  return { hL, hR, head: hc, neck, hip };
}
function face(x, y, r, f, look, s, c) {
  const lx = look * r * .28, ex = r * .34, ey = -r * .1;
  ctx.fillStyle = c; stroke(c, 5 * s);
  const dot = (dx, dy, rr = r * .1) => { ctx.beginPath(); ctx.arc(x + lx + dx, y + dy, rr, 0, TAU); ctx.fill(); };
  if (f === 'shock') {
    for (const sx of [-1, 1]) { ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(x + lx + sx * ex, y + ey - r * .05, r * .22, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = c; dot(sx * ex, ey - r * .05, r * .08); }
    ctx.beginPath(); ctx.ellipse(x + lx, y + r * .48, r * .17, r * .24, 0, 0, TAU); ctx.fill();
  } else if (f === 'money') {
    for (const sx of [-1, 1]) txt('$', x + lx + sx * ex, y + ey, r * .62, GRN, 'center', 900);
    ctx.beginPath(); ctx.arc(x + lx, y + r * .25, r * .4, .15 * Math.PI, .85 * Math.PI); ctx.closePath(); ctx.fill();
  } else if (f === 'grin') {
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(x + lx + sx * ex, y + ey + r * .06, r * .13, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(x + lx, y + r * .18, r * .42, 0, Math.PI); ctx.closePath(); ctx.fill();
  } else if (f === 'think') {
    dot(-ex + r * .1, ey - r * .12); dot(ex + r * .1, ey - r * .12);
    wl(x + lx - r * .2, y + r * .5, x + lx + r * .22, y + r * .42, 77);
  } else if (f === 'sad') {
    dot(-ex, ey); dot(ex, ey);
    ctx.beginPath(); ctx.arc(x + lx, y + r * .72, r * .32, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke();
    ctx.fillStyle = BLUE; ctx.beginPath(); ctx.ellipse(x + lx - ex, y + r * .2, r * .07, r * .12, 0, 0, TAU); ctx.fill();
  } else if (f === 'cool') {
    ctx.fillStyle = c; rrect(x + lx - r * .62, y + ey - r * .16, r * .54, r * .28, r * .1); ctx.fill();
    rrect(x + lx + r * .08, y + ey - r * .16, r * .54, r * .28, r * .1); ctx.fill();
    ctx.beginPath(); ctx.arc(x + lx, y + r * .25, r * .32, .2 * Math.PI, .8 * Math.PI); ctx.stroke();
  } else { // smile
    dot(-ex, ey); dot(ex, ey);
    ctx.beginPath(); ctx.arc(x + lx, y + r * .12, r * .38, .2 * Math.PI, .8 * Math.PI); ctx.stroke();
  }
}

// ---------- objetos ----------
function bill(x, y, rot = 0, s = 1, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= a;
  ctx.fillStyle = '#1f8f4e'; rrect(-75, -38, 150, 76, 8); ctx.fill();
  stroke('#7ff0a8', 4); rrect(-66, -29, 132, 58, 6); ctx.stroke();
  ctx.fillStyle = '#7ff0a8'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU); ctx.fill();
  txt('$', 0, 1, 30, '#1f8f4e', 'center', 900);
  ctx.restore();
}
function coin(x, y, r = 30, a = 1, spin = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(.15, Math.abs(Math.cos(spin))), 1); ctx.globalAlpha *= a;
  ctx.fillStyle = YEL; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  stroke('#c79800', r * .14); ctx.beginPath(); ctx.arc(0, 0, r * .74, 0, TAU); ctx.stroke();
  txt('$', 0, 1, r * 1.05, '#9a7400', 'center', 900);
  ctx.restore();
}
function moneyRain(t, n, seed, a = 1, bottom = H) {
  for (let i = 0; i < n; i++) {
    const sp = 380 + hash(i * 3 + seed) * 420;
    const y = -120 + ((t * sp + hash(i * 5 + seed) * (bottom + 240)) % (bottom + 240));
    const x = hash(i + seed) * W + Math.sin(t * 2 + i) * 30;
    bill(x, y, Math.sin(t * (1 + hash(i * 7)) * 2 + i) * .8, .65 + hash(i * 9) * .4, a);
  }
}
function confetti(t, n, seed, cx = W / 2, cy = H / 2) {
  const cols = [YEL, GRN, RED, BLUE, ORANGE, WHITE];
  for (let i = 0; i < n; i++) {
    const a = hash(i + seed) * TAU, v = 500 + hash(i * 2 + seed) * 900;
    const x = cx + Math.cos(a) * v * t, y = cy + Math.sin(a) * v * t + 900 * t * t;
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 8 + i); ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(-10, -5, 20, 10); ctx.restore();
  }
}
function burst(x, y, r1, r2, n, color, p, seed = 0) { // linhas de impacto
  if (p <= 0 || p >= 1) return; stroke(color, 8);
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + hash(i + seed) * .3, k = eOut(p);
    const ra = lerp(r1, r2, Math.max(0, k - .35)), rb = lerp(r1, r2, k);
    ctx.globalAlpha = 1 - p; wl(x + Math.cos(a) * ra, y + Math.sin(a) * ra, x + Math.cos(a) * rb, y + Math.sin(a) * rb, i + seed);
  }
  ctx.globalAlpha = 1;
}
function speedLines(t, cx, cy, color = '#2a2a2a') {
  stroke(color, 6);
  for (let i = 0; i < 40; i++) {
    const a = i / 40 * TAU + hash(i) * .1, k = ((t * 1.4 + hash(i * 3)) % 1);
    const r1 = 300 + k * 900, r2 = r1 + 140 + hash(i) * 120;
    wl(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, cx + Math.cos(a) * r2, cy + Math.sin(a) * r2, i);
  }
}

// ---------- ícones (x,y = centro, s = escala, p = progresso do traço) ----------
function iconHouse(x, y, s = 1, p = 1, c = WHITE) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); stroke(c, 9 / s * s);
  ctx.lineWidth = 9;
  poly([[-110, -10], [0, -110], [110, -10]], prog(p, 0, .35), false, 1);
  poly([[-85, -30], [-85, 100], [85, 100], [85, -30]], prog(p, .3, .7), false, 2);
  poly([[-25, 100], [-25, 30], [25, 30], [25, 100]], prog(p, .65, .85), false, 3);
  wrect(40, -5, 30, 30, 4, prog(p, .8, 1));
  ctx.restore();
}
function iconChart(x, y, s = 1, p = 1, c = WHITE) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 9; stroke(c, 9);
  poly([[-100, -100], [-100, 100], [110, 100]], prog(p, 0, .35), false, 1);
  stroke(GRN, 11);
  poly([[-75, 60], [-30, 15], [5, 40], [80, -60]], prog(p, .35, .85), false, 2);
  poly([[40, -62], [82, -62], [82, -20]], prog(p, .8, 1), false, 3);
  ctx.restore();
}
function iconStore(x, y, s = 1, p = 1, c = WHITE) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 9; stroke(c, 9);
  const a = prog(p, 0, .4);
  if (a > 0) {
    ctx.save(); ctx.globalAlpha *= a;
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? WHITE : RED; ctx.beginPath(); ctx.moveTo(-110 + i * 44, -80); ctx.lineTo(-66 + i * 44, -80); ctx.lineTo(-66 + i * 44, -40); ctx.arc(-88 + i * 44, -40, 22, 0, Math.PI); ctx.fill(); }
    ctx.restore();
  }
  poly([[-120, -80], [120, -80]], a, false, 1);
  poly([[-95, -20], [-95, 100], [95, 100], [95, -20]], prog(p, .4, .8), false, 2);
  poly([[-60, 100], [-60, 30], [-10, 30], [-10, 100]], prog(p, .7, .9), false, 3);
  wrect(15, 25, 55, 40, 4, prog(p, .85, 1));
  ctx.restore();
}
function iconCar(x, y, s = 1, p = 1, c = RED) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 9; stroke(c, 9);
  poly([[-130, 30], [-130, 0], [-70, -10], [-30, -55], [50, -55], [90, -10], [130, 0], [130, 30], [-130, 30]], prog(p, 0, .7), false, 1, p >= .7 ? 'rgba(255,77,94,.18)' : null);
  poly([[-20, -45], [-5, -15], [75, -15], [48, -45]], prog(p, .5, .8), true, 2);
  stroke(WHITE, 9);
  if (p > .7) { ctx.fillStyle = '#000'; for (const wx of [-75, 75]) { ctx.beginPath(); ctx.arc(wx, 32, 26 * prog(p, .7, 1), 0, TAU); ctx.fill(); ctx.stroke(); } }
  ctx.restore();
}
function iconPie(x, y, s = 1, p = 1) {
  const parts = [[.35, BLUE], [.3, GRN], [.2, YEL], [.15, RED]];
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  let a0 = -Math.PI / 2;
  parts.forEach(([f, col], i) => {
    const k = prog(p, i * .2, i * .2 + .35); if (k <= 0) { a0 += f * TAU; return; }
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 100 * eBack(k), a0, a0 + f * TAU * eOut(k)); ctx.closePath(); ctx.fill();
    stroke('#000', 8); ctx.stroke(); a0 += f * TAU;
  });
  ctx.restore();
}
function iconCheck(x, y, s, c = GRN) { stroke(c, 9 * s); poly([[x - 18 * s, y], [x - 4 * s, y + 15 * s], [x + 20 * s, y - 16 * s]], 1, false, 9); }
function iconX(x, y, s, c = RED) { stroke(c, 9 * s); wl(x - 15 * s, y - 15 * s, x + 15 * s, y + 15 * s, 3); wl(x + 15 * s, y - 15 * s, x - 15 * s, y + 15 * s, 4); }
function key(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); stroke(YEL, 8);
  ctx.beginPath(); ctx.arc(0, 0, 18, 0, TAU); ctx.stroke(); wl(18, 0, 70, 0, 1); wl(55, 0, 55, 15, 2); wl(68, 0, 68, 12, 3);
  ctx.restore();
}
function arrowUp(x, y, h, c = GRN, p = 1) { stroke(c, 10); poly([[x, y], [x, y - h]], p, false, 1); if (p > .8) poly([[x - 28, y - h + 30], [x, y - h], [x + 28, y - h + 30]], 1, false, 2); }

// ---------- celular ----------
function phoneBody(x, y, w, h) {
  ctx.fillStyle = '#0c0c0c'; rrect(x, y, w, h, 70); ctx.fill();
  stroke(WHITE, 10); rrect(x, y, w, h, 70); ctx.stroke();
  ctx.fillStyle = '#000'; rrect(x + w / 2 - 80, y + 24, 160, 40, 20); ctx.fill();
  stroke('#333', 3); rrect(x + w / 2 - 80, y + 24, 160, 40, 20); ctx.stroke();
}

