"""Ton für das Noten-Format, komplett selbst erzeugt (keine fremde Musik): Schläge auf die Schnitte, Anstieg vor der Auflösung, dann der volle Beat (120 bpm)."""
import wave
import numpy as np
SR = 44100
rng = np.random.default_rng(4)


def T(d): return np.arange(int(d * SR)) / SR
def kick(): t = T(.32); return np.sin(2 * np.pi * (48 * t + 9 * (1 - np.exp(-t * 28)))) * np.exp(-t * 11)
def boom(): t = T(1.3); return np.tanh(1.8 * np.sin(2 * np.pi * (36 * t + 14 * (1 - np.exp(-t * 12)))) * np.exp(-t * 3.2)) + .35 * low(rng.normal(size=t.size), 900) * np.exp(-t * 9)
def hat(): t = T(.06); n = rng.normal(size=t.size); return (n - low(n, 6000)) * np.exp(-t * 70)
def clap(): t = T(.18); n = rng.normal(size=t.size); return (low(n, 3500) - low(n, 700)) * np.exp(-t * 24)
def buzz(f): t = T(.42); return low(np.sign(np.sin(2 * np.pi * f * t)) + np.sign(np.sin(2 * np.pi * f * 1.01 * t)), 1400) * np.minimum(1, (.42 - t) * 20) * .5


def low(x, f):
    F = np.fft.rfft(x); q = np.fft.rfftfreq(x.size, 1 / SR); return np.fft.irfft(F / (1 + (q / f) ** 4), x.size)


def bass(f, d): t = T(d); return low(2 * ((f * t) % 1) - 1, 420) * np.minimum(1, t * 200) * np.minimum(1, (d - t) * 30)


def schreibe(path, dur):
    x = np.zeros(int((dur + 2) * SR))
    def add(s, at, g): i = int(at * SR); s = s[:x.size - i]; x[i:i + s.size] += g * s
    for b in np.arange(0, 5, .5): add(low(kick(), 160), b, .45)                      # vorher: dumpf, wie aus dem Nebenraum
    for at, f in ((0.02, 98), (2.0, 123.5), (3.5, 146.8)): add(buzz(f), at, .4); add(kick(), at, .8); add(clap(), at, .5)
    t = T(1.35); n = rng.normal(size=t.size); up = (n - low(n, 1500)) * (t / 1.35) ** 2.5 * .22 + np.sin(2 * np.pi * (180 * t + 260 * t ** 3)) * (t / 1.35) ** 2 * .16
    add(up, 4.05, 1)                                                                 # Anstieg, dann ein kurzes Loch vor dem Einsatz
    x[int(5.4 * SR):int(5.5 * SR)] = 0
    for at in (5.5, 8.5, 10.5): add(boom(), at, .85)
    for i, b in enumerate(np.arange(5.5, dur, .5)):
        add(kick(), b, .8); add(hat(), b + .25, .3); add(hat(), b + .375, .14)
        if i % 2: add(clap(), b, .45)
    for i, f in enumerate([55, 55, 65.4, 49] * 4):
        at = 5.5 + i * .5
        if at < dur: add(bass(f, .2), at + .125, .3); add(bass(f * 2, .1), at + .375, .2)
    x = np.tanh(x[:int(dur * SR)] * 1.05); x *= .89 / np.abs(x).max(); k = int(.01 * SR); x[-k:] *= np.linspace(1, 0, k)
    with wave.open(path, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
