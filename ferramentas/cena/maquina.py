"""A máquina de fliperama, montada por código no Blender (bpy).

Medidas em metros: x para a direita, y para o fundo, z para cima. Pares soltos, como B0, são (y, z) no perfil.
"""

import math
import os

import bpy
from mathutils import Matrix, Vector

ART = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'saida', 'arte')
MEIA = 0.28  # metade da largura de dentro
ESP = 0.02  # espessura da lateral
B0, B1 = (-0.165, 1.000), (0.0448, 1.5192)  # moldura da tela: baixo, cima
MB, MT = (-0.160, 1.640), (-0.178, 1.840)  # letreiro
C1, C2 = (-0.4465, 0.9554), (-0.455, 0.862)  # painel: frente, queixo
D0, D1 = (-0.300, 0.800), (-0.300, 0.090)  # porta
TELA = (0.19, 0.036, 0.5246)  # meia largura, começo e fim ao longo da moldura
FUNDO_TELA = 0.016


def limpa():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def hexa(h):
    """Cor da web em valores lineares, como o Blender espera."""
    h = h.lstrip('#')
    c = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (1,)


_m = {}


def mat(
    nome,
    cor='#ffffff',
    rug=0.4,
    metal=0.0,
    verniz=0.0,
    img=None,
    emite=0.0,
    cor_luz=None,
    esconde=False,
    base=1.0,
    rug_verniz=0.06,
    relevo=0.0,
    visto=None,
):
    """Material simples.

    img é a textura: dá a cor e, com emite acima de zero, também a luz. esconde faz a câmera não ver a luz, só o
    que ela ilumina. visto troca a força da luz só para a câmera, para a tela acesa não estourar.
    """
    chave = (nome, cor, rug, metal, verniz, img, emite, cor_luz, esconde, base, visto)
    if chave in _m:
        return _m[chave]
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    p = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    p.inputs['Base Color'].default_value = hexa(cor)
    p.inputs['Roughness'].default_value = rug
    p.inputs['Metallic'].default_value = metal
    p.inputs['Coat Weight'].default_value = verniz
    p.inputs['Coat Roughness'].default_value = rug_verniz
    if img:
        t = n.new('ShaderNodeTexImage')
        t.image = bpy.data.images.load(img if os.path.isabs(img) else os.path.join(ART, img), check_existing=True)
        t.interpolation = 'Cubic'
        if base == 1.0:
            l.new(t.outputs['Color'], p.inputs['Base Color'])
        else:
            v = n.new('ShaderNodeHueSaturation')
            v.inputs['Value'].default_value = base
            l.new(t.outputs['Color'], v.inputs['Color'])
            l.new(v.outputs['Color'], p.inputs['Base Color'])
        if emite:
            l.new(t.outputs['Color'], p.inputs['Emission Color'])
    elif emite:
        p.inputs['Emission Color'].default_value = hexa(cor_luz or cor)
    p.inputs['Emission Strength'].default_value = emite
    if (esconde or visto is not None) and emite:
        lp = n.new('ShaderNodeLightPath')
        k = n.new('ShaderNodeMath')
        k.operation = 'MULTIPLY_ADD'
        k.inputs[1].default_value = (0 if esconde else visto) - emite
        k.inputs[2].default_value = emite
        l.new(lp.outputs['Is Camera Ray'], k.inputs[0])
        l.new(k.outputs[0], p.inputs['Emission Strength'])
    if relevo:
        r = n.new('ShaderNodeTexNoise')
        r.inputs['Scale'].default_value = 260
        b = n.new('ShaderNodeBump')
        b.inputs['Strength'].default_value = relevo
        b.inputs['Distance'].default_value = 0.002
        l.new(r.outputs[0], b.inputs['Height'])
        l.new(b.outputs[0], p.inputs['Normal'])
    _m[chave] = m
    return m


def malha(nome, vs, fs, material, pai=None, uvs=None, liso=False, chanfro=0.0, seg=3):
    """Objeto feito de vértices e faces, com textura, chanfro e sombreado liso quando pedidos."""
    me = bpy.data.meshes.new(nome)
    me.from_pydata([tuple(v) for v in vs], [], fs)
    me.validate()
    me.update()
    if uvs:
        c = me.uv_layers.new(name='uv')
        for f in me.polygons:
            for li in f.loop_indices:
                c.data[li].uv = uvs[me.loops[li].vertex_index]
    o = bpy.data.objects.new(nome, me)
    bpy.context.scene.collection.objects.link(o)
    if material:
        me.materials.append(material)
    if pai:
        o.parent = pai
    if liso:
        for f in me.polygons:
            f.use_smooth = True
    if chanfro:
        b = o.modifiers.new('c', 'BEVEL')
        b.width = chanfro
        b.segments = seg
        b.limit_method = 'ANGLE'
        b.angle_limit = math.radians(40)
        for f in me.polygons:
            f.use_smooth = True
        w = o.modifiers.new('n', 'WEIGHTED_NORMAL')
        w.keep_sharp = True
    return o


def faixa(nome, a, b, x0, x1, material, pai, uv=(0, 0, 1, 1)):
    """Retângulo entre a linha a (y,z) embaixo e a linha b em cima, olhando pra frente (-y)."""
    u0, v0, u1, v1 = uv
    return malha(
        nome,
        [(x0, *a), (x1, *a), (x1, *b), (x0, *b)],
        [(0, 1, 2, 3)],
        material,
        pai,
        [(u0, v0), (u1, v0), (u1, v1), (u0, v1)],
    )


def arredonda(pts, raios, n=7):
    """Troca cada quina do contorno por um arco com o raio pedido."""
    s = []
    for i, p in enumerate(pts):
        a, b = Vector(pts[i - 1]), Vector(pts[(i + 1) % len(pts)])
        p = Vector(p)
        u, v = (a - p).normalized(), (b - p).normalized()
        ang = math.acos(max(-1, min(1, u.dot(v))))
        r = raios[i]
        d = min(r / math.tan(ang / 2), 0.45 * (a - p).length, 0.45 * (b - p).length)
        r = d * math.tan(ang / 2)
        c = p + (u + v).normalized() * (r / math.sin(ang / 2))
        q0, q1 = p + u * d - c, p + v * d - c
        t = math.atan2(q0.x * q1.y - q0.y * q1.x, q0.dot(q1))
        for k in range(n + 1):
            g = t * k / n
            s.append((c.x + q0.x * math.cos(g) - q0.y * math.sin(g), c.y + q0.x * math.sin(g) + q0.y * math.cos(g)))
    return s


# o contorno da lateral, visto de lado, e o raio de cada quina
PERFIL = [
    (0.40, 0),
    (-0.325, 0),
    (-0.325, 0.785),
    (-0.482, 0.845),
    (-0.482, 0.988),
    (-0.200, 1.034),
    (0.008, 1.514),
    (-0.186, 1.628),
    (-0.210, 1.866),
    (0.24, 1.866),
    (0.40, 1.70),
]
RAIOS = [0.01, 0.02, 0.06, 0.035, 0.04, 0.04, 0.035, 0.03, 0.03, 0.05, 0.05]


def tubo(nome, pts, r, material, pai, fecha=False, res=4):
    """Tubo que passa pelos pontos: serve para o filete da lateral e para o neon."""
    c = bpy.data.curves.new(nome, 'CURVE')
    c.dimensions = '3D'
    c.bevel_depth = r
    c.bevel_resolution = res
    c.use_fill_caps = True
    s = c.splines.new('POLY')
    s.points.add(len(pts) - 1)
    for q, p in zip(s.points, pts):
        q.co = (*p, 1)
    s.use_cyclic_u = fecha
    c.materials.append(material)
    o = bpy.data.objects.new(nome, c)
    bpy.context.scene.collection.objects.link(o)
    o.parent = pai
    return o


def torno(nome, perfil, material, pai, n=48, matriz=None):
    """Gira um perfil (raio, altura) em volta do eixo z."""
    vs, fs = [], []
    m = len(perfil)
    for i in range(n):
        a = 2 * math.pi * i / n
        for r, h in perfil:
            vs.append((r * math.cos(a), r * math.sin(a), h))
    for i in range(n):
        for k in range(m - 1):
            a, b = i * m + k, ((i + 1) % n) * m + k
            fs.append((a, b, b + 1, a + 1))
    o = malha(nome, vs, fs, material, pai, liso=True)
    if matriz is not None:
        o.matrix_local = matriz
    s = o.modifiers.new('e', 'EDGE_SPLIT')
    s.split_angle = math.radians(50)
    return o


def entre(a, b, t):
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)


COMP_M = math.dist(B0, B1)
COMP_P = math.dist(B0, C1)
T_M = ((B1[0] - B0[0]) / COMP_M, (B1[1] - B0[1]) / COMP_M)
N_M = (-T_M[1], T_M[0])  # ao longo da moldura e para fora dela (y,z)
T_P = ((C1[0] - B0[0]) / COMP_P, (C1[1] - B0[1]) / COMP_P)
N_P = (T_P[1], -T_P[0])
if N_P[1] < 0:
    N_P = (-N_P[0], -N_P[1])


def na_moldura(x, s, fora=0.0):
    return Vector((x, B0[0] + T_M[0] * s + N_M[0] * fora, B0[1] + T_M[1] * s + N_M[1] * fora))


def no_painel(x, u, fora=0.0):
    return Vector((x, B0[0] + T_P[0] * u + N_P[0] * fora, B0[1] + T_P[1] * u + N_P[1] * fora))


def base_painel(x, u):
    """Matriz com o z apontando para fora do painel."""
    z = Vector((0, *N_P))
    X = Vector((1, 0, 0))
    y = z.cross(X)
    m = Matrix((X, y, z)).transposed().to_4x4()
    m.translation = no_painel(x, u)
    return m


ALAV, BOT_A, BOT_B, BOT_S = (-0.12, 0.150), (0.055, 0.172), (0.150, 0.128), (-0.005, 0.055)


def cantos_tela():
    w, a, b = TELA
    f = -FUNDO_TELA
    return [
        na_moldura(-w, b, f),
        na_moldura(w, b, f),
        na_moldura(w, a, f),
        na_moldura(-w, a, f),
    ]  # cima-esq, cima-dir, baixo-dir, baixo-esq


def alavanca(pai, gira_x=0.0, gira_y=0.0, cor='#e3102c'):
    m = base_painel(*ALAV)
    e = bpy.data.objects.new('alavanca', None)
    bpy.context.scene.collection.objects.link(e)
    e.parent = pai
    torno(
        'disco',
        [(0, 0.0032), (0.021, 0.0032), (0.0235, 0.002), (0.0235, 0.0)],
        mat('preto_liso', '#0a0a0c', 0.28),
        pai,
        matriz=m,
    )
    e.matrix_local = (
        m @ Matrix.Translation((0, 0, -0.022)) @ Matrix.Rotation(gira_y, 4, 'Y') @ Matrix.Rotation(gira_x, 4, 'X')
    )
    torno(
        'haste', [(0.0052, 0), (0.0052, 0.066), (0.0082, 0.067), (0.0082, 0.072)], mat('aco', '#c9ccd4', 0.18, 1.0), e
    )
    r = 0.0225
    pts = [(r * math.sin(t), 0.0905 - r * math.cos(t)) for t in [math.pi * k / 28 for k in range(3, 29)]]
    torno('bola', pts, mat('bola', cor, 0.12, 0, 1.0), e)
    return e


def botao(pai, onde, cor, r=0.027, apertado=False, luz=0.0, nome='botao'):
    m = base_painel(*onde)
    d = -0.0042 if apertado else 0.0
    aro = [
        (r * 1.24, 0),
        (r * 1.24, 0.004),
        (r * 1.17, 0.0068),
        (r * 1.03, 0.0068),
        (r * 0.985, 0.0045),
        (r * 0.985, -0.004),
    ]
    torno(nome + '_aro', aro, mat('aro' + cor, cor, 0.22, 0, 0.7), pai, matriz=m)
    h = 0.0115 + d
    q = [
        (0, h - 0.0022),
        (r * 0.35, h - 0.0019),
        (r * 0.7, h - 0.0006),
        (r * 0.86, h),
        (r * 0.93, h - 0.0008),
        (r * 0.965, h - 0.003),
        (r * 0.965, -0.004),
    ]
    torno(nome, q, mat('topo' + cor + str(luz), cor, 0.2, 0, 0.8, emite=luz, cor_luz=cor), pai, matriz=m)


def maquina(
    ident='plantao',
    cor='#c8102a',
    filete='#ffc400',
    letreiro='letreiro.png',
    tela='tela-plantao.png',
    lado='lateral.png',
    loc=(0, 0, 0),
    giro=0.0,
    controles=True,
    brilho_tela=2.2,
    esconde_tela=False,
    tela_vista=1.05,
    brilho_letreiro=2.6,
    painel='painel.png',
    moldura='moldura.png',
    gx=0.0,
    gy=0.0,
    apertados=(),
    acesos=(),
    cor_botoes=('#ffc400', '#1f5bff'),
    detalhe=True,
):
    e = bpy.data.objects.new(ident, None)
    bpy.context.scene.collection.objects.link(e)
    e.location = loc
    e.rotation_euler = (0, 0, giro)
    corpo = mat('corpo' + cor, cor, 0.36, 0, 0.35, rug_verniz=0.12)
    preto = mat('preto', '#0b0b0f', 0.42, 0, 0.2)
    L = MEIA
    # laterais: miolo pintado, arte por fora e filete na borda
    P = arredonda(PERFIL, RAIOS)
    for s in (-1, 1):
        x0, x1 = s * L, s * (L + ESP)
        n = len(P)
        vs = [(x0, *p) for p in P] + [(x1, *p) for p in P]
        fs = [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [
            (i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)
        ]
        malha('lateral', vs, fs, corpo, e)
        if lado:
            uv = [((-p[0] + 0.40) / 0.90 if s < 0 else (p[0] + 0.49) / 0.90, p[1] / 1.90) for p in P]
            malha(
                'arte',
                [(s * (L + ESP + 0.0006), *p) for p in P],
                [tuple(range(n))],
                mat('arte' + lado, img=lado, rug=0.34, verniz=0.35),
                e,
                uv,
            )
        tubo(
            'filete',
            [(s * (L + ESP / 2), *p) for p in P],
            ESP / 2 + 0.0012,
            mat('filete' + filete, filete, 0.3, 0, 0.4),
            e,
            True,
        )
    # letreiro: caixa acesa com cantoneiras
    faixa(
        'letreiro',
        entre(MB, MT, 0.03),
        entre(MB, MT, 0.97),
        -L,
        L,
        mat('letreiro' + letreiro, img=letreiro, rug=0.25, verniz=1.0, emite=brilho_letreiro, base=0.25),
        e,
    )
    for t0, t1 in ((-0.05, 0.035), (0.965, 1.05)):
        a, b = entre(MB, MT, t0), entre(MB, MT, t1)
        malha(
            'cantoneira',
            [
                (-L, a[0] - 0.007, a[1]),
                (L, a[0] - 0.007, a[1]),
                (L, b[0] - 0.007, b[1]),
                (-L, b[0] - 0.007, b[1]),
                (-L, a[0] + 0.02, a[1]),
                (L, a[0] + 0.02, a[1]),
                (L, b[0] + 0.02, b[1]),
                (-L, b[0] + 0.02, b[1]),
            ],
            [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (3, 2, 6, 7)],
            preto,
            e,
            chanfro=0.002,
        )
    faixa('teto', (MT[0], 1.85), (0.40, 1.85), -L, L, corpo, e)
    faixa('fundo', (0.395, 0), (0.395, 1.70), -L, L, preto, e)
    faixa('tampa', (0.24, 1.85), (0.395, 1.70), -L, L, corpo, e)
    # alto-falantes, no teto em cima da tela
    faixa('soffit', B1, MB, -L, L, preto, e)
    if detalhe:
        for cx in (-0.15, 0.15):
            for i in range(-4, 5):
                for j in range(-2, 3):
                    if (i / 4.6) ** 2 + (j / 2.6) ** 2 > 1:
                        continue
                    t = 0.5 + j * 0.115
                    c = entre(B1, MB, t)
                    malha(
                        'furo',
                        [
                            (
                                cx + i * 0.013 + 0.0042 * math.cos(a),
                                c[0] - 0.0009 + 0.0042 * math.sin(a) * -0.86,
                                c[1] - 0.0009 + 0.0042 * math.sin(a) * 0.5,
                            )
                            for a in [k * math.pi / 5 for k in range(10)]
                        ],
                        [tuple(range(10))],
                        mat('furo', '#000000', 0.9),
                        e,
                    )
    # moldura com o buraco da tela, o rebaixo e o vidro
    w, a, b = TELA
    mm = mat('moldura' + moldura, img=moldura, rug=0.3, verniz=1.0)

    def pm(x, s, f=0.0):
        return na_moldura(x, s, f)

    def uvm(x, s):
        return ((x + L) / (2 * L), s / COMP_M)

    for q in (
        [(-L, 0), (L, 0), (L, a), (-L, a)],
        [(-L, b), (L, b), (L, COMP_M), (-L, COMP_M)],
        [(-L, a), (-w, a), (-w, b), (-L, b)],
        [(w, a), (L, a), (L, b), (w, b)],
    ):
        malha('moldura', [pm(*c) for c in q], [(0, 1, 2, 3)], mm, e, [uvm(*c) for c in q])
    f = -FUNDO_TELA
    k = 0.006
    q = [(-w, a), (w, a), (w, b), (-w, b)]
    r = [(-w + k, a + k), (w - k, a + k), (w - k, b - k), (-w + k, b - k)]
    malha(
        'rebaixo',
        [pm(*c) for c in q] + [pm(*c, f) for c in r],
        [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)],
        mat('rebaixo', '#050507', 0.35, 0, 0.3),
        e,
    )
    n = 20
    vs, uv, fs = [], [], []
    for j in range(n + 1):
        for i in range(n + 1):
            u, v = i / n, j / n
            bojo = 0.010 * (1 - ((2 * u - 1) ** 2 * 0.55 + (2 * v - 1) ** 2 * 0.45))
            vs.append(pm(-w + 2 * w * u, a + (b - a) * v, f - 0.010 + bojo))
            uv.append((u, v))
    for j in range(n):
        for i in range(n):
            fs.append((j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i))
    mt = (
        mat(
            'tela' + str(tela) + str(esconde_tela),
            cor='#050506',
            img=tela,
            rug=0.07,
            verniz=1.0,
            emite=brilho_tela,
            esconde=esconde_tela,
            visto=None if esconde_tela else tela_vista,
            base=0.02,
            rug_verniz=0.03,
        )
        if tela
        else mat('tela_apagada', '#060608', 0.07, 0, 1.0, rug_verniz=0.03)
    )
    malha('tela', vs, fs, mt, e, uv, liso=True)
    # painel de controles
    malha(
        'painel',
        [no_painel(-L, COMP_P), no_painel(L, COMP_P), no_painel(L, 0), no_painel(-L, 0)],
        [(0, 1, 2, 3)],
        mat('painel' + painel, img=painel, rug=0.27, verniz=0.9, rug_verniz=0.08),
        e,
        [(0, 0), (1, 0), (1, 1), (0, 1)],
    )
    faixa('queixo', C2, C1, -L, L, preto, e)
    faixa('baixo', D0, C2, -L, L, preto, e)
    if detalhe:
        for x in (-0.262, 0.262):
            for u in (0.016, 0.268):
                torno(
                    'parafuso',
                    [(0, 0.0032), (0.003, 0.0032), (0.0052, 0.0018), (0.0058, 0)],
                    mat('aco', '#c9ccd4', 0.18, 1.0),
                    e,
                    20,
                    base_painel(x, u),
                )
    if controles:
        alavanca(e, gx, gy)
        botao(e, BOT_A, cor_botoes[0], apertado='a' in apertados, luz=0.9 if 'a' in acesos else 0.0)
        botao(e, BOT_B, cor_botoes[1], apertado='b' in apertados, luz=0.9 if 'b' in acesos else 0.0)
        botao(e, BOT_S, '#f4f1ea', 0.0135, 's' in apertados, 0.55 if 's' in acesos else 0.12)
    # porta das fichas
    faixa('porta', D1, D0, -L, L, corpo, e)
    faixa('rodape', (-0.26, 0), (-0.26, 0.09), -L, L, preto, e)
    if detalhe:
        y = D0[0]
        cx, cz, W, H = 0, 0.46, 0.15, 0.19
        malha(
            'chapa',
            [
                (cx - W, y - 0.012, cz - H),
                (cx + W, y - 0.012, cz - H),
                (cx + W, y - 0.012, cz + H),
                (cx - W, y - 0.012, cz + H),
                (cx - W, y, cz - H),
                (cx + W, y, cz - H),
                (cx + W, y, cz + H),
                (cx - W, y, cz + H),
            ],
            [(0, 1, 2, 3), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)],
            mat('ferro', '#16161a', 0.5, 0.6, relevo=0.25),
            e,
            chanfro=0.003,
        )
        for sx in (-0.062, 0.062):
            malha(
                'ficheiro',
                [
                    (sx - 0.034, y - 0.026, cz + 0.03),
                    (sx + 0.034, y - 0.026, cz + 0.03),
                    (sx + 0.034, y - 0.026, cz + 0.135),
                    (sx - 0.034, y - 0.026, cz + 0.135),
                    (sx - 0.038, y - 0.01, cz + 0.026),
                    (sx + 0.038, y - 0.01, cz + 0.026),
                    (sx + 0.038, y - 0.01, cz + 0.139),
                    (sx - 0.038, y - 0.01, cz + 0.139),
                ],
                [(0, 1, 2, 3), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)],
                mat('luz_ficha', '#ff3a1f', 0.3, 0, 0.6, emite=1.6),
                e,
                chanfro=0.003,
            )
            malha(
                'fenda',
                [
                    (sx - 0.0025, y - 0.0275, cz + 0.07),
                    (sx + 0.0025, y - 0.0275, cz + 0.07),
                    (sx + 0.0025, y - 0.0275, cz + 0.115),
                    (sx - 0.0025, y - 0.0275, cz + 0.115),
                ],
                [(0, 1, 2, 3)],
                mat('furo', '#000000', 0.9),
                e,
            )
            malha(
                'devolve',
                [
                    (sx - 0.03, y - 0.016, cz - 0.12),
                    (sx + 0.03, y - 0.016, cz - 0.12),
                    (sx + 0.03, y - 0.016, cz - 0.06),
                    (sx - 0.03, y - 0.016, cz - 0.06),
                ],
                [(0, 1, 2, 3)],
                mat('furo', '#000000', 0.9),
                e,
            )
    return e


PROJETOS = {
    'onibus': dict(cor='#f07a10', filete='#16162a', cor_botoes=('#e02a12', '#ffffff')),
    'zapdesk': dict(cor='#0a7d54', filete='#eaff5a', cor_botoes=('#eaff5a', '#ffffff')),
    'silver': dict(cor='#5a22c8', filete='#ff5ac8', cor_botoes=('#ff4fc0', '#7af0ff')),
    'rf': dict(cor='#10264f', filete='#ffb52a', cor_botoes=('#ffb52a', '#ffffff')),
    'celestia': dict(cor='#2a7bf0', filete='#ff6ab4', cor_botoes=('#ff2e8e', '#ffffff')),
    'society': dict(cor='#0c4f63', filete='#ff7a1a', cor_botoes=('#ff7a1a', '#5dffb0')),
}


def de_projeto(k, **mais):
    d = dict(PROJETOS[k])
    d.update(letreiro=f'letreiro-{k}.png', tela=f'tela-{k}.png', lado=None)
    d.update(mais)
    return maquina(k, **d)


def neon(pts, cor, r=0.011, forca=14.0):
    return tubo('neon', pts, r, mat('neon' + cor + str(forca), '#ffffff', 0.4, emite=forca, cor_luz=cor), None)


def luz(tipo, loc, forca, cor='#ffffff', tam=1.0, alvo=None, ty=None):
    d = bpy.data.lights.new('luz', tipo)
    d.energy = forca
    d.color = hexa(cor)[:3]
    if tipo == 'AREA':
        d.size = tam
        if ty:
            d.shape = 'RECTANGLE'
            d.size_y = ty
    o = bpy.data.objects.new('luz', d)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    o.visible_glossy = False
    if alvo is not None:
        o.rotation_euler = (Vector(alvo) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


def camera(loc, alvo, lente=50.0, foco=None, f=2.8, dx=0.0, dy=0.0, giro=0.0):
    c = bpy.data.cameras.new('cam')
    c.lens = lente
    c.sensor_width = 36
    c.shift_x = dx
    c.shift_y = dy
    c.clip_start = 0.02
    o = bpy.data.objects.new('cam', c)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(alvo) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    if foco is not None:
        c.dof.use_dof = True
        c.dof.focus_distance = (Vector(foco) - Vector(loc)).length
        c.dof.aperture_fstop = f
        c.dof.aperture_blades = 0
    bpy.context.scene.camera = o
    return o


def ajusta(larg, alt, amostras=64, fios=4, exposicao=0.0, recorte=None):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    c = s.cycles
    c.device = 'CPU'
    c.samples = amostras
    c.use_denoising = True
    c.use_adaptive_sampling = True
    c.adaptive_threshold = 0.02
    c.max_bounces = 7
    c.diffuse_bounces = 3
    c.glossy_bounces = 4
    c.sample_clamp_indirect = 6
    c.caustics_reflective = False
    c.caustics_refractive = False
    s.render.threads_mode = 'FIXED'
    s.render.threads = fios
    s.render.resolution_x = larg
    s.render.resolution_y = alt
    s.render.resolution_percentage = 100
    s.view_settings.view_transform = 'Khronos PBR Neutral'
    s.view_settings.exposure = exposicao
    if recorte:
        s.render.use_border = True
        s.render.use_crop_to_border = True
        s.render.border_min_x, s.render.border_min_y, s.render.border_max_x, s.render.border_max_y = recorte
    w = bpy.data.worlds.new('mundo')
    s.world = w
    w.use_nodes = True
    b = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
    b.inputs[0].default_value = hexa('#1a1030')
    b.inputs[1].default_value = 0.10


def salva(caminho):
    s = bpy.context.scene
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_depth = '8'
    s.render.filepath = os.path.abspath(caminho)
    bpy.ops.render.render(write_still=True)


def na_foto(pontos, matriz=None):
    """Onde cada ponto do mundo cai na foto: (x, y) de 0 a 1, com y para baixo."""
    from bpy_extras.object_utils import world_to_camera_view as v

    s = bpy.context.scene
    bpy.context.view_layer.update()
    r = []
    for p in pontos:
        q = v(s, s.camera, matriz @ p if matriz else p)
        r.append((round(q.x, 6), round(1 - q.y, 6)))
    return r
