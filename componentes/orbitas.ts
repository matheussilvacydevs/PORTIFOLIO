// A conta do mapa: quanto mais lenta a resposta, mais perto do buraco negro.

const LENTO = 3000;
const RAPIDO = 40;

/** Distância do centro (0 a 1) para um tempo em ms, em escala logarítmica. */
export function raio(ms: number) {
  const t = Math.log10(ms / RAPIDO) / Math.log10(LENTO / RAPIDO);
  return 0.94 - 0.5 * Math.min(1, Math.max(0, t));
}

// Do azul (longe, rápido) ao vermelho (perto, lento), como a luz que perde energia ao subir da gravidade.
const CORES = [
  [0, 0xcf, 0xda, 0xff],
  [0.4, 0xa9, 0x93, 0xff],
  [0.7, 0xe6, 0x7c, 0xd8],
  [1, 0xff, 0x84, 0x76],
];

export function cor(ms: number | null | undefined) {
  if (ms == null) return 'rgb(165 159 192)';
  const t = Math.min(1, Math.max(0, Math.log10(ms / 60) / Math.log10(1500 / 60)));
  const i = Math.max(1, CORES.findIndex((c) => c[0] >= t));
  const [a, b] = [CORES[i - 1], CORES[i]];
  const p = (t - a[0]) / (b[0] - a[0]);
  return `rgb(${[1, 2, 3].map((k) => Math.round(a[k] + (b[k] - a[k]) * p)).join(' ')})`;
}

const LIMITE = 9000;

/** Pede um arquivo ao site e conta o tempo no relógio do visitante. `null` = não respondeu. */
export function mede(alvo: { url: string; img?: string }): Promise<number | null> {
  return new Promise((ok) => {
    const url = `${alvo.img ?? alvo.url}?m=${Date.now().toString(36)}`;
    const inicio = performance.now();
    const relogio = setTimeout(() => ok(null), LIMITE);
    const fim = (deu: boolean) => {
      clearTimeout(relogio);
      ok(deu ? Math.max(1, Math.round(performance.now() - inicio)) : null);
    };
    if (alvo.img) {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.onload = () => fim(true);
      img.onerror = () => fim(false);
      img.src = url;
    } else {
      fetch(url, { mode: 'no-cors', cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }).then(
        () => fim(true),
        () => fim(false),
      );
    }
  });
}

export type Fase = 'girando' | 'caindo' | 'fora';
export type Corpo = {
  id: string;
  ang: number;
  r: number;
  /** velocidade na direção do centro */
  v: number;
  alvo: number;
  giro: number;
  brilho: number;
  fase: Fase;
  cor: string;
  rastro: { x: number; y: number; t: number }[];
};

/** Raio da sombra do buraco negro no mapa: daqui para dentro nada volta. */
export const SOMBRA = 0.17;
const RASTRO = 9;
const VOLTA = 0.055; // rad/s na órbita de fora

export const giroEm = (r: number) => VOLTA * Math.pow(r / 0.9, -1.5);

/** Avança `dt` segundos. Devolve true quando o corpo acabou de sumir no buraco. */
export function avanca(c: Corpo, dt: number, t: number) {
  let sumiu = false;
  const lado = giroEm(Math.max(c.r, SOMBRA)) * c.giro * c.r; // velocidade ao longo da órbita
  if (c.fase === 'caindo') {
    c.giro = Math.min(14, c.giro + dt * 9);
    c.v = Math.max(c.v - dt * (0.12 + 0.5 * (1 - c.r)), -0.6 * lado - 0.01);
    c.r += c.v * dt;
    if (c.r <= SOMBRA) {
      c.fase = 'fora';
      c.brilho = 0;
      sumiu = true;
    }
  } else if (c.fase === 'girando') {
    // Para mudar de órbita, primeiro corre mais e só então desce: o caminho vira uma espiral.
    const falta = c.alvo - c.r;
    const limite = 0.3 * lado;
    c.giro += (Math.min(8, 1 + 26 * Math.abs(falta)) - c.giro) * (1 - Math.exp(-dt * 2.5));
    c.v += (Math.max(-limite, Math.min(limite, falta * 1.1)) - c.v) * (1 - Math.exp(-dt * 4));
    c.r += c.v * dt;
    c.brilho += (1 - c.brilho) * (1 - Math.exp(-dt * 2.5));
  }
  c.ang -= dt * giroEm(Math.max(c.r, SOMBRA)) * c.giro;
  if (c.fase !== 'fora') {
    const u = c.rastro[c.rastro.length - 1];
    const passo = c.fase === 'caindo' || Math.abs(c.v) > 0.01 ? 0.04 : 0.15;
    if (!u || t - u.t >= passo) c.rastro.push({ x: c.r * Math.cos(c.ang), y: c.r * Math.sin(c.ang), t });
  }
  while (c.rastro.length && t - c.rastro[0].t > RASTRO) c.rastro.shift();
  return sumiu;
}

/** Desenha o que já passou (rastro) e onde o corpo está. `m` é metade do lado do mapa, em px. */
export function desenha(ctx: CanvasRenderingContext2D, c: Corpo, m: number, t: number, foco: boolean) {
  const x = c.r * Math.cos(c.ang);
  const y = c.r * Math.sin(c.ang);
  ctx.strokeStyle = ctx.fillStyle = c.cor;
  ctx.lineCap = 'round';
  const p = c.rastro;
  for (let i = 1; i < p.length; i++) {
    const forca = 1 - (t - p[i].t) / RASTRO;
    ctx.globalAlpha = Math.max(0, forca) ** 1.7 * 0.8 * (c.fase === 'fora' ? 0.6 : c.brilho);
    ctx.lineWidth = 0.6 + 1.6 * forca;
    ctx.beginPath();
    ctx.moveTo(m + p[i - 1].x * m, m + p[i - 1].y * m);
    ctx.lineTo(m + p[i].x * m, m + p[i].y * m);
    ctx.stroke();
  }
  if (c.fase !== 'fora') {
    const perto = Math.min(1, Math.max(0, (c.r - SOMBRA) / 0.14));
    ctx.globalAlpha = c.brilho * perto;
    ctx.beginPath();
    ctx.arc(m + x * m, m + y * m, 4.5 * (0.4 + 0.6 * perto), 0, 7);
    ctx.fill();
    if (foco) {
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(m + x * m, m + y * m, 10, 0, 7);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  return [x, y] as const;
}
