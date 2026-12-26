# Transforma os pontos da letra do jogo numa fonte WOFF2.
# uso: node gera.mjs | python gera.py ../../public/plantao.woff2    (precisa de fonttools e brotli)
import json, sys
from collections import defaultdict
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

P = 128          # cada ponto da grade; a letra tem 8 de largura e o corpo 8 + espaço para os acentos
UPM = 8 * P


def contornos(pontos):
    """Segue a borda dos pontos acesos, para vizinhos virarem uma forma só."""
    cheio = {tuple(p) for p in pontos}
    sai = defaultdict(list)
    for x, y in cheio:
        for (a, b, dx, dy) in (((x, y), (x + 1, y), 0, -1), ((x + 1, y), (x + 1, y + 1), 1, 0), ((x + 1, y + 1), (x, y + 1), 0, 1), ((x, y + 1), (x, y), -1, 0)):
            if (x + dx, y + dy) not in cheio:
                sai[a].append(b)
    formas = []
    while sai:
        a = next(iter(sai)); forma = [a]; antes = None; aqui = a
        while True:
            opcoes = sai[aqui]
            # numa quina em que dois pontos só se tocam, vira para a direita e mantém as formas separadas
            if len(opcoes) > 1 and antes:
                d = (aqui[0] - antes[0], aqui[1] - antes[1])
                opcoes.sort(key=lambda b: -(d[0] * (b[1] - aqui[1]) - d[1] * (b[0] - aqui[0])))
            b = opcoes.pop(0)
            if not opcoes: del sai[aqui]
            antes, aqui = aqui, b
            if b == a: break
            forma.append(b)
        n = len(forma)
        formas.append([p for i, p in enumerate(forma) if not ((forma[i - 1][0] == p[0] == forma[(i + 1) % n][0]) or (forma[i - 1][1] == p[1] == forma[(i + 1) % n][1]))])
    return formas


letras = json.load(sys.stdin)
nomes = ['.notdef'] + [f'u{ord(c):04X}' for c in letras]
glifos, mapa, larg = {}, {}, {}
caneta = TTGlyphPen(None)
for a, b in (((0, 0), (6 * P, 7 * P)),):
    caneta.moveTo((a[0], a[1])); caneta.lineTo((a[0], b[1])); caneta.lineTo((b[0], b[1])); caneta.lineTo((b[0], a[1])); caneta.closePath()
glifos['.notdef'] = caneta.glyph(); larg['.notdef'] = (8 * P, 0)
for c, pts in letras.items():
    n = f'u{ord(c):04X}'; caneta = TTGlyphPen(None)
    for f in contornos(pts):
        q = [(x * P, (7 - y) * P) for x, y in f]
        caneta.moveTo(q[0])
        for p in q[1:]: caneta.lineTo(p)
        caneta.closePath()
    glifos[n] = caneta.glyph(); mapa[ord(c)] = n; larg[n] = (8 * P, min((x for x, _ in pts), default=0) * P)
f = FontBuilder(UPM, isTTF=True)
f.setupGlyphOrder(nomes); f.setupCharacterMap(mapa); f.setupGlyf(glifos); f.setupHorizontalMetrics(larg)
f.setupHorizontalHeader(ascent=10 * P, descent=-2 * P)
f.setupNameTable({'familyName': 'Plantao', 'styleName': 'Regular'})
f.setupOS2(sTypoAscender=10 * P, sTypoDescender=-2 * P, sTypoLineGap=0, usWinAscent=10 * P, usWinDescent=2 * P, sCapHeight=7 * P, sxHeight=7 * P)
f.setupPost(isFixedPitch=1)
f.font.flavor = 'woff2'; f.save(sys.argv[1]); print(len(letras), 'letras em', sys.argv[1])
