// =====================================================================
//  "1 milhão na conta PIX: o que você faria?"
//  Animação 2D vertical (1080x1920) no estilo fundo preto + bonequinhos
//  renderFrame(t) é determinístico: o mesmo t sempre gera o mesmo quadro.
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

// =====================================================================
//  CENAS
// =====================================================================
const SC = [];
function scene(dur, draw, sfx = []) { SC.push({ dur, draw, sfx }); }

// ---- 1. Gancho ----
scene(3.6, t => {
  const hit = 1.25;
  if (t > hit) speedLines(t, 540, 1250, '#262626');
  const sh = t > hit && t < hit + .4 ? (1 - prog(t, hit, hit + .4)) * 18 : 0;
  ctx.save(); ctx.translate(jit(91, sh), jit(92, sh));
  const shocked = t > hit;
  const j = shocked ? Math.max(0, Math.sin(prog(t, hit, hit + .45) * Math.PI)) * 70 : 0;
  // brilho do celular
  const m = man(540, 1640, 2.6, {
    face: shocked ? 'shock' : 'smile',
    aL: shocked ? [-150, -170] : [-20, -10], aR: shocked ? [60, 175] : [40, 175], jump: j,
    lL: shocked ? [-25, -5] : [-14, -4], lR: shocked ? [25, 5] : [14, 4], look: shocked ? 0 : .5
  }, 1);
  // celular na mão
  ctx.save(); ctx.translate(m.hR[0] + 10, m.hR[1] - 40); ctx.rotate(-.15);
  ctx.fillStyle = '#000'; rrect(-40, -70, 80, 140, 14); ctx.fill(); stroke(WHITE, 7); rrect(-40, -70, 80, 140, 14); ctx.stroke();
  ctx.fillStyle = `rgba(61,220,132,${.4 + .3 * Math.sin(t * 12)})`; rrect(-30, -58, 60, 116, 8); ctx.fill();
  ctx.restore();
  if (shocked) {
    const p = pop(t, hit, .3);
    ctx.save(); ctx.translate(m.head[0] + 170, m.head[1] - 150); ctx.scale(p, p); ctx.rotate(.15);
    txt('!!', 0, 0, 200, YEL, 'center', 900, 30); ctx.restore();
    burst(m.head[0], m.head[1], 140, 420, 14, YEL, prog(t, hit, hit + .6), 3);
  }
  ctx.restore();
  caption('E se você abrisse o app e visse *R$_1_MILHÃO* no *PIX?*', 540, 430, 104, t - .15, { rate: .085 });
}, [[0, 'whoosh'], [1.25, 'boom']]);

// ---- 2. Print do celular ----
const SALDO = 1500000, DISP = 1440547;
scene(8.0, t => {
  const enter = eOut(prog(t, 0, .55));
  const shot = 5.1;                                    // momento do "print"
  const sp = prog(t, shot, shot + .45);
  const sc = lerp(1, .9, eOut(sp)), rot = lerp(0, -.035, eOut(sp));
  if (t > 3) moneyRain(t - 3, 16, 5, .55);
  caption('Imagina abrir o app e dar de cara com *isso:*', 540, 175, 66, t - .1, { rate: .06 });

  const pw = 640, ph = 1260, px = (W - pw) / 2, py = 300 + (1 - enter) * 1500;
  ctx.save(); ctx.translate(W / 2, py + ph / 2); ctx.scale(sc, sc); ctx.rotate(rot); ctx.translate(-W / 2, -(py + ph / 2));
  if (sp > 0) { ctx.fillStyle = WHITE; rrect(px - 22, py - 22, pw + 44, ph + 44, 86); ctx.fill(); }
  phoneBody(px, py, pw, ph);
  const L = px + 50, R = px + pw - 50;
  // barra de status
  txt('9:41', L + 20, py + 46, 28, WHITE, 'left', 700);
  ctx.fillStyle = WHITE; rrect(R - 60, py + 34, 50, 24, 6); ctx.fill();
  // cabeçalho do app (banco fictício)
  ctx.fillStyle = '#1b1b1b'; rrect(px + 24, py + 90, pw - 48, 150, 30); ctx.fill();
  ctx.fillStyle = GRN; ctx.beginPath(); ctx.arc(L + 40, py + 165, 36, 0, TAU); ctx.fill();
  txt('V', L + 40, py + 167, 38, '#000', 'center', 900);
  txt('Olá, Você!', L + 95, py + 148, 36, WHITE, 'left', 800);
  txt('Banco Fictício', L + 95, py + 188, 26, GRAY, 'left', 600);
  // saldo
  txt('Área PIX', L, py + 300, 34, GRN, 'left', 800);
  txt('Saldo em conta', L, py + 360, 30, GRAY, 'left', 600);
  const cnt = eIO(prog(t, .8, 3.1));
  const v = Math.round(SALDO * cnt);
  const done = t >= 3.1;
  ctx.save(); ctx.translate(L, py + 435);
  const bump = done ? 1 + .12 * Math.sin(prog(t, 3.1, 3.45) * Math.PI) : 1; ctx.scale(bump, bump);
  txt(brl(v), 0, 0, 66, done ? GRN : WHITE, 'left', 900); ctx.restore();
  stroke('#2a2a2a', 3); wl(L, py + 500, R, py + 500, 3);
  // disponível
  const dp = pop(t, 3.7, .4);
  if (dp > 0) {
    ctx.save(); ctx.globalAlpha = clamp(dp);
    txt('Disponível para Pix', L, py + 550, 30, GRAY, 'left', 600);
    ctx.save(); ctx.translate(L, py + 610); ctx.scale(dp, dp); txt(brl(DISP), 0, 0, 56, YEL, 'left', 900); ctx.restore();
    txt('Valor reservado: ' + brl(SALDO - DISP), L, py + 668, 26, GRAY, 'left', 500);
    ctx.restore();
  }
  // círculo desenhado à mão em volta do disponível
  const cp = prog(t, 4.3, 4.9);
  if (cp > 0) {
    stroke(RED, 9); const pts = [];
    for (let i = 0; i <= 60; i++) { const a = -2.6 + i / 60 * TAU * 1.08; pts.push([L + 230 + Math.cos(a) * 300, py + 600 + Math.sin(a) * 95]); }
    poly(pts, cp, false, 17);
  }
  // botões
  const btn = ['Pix', 'Pagar', 'Transferir', 'Investir'];
  btn.forEach((b, i) => {
    const bx = L + 40 + i * ((R - L - 80) / 3), by = py + 790;
    ctx.fillStyle = '#1e1e1e'; ctx.beginPath(); ctx.arc(bx, by, 50, 0, TAU); ctx.fill();
    stroke(i === 0 ? GRN : '#555', 5); ctx.beginPath(); ctx.arc(bx, by, 50, 0, TAU); ctx.stroke();
    if (i === 0) { ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.PI / 4); stroke(GRN, 7); ctx.strokeRect(-17, -17, 34, 34); ctx.restore(); }
    else if (i === 1) { stroke(WHITE, 5); ctx.strokeRect(bx - 20, by - 14, 40, 28); wl(bx - 20, by - 4, bx + 20, by - 4, 2); }
    else if (i === 2) { stroke(WHITE, 6); poly([[bx - 20, by], [bx + 20, by]], 1, false, 1); poly([[bx + 6, by - 13], [bx + 20, by], [bx + 6, by + 13]], 1, false, 2); }
    else { stroke(WHITE, 6); poly([[bx - 20, by + 14], [bx - 5, by - 2], [bx + 4, by + 7], [bx + 20, by - 14]], 1, false, 3); }
    txt(b, bx, by + 80, 24, WHITE, 'center', 600);
  });
  // extrato
  txt('Últimas movimentações', L, py + 960, 28, GRAY, 'left', 700);
  ctx.fillStyle = '#1b1b1b'; rrect(px + 24, py + 1000, pw - 48, 110, 24); ctx.fill();
  ctx.fillStyle = 'rgba(61,220,132,.18)'; ctx.beginPath(); ctx.arc(L + 30, py + 1055, 30, 0, TAU); ctx.fill();
  stroke(GRN, 6); poly([[L + 30, py + 1070], [L + 30, py + 1040]], 1); poly([[L + 18, py + 1052], [L + 30, py + 1038], [L + 42, py + 1052]], 1, false, 4);
  txt('Pix recebido', L + 80, py + 1038, 28, WHITE, 'left', 700);
  txt('hoje, 08:03', L + 80, py + 1074, 22, GRAY, 'left', 500);
  txt('+ ' + brl(SALDO, 0), R - 10, py + 1055, 28, GRN, 'right', 800);
  txt('* imagem ilustrativa · valores fictícios', px + pw / 2, py + ph - 70, 22, '#666', 'center', 500);
  // flash do print
  if (sp > 0 && sp < 1) { ctx.save(); ctx.fillStyle = `rgba(255,255,255,${.95 * (1 - sp)})`; rrect(px, py, pw, ph, 70); ctx.fill(); ctx.restore(); }
  ctx.restore();
  // selo PRINT
  const sp2 = pop(t, shot + .25, .35);
  if (sp2 > 0) {
    ctx.save(); ctx.translate(855, 400); ctx.rotate(.18); ctx.scale(sp2, sp2);
    ctx.fillStyle = RED; rrect(-140, -55, 280, 110, 22); ctx.fill(); txt('PRINT!', 0, 3, 64, WHITE, 'center', 900); ctx.restore();
  }
  // bonequinho de olhos de cifrão
  const mp = eOut(prog(t, 3.2, 3.8));
  if (mp > 0) man(lerp(1260, 930, mp), 1915, 1.5, { face: 'money', aL: [-150, -175], aR: [150, 175], jump: Math.abs(Math.sin(t * 9)) * 20 }, 7);
}, [[0, 'whoosh'], ...Array.from({ length: 22 }, (_, i) => [.8 + i * .1, 'tick']), [3.1, 'ching'], [3.7, 'pop'], [4.3, 'scribble'], [5.1, 'shutter'], [5.35, 'pop']]);

// ---- 3. Pergunta ----
scene(3.8, t => {
  caption('O que fazer com *tanto_dinheiro?*', 540, 300, 100, t - .1, { rate: .1 });
  const m = man(540, 1800, 2.5, { face: 'think', aR: [35, 205], aL: [-30, -5], look: .4, lean: Math.sin(t * 3) * 3 }, 2);
  // balões de pensamento
  const hx = m.head[0], hy = m.head[1];
  [[60, -150, 18, .2], [110, -215, 28, .35], [0, -390, 170, .5]].forEach(([dx, dy, r, a], i) => {
    const p = pop(t, a, .3); if (p <= 0) return;
    ctx.fillStyle = '#000'; stroke(WHITE, 8);
    if (i < 2) { ctx.beginPath(); ctx.arc(hx + dx, hy + dy, r * p, 0, TAU); ctx.fill(); ctx.stroke(); }
    else {
      const cx = hx + dx, cy = hy + dy;
      ctx.beginPath();
      for (let k = 0; k < 9; k++) { const an = k / 9 * TAU; ctx.arc(cx + Math.cos(an) * 230 * p, cy + Math.sin(an) * 130 * p, 75 * p, 0, TAU); }
      ctx.fill();
      for (let k = 0; k < 9; k++) { const an = k / 9 * TAU; ctx.beginPath(); ctx.arc(cx + Math.cos(an) * 230 * p, cy + Math.sin(an) * 130 * p, 75 * p, an - 1.6, an + 1.6); ctx.stroke(); }
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(cx, cy, 250 * p, 150 * p, 0, 0, TAU); ctx.fill();
      const ic = [[iconHouse, -170, -40], [iconChart, -55, -40], [iconStore, 60, -40], [iconCar, 175, -30]];
      ic.forEach(([f, ix, iy], k) => { const q = prog(t, .9 + k * .35, 1.5 + k * .35); if (q > 0) f(cx + ix, cy + iy + Math.sin(t * 4 + k) * 8, .45 * eBack(Math.min(1, q * 1.6)), q); });
      const qp = pop(t, 2.5, .3); if (qp > 0) { ctx.save(); ctx.translate(cx, cy + 75); ctx.scale(qp, qp); txt('???', 0, 0, 64, YEL, 'center', 900); ctx.restore(); }
    }
  });
}, [[0, 'whoosh'], [.5, 'pop'], [.9, 'pop'], [1.25, 'pop'], [1.6, 'pop'], [1.95, 'pop'], [2.5, 'ding']]);

// ---- 4. Visão geral: 4 caminhos ----
const OPTS = [
  { n: 1, title: 'Imóveis', icon: iconHouse, col: BLUE },
  { n: 2, title: 'Diversificar investimentos', icon: iconChart, col: GRN },
  { n: 3, title: 'Abrir um negócio', icon: iconStore, col: ORANGE },
  { n: 4, title: 'Gastar tudo agora', icon: iconCar, col: RED },
];
scene(4.6, t => {
  caption('*4* caminhos possíveis:', 540, 260, 104, t - .05, { rate: .1 });
  OPTS.forEach((o, i) => {
    const cx = i % 2 ? 790 : 290, cy = i < 2 ? 760 : 1290, a = .45 + i * .45;
    const p = pop(t, a, .4); if (p <= 0) return;
    ctx.save(); ctx.translate(cx, cy + Math.sin(t * 3 + i) * 6); ctx.scale(p, p); ctx.rotate((i % 2 ? 1 : -1) * .02);
    ctx.fillStyle = '#111'; rrect(-225, -230, 450, 460, 40); ctx.fill();
    stroke(o.col, 8); wrect(-225, -230, 450, 460, i * 9);
    ctx.fillStyle = o.col; ctx.beginPath(); ctx.arc(-195, -200, 46, 0, TAU); ctx.fill();
    txt(String(o.n), -195, -197, 54, '#000', 'center', 900);
    o.icon(0, -40, .95, prog(t, a, a + .8));
    const words = o.title.split(' ');
    if (o.title.length > 16) { txt(words[0], 0, 135, 44, WHITE); txt(words.slice(1).join(' '), 0, 185, 44, WHITE); }
    else txt(o.title, 0, 150, 48, WHITE);
    ctx.restore();
  });
}, [[0, 'whoosh'], [.45, 'pop'], [.9, 'pop'], [1.35, 'pop'], [1.8, 'pop']]);

// ---- 5-8. Opções com prós e contras ----
function optionScene(o, illus, pros, cons, growth, risk, extraSfx = []) {
  const D = 6.6;
  scene(D, t => {
    // cabeçalho
    const bp = pop(t, 0, .35);
    ctx.save(); ctx.translate(540, 150); ctx.scale(bp, bp);
    ctx.fillStyle = o.col; rrect(-150, -40, 300, 80, 40); ctx.fill(); txt('OPÇÃO ' + o.n, 0, 3, 44, '#000', 'center', 900); ctx.restore();
    caption(o.title.toUpperCase(), 540, 280, o.title.length > 18 ? 74 : 96, t - .15, { rate: .08, color: WHITE });
    // ilustração
    ctx.save(); illus(t); ctx.restore();
    // prós e contras
    const colX = [70, 560], top = 1090;
    [['PRÓS', GRN, pros, 1.5, iconCheck], ['CONTRAS', RED, cons, 2.9, iconX]].forEach(([lab, c, items, a, ic], k) => {
      const x = colX[k], hp = pop(t, a, .3); if (hp <= 0) return;
      ctx.save(); ctx.globalAlpha = clamp(hp);
      ctx.fillStyle = k ? 'rgba(255,77,94,.09)' : 'rgba(61,220,132,.09)'; rrect(x, top, 450, 400, 30); ctx.fill();
      stroke(c, 6); wrect(x, top, 450, 400, 40 + k * 7);
      ctx.save(); ctx.translate(x + 40, top + 55); ctx.scale(hp, hp); txt(lab, 0, 0, 50, c, 'left', 900); ctx.restore();
      items.forEach((it, j) => {
        const ip = prog(t, a + .45 + j * .55, a + .75 + j * .55); if (ip <= 0) return;
        ctx.save(); ctx.globalAlpha = ip; ctx.translate((1 - eOut(ip)) * (k ? 60 : -60), 0);
        const y = top + 175 + j * 140;
        ic(x + 50, y, 1.2, c);
        font(34, 800); const lines = wrap(it, 340);
        lines.forEach((ln, li) => txt(ln, x + 90, y + (li - (lines.length - 1) / 2) * 40, 34, WHITE, 'left', 800));
        ctx.restore();
      });
      ctx.restore();
    });
    // medidores
    [['Crescimento no longo prazo', growth, GRN, 4.5], ['Risco', risk, RED, 4.9]].forEach(([lab, v, c, a], k) => {
      const mp = prog(t, a, a + .3); if (mp <= 0) return;
      const y = 1580 + k * 100;
      ctx.save(); ctx.globalAlpha = mp;
      txt(lab, 70, y, 36, WHITE, 'left', 800);
      for (let i = 0; i < 5; i++) {
        const bx = 640 + i * 76, fp = prog(t, a + .2 + i * .1, a + .32 + i * .1);
        stroke('#444', 5); ctx.strokeRect(bx, y - 24, 64, 48);
        if (i < v && fp > 0) { ctx.fillStyle = c; ctx.fillRect(bx + 5, y - 19 + 38 * (1 - eBack(fp)) / 2, 54, 38 * eBack(fp)); }
      }
      ctx.restore();
    });
  }, [[0, 'whoosh'], [1.5, 'pop'], [1.95, 'tick'], [2.5, 'tick'], [2.9, 'pop'], [3.35, 'tick'], [3.9, 'tick'],
      ...Array.from({ length: growth }, (_, i) => [4.7 + i * .1, 'blip']), ...Array.from({ length: risk }, (_, i) => [5.1 + i * .1, 'blip2']), ...extraSfx]);
}
function wrap(s, maxW) {
  const out = [[]]; let cw = 0; const sp = ctx.measureText(' ').width;
  for (const w of s.split(' ')) { const ww = ctx.measureText(w).width; if (cw + ww > maxW && out[out.length - 1].length) { out.push([]); cw = 0; } out[out.length - 1].push(w); cw += ww + sp; }
  return out.map(l => l.join(' '));
}

// 1 · Imóveis
optionScene(OPTS[0], t => {
  iconHouse(690, 770, 1.75, prog(t, .2, 1.2));
  const m = man(300, 1010, 1.7, { face: 'smile', aR: [120, 100], aL: [-25, -10], look: .6 }, 3);
  key(m.hR[0], m.hR[1], 1, -.4 + Math.sin(t * 5) * .2);
  for (let i = 0; i < 6; i++) {
    const p = prog(t, 1.3 + i * .55, 2.1 + i * .55); if (p <= 0 || p >= 1) continue;
    coin(lerp(690, 340, p), lerp(880, 780, p) - Math.sin(p * Math.PI) * 220, 28, 1, p * 8);
  }
  if (t > 1.4) { const p = pop(t, 1.4, .3); ctx.save(); ctx.translate(690, 480); ctx.scale(p, p); txt('+ aluguel todo mês', 0, 0, 40, YEL, 'center', 900, 8); ctx.restore(); }
  arrowUp(960, 900, 260 * eOut(prog(t, 2, 2.8)), GRN, prog(t, 2, 2.8));
}, ['Renda passiva com aluguel', 'Patrimônio sólido que valoriza'], ['Dinheiro "preso": pouca liquidez', 'IPTU, manutenção e vacância'], 3, 2,
  [[1.3, 'coin'], [1.85, 'coin'], [2.4, 'coin'], [2.95, 'coin']]);

// 2 · Diversificar
optionScene(OPTS[1], t => {
  iconPie(300, 720, 1.85, prog(t, .2, 1.4));
  const labels = [['Renda fixa', BLUE, 120, 520], ['Ações', GRN, 520, 690], ['FIIs', YEL, 470, 900], ['Exterior', RED, 140, 935]];
  labels.forEach(([l, c, x, y], i) => { const p = pop(t, .5 + i * .25, .3); if (p > 0) { ctx.save(); ctx.translate(x, y); ctx.scale(p, p); txt(l, 0, 0, 34, c, 'center', 900, 8); ctx.restore(); } });
  // gráfico subindo
  const gx = 650, gy = 1000, pts = [];
  for (let i = 0; i <= 20; i++) { const k = i / 20; pts.push([gx + k * 360, gy - 40 - Math.pow(1.11, k * 20) * 38 + Math.sin(i * 1.7) * 18]); }
  stroke('#333', 5); poly([[gx, 470], [gx, gy], [gx + 380, gy]], 1, false, 2);
  stroke(GRN, 10); poly(pts, prog(t, .6, 2.6), false, 4);
  const lp = prog(t, .6, 2.6), li = Math.min(20, Math.floor(lp * 20));
  const m = man(pts[li][0], pts[li][1] + 4, .8, { face: 'grin', aL: [-140, -160], aR: [140, 160], lL: [-30, -10], lR: [30, 10] }, 6);
  if (t > 2.6) { const p = pop(t, 2.6, .3); ctx.save(); ctx.translate(780, 560); ctx.scale(p, p); txt('juros compostos', 0, 0, 38, YEL, 'center', 900, 8); ctx.restore(); }
}, ['Juros compostos trabalhando por você', 'Risco distribuído'], ['Oscilações no curto prazo', 'Exige estudo e paciência'], 4, 2);

// 3 · Negócio
optionScene(OPTS[2], t => {
  ctx.save(); ctx.translate(560, 760); ctx.scale(2, 2);
  iconStore(0, 0, 1, prog(t, .2, 1.2));
  ctx.restore();
  if (t > .8) { ctx.save(); ctx.globalAlpha = prog(t, .8, 1.1); ctx.fillStyle = '#000'; rrect(400, 490, 320, 64, 14); ctx.fill(); stroke(YEL, 5); rrect(400, 490, 320, 64, 14); ctx.stroke(); txt('SEU NEGÓCIO', 560, 524, 36, YEL, 'center', 900); ctx.restore(); }
  man(500, 960, .95, { face: 'grin', aR: [150, 170], aL: [-25, -10] }, 5);
  for (let i = 0; i < 3; i++) {
    const st = 1 + i * 1.3, p = prog(t, st, st + 1.4); if (p <= 0) continue;
    const x = lerp(1150, 640, eOut(p)), walk = Math.sin(t * 14 + i) * 22;
    man(x, 1010, .9, { face: 'smile', look: -.8, lL: [-walk, -walk / 2], lR: [walk, walk / 2], aL: [walk, 0], aR: [-walk, 0], color: i % 2 ? '#bbbbbb' : WHITE }, 30 + i);
    if (p >= 1) { const cp = prog(t, st + 1.4, st + 2.2); if (cp < 1) txt('+$', 560, 760 - cp * 220, 64, GRN, 'center', 900, 10); }
  }
  if (t > 4) { const p = pop(t, 4, .3); ctx.save(); ctx.translate(200, 520); ctx.rotate(-.12); ctx.scale(p, p); txt('você é o chefe!', 0, 0, 40, YEL, 'center', 900, 8); ctx.restore(); }
}, ['Maior potencial de multiplicar', 'Você constrói algo seu'], ['Risco alto: muitos quebram', 'Exige muito tempo e trabalho'], 5, 5,
  [[2.4, 'cash'], [3.7, 'cash'], [5, 'cash']]);

// 4 · Gastar tudo
optionScene(OPTS[3], t => {
  const broke = t > 4.3;
  const cp = eOut(prog(t, .1, 1.1));
  ctx.save(); if (broke) ctx.globalAlpha = lerp(1, .35, prog(t, 4.3, 5));
  iconCar(lerp(-300, 720, cp), 930, 1.6, 1);
  ctx.restore();
  if (!broke && t > 1.1) confetti(prog(t, 1.1, 3) * 1.6, 60, 3, 540, 650);
  const m = man(300, 1010, 1.6, broke ? { face: 'sad', aL: [-10, -5], aR: [10, 5], lean: 8 }
    : { face: 'cool', aL: [-150, -170], aR: [150, 170], jump: Math.abs(Math.sin(t * 8)) * 30 }, 8);
  // dinheiro voando embora
  for (let i = 0; i < 14; i++) {
    const st = 1.3 + i * .22, p = prog(t, st, st + 1.3); if (p <= 0 || p >= 1) continue;
    bill(m.hip[0] + 40 + p * (300 + hash(i) * 500), m.hip[1] - p * (500 + hash(i * 2) * 300), p * 6 * (hash(i * 3) - .5), .7, 1 - p * .5);
  }
  // saldo despencando
  const v = Math.round(DISP * (1 - eIO(prog(t, 1.3, 4.3))));
  ctx.save(); ctx.translate(790, 520);
  const z = v === 0 ? 1 + .15 * Math.sin(prog(t, 4.3, 4.6) * Math.PI) : 1; ctx.scale(z, z);
  ctx.fillStyle = '#111'; rrect(-240, -50, 480, 100, 24); ctx.fill(); stroke(v === 0 ? RED : WHITE, 5); rrect(-240, -50, 480, 100, 24); ctx.stroke();
  txt(brl(v, 0), 0, 3, 54, v === 0 ? RED : WHITE, 'center', 900); ctx.restore();
  if (broke) { const p = pop(t, 4.4, .3); ctx.save(); ctx.translate(300, 700); ctx.scale(p, p); txt('E agora?', 0, 0, 52, RED, 'center', 900, 10); ctx.restore(); }
}, ['Prazer e status imediatos', 'Realiza sonhos na hora'], ['O dinheiro acaba (e rápido)', 'Zero crescimento no futuro'], 0, 5,
  [[.1, 'vroom'], [1.1, 'party'], [4.3, 'sad']]);

// ---- 9. Longo prazo vs consumo ----
scene(6.5, t => {
  caption('*Longo_prazo* vs. ^consumo_imediato^', 540, 210, 80, t - .05, { rate: .12 });
  const ox = 150, oy = 1180, gw = 800, gh = 720, max = 4.2;
  stroke('#555', 6); poly([[ox, oy - gh], [ox, oy], [ox + gw, oy]], prog(t, .2, .8), false, 1);
  ['Hoje', '5 anos', '10 anos'].forEach((l, i) => txt(l, ox + i * gw / 2, oy + 50, 32, GRAY, 'center', 700));
  const X = yr => ox + yr / 10 * gw, Y = v => oy - v / max * gh;
  const inv = [], con = [];
  for (let i = 0; i <= 40; i++) { const yr = i / 4; inv.push([X(yr), Y(1.44 * Math.pow(1.1, yr))]); con.push([X(yr), Y(Math.max(0, 1.44 * (1 - yr / 2.5)) )]); }
  const p = prog(t, .8, 3.6);
  stroke(GRN, 12); poly(inv, p, false, 3);
  stroke(RED, 12); poly(con, p, false, 5);
  const ep = pop(t, 3.6, .4);
  if (ep > 0) {
    ctx.save(); ctx.translate(X(10) - 60, Y(3.73) - 70); ctx.scale(ep, ep); txt('≈ R$ 3,7 mi', 0, 0, 56, GRN, 'center', 900, 10); ctx.restore();
    ctx.save(); ctx.translate(X(5.6), Y(0) - 60); ctx.scale(ep, ep); txt('R$ 0', 0, 0, 56, RED, 'center', 900, 10); ctx.restore();
  }
  const mp = prog(t, 4, 4.4);
  if (mp > 0) {
    ctx.save(); ctx.globalAlpha = mp;
    for (let i = 0; i < 6; i++) coin(260, 1600 - i * 22, 46, 1, 0);
    man(260, 1475, 1.35, { face: 'cool', aL: [-130, -60], aR: [130, 60], lL: [-60, 10], lR: [60, -10] }, 2);
    man(800, 1620, 1.35, { face: 'sad', aL: [-60, -20], aR: [60, 20] }, 4);
    stroke(GRAY, 5); poly([[740, 1500], [720, 1560], [760, 1560]], 1, true, 1); poly([[860, 1500], [880, 1560], [840, 1560]], 1, true, 2);
    ctx.restore();
  }
  caption('Dinheiro investido ~trabalha_por_você.~ Dinheiro gasto... ^acaba.^', 540, 1760, 50, t - 4.5, { rate: .09, maxW: 980 });
  txt('* simulação ilustrativa (~10% a.a.). Não é recomendação de investimento.', 540, 1880, 24, '#666', 'center', 500);
}, [[0, 'whoosh'], [.8, 'rise'], [3.6, 'ching'], [3.75, 'sad2'], [4, 'pop']]);

// ---- 10. Pergunta final ----
scene(6.2, t => {
  const pulse = 1 + .04 * Math.sin(t * 7);
  const p = pop(t, .1, .4);
  ctx.save(); ctx.translate(540, 300); ctx.scale(p * pulse, p * pulse); ctx.rotate(-.03); txt('E VOCÊ?', 0, 0, 170, YEL, 'center', 900, 24); ctx.restore();
  caption('Qual seria sua *primeira_ação* com esse dinheiro?', 540, 560, 84, t - .6, { rate: .1 });
  const m = man(540, 1500, 2.2, { face: 'smile', aR: [140, 150 + Math.sin(t * 6) * 6], aL: [-20, -5], look: .3 }, 4);
  // opções 1-4 rápidas
  OPTS.forEach((o, i) => {
    const a = 2 + i * .25, q = pop(t, a, .3); if (q <= 0) return;
    const x = 165 + i * 250, y = 1640;
    ctx.save(); ctx.translate(x, y + Math.sin(t * 5 + i) * 6); ctx.scale(q, q);
    ctx.fillStyle = '#111'; rrect(-110, -70, 220, 140, 26); ctx.fill(); stroke(o.col, 6); rrect(-110, -70, 220, 140, 26); ctx.stroke();
    txt(String(o.n), -62, 0, 66, o.col, 'center', 900);
    o.icon(38, 0, .34, 1, o.col === RED ? RED : WHITE);
    ctx.restore();
  });
  const cp = pop(t, 3.3, .35);
  if (cp > 0) {
    const b = Math.abs(Math.sin(t * 6)) * 18;
    ctx.save(); ctx.translate(540, 1795); ctx.scale(cp, cp);
    ctx.fillStyle = RED; rrect(-330, -52, 660, 104, 52); ctx.fill();
    txt('COMENTA AÍ: 1, 2, 3 OU 4', -20, 3, 42, WHITE, 'center', 900);
    stroke(WHITE, 8); poly([[285, -20 + b * .4], [285, 22 + b * .4]], 1); poly([[268, 6 + b * .4], [285, 24 + b * .4], [302, 6 + b * .4]], 1, false, 3);
    ctx.restore();
  }
}, [[0, 'whoosh'], [.1, 'boom'], [2, 'pop'], [2.25, 'pop'], [2.5, 'pop'], [2.75, 'pop'], [3.3, 'ding']]);

// =====================================================================
//  Linha do tempo
// =====================================================================
// Locução (voz/duracoes.js): cada cena dura no mínimo o tempo da fala.
// Cenas de opção (5-8) esticam a animação inteira para acompanhar a narração.
const VOZ = window.VOZ || [];
const VOZ_IN = .25, VOZ_OUT = .55;
SC.forEach((s, i) => {
  s.k = 1;
  if (VOZ[i]) {
    const need = (i === 0 ? .05 : VOZ_IN) + VOZ[i] + VOZ_OUT;
    if (need > s.dur) { if (i >= 4 && i <= 7) s.k = need / s.dur; s.dur = need; }
  }
});
let acc = 0;
for (const s of SC) { s.start = acc; acc += s.dur; }
const TOTAL = acc;
const SFX = SC.flatMap((s, i) => [
  ...s.sfx.map(([t, type]) => ({ t: +(s.start + t * s.k).toFixed(3), type })),
  ...(VOZ[i] ? [{ t: +(s.start + (i === 0 ? .05 : VOZ_IN)).toFixed(3), type: 'voz', file: `voz/cena${String(i + 1).padStart(2, '0')}.wav` }] : [])]);
window.TOTAL = TOTAL; window.SFX = SFX;

function renderFrame(T) {
  BOIL = Math.floor(T * 8);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let i = SC.findIndex(s => T < s.start + s.dur); if (i < 0) i = SC.length - 1;
  const s = SC[i], t = T - s.start;
  // transição: zoom rápido no começo de cada cena
  const z = i === 0 ? 1 : lerp(1.12, 1, eOut(prog(t, 0, .22)));
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  s.draw(t / s.k);
  ctx.restore();
  if (i > 0 && t < .12) { ctx.fillStyle = `rgba(255,255,255,${.22 * (1 - t / .12)})`; ctx.fillRect(0, 0, W, H); }
  // vinheta + barra de progresso
  const g = ctx.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#222'; ctx.fillRect(0, 0, W, 10); ctx.fillStyle = YEL; ctx.fillRect(0, 0, W * T / TOTAL, 10);
}
window.renderFrame = renderFrame;

// pré-visualização no navegador (clique para tocar / reiniciar)
if (!location.search.includes('render')) {
  const au = document.getElementById('trilha'); let t0 = null;
  const loop = now => { const T = t0 === null ? 0 : (now - t0) / 1000; renderFrame(Math.min(T, TOTAL - .001)); if (T < TOTAL) requestAnimationFrame(loop); else t0 = null; };
  document.fonts.load(`900 50px ${FONT}`).then(() => {
    renderFrame(1.6);
    cv.addEventListener('click', () => { t0 = performance.now(); if (au) { au.currentTime = 0; au.play().catch(() => {}); } requestAnimationFrame(loop); });
  });
}
