// Amanhecer em Manaus, largo, para o fim da página. Usa o mesmo teatro, a mesma ponte e o mesmo rio do jogo.
import { ALT, LARG, novoJogo } from '../../jogo/motor.ts';
import { BAYER, HORIZONTE as H, araras, cidade, claro, coresDoCeu, css, disco, enfeite, folha, fundo, jogador, mistura, ponte, racks, rgb, teatro, tiro, type Pincel, type Rgb } from '../../jogo/arte.ts';

const W = 640;
const T = 208; // onde o cenário do jogo começa dentro do panorama
const MIN = 322;

function barco(c: Pincel, x: number, y: number) {
  const R = (cor: string, a: number, b: number, w: number, h: number) => {
    c.fillStyle = cor;
    c.fillRect(x + a, y + b, w, h);
  };
  R('#241448', 3, 14, 50, 1);
  for (let i = 0; i < 5; i++) R(i < 2 ? '#c8385a' : '#54204e', i, 9 + i, 52 - i * 2, 1); // casco
  R('#fff0dc', 3, 3, 44, 6);
  R('#fff0dc', 8, -3, 34, 6);
  R('#c8385a', 6, -4, 38, 1);
  R('#c8385a', 2, 2, 47, 1);
  for (let i = 6; i < 46; i += 4) R('#4a3a86', i, 4, 2, 3);
  for (let i = 11; i < 40; i += 4) R('#4a3a86', i, -2, 2, 3);
  R('#ffd98a', 14, 4, 2, 3);
  R('#ffd98a', 27, -2, 2, 3);
  R('#fff0dc', 36, -9, 1, 5);
  R('#12a89c', 37, -9, 4, 2);
}

export function panorama() {
  const [cv, c] = folha(W, H + 56);
  const ceu = coresDoCeu(MIN);
  const k = claro(MIN);
  const alto = cv.height;
  for (let y = 0; y < alto; y++) {
    const agua = y >= H;
    const f = agua ? Math.max(0, 1 - (y - H) / 66) * 7 : (y / H) * 7;
    const b = Math.min(6, Math.floor(f));
    for (let x = 0; x < W; x++) {
      const v = f - b > BAYER[(y & 3) * 4 + (x & 3)] ? ceu[b + 1] : ceu[b];
      const m = agua ? 0.78 : 1;
      c.fillStyle = css([v[0] * m, v[1] * m, v[2] * m]);
      c.fillRect(x, y, 1, 1);
    }
  }
  // últimas estrelas
  for (let i = 0; i < 60; i++) {
    c.fillStyle = i % 3 ? '#8f9ae8' : '#dfe4ff';
    c.fillRect((i * 97 + 31) % W, (i * 43) % 74, 1, 1);
  }
  // nuvens
  for (const [x, y, w] of [[34, 118, 96], [150, 84, 74], [212, 142, 60], [388, 96, 110], [470, 138, 84], [560, 74, 70], [90, 158, 60]]) {
    for (let i = 0; i < 6; i++) {
      const m = Math.sin(((i + 0.5) / 6) * Math.PI);
      const l = Math.round(w * (0.35 + 0.65 * m) * (0.9 + 0.1 * Math.sin(i * 5 + x)));
      const dx = Math.round((w - l) / 2 + Math.sin(i * 2.7 + y) * 7);
      for (let a = 0; a < l; a++) {
        const borda = Math.min(1, Math.min(a, l - a) / 14);
        if (borda * (0.5 + 0.5 * m) < BAYER[((y + i) & 3) * 4 + ((x + dx + a) & 3)]) continue;
        c.fillStyle = css(mistura(ceu[Math.min(7, 5 + (i >> 2))], [255, 236, 214] as Rgb, i < 2 ? 0.34 : 0.1));
        c.fillRect(x + dx + a, y + i, 1, 1);
      }
    }
  }
  // sol nascendo
  c.save();
  c.beginPath();
  c.rect(0, 0, W, H);
  c.clip();
  disco(c, T + 112, H - 6, 46, css(mistura(ceu[6], [255, 226, 160], 0.32)));
  disco(c, T + 112, H - 6, 36, css(mistura(ceu[7], [255, 238, 170], 0.5)));
  disco(c, T + 112, H - 6, 28, '#fff2a8');
  c.fillStyle = css(ceu[7]);
  for (let i = 0; i < 6; i++) c.fillRect(T + 80, Math.round(H - 26 + i * 4.4), 64, 1 + (i >> 1));
  c.restore();

  for (const x of [T - 2 * LARG, T - LARG, T + LARG, T]) {
    c.save();
    c.translate(x, 0);
    if (x !== T) {
      c.beginPath();
      c.rect(0, 0, LARG, ALT);
      c.clip();
    }
    cidade(c, k);
    c.restore();
  }
  c.save();
  c.translate(T, 0);
  ponte(c, k);
  teatro(c, 62, H, k);
  c.restore();
  // a ponte segue até a outra margem
  c.fillStyle = css(mistura(rgb('#3a2880'), rgb('#9a6a94'), k));
  c.fillRect(T + LARG, 187, W, 3);
  for (let i = T + 232; i < W; i += 27) c.fillRect(i, 190, 2, 8);
  c.fillStyle = css(mistura(rgb('#ffd98a'), rgb('#fff4d0'), k));
  for (let i = T + 229; i < W; i += 9) c.fillRect(i, 186, 1, 1);

  // reflexo do sol
  for (let i = 0; i < 26; i++) {
    const l = Math.round(64 * (0.25 + 0.75 * Math.abs(Math.sin(i * 1.9 + 0.7)) * (1 - i / 34)));
    c.fillStyle = `rgba(255,232,160,${0.95 - i * 0.026})`;
    c.fillRect(Math.round(T + 112 - l / 2 + Math.sin(i * 2.6) * (1 + i * 0.4)), H + 2 + i * 2, l, 1);
  }
  c.fillStyle = 'rgba(255,214,190,.42)';
  for (let i = 0; i < 74; i++) c.fillRect((i * 53) % W, H + 4 + ((i * 11) % 50), 6 + (i % 4) * 4, 1);
  barco(c, T + 18, H + 13);
  c.save();
  c.translate(T + 26, 34);
  araras(c, 4.4);
  c.restore();
  return cv;
}

/** Uma da manhã, tudo verde e uns bugs chegando: para a parte "Jogador 1". */
export function noite() {
  const [cv, c] = folha(150, 122);
  c.translate(-37, -148);
  fundo(c, 60, 3);
  racks(c, novoJogo().racks, ['BUS', 'ZAP', 'SLV', 'RFI', 'VAN', 'AMZ', 'POL', 'FUR'], 3, 0);
  enfeite(c, 'bicho', 128, 163);
  enfeite(c, 'cuspidor', 151, 170, 0.2);
  enfeite(c, 'bicho', 174, 162, 0.2);
  tiro(c, 128, 180);
  tiro(c, 128, 196);
  jogador(c, 128, 0, 0, 0.4);
  return cv;
}

/** Os bugs ganharam: página não encontrada. */
export function perdido() {
  const [cv, c] = folha(112, 40);
  (['bicho', 'cuspidor', 'pico', 'bicho'] as const).forEach((b, i) => enfeite(c, b, 16 + i * 27, i % 2 ? 22 : 16, i));
  return cv;
}
