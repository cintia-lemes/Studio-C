"""
Vídeo 11: "O hábito que destrói riqueza" (gasto pequeno por impulso)  (9:16, ≈55 s)
Estrutura pedida: 1) hábito com texto na tela, 2) efeito no longo prazo (animação),
3) transformação (poupar/investir/planejar), 4) chamada para comentar.
Página: Guidelight. Roteiro: docs/roteiros/video_11_habito_destroi_riqueza.md
Narração: ElevenLabs, voz "Elvis – Social Media & Shorts" (zNEsdgTUa3ndwKry8Xcq), eleven_v4, em anim/assets/voz11/

Conta usada: R$ 600/mês por 10 anos a 10% a.a. (≈0,797% a.m.) ≈ R$ 119.978 → "perto de R$ 120 mil".
Sem investir: 600 × 120 = R$ 72.000 → "mais de R$ 70 mil".

Rodar:  python3 anim/video_11.py --stills | --mix | (sem nada: render + mix)
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from engine import *  # noqa
import video_05 as v5  # PriceTag

PriceTag = v5.PriceTag
HERE = os.path.dirname(os.path.abspath(__file__))
GOLD = (255, 196, 56)
RED = (255, 82, 82)
GREEN = (64, 222, 140)
GREY = (150, 150, 150)

S = Scene(W=1080, H=1920, fps=30, duration=55.5, base_w=720)
PILL = 19

VOZ = [("s01.mp3", 0.05), ("s02.mp3", 5.55), ("s03.mp3", 13.0), ("s04.mp3", 16.1), ("s05.mp3", 25.2),
       ("s06.mp3", 29.0), ("s07.mp3", 37.6), ("s08.mp3", 42.1), ("s09.mp3", 46.8), ("s10.mp3", 50.3)]


def clamp01(x):
    return max(0.0, min(1.0, x))


def cut(t):
    return t + 0.015


def counter(fmt, v0, v1, t0, dur, ease=out_cubic):
    return lambda t: fmt(v0 + (v1 - v0) * ease(clamp01((t - t0) / dur)))


def br_int(v):
    return f"{int(round(v)):,}".replace(",", ".")


@dataclass
class Bucket(El):
    """Balde/cofre com furo: o dinheiro vaza por baixo."""
    w: float = 260
    level: Callable = const(.7)

    def paint(self, c, X, Y, k, a):
        w = self.w * k
        h = w * .8
        col = self.c(a)
        sw = max(1, int(4 * k))
        top, bot = Y - h / 2, Y + h / 2
        lvl = clamp01(self.level(c.t))
        if lvl > 0:
            ly = bot - (h - 8 * k) * lvl
            frac = (ly - top) / h
            xl = X - w / 2 + (w * .12) * frac
            c.d.polygon([(xl + 6 * k, ly), (X + (X - xl) - 6 * k, ly), (X + w * .38 - 6 * k, bot - 6 * k),
                         (X - w * .38 + 6 * k, bot - 6 * k)], fill=tuple(int(v * a * .55) for v in GOLD))
        c.d.line([(X - w / 2, top), (X - w * .38, bot), (X + w * .38, bot), (X + w / 2, top)], fill=col, width=sw,
                 joint="curve")
        c.d.text((X, Y + h * .05), "R$", font=font("Black", w * .2), fill=col, anchor="mm")
        hx = X + w * .12
        c.d.ellipse([hx - 7 * k, bot - 4 * k, hx + 7 * k, bot + 4 * k], fill=tuple(int(v * a) for v in RED))


@dataclass
class CommentBox(El):
    w: float = 600
    typed: str = ""
    t_type: float = 0
    cps: float = 18

    def paint(self, c, X, Y, k, a):
        w, h = self.w * k, 150 * k
        col = self.c(a)
        sw = max(1, int(3 * k))
        c.d.rounded_rectangle([X - w / 2, Y - h / 2, X + w / 2, Y + h / 2], radius=24 * k, outline=col, width=sw,
                              fill=(0, 0, 0))
        r = 30 * k
        ax = X - w / 2 + 50 * k
        c.d.ellipse([ax - r, Y - r, ax + r, Y + r], outline=col, width=sw)
        n = int(max(0, (c.t - self.t_type) * self.cps))
        txt = self.typed[:n]
        caret = "|" if int(c.t * 3) % 2 == 0 else ""
        f = font("Bold", 26 * k)
        lines, line = [], ""
        for word in (txt + caret).split(" "):
            test = (line + " " + word).strip()
            if f.getlength(test) > w - 140 * k and line:
                lines.append(line)
                line = word
            else:
                line = test
        lines.append(line)
        for i, ln in enumerate(lines[:3]):
            c.d.text((ax + 50 * k, Y - 20 * k + i * 34 * k - (len(lines) - 1) * 10 * k), ln, font=f, fill=col, anchor="lm")


def drip(x, y, t0, t1, every=.35, dy=300):
    t = t0
    i = 0
    while t < t1:
        S.add(CoinIcon(x=const(x), y=Track(y, (t, y, lin), (t + .7, y + dy, in_cubic)), r=13, color=GOLD,
                       a=Track(0, (t, 0, lin), (t + .05, 1, lin), (t + .5, 1, lin), (t + .7, 0, lin)), float_amp=0))
        t += every
        i += 1


def P(x, y, text, t, t_out=None, color=(255, 255, 255), size=PILL, dim_at=None, dim_to=.3):
    return S.add(Pill(x=const(x), y=const(y), text=text, size=size, color=color, s=appear(t),
                      a=life(t, t_out, dim_at=dim_at, dim_to=dim_to)), t)


def T(x, y, text, t, t_out=None, size=60, color=(255, 255, 255), weight="Black", dim_at=None, dim_to=.3, dur=.35):
    return S.add(Text(x=const(x), y=const(y), text=text, size=size, weight=weight, color=color,
                      s=appear(t, dur), a=life(t, t_out, dim_at=dim_at, dim_to=dim_to)), t)


# ---------------------------------------------------------------- câmera
XA, XB, XC, XD, XE, XF, XG, XH, XI, XJ = [i * 1500 for i in range(10)]
S.cam_x = Track(XA, (cut(5.4), XA, lin), (cut(5.4) + .001, XB, lin),
                (12.7, XB, lin), (13.05, XC, in_out_cubic),
                (cut(15.95), XC, lin), (cut(15.95) + .001, XD, lin),
                (cut(25.05), XD, lin), (cut(25.05) + .001, XE, lin),
                (28.7, XE, lin), (29.05, XF, in_out_cubic),
                (cut(37.45), XF, lin), (cut(37.45) + .001, XG, lin),
                (cut(41.95), XG, lin), (cut(41.95) + .001, XH, lin),
                (46.5, XH, lin), (46.85, XI, in_out_cubic),
                (50.0, XI, lin), (50.35, XJ, in_out_cubic))
S.cam_y = const(0)
S.ground_a = const(0)
S.invert = Track(0, (29.65, 0, lin), (29.75, 1, out_cubic), (30.5, 1, lin), (30.65, 0, in_cubic))
S.sfx += [(t, "whoosh") for t in (12.65, 28.65, 46.45, 49.95)] + \
         [(t, "thud") for t in (5.4, 15.95, 25.05, 37.45, 41.95)]

# ---------------------------------------------------------------- 01 · o hábito (0.05–12.7)
AO = 5.4
T(XA, -470, "O HÁBITO QUE", .05, AO, size=60, dur=.25)
T(XA, -385, "DESTRÓI RIQUEZA", .3, AO, size=70, color=RED, dur=.25)
S.sfx.append((.05, "thud"))
S.add(Bucket(x=const(XA), y=const(-80), w=280, level=Track(.85, (.5, .85, lin), (5.3, .35, lin)), s=appear(.4, .35),
             a=life(.4, AO)), .4)
drip(XA + 34, 30, 1.0, 5.2, every=.3, dy=330)
P(XA, 330, "MAIS QUE MUITO BOLETO", 1.6, AO, size=20, color=RED)
P(XA, 420, "E VOCÊ NEM PERCEBE", 3.8, AO, size=22)

BO = 12.7
S.add(Box(x=const(XB), y=const(-390), w=600, h=170, label="", color=RED, s=appear(5.55, .35), a=life(5.55, BO)), 5.55)
T(XB, -425, "GASTO PEQUENO", 5.6, BO, size=62, color=RED)
T(XB, -350, "POR IMPULSO", 5.9, BO, size=62, color=RED)
S.sfx.append((5.55, "thud"))
for i, (lab, price, t0, y) in enumerate([("DELIVERY", "R$ 32", 7.8, -150), ("APP", "R$ 19,90", 9.0, 0),
                                          ("\"NÃO DAVA PRA PERDER\"", "R$ 49", 10.2, 150)]):
    P(XB - 90, y, lab, t0, BO, size=22)
    S.add(PriceTag(x=const(XB + 195), y=const(y), w=215, h=72, text=price, color=GOLD, sway=4, phase=i,
                   s=appear(t0 + .15), a=life(t0 + .15, BO)), t0 + .15, "pop")
P(XB, 330, "PARECE POUCO. TODO DIA.", 11.6, BO, size=20, color=GOLD)

# ---------------------------------------------------------------- 02 · o efeito no longo prazo (13.0–28.7)
CO = 15.95
T(XC, -200, "R$ 20", 13.0, CO, size=150, color=GOLD, dur=.3)
T(XC, -60, "POR DIA", 13.4, CO, size=62)
P(XC, 80, "PARECE NADA", 14.95, CO, size=26, color=GREY)

DO = 25.05
rows = [(16.1, "R$ 600", "POR MÊS"), (18.25, "R$ 7.200", "POR ANO")]
for i, (t0, val, lab) in enumerate(rows):
    y = -420 + i * 150
    T(XD - 80, y, val, t0, DO, size=72, color=GOLD, dim_at=20.39, dim_to=.35)
    T(XD + 200, y, lab, t0 + .1, DO, size=34, dim_at=20.39, dim_to=.35)
T(XD, -110, "EM 10 ANOS", 20.4, DO, size=56)
S.add(Text(x=const(XD), y=const(40), size=100, weight="Black", color=RED,
           text=counter(lambda v: f"R$ {br_int(v)}", 0, 72000, 22.1, 1.6),
           s=appear(22.1, .3), a=Track(0, (22.1, 0, lin), (22.2, 1, lin), (24.4, 1, lin), (25.0, .15, out_cubic))), 22.1)
S.sfx += [(22.1 + i * .12, "tick") for i in range(13)]
S.add(Text(x=const(XD), y=Track(200, (24.4, 120, lin), (24.9, 200, out_back)), text="→ NADA", size=80, weight="Black",
           color=RED, a=life(24.4, DO)), 24.4, "thud")

EO = 28.7
S.add(Bucket(x=const(XE), y=const(-160), w=300, level=Track(.6, (25.2, .6, lin), (28.6, .1, lin)), s=appear(25.15, .35),
             a=life(25.15, EO)), 25.15)
drip(XE + 36, -40, 25.4, 28.6, every=.22, dy=380)
P(XE, 230, "SEM PLANEJAMENTO", 25.3, EO, size=26, color=RED)
T(XE, 340, "VOCÊ NÃO VÊ", 26.4, EO, size=54)
T(XE, 420, "O VAZAMENTO", 26.8, EO, size=54, color=RED)

# ---------------------------------------------------------------- 03 · a transformação (29.0–46.5)
FO = 37.45
T(XF, -420, "AGORA,", 29.05, FO, size=56, dim_at=30.7, dim_to=.35)
T(XF, -320, "INVERTE.", 29.7, FO, size=110, dur=.25, dim_at=30.7, dim_to=.35)
S.sfx.append((29.7, "thud"))
S.add(CalendarIcon(x=const(XF - 190), y=const(-110), w=130, label="DIA 1", color=GOLD, s=appear(30.8), a=life(30.8, FO)), 30.8, "pop")
S.add(Path(x=const(XF - 100), y=const(-110), pts=[(0, 0), (150, 0)], arrow=True, width=4, color=GOLD,
           prog=Track(0, (31.6, 0, lin), (32.0, 1, out_cubic)), a=life(31.6, FO)), 31.6)
S.add(Box(x=const(XF + 180), y=const(-110), w=200, h=130, label="R$ 600", size=40, color=GREEN, s=appear(32.2),
          a=life(32.2, FO)), 32.2, "pop")
P(XF - 190, 20, "SEPARA PRIMEIRO", 31.0, FO, size=18, color=GOLD)
P(XF + 180, 20, "INVESTE", 33.6, FO, size=18, color=GREEN)
for i, t0 in enumerate([33.9, 34.3, 34.7, 35.1]):
    S.add(CoinIcon(x=const(XF + 120 + (i % 2) * 120), y=Track(-260, (t0, -260, lin), (t0 + .5, -150, in_cubic)), r=16,
                   color=GOLD, a=Track(0, (t0, 0, lin), (t0 + .05, 1, lin), (t0 + .4, 1, lin), (t0 + .5, 0, lin)),
                   float_amp=0), t0 + .5, "tick")
T(XF, 220, "~10% AO ANO", 35.5, FO, size=70, color=GREEN)
P(XF, 320, "SIMULAÇÃO", 35.9, FO, size=16)

GO = 41.95
T(XG, -470, "EM 10 ANOS", 37.65, GO, size=60)
GX, GY = XG - 290, 260
S.add(Path(x=const(GX), y=const(GY), pts=[(0, -560), (0, 0), (580, 0)], width=2.4, color=GREY,
           prog=Track(0, (37.7, 0, lin), (38.1, 1, out_cubic)), a=life(37.7, GO)))
S.add(Path(x=const(GX), y=const(GY - 6), pts=[(0, 0), (580, 0)], width=5, color=RED,
           prog=Track(0, (38.0, 0, lin), (40.2, 1, lin)), a=life(38.0, GO)), 38.0)
P(GX + 470, GY + 50, "GASTO: R$ 0", 40.2, GO, size=18, color=RED)
curve = []
for i in range(41):
    m = i * 3
    fv = 600 * (((1.10 ** (1 / 12)) ** m - 1) / ((1.10 ** (1 / 12)) - 1)) if m else 0
    curve.append((i * 14.5, -fv / 120000 * 520))
S.add(Path(x=const(GX), y=const(GY), pts=curve, width=5, color=GREEN, prog=Track(0, (38.0, 0, lin), (40.6, 1, lin)),
           tip=CoinIcon(r=18, color=GOLD, s=appear(38.0)), a=life(38.0, GO)), 38.0)
S.add(Text(x=const(XG), y=const(-370), size=78, weight="Black", color=GREEN,
           text=counter(lambda v: f"≈ R$ {br_int(round(v / 1000) * 1000)}", 0, 120000, 38.0, 2.6, ease=lambda x: x ** 1.6),
           s=appear(38.0, .3), a=life(38.0, GO)), 38.0)
S.sfx += [(38.0 + i * .2, "tick") for i in range(13)]

HO = 46.5
T(XH, -420, "MESMO SALÁRIO.", 42.1, HO, size=64)
T(XH, -320, "MESMA VIDA.", 43.5, HO, size=64)
T(XH, -190, "SÓ UM HÁBITO", 44.65, HO, size=66, color=GOLD)
T(XH, -110, "DIFERENTE.", 45.1, HO, size=66, color=GOLD)
S.add(Person(x=const(XH - 140), y=const(330), h=150, color=GREY, s=appear(42.2), a=life(42.2, HO)), 42.2)
S.add(Person(x=const(XH + 140), y=const(330), h=150, color=GOLD, s=appear(42.4), a=life(42.4, HO)), 42.4)
P(XH - 140, 390, "IMPULSO", 44.7, HO, size=18, color=RED)
P(XH + 140, 390, "PLANO", 44.9, HO, size=18, color=GREEN)

# ---------------------------------------------------------------- 04 · comenta (46.8–50.0)
IO = 50.0
T(XI, -430, "COMENTA AQUI", 46.85, IO, size=70, color=GOLD)
P(XI, -340, "QUAL HÁBITO VOCÊ QUER MUDAR PRIMEIRO?", 48.0, IO, size=17)
S.add(CommentBox(x=const(XI), y=const(-120), w=620, typed="Parar de pedir delivery todo dia...", t_type=47.9, cps=24,
                 s=appear(47.0, .35), a=life(47.0, IO)), 47.0, "pop")
S.sfx += [(48.1 + i * .12, "tick") for i in range(12)]

# ---------------------------------------------------------------- final (50.2–55.5)
JO = 55.2
P(XJ, -390, "SIGA A PÁGINA", 51.0, JO, size=22)
S.add(Avatar(x=const(XJ), y=const(-150), r=150, path=os.path.join(HERE, "assets", "guidelight.jpg"), ring=GOLD,
             s=appear(50.3, .45), a=life(50.3, JO)), 50.3, "thud")
T(XJ, 80, "GUIDELIGHT", 50.6, JO, size=78)
CLICK = 53.1
S.add(Button(x=const(XJ), y=const(210), w=300, h=78, text=lambda t: "SEGUINDO" if t >= CLICK else "SEGUIR",
             fill=lerp_color((255, 255, 255), GOLD, CLICK, CLICK + .15),
             s=Track(0, (51.1, 0, lin), (51.45, 1, out_back), (CLICK - .05, 1, lin), (CLICK + .05, .9, lin),
                     (CLICK + .35, 1, out_back)), a=life(51.1, JO)), 51.1)
S.add(Cursor(x=Track(XJ + 300, (52.2, XJ + 300, lin), (52.95, XJ + 30, in_out_cubic)),
             y=Track(560, (52.2, 560, lin), (52.95, 215, in_out_cubic)), size=44,
             s=Track(1, (CLICK - .05, 1, lin), (CLICK + .05, .85, lin), (CLICK + .25, 1, out_cubic)),
             a=life(52.2, 54.9)), CLICK)
S.sfx.append((CLICK + .02, "tick"))
S.add(Rays(x=const(XJ), y=const(-150), r=190, n=7, prog=Track(0, (CLICK, 0, lin), (CLICK + .3, 1, out_back)),
           color=GOLD, a=life(CLICK, JO), float_amp=0))


def mix(root):
    mix_voice(f"{root}/video_11.mp4", [(os.path.join(HERE, "assets", "voz11", f), t) for f, t in VOZ],
              f"{root}/guidelight_habito_destroi_riqueza_9x16.mp4", voice_vol=1.2)


if __name__ == "__main__":
    root = os.path.join(HERE, "..", "out")
    if "--stills" in sys.argv:
        os.makedirs(f"{root}/stills11", exist_ok=True)
        for f in os.listdir(f"{root}/stills11"):
            os.remove(f"{root}/stills11/{f}")
        for t in [4.5, 12.2, 15.6, 24.8, 28.2, 37.0, 41.5, 46.2, 49.8, 54.0]:
            S.still(t, f"{root}/stills11/t{t:05.1f}.png")
        print("stills ok")
    elif "--mix" in sys.argv:
        mix(root)
    else:
        S.render(f"{root}/video_11.mp4")
        mix(root)
