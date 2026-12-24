"""Transforma os quadros crus do buraco negro nas imagens paradas do site."""
import sys

import numpy as np
from PIL import Image

destino = sys.argv[1].rstrip("/")
NOITE = np.array([6, 4, 15]) / 255  # cor de fundo do site


def abre(arquivo, w, h):
    return np.fromfile(arquivo, "u1").reshape(h, w, 3)


def suave(v):
    v = np.clip(v, 0, 1)
    return v * v * (3 - 2 * v)


def grava(im, nome, tamanhos, avif, webp, **webp_extra):
    for w, h in tamanhos:
        menor = im if im.size == (w, h) else im.resize((w, h), Image.Resampling.BICUBIC)
        menor.save(f"{destino}/{nome}-{w}.avif", quality=avif, speed=3)
        menor.save(f"{destino}/{nome}-{w}.webp", quality=webp, method=6, **webp_extra)


# Capa: a foto que aparece antes do filme.
grava(Image.fromarray(abre("capa.rgb", 1440, 1080)), "buraco", [(1280, 960), (720, 540)], 60, 81)

# Visto de cima, para o mapa das órbitas: o fundo vira transparente e a sombra continua preta.
b = abre("cima.rgb", 900, 900) / 255
y, x = np.mgrid[0:900, 0:900]
r = np.hypot(x - 449.5, y - 449.5) / 450
borda = suave((0.995 - r) / 0.10)
alfa = np.maximum(b.max(2) * borda, np.clip((0.40 - r) / 0.02, 0, 1))
cor = np.where(alfa[..., None] > 1e-4, b * borda[..., None] / np.maximum(alfa, 1e-4)[..., None], 0)
cima = np.dstack([np.clip(cor, 0, 1), alfa])
grava(Image.fromarray((cima * 255 + 0.5).astype("u1")), "cima", [(560, 560)], 52, 62, alpha_quality=70)

# De perfil, para o fim da página: ganha estrelas e se desfaz na cor do fundo em cima e embaixo.
W, H = 2400, 900
a = abre("horizonte.rgb", W, H) / 255
y, x = np.mgrid[0:H, 0:W]
sorte = np.random.default_rng(11)
estrelas = np.zeros((H, W, 3))
for _ in range(330):
    px, py = sorte.uniform(4, W - 5), sorte.uniform(4, H - 5)
    m = sorte.random() ** 3
    tom = [(1, 1, 1), (1, 1, 1), (0.81, 0.85, 1), (0.91, 0.79, 1)][sorte.integers(4)]
    if np.hypot(px - W * 0.70, py - H * 0.60) < 240:
        continue  # perto do buraco a luz delas não chegaria assim
    x0, y0 = int(px), int(py)
    yy, xx = np.mgrid[y0 - 3 : y0 + 4, x0 - 3 : x0 + 4]
    ponto = np.exp(-((xx - px) ** 2 + (yy - py) ** 2) / (2 * (0.75 + 0.75 * m) ** 2)) * (0.16 + 0.6 * m)
    estrelas[y0 - 3 : y0 + 4, x0 - 3 : x0 + 4] += ponto[..., None] * np.array(tom)
atras = np.clip(estrelas * (1 - a.max(2, keepdims=True)) ** 2, 0, 1)
luz = 1 - (1 - a) * (1 - atras)
luz *= (suave(y / (H * 0.16)) * suave((H - 1 - y) / (H * 0.10)))[..., None]
fim = 1 - (1 - NOITE) * (1 - luz)
grava(Image.fromarray((fim * 255 + 0.5).astype("u1")), "horizonte", [(2400, 900), (1200, 450)], 58, 80)
