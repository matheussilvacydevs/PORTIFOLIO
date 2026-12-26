type Ponto = readonly [number, number];
export type Cantos = readonly [Ponto, Ponto, Ponto, Ponto]; // cima-esquerda, cima-direita, baixo-direita, baixo-esquerda

/** Matriz CSS que leva um retângulo w×h aos quatro cantos dados: é assim que o jogo entra na foto da máquina. */
export function encaixa(w: number, h: number, [p0, p1, p2, p3]: Cantos) {
  const [dx1, dy1] = [p1[0] - p2[0], p1[1] - p2[1]];
  const [dx2, dy2] = [p3[0] - p2[0], p3[1] - p2[1]];
  const [dx3, dy3] = [p0[0] - p1[0] + p2[0] - p3[0], p0[1] - p1[1] + p2[1] - p3[1]];
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det;
  const k = (dx1 * dy3 - dx3 * dy1) / det;
  const m = [
    (p1[0] - p0[0] + g * p1[0]) / w, (p1[1] - p0[1] + g * p1[1]) / w, 0, g / w,
    (p3[0] - p0[0] + k * p3[0]) / h, (p3[1] - p0[1] + k * p3[1]) / h, 0, k / h,
    0, 0, 1, 0,
    p0[0], p0[1], 0, 1,
  ];
  return `matrix3d(${m.map((v) => +v.toFixed(8)).join(',')})`;
}

/** Põe a tela do jogo em cima da tela da foto e devolve quantos pontos ela precisa ter. */
export function ajeita(foto: HTMLElement, cv: HTMLCanvasElement, tela: Cantos): [number, number] {
  const W = foto.clientWidth;
  const H = foto.clientHeight;
  const q = tela.map(([x, y]) => [x * W, y * H]) as unknown as Cantos;
  const w = Math.max(1, Math.round(Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1])));
  const h = Math.round((w * 288) / 224);
  cv.style.width = `${w}px`;
  cv.style.height = `${h}px`;
  cv.style.transform = encaixa(w, h, q);
  const d = Math.min(2, window.devicePixelRatio || 1);
  const n = Math.min(1120, Math.round(w * d));
  return [n, Math.round((n * 288) / 224)];
}
