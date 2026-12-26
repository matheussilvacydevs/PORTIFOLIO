"""Leva as fotos prontas para o site: brilho do neon, AVIF e WebP, e onde cada controle caiu na foto.

uso: python exporta.py [heroi heroi_cel jogar jogar_cel controles maquinas carpete cenas]
"""

import json
import os
import re
import sys

import numpy as np
from PIL import Image, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
FOTOS = os.path.join(AQUI, 'saida', 'foto')
ARTE = os.path.join(AQUI, 'saida', 'arte')
SITE = os.path.join(RAIZ, 'public', 'fliperama')

# foto: (larguras em AVIF, larguras em WebP)
GRANDES = {
    'heroi': ((1600, 2400), (1600,)),
    'heroi_cel': ((900, 1500), (900,)),
    'jogar': ((2400,), (2400,)),
    'jogar_cel': ((900, 1500), (900,)),
}
CONTROLES = ('esq', 'dir', 'a', 'b', 's')
PROJETOS = ('onibus', 'zapdesk', 'silver', 'rf', 'celestia', 'society')


def abre(nome, modo='RGB'):
    return Image.open(os.path.join(FOTOS, nome + '.png')).convert(modo)


def medidas(nome):
    with open(os.path.join(FOTOS, nome + '.json'), encoding='utf-8') as f:
        return json.load(f)


def encolhe(im, larg):
    return im if larg == im.width else im.resize((larg, round(larg * im.height / im.width)), Image.LANCZOS)


def salva(im, nome, **opcoes):
    caminho = os.path.join(SITE, nome)
    im.save(caminho, **opcoes)
    print(nome, im.size, os.path.getsize(caminho) // 1024, 'KB')


def brilho(im, forca=0.42):
    """Neon e tubo espalham luz: só o que está quase estourado ganha halo."""
    a = np.asarray(im).astype(np.float32) / 255
    claro = np.clip((a.max(2, keepdims=True) - 0.72) / 0.28, 0, 1) ** 1.5
    luzes = Image.fromarray((a * claro * 255).astype(np.uint8))
    pequeno = luzes.resize((im.width // 4, im.height // 4), Image.BILINEAR)
    halo = np.zeros_like(a)
    for raio, peso in ((0.004, 0.5), (0.014, 0.32), (0.04, 0.18)):
        borrado = pequeno.filter(ImageFilter.GaussianBlur(im.width * raio / 4)).resize(im.size, Image.BICUBIC)
        halo += np.asarray(borrado).astype(np.float32) / 255 * peso
    halo = np.clip(halo * forca * 2.2, 0, 1)
    return Image.fromarray(((1 - (1 - a) * (1 - halo)) * 255 + 0.5).astype(np.uint8))


def grande(nome):
    avif, webp = GRANDES[nome]
    im = brilho(abre(nome))
    arquivo = nome.replace('_', '-')
    for larg in avif:
        salva(encolhe(im, larg), f'{arquivo}-{larg}.avif', quality=52, speed=4)
    for larg in webp:
        salva(encolhe(im, larg), f'{arquivo}-{larg}.webp', quality=74, method=6)


def esfuma(im):
    """Borda transparente, para o recorte sumir em cima da foto."""
    w, h = im.size
    borda = max(4, round(min(w, h) * 0.12))
    x = np.minimum(np.arange(w), np.arange(w)[::-1])
    y = np.minimum(np.arange(h), np.arange(h)[::-1])
    a = np.clip(np.minimum(x[None, :], y[:, None]) / borda, 0, 1)
    im = im.convert('RGBA')
    im.putalpha(Image.fromarray((a * a * (3 - 2 * a) * 255).astype(np.uint8)))
    return im


def controles():
    for foto in ('jogar', 'jogar_cel'):
        inteira = abre(foto)
        for c in CONTROLES:
            pedaco, onde = abre(f'{foto}-{c}'), medidas(f'{foto}-{c}')
            x, y = round(onde['x'] * inteira.width), round(onde['y'] * inteira.height)
            w, h = pedaco.size
            # o recorte volta para a foto antes do brilho: assim a luz do neon bate igual nos dois
            junta = inteira.copy()
            junta.paste(pedaco, (x, y))
            pedaco = esfuma(brilho(junta).crop((x, y, x + w, y + h)))
            if foto == 'jogar_cel':
                pedaco = pedaco.resize((round(w * 0.75), round(h * 0.75)), Image.LANCZOS)
            salva(pedaco, f'{foto}-{c}.webp', quality=86, method=6)


def maquinas():
    for p in PROJETOS:
        im = encolhe(abre('maq-' + p, 'RGBA'), 440)
        salva(im, f'maq-{p}.avif', quality=58, speed=4)
        salva(im, f'maq-{p}.webp', quality=78, method=6)


def carpete():
    im = Image.open(os.path.join(ARTE, 'carpete.png')).convert('RGB')
    salva(encolhe(im, 560), 'carpete.webp', quality=62, method=6)


def cenas():
    """Escreve em componentes/cenas.ts onde a tela e os controles caíram em cada foto."""

    def par(v):
        return '[' + ', '.join(f'{x:.5f}' for x in v) + ']'

    linhas = []
    for foto in GRANDES:
        d = medidas(foto)
        campos = [f"tela: [{', '.join(par(p) for p in d['tela'])}]"]
        if foto.startswith('jogar'):
            campos += [f'{k}: {par(d[k])}' for k in ('alavanca', 'a', 'b', 'start')]
            recortes = []
            for c in CONTROLES:
                q = medidas(f'{foto}-{c}')
                recortes.append(f"{c}: {{ " + ', '.join(f'{k}: {q[k]:.5f}' for k in 'xywh') + ' }')
            campos.append('\n    pedacos: { ' + ', '.join(recortes) + ' }')
        linhas.append(f"  {foto}: {{ {', '.join(campos)} }},".replace(', \n', ',\n'))
    arquivo = os.path.join(RAIZ, 'componentes', 'cenas.ts')
    with open(arquivo, encoding='utf-8') as f:
        texto = f.read()
    novo = re.sub(r'(export const CENAS[^\n]*\{\n).*?(\n\};)', lambda m: m[1] + '\n'.join(linhas) + m[2], texto, flags=re.S)
    with open(arquivo, 'w', encoding='utf-8') as f:
        f.write(novo)
    print('componentes/cenas.ts')


def principal(quais):
    os.makedirs(SITE, exist_ok=True)
    for nome in quais or [*GRANDES, 'controles', 'maquinas', 'carpete', 'cenas']:
        if nome in GRANDES:
            grande(nome)
        else:
            {'controles': controles, 'maquinas': maquinas, 'carpete': carpete, 'cenas': cenas}[nome]()


if __name__ == '__main__':
    principal(sys.argv[1:])
