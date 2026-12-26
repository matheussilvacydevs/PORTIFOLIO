// Os retratos dos dez chefes. Cada um é desenhado em volta do próprio centro, com retângulos, linhas e discos.
import { disco, folha, linha, nuvem, poe, type Pincel } from './arte.ts';
import { bravo } from './chefes.ts';
import { escreve } from './fonte.ts';
import { CHAO, LARG, type Chefe, type TipoChefe } from './motor.ts';

const NOITE = '#0b0630';

/** Lápis que conta a partir do centro do chefe. */
type Lapis = {
  c: Pincel;
  R: (cor: string, x: number, y: number, w: number, h: number) => void;
  L: (cor: string, x0: number, y0: number, x1: number, y1: number, grosso?: number) => void;
  D: (cor: string, x: number, y: number, r: number) => void;
  T: (texto: string, x: number, y: number, cor: string, escala?: number) => void;
};
function lapis(c: Pincel, x: number, y: number): Lapis {
  x = Math.round(x);
  y = Math.round(y);
  return {
    c,
    R(cor, a, b, w, h) {
      c.fillStyle = cor;
      c.fillRect(Math.round(x + a), Math.round(y + b), Math.round(w), Math.round(h));
    },
    L(cor, x0, y0, x1, y1, grosso = 1) {
      for (let g = 0; g < grosso; g++) linha(c, x + x0 + g, y + y0, x + x1 + g, y + y1, cor);
    },
    D: (cor, a, b, r) => disco(c, x + a, y + b, r, cor),
    T: (texto, a, b, cor, escala = 1) => escreve(c, texto, x + a + 0.5, y + b, cor, { meio: true, escala }),
  };
}

/** Par de olhos bravos: a pálpebra desce para o lado de dentro. */
function olhos({ R }: Lapis, y: number, vao: number, w: number, h: number, cor: string, t: number, palpebra: string = NOITE) {
  const olha = Math.round(Math.sin(t * 2.2) * 2);
  for (const s of [-1, 1]) {
    const x = s < 0 ? -vao - w : vao;
    R(cor, x, y, w, h);
    R(NOITE, x + (w >> 1) - 1 + olha, y + h - 4, 3, 3);
    R('#ffffff', x + (w >> 1) + olha, y + h - 4, 1, 1);
    for (let i = 0; i < w; i++) R(palpebra, x + i, y - 1, 1, 1 + Math.round(((s < 0 ? i : w - 1 - i) / (w - 1)) * h * 0.62));
  }
}

/** Fileira de dentes para cima e para baixo. */
function dentes({ R }: Lapis, x: number, y: number, w: number, h: number, cor = '#ffffff') {
  R(NOITE, x, y, w, h);
  for (let i = 0; i < w; i++) {
    const d = Math.abs(((i + 2) % 6) - 3);
    if (d) R(cor, x + i, y, 1, Math.min(h / 2, d));
    const q = Math.abs(((i + 5) % 6) - 3);
    if (q) R(cor, x + i, y + h - Math.min(h / 2, q), 1, Math.min(h / 2, q));
  }
}

const fumaca = ({ D }: Lapis, x: number, y: number, t: number, cor = 'rgba(80,70,110,.7)') => {
  for (let i = 0; i < 3; i++) {
    const f = (t * 0.9 + i / 3) % 1;
    D(cor, x + Math.sin(f * 5 + i) * 3, y - f * 16, 3.4 - f * 2.4);
  }
};

type Desenho = (l: Lapis, b: Chefe, t: number, nome: string) => void;
const RETRATO: Record<TipoChefe, Desenho> = {
  /** Ônibus de uma linha que não existe. A grade da frente é a boca. */
  linha404(l, b, t) {
    const { R, D, T, L } = l;
    const brava = bravo(b);
    const abre = b.modo === 1 ? Math.max(0, Math.min(1, b.relogio * 6, (1.7 - b.relogio) * 6)) : 0;
    // um brilho de assombração em volta
    for (let i = 0; i < 9; i++) {
      const f = (t * 0.8 + i * 0.37) % 1;
      R(`rgba(99,255,170,${0.5 * (1 - f)})`, -30 + ((i * 23) % 60), 20 - f * 54, 2, 4);
    }
    for (const s of [-1, 1]) {
      R(NOITE, s * 31 - 3, -15, 7, 13);
      R('#4a5278', s * 31 - 2, -14, 5, 11);
      R('#9fe8ff', s * 31 - 1, -13, 2, 6);
    }
    R(NOITE, -28, -23, 57, 43);
    R(brava ? '#e0601a' : '#f2b21c', -27, -22, 55, 41);
    R(brava ? '#ff9a4a' : '#ffe58a', -27, -22, 55, 2);
    R(brava ? '#9c3408' : '#b8740c', 25, -20, 3, 39);
    R('#0d6a3c', -27, 4, 55, 5);
    R('#3fdc4a', -27, 4, 55, 1);
    // letreiro
    R(NOITE, -20, -22, 41, 11);
    T(brava && Math.floor(t * 7) % 5 === 0 ? 'ERRO' : '404', 0, -20, Math.floor(t * 11) % 9 ? '#ff9a1f' : '#7a3a0a');
    // para-brisa com os olhos dentro
    R(NOITE, -25, -10, 51, 14);
    R('#18225c', -24, -9, 49, 12);
    for (let i = 0; i < 5; i++) R('#33479c', 8 + i, -9 + i * 2, 5, 2);
    R(NOITE, 0, -10, 1, 14);
    olhos(l, -8, 4, 15, 9, brava ? '#ff4a3a' : '#d9ff5c', t, '#18225c');
    // faróis e boca
    for (const s of [-1, 1]) {
      D(NOITE, s * 21, 14, 4.4);
      D(Math.floor(t * 5) % 7 || !brava ? '#ffe84a' : '#7a5a1a', s * 21, 14, 3.2);
      D('#ffffff', s * 21 - 1, 13, 1);
    }
    R(NOITE, -29, 19, 59, 6);
    R('#aab2cc', -28, 20, 57, 4);
    R('#e8ecff', -28, 20, 57, 1);
    dentes(l, -14, 9, 29, 9 + abre * 8);
    for (const s of [-1, 1]) R(NOITE, s < 0 ? -25 : 15, 25, 11, 4);
    if (brava) {
      L(NOITE, -18, -10, -12, -2);
      L('#9fe8ff', -17, -10, -11, -2);
      fumaca(l, 22, -24, t);
    }
  },

  /** Oito conversas em fila. A da frente é a mais brava. */
  fila({ c }, b, t) {
    for (let k = b.partes.length - 1; k >= 0; k--) {
      const p = b.partes[k];
      const l = lapis(c, p.x, p.y);
      const cor = p.pisca > 0 ? ['#ffffff', '#ffffff', '#ffffff'] : k % 2 ? ['#f4fff6', '#ffffff', '#a8d8b8'] : ['#3fdc4a', '#a4f4a8', '#12864e'];
      const [w, h] = k ? [10, 8] : [13, 11];
      l.R(NOITE, -w, -h - 1, 2 * w + 1, 2 * h + 1);
      l.R(NOITE, -w - 1, -h, 2 * w + 3, 2 * h - 1);
      l.R(cor[0], -w, -h, 2 * w + 1, 2 * h - 1);
      l.R(cor[1], -w + 1, -h, 2 * w - 1, 1);
      l.R(cor[2], -w + 1, h - 2, 2 * w - 1, 1);
      for (let i = 0; i < 4; i++) l.R(i ? cor[2] : NOITE, -w + 4 + (i >> 1), h - 1 + i, 5 - i, 1);
      if (k) {
        // digitando...
        for (let i = -1; i < 2; i++) l.R(k % 2 ? '#12864e' : NOITE, i * 5 - 1, -1 - (Math.floor(t * 7 + k) % 4 === i + 1 ? 2 : 0), 3, 3);
      } else {
        olhos(l, -7, 2, 7, 7, '#ffffff', t, NOITE);
        dentes(l, -6, 3, 13, 5);
      }
      l.D(NOITE, w - 1, -h, 5);
      l.D('#e3172f', w - 1, -h, 4);
      l.T(String(k + 1), w - 0.5, -h - 3, '#ffffff');
    }
  },

  /** Mensagem apagada que ainda assombra o grupo. */
  ghost(l, b, t) {
    const { R, D } = l;
    const brava = bravo(b);
    const sobe = Math.round(Math.sin(t * 2.4) * 2);
    const coluna = (d: number, folga: number) => {
      const topo = -Math.sqrt(Math.max(0, (22 + folga) ** 2 - d * d)) + sobe - 2;
      return [topo, 17 + folga + Math.sin(d * 0.42 + t * 6) * 3.4 + sobe] as const;
    };
    for (let d = -23; d <= 23; d++) {
      const [a, z] = coluna(d, 1);
      R(NOITE, d, a, 1, z - a);
    }
    for (let d = -21; d <= 21; d++) {
      const [a, z] = coluna(d, -1);
      R(d > 14 ? '#6fb0e4' : d > 6 ? '#b4e4fa' : '#f4fdff', d, a, 1, z - a);
      if (d < -12) R('#ffffff', d, a + 2, 1, 5);
    }
    for (const s of [-1, 1]) {
      const m = Math.round(Math.sin(t * 3 + s) * 3);
      D(NOITE, s * 25, 4 + m + sobe, 5.4);
      D(s < 0 ? '#f4fdff' : '#b4e4fa', s * 25, 4 + m + sobe, 4);
    }
    for (const s of [-1, 1]) {
      for (let y = -6; y <= 6; y++) {
        const w = Math.round(Math.sqrt(36 - y * y) * 0.75);
        R(NOITE, s * 8 - w, -7 + y + sobe, 2 * w + 1, 1);
      }
      const p = Math.round(Math.sin(t * 1.7) * 1.4);
      R(brava ? '#ff2a4a' : '#7af0ff', s * 8 - 1 + p, -8 + sobe, 3, 5);
      R('#ffffff', s * 8 - 1 + p, -8 + sobe, 1, 2);
      if (brava) for (let i = 0; i < 9; i++) R('#f4fdff', s * 8 - 4 + i, -14 + sobe, 1, 1 + Math.round((s < 0 ? i : 8 - i) * 0.7));
    }
    // a boca abre na hora do golpe
    const grita = b.solta < 0.35 || b.solta > 0.9;
    if (grita) dentes(l, -6, 3 + sobe, 13, 8);
    else R(NOITE, -5, 5 + sobe, 11, 2);
  },

  /** Carrinho de compras da promoção, com rodinhas pegando fogo. */
  carrinho(l, b, t) {
    const { R, D, T, L } = l;
    const s = b.vx < 0 ? -1 : 1;
    const brava = bravo(b);
    const corre = Math.abs(b.vx) > 100;
    const F = (cor: string, x: number, y: number, w: number, h: number) => R(cor, s > 0 ? x : -x - w, y, w, h);
    // o que está em cima
    for (const [x, y, w, h, cor, luz] of [[-20, -24, 16, 13, '#d9a05a', '#f4d8a0'], [-3, -22, 13, 11, '#7a4bff', '#b9a2ff'], [-14, -33, 12, 10, '#2f9a62', '#8fe0a0']] as const) {
      F(NOITE, x - 1, y - 1, w + 2, h + 2);
      F(cor, x, y, w, h);
      F(luz, x, y, w, 2);
      F(cor === '#d9a05a' ? '#fff2d0' : '#ffe84a', x + (w >> 1) - 1, y, 3, h);
    }
    // alça e estrutura
    L(NOITE, -s * 32, -20, -s * 24, -14, 4);
    L('#aab2cc', -s * 32 + 1, -20, -s * 24 + 1, -14, 2);
    F('#e3172f', -36, -22, 7, 4);
    // cesto
    for (let y = -13; y <= 9; y++) {
      const e = -27 + (y + 13) * 0.36;
      const d = 29 - (y + 13) * 0.22;
      F(NOITE, e - 1, y, d - e + 2, 1);
      if (y > -13 && y < 9) F(brava ? '#a80c22' : '#c81a30', e, y, d - e, 1);
      if (y === -12) F('#ff8a6a', e, y, d - e, 1);
      if ((y + 12) % 6 === 5) F('#7a0618', e, y, d - e, 1);
    }
    for (let x = -21; x < 27; x += 6) L('#7a0618', s * x, -11, s * (x * 0.86), 8);
    olhos(l, -8, 3, 11, 8, brava ? '#ff9a1f' : '#ffe84a', t, '#7a0618');
    dentes(l, -10, 2, 21, 6);
    // rodas
    L(NOITE, -s * 18, 10, s * 22, 14, 2);
    for (const x of [-15, 17]) {
      if (corre) for (let i = 0; i < 4; i++) D(['#ffffff', '#ffe84a', '#ff9a1f', '#e3172f'][i], s * (x - 3 - i * 4), 19 - (Math.floor(t * 20 + i) % 3), 3.6 - i * 0.7);
      D(NOITE, s * x, 18, 5);
      D('#aab2cc', s * x, 18, 3.6);
      const a = t * (corre ? 22 : 6) * s;
      L(NOITE, s * x - Math.cos(a) * 3, 18 - Math.sin(a) * 3, s * x + Math.cos(a) * 3, 18 + Math.sin(a) * 3);
    }
    // a etiqueta da oferta
    const ex = s * 21;
    for (let i = 0; i < 10; i++) {
      const a = t * 1.4 + (i / 10) * Math.PI * 2;
      L('#ff9a1f', ex, -23, ex + Math.cos(a) * 12, -23 + Math.sin(a) * 12, 2);
    }
    D('#ffe84a', ex, -23, 8.6);
    T('%', ex, -26, '#c01226');
  },

  /** A nuvem que derrubou a rede. No escuro, só dá para ver os olhos e as faíscas. */
  apagao(l, b, t) {
    const { R, L, D, c } = l;
    const brava = bravo(b);
    const carga = b.solta < 0.4;
    // cabos arrancados
    for (const s of [-1, 1]) {
      const p = Math.sin(t * 2.6 + s) * 5;
      L(NOITE, s * 26, 12, s * 27 + p, 30, 3);
      L('#5b6078', s * 26 + 1, 12, s * 27 + p + 1, 30);
      R('#e8b088', s * 27 + p - 1, 29, 5, 4);
      if (Math.floor(t * 14 + s) % 3) for (let i = 0; i < 5; i++) R(i % 2 ? '#ffffff' : '#7af0ff', s * 27 + p + 1 + Math.sin(t * 40 + i * 2) * 5, 33 + i * 1.6, 1, 1);
    }
    nuvem(c, b.x, b.y, 2.75, carga ? ['#46507a', '#7c8cc4', '#dfe9ff'] : ['#262c44', '#3c4568', '#5e6a94']);
    olhos(l, -3, 5, 14, 10, brava ? '#ff6a3a' : '#ffe84a', t, '#1a1f34');
    // a boca é um raio
    const zig = [-15, -9, -4, 2, 7, 13];
    for (let i = 1; i < zig.length; i++) for (const [d, cor] of [[-1, NOITE], [1, NOITE], [0, carga ? '#ffffff' : '#7af0ff']] as const) L(cor, zig[i - 1], 11 + (i % 2 ? 0 : 4) + d, zig[i], 11 + (i % 2 ? 4 : 0) + d);
    if (carga) for (let i = 0; i < 4; i++) {
      const a = t * 9 + i * 1.6;
      L('#7af0ff', Math.cos(a) * 30, Math.sin(a) * 14, Math.cos(a) * 44, Math.sin(a) * 22);
    }
    D('rgba(122,240,255,.12)', 0, 0, 34);
  },

  /** Parede de fogo com cara. Encolhe conforme apanha. */
  queimada(l, b, t) {
    const { R } = l;
    const q = 0.5 + (0.5 * Math.max(0, b.vida)) / b.total;
    const meia = Math.round(45 * q);
    for (let i = 0; i < 4; i++) fumaca(l, -24 + i * 16, -26 * q, t * 0.7 + i * 0.3, 'rgba(60,50,60,.55)');
    for (const [k, cor] of [[1.1, '#5a0a1a'], [1, '#d81c26'], [0.8, '#ff7a1f'], [0.58, '#ffc83a'], [0.32, '#fff2b0']] as const) {
      const w = Math.round(meia * (0.4 + k * 0.6));
      for (let d = -w; d <= w; d++) {
        const f = (1 - (d / (w + 1)) ** 2) ** 0.55;
        const h = (32 * q * f + Math.abs(Math.sin(t * 8 + d * 0.31)) * 9 * f + Math.sin(t * 13 + d * 0.83) * 3) * k + 14 * f;
        R(cor, d, 20 - h - (1 - k) * 4, 1, h);
      }
    }
    olhos(l, -6, 5, 13, 11, '#fff6c0', t, '#5a0a1a');
    dentes(l, -13, 8, 27, 9, '#ffe84a');
    for (let i = 0; i < 9; i++) {
      const f = (t * 1.1 + i * 0.29) % 1;
      R(f < 0.5 ? '#ffe84a' : '#ff7a1f', Math.sin(i * 4.1) * meia, 6 - f * 46 * q, 2, 2);
    }
  },

  /** O núcleo no meio e a roda de robôs em volta, ligados por fios. */
  ddos(l, b, t) {
    const { D, R, c, L } = l;
    const brava = bravo(b);
    const vivos = b.partes.filter((p) => p.vida > 0);
    for (const p of vivos) if (Math.floor(t * 12 + p.a * 5) % 3) L(brava ? '#ff4a5a' : '#7a4bff', 0, 0, p.x - Math.round(b.x), p.y - Math.round(b.y));
    D(NOITE, 0, 0, 16);
    D('#5b6078', 0, 0, 14.6);
    D('#aab2cc', -1, -1, 12.6);
    D('#3a4060', 0, 0, 10.6);
    D(brava ? '#ff2a3a' : '#c01226', 0, 0, 7.6);
    D('#ff8a7a', -1, -1, 4.6);
    const p = Math.sin(t * 2) * 3;
    R(NOITE, p - 1, -5, 3, 11);
    R('#ffffff', p - 3, -4, 2, 2);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t * 0.6;
      R(Math.floor(t * 8 + i) % 6 ? '#e8ecff' : '#ffe84a', Math.cos(a) * 12.4 - 1, Math.sin(a) * 12.4 - 1, 2, 2);
    }
    for (const q of b.partes) {
      if (q.vida > 0) poe(c, Math.floor(t * 5 + q.a * 3) % 2 ? 'roboA' : 'roboB', q.x, q.y, q.pisca > 0);
      else if (q.vida > -1.2 && Math.floor(t * 10) % 2) poe(c, 'roboA', q.x, q.y, true);
    }
  },

  /** Monitor de tubo que não quer conversa. */
  tela_azul(l, b, t) {
    const { R, T, L } = l;
    const reinicia = b.modo === 1;
    const brava = b.modo === 2;
    R(NOITE, -12, 22, 25, 8);
    R('#8a8674', -11, 22, 23, 4);
    R('#b8b4a0', -17, 26, 35, 4);
    R(NOITE, -34, -27, 69, 51);
    R('#c8c4b0', -33, -26, 67, 49);
    R('#f0ecd8', -33, -26, 67, 2);
    R('#8a8674', -33, 20, 67, 3);
    R('#8a8674', 31, -24, 3, 46);
    R(NOITE, -28, -22, 57, 39);
    R(reinicia ? '#0a1026' : brava ? '#c01278' : '#1b46d8', -27, -21, 55, 37);
    if (reinicia) {
      const n = Math.min(100, Math.round((b.relogio / 3) * 100));
      T(`${n}%`, 0, -13, '#7af0ff', 2);
      R('#33406a', -20, 6, 41, 5);
      R('#7af0ff', -19, 7, (39 * n) / 100, 3);
    } else {
      T('>:(', 0, -17, '#ffffff', 2);
      for (const [y, w] of [[3, 34], [7, 41], [11, 22]]) for (let i = 0; i < w; i += 7) R(brava ? '#ffb0e0' : '#9fc0ff', -21 + i, y, 5, 1);
    }
    for (let y = -20; y < 16; y += 3) R('rgba(4,4,30,.22)', -27, y, 55, 1);
    // falha de imagem
    if (brava) for (let i = 0; i < 4; i++) R(['#7af0ff', '#ffffff', '#ffe84a', '#0b0630'][i], -27 + ((Math.floor(t * 9) * 13 + i * 17) % 40), -20 + ((Math.floor(t * 11) * 7 + i * 11) % 34), 14, 2);
    R(Math.floor(t * 3) % 2 ? '#3fdc4a' : '#1a5a2a', 25, 20, 3, 2);
    if (brava) {
      L(NOITE, 14, -21, 20, -10);
      L(NOITE, 20, -10, 15, -3);
      fumaca(l, -24, -28, t);
    }
  },

  /** O deploy de sexta: um contêiner pendurado, de mau humor. */
  sexta(l, b, t, nome) {
    const { R, L, T, D } = l;
    const brava = bravo(b);
    if (brava) D('rgba(255,90,200,.22)', 0, 0, 44);
    if (!b.morrendo) {
      L('#aab2cc', -31, -17, 0, -39);
      L('#aab2cc', 31, -17, 0, -39);
      L('#5b6078', 0, -39, 0, -80);
      R('#ffe84a', -3, -42, 7, 4);
    }
    R(NOITE, -36, -18, 72, 36);
    R(brava ? '#c01226' : '#e3172f', -35, -17, 70, 34);
    for (let i = -32; i < 33; i += 5) {
      R(brava ? '#e8303c' : '#ff5648', i, -15, 1, 30);
      R('#8c0a22', i + 2, -15, 2, 30);
    }
    R('#ff8a6a', -35, -17, 70, 1);
    R('#6a0618', -35, 15, 70, 2);
    for (const [x, y] of [[-35, -17], [31, -17], [-35, 13], [31, 13]]) R('#2e3148', x, y, 4, 4);
    R(NOITE, -23, -12, 46, 11);
    olhos(l, -9, 6, 12, 7, brava ? '#ff5a2a' : '#ffe84a', t);
    const larg = nome.length * 8 + 5;
    R('#ffffff', -Math.floor(larg / 2), 1, larg, 11);
    T(nome, 0, 3, '#8c0a22');
    if (!brava) return;
    // a porta está cedendo
    L(NOITE, -29, 1, -24, 9);
    L(NOITE, -24, 9, -27, 14);
    L(NOITE, 27, -14, 23, 0);
    for (let i = 0; i < 4; i++) R(Math.floor(t * 12 + i) % 3 ? '#ff5ac8' : '#ffffff', -28 + (i % 2) * 2, 2 + i * 3, 2, 2);
    fumaca(l, -26, -19, t);
    fumaca(l, 24, -19, t + 0.4);
  },

  /** O que estava lá dentro. As portas do contêiner viraram asas. */
  omega(l, b, t) {
    const { R, L, D } = l;
    const brava = bravo(b);
    const bate = Math.sin(t * 4) * 4;
    // asas de chapa
    for (const s of [-1, 1]) {
      for (let i = 0; i < 24; i++) {
        const x = s * (17 + i);
        const topo = -14 - i * 0.62 + bate * (i / 24) * 1.4;
        const h = 34 - Math.abs(i - 8) * 0.5;
        R(NOITE, x, topo - 1, 1, h + 2);
        R(i % 5 === 0 ? '#ff6a58' : i % 5 > 2 ? '#7a0618' : brava ? '#b01024' : '#d81c30', x, topo, 1, h);
        if (i % 5 < 3) R('#ff9a7a', x, topo, 1, 1);
      }
      R(NOITE, s * 41 - 1, -30 + bate * 1.4, 4, 30);
      R('#aab2cc', s * 41, -29 + bate * 1.4, 2, 28);
    }
    // energia vazando
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + t * 0.9;
      const r = 25 + Math.abs(Math.sin(t * 6 + i * 2)) * 6;
      L(['#7a4bff', '#ff5ac8', '#ff9a1f'][i % 3], Math.cos(a) * 18, Math.sin(a) * 18, Math.cos(a) * r, Math.sin(a) * r, 2);
    }
    // cabos soltos
    for (let i = 0; i < 5; i++) {
      const x = -14 + i * 7;
      const p = Math.sin(t * 3 + i * 1.3) * 4;
      L(NOITE, x, 16, x + p, 30 + (i % 2) * 5, 3);
      L(['#e3172f', '#ffe84a', '#3fdc4a', '#2f6bff', '#ff5ac8'][i], x + 1, 16, x + p + 1, 30 + (i % 2) * 5);
    }
    D(NOITE, 0, 0, 23);
    D(brava ? '#ff5a2a' : '#b0268e', 0, 0, 21.6);
    D('#2a0a4a', 0, 1, 20);
    D('#160428', 1, 3, 17);
    olhos(l, -8, 3, 13, 11, brava ? '#ffe84a' : '#ff5ac8', t, '#160428');
    dentes(l, -13, 6, 27, 9);
    // a letra na testa
    for (const [x, y, w, h] of [[-4, -21, 9, 2], [-6, -19, 3, 6], [4, -19, 3, 6], [-4, -13, 3, 2], [2, -13, 3, 2], [-7, -12, 5, 2], [3, -12, 5, 2]]) {
      R('#7a4a0a', x, y + 1, w, h);
      R('#ffe84a', x, y, w, h);
    }
  },
};

const [chapa, tinta] = typeof document === 'undefined' ? [null, null] : folha(LARG, CHAO);

/** Desenha o chefe com o que estiver acontecendo com ele: levou tiro, está sumindo ou caindo. */
export function chefao(c: Pincel, b: Chefe, t: number, nome: string) {
  const p = tinta as Pincel;
  const f = chapa as HTMLCanvasElement;
  p.clearRect(0, 0, LARG, CHAO);
  RETRATO[b.tipo](lapis(p, b.x, b.y), b, t, nome);
  if (b.pisca > 0 && b.tipo !== 'fila') {
    p.globalCompositeOperation = 'source-atop';
    p.fillStyle = 'rgba(255,255,255,.62)';
    p.fillRect(0, 0, LARG, CHAO);
    p.globalCompositeOperation = 'source-over';
  }
  if (b.some <= 0) {
    c.drawImage(f, 0, 0);
    return;
  }
  // sumindo: a imagem se divide em duas e apaga
  const d = Math.round(b.some * 9);
  c.globalAlpha = Math.max(0.06, 1 - b.some) * 0.6;
  for (const s of [-d, d]) c.drawImage(f, s, Math.round(Math.sin(t * 30 + s) * b.some * 2));
  c.globalAlpha = 1;
}

/** O chefe parado, para o cartaz da luta. */
export function pose(tipo: TipoChefe, x: number, y: number, t: number): Chefe {
  const b: Chefe = { tipo, x, y, vx: 0, vida: 100, total: 100, t, solta: 0.6, pisca: 0, morrendo: 0, modo: 0, relogio: 0, alvo: 0, some: 0, partes: [], reserva: 0 };
  if (tipo === 'fila') for (let k = 0; k < 5; k++) b.partes.push({ a: 0, x: x + [-2, 20, 30, 8, -18][k], y: y + [-16, -7, 9, 18, 15][k] + Math.sin(t * 3 + k) * 1.5, vida: 4, pisca: 0 });
  if (tipo === 'ddos') for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI * 2 + t * 0.8;
    b.partes.push({ a, x: x + Math.cos(a) * 32, y: y + Math.sin(a) * 26, vida: 2, pisca: 0 });
  }
  return b;
}
