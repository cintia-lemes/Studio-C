// =====================================================================
//  "Você sabia que seu impulso de compra pode custar caro pro seu futuro?"
//  Cenas do vídeo (o motor de desenho está em motor.js)
// =====================================================================
const PURPLE = '#b388ff';
function wrap(s, maxW) {
  const out = [[]]; let cw = 0; const sp = ctx.measureText(' ').width;
  for (const w of s.split(' ')) { const ww = ctx.measureText(w).width; if (cw + ww > maxW && out[out.length - 1].length) { out.push([]); cw = 0; } out[out.length - 1].push(w); cw += ww + sp; }
  return out.map(l => l.join(' '));
}
const brl0 = v => 'R$ ' + Math.round(v).toLocaleString('pt-BR');

// ---------- ícones de produtos ----------
function icSneaker(x, y, s = 1, c = WHITE) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); stroke(c, 8);
  poly([[-90, 30], [-90, -10], [-55, -20], [-35, -45], [-5, -45], [15, -15], [70, 0], [95, 15], [95, 30]], 1, true, 1, 'rgba(255,255,255,.06)');
  wl(-90, 30, 95, 30, 2); stroke(c, 5); for (let i = 0; i < 3; i++) wl(-30 + i * 14, -38 + i * 6, -14 + i * 14, -30 + i * 6, 3 + i);
  ctx.restore();
}
function icHeadphone(x, y, s = 1, c = WHITE) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); stroke(c, 9);
  ctx.beginPath(); ctx.arc(0, 10, 70, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.fillStyle = c; rrect(-82, 0, 32, 60, 12); ctx.fill(); rrect(50, 0, 32, 60, 12); ctx.fill();
  ctx.restore();
}
function icShirt(x, y, s = 1, c = WHITE) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); stroke(c, 8);
  poly([[-30, -60], [-80, -35], [-62, 0], [-45, -10], [-45, 65], [45, 65], [45, -10], [62, 0], [80, -35], [30, -60], [15, -45], [-15, -45]], 1, true, 1, 'rgba(255,77,94,.25)');
  ctx.restore();
}
function icWatch(x, y, s = 1, c = WHITE) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); stroke(c, 8);
  wrect(-22, -80, 44, 40, 1); wrect(-22, 40, 44, 40, 2);
  ctx.fillStyle = '#000'; rrect(-45, -45, 90, 90, 22); ctx.fill(); ctx.stroke();
  stroke(BLUE, 6); wl(0, 0, 0, -22, 3); wl(0, 0, 16, 8, 4);
  ctx.restore();
}
function icBag(x, y, s = 1, c = YEL) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); stroke(c, 8);
  ctx.beginPath(); ctx.arc(0, -40, 28, Math.PI, 0); ctx.stroke();
  poly([[-55, -40], [55, -40], [65, 60], [-65, 60]], 1, true, 2, 'rgba(255,210,63,.15)');
  ctx.restore();
}
function icCart(x, y, s = 1, c = WHITE) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); stroke(c, 9);
  poly([[-100, -60], [-70, -60], [-40, 40], [60, 40], [85, -30], [-58, -30]], 1, false, 1);
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-30, 70, 14, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(50, 70, 14, 0, TAU); ctx.fill();
  ctx.restore();
}
function icWallet(x, y, s = 1, open = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#5a3a1e'; rrect(-70, -45, 140, 90, 14); ctx.fill(); stroke('#c98b4f', 6); rrect(-70, -45, 140, 90, 14); ctx.stroke();
  ctx.save(); ctx.translate(-70, -45); ctx.rotate(-open * .9); ctx.fillStyle = '#7a4f28'; rrect(0, 0, 140, 40, 12); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = YEL; ctx.beginPath(); ctx.arc(45, 5, 10, 0, TAU); ctx.fill();
  ctx.restore();
}
function icPiggy(x, y, s = 1, fill = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#ff8fb1'; ctx.beginPath(); ctx.ellipse(0, 0, 110, 80, 0, 0, TAU); ctx.fill();
  stroke('#000', 6); ctx.fillStyle = '#ff8fb1'; ctx.beginPath(); ctx.ellipse(112, -5, 26, 30, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(108, -10, 5, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(118, 2, 5, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(60, -30, 8, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ff8fb1'; ctx.beginPath(); ctx.moveTo(30, -70); ctx.lineTo(60, -110); ctx.lineTo(70, -60); ctx.fill();
  for (const lx of [-60, -20, 30, 70]) { ctx.fillRect(lx - 12, 55, 24, 45); }
  ctx.fillStyle = '#000'; rrect(-30, -82, 60, 12, 6); ctx.fill();
  if (fill > 0) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 100, 70, 0, 0, TAU); ctx.clip(); ctx.fillStyle = 'rgba(255,210,63,.45)'; ctx.fillRect(-110, 70 - 140 * fill, 220, 140 * fill); ctx.restore(); }
  ctx.restore();
}
function icClock(x, y, s = 1, t = 0, c = WHITE) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); stroke(c, 8);
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(0, 0, 60, 0, TAU); ctx.fill(); wcirc(0, 0, 60, 3);
  const a = t * 6; wl(0, 0, Math.sin(a) * 42, -Math.cos(a) * 42, 4); stroke(YEL, 7); wl(0, 0, Math.sin(a / 12) * 28, -Math.cos(a / 12) * 28, 5);
  ctx.restore();
}
function icList(x, y, s = 1, p = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#fafafa'; rrect(-60, -80, 120, 160, 10); ctx.fill();
  ctx.fillStyle = '#888'; rrect(-25, -92, 50, 22, 6); ctx.fill();
  for (let i = 0; i < 4; i++) {
    stroke('#999', 5); wl(-10, -40 + i * 35, 40, -40 + i * 35, i);
    if (p > (i + 1) / 5) { stroke('#18a558', 6); poly([[-42, -42 + i * 35], [-34, -34 + i * 35], [-20, -50 + i * 35]], 1, false, 9 + i); }
    else { stroke('#bbb', 4); ctx.strokeRect(-44, -50 + i * 35, 18, 18); }
  }
  ctx.restore();
}
function plant(x, y, g, s = 1) { // planta de dinheiro crescendo (g 0..1)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#7a4f28'; poly([[-40, 0], [40, 0], [30, 50], [-30, 50]], 1, true, 1, '#7a4f28');
  const h = 30 + g * 150; stroke(GRN, 8); wl(0, 0, 0, -h, 2);
  for (let i = 0; i < Math.floor(g * 5); i++) {
    const ly = -30 - i * 28, side = i % 2 ? 1 : -1;
    ctx.fillStyle = GRN; ctx.beginPath(); ctx.ellipse(side * 26, ly, 26, 12, side * -.5, 0, TAU); ctx.fill();
  }
  if (g > .5) coin(0, -h - 20, 26 * clamp((g - .5) * 2), 1, 0);
  ctx.restore();
}
function phoneHand(x, y, s, glow) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.15); ctx.scale(s, s);
  ctx.fillStyle = '#000'; rrect(-40, -70, 80, 140, 14); ctx.fill(); stroke(WHITE, 7); rrect(-40, -70, 80, 140, 14); ctx.stroke();
  ctx.fillStyle = glow; rrect(-30, -58, 60, 116, 8); ctx.fill();
  ctx.restore();
}

// =====================================================================
//  CENAS
// =====================================================================
const SC = [];
function scene(dur, draw, sfx = []) { SC.push({ dur, draw, sfx }); }

// ---- 1. Vitrine + gancho ----
scene(5, t => {
  caption('O *impulso* de comprar:', 540, 160, 76, t - .1, { rate: .1 });
  caption('um ^inimigo_silencioso^ da sua ~riqueza~', 540, 330, 70, t - .7, { rate: .1 });
  // vitrine
  const vx = 380, vy = 620, vw = 640, vh = 760;
  ctx.fillStyle = '#0d1420'; rrect(vx, vy, vw, vh, 10); ctx.fill();
  stroke(WHITE, 10); wrect(vx, vy, vw, vh, 3);
  // placa piscando
  const blink = Math.sin(t * 10) > 0 ? RED : YEL;
  ctx.save(); ctx.translate(vx + vw / 2, vy - 10); ctx.rotate(-.04); ctx.scale(pop(t, .3), pop(t, .3));
  ctx.fillStyle = blink; rrect(-270, -60, 540, 110, 18); ctx.fill(); txt('LIQUIDAÇÃO -50%', 0, -4, 50, '#000', 'center', 900); ctx.restore();
  // prateleiras
  stroke('#445', 6); wl(vx + 30, vy + 330, vx + vw - 30, vy + 330, 5); wl(vx + 30, vy + 620, vx + vw - 30, vy + 620, 6);
  const items = [[icShirt, vx + 160, vy + 250, 1.1], [icHeadphone, vx + 460, vy + 260, 1.1], [icSneaker, vx + 170, vy + 570, 1.1], [icWatch, vx + 470, vy + 540, .95]];
  items.forEach(([f, ix, iy, s], i) => { const p = pop(t, .5 + i * .2); if (p > 0) f(ix, iy + Math.sin(t * 3 + i) * 6, s * p); });
  // brilhos
  for (let i = 0; i < 8; i++) { const a = (t * 2 + hash(i) * 6) % 1; if (a < .5) txt('✦', vx + 40 + hash(i * 3) * (vw - 80), vy + 60 + hash(i * 5) * (vh - 120), 30 + 30 * Math.sin(a * Math.PI * 2), YEL, 'center', 900); }
  // bonequinho hipnotizado
  const m = man(230, 1640, 2.1, { face: t > 1.6 ? 'money' : 'shock', aR: [100, 150], aL: [-60, -150], lean: 6, look: .8 }, 2);
  phoneHand(m.hL[0], m.hL[1] - 30, 1, `rgba(255,210,63,${.4 + .3 * Math.sin(t * 12)})`);
  // badge do carrinho no celular
  const bp = pop(t, 2);
  if (bp > 0) { ctx.save(); ctx.translate(m.hL[0] + 40, m.hL[1] - 120); ctx.scale(bp, bp); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, 0, 32, 0, TAU); ctx.fill(); txt(String(Math.min(12, Math.floor((t - 2) * 6) + 1)), 0, 2, 32, WHITE, 'center', 900); ctx.restore(); }
  // corações saindo
  for (let i = 0; i < 4; i++) { const a = ((t - 1.6) * .8 + i * .25) % 1; if (t > 1.6) { ctx.globalAlpha = 1 - a; txt('♥', m.head[0] + 60 + i * 20, m.head[1] - 60 - a * 200, 44, RED, 'center', 900); ctx.globalAlpha = 1; } }
}, [[0, 'whoosh'], [.3, 'pop'], [.5, 'pop'], [.7, 'pop'], [.9, 'pop'], [1.1, 'pop'], [2, 'ding']]);

// ---- 2. Carrinho online ----
const CART = [['Tênis da moda', 399.9, icSneaker], ['Fone bluetooth', 249.9, icHeadphone], ['Camiseta estampada', 89.9, icShirt], ['Relógio smart', 299.9, icWatch], ['Bolsa nova', 179.9, icBag]];
scene(6, t => {
  caption('Só *um_clique...*', 540, 170, 86, t - .05, { rate: .12 });
  const pw = 700, ph = 1360, px = (W - pw) / 2, py = 290 + (1 - eOut(prog(t, 0, .5))) * 1500;
  phoneBody(px, py, pw, ph);
  const L = px + 50, R = px + pw - 50;
  icCart(L + 50, py + 140, .5); txt('Meu carrinho', L + 110, py + 140, 44, WHITE, 'left', 900);
  let total = 0;
  CART.forEach(([nome, preco, ic], i) => {
    const a = .5 + i * .55, p = prog(t, a, a + .35); if (p <= 0) return;
    total += preco * clamp(p * 1.5);
    const y = py + 260 + i * 165;
    ctx.save(); ctx.globalAlpha = p; ctx.translate((1 - eOut(p)) * 300, 0);
    ctx.fillStyle = '#1b1b1b'; rrect(px + 30, y - 65, pw - 60, 140, 24); ctx.fill();
    ic(L + 55, y + 5, .55, i === 3 ? WHITE : (i === 4 ? YEL : WHITE));
    txt(nome, L + 130, y - 18, 34, WHITE, 'left', 800);
    txt('R$ ' + preco.toFixed(2).replace('.', ','), L + 130, y + 28, 32, GRN, 'left', 800);
    ctx.restore();
    const sp = pop(t, a + .3, .25);
    if (sp > 0) { ctx.save(); ctx.translate(R - 95, y + 30); ctx.rotate(-.08); ctx.scale(sp, sp); stroke(RED, 5); ctx.fillStyle = 'rgba(255,77,94,.15)'; rrect(-105, -22, 210, 44, 8); ctx.fill(); ctx.stroke(); txt('NÃO PLANEJADO', 0, 1, 20, RED, 'center', 900); ctx.restore(); }
  });
  stroke('#333', 3); wl(L, py + 1090, R, py + 1090, 4);
  txt('Total', L, py + 1140, 36, GRAY, 'left', 700);
  txt(brl(total), R, py + 1140, 52, WHITE, 'right', 900);
  // botão
  const clicked = t > 4.1;
  const bz = clicked ? 1 - .08 * Math.sin(prog(t, 4.1, 4.3) * Math.PI) : 1 + .04 * Math.sin(t * 9);
  ctx.save(); ctx.translate(W / 2, py + 1240); ctx.scale(bz, bz);
  ctx.fillStyle = clicked ? GRN : ORANGE; rrect(-280, -55, 560, 110, 55); ctx.fill();
  txt(clicked ? 'PEDIDO FEITO ✓' : 'FINALIZAR COMPRA', 0, 3, 44, '#000', 'center', 900); ctx.restore();
  // dedo clicando
  const fp = eIO(prog(t, 3.4, 4.1));
  if (t > 3.3 && t < 4.8) { ctx.save(); ctx.globalAlpha = 1 - prog(t, 4.5, 4.8); const fx = lerp(1000, 640, fp), fy = lerp(1900, py + 1270, fp); ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(fx, fy, 34, 0, TAU); ctx.fill(); ctx.fillRect(fx - 34, fy, 68, 160); ctx.restore(); }
  if (clicked) { burst(W / 2, py + 1240, 120, 420, 16, YEL, prog(t, 4.1, 4.7), 2); }
}, [[0, 'whoosh'], [.5, 'pop'], [1.05, 'pop'], [1.6, 'pop'], [2.15, 'pop'], [2.7, 'pop'], [.8, 'stamp'], [1.35, 'stamp'], [1.9, 'stamp'], [2.45, 'stamp'], [3, 'stamp'], [4.1, 'ching']]);

// ---- 3. Dinheiro voando ----
const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
scene(6.5, t => {
  caption('O dinheiro ^voa^ e você nem percebe', 540, 210, 76, t - .05, { rate: .1 });
  const sad = t > 4.2;
  const m = man(330, 1500, 2.2, { face: sad ? 'sad' : 'shock', aR: [70, 120], aL: [-40, -120], lean: sad ? 4 : -4 }, 3);
  icWallet(m.hR[0] + 40, m.hR[1] - 10, 1, clamp(t * 2));
  // notas voando em espiral para fora
  for (let i = 0; i < 26; i++) {
    const st = .4 + i * .16, p = prog(t, st, st + 1.6); if (p <= 0 || p >= 1) continue;
    const bx = m.hR[0] + 40 + p * (450 + hash(i) * 300) + Math.sin(p * 9 + i) * 40;
    const by = m.hR[1] - 30 - p * (900 + hash(i * 2) * 500) + Math.sin(p * 4) * 60;
    bill(bx, by, p * 8 * (hash(i * 3) - .5) + Math.sin(t * 6 + i) * .4, .8 - p * .3, 1 - p * .6);
  }
  // asas nas notas (efeito "voando") — uma nota grande com asas
  const wp = prog(t, .2, 6.5);
  ctx.save(); ctx.translate(lerp(560, 1250, eIn(wp)), lerp(900, 350, wp) + Math.sin(t * 5) * 30);
  const flap = Math.sin(t * 20) * .6;
  ctx.fillStyle = WHITE; for (const sx of [-1, 1]) { ctx.save(); ctx.scale(sx, 1); ctx.rotate(flap); ctx.beginPath(); ctx.ellipse(70, -40, 60, 22, -.5, 0, TAU); ctx.fill(); ctx.restore(); }
  bill(0, 0, -.1, 1.2); ctx.restore();
  // contador mensal
  const mi = Math.min(11, Math.floor(prog(t, .8, 4.2) * 12));
  if (t > .8) {
    ctx.save(); ctx.translate(780, 1180);
    ctx.fillStyle = '#111'; rrect(-230, -150, 460, 300, 30); ctx.fill(); stroke(RED, 6); wrect(-230, -150, 460, 300, 5);
    ctx.fillStyle = RED; rrect(-230, -150, 460, 70, 30); ctx.fill(); ctx.fillRect(-230, -110, 460, 30);
    txt(MESES[mi], 0, -112, 44, WHITE, 'center', 900);
    txt('- R$ 300', 0, -10, 64, RED, 'center', 900);
    txt('em compras por impulso', 0, 55, 28, GRAY, 'center', 700);
    ctx.restore();
    txt('Total no ano: ' + brl0(300 * (mi + 1)), 780, 1440, 46, WHITE, 'center', 900, 8);
  }
  if (sad) { const p = pop(t, 4.4); ctx.save(); ctx.translate(780, 1560); ctx.scale(p, p); txt('R$ 3.600 por ano!', 0, 0, 62, RED, 'center', 900, 10); ctx.restore(); }
}, [[0, 'whoosh'], [.4, 'whoosh'], ...Array.from({ length: 12 }, (_, i) => [.8 + i * 3.4 / 12, 'tick']), [4.4, 'sad2']]);

// ---- 4. Custo de oportunidade por item ----
scene(7.5, t => {
  caption('Quanto você poderia ter *investido* se não tivesse comprado isso?', 540, 260, 66, t - .05, { rate: .07 });
  txt('em 10 anos, investindo', 540, 470, 36, GRAY, 'center', 700);
  const rows = [[icSneaker, 'Tênis', 400], [icHeadphone, 'Fone', 250], [icWatch, 'Relógio', 300]];
  rows.forEach(([ic, nome, v], i) => {
    const a = .9 + i * .8, p = pop(t, a); if (p <= 0) return;
    const y = 680 + i * 360;
    ctx.save(); ctx.globalAlpha = clamp(p);
    ctx.fillStyle = '#111'; rrect(60, y - 140, 960, 280, 36); ctx.fill(); stroke('#333', 4); rrect(60, y - 140, 960, 280, 36); ctx.stroke();
    ic(190, y - 20, .9 * p, WHITE);
    txt(nome, 190, y + 80, 34, WHITE, 'center', 800);
    txt(brl0(v), 190, y - 105, 34, RED, 'center', 900);
    // seta
    const ap = prog(t, a + .3, a + .7); stroke(YEL, 9); poly([[330, y], [330 + 220 * ap, y]], 1, false, i);
    if (ap >= 1) poly([[525, y - 22], [552, y], [525, y + 22]], 1, false, i + 3);
    // planta crescendo + valor
    const g = prog(t, a + .6, a + 2.2);
    plant(660, y + 70, g, .8);
    const val = v * Math.pow(1.1, 10 * g);
    if (g > 0) { txt(brl0(val), 860, y - 20, 58, GRN, 'center', 900); txt(g >= 1 ? 'x2,6' : '', 860, y + 45, 36, YEL, 'center', 900); }
    ctx.restore();
  });
  txt('* simulação ilustrativa: ~10% ao ano', 540, 1760, 26, '#666', 'center', 500);
}, [[0, 'whoosh'], [.9, 'pop'], [1.7, 'pop'], [2.5, 'pop'], [1.5, 'rise'], [3.1, 'coin'], [3.9, 'coin'], [4.7, 'coin']]);

// ---- 5. R$ 300 por mês investidos ----
const FV = n => 300 * (Math.pow(1.008, n) - 1) / .008;
scene(7, t => {
  caption('*R$_300/mês* investidos viram...', 540, 210, 74, t - .05, { rate: .1 });
  const bars = [['1 ano', FV(12)], ['5 anos', FV(60)], ['10 anos', FV(120)], ['20 anos', FV(240)]];
  const base = 1450, maxH = 900, max = FV(240);
  stroke('#444', 5); wl(90, base, 990, base, 1);
  bars.forEach(([lab, v], i) => {
    const a = .8 + i * .9, p = eOut(prog(t, a, a + .8)); if (p <= 0) return;
    const x = 140 + i * 220, w = 160, h = Math.max(14, v / max * maxH) * p;
    const col = i === 3 ? GRN : '#2f9e63';
    ctx.fillStyle = col; rrect(x, base - h, w, h, 14); ctx.fill();
    // moedas empilhadas por cima
    coin(x + w / 2, base - h - 34, 28, 1, t * 3 + i);
    txt(lab, x + w / 2, base + 50, 36, WHITE, 'center', 800);
    const val = v * p;
    txt(val >= 1000 ? 'R$ ' + (val / 1000).toLocaleString('pt-BR', { maximumFractionDigits: val < 10000 ? 1 : 0 }) + ' mil' : brl0(val), x + w / 2, base - h - 100, i === 3 ? 50 : 38, i === 3 ? YEL : WHITE, 'center', 900, 8);
  });
  const fp = pop(t, 4.6);
  if (fp > 0) {
    ctx.save(); ctx.translate(380, 760); ctx.rotate(-.06); ctx.scale(fp, fp);
    ctx.fillStyle = '#111'; rrect(-260, -80, 520, 160, 26); ctx.fill(); stroke(RED, 5); rrect(-260, -80, 520, 160, 26); ctx.stroke();
    txt('Gastando por impulso:', 0, -30, 34, GRAY, 'center', 700);
    txt('R$ 0 acumulado', 0, 28, 50, RED, 'center', 900);
    ctx.restore();
  }
  confetti(prog(t, 3.8, 6) * 1.4, t > 3.8 ? 40 : 0, 4, 820, 560);
  txt('* simulação ilustrativa: 0,8% ao mês. Não é recomendação de investimento.', 540, 1800, 24, '#666', 'center', 500);
}, [[0, 'whoosh'], [.8, 'blip'], [1.7, 'blip'], [2.6, 'blip'], [3.5, 'ching'], [3.8, 'party'], [4.6, 'pop']]);

// ---- 6. A alternativa: planejar, poupar e investir ----
scene(8, t => {
  caption('A alternativa: ~planejar~', 540, 190, 86, t - .05, { rate: .12 });
  const m = man(250, 1080, 1.7, { face: 'smile', aR: [60, 150], aL: [-25, -10], look: .6 }, 6);
  icList(m.hR[0] + 50, m.hR[1] - 40, .9, prog(t, .6, 2.4));
  const steps = [['1', 'Faça uma lista', 'e compre só o que está nela', GRN, (x, y) => icList(x, y, .45, 1)],
                 ['2', 'Espere 48 horas', 'antes de qualquer compra', YEL, (x, y) => icClock(x, y, .7, t)],
                 ['3', 'Invista primeiro', 'e gaste o que sobrar', BLUE, (x, y) => icPiggy(x, y, .42, prog(t, 3, 6))]];
  steps.forEach(([n, a1, a2, c, ic], i) => {
    const a = .8 + i * .9, p = pop(t, a); if (p <= 0) return;
    const y = 480 + i * 225;
    ctx.save(); ctx.translate(720, y); ctx.scale(p, p);
    ctx.fillStyle = '#111'; rrect(-300, -95, 600, 190, 30); ctx.fill(); stroke(c, 6); rrect(-300, -95, 600, 190, 30); ctx.stroke();
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-300, -95, 36, 0, TAU); ctx.fill(); txt(n, -300, -92, 42, '#000', 'center', 900);
    ic(-200, 0);
    txt(a1, -110, -22, 42, WHITE, 'left', 900); txt(a2, -110, 30, 28, GRAY, 'left', 700);
    ctx.restore();
  });
  // gráfico limpo subindo
  const gx = 100, gy = 1720, gw = 880, gh = 450;
  const gp = prog(t, 3.6, 6.6);
  if (t > 3.4) {
    stroke('#2a2a2a', 3); for (let i = 1; i <= 3; i++) wl(gx, gy - i * gh / 3, gx + gw, gy - i * gh / 3, 20 + i);
    stroke('#555', 5); poly([[gx, gy - gh - 20], [gx, gy], [gx + gw, gy]], 1, false, 1);
    const pts = []; for (let i = 0; i <= 40; i++) { const k = i / 40; pts.push([gx + k * gw, gy - 20 - (Math.pow(1.09, k * 30) - 1) / (Math.pow(1.09, 30) - 1) * (gh - 40)]); }
    ctx.save(); ctx.beginPath(); ctx.moveTo(gx, gy);
    const n = Math.floor(gp * 40); for (let i = 0; i <= n; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[n][0], gy); ctx.closePath();
    const g = ctx.createLinearGradient(0, gy - gh, 0, gy); g.addColorStop(0, 'rgba(61,220,132,.35)'); g.addColorStop(1, 'rgba(61,220,132,0)'); ctx.fillStyle = g; ctx.fill(); ctx.restore();
    stroke(GRN, 12); poly(pts, gp, false, 7);
    if (gp > 0) { const q = pts[n]; ctx.fillStyle = GRN; ctx.beginPath(); ctx.arc(q[0], q[1], 16, 0, TAU); ctx.fill(); }
    txt('Patrimônio', gx + 20, gy - gh + 10, 34, GRN, 'left', 900);
    if (gp >= 1) { const p = pop(t, 6.6); ctx.save(); ctx.translate(gx + gw - 140, gy - gh - 40); ctx.scale(p, p); txt('↑ futuro', 0, 0, 52, YEL, 'center', 900, 8); ctx.restore(); }
  }
}, [[0, 'whoosh'], [.8, 'pop'], [1.7, 'pop'], [2.6, 'pop'], [3.6, 'rise'], [6.6, 'ding']]);

// ---- 7. Convite para reflexão ----
scene(7, t => {
  const pulse = 1 + .04 * Math.sin(t * 7);
  const p = pop(t, .1, .4);
  ctx.save(); ctx.translate(540, 250); ctx.scale(p * pulse, p * pulse); ctx.rotate(-.03); txt('E VOCÊ?', 0, 0, 160, YEL, 'center', 900, 24); ctx.restore();
  caption('Qual foi sua *última_compra* por impulso?', 540, 480, 76, t - .6, { rate: .09 });
  caption('E como vai ~evitar_a_próxima?~', 540, 700, 70, t - 2.2, { rate: .1 });
  const m = man(330, 1600, 2.1, { face: 'smile', aR: [135, 150 + Math.sin(t * 6) * 6], aL: [-20, -5], look: .4 }, 4);
  // balão de comentário digitando
  const bp = pop(t, 1.4);
  if (bp > 0) {
    ctx.save(); ctx.translate(760, 1080); ctx.scale(bp, bp);
    ctx.fillStyle = WHITE; rrect(-230, -110, 460, 220, 40); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-150, 100); ctx.lineTo(-210, 180); ctx.lineTo(-90, 105); ctx.fill();
    for (let i = 0; i < 3; i++) { const y = Math.sin(t * 8 - i * .8) * 12; ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(-70 + i * 70, y, 22, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  const cp = pop(t, 3.4, .35);
  if (cp > 0) {
    const b = Math.abs(Math.sin(t * 6)) * 18;
    ctx.save(); ctx.translate(540, 1780); ctx.scale(cp, cp);
    ctx.fillStyle = RED; rrect(-360, -55, 720, 110, 55); ctx.fill();
    txt('COMPARTILHA NOS COMENTÁRIOS', -25, 3, 38, WHITE, 'center', 900);
    stroke(WHITE, 8); poly([[318, -20 + b * .4], [318, 22 + b * .4]], 1); poly([[301, 6 + b * .4], [318, 24 + b * .4], [335, 6 + b * .4]], 1, false, 3);
    ctx.restore();
  }
}, [[0, 'whoosh'], [.1, 'boom'], [1.4, 'pop'], [3.4, 'ding']]);

// =====================================================================
//  Linha do tempo (a cena estica para caber a locução de voz/duracoes.js)
// =====================================================================
const VOZ = window.VOZ || [];
const VOZ_IN = .25, VOZ_OUT = .6;
SC.forEach((s, i) => {
  s.k = 1;
  if (VOZ[i]) { const need = (i === 0 ? .05 : VOZ_IN) + VOZ[i] + VOZ_OUT; if (need > s.dur) { s.k = need / s.dur; s.dur = need; } }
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
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let i = SC.findIndex(s => T < s.start + s.dur); if (i < 0) i = SC.length - 1;
  const s = SC[i], t = T - s.start;
  const z = i === 0 ? 1 : lerp(1.12, 1, eOut(prog(t, 0, .22)));
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  s.draw(t / s.k);
  ctx.restore();
  if (i > 0 && t < .12) { ctx.fillStyle = `rgba(255,255,255,${.22 * (1 - t / .12)})`; ctx.fillRect(0, 0, W, H); }
  const g = ctx.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#222'; ctx.fillRect(0, 0, W, 10); ctx.fillStyle = YEL; ctx.fillRect(0, 0, W * T / TOTAL, 10);
}
window.renderFrame = renderFrame;

if (!location.search.includes('render')) {
  const au = document.getElementById('trilha'); let t0 = null;
  const loop = now => { const T = t0 === null ? 0 : (now - t0) / 1000; renderFrame(Math.min(T, TOTAL - .001)); if (T < TOTAL) requestAnimationFrame(loop); else t0 = null; };
  document.fonts.load(`900 50px ${FONT}`).then(() => {
    renderFrame(2.5);
    cv.addEventListener('click', () => { t0 = performance.now(); if (au) { au.currentTime = 0; au.play().catch(() => {}); } requestAnimationFrame(loop); });
  });
}
