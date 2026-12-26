"""Junta as faixas de uma foto, misturando a sobra de uma com a outra. uso: python costura.py <foto sem .png>"""

import json
import os
import sys

import numpy as np
from PIL import Image


def costura(base):
    with open(base + '.faixas.json', encoding='utf-8') as f:
        d = json.load(f)
    tudo = peso = None
    for y0, y1, nome in d['faixas']:
        faixa = np.asarray(Image.open(os.path.join(os.path.dirname(base), nome))).astype(np.float32)
        if abs(faixa.shape[0] - (y1 - y0)) > 1:
            raise SystemExit(f'{nome}: altura {faixa.shape[0]}, esperava {y1 - y0}')
        if tudo is None:
            tudo = np.zeros((d['alt'], d['larg'], faixa.shape[2]), np.float32)
            peso = np.zeros((d['alt'], 1, 1), np.float32)
        y1 = min(d['alt'], y0 + faixa.shape[0])
        faixa = faixa[: y1 - y0]
        # na emenda, uma faixa vai sumindo enquanto a outra aparece
        p = np.ones(y1 - y0, np.float32)
        sobra = 2 * d['sobra']
        rampa = (np.arange(sobra) + 0.5) / sobra
        if y0 > 0:
            p[:sobra] = np.minimum(p[:sobra], rampa)
        if y1 < d['alt']:
            p[-sobra:] = np.minimum(p[-sobra:], rampa[::-1])
        p = p[:, None, None]
        tudo[y0:y1] += faixa * p
        peso[y0:y1] += p
    Image.fromarray(np.clip(tudo / peso + 0.5, 0, 255).astype(np.uint8)).save(base + '.png')


if __name__ == '__main__':
    costura(sys.argv[1])
