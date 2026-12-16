"""Gera a trilha (batida animada) + efeitos sonoros sincronizados com a animação.
Uso: python3 audio.py saida/sfx.json saida/audio.wav
Tudo é sintetizado aqui, então não há problema de direitos autorais."""
import json, sys, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)
cfg = json.load(open(sys.argv[1]))
total = cfg["total"]
N = int(SR * (total + 0.5))
mix = np.zeros(N)


def t_(d): return np.arange(int(SR * d)) / SR
def env(n, a=0.005, r=None):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    if r: e *= np.exp(-np.arange(n) / (r * SR))
    return e
def tone(f, d, r=0.2, kind="sin"):
    t = t_(d); ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, t.shape)) / SR
    w = np.sin(ph) if kind == "sin" else (2 * ((ph / (2 * np.pi)) % 1) - 1) if kind == "saw" else np.sign(np.sin(ph))
    return w * env(len(t), r=r)
def lp(x, k=0.1):  # passa-baixa simples
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x): acc += k * (v - acc); y[i] = acc
    return y
def noise(d): return rng.uniform(-1, 1, int(SR * d))
def add(sig, at, g=1.0):
    i = int(at * SR); j = min(N, i + len(sig))
    if i < N: mix[i:j] += sig[: j - i] * g


SFX = {}
t = t_(0.45); f = np.linspace(300, 2500, len(t)) ** 1.0
SFX["whoosh"] = lp(noise(0.45), 0.25) * np.sin(np.pi * np.linspace(0, 1, len(t))) ** 2 * 1.6
SFX["pop"] = tone(np.linspace(900, 250, int(SR * .09)), .09, r=.03)
SFX["tick"] = tone(2400, .03, r=.006) * .5
SFX["blip"] = tone(1320, .08, r=.03) * .6
SFX["blip2"] = tone(330, .09, r=.04, kind="sq") * .3
SFX["ding"] = (tone(1568, .8, r=.25) + .5 * tone(2349, .8, r=.18)) * .6
SFX["ching"] = np.concatenate([noise(.02) * .6, (tone(2637, 1.0, r=.3) + tone(3520, 1.0, r=.22) + .6 * tone(1760, 1.0, r=.35)) * .55])
SFX["coin"] = np.concatenate([tone(988, .07, r=.05), tone(1319, .35, r=.12)]) * .55
SFX["cash"] = SFX["ching"] * .7
SFX["shutter"] = np.concatenate([noise(.025) * env(int(SR * .025), r=.008), np.zeros(int(SR * .06)), noise(.04) * env(int(SR * .04), r=.012)]) * 1.2
SFX["boom"] = tone(np.linspace(110, 38, int(SR * .9)), .9, r=.3) * 1.3 + lp(noise(.9), .05) * env(int(SR * .9), r=.15) * 1.5
SFX["scribble"] = lp(noise(.6), .4) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * t_(.6))) * .5
SFX["rise"] = tone(np.linspace(200, 900, int(SR * 2.8)), 2.8, r=None, kind="saw") * np.linspace(0, .18, int(SR * 2.8))
SFX["vroom"] = tone(np.linspace(60, 160, int(SR * 1.1)), 1.1, kind="saw") * np.sin(np.pi * np.linspace(0, 1, int(SR * 1.1))) * .5
SFX["party"] = sum(tone(f, .5, r=.2) for f in (523, 659, 784, 1047)) * .3 + noise(.5) * env(int(SR * .5), r=.05) * .3
def wah(notes, d=.42):
    out = []
    for n in notes:
        tt = t_(d); vib = n * (1 + .02 * np.sin(2 * np.pi * 6 * tt))
        out.append(lp(tone(vib, d, kind="saw"), .12) * np.sin(np.pi * np.linspace(0, 1, len(tt))) ** .5)
    return np.concatenate(out) * 1.4
SFX["sad"] = wah([392, 370, 349, 330], .4)
SFX["sad2"] = wah([311, 294], .3) * .7
SFX["stamp"] = tone(np.linspace(180, 70, int(SR * .14)), .14, r=.05) * .9 + np.pad(noise(.05) * env(int(SR * .05), r=.01), (0, int(SR * .14) - int(SR * .05))) * .5

import os
voice = np.zeros(N)
base = os.path.dirname(os.path.abspath(__file__))
for ev in cfg["sfx"]:
    if ev["type"] == "voz":
        with wave.open(os.path.join(base, ev["file"])) as w:
            v = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16) / 32768.0
        v = v / max(1e-9, np.abs(v).max()) * 0.95
        i = int(ev["t"] * SR); j = min(N, i + len(v)); voice[i:j] += v[: j - i]
    else:
        add(SFX[ev["type"]], ev["t"], 0.38)
# envelope da voz, para abaixar a trilha enquanto ele fala (ducking)
blk = int(SR * .05); nb = N // blk + 1
e = np.array([np.abs(voice[k * blk:(k + 1) * blk]).max() if k * blk < N else 0 for k in range(nb)])
e = np.convolve((e > .02).astype(float), np.ones(8) / 8, mode="same")
duck = 1 - .6 * np.clip(np.repeat(e, blk)[:N] * 1.5, 0, 1)
mix += voice * 1.0

# trilha: 120 bpm, kick/hat/baixo/acordes, entra baixa e some no final
bpm = 120; beat = 60 / bpm
kick = tone(np.linspace(140, 45, int(SR * .25)), .25, r=.08) * 1.1
hat = lp(noise(.05), .9) * env(int(SR * .05), r=.012) * .25
snare = noise(.18) * env(int(SR * .18), r=.05) * .35 + tone(200, .18, r=.05) * .3
prog_ = [(110, [220, 277, 330]), (87.3, [174.6, 220, 261.6]), (130.8, [261.6, 329.6, 392]), (98, [196, 246.9, 293.7])]
music = np.zeros(N); i = 0
def madd(sig, at, g):
    a = int(at * SR); b = min(N, a + len(sig))
    if a < N: music[a:b] += sig[: b - a] * g
while i * beat < total:
    at = i * beat; bar = (i // 4) % 4; root, chord = prog_[bar]
    madd(kick, at, .8)
    if i % 2: madd(snare, at, .7)
    madd(hat, at + beat / 2, 1)
    madd(lp(tone(root, beat * .9, r=.25, kind="saw"), .08), at, .9)
    if i % 4 == 0:
        madd(sum(lp(tone(f, beat * 3.8, r=1.2, kind="saw"), .05) for f in chord) * .5, at, .5)
    i += 1
fade = np.ones(N); fe = int(SR * (total - 1.5)); fade[fe:] = np.linspace(1, 0, N - fe)
mix += music * .2 * fade * duck

mix /= max(1e-9, np.abs(mix).max()) / 0.9
pcm = (np.tanh(mix * 1.1) * 32000).astype(np.int16)
with wave.open(sys.argv[2], "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(f"áudio: {total:.1f}s, {len(cfg['sfx'])} efeitos")
