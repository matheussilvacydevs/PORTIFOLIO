"""As fotos da página, tiradas do modelo de maquina.py.

uso: python foto.py <foto> <saida.png> [largura] [amostras] [fios] [estado]

foto    heroi, heroi_cel (a capa), jogar, jogar_cel (a mesa de jogo) ou maq (um gabinete sozinho)
estado  em maq, o projeto; na mesa de jogo, o controle que a mão mexeu: esq, dir, a, b ou s (start)

Com FAIXAS=4 no ambiente, a foto sai em quatro pedaços, para caber em pouca memória. costura.py junta.
"""

import json
import math
import os
import sys
import time

import bpy

import maquina as mq

VIZINHAS_CAPA = [
    ('silver', -3.55),
    ('rf', -2.72),
    ('onibus', -1.89),
    ('zapdesk', -1.06),
    ('celestia', 1.25),
    ('society', 2.08),
]
VIZINHAS_MESA = [('rf', -2.3), ('onibus', -1.45), ('zapdesk', 1.45), ('silver', 2.3)]
CONTROLES = {
    'esq': {'gy': -0.30},
    'dir': {'gy': 0.30},
    'a': {'apertados': ('a',)},
    'b': {'apertados': ('b',)},
    's': {'apertados': ('s',)},
}
# letreiro de neon: cada algarismo é um tubo dobrado
TRACOS = {
    '2': [(0, 0.78), (0.06, 0.93), (0.22, 1), (0.4, 1), (0.55, 0.92), (0.6, 0.76), (0.56, 0.6), (0.4, 0.42)]
    + [(0.16, 0.2), (0, 0), (0.62, 0)],
    '4': [(0.46, 0), (0.46, 1), (0, 0.32), (0.64, 0.32)],
    '/': [(0, -0.08), (0.42, 1.08)],
    '7': [(0, 1), (0.62, 1), (0.4, 0.55), (0.24, 0)],
}
NEON = {'2': ('#ffb300', 20), '4': ('#ffb300', 20), '/': ('#12e6d2', 20), '7': ('#ff2a6d', 24)}


def letreiro_neon(texto, x, z, altura, y=3.24):
    for letra in texto:
        cor, forca = NEON[letra]
        mq.neon([(x + a * altura, y, z + b * altura) for a, b in TRACOS[letra]], cor, altura * 0.036, forca)
        x += altura * (0.62 if letra == '/' else 0.86)


def salao():
    """Chão com carpete, parede do fundo, teto e as duas linhas de neon."""
    r = 6.8
    carpete = mq.mat('carpete', img='carpete.png', rug=0.95, emite=0.32, relevo=0.5)
    chao = [(-r, -r, 0), (r, -r, 0), (r, r, 0), (-r, r, 0)]
    mq.malha('chao', chao, [(0, 1, 2, 3)], carpete, None, [(0, 0), (8, 0), (8, 8), (0, 8)])
    parede = [(-r, 3.3, 0), (r, 3.3, 0), (r, 3.3, 3.2), (-r, 3.3, 3.2)]
    mq.malha('parede', parede, [(0, 1, 2, 3)], mq.mat('parede', '#1a1238', 0.8))
    teto = [(-r, -r, 3.0), (r, -r, 3.0), (r, r, 3.0), (-r, r, 3.0)]
    mq.malha('teto', teto, [(3, 2, 1, 0)], mq.mat('teto', '#07060f', 0.9))
    mq.neon([(-r, 3.26, 2.42), (r, 3.26, 2.42)], '#ff1f8a', 0.016, 26)
    mq.neon([(-r, 3.26, 2.30), (r, 3.26, 2.30)], '#12e6d2', 0.012, 20)


def capa(deitada, larg, amostras, fios):
    salao()
    e = mq.maquina(
        giro=math.radians(-15), tela='tela-plantao.png', brilho_tela=2.6, brilho_letreiro=1.25, acesos=('s',)
    )
    for ident, x in VIZINHAS_CAPA:
        # a tela branca do Ônibus Manaus precisa de menos luz que as escuras
        vista = 0.62 if ident == 'onibus' else 0.95
        mq.de_projeto(
            ident, loc=(x, 2.75, 0), detalhe=False, brilho_tela=1.3, tela_vista=vista, brilho_letreiro=1.5
        )
    mq.luz('AREA', (-1.5, -2.3, 2.7), 92, '#ffe0bd', 1.1, (0, -0.2, 1.0))
    mq.luz('AREA', (1.9, -0.6, 2.3), 130, '#3a6bff', 0.6, (0.25, 0, 1.1))
    mq.luz('AREA', (-1.6, 0.9, 2.4), 120, '#ff2e9a', 0.6, (-0.25, 0, 1.3))
    for x, cor in ((-3.1, '#8a6bff'), (-1.5, '#ff8ad0'), (1.7, '#8a6bff')):
        mq.luz('AREA', (x, 1.2, 2.85), 34, cor, 1.4, (x, 2.5, 0.9))
    if deitada:
        letreiro_neon('24/7', -0.675, 1.60, 0.245)
        mq.camera((-0.80, -2.95, 1.50), (-0.74, 0, 1.19), 42, (0, -0.15, 1.3), 2.0)
        mq.ajusta(larg, round(larg * 0.625), amostras, fios)
    else:
        letreiro_neon('24/7', 0.03, 2.55, 0.30)
        mq.camera((-0.50, -2.75, 1.52), (0.0, 0, 1.25), 50, (0, -0.15, 1.3), 2.0)
        mq.ajusta(larg, round(larg * 1.3), amostras, fios)
    return e


def mesa(deitada, controle, larg, amostras, fios):
    salao()
    e = mq.maquina(
        tela='tela-plantao.png',
        brilho_tela=2.6,
        brilho_letreiro=1.25,
        acesos=('s',),
        **CONTROLES.get(controle, {}),
    )
    for ident, x in VIZINHAS_MESA:
        mq.de_projeto(ident, loc=(x, 1.7, 0), detalhe=False)
    mq.luz('AREA', (-1.2, -1.9, 2.5), 74, '#ffe6c8', 1.0, (0, -0.25, 1.0))
    mq.luz('AREA', (1.4, -1.4, 2.3), 52, '#5a86ff', 0.8, (0, -0.2, 1.1))
    mq.luz('AREA', (0, -1.0, 2.85), 26, '#ff7ac0', 1.0, (0, -0.3, 0.9))
    # os olhos de quem joga: 1,3 m de distância, 28 graus acima da tela
    angulo, dist, y, z = math.radians(28), 1.3, -0.06, 1.26
    olhos = (0, y - dist * math.cos(angulo), z + dist * math.sin(angulo))
    lente = mq.camera(olhos, (0, y, z), 36, (0, -0.1, 1.2), 7.0).data
    lente.sensor_fit = 'VERTICAL'
    lente.sensor_height = 36
    lente.lens = 36 / (1.02 if deitada else 0.80)
    lente.shift_y = 0 if deitada else -0.13
    mq.ajusta(larg, round(larg / (1.6 if deitada else 0.60)), amostras, fios)
    return e


def gabinete(projeto, larg, amostras, fios):
    mq.de_projeto(projeto, tela_vista=0.8 if projeto == 'onibus' else 1.0, giro=math.radians(-17))
    mq.luz('AREA', (-1.5, -2.3, 2.5), 105, '#ffe8d0', 1.1, (0, -0.2, 1.0))
    mq.luz('AREA', (1.8, -0.7, 2.1), 48, '#6a86ff', 0.6, (0.25, 0, 1.0))
    mq.luz('AREA', (-1.5, 0.9, 2.3), 90, '#ff3aa0', 0.6, (-0.25, 0, 1.2))
    mq.luz('AREA', (0, -2.4, 0.7), 16, '#c8b8ff', 1.2, (0, -0.3, 0.5))
    mq.camera((0, -4.3, 1.42), (0, 0, 0.935), 70)
    mq.ajusta(larg, round(larg * 1.86), amostras, fios)
    cena = bpy.context.scene
    cena.render.film_transparent = True
    cena.render.image_settings.color_mode = 'RGBA'
    cena.world.node_tree.nodes['Background'].inputs[1].default_value = 0.25


def onde_cai(matriz):
    """Em que ponto da foto está cada coisa que a página precisa achar."""
    painel = [(-mq.MEIA, 0), (mq.MEIA, 0), (mq.MEIA, mq.COMP_P), (-mq.MEIA, mq.COMP_P)]

    def ponto(onde, altura):
        return mq.na_foto([mq.no_painel(*onde, altura)], matriz)[0]

    return {
        'tela': mq.na_foto(mq.cantos_tela(), matriz),
        'alavanca': ponto(mq.ALAV, 0.05),
        'a': ponto(mq.BOT_A, 0.008),
        'b': ponto(mq.BOT_B, 0.008),
        'start': ponto(mq.BOT_S, 0.008),
        'painel': mq.na_foto([mq.no_painel(*p) for p in painel], matriz),
    }


def recorta(controle, matriz):
    """Deixa na foto só o pedaço em volta do controle e diz onde ele fica, em fração da foto inteira."""
    r = bpy.context.scene.render
    larg, alt = r.resolution_x, r.resolution_y
    if controle in ('esq', 'dir'):
        centro, meio_x, meio_y, topo = mq.ALAV, 0.085, 0.055, 0.118
    else:
        centro = {'a': mq.BOT_A, 'b': mq.BOT_B, 's': mq.BOT_S}[controle]
        meio_x = meio_y = 0.026 if controle == 's' else 0.046
        topo = 0.012
    caixa = [
        mq.no_painel(centro[0] + dx, centro[1] + dy, h)
        for dx in (-meio_x, meio_x)
        for dy in (-meio_y, meio_y)
        for h in (0, topo)
    ]
    pontos = mq.na_foto(caixa, matriz)
    xs, ys = [x for x, _ in pontos], [1 - y for _, y in pontos]
    x0, x1 = math.floor(min(xs) * larg), math.ceil(max(xs) * larg)
    y0, y1 = math.floor(min(ys) * alt), math.ceil(max(ys) * alt)
    r.use_border = r.use_crop_to_border = True
    r.border_min_x, r.border_max_x = x0 / larg, x1 / larg
    r.border_min_y, r.border_max_y = y0 / alt, y1 / alt
    return {'x': x0 / larg, 'y': 1 - y1 / alt, 'w': (x1 - x0) / larg, 'h': (y1 - y0) / alt}


def salva_em_faixas(base, quantas, sobra=40):
    """Uma faixa de cada vez: limpar o ruído da foto inteira de uma vez pede memória demais."""
    r = bpy.context.scene.render
    alt = r.resolution_y
    r.use_border = r.use_crop_to_border = True
    r.border_min_x, r.border_max_x = 0, 1
    faixas = []
    for i in range(quantas):
        y0 = max(0, round(alt * i / quantas) - sobra)
        y1 = min(alt, round(alt * (i + 1) / quantas) + sobra)
        r.border_min_y, r.border_max_y = 1 - y1 / alt, 1 - y0 / alt
        nome = f'{base}.faixa{i}.png'
        mq.salva(nome)
        faixas.append((y0, y1, os.path.basename(nome)))
    grava(base + '.faixas.json', {'alt': alt, 'larg': r.resolution_x, 'sobra': sobra, 'faixas': faixas})


def grava(caminho, dados):
    with open(caminho, 'w', encoding='utf-8') as f:
        json.dump(dados, f, indent=1)


def principal(foto, saida, larg='640', amostras='24', fios='4', estado=''):
    comeco = time.time()
    base = saida.rsplit('.', 1)[0]
    medidas = int(larg), int(amostras), int(fios)
    deitada = not foto.endswith('_cel')
    mq.limpa()
    if foto == 'maq':
        gabinete(estado, *medidas)
    else:
        e = capa(deitada, *medidas) if foto.startswith('heroi') else mesa(deitada, estado, *medidas)
        bpy.context.view_layer.update()
        matriz = e.matrix_world.copy()
        grava(base + '.json', recorta(estado, matriz) if estado else onde_cai(matriz))
    faixas = int(os.environ.get('FAIXAS', '1'))
    if faixas > 1:
        salva_em_faixas(base, faixas)
    else:
        mq.salva(saida)
    print(foto, estado, 'pronta em', round(time.time() - comeco, 1), 's')


if __name__ == '__main__':
    principal(*sys.argv[1:])
