// Os desenhos do PLANTÃO. Nenhuma imagem pronta: cada boneco é uma grade de letras, e o cenário é pintado ponto a ponto.
import { ALT, CENTRO, CHAO, JOGADOR_Y, LARG, MIRA, PASSO, VOLTA, raioVazamento, sumido, type Gosma, type Inimigo, type Item, type Rack, type Raio, type Tipo } from './motor.ts';
import { escreve } from './fonte.ts';

export type Pincel = CanvasRenderingContext2D;

const COR: Record<string, string> = {
  k: '#0b0630', g: '#3fdc4a', G: '#12864e', l: '#d9ff5c', y: '#ffe84a', o: '#ff9a1f', r: '#e3172f', R: '#8c0a22',
  w: '#ffffff', c: '#7af0ff', b: '#2f6bff', B: '#16349c', p: '#ff5ac8', P: '#ffd0f0', q: '#b0268e', v: '#7a4bff', V: '#3a1a8c',
  s: '#f2b48a', S: '#c97f5a', h: '#2a1a2e', n: '#5b6078', N: '#2e3148', m: '#aab2cc', t: '#6b3a1e', d: '#8fe0a0', D: '#e79ad6',
  e: '#d9a05a', E: '#a86f35', f: '#f4d8a0', a: '#a8e4f4', A: '#5aa6dc',
};

type Folha = [HTMLCanvasElement, Pincel];
export function folha(w: number, h: number): Folha {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  // são milhares de quadradinhos por quadro: na memória comum sai bem mais barato que na placa de vídeo
  const x = c.getContext('2d', { willReadFrequently: true }) as Pincel;
  x.imageSmoothingEnabled = false;
  return [c, x];
}

type Carimbo = { w: number; h: number; img: HTMLCanvasElement; branco: HTMLCanvasElement };

function carimbo(desenho: string, troca: Record<string, string> = {}, espelho = false): Carimbo {
  const linhas = desenho.trim().split(/\s+/).map((l) => (espelho ? [...l].reverse().join('') : l));
  const w = linhas[0].length;
  const h = linhas.length;
  const [img, a] = folha(w, h);
  const [branco, b] = folha(w, h);
  b.fillStyle = '#fff';
  for (const [y, l] of linhas.entries()) {
    for (let x = 0; x < w; x++) {
      if (l[x] === '.') continue;
      a.fillStyle = COR[troca[l[x]] ?? l[x]];
      a.fillRect(x, y, 1, 1);
      b.fillRect(x, y, 1, 1);
    }
  }
  return { w, h, img, branco };
}

const BICHO_A = `
.d...........d.
..d..kkkkk..d..
...kkllgggkk...
...kllgkgggk...
dd.klggkggGk.dd
..dkgggkggGkd..
...kgggkgGGk...
.dddgggkgGGddd.
d..kGggkGGGk..d
....kkkkkkk....
...kGyyGyyGk...
..d.kGrGrGk.d..
.d...kkkkk...d.`;
const BICHO_B = `
..d.........d..
...d.kkkkk.d...
...kkllgggkk...
...kllgkgggk...
.ddklggkggGkdd.
d.dkgggkggGkd.d
...kgggkgGGk...
...kgggkgGGk...
.dddGggkGGGddd.
d...kkkkkkk...d
...kGyyGyyGk...
..d.kGrGrGk.d..
.d...kkkkk...d.`;
const ROSA = { g: 'p', G: 'q', l: 'P', d: 'D' };
const FOGO = `
.......o.......
......oo.......
......oyo...o..
..o..ooyyo.oo..
..oo.oyyyooyo..
.oyooyyyyyyyoo.
.oyyyyywwyyyyo.
ooyykywwwykyyoo
oyyykkwwwkkyyyo
oyyykkwwwkkyyyo
oyyywwwwwwwyyyo
royywkkkkkwyyor
rooyywwwwwyyoor
.rroyyyyyyyorr.
..rrooooooorr..
....rrrrrrr....`;
const DESPERTADOR = `
..kkk.....kkk..
.kyyyk...kyyyk.
.kyykkkkkkkyyk.
..kkrrrrrrrkk..
..krwwwwwwwrk..
.krwkwwwwwkwrk.
.krwwkwwwkwwrk.
.krwkkwkwkkwrk.
.krwkkwkwkkwrk.
.krwwwwkkwwwrk.
..krwwwwwwwrk..
...krrrrrrrk...
....kkkkkkk....`;
const ROBO = `
..kkkkkkkkkkk..
.kmmmmmmmmmmnk.
.kmkkkkkkkkknk.
.kmkrrkkkrrknk.
.kmkkkkkkkkknk.
.kmmmmmmmmmnnk.
..kkkkkkkkkkk..`;

let moldes: Record<string, Carimbo> | undefined;
function molde(nome: string) {
  moldes ??= {
    bichoA: carimbo(BICHO_A),
    bichoB: carimbo(BICHO_B),
    cuspidorA: carimbo(BICHO_A, ROSA),
    cuspidorB: carimbo(BICHO_B, ROSA),
    pico: carimbo(`
....o....
...oyo...
...oyo...
..oyyyo..
..oywyo..
.oyywyyo.
.oywwwyo.
.oywwwyo.
..oywyo..
kkoywyokk
..koyok..
...kyk...
...krk...
....k....`),
    cadeira: carimbo(`
...........w...........
...........w...........
..........www..........
..........www..........
.........kmwnk.........
.........kmmnk.........
.......kkkkkkkkk.......
......krrrrrrrrrk......
.....krkhhhhhhhkrk.....
....krrkhhhhhhhkrrk....
....kckkhhhhhhhkkck....
....kckkhhhhhhhkkck....
......kkhhhhhhhkk......
.......ksssssssk.......
.....kkkkkkkkkkkkk.....
...kccbkvvvvvvvkbcck...
..kcbbkvpvvvvvvVkbbck..
..kcbbkvpvvvvvvVkbbck..
..kskkkvpvvvvvvVkkksk..
..ksk.kvvvvvvvVVk.ksk..
...kmmkkkkkkkkkkkmmk...
......kNNNNNNNNNk......
..........kmk..........
.......kkkmmmkkk.......
.....kkmmmkmkmmmkk.....
.....kNk..kNk..kNk.....`),
    cafe: carimbo(`
...w..w......
....w..w.....
...w..w......
kkkkkkkkkk...
kwttttttwkkk.
kwwwwwwwwk.k.
kwPwwwwwmk.k.
kwwwwwwwmkkk.
.kwwwwwmk....
..kkkkkk.....`),
    escudo: carimbo(`
.....k.....
...kkckk...
.kkcccbbkk.
kcwcccbbbbk
kcwcccbbbbk
kcccccbbbBk
kcccccbbbBk
.kccccbbBk.
.kccccbbBk.
..kcccbBk..
...kccBk...
....kkk....`),
    rollback: carimbo(`
...ooooo...
..oyyyyyo..
.oykkkkkyo.
oykkkkkkkyo
pvkkkkkkkvp
pvvkkkkkvvp
.pvvvvvvvp.
..ppvvvpp..
....ppp....`),
    gosma: carimbo(`
.p.
pPp
pPp
ppp
qpq
.q.`),
    atrasoA: carimbo(`${DESPERTADOR}
...kk.....kk...
..kk.......kk..`),
    atrasoB: carimbo(`${DESPERTADOR}
....kk...kk....
....kk...kk....`),
    balao: carimbo(`
..kkkkkkkkkkkkkkk..
.kddddddddddddddgk.
kdggggggggggggggggk
kdggkgggggggggkgggk
kdgggkkgggggkkggggk
kdgggwkgggggwkggggk
kdggggggggggggggggk
kdgggggwwwwwgggggGk
kdggggggggggggggGGk
.kGGGGGGGGGGGGGGGk.
..kkkkGGkkkkkkkkk..
.....kGGk..........
.....kGk...........
......k............`),
    recado: carimbo(`
..kkkkkkkkk..
.kdddddddggk.
kdgggggggggGk
kdgkgggggkgGk
kdgkkgggkkgGk
kdggggggggGGk
.kGGGGGGGGGk.
..kkkGkkkkk..
....kGk......
.....k.......`),
    fantasma: carimbo(`
.....kkkkk.....
...kkwwwwwkk...
..kwwwwwwwaaak.
.kwwwwwwwwwaak.
.kwwkkwwwkkwak.
kwwwkkwwwkkwaak
kwwwkkwwwkkwaak
kwwwwwwwwwwwaak
kwwwwwkkkwwwaak
kwwwwkrrrkwwaak
kwwwwwkkkwwwaAk
kwwwwwwwwwwaaAk
kwwwwwwwwwaaAAk
kwwkwwwkwwakAAk
kwk.kwk.kak.kAk
.k...k...k...k.`),
    caixa: carimbo(`
kkkkkkkkkkkkkkkkk
kffffffwwwffffffk
keeeeeewwweeeeeEk
keeeeeewwweeeeeEk
kkkkkkkkkkkkkkkkk
keeeeeeeeeeeeeeEk
keekeeeeeeeeekeEk
keeekkeeeeekkeeEk
keeewkeeeeewkeeEk
keeeeeeeeeeeeeeEk
keeeeekkkkkeeeeEk
keeeekwkwkwkeeeEk
keeeeekkkkkeeeeEk
keEEEEEEEEEEEEEEk
kkkkkkkkkkkkkkkkk`),
    paraquedas: carimbo(`
.......kkkkkkkkkkk.......
....kkkrrrwwwwwrrrkkk....
..kkrrrrrwwwwwwwrrrrrkk..
.krrrrrrwwwwwwwwwrrrrrrk.
krrrrrrrwwwwwwwwwrrrrrrrk
krrrrrrrwwwwwwwwwrrrrrrrk
kkrrkkrrkwwkkkwwkrrkkrrkk
.kkk..kkk.kk.kk.kkk..kkk.`),
    fogoA: carimbo(FOGO),
    fogoB: carimbo(FOGO, {}, true),
    roboA: carimbo(`
.......r.......
.......k.......${ROBO}
.kNk.kNNNk.kNk.
kNk..kNNNk..kNk
.k..kNk.kNk..k.
....kk...kk....`),
    roboB: carimbo(`
.......y.......
kk.....k.....kk${ROBO}
.....kNNNk.....
.....kNNNk.....
.....kNkNk.....
....kk...kk....`),
    hotfix: carimbo(`
.........kkk.
........ksssk
.......ksssSk
......ksssSk.
.....kwPwsk..
....kPwPwk...
...kwPwPk....
..kswPwk.....
.ksssSk......
ksssSk.......
ksSSk........
.kkk.........`),
    araraA: carimbo(`
rr.....rr
.yr...ry.
..brrrb..
...rwr...
...rrr...
....r....`),
    araraB: carimbo(`
.........
...rrr...
.brrwrrb.
yb.rrr.by
r...r...r
....r....`),
  };
  return moldes[nome];
}

export function poe(c: Pincel, nome: string, x: number, y: number, branco = false) {
  const m = molde(nome);
  c.drawImage(branco ? m.branco : m.img, Math.round(x - m.w / 2), Math.round(y - m.h / 2));
}

/** O mesmo carimbo, com pontos maiores. */
export function amplia(c: Pincel, nome: string, x: number, y: number, e: number) {
  const m = molde(nome);
  c.drawImage(m.img, Math.round(x - (m.w * e) / 2), Math.round(y - (m.h * e) / 2), m.w * e, m.h * e);
}

/** Círculo cheio feito de linhas, para não borrar a borda. */
export function disco(c: Pincel, cx: number, cy: number, r: number, cor: string) {
  c.fillStyle = cor;
  cx = Math.round(cx);
  cy = Math.round(cy);
  const n = Math.ceil(r);
  for (let y = -n; y <= n; y++) {
    const w = Math.floor(Math.sqrt(Math.max(0, r * r - y * y)));
    if (w > 0 || y === 0) c.fillRect(cx - w, cy + y, 2 * w + 1, 1);
  }
}

export function linha(c: Pincel, x0: number, y0: number, x1: number, y1: number, cor: string) {
  c.fillStyle = cor;
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 1, 1);
}

// ---------- cenário: a noite de Manaus vira manhã ----------

export const HORIZONTE = 198;
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export type Rgb = [number, number, number];
export const rgb = (h: string): Rgb => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mistura = (a: Rgb, b: Rgb, k: number): Rgb => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const css = (c: Rgb) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;

// Em cada hora, as cores do céu de cima até o horizonte.
const CEU = [
  [0, '#070322 #0b0532 #120845 #1b0d57 #281366 #371972 #482079 #5b277c'],
  [170, '#060426 #0a0738 #120d4c #1c145e #2a1a6c #3b2076 #50267c #682d7e'],
  [260, '#0a0a3a #131152 #21186c #37207e #532886 #763086 #9d3c7e #c65270'],
  [320, '#12206a #26308a #453b9a #6d459c #9c5194 #c96480 #ec8268 #ffa95c'],
  [360, '#2a63c4 #4684d2 #6ea2da #9cb8da #cabfcc #f0bfa6 #ffd083 #ffe887'],
].map(([m, cs]) => [m, (cs as string).split(' ').map(rgb)] as [number, Rgb[]]);

export function coresDoCeu(min: number): Rgb[] {
  let i = 0;
  while (i < CEU.length - 2 && min > CEU[i + 1][0]) i++;
  const [ma, a] = CEU[i];
  const [mb, b] = CEU[i + 1];
  const k = Math.max(0, Math.min(1, (min - ma) / (mb - ma)));
  return a.map((c, n) => mistura(c, b[n], k));
}

export const claro = (min: number) => Math.max(0, Math.min(1, (min - 235) / 125));
const ESTRELAS = Array.from({ length: 52 }, (_, i) => ({ x: (i * 97 + 31) % LARG, y: 18 + ((i * 61) % 128), f: (i * 37) % 100 }));

export function teatro(c: Pincel, x: number, y: number, k: number) {
  const tom = (a: string, b: string) => css(mistura(rgb(a), rgb(b), k));
  const R = (cor: string, a: number, b: number, w: number, h: number) => {
    c.fillStyle = cor;
    c.fillRect(x + a, y + b, w, h);
  };
  const parede = tom('#432468', '#d58ba0');
  const clara = tom('#6b3f8e', '#ffe0d0');
  const funda = tom('#2a1550', '#8d5580');
  const janela = tom('#ffc04a', '#8a6a90');
  R(funda, -34, -3, 68, 3);
  R(parede, -31, -17, 62, 14);
  R(clara, -32, -18, 64, 1);
  R(parede, -23, -28, 46, 10);
  R(clara, -24, -29, 48, 1);
  for (let i = -28; i <= 26; i += 6) R(janela, i, -12, 2, 6);
  for (let i = -20; i <= 18; i += 6) R(janela, i, -25, 2, 4);
  for (let i = -31; i <= 29; i += 6) R(clara, i, -17, 1, 14);
  // frontão
  for (let i = 0; i < 5; i++) R(clara, -9 + i * 2, -29 - i, 18 - i * 4, 1);
  R(parede, -13, -34, 26, 5);
  R(clara, -14, -35, 28, 1);
  // a cúpula de azulejos
  for (let i = 0; i < 14; i++) {
    const w = Math.round(12.4 * Math.sqrt(1 - (i / 14) ** 2));
    for (let d = -w; d <= w; d++) {
      const a = (d + i + 60) % 6;
      const b = (d - i + 60) % 6;
      c.fillStyle = a === 0 || b === 0 ? tom('#c79a2a', '#ffe06a') : a === 3 && b === 3 ? tom('#3454c8', '#5a84f0') : d < -w * 0.35 ? tom('#2a8a70', '#5cc49a') : tom('#176056', '#3a9c80');
      c.fillRect(x + d, y - 36 - i, 1, 1);
    }
  }
  R(clara, -2, -53, 5, 3);
  R(janela, 0, -57, 1, 4);
}

export function ponte(c: Pincel, k: number) {
  const tom = (a: string, b: string) => css(mistura(rgb(a), rgb(b), k));
  const x = 178;
  const cabo = tom('#4a3694', '#c08aa8');
  for (let i = 1; i <= 7; i++) {
    linha(c, x, 142 + i * 3, x - 6 - i * 8, 187, cabo);
    linha(c, x, 142 + i * 3, x + 6 + i * 8, 187, cabo);
  }
  c.fillStyle = tom('#8a72d8', '#ffe6d6');
  for (let y = 138; y < HORIZONTE; y++) {
    const d = y < 150 ? 0 : y < 187 ? Math.round((y - 150) * 0.2) : Math.round(7 - (y - 187) * 0.35);
    c.fillRect(x - d, y, 1, 1);
    c.fillRect(x + d, y, 1, 1);
  }
  c.fillStyle = tom('#3a2880', '#9a6a94');
  c.fillRect(110, 187, LARG - 110, 3);
  for (let i = 124; i < LARG; i += 27) c.fillRect(i, 190, 2, 8);
  c.fillStyle = tom('#ffd98a', '#fff4d0');
  for (let i = 112; i < LARG; i += 9) c.fillRect(i, 186, 1, 1);
}

export function cidade(c: Pincel, k: number) {
  const tom = (a: string, b: string) => css(mistura(rgb(a), rgb(b), k));
  const longe = tom('#1c0f4c', '#7d5a94');
  const perto = tom('#0d0730', '#3c2c5e');
  const luz = tom('#ffc45a', '#6d4f7c');
  const predios = [[0, 15, 26], [14, 11, 38], [96, 12, 17], [107, 15, 25], [121, 9, 14], [196, 13, 15], [208, 16, 22]];
  for (const [x, w, h] of predios) {
    c.fillStyle = longe;
    c.fillRect(x, HORIZONTE - h, w, h);
    c.fillStyle = luz;
    for (let a = x + 2; a < x + w - 2; a += 3) for (let b = HORIZONTE - h + 3; b < HORIZONTE - 5; b += 4) if ((a * 7 + b * 13) % 5 < 2) c.fillRect(a, b, 1, 2);
  }
  // a floresta na beira
  c.fillStyle = perto;
  for (let x = 0; x < LARG; x++) {
    const h = 3 + Math.abs(Math.sin(x * 0.33) * 2.4 + Math.sin(x * 0.121 + 2) * 2.2) + ((x * 5) % 3) * 0.5;
    c.fillRect(x, HORIZONTE - Math.round(h), 1, Math.round(h));
  }
}

// ---------- cenários guardados ----------

/** Cada lugar pintado em cada hora. Cabem duas noites: cheia, a folha mais antiga vira a próxima. */
const gaveta = new Map<string, Folha>();
const CABEM = 64;

export function guarda(chave: string, pinta: (c: Pincel) => void) {
  let f = gaveta.get(chave);
  if (f) return f[0];
  const [velha] = gaveta.size < CABEM ? [] : gaveta.keys();
  f = velha === undefined ? folha(LARG, ALT) : (gaveta.get(velha) as Folha);
  if (velha !== undefined) gaveta.delete(velha);
  f[1].clearRect(0, 0, LARG, ALT);
  pinta(f[1]);
  gaveta.set(chave, f);
  return f[0];
}
export const guardada = (chave: string) => gaveta.has(chave);

/** De madrugada quase nada muda; clareando, o lugar é repintado de oito em oito minutos. */
export const HORAS = [0, 42, 84, 126, ...Array.from({ length: 25 }, (_, i) => 168 + i * 8)];
export const naHora = (min: number) => (min < 168 ? Math.floor(min / 42) * 42 : 168 + Math.floor((Math.min(360, min) - 168) / 8) * 8);

// ---------- a primeira noite: Manaus vista do rio ----------

function pintaCeu(c: Pincel, min: number) {
  const ceu = coresDoCeu(min);
  const k = claro(min);
  const img = c.createImageData(LARG, ALT);
  const d = img.data;
  const ponto = (x: number, y: number, v: Rgb, m = 1) => {
    const i = (y * LARG + x) * 4;
    d[i] = v[0] * m;
    d[i + 1] = v[1] * m;
    d[i + 2] = v[2] * m;
    d[i + 3] = 255;
  };
  for (let y = 0; y < ALT; y++) {
    const agua = y >= HORIZONTE;
    // o rio espelha o céu, mais escuro e esticado
    const f = agua ? Math.max(0, 1 - (y - HORIZONTE) / 60) * 7 : (y / HORIZONTE) * 7;
    const b = Math.min(6, Math.floor(f));
    for (let x = 0; x < LARG; x++) ponto(x, y, f - b > BAYER[(y & 3) * 4 + (x & 3)] ? ceu[b + 1] : ceu[b], agua ? 0.6 + k * 0.2 : 1);
  }
  c.putImageData(img, 0, 0);

  // nuvens finas
  for (const [x, y, w] of [[-18, 124, 70], [150, 98, 88], [96, 150, 74], [18, 160, 40]]) {
    for (let i = 0; i < 6; i++) {
      const m = Math.sin(((i + 0.5) / 6) * Math.PI);
      const l = Math.round(w * (0.35 + 0.65 * m) * (0.9 + 0.1 * Math.sin(i * 5 + x)));
      const dx = Math.round((w - l) / 2 + Math.sin(i * 2.7 + y) * 7);
      for (let a = 0; a < l; a++) {
        const borda = Math.min(1, Math.min(a, l - a) / 14);
        if (borda * (0.45 + 0.5 * m) < BAYER[((y + i) & 3) * 4 + ((x + dx + a) & 3)]) continue;
        c.fillStyle = css(mistura(ceu[Math.min(7, 5 + (i >> 2))], [255, 255, 255], (i < 2 ? 0.16 : 0.05) + k * 0.28));
        c.fillRect(x + dx + a, y + i, 1, 1);
      }
    }
  }

}

/** Lua descendo, sol subindo: ficam entre o céu e a cidade. */
function astros(c: Pincel, min: number, sol: number) {
  const ceu = coresDoCeu(Math.min(360, min));
  if (min < 290) {
    const y = 44 + min * 0.42;
    for (const [r, cor] of [[17, ceu[3]], [14, ceu[4]]] as [number, Rgb][]) disco(c, 40, y, r, css(cor));
    disco(c, 40, y, 11, '#fff3cf');
    disco(c, 36, y - 3, 2, '#e2d0ac');
    disco(c, 43, y + 3, 3, '#e8d8b6');
    disco(c, 44, y - 5, 1, '#e2d0ac');
  }
  if (sol > 0) {
    const y = HORIZONTE + 26 - sol * 64;
    c.save();
    c.beginPath();
    c.rect(0, 0, LARG, HORIZONTE);
    c.clip();
    disco(c, 112, y, 34, css(mistura(ceu[6], [255, 240, 190], 0.45)));
    disco(c, 112, y, 27, '#fff2a8');
    c.fillStyle = css(ceu[6]);
    for (let i = 0; i < 6; i++) c.fillRect(82, Math.round(y + 3 + i * 4.2), 60, 1 + (i >> 1));
    c.restore();
  }
}

function pintaCidade(c: Pincel, min: number) {
  const ceu = coresDoCeu(min);
  const k = claro(min);
  cidade(c, k);
  ponte(c, k);
  teatro(c, 62, HORIZONTE, k);

  // o que brilha na água
  const brilho = (x: number, w: number, cor: string, n = 9) => {
    c.fillStyle = cor;
    for (let i = 0; i < n; i++) {
      const a = Math.round(w * (0.4 + 0.6 * Math.abs(Math.sin(i * 2.3 + x))));
      c.fillRect(Math.round(x - a / 2 + Math.sin(i * 1.7) * 2), HORIZONTE + 3 + i * 3, a, 1);
    }
  };
  for (const x of [22, 62, 114, 178, 212]) brilho(x, 5, css(mistura(rgb('#c98a3a'), ceu[6], k)), 5);
}

/** Duas camadas, para a lua e o sol passarem no meio. */
export const manaus = (hora: number) => [guarda(`ceu/${hora}`, (c) => pintaCeu(c, hora)), guarda(`beira/${hora}`, (c) => pintaCidade(c, hora))] as const;

export function fundo(c: Pincel, min: number, t: number, sol = Math.max(0, (min - 338) / 22) * 0.32) {
  const [ceu, beira] = manaus(naHora(min));
  c.drawImage(ceu, 0, 0);
  astros(c, min, sol);
  c.drawImage(beira, 0, 0);
  // estrelas piscando, até clarear
  const some = Math.max(0, (min - 215) / 90) * 100;
  for (const e of ESTRELAS) {
    if (e.f < some) continue;
    c.fillStyle = (Math.sin(t * 2 + e.f) > 0.55) ? '#ffffff' : e.f % 3 ? '#8f86d8' : '#c9b8ff';
    c.fillRect(e.x, e.y, 1, 1);
  }
  // a lua (ou o sol) tremendo na água
  const reflexo = (x: number, w: number, cor: string) => {
    c.fillStyle = cor;
    for (let i = 0; i < 17; i++) {
      const f = Math.abs(Math.sin(i * 1.9 + t * 1.7)) * (1 - i / 26);
      const l = Math.round(w * (0.25 + 0.75 * f));
      const dx = Math.round(Math.sin(i * 2.6 + t * 1.1) * (1 + i * 0.32));
      c.fillRect(Math.round(x - l / 2) + dx, HORIZONTE + 2 + i * 2, l, 1);
      if (i % 4 === 2) c.fillRect(Math.round(x + l / 2) + dx + 3, HORIZONTE + 2 + i * 2, 3, 1);
    }
  };
  if (min < 290) reflexo(40, 18, `rgba(255,240,205,${0.85 - Math.max(0, min - 200) / 140})`);
  if (sol > 0) reflexo(112, 56, `rgba(255,240,170,${Math.min(0.9, sol * 1.6)})`);
  // ondinhas
  c.fillStyle = min > 300 ? 'rgba(255,255,255,.34)' : 'rgba(190,170,255,.2)';
  for (let i = 0; i < 16; i++) c.fillRect(((i * 53 + Math.floor(t * (3 + (i % 3)))) % (LARG + 20)) - 14, HORIZONTE + 4 + ((i * 11) % 34), 7 + (i % 4) * 3, 1);
}

// ---------- os sistemas ----------

const TOPO = CHAO + 2;
export function racks(c: Pincel, rs: Rack[], siglas: readonly string[], t: number, escudo: number) {
  c.fillStyle = '#05031a';
  c.fillRect(0, CHAO, LARG, ALT - CHAO);
  c.fillStyle = '#6b74b8';
  c.fillRect(0, CHAO, LARG, 1);
  c.fillStyle = '#2b2f63';
  c.fillRect(0, CHAO + 1, LARG, 1);
  for (const [i, r] of rs.entries()) {
    const x = i * PASSO + 1;
    const fora = r.fora > 0;
    const pisca = r.pisca > 0 && Math.floor(r.pisca * 24) % 2 === 0;
    c.fillStyle = pisca ? '#ffffff' : fora ? '#171226' : '#2d3470';
    c.fillRect(x, TOPO, 26, 31);
    c.fillStyle = fora ? '#241b38' : '#4d59a8';
    c.fillRect(x, TOPO, 26, 1);
    c.fillRect(x, TOPO, 1, 31);
    c.fillStyle = '#0a0b22';
    c.fillRect(x + 2, TOPO + 2, 22, 27);
    for (let u = 0; u < 3; u++) {
      const y = TOPO + 3 + u * 9;
      const viva = !fora && u >= 3 - r.vida;
      c.fillStyle = viva ? '#20265a' : '#15121f';
      c.fillRect(x + 3, y, 20, 7);
      c.fillStyle = viva ? '#0f1236' : '#0d0a16';
      for (let g = 0; g < 4; g++) c.fillRect(x + 4 + g * 3, y + 2, 2, 3);
      if (viva) {
        const cor = r.vida === 3 ? '#3fdc4a' : r.vida === 2 ? '#ffe84a' : '#ff4a3a';
        c.fillStyle = (Math.floor(t * 9 + i * 5 + u * 3) % 4 === 0) ? '#0f3a26' : cor;
        c.fillRect(x + 17, y + 1, 2, 2);
        c.fillStyle = Math.floor(t * 13 + i * 3 + u * 7) % 3 === 0 ? '#7af0ff' : '#1c4c7a';
        c.fillRect(x + 20, y + 1, 2, 2);
        c.fillStyle = cor;
        c.fillRect(x + 17, y + 5, 5, 1);
      } else if (!fora) {
        c.fillStyle = Math.floor(t * 8) % 2 ? '#e3172f' : '#4a0a18';
        c.fillRect(x + 17, y + 1, 2, 2);
      }
    }
    if (fora) {
      // reiniciando: a barra enche até ele voltar
      c.fillStyle = '#e3172f';
      if (Math.floor(t * 4) % 2) for (let d = 0; d < 9; d++) {
        c.fillRect(x + 8 + d, TOPO + 7 + d, 2, 1);
        c.fillRect(x + 16 - d, TOPO + 7 + d, 2, 1);
      }
      c.fillStyle = '#3a2f52';
      c.fillRect(x + 4, TOPO + 22, 18, 4);
      c.fillStyle = '#ff9a1f';
      c.fillRect(x + 5, TOPO + 23, Math.round(16 * (1 - r.fora / VOLTA)), 2);
    }
    escreve(c, siglas[i] ?? '', x + 2, TOPO + 33, fora ? (Math.floor(t * 4) % 2 ? '#ff4a3a' : '#7a1a2a') : r.vida === 1 ? '#ff9a1f' : '#dfe4ff');
  }
  if (escudo > 0 && (escudo > 2 || Math.floor(escudo * 8) % 2)) {
    for (let x = 0; x < LARG; x++) {
      const y = CHAO - 4 + Math.round(Math.sin(x * 0.11 + t * 6) * 1.4);
      c.fillStyle = (x + Math.floor(t * 60)) % 14 < 4 ? '#ffffff' : '#7af0ff';
      c.fillRect(x, y, 1, 1);
      c.fillStyle = 'rgba(47,107,255,.55)';
      c.fillRect(x, y + 1, 1, 2);
    }
  }
}

// ---------- bonecos ----------

export function jogador(c: Pincel, x: number, vx: number, cafe: number, t: number, lag = 0, hotfix = 0) {
  const y = JOGADOR_Y;
  if (lag > 0) {
    // travada, a cadeira deixa rastro e fica carregando
    for (const [d, forca] of [[10, 0.18], [5, 0.32]]) {
      c.globalAlpha = forca;
      poe(c, 'cadeira', x - Math.sign(vx || 1) * d, CHAO - 13);
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const f = (i + 8 - (Math.floor(t * 12) % 8)) % 8;
      c.fillStyle = `rgba(122,240,255,${1 - f * 0.12})`;
      c.fillRect(Math.round(x + Math.cos(a) * 5) - 1, y - 28 + Math.round(Math.sin(a) * 5), 2, 2);
    }
  }
  c.fillStyle = 'rgba(5,3,26,.45)';
  c.fillRect(Math.round(x) - 9, CHAO - 1, 19, 1);
  // a cabeça inclina um ponto para o lado em que rola
  const m = molde('cadeira');
  const px = Math.round(x - m.w / 2);
  const inclina = Math.abs(vx) > 60 ? Math.sign(vx) : 0;
  const topo = CHAO - m.h;
  c.drawImage(m.img, 0, 0, m.w, 14, px + inclina, topo, m.w, 14);
  c.drawImage(m.img, 0, 14, m.w, m.h - 14, px, topo + 14, m.w, m.h - 14);
  if (cafe > 0 && (cafe > 2 || Math.floor(cafe * 8) % 2)) {
    c.fillStyle = '#ffe84a';
    for (let i = 0; i < 4; i++) c.fillRect(Math.round(x - 11 + i * 7 + Math.sin(t * 9 + i) * 1.5), y - 4 - ((Math.floor(t * 26) + i * 5) % 14), 1, 3);
  }
  if (hotfix > 0 && (hotfix > 2 || Math.floor(hotfix * 8) % 2)) {
    c.fillStyle = '#3fdc4a';
    for (const d of [-1, 1]) {
      const px = Math.round(x + d * (13 + Math.sin(t * 8) * 1.5));
      c.fillRect(px - 1, y - 9, 3, 1);
      c.fillRect(px, y - 10, 1, 3);
    }
  }
}

export function tiro(c: Pincel, x: number, y: number) {
  x = Math.round(x);
  y = Math.round(y);
  c.fillStyle = '#ffe84a';
  c.fillRect(x - 1, y, 3, 6);
  c.fillStyle = '#ffffff';
  c.fillRect(x, y - 1, 1, 6);
  c.fillStyle = '#ff9a1f';
  c.fillRect(x, y + 6, 1, 2);
}

export function gosma(c: Pincel, g: Gosma, t: number) {
  const x = Math.round(g.x);
  const y = Math.round(g.y);
  if (g.tipo === 'gosma') poe(c, 'gosma', x, y);
  else if (g.tipo === 'moeda') {
    // girando no ar
    const w = [3, 2, 0, 2][Math.floor(t * 12 + g.x * 0.2) % 4];
    for (const [cor, m] of [['#7a4a0a', 1], ['#ffd21f', 0]] as const) {
      c.fillStyle = cor;
      c.fillRect(x - w - m, y - 3 - m, 2 * (w + m) + 1, 7 + 2 * m);
      if (w > 1) c.fillRect(x - w - m + 1, y - 4 - m, 2 * (w + m) - 1, 9 + 2 * m);
    }
    c.fillStyle = '#fff6b0';
    c.fillRect(x - w, y - 3, 1, 6);
    if (w > 1) {
      c.fillStyle = '#c07c10';
      c.fillRect(x, y - 2, 1, 5);
    }
  } else {
    // um pedaço de tela carregando
    c.fillStyle = '#0b0630';
    c.fillRect(x - 6, y - 6, 12, 12);
    c.fillStyle = '#2f6bff';
    c.fillRect(x - 5, y - 5, 10, 10);
    c.fillStyle = '#7af0ff';
    c.fillRect(x - 5, y - 5, 10, 1);
    c.fillRect(x - 5, y - 5, 1, 10);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = i === Math.floor(t * 9) % 4 ? '#ffffff' : '#16349c';
      c.fillRect(x - 3 + (i === 1 || i === 2 ? 4 : 0), y - 3 + (i > 1 ? 4 : 0), 2, 2);
    }
  }
}

/** O raio avisa onde vai cair, fecha a mira e desce. `x` é onde está a cadeira. */
export function raio(c: Pincel, r: Raio, x: number, t: number) {
  const px = Math.round(r.x);
  if (r.t < MIRA) {
    const k = r.t / MIRA;
    const aceso = Math.floor(r.t * (7 + k * 9)) % 2 === 0;
    c.fillStyle = aceso ? 'rgba(122,240,255,.5)' : 'rgba(122,240,255,.24)';
    for (let y = 24 - (Math.floor(t * 40) % 8); y < CHAO; y += 8) c.fillRect(px, y, 1, 4);
    c.fillStyle = aceso ? '#ffffff' : '#7af0ff';
    const d = Math.round(17 - k * 9);
    for (const s of [-1, 1]) {
      c.fillRect(px + s * d, CHAO - 9, 1, 9);
      c.fillRect(px + s * d - (s > 0 ? 3 : 0), CHAO - 9, 4, 1);
    }
    if (aceso) escreve(c, '!', px + 1, 30, '#ffe84a', { meio: true, sombra: '#0b0630' });
    return;
  }
  const s = r.t - MIRA;
  const alvo = r.pego ? x : r.x;
  const ate = r.pego ? CHAO - 26 : CHAO;
  if (s < 0.06) {
    c.fillStyle = 'rgba(200,230,255,.16)';
    c.fillRect(0, 0, LARG, CHAO);
  }
  const passos = 9;
  for (const [grosso, cor] of s < 0.16 ? ([[5, '#2f6bff'], [3, '#7af0ff'], [1, '#ffffff']] as const) : ([[1, '#7af0ff']] as const)) {
    let ax = px;
    let ay = 22;
    for (let i = 1; i <= passos; i++) {
      const by = 22 + ((ate - 22) * i) / passos;
      const bx = i === passos ? alvo : px + ((alvo - px) * i) / passos + Math.sin(i * 4.7 + r.x + Math.floor(s * 30) * 2.1) * 9;
      for (let g = 0; g < grosso; g++) linha(c, ax - (grosso >> 1) + g, ay, bx - (grosso >> 1) + g, by, cor);
      if (grosso === 1 && i % 3 === 0) linha(c, bx, by, bx + Math.sin(i * 9 + r.x) * 18, by + 15, '#7af0ff');
      ax = bx;
      ay = by;
    }
  }
  disco(c, alvo, ate, 6 - s * 14, '#ffffff');
}

// ---------- apagão ----------

const [breu, tintaBreu] = typeof document === 'undefined' ? [null, null] : folha(LARG, CHAO);
/** Tudo preto, menos em volta do que ainda tem luz: cada ponto é x, y e raio. */
export function escuridao(c: Pincel, forca: number, luzes: readonly (readonly [number, number, number])[]) {
  const b = tintaBreu as Pincel;
  b.globalCompositeOperation = 'source-over';
  b.fillStyle = '#02010a';
  b.clearRect(0, 0, LARG, CHAO);
  b.fillRect(0, 0, LARG, CHAO);
  b.globalCompositeOperation = 'destination-out';
  for (const [k, a] of [[1, 0.35], [0.8, 0.5], [0.6, 1]]) for (const [x, y, r] of luzes) disco(b, x, y, r * k, `rgba(0,0,0,${a})`);
  c.globalAlpha = forca;
  c.drawImage(breu as HTMLCanvasElement, 0, 0);
  c.globalAlpha = 1;
}

export function item(c: Pincel, i: Item, t: number) {
  const y = i.y + Math.sin(t * 5) * 1.5;
  disco(c, i.x, y, 9, Math.floor(t * 6) % 2 ? 'rgba(255,232,74,.34)' : 'rgba(255,255,255,.22)');
  poe(c, i.tipo, i.x + (i.tipo === 'cafe' ? 1 : 0), y);
}

function vazamento(c: Pincel, e: Inimigo, t: number) {
  const r = raioVazamento(e);
  const tr = Math.sin(t * 14 + e.fase) * 0.5;
  disco(c, e.x, e.y, r + 1.4, '#0b0630');
  disco(c, e.x, e.y, r + 0.3, e.pisca > 0 ? '#ffffff' : '#7a4bff');
  if (e.pisca > 0) return;
  disco(c, e.x - 0.6, e.y - 0.8 + tr, r - 1.4, '#2f6bff');
  disco(c, e.x - r * 0.28, e.y - r * 0.32, Math.max(1, r * 0.34), '#7af0ff');
  c.fillStyle = '#ffffff';
  c.fillRect(Math.round(e.x - r * 0.42), Math.round(e.y - r * 0.5), 2, 1);
  // cara brava
  c.fillStyle = '#0b0630';
  const o = Math.max(2, Math.round(r * 0.36));
  const ex = Math.round(e.x);
  const ey = Math.round(e.y + r * 0.14);
  c.fillRect(ex - o - 1, ey, 2, 2);
  c.fillRect(ex + o - 1, ey, 2, 2);
  c.fillRect(ex - o - 2, ey - 1, 1, 1);
  c.fillRect(ex + o + 1, ey - 1, 1, 1);
  if (r > 7) c.fillRect(ex - 2, ey + 4, 4, 1);
  // pingos
  c.fillStyle = '#7a4bff';
  const g = Math.floor(t * 20 + e.fase * 9) % 12;
  c.fillRect(ex - Math.round(r * 0.6), Math.round(e.y - r) - g, 1, 2);
  c.fillRect(ex + Math.round(r * 0.5), Math.round(e.y - r) - ((g + 6) % 12), 1, 2);
}

/** Nuvem carregada. Serve de bicho e, maior, de chefe. */
const BOLAS = [[-11, 2, 6], [12, 2, 5.4], [-4, -2, 8], [5, -1, 7.4], [0, 3, 6.6]] as const;
export function nuvem(c: Pincel, x: number, y: number, s: number, cores: readonly [string, string, string]) {
  for (const [a, b, r] of BOLAS) disco(c, x + a * s, y + b * s, r * s + 1.3, '#0b0630');
  for (const [a, b, r] of BOLAS) disco(c, x + a * s, y + b * s, r * s, cores[0]);
  for (const [a, b, r] of BOLAS) disco(c, x + a * s - s * 0.4, y + b * s - s * 1.4, r * s * 0.78, cores[1]);
  for (const [a, b, r] of BOLAS.slice(2, 4)) disco(c, x + a * s - s, y + b * s - s * 2.8, r * s * 0.46, cores[2]);
}

function trovoada(c: Pincel, e: Inimigo, t: number) {
  const x = Math.round(e.x);
  const y = Math.round(e.y);
  const cheia = e.cospe < 0.7;
  nuvem(c, x, y, 1, e.pisca > 0 ? ['#ffffff', '#ffffff', '#ffffff'] : ['#3a4262', cheia ? '#7484b8' : '#56608a', cheia ? '#c8dcff' : '#8a96bc']);
  if (e.pisca > 0) return;
  c.fillStyle = cheia && Math.floor(t * 16) % 2 ? '#ffffff' : '#ffe84a';
  for (const s of [-1, 1]) {
    c.fillRect(x + s * 5 - 1, y + 1, 3, 3);
    c.fillStyle = '#0b0630';
    c.fillRect(x + s * 5 - (s > 0 ? 1 : 0), y + 1, 2, 1);
    c.fillStyle = '#ffe84a';
  }
  if (cheia) for (let i = 0; i < 3; i++) c.fillRect(x - 7 + i * 7 + (Math.floor(t * 20 + i) % 2), y + 9, 1, 3);
}

/** A bola que a textura não carregou: xadrez rosa e preto, girando. Oito quadros prontos. */
let giros: HTMLCanvasElement[] | undefined;
function bola(c: Pincel, e: Inimigo) {
  giros ??= Array.from({ length: 8 }, (_, n) => {
    const [f, x] = folha(19, 19);
    const a = (n / 8) * Math.PI * 0.5;
    disco(x, 9, 9, 9, '#0b0630');
    for (let v = -8; v <= 8; v++) for (let u = -8; u <= 8; u++) {
      if (u * u + v * v > 62) continue;
      const p = Math.floor((u * Math.cos(a) + v * Math.sin(a)) / 4 + 9);
      const q = Math.floor((v * Math.cos(a) - u * Math.sin(a)) / 4 + 9);
      x.fillStyle = (p + q) & 1 ? (u + v < -4 ? '#ff9ae0' : '#ff3ac0') : u + v < -4 ? '#4a2a5a' : '#1c0a2a';
      x.fillRect(9 + u, 9 + v, 1, 1);
    }
    return f;
  });
  const x = Math.round(e.x);
  const y = Math.round(e.y);
  c.drawImage(giros[((Math.floor(e.x / 3) % 8) + 8) % 8], x - 9, y - 9);
  for (const s of [-1, 1]) {
    c.fillStyle = '#ffffff';
    c.fillRect(x + s * 3 - 1, y - 2, 3, 4);
    c.fillStyle = '#0b0630';
    c.fillRect(x + s * 3 - (s > 0 ? 1 : 0), y - 1, 2, 2);
    c.fillRect(x + s * 3 - 1, y - 3 + (s * s - 1), 3, 1);
  }
}

/** Quem tem um jeito só seu de aparecer. Os outros só trocam de pé. */
const JEITO: Partial<Record<Tipo, (c: Pincel, e: Inimigo, t: number) => void>> = {
  vazamento,
  nuvem: trovoada,
  bola,
  atraso(c, e, t) {
    const corre = (e.t + e.fase) % 0.95 < 0.26;
    poe(c, corre && Math.floor(t * 20) % 2 ? 'atrasoB' : 'atrasoA', e.x + (corre ? 0 : Math.sin(t * 46) * 0.9), e.y);
  },
  balao(c, e) {
    poe(c, 'balao', e.x, e.y + 1);
  },
  recado(c, e) {
    poe(c, 'recado', e.x, e.y + 1);
  },
  fantasma(c, e, t) {
    // quem olha bem ainda enxerga
    c.globalAlpha = sumido(e) ? 0.2 : Math.min(1, 0.55 + Math.abs(Math.sin(t * 5 + e.fase)) * 0.45);
    poe(c, 'fantasma', e.x, e.y);
    c.globalAlpha = 1;
  },
  caixa(c, e, t) {
    if (e.vida === 3) {
      const b = Math.round(Math.sin(t * 2 + e.x0) * 1.4);
      for (const s of [-1, 1]) for (const d of [12, 5]) linha(c, e.x + s * d + b, e.y - 15, e.x + s * 7, e.y - 7, '#dfe4ff');
      poe(c, 'paraquedas', e.x + b, e.y - 19);
    }
    poe(c, 'caixa', e.x, e.y, e.pisca > 0);
    if (e.vida === 1) linha(c, e.x - 3, e.y - 3, e.x + 4, e.y + 6, '#0b0630');
  },
  fogo(c, e, t) {
    disco(c, e.x, e.y + 1, 10, 'rgba(255,122,31,.2)');
    poe(c, Math.floor(t * 9 + e.fase) % 2 ? 'fogoA' : 'fogoB', e.x, e.y);
  },
  robo(c, e) {
    poe(c, Math.floor(e.t / (4.4 / e.v)) % 2 ? 'roboA' : 'roboB', e.x, e.y);
  },
};

export function inimigo(c: Pincel, e: Inimigo, t: number) {
  if (e.aviso > 0) {
    // de onde o pico vai cair
    if (Math.floor(e.aviso * 12) % 2 === 0) {
      c.fillStyle = 'rgba(255,74,58,.3)';
      c.fillRect(Math.round(e.x) - 3, 20, 7, CHAO - 20);
      escreve(c, '!', e.x + 0.5, 20, '#ffe84a', { meio: true, sombra: '#0b0630' });
    }
    return;
  }
  const jeito = JEITO[e.tipo];
  if (jeito) {
    jeito(c, e, t);
    return;
  }
  if (e.tipo === 'pico') {
    c.fillStyle = 'rgba(255,154,31,.38)';
    c.fillRect(Math.round(e.x) - 1, Math.round(e.y) - 30, 3, 24);
    c.fillStyle = 'rgba(255,232,74,.5)';
    c.fillRect(Math.round(e.x), Math.round(e.y) - 22, 1, 16);
  }
  poe(c, e.tipo === 'pico' ? 'pico' : `${e.tipo}${Math.floor(t * 7 + e.fase * 3 + e.x0) % 2 ? 'A' : 'B'}`, e.x, e.y, e.pisca > 0);
}

export function estouro(c: Pincel, x: number, y: number, t: number, r: number) {
  const k = t / 0.45;
  if (k < 0.18) {
    disco(c, x, y, r * 0.7, '#ffffff');
    return;
  }
  if (k < 0.42) {
    disco(c, x, y, r, '#ff9a1f');
    disco(c, x, y, r * 0.72, '#ffe84a');
    disco(c, x, y, r * 0.36, '#ffffff');
    return;
  }
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r;
    const d = r * (0.6 + k * 0.6);
    disco(c, x + Math.cos(a) * d, y + Math.sin(a) * d, Math.max(0.6, r * 0.28 * (1.25 - k)), k < 0.65 ? '#e3172f' : '#4a2a6a');
  }
}

/** O rollback: buraco negro com o disco passando na frente e a luz de trás dobrada por cima. */
export function buraco(c: Pincel, s: number, cx = CENTRO.x, cy = CENTRO.y, grande = 25) {
  const abre = Math.min(1, s / 0.35) * Math.min(1, Math.max(0, (1.5 - s) / 0.18));
  const R = grande * (1 - (1 - abre) ** 3);
  if (R < 1) return;
  const quente = ['#ffffff', '#ffe84a', '#ff9a1f', '#ff5ac8', '#7a4bff'];
  const gira = s * 9;
  // riscos caindo para dentro
  for (let i = 0; i < 44; i++) {
    const f = (i * 0.618 + s * (0.9 + (i % 5) * 0.12)) % 1;
    const d = R * (4.4 - f * 3.2);
    const a = i * 2.399 + gira * 0.35 + f * 3.2;
    c.fillStyle = quente[2 + (i % 3)];
    c.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d * 0.82), f > 0.6 ? 2 : 1, 1);
  }
  const faixa = (frente: boolean) => {
    const A = R * 2.35;
    for (let x = -Math.round(A); x <= A; x++) {
      const m = Math.sqrt(Math.max(0, 1 - (x / A) ** 2));
      const y = m * R * 0.36;
      const e = Math.max(1, Math.round(m * R * 0.27));
      for (let k = 0; k < e; k++) {
        const q = Math.min(4, Math.floor((k / e) * 2.4 + (Math.abs(x) / A) * 2.6 + ((x * 3 + k * 5 + Math.floor(gira * 6)) % 7 === 0 ? 1 : 0)));
        c.fillStyle = quente[q];
        c.fillRect(Math.round(cx + x), Math.round(cy + (frente ? y - k : -y + k)), 1, 1);
      }
    }
  };
  faixa(false);
  disco(c, cx, cy, R * 1.36, '#7a4bff');
  disco(c, cx, cy, R * 1.28, '#ff5ac8');
  disco(c, cx, cy, R * 1.2, '#ff9a1f');
  disco(c, cx, cy, R * 1.11, '#ffe84a');
  disco(c, cx, cy, R, '#02010a');
  faixa(true);
}

export function araras(c: Pincel, t: number) {
  for (const [i, y, v] of [[0, 92, 26], [1, 104, 26], [2, 84, 21]]) {
    const x = ((t * v + i * 17) % (LARG + 60)) - 24;
    poe(c, Math.floor(t * 6 + i * 1.7) % 2 ? 'araraA' : 'araraB', x - i * 13, y + Math.sin(t * 2 + i) * 3);
  }
}

/** Um bicho andando sozinho: usado na tela de título. */
export function enfeite(c: Pincel, tipo: 'bicho' | 'cuspidor' | 'pico' | 'cadeira' | 'cafe' | 'escudo' | 'rollback' | 'hotfix', x: number, y: number, t = 0) {
  poe(c, tipo === 'bicho' || tipo === 'cuspidor' ? `${tipo}${Math.floor(t * 7 + x * 0.1) % 2 ? 'A' : 'B'}` : tipo, x, y);
}
