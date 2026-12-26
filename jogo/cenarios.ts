// Os lugares do PLANTÃO: um para cada sistema, pintados ponto a ponto, da meia-noite às seis da manhã.
import { BAYER, HORAS, claro, css, disco, folha, fundo, guarda, guardada, linha, manaus, mistura, naHora, rgb, type Pincel, type Rgb } from './arte.ts';
import { escreve } from './fonte.ts';
import { CHAO, LARG } from './motor.ts';

type Cena = {
  /** em cada hora, as cores de cima até o horizonte */
  ceu: readonly (readonly [number, string])[];
  /** o que fica parado: pintado uma vez e guardado */
  pinta: (c: Pincel, ceu: Rgb[], min: number, dia: readonly string[]) => void;
  /** o que se mexe, a cada quadro */
  vive: (c: Pincel, t: number, min: number) => void;
};

// ---------- ferramentas ----------

const R = (c: Pincel, cor: string, x: number, y: number, w: number, h: number) => {
  c.fillStyle = cor;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
/** Sempre o mesmo sorteio para o mesmo número: o cenário não muda entre um quadro e outro. */
const sorte = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Mistura a cor da noite com a do dia. */
const tons = (k: number) => (noite: string, dia: string) => css(mistura(rgb(noite), rgb(dia), k));

function coresEm(ceu: Cena['ceu'], min: number): Rgb[] {
  let i = 0;
  while (i < ceu.length - 2 && min > ceu[i + 1][0]) i++;
  const [ma, a] = ceu[i];
  const [mb, b] = ceu[i + 1];
  const k = Math.max(0, Math.min(1, (min - ma) / (mb - ma)));
  const fim = b.split(' ').map(rgb);
  return a.split(' ').map((v, n) => mistura(rgb(v), fim[n], k));
}

/** Degradê pontilhado, como o das placas de 90: poucas cores, nenhuma meia-cor. */
function degrade(c: Pincel, cores: readonly Rgb[], de: number, ate: number) {
  const h = ate - de;
  const img = c.createImageData(LARG, h);
  for (let y = 0; y < h; y++) {
    const f = (y / h) * (cores.length - 1);
    const b = Math.min(cores.length - 2, Math.floor(f));
    for (let x = 0; x < LARG; x++) {
      const v = f - b > BAYER[(y & 3) * 4 + (x & 3)] ? cores[b + 1] : cores[b];
      img.data.set([v[0], v[1], v[2], 255], (y * LARG + x) * 4);
    }
  }
  c.putImageData(img, 0, de);
}

/** Luz que vai sumindo em volta de um ponto: discos transparentes, com a beirada pontilhada. */
function halo(c: Pincel, cx: number, cy: number, r: number, cor: string, forca = 1, achata = 1) {
  c.save();
  c.fillStyle = cor;
  for (let n = 3; n > 0; n--) {
    c.globalAlpha = forca * 0.3;
    const q = (r * n) / 3;
    for (let y = -Math.floor(q * achata); y <= q * achata; y++) {
      const w = Math.floor(Math.sqrt(Math.max(0, q * q - (y / achata) ** 2)));
      c.fillRect(cx - w, cy + y, 2 * w + 1, 1);
      for (let i = 1; i < 4; i++) if ((cx + cy + y + i) & 1) {
        c.fillRect(cx - w - i, cy + y, 1, 1);
        c.fillRect(cx + w + i, cy + y, 1, 1);
      }
    }
  }
  c.restore();
}

/** Poste aceso: a lâmpada e o cone de luz até o chão. */
function lampada(c: Pincel, x: number, y: number, alto: number, forca: number) {
  if (forca > 0.05) {
    halo(c, x, y + 1, 9, '#ffd98a', forca * 0.8);
    c.fillStyle = `rgba(255,214,130,${0.1 * forca})`;
    for (let i = 0; i < alto; i++) c.fillRect(Math.round(x - 2 - i * 0.3), y + 2 + i, Math.round(5 + i * 0.6), 1);
  }
  R(c, '#fff0b8', x - 2, y, 5, 2);
}

function estrelas(c: Pincel, t: number, min: number, ate: number) {
  const some = Math.max(0, (min - 215) / 90);
  for (let i = 0; i < 44; i++) {
    if (sorte(i) < some) continue;
    c.fillStyle = Math.sin(t * 2 + i * 5) > 0.6 ? '#ffffff' : i % 3 ? '#7f86c0' : '#c4ccff';
    c.fillRect((i * 97 + 31) % LARG, 20 + ((i * 61) % (ate - 20)), 1, 1);
  }
}

function lua(c: Pincel, x: number, y: number, r: number, ceu: Rgb[], min: number) {
  if (min > 300) return;
  halo(c, x, y, r * 3, css(mistura(ceu[5], [255, 250, 220], 0.3)), 0.5);
  disco(c, x, y, r, '#fbf3d6');
  disco(c, x - r * 0.35, y - r * 0.2, r * 0.22, '#e0d6b4');
  disco(c, x + r * 0.3, y + r * 0.35, r * 0.3, '#e6dcba');
}

/** Um fio frouxo entre dois pontos. */
function fio(c: Pincel, x0: number, y0: number, x1: number, y1: number, barriga: number, cor: string) {
  c.fillStyle = cor;
  const n = Math.abs(x1 - x0);
  let antes = y0;
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const y = Math.round(y0 + (y1 - y0) * f + barriga * 4 * f * (1 - f));
    c.fillRect(Math.round(x0 + (x1 - x0) * f), Math.min(y, antes), 1, Math.max(1, Math.abs(y - antes)));
    antes = y;
  }
}

/** Torre de treliça: duas pernas que se fecham e os xis no meio. */
function trelica(c: Pincel, x: number, topo: number, base: number, larg: number, cor: string, passo = 9) {
  const meia = (y: number) => (larg / 2) * (0.16 + (0.84 * (y - topo)) / (base - topo));
  linha(c, x - meia(topo), topo, x - meia(base), base, cor);
  linha(c, x + meia(topo), topo, x + meia(base), base, cor);
  for (let y = topo; y < base; y += passo) {
    const z = Math.min(base, y + passo);
    linha(c, x - meia(y), y, x + meia(z), z, cor);
    linha(c, x + meia(y), y, x - meia(z), z, cor);
  }
}

// ---------- 2. o bairro do provedor de internet ----------

const CASAS = ['#e8a24a', '#d4604e', '#6fb4c6', '#e6cc6c', '#8fbc84', '#c482b4', '#dcdcd2', '#d98a62'];
let janelas: [number, number][] = [];
const morro = (x: number) => 176 - 40 * Math.exp(-(((x - 122) / 66) ** 2)) - Math.sin(x * 0.11) * 1.5;
const BAIRRO: Cena = {
  ceu: [
    [0, '#030a1e #05112c #081a3a #0c2448 #123056 #1b3e62 #284e6c #3a5f74'],
    [170, '#040b22 #071432 #0b1e42 #112a52 #193860 #25486c #355a76 #4a6c7e'],
    [260, '#0a1440 #122056 #20306c #363f7e #564e88 #7c5e8c #a6708a #cc8684'],
    [320, '#1a3a80 #2c5296 #4a6ca6 #7284ae #a09cb0 #cdb2a8 #eec494 #ffd27c'],
    [360, '#3a84d4 #5c9cdc #82b2e2 #a8c6e4 #c8d6e0 #e2e0d0 #f4e6b8 #ffeaa0'],
  ],
  pinta(c, ceu, min) {
    const k = claro(min);
    const tom = tons(k);
    degrade(c, ceu, 0, 186);
    lua(c, 178, 52, 9, ceu, min);
    const serra = css(mistura(ceu[5], rgb('#0a1a34'), 0.6 - k * 0.35));
    for (let x = 0; x < LARG; x++) R(c, serra, x, 160 - Math.sin(x * 0.03 + 1) * 9 - Math.sin(x * 0.083) * 4, 1, 80);
    for (let x = 0; x < LARG; x++) R(c, tom('#0b1730', '#5e7f56'), x, morro(x), 1, CHAO - morro(x));

    // a torre do provedor, no alto do morro
    const ferro = tom('#4a6288', '#59637a');
    trelica(c, 122, 60, 138, 20, ferro);
    R(c, ferro, 121, 50, 2, 10);
    for (const [x, y] of [[116, 74], [129, 82], [115, 92]]) {
      disco(c, x, y, 3, tom('#8fa6c8', '#f4f4ee'));
      disco(c, x + (x < 122 ? 1 : -1), y, 1, tom('#2b3c5a', '#a8b2c0'));
    }

    // as casas sobem o morro, da mais longe para a mais perto
    janelas = [];
    for (let r = 0; r < 7; r++) {
      const base = 158 + r * 13;
      for (let x = -((r * 7) % 12), n = 0; x < LARG; n++) {
        const s = sorte(r * 41 + n * 7);
        const w = 13 + Math.floor(s * 8);
        const h = 11 + Math.floor(sorte(r * 17 + n) * 5) + (r >> 1);
        const x0 = x;
        x += w;
        if (base - 6 < morro(x0 + w / 2)) continue;
        const dia = rgb(CASAS[Math.floor(sorte(r * 5 + n * 13) * CASAS.length)]);
        const noite = mistura(dia, [8, 14, 44], 0.85 - r * 0.012);
        R(c, tom('#060c20', '#3c4a4a'), x0, base - h - 1, w, h + 14);
        R(c, css(mistura(noite, dia, k)), x0 + 1, base - h, w - 1, h + 13);
        R(c, css(mistura(mistura(noite, [255, 255, 255], 0.14), mistura(dia, [255, 255, 255], 0.35), k)), x0 + 1, base - h, w - 1, 1);
        // telhado ou laje com caixa-d'água
        if (s < 0.45) for (let i = 0; i < 4; i++) R(c, tom('#3a1c2c', '#a8543c'), x0 + i, base - h - 1 - i, w + 1 - i * 2, 1);
        else if (s > 0.72) {
          R(c, tom('#16305e', '#3a7ad0'), x0 + 3, base - h - 5, 6, 4);
          R(c, tom('#24508c', '#6aa4ec'), x0 + 3, base - h - 5, 6, 1);
        }
        for (let a = x0 + 3; a < x0 + w - 3; a += 6) {
          const acesa = sorte(a * 3 + r * 29) < 0.4 - k * 0.36;
          R(c, acesa ? '#e0a850' : tom('#0a1430', '#4a6472'), a, base - h + 4, 3, 4);
          if (acesa) R(c, '#ffdc8a', a, base - h + 4, 3, 1);
          if (sorte(a + r * 11) < 0.4) janelas.push([a, base - h + 4]);
        }
      }
    }

    // postes e o emaranhado de fios
    const preto = tom('#04060f', '#33363c');
    for (const [y0, y1, b] of [[108, 112, 16], [110, 114, 22], [116, 117, 13], [118, 121, 27], [124, 122, 19]]) {
      fio(c, 26, y0, 200, y1, b, preto);
      fio(c, -40, y0 - 6, 26, y0, b * 0.5, preto);
      fio(c, 200, y1, 262, y0 - 9, b * 0.5, preto);
    }
    for (const x of [26, 200]) {
      R(c, preto, x - 1, 100, 3, CHAO - 100);
      R(c, preto, x - 9, 107, 19, 2);
      R(c, preto, x - 7, 115, 15, 2);
      R(c, preto, x + 2, 122, 6, 10);
      for (let i = 0; i < 9; i++) fio(c, x - 8 + i, 112 + (i % 4) * 3, x + 9 - i, 116 + ((i * 3) % 5) * 2, 5, preto);
      R(c, preto, x - 12, 134, 12, 1);
      lampada(c, x - 12, 135, 60, 1 - k);
    }
    // um gato no fio
    c.fillStyle = preto;
    for (const [x, y, w, h] of [[84, 118, 8, 4], [90, 115, 4, 4], [90, 114, 1, 1], [93, 114, 1, 1], [85, 122, 1, 3], [90, 122, 1, 3]]) c.fillRect(x, y, w, h);
  },
  vive(c, t, min) {
    estrelas(c, t, min, 120);
    // o sinal saindo da torre
    for (let i = 0; i < 3; i++) {
      const f = (t * 0.55 + i / 3) % 1;
      const r = 5 + f * 34;
      c.fillStyle = `rgba(122,240,255,${0.65 * (1 - f)})`;
      for (const lado of [0, Math.PI]) for (let a = -0.6; a <= 0.6; a += 1.1 / r) c.fillRect(Math.round(122 + Math.cos(a + lado) * r), Math.round(52 + Math.sin(a + lado) * r), 1, 1);
    }
    disco(c, 122, 49, Math.floor(t * 1.6) % 2 ? 2 : 1, Math.floor(t * 1.6) % 2 ? '#ff4a3a' : '#7a1a2a');
    if (min < 290) for (let i = 0; i < 7; i++) {
      const [x, y] = janelas[(i * 13 + Math.floor(t * 0.4 + i * 0.37) * 7) % janelas.length] ?? [-9, 0];
      R(c, '#ffe08a', x, y, 3, 4);
    }
    // o rabo do gato
    const p = Math.round(Math.sin(t * 2.4) * 2);
    c.fillStyle = min > 300 ? '#33363c' : '#04060f';
    c.fillRect(82, 114 - p, 1, 5 + p);
    c.fillRect(81 - (p > 0 ? 1 : 0), 113 - p, 2, 1);
  },
};

// ---------- 3. o ciberespaço da Silver Wolf ----------

const PISO = 170;
const CIBER: Cena = {
  ceu: [
    [0, '#04010f #08031e #100630 #1a0a46 #280e5c #3a1274 #521a88 #702498'],
    [240, '#060214 #0c0528 #150a40 #220f58 #341670 #4c1e88 #6a289a #8c34a8'],
    [360, '#120640 #200c60 #341482 #4e1ea0 #702cb8 #9c3eca #cc58d4 #ff86d6'],
  ],
  pinta(c, ceu, min) {
    const tom = tons(claro(min));
    degrade(c, ceu, 0, PISO);
    // o buraco negro lá no alto, com a luz dobrada em volta
    halo(c, 112, 80, 64, css(ceu[7]), 0.42, 0.8);
    const quente = ['#fff6d8', '#ffd66a', '#ff9a4a', '#e0509a', '#7a3ac0'];
    const faixa = (frente: boolean) => {
      for (let x = -54; x <= 54; x++) {
        const m = Math.sqrt(1 - (x / 55) ** 2);
        const e = Math.max(1, Math.round(m * 5));
        for (let i = 0; i < e; i++) {
          const q = Math.min(4, Math.floor((i / e) * 2.2 + (Math.abs(x) / 55) * 3 + ((x * 3 + i * 5) & 7 ? 0 : 1)));
          c.fillStyle = quente[q];
          c.fillRect(112 + x, Math.round(80 - x * 0.12 + (frente ? m * 7 - i : -m * 7 + i)), 1, 1);
        }
      }
    };
    faixa(false);
    for (const [r, cor] of [[23, '#7a3ac0'], [21.5, '#e0509a'], [20, '#ff9a4a'], [18.6, '#ffe9b0'], [17, '#020008']] as const) disco(c, 112, 80, r, cor);
    faixa(true);
    // a cidade de dados no horizonte
    for (let i = 0, x = 0; x < LARG; i++) {
      const w = 7 + Math.floor(sorte(i) * 9);
      const h = 8 + sorte(i + 60) * 30 * (0.35 + Math.abs(x - 112) / 112);
      R(c, tom('#0a0420', '#3a1270'), x, PISO - h, w, h);
      R(c, i % 3 ? tom('#5a2aa0', '#ff7ae0') : tom('#1f7a96', '#7af0ff'), x, PISO - h, w, 1);
      R(c, tom('#2a1260', '#9a4ad0'), x, PISO - h, 1, h);
      for (let y = PISO - h + 4; y < PISO - 3; y += 4) if (sorte(x + y * 3) < 0.4) R(c, i % 3 ? '#c858d8' : '#58d8e8', x + 2 + (y % 3), y, 2, 1);
      x += w;
    }
    // o chão de grade
    R(c, tom('#05010f', '#2a0a52'), 0, PISO, LARG, CHAO - PISO);
    R(c, tom('#ff5ac8', '#ffd0f0'), 0, PISO, LARG, 1);
    for (let i = -14; i <= 14; i++) linha(c, 112 + i * 7, PISO, 112 + i * 34, CHAO, tom(i % 2 ? '#3a1478' : '#5a1f9a', '#c04ad0'));
  },
  vive(c, t, min) {
    estrelas(c, t, Math.min(min, 230), 150);
    for (let i = 0; i < 7; i++) {
      const z = (i + ((t * 0.7) % 1)) / 7;
      c.fillStyle = `rgba(${min > 300 ? '255,150,230' : '200,70,210'},${0.25 + z * 0.6})`;
      c.fillRect(0, Math.round(PISO + (CHAO - PISO) * z * z), LARG, 1);
    }
    // faíscas girando para dentro do buraco
    for (let i = 0; i < 26; i++) {
      const f = (i * 0.618 + t * (0.16 + (i % 4) * 0.03)) % 1;
      const d = 74 - f * 52;
      const a = i * 2.399 + t * 0.7 + f * 4;
      c.fillStyle = ['#ffd66a', '#ff9a4a', '#ff5ac8', '#7af0ff'][i % 4];
      c.fillRect(Math.round(112 + Math.cos(a) * d), Math.round(80 + Math.sin(a) * d * 0.34 - Math.cos(a) * d * 0.12), f > 0.6 ? 2 : 1, 1);
    }
    // mensagens caindo nas beiradas
    for (let i = 0; i < 14; i++) {
      const x = i < 7 ? 4 + i * 6 : LARG - 6 - (i - 7) * 6;
      const y = 24 + ((t * (22 + (i % 5) * 9) + sorte(i) * 200) % 142);
      for (let q = 0; q < 6; q++) {
        if (y - q * 5 < 22) break;
        c.fillStyle = `rgba(122,240,255,${(q ? 0.34 - q * 0.05 : 0.85)})`;
        c.fillRect(x, Math.round(y - q * 5), 1 + ((i + q + Math.floor(t * 6)) % 3), 3);
      }
    }
  },
};

// ---------- 4. o porto das importações ----------

const LATAS = ['#c8402e', '#2f6fc0', '#2f9a62', '#e0a832', '#8c4ab0', '#d8d4c8', '#d86a28'];
/** Contêiner visto de frente ou de lado, com as ondas da chapa. */
function lata(c: Pincel, x: number, y: number, w: number, h: number, n: number, k: number, escuro = 0.66) {
  const dia = rgb(LATAS[n % LATAS.length]);
  const cor = mistura(mistura(dia, [6, 10, 34], escuro), dia, k);
  R(c, css(mistura(cor, [0, 0, 10], 0.6)), x, y, w, h);
  R(c, css(cor), x, y, w - 1, h - 1);
  R(c, css(mistura(cor, [255, 255, 255], 0.2)), x, y, w - 1, 1);
  if (h < 8) return;
  c.fillStyle = css(mistura(cor, [0, 0, 10], 0.28));
  for (let i = 3; i < w - 3; i += 3) c.fillRect(Math.round(x + i), Math.round(y + 2), 1, Math.round(h - 4));
}
const PORTO: Cena = {
  ceu: [
    [0, '#040816 #071022 #0c1a30 #13263e #1d344c #2b4458 #3e5562 #58686a'],
    [170, '#050a1c #09132a #0f1f3a #182c4a #243c5a #345066 #4a6270 #687674'],
    [260, '#0c1638 #16244e #263664 #3e4876 #605a80 #8a6c80 #b87f78 #e09868'],
    [320, '#1c3c7a #30548e #50709e #7c8ca6 #aca6a4 #d8ba96 #f4c880 #ffd46c'],
    [360, '#3a8ad0 #5aa0d8 #80b6de #a8cadf #c8d8da #e4e0c8 #f6e4a8 #ffe68c'],
  ],
  pinta(c, ceu, min) {
    const k = claro(min);
    const tom = tons(k);
    degrade(c, ceu, 0, 158);
    lua(c, 88, 48, 8, ceu, min);
    degrade(c, [...ceu].reverse().map((v) => mistura(v, [4, 14, 34], 0.45 - k * 0.2)), 158, CHAO);

    // o navio, carregado até em cima
    const casco = tom('#1a1024', '#7a2a2a');
    for (let y = 0; y < 20; y++) R(c, y > 14 ? tom('#0c0a16', '#3a2030') : casco, 74 + Math.max(0, y - 6) * 0.7, 140 + y, 160, 1);
    R(c, tom('#4a5a78', '#e8e4d8'), 74, 139, 160, 1);
    for (let l = 0; l < 5; l++) for (let i = 0; i < 11; i++) if (sorte(l * 9 + i) > l * 0.13) lata(c, 80 + i * 10, 133 - l * 6, 10, 6, Math.floor(sorte(i * 3 + l * 11) * 7), k, 0.7);
    R(c, tom('#39465e', '#f0ece0'), 194, 98, 20, 42);
    R(c, tom('#53637e', '#ffffff'), 190, 98, 28, 3);
    for (let y = 105; y < 134; y += 6) for (let x = 196; x < 212; x += 4) R(c, sorte(x + y) < 0.7 - k * 0.6 ? '#ffd87a' : tom('#141c2e', '#7a94a8'), x, y, 2, 2);
    R(c, tom('#7a2a24', '#d8462e'), 201, 88, 7, 10);

    // guindastes
    const ferro = tom('#7a3420', '#ec6a2c');
    const sombra = tom('#48201c', '#b84a20');
    for (const [x, y, w] of [[18, 62, 106], [150, 74, 92]]) {
      for (const [a, b] of [[0, 0], [26, 8]]) {
        R(c, sombra, x + a + 3, y, 2, 206 - y);
        R(c, ferro, x + a, y, 3, 206 - y + (b ? 0 : 2));
      }
      for (let q = y + 18; q < 190; q += 34) {
        R(c, ferro, x, q, 29, 2);
        linha(c, x + 2, q + 2, x + 27, q + 33, sombra);
      }
      R(c, ferro, x - 16, y, w, 3);
      R(c, sombra, x - 16, y + 3, w, 1);
      for (let q = x - 14; q < x + w - 18; q += 7) linha(c, q, y - 5, q + 6, y, sombra);
      R(c, ferro, x - 14, y - 6, w - 6, 1);
      linha(c, x + 13, y - 24, x - 14, y, ferro);
      linha(c, x + 13, y - 24, x + w - 18, y, ferro);
      R(c, ferro, x + 12, y - 25, 3, 25);
    }

    // o cais e as pilhas
    R(c, tom('#141a28', '#8a8a82'), 0, 206, LARG, CHAO - 206);
    R(c, tom('#33405a', '#c8c4b4'), 0, 206, LARG, 1);
    for (let x = 0; x < LARG; x += 14) R(c, tom('#e0a832', '#ffd23a'), x, 208, 7, 1);
    for (const [x, y, n] of [[-14, 219, 0], [20, 219, 3], [-14, 202, 1], [14, 202, 6], [-14, 185, 4], [172, 219, 2], [206, 219, 0], [180, 202, 5], [214, 202, 1], [196, 185, 3]]) lata(c, x, y, 34, 17, n, k, 0.56);
    for (const x of [86, 138]) {
      R(c, tom('#0c101c', '#4a5058'), x, 168, 2, 42);
      R(c, tom('#0c101c', '#4a5058'), x - 5, 167, 12, 1);
      for (const d of [-4, 6]) lampada(c, x + d, 168, 40, 1 - k);
    }
  },
  vive(c, t, min) {
    estrelas(c, t, min, 84);
    // o carrinho do guindaste leva um contêiner para lá e para cá
    const x = 74 + Math.sin(t * 0.5) * 24;
    const y = 88 + Math.sin(t * 0.37) * 10;
    R(c, '#2e3148', x - 5, 66, 10, 3);
    linha(c, x - 4, 69, x - 6, y, '#aab2cc');
    linha(c, x + 4, 69, x + 6, y, '#aab2cc');
    lata(c, x - 11, y, 22, 10, 0, claro(min), 0.4);
    for (const [a, b, q] of [[32, 37, 0], [164, 49, 1], [205, 86, 2]]) R(c, Math.floor(t * 1.4 + q * 0.5) % 2 ? '#ff4a3a' : '#5a1420', a, b, 2, 2);
    c.fillStyle = min > 300 ? 'rgba(255,255,255,.4)' : 'rgba(200,220,255,.2)';
    for (let i = 0; i < 20; i++) c.fillRect(((i * 47 + Math.floor(t * (2 + (i % 3)))) % (LARG + 20)) - 14, 162 + ((i * 7) % 42), 6 + (i % 4) * 3, 1);
    c.fillStyle = 'rgba(255,216,122,.35)';
    if (min < 300) for (let i = 0; i < 8; i++) c.fillRect(Math.round(200 + Math.sin(t * 2 + i * 1.7) * 3 - (i % 3)), 163 + i * 4, 5 - (i >> 1), 1);
  },
};

// ---------- 5. a tempestade na linha de força ----------

const TORRES = [[44, 78, 214, 40], [136, 118, 206, 24], [192, 144, 202, 14]] as const;
const RAIO = [[0, 0], [-7, 14], [1, 16], [-9, 36], [0, 38], [-14, 66]] as const;
const TEMPESTADE: Cena = {
  ceu: [
    [0, '#060911 #0a101b #101926 #182432 #222f3e #2e3c49 #3c4a55 #4c5a60'],
    [170, '#070b15 #0c1320 #131d2c #1c2939 #283646 #364452 #46545e #58666a'],
    [260, '#0e172a #17233a #24334a #34455a #48576a #5e6a76 #767e80 #90928a'],
    [320, '#28405c #3a546e #50697e #6a7f8c #869498 #a4a8a0 #c2bca4 #dccea4'],
    [360, '#4a84b4 #629ac0 #80aeca #9ec0d0 #bacdd0 #d2d8c8 #e6e0b8 #f4e6a4'],
  ],
  pinta(c, ceu, min) {
    const k = claro(min);
    const tom = tons(k);
    degrade(c, ceu, 0, 204);
    // o teto de nuvens: três camadas, cada uma com a barriga mais clara que o topo
    for (const [y, r, a, b] of [[76, 18, '#26323f', '#b4c0c6'], [54, 21, '#1b2531', '#98a6b0'], [30, 23, '#111922', '#7c8c98']] as const) {
      const bolas = Array.from({ length: 13 }, (_, i) => [i * 19 - 6 + sorte(i + y) * 9, r * (0.6 + sorte(i * 3 + y) * 0.55)] as const);
      const base = rgb(a);
      const dia = rgb(b);
      for (const [d, claridade] of [[2, 0.34], [0, 0.2], [-3, 0.09], [-6, 0]] as const) {
        const cor = css(mistura(mistura(base, [150, 172, 196], claridade), mistura(dia, [255, 255, 255], claridade), k));
        for (const [i, [x, q]] of bolas.entries()) disco(c, x + (d < 0 ? Math.sin(i * 2) * 3 : 0), y + d, q - (d < -4 ? 1 : 0), cor);
        if (d === -6) R(c, cor, 0, 0, LARG, y - 4);
      }
    }

    // a cidade: a cada hora, mais um quarteirão no escuro
    for (let i = 0, x = -3; x < LARG; i++) {
      const w = 9 + Math.floor(sorte(i + 5) * 9);
      const h = 12 + sorte(i + 90) * 26;
      const luz = sorte(i + 33) * 300 > min;
      R(c, tom('#0c131d', '#6c7c88'), x, 204 - h, w, h);
      R(c, tom('#22303f', '#9aa8b0'), x, 204 - h, w, 1);
      for (let a = x + 2; a < x + w - 2; a += 3) for (let b = 204 - h + 3; b < 200; b += 4) if (sorte(a * 7 + b * 3) < 0.5) R(c, luz ? '#ffd27a' : tom('#141d29', '#566672'), a, b, 1, 2);
      x += w + 1;
    }

    const ferro = tom('#5c6c80', '#3a444e');
    const cabo = tom('#2c3846', '#48525c');
    const pontas = TORRES.map(([x, y, , w]) => [[x - w * 0.62, y + w * 0.34], [x + w * 0.62, y + w * 0.34], [x - w * 0.5, y + w * 0.72], [x + w * 0.5, y + w * 0.72]]);
    for (const n of [0, 1, 2, 3]) {
      fio(c, -60, 60 + n * 9, pontas[0][n][0], pontas[0][n][1], 14, cabo);
      fio(c, pontas[0][n][0], pontas[0][n][1], pontas[1][n][0], pontas[1][n][1], 11, cabo);
      fio(c, pontas[1][n][0], pontas[1][n][1], pontas[2][n][0], pontas[2][n][1], 6, cabo);
      fio(c, pontas[2][n][0], pontas[2][n][1], 250, 158, 5, cabo);
    }
    for (const [i, [x, y, base, w]] of TORRES.entries()) {
      trelica(c, x, y, base, w, ferro, Math.max(5, w * 0.3));
      for (const n of [0, 2]) {
        const [[ax, ay], [bx]] = [pontas[i][n], pontas[i][n + 1]];
        R(c, ferro, ax, ay - w * 0.06, bx - ax + 1, 1);
        linha(c, ax, ay - w * 0.06, x, y + (n ? w * 0.4 : 0), ferro);
        linha(c, bx, ay - w * 0.06, x, y + (n ? w * 0.4 : 0), ferro);
        for (const q of [ax, bx]) R(c, tom('#a8c0d8', '#e8e4d8'), q, ay - 1, 1, 3);
      }
    }

    // a subestação
    R(c, tom('#0a0f17', '#4c565c'), 0, 212, LARG, CHAO - 212);
    for (let x = 6; x < LARG; x += 38) {
      R(c, tom('#1c2836', '#7c8a92'), x, 206, 24, 24);
      R(c, tom('#2f4052', '#a4b0b4'), x, 206, 24, 1);
      for (let i = 2; i < 22; i += 3) R(c, tom('#101924', '#5e6c74'), x + i, 210, 1, 18);
      for (const q of [3, 11, 19]) {
        R(c, tom('#a86a4a', '#d08a62'), x + q, 196, 2, 10);
        for (let y = 197; y < 206; y += 3) R(c, tom('#c88a62', '#e8b088'), x + q - 1, y, 4, 1);
      }
    }
    for (let x = 0; x < LARG; x += 5) R(c, tom('#2a3848', '#8a949a'), x, 222, 1, 14);
    R(c, tom('#2a3848', '#8a949a'), 0, 224, LARG, 1);
  },
  vive(c, t, min) {
    // de vez em quando, um raio longe clareia tudo
    const f = (t + 1.1) % 4.6;
    if (f < 0.34 && Math.floor(f * 24) % 3 !== 1 && min < 340) {
      c.fillStyle = 'rgba(200,220,255,.16)';
      c.fillRect(0, 0, LARG, 204);
      const n = Math.floor((t + 1.1) / 4.6);
      const x = 30 + sorte(n) * 170;
      for (let i = 1; i < RAIO.length; i++) for (const d of [0, 1]) linha(c, x + RAIO[i - 1][0] + d, 88 + RAIO[i - 1][1], x + RAIO[i][0] + d, 88 + RAIO[i][1], d ? '#9fc4ff' : '#ffffff');
    }
    if (min < 345) {
      c.fillStyle = 'rgba(170,200,230,.3)';
      for (let i = 0; i < 46; i++) {
        const y = (t * (210 + (i % 5) * 22) + i * 53) % 216;
        const x = (i * 41 + 300 - y * 0.24) % LARG;
        c.fillRect(Math.round(x), Math.round(y) + 20, 1, 4);
        c.fillRect(Math.round(x) - 1, Math.round(y) + 24, 1, 3);
      }
    }
    // centelhas nos isoladores
    const q = Math.floor(t * 3) % 6;
    if (Math.floor(t * 18) % 3) {
      const x = 6 + q * 38 + 4;
      for (let i = 0; i < 8; i++) R(c, i % 2 ? '#ffffff' : '#7af0ff', x + i, 196 + Math.sin(t * 50 + i * 2.4) * 2, 1, 1);
    }
    for (const [i, [x, y]] of TORRES.entries()) R(c, Math.floor(t * 1.2 + i * 0.4) % 2 ? '#ff4a3a' : '#4a1420', x - 1, y - 2, 2, 2);
  },
};

// ---------- 6. a floresta ----------

const copas = (x: number, n: number) => Math.abs(Math.sin(x * (0.09 + n * 0.02) + n * 2)) * 9 + Math.abs(Math.sin(x * 0.23 + n)) * 4 + Math.abs(Math.sin(x * 0.61 + n * 3)) * 2;
const FLORESTA: Cena = {
  ceu: [
    [0, '#020a12 #04121a #071c24 #0b282e #123638 #1b4642 #28584c #3a6c56'],
    [170, '#030c15 #051520 #09212a #0f2e34 #173e40 #22504a #326454 #46785e'],
    [260, '#081a24 #0e2832 #183a40 #28504c #3e6856 #5c805e #869864 #b6ae68'],
    [320, '#1c4a5a #2c6468 #447e74 #64987c #8cb082 #b6c486 #dcd484 #f6dc7c'],
    [360, '#4aa0b4 #66b2b8 #86c2ba #a6d0b8 #c4dcb2 #dee4a8 #f2e898 #ffea8a'],
  ],
  pinta(c, ceu, min) {
    const k = claro(min);
    const tom = tons(k);
    degrade(c, ceu, 0, 176);
    lua(c, 142, 62, 14, ceu, min);
    // fogo longe, atrás das árvores
    halo(c, 198, 148, 54, tom('#a83c18', '#ffb060'), 0.6, 0.7);
    halo(c, 198, 150, 30, tom('#ff7a2a', '#ffcc80'), 0.7, 0.6);
    for (let i = 0; i < 9; i++) disco(c, 196 - i * 3 + Math.sin(i * 1.9) * 5, 136 - i * 11, 5 + i * 1.3, css(mistura(ceu[Math.max(0, 6 - i)], rgb('#14181c'), 0.42 - k * 0.2)));

    // três paredes de mata, com neblina entre elas
    for (const [n, y, a, b] of [[0, 148, '#123a38', '#7aa87a'], [1, 164, '#0b2a28', '#4f8a5c'], [2, 184, '#061c1a', '#2f6a44']] as const) {
      const cor = tom(a, b);
      const luz = css(mistura(rgb(a), ceu[6], 0.28 + k * 0.2));
      for (let x = 0; x < LARG; x++) {
        const h = copas(x, n) * (n === 0 ? 0.7 : 1);
        R(c, cor, x, y - h, 1, CHAO - y + h);
        if ((x + n) % 3) R(c, luz, x, y - h, 1, 1);
        for (let q = 1; q < 6; q++) if (sorte(x * 3 + q * 17 + n * 101) < 0.16) R(c, luz, x, y - h + q * 3, 1, 1);
      }
      for (let i = 0; i < 5; i++) {
        const x = (i * 53 + n * 29 + 12) % LARG;
        const alto = 12 + sorte(i + n * 7) * 14;
        R(c, cor, x, y - alto - 6, 1 + (n > 1 ? 1 : 0), alto + 4);
        for (const [d, r] of [[-4, 4], [4, 4], [0, 5]]) disco(c, x + d, y - alto - 6 + Math.abs(d) * 0.4, r, cor);
      }
      const [r, g, b2] = mistura(ceu[6], [220, 240, 230], 0.2);
      c.fillStyle = `rgba(${r | 0},${g | 0},${b2 | 0},.1)`;
      for (let q = 0; q < 6; q++) for (let i = 0; i < 4; i++) {
        const l = 90 - Math.abs(q - 2.5) * 22;
        c.fillRect(Math.round(((i * 71 + n * 37) % 250) - 40 + Math.sin(q + i) * 8), y + 4 + q * 2, l, 2);
      }
    }

    // o igarapé
    for (let y = 190; y < CHAO; y++) {
      const f = (y - 190) / 46;
      const x = 128 + Math.sin(f * 4.2) * 26 * f - f * 16;
      const w = 5 + f * f * 62;
      R(c, css(mistura(ceu[Math.round(7 - f * 4)], [4, 22, 30], 0.34 - k * 0.2)), x - w / 2, y, w, 1);
      if (y % 5 === 0) R(c, css(mistura(ceu[7], [255, 255, 240], 0.3)), x - w * 0.2 + Math.sin(y) * w * 0.2, y, w * 0.3, 1);
    }

    // a samaúma, maior que tudo
    const casca = tom('#101f1d', '#6a5a44');
    const clara = tom('#2f4a40', '#a89470');
    for (let y = 40; y < CHAO; y++) {
      const raiz = Math.max(0, (y - 160) / 76) ** 2 * 34;
      const w = 19 + (y - 40) * 0.02 + raiz;
      R(c, casca, 26 - w / 2 - raiz * 0.2, y, w + raiz * 0.5, 1);
      if (sorte(y) < 0.8) R(c, clara, 26 - w / 2 + 2, y, 2 + (raiz > 3 ? 1 : 0), 1);
      if (sorte(y + 400) < 0.5) R(c, clara, 27 + raiz * 0.28, y, 1, 1);
      if (raiz > 6) R(c, clara, 27 + raiz * 0.75, y, 1, 1);
    }
    for (const [x, y, r] of [[2, 34, 16], [26, 28, 20], [52, 34, 15], [70, 28, 11], [12, 50, 10], [44, 47, 9]]) disco(c, x, y, r, tom('#04120f', '#2a5c38'));
    for (let i = 0; i < 90; i++) {
      const x = sorte(i) * 82;
      const y = 14 + sorte(i + 200) * 40;
      R(c, tom('#0f2c22', '#4c8a4c'), x, y - Math.abs(x - 30) * 0.12, 2, 1);
    }
    // cipós
    for (const [x, y] of [[8, 104], [39, 92], [50, 74], [63, 62]]) {
      fio(c, x, 40, x + 5, y, 6, tom('#0b1f18', '#3e6a3c'));
      disco(c, x + 5, y + 1, 1, tom('#143a28', '#5c9a4c'));
    }
    // folhas na frente
    for (const [x, y, lado] of [[224, 236, -1], [208, 240, -1], [70, 242, 1]]) {
      for (let f = 0; f < 6; f++) {
        const a = -Math.PI / 2 + lado * (f * 0.27 - 0.2);
        for (let d = 0; d < 34; d++) {
          const q = Math.round(Math.sin((d / 34) * Math.PI) * 3);
          R(c, d % 4 ? tom('#041410', '#2c6a3a') : tom('#123426', '#5ca04c'), x + Math.cos(a) * d, y + Math.sin(a) * d + (d * d) / 90 - q / 2, 1, q + 1);
        }
      }
    }
  },
  vive(c, t, min) {
    estrelas(c, t, min, 110);
    // o clarão do fogo tremendo
    for (let i = 0; i < 9; i++) {
      const h = 3 + Math.abs(Math.sin(t * 7 + i * 2.1)) * 6;
      R(c, i % 3 ? '#ff7a1f' : '#ffd24a', 180 + i * 4.4, 142 - copas(180 + i * 4, 0) * 0.7 - h + 5, 2, h);
    }
    if (min < 320) {
      for (let i = 0; i < 16; i++) {
        const x = 60 + sorte(i) * 156 + Math.sin(t * 0.7 + i * 2) * 9;
        const y = 150 + sorte(i + 30) * 74 + Math.sin(t * 1.1 + i) * 5;
        const b = Math.sin(t * 2.2 + i * 1.7);
        if (b > 0) R(c, b > 0.6 ? '#f4ffb0' : '#8ac84a', x, y, b > 0.8 ? 2 : 1, 1);
      }
      // alguém olhando do mato
      if (t % 5 > 0.22) for (const x of [186, 192]) R(c, '#ffd24a', x, 219, 2, t % 5 < 0.4 ? 1 : 2);
    }
    c.fillStyle = 'rgba(210,255,235,.3)';
    for (let i = 0; i < 5; i++) c.fillRect(Math.round(108 + Math.sin(i * 3 + t * 0.9) * (6 + i * 4)), 202 + i * 7, 6 + i * 3, 1);
  },
};

// ---------- 7. a avenida ----------

const FUGA = { x: 112, y: 172 };
const PLACAS = [[14, 64, 'VPN', '#7af0ff'], [177, 82, '24H', '#ff5ac8']] as const;
const AVENIDA: Cena = {
  ceu: [
    [0, '#06041c #0b0730 #140b46 #20105c #301670 #451e82 #602a90 #803a9a'],
    [170, '#070520 #0d0938 #180e50 #261468 #381c7c #50268e #6e349a #9046a2'],
    [260, '#0c0c46 #171660 #2a207a #452c8e #683c9c #92509e #c06a98 #e68a8c'],
    [320, '#1e3488 #3450a0 #5670b2 #848ebc #b6a6b6 #dfba9e #f8c884 #ffd470'],
    [360, '#3c8cdc #5ea2e2 #84b8e6 #accce6 #cedade #e8e2c8 #f8e6aa #ffe88e'],
  ],
  pinta(c, ceu, min) {
    const k = claro(min);
    const tom = tons(k);
    degrade(c, ceu, 0, 186);
    halo(c, FUGA.x, FUGA.y, 72, css(mistura(ceu[7], [255, 190, 200], 0.4)), 0.5, 0.8);
    // os prédios de longe
    for (let i = 0, x = 40; x < 184; i++) {
      const w = 6 + Math.floor(sorte(i + 3) * 8);
      const h = 14 + sorte(i + 70) * 22 + (Math.abs(x - 112) / 72) * 26;
      R(c, css(mistura(ceu[5], rgb('#160c40'), 0.55 - k * 0.3)), x, 182 - h, w, h);
      for (let y = 182 - h + 3; y < 178; y += 4) if (sorte(x + y) < 0.4) R(c, tom('#e09a6a', '#7a6a90'), x + 1 + (y % 3), y, 1, 1);
      x += w;
    }
    // os de perto, dos dois lados, cada vez maiores
    for (const [x, w, y, n] of [[52, 18, 118, 0], [154, 18, 126, 1], [32, 24, 88, 2], [168, 26, 94, 3], [-2, 40, 40, 4], [190, 40, 58, 5]]) {
      const dia = rgb(['#8a90b4', '#b49a90', '#7c98b0', '#a08cb0', '#6c82a4', '#a8887c'][n]);
      const cor = mistura(mistura(dia, [10, 6, 44], 0.82 - n * 0.015), dia, k);
      R(c, css(mistura(cor, [0, 0, 20], 0.5)), x - 1, y - 1, w + 2, CHAO - y);
      R(c, css(cor), x, y, w, CHAO - y);
      R(c, css(mistura(cor, [255, 255, 255], 0.22)), x, y, w, 1);
      // a parede virada para a avenida é mais escura
      R(c, css(mistura(cor, [0, 0, 20], 0.34)), n % 2 ? x : x + w - 5, y + 1, 5, CHAO - y);
      const passo = n > 3 ? 5 : 4;
      for (let b = y + 5; b < CHAO - 6; b += passo + 1) {
        for (let a = x + 2; a < x + w - 2; a += passo) {
          const s = sorte(a * 5 + b * 3 + n * 77);
          R(c, s < 0.42 - k * 0.36 ? (s < 0.08 ? '#7af0ff' : s < 0.3 ? '#ffcf7a' : '#ff9a6a') : css(mistura(cor, k > 0.5 ? [220, 240, 255] : [0, 0, 24], 0.32)), a, b, passo - 2, passo - 2);
        }
      }
      if (n > 1) {
        R(c, tom('#2a2458', '#6a6a7c'), x + w / 2, y - 14, 1, 14);
        R(c, tom('#2a2458', '#6a6a7c'), x + w / 2 - 4, y - 5, 9, 4);
      }
    }
    // a pista
    for (let y = FUGA.y + 8; y < CHAO; y++) {
      const f = (y - FUGA.y) / (CHAO - FUGA.y);
      const w = 200 * f;
      R(c, tom('#100a2e', '#5c5c6c'), FUGA.x - w / 2, y, w, 1);
      R(c, tom('#5a48a0', '#d8d4cc'), FUGA.x - w / 2, y, Math.max(1, f * 3), 1);
      R(c, tom('#5a48a0', '#d8d4cc'), FUGA.x + w / 2, y, Math.max(1, f * 3), 1);
    }
    for (const [x, y, texto, cor] of PLACAS) {
      R(c, '#07041a', x - 2, y - 2, texto.length * 8 + 3, 11);
      escreve(c, texto, x, y, cor);
    }
  },
  vive(c, t, min) {
    estrelas(c, t, min, 110);
    // faróis vindo, lanternas indo
    for (let i = 0; i < 16; i++) {
      const vem = i % 2 === 0;
      const f = (t * (0.2 + (i % 5) * 0.035) + sorte(i)) % 1;
      const z = vem ? f * f : (1 - f) ** 2;
      const y = FUGA.y + 8 + (CHAO - FUGA.y - 10) * z;
      const faixa = (vem ? -1 : 1) * (0.14 + (i % 3) * 0.12);
      const x = FUGA.x + faixa * 200 * ((y - FUGA.y) / (CHAO - FUGA.y));
      const g = z > 0.45 ? 2 : 1;
      c.fillStyle = vem ? '#fff4c8' : '#ff3a4a';
      c.fillRect(Math.round(x - 2 * g * (0.4 + z)), Math.round(y), g, g);
      c.fillRect(Math.round(x + 2 * g * (0.4 + z)), Math.round(y), g, g);
      if (min < 320 && z > 0.1) {
        c.fillStyle = vem ? 'rgba(255,244,200,.22)' : 'rgba(255,58,74,.26)';
        c.fillRect(Math.round(x - 3 * g), Math.round(y) + (vem ? g : -3 * g), 6 * g, 3 * g);
      }
    }
    // faixas do meio correndo
    for (let i = 0; i < 6; i++) {
      const z = ((i + ((t * 1.2) % 1)) / 6) ** 2;
      R(c, min > 300 ? '#ffffff' : '#b8a0ff', FUGA.x - 0.5 - z, FUGA.y + 8 + (CHAO - FUGA.y - 8) * z, 1 + z * 2, 1 + z * 6);
    }
    if (Math.floor(t * 7) % 23 === 0) R(c, 'rgba(7,4,26,.8)', PLACAS[1][0] - 2, PLACAS[1][1] - 2, 27, 11);
    for (const [x, y, q] of [[18, 25, 0], [44, 73, 1], [181, 79, 2], [210, 43, 3]]) R(c, Math.floor(t * 1.3 + q * 0.4) % 2 ? '#ff4a3a' : '#5a1430', x, y, 2, 2);
    // drones
    for (let i = 0; i < 3; i++) {
      const x = ((t * (11 + i * 5) + i * 90) % (LARG + 30)) - 15;
      const y = 96 + i * 17 + Math.sin(t * 1.4 + i) * 4;
      R(c, '#0b0630', x - 3, y, 7, 2);
      R(c, Math.floor(t * 5 + i) % 2 ? '#3fdc4a' : '#ffffff', x - 3, y - 1, 1, 1);
      R(c, Math.floor(t * 5 + i) % 2 ? '#ff4a3a' : '#ffffff', x + 3, y - 1, 1, 1);
    }
  },
};

// ---------- 8. o mundo de brinquedo ----------

/** Ilha que flutua: grama xadrez em cima, terra afinando embaixo. */
function ilha(c: Pincel, x: number, y: number, w: number, k: number) {
  const tom = tons(k);
  for (let i = 0; i < w * 0.5; i++) {
    const l = w * (1 - (i / (w * 0.5)) ** 1.7) - 2;
    if (l < 2) break;
    R(c, i % 6 < 3 ? tom('#5a3a5c', '#b87a4c') : tom('#4a2e50', '#9c6440'), x - l / 2, y + 5 + i, l, 1);
    R(c, tom('#38224a', '#7c4c38'), x + l / 2 - Math.max(2, l * 0.2), y + 5 + i, Math.max(2, l * 0.2), 1);
  }
  for (let a = 0; a < w; a++) R(c, (a >> 2) % 2 ? tom('#2c7a6c', '#5cc85a') : tom('#246458', '#44a84a'), x - w / 2 + a, y, 1, 6 + ((a * 7) % 5 === 0 ? 3 : 0));
  R(c, tom('#5cc4a0', '#b8f08c'), x - w / 2, y, w, 1);
}
const BRINQUEDO: Cena = {
  ceu: [
    [0, '#0a0a3c #101250 #181e66 #222e7c #2e4292 #3c5aa6 #4e76b8 #6494c8'],
    [170, '#0c0c42 #13165a #1d2472 #28368a #364ca0 #4666b2 #5a82c2 #72a0d0'],
    [260, '#161660 #22267a #343c94 #4c56aa #6a72ba #8e8ec2 #b8a8c4 #e2bec0'],
    [320, '#2c66c4 #467ed0 #6698da #8ab0e0 #b0c6e2 #d4d8d8 #f0e4c4 #ffeab0'],
    [360, '#58b0f0 #78c0f4 #98d0f6 #b4def8 #cceaf8 #e2f2f0 #f4f6e0 #fffad0'],
  ],
  pinta(c, ceu, min) {
    const k = claro(min);
    const tom = tons(k);
    degrade(c, ceu, 0, 200);
    // lua de facetas, que vira sol
    const [luz, meia, fundo] = [tom('#ffe9b8', '#fff2a0'), tom('#f0c89a', '#ffd84a'), tom('#c99a92', '#ffae3a')];
    halo(c, 166, 66, 48, tom('#8a96e8', '#fff6c0'), 0.4);
    for (let y = -20; y <= 20; y++) {
      const w = Math.floor(Math.sqrt(420 - y * y));
      for (let x = -w; x <= w; x++) R(c, x + y * 0.7 < -9 ? luz : x - y * 1.3 > 10 ? fundo : (x + y) % 11 === 0 ? luz : meia, 166 + x, 66 + y, 1, 1);
    }
    // arco-íris
    for (const [i, cor] of ['#ff5a6a', '#ff9a4a', '#ffe05a', '#5ad87a', '#4aa8ff', '#9a6aff'].entries()) {
      c.fillStyle = css(mistura(ceu[4], rgb(cor), 0.4 + k * 0.25));
      for (let a = Math.PI; a < Math.PI * 1.62; a += 0.009) c.fillRect(Math.round(104 + Math.cos(a) * (112 - i * 3)), Math.round(200 + Math.sin(a) * (112 - i * 3)), 3, 3);
    }
    // nuvens de algodão
    for (const [x, y, s] of [[34, 62, 1], [206, 112, 0.8], [112, 104, 0.7], [70, 146, 0.6]]) {
      const bolas = [[-14, 3, 7], [-5, -2, 10], [7, 0, 9], [16, 4, 6]];
      for (const [a, b, r] of bolas) disco(c, x + a * s, y + b * s, r * s + 1, tom('#3a4c9a', '#9cc4e8'));
      for (const [a, b, r] of bolas) disco(c, x + a * s, y + b * s, r * s, tom('#8a9ada', '#ffffff'));
      for (const [a, b, r] of bolas) disco(c, x + a * s - 1, y + b * s - 2, r * s * 0.6, tom('#b8c4f4', '#ffffff'));
    }
    // colinas de xadrez
    const beira = tom('#7ad8c0', '#d0ffa0');
    for (const [n, y, a, b, d, e] of [[0, 188, '#2a5c8c', '#78c878', '#244e7e', '#64b468'], [1, 206, '#1f6a5a', '#4cb84c', '#195848', '#3ca040']] as const) {
      const [par, impar] = [tom(a, b), tom(d, e)];
      for (let x = 0; x < LARG; x++) {
        const h = Math.sin(x * 0.034 + n * 2.6) * 11 + Math.sin(x * 0.011 + n) * 7;
        const u = Math.floor((x + n * 7) / 9);
        for (let v = 0; y - h + v * 7 < CHAO; v++) R(c, (u + v) & 1 ? par : impar, x, y - h + v * 7, 1, 7);
        R(c, beira, x, y - h, 1, 1);
      }
    }
    // dados de brincar espalhados
    for (const [x, y, s, cor, dia] of [[26, 204, 16, '#8a3a6c', '#ff6a8a'], [190, 200, 18, '#3a5aa8', '#4ab0ff'], [120, 214, 13, '#a87a3a', '#ffc83a']] as const) {
      R(c, '#140a34', x - 1, y - 1, s + 2, s + 2);
      R(c, tom(cor, dia), x, y, s, s);
      R(c, css(mistura(mistura(rgb(cor), rgb(dia), k), [255, 255, 255], 0.35)), x, y, s, 2);
      for (const [a, b] of [[0.28, 0.32], [0.72, 0.32], [0.5, 0.55], [0.28, 0.78], [0.72, 0.78]]) R(c, '#ffffff', x + s * a - 1, y + s * b - 1, 2, 2);
    }
  },
  vive(c, t, min) {
    estrelas(c, t, min, 150);
    const k = Math.round(claro(min) * 6) / 6;
    for (const [i, [x, y, w]] of ([[44, 108, 46], [178, 136, 40], [110, 158, 30]] as const).entries()) {
      const s = brinquedo(i, w, k);
      c.drawImage(s, x - s.width / 2, Math.round(y - 30 + Math.sin(t * 1.1 + i * 2.2) * 3));
    }
  },
};
const brinquedos = new Map<string, HTMLCanvasElement>();
/** As três ilhas prontas, com castelo, moinho e árvore. Redesenha só quando clareia. */
function brinquedo(i: number, w: number, k: number) {
  const nome = `${i}/${k}`;
  let f = brinquedos.get(nome);
  if (f) return f;
  if (brinquedos.size > 24) brinquedos.clear();
  let c: Pincel;
  [f, c] = folha(w + 4, 60);
  const tom = tons(k);
  const x = f.width / 2;
  ilha(c, x, 30, w, k);
  if (i === 0) {
    for (const [d, h] of [[-12, 16], [0, 22], [12, 16]]) {
      R(c, tom('#7a6ab4', '#f4d8e8'), x + d - 4, 30 - h, 8, h);
      R(c, tom('#5a4a94', '#d0a8c8'), x + d + 2, 30 - h, 2, h);
      for (let q = 0; q < 6; q++) R(c, tom('#a83a6a', '#ff6a8a'), x + d - 5 + q, 30 - h - q, 10 - q * 2, 1);
      R(c, '#ffe08a', x + d - 1, 34 - h, 2, 3);
    }
    R(c, '#2a1a4c', x - 2, 24, 4, 6);
  } else if (i === 1) {
    R(c, tom('#b8a8d8', '#fff4dc'), x - 5, 12, 10, 18);
    R(c, tom('#8a3a5c', '#e85a4a'), x - 6, 8, 12, 5);
    for (let q = -9; q <= 9; q++) {
      R(c, '#ffffff', x + q, 11 + q, 2, 1);
      R(c, '#ffffff', x + q, 11 - q, 2, 1);
    }
    R(c, '#ffe08a', x - 1, 20, 3, 3);
  } else {
    R(c, tom('#5a3a5c', '#8a5a3c'), x - 1, 20, 3, 10);
    disco(c, x, 14, 8, tom('#2c7a6c', '#44b84a'));
    disco(c, x - 2, 12, 5, tom('#4aa890', '#8ae06a'));
    for (const [a, b] of [[-4, 16], [3, 11], [4, 17]]) R(c, '#ff6a8a', x + a, b, 2, 2);
  }
  brinquedos.set(nome, f);
  return f;
}

// ---------- 9. o data center, sexta às 17:59 ----------

const FIM = { e: 80, d: 144, topo: 86, base: 150 };
const DATACENTER: Cena = {
  ceu: [
    [0, '#0a0c16 #0c0f1c #0f1324 #13182c #181e36 #1e2542 #262e50 #30395e'],
    [240, '#120a16 #180c1c #200f24 #2a122a #361630 #441a36 #54203c #662842'],
    [360, '#0c1a1c #102426 #163030 #1e3e3c #284e48 #346056 #427264 #528674'],
  ],
  pinta(c, ceu, min, dia) {
    const salvo = min >= 360;
    const alerta = Math.max(0, Math.min(1, (min - 200) / 120)) * (salvo ? 0 : 1);
    const cor = (h: string) => css(mistura(rgb(h), salvo ? [60, 190, 130] : [190, 10, 40], salvo ? 0.1 : alerta * 0.2));
    // teto e chão
    for (let y = 0; y < CHAO; y++) {
      const teto = y < FIM.topo;
      const f = teto ? 1 - y / FIM.topo : (y - FIM.base) / (CHAO - FIM.base);
      R(c, css(ceu[Math.max(0, Math.min(7, Math.round(teto ? 5 - f * 5 : 2 + f * 4)))]), 0, y, LARG, 1);
    }
    for (let i = -6; i <= 6; i++) {
      linha(c, 112 + i * 5.4, FIM.base, 112 + i * 34, CHAO, cor('#3a4672'));
      if (i % 3 === 0) linha(c, 112 + i * 5.4, FIM.topo, 112 + i * 36, 0, cor('#28315a'));
    }
    for (let i = 1; i < 7; i++) {
      const f = (i / 7) ** 2;
      R(c, cor('#3a4672'), 0, FIM.base + (CHAO - FIM.base) * f, LARG, 1);
      R(c, cor('#28315a'), 0, FIM.topo * (1 - f), LARG, 1);
    }
    // luminárias
    for (const [y, w, h] of [[34, 66, 5], [56, 44, 4], [71, 30, 3], [80, 20, 2]]) {
      R(c, cor('#5a6aa8'), 112 - w / 2 - 1, y - 1, w + 2, h + 2);
      R(c, salvo ? '#e8fff0' : alerta > 0.5 ? '#ff8a7a' : '#dfeaff', 112 - w / 2, y, w, h);
    }
    // os corredores de racks, coluna por coluna
    for (let x = 0; x < FIM.e; x++) {
      const f = 1 - x / FIM.e;
      const z = 1 / (0.28 + 0.72 * f);
      const topo = FIM.topo * (1 - f) - 20 * f;
      const base = FIM.base + (CHAO + 34 - FIM.base) * f;
      const porta = Math.floor(z * 4.4);
      const quina = Math.floor(1 / (0.28 + 0.72 * (1 - (x + 1) / FIM.e)) * 4.4) !== porta;
      for (const lado of [x, LARG - 1 - x]) {
        R(c, quina ? cor('#070a16') : cor(porta % 2 ? '#1a2146' : '#161c3c'), lado, topo, 1, base - topo);
        if (quina) continue;
        for (let u = 0; u < 22; u++) {
          const y = topo + ((base - topo) * (u + 0.5)) / 22;
          const alt = Math.max(1, (base - topo) / 22 - 2);
          if (u % 2) R(c, cor('#0c1026'), lado, y, 1, alt);
          const s = sorte(porta * 31 + u * 7 + (lado > 112 ? 500 : 0) + Math.floor(x / 3) * 3);
          if (s < 0.2) R(c, s < 0.2 * alerta ? '#ff3a3a' : s < 0.06 ? '#7af0ff' : s < 0.14 ? '#3fdc4a' : '#ffb03a', lado, y + 1, 1, Math.max(1, alt * 0.4));
        }
      }
    }
    // a parede do fundo e o painel com a hora que ninguém queria ver
    R(c, cor('#151b38'), FIM.e, FIM.topo, FIM.d - FIM.e, FIM.base - FIM.topo);
    R(c, cor('#39457e'), FIM.e, FIM.topo, FIM.d - FIM.e, 1);
    R(c, cor('#0a0e20'), 98, 122, 28, 28);
    R(c, cor('#2a3460'), 100, 124, 11, 26);
    R(c, cor('#2a3460'), 113, 124, 11, 26);
    R(c, '#05060e', 86, 91, 52, 27);
    R(c, cor('#4a5690'), 86, 91, 52, 1);
    const led = salvo ? '#3fdc4a' : '#ff4a3a';
    escreve(c, salvo ? dia[2] : dia[0], 112.5, 95, led, { meio: true });
    escreve(c, salvo ? '06:00' : dia[1], 112.5, 106, led, { meio: true });
  },
  vive(c, t, min) {
    const alerta = min >= 360 ? 0 : 0.35 + Math.max(0, Math.min(1, (min - 200) / 120)) * 0.65;
    // luzes piscando nos racks
    for (let i = 0; i < 34; i++) {
      if (Math.floor(t * (3 + (i % 5)) + i) % 2) continue;
      const f = sorte(i) ** 0.6;
      const x = (1 - f) * FIM.e;
      const y = 112 + (sorte(i + 80) - 0.5) * (64 + f * 190);
      if (y > 24 && y < CHAO - 4) R(c, i % 4 === 0 ? '#ff4a3a' : i % 4 === 1 ? '#7af0ff' : '#3fdc4a', i % 2 ? x : LARG - 1 - x, y, f > 0.6 ? 2 : 1, 1);
    }
    if (!alerta) return;
    // giroflex: um facho vermelho varrendo o corredor
    const pulsa = 0.5 + 0.5 * Math.sin(t * 5);
    c.fillStyle = `rgba(255,20,50,${0.05 + 0.1 * alerta * pulsa})`;
    c.fillRect(0, 0, LARG, CHAO);
    for (const [cx, s] of [[FIM.e + 2, 1], [FIM.d - 2, -1]]) {
      const a = t * 3.1 * s;
      const abre = Math.cos(a);
      disco(c, cx, 84, 2, abre > 0 ? '#ffd0c0' : '#ff4a3a');
      if (abre <= 0.05) continue;
      c.fillStyle = `rgba(255,60,60,${0.2 * alerta * abre})`;
      const vai = Math.sin(a) * 190;
      for (let y = 0; y < 150; y += 2) {
        const w = 2 + (y / 150) * 54 * abre;
        c.fillRect(Math.round(cx + (vai * y) / 150 - w / 2), 84 + y, Math.round(w), 1);
      }
    }
  },
};

// ---------- todos juntos ----------

const CENAS: readonly (Cena | null)[] = [null, BAIRRO, CIBER, PORTO, TEMPESTADE, FLORESTA, AVENIDA, BRINQUEDO, DATACENTER];

const chave = (fase: number, hora: number) => (CENAS[fase] ? `${fase}/${hora}` : `beira/${hora}`);
function pintado(fase: number, hora: number, dia: readonly string[]) {
  const cena = CENAS[fase] as Cena;
  return guarda(chave(fase, hora), (c) => cena.pinta(c, coresEm(cena.ceu, hora), hora, dia));
}

/** O lugar da fase, na hora em que a partida está. `dia` são as palavras do painel da última. */
export function cenario(c: Pincel, fase: number, min: number, t: number, dia: readonly string[]) {
  const cena = CENAS[fase];
  if (!cena) {
    fundo(c, min, t);
    return;
  }
  const hora = naHora(min);
  c.drawImage(pintado(fase, hora, dia), 0, 0);
  cena.vive(c, t, hora);
}

/** Pinta a próxima hora que falta desta fase. Chamada enquanto a tela está quieta, para a partida não engasgar. */
export function adianta(fase: number, dia: readonly string[]) {
  const hora = HORAS.find((h) => !guardada(chave(fase, h)));
  if (hora === undefined) return;
  if (CENAS[fase]) pintado(fase, hora, dia);
  else manaus(hora);
}

/** Onde recortar cada lugar para a tela de escolher a fase. */
export const VISTAS: readonly (readonly [number, number])[] = [[34, 142], [90, 100], [78, 52], [6, 60], [12, 74], [0, 22], [4, 118], [16, 72], [78, 80]];
