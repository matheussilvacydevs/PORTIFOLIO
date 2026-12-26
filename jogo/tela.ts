// As telas do PLANTÃO, na resolução dos fliperamas em pé dos anos 90: 224 por 288.
import type { Textos } from '../conteudo/textos.ts';
import { araras, buraco, chefao, enfeite, estouro, fundo, gosma, inimigo, item, jogador, racks, tiro, type Pincel } from './arte.ts';
import { LARGO, acesos, escreve, quebra } from './fonte.ts';
import { ALT, CHAO, LARG, RACKS, relogio, uptime, type Jogo } from './motor.ts';

export type Palavras = Textos['jogo'];
export type Tempo = { sigla: string; ms: number | null | undefined };
export type Recorde = { nome: string; pontos: number; hora: string };

const MEIO = LARG / 2;
const NOITE = '#0b0630';
const seis = (n: number) => String(Math.min(999999, Math.round(n))).padStart(6, '0');
const pisca = (t: number, por = 2) => Math.floor(t * por * 2) % 2 === 0;
const suave = (k: number) => 1 - (1 - Math.max(0, Math.min(1, k))) ** 3;

function veu(c: Pincel, forca: number) {
  c.fillStyle = `rgba(9,4,38,${forca})`;
  c.fillRect(0, 0, LARG, ALT);
}

/** O letreiro inclinado, com brilho de metal. */
const METAL = ['#fffbe0', '#fff06a', '#ffd21f', '#ffffff', '#ff9a1f', '#ff5a2a', '#e3172f'];
export function logo(c: Pincel, texto: string, cx: number, y: number, e: number, t: number, cores = METAL) {
  const letras = [...texto];
  const larg = letras.length * LARGO * e - e;
  const x0 = Math.round(cx - larg / 2 - e);
  const pinta = (dx: number, dy: number, cor: string | null) => {
    letras.forEach((l, i) => {
      for (const [px, py] of acesos(l)) {
        c.fillStyle = cor ?? cores[Math.max(0, Math.min(6, py))];
        const inclina = Math.round((6 - py) * e * 0.34);
        c.fillRect(x0 + (i * LARGO + px) * e + inclina + dx, y + py * e + dy, e, e);
      }
    });
  };
  for (let d = e + 1; d > 0; d--) pinta(d, d, d > e ? NOITE : '#8a1466');
  for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) pinta(a, b, NOITE);
  pinta(0, 0, null);
  // um brilho atravessa as letras de tempos em tempos
  const b = ((t * 150) % 620) - 60;
  letras.forEach((l, i) => {
    for (const [px, py] of acesos(l)) {
      const x = x0 + (i * LARGO + px) * e + Math.round((6 - py) * e * 0.34);
      const d = x + (py * e) / 2 - x0 - b;
      if (d > 0 && d < 12) {
        c.fillStyle = '#ffffff';
        c.fillRect(x, y + py * e, e, e);
      }
    }
  });
}

const centro = (c: Pincel, texto: string, y: number, cor: string, op: Parameters<typeof escreve>[5] = {}) => escreve(c, texto, MEIO, y, cor, { meio: true, sombra: NOITE, ...op });

export function titulo(c: Pincel, t: number, p: Palavras, siglas: readonly string[], toque: boolean, recorde: number) {
  fundo(c, 24, t);
  placarDeCima(c, 0, recorde, null);
  for (let i = 0; i < 5; i++) {
    const a = t * 0.8 + i * 0.62;
    enfeite(c, i % 2 ? 'cuspidor' : 'bicho', MEIO + Math.sin(a) * 92, 39 + Math.sin(a * 2) * 8, t);
  }
  const sobe = (1 - suave(t / 0.7)) * -90;
  logo(c, p.nome, MEIO, Math.round(70 + sobe), 3, t);
  if (t > 0.6) for (const [i, l] of p.lema.entries()) centro(c, l, 103 + i * 11, '#dff6ff');
  if (t > 0.9 && pisca(t, 1.1)) centro(c, toque ? p.toque : p.aperte, 131, '#ffe84a', { cor2: '#ff9a1f' });
  racks(c, siglas.map(() => ({ vida: 3, fora: 0, pisca: 0 })), siglas, t, 0);
  jogador(c, MEIO + Math.sin(t * 0.9) * 62, Math.cos(t * 0.9) * 90, 0, t);
  centro(c, p.dono, 201, '#dcd0ff');
}

const FAIXAS = ['#ffe84a', '#ffffff', '#ff9a1f', '#7af0ff', '#7af0ff', '#b9a2ff', '#b9a2ff', '#ff8ad8'];
export function tempos(c: Pincel, t: number, p: Palavras, lista: readonly Tempo[]) {
  fundo(c, 60, t);
  veu(c, 0.62);
  logo(c, p.placar[0], MEIO, 24, 2, t);
  logo(c, p.placar[1], MEIO, 43, 2, t);
  const ordem = [...lista].sort((a, b) => (a.ms ?? 1e9) - (b.ms ?? 1e9));
  for (const [i, s] of ordem.entries()) {
    const chega = suave((t - 0.25 - i * 0.13) / 0.35);
    if (chega <= 0) continue;
    const x = Math.round((1 - chega) * (i % 2 ? LARG : -LARG));
    const y = 76 + i * 20;
    const cor = FAIXAS[i];
    escreve(c, `${i + 1}º`, 18 + x, y, cor, { sombra: NOITE });
    escreve(c, s.sigla, 50 + x, y, cor, { sombra: NOITE });
    c.fillStyle = 'rgba(185,162,255,.4)';
    for (let d = 82; d < 126; d += 6) c.fillRect(d + x, y + 6, 1, 1);
    if (s.ms === undefined) escreve(c, '.'.repeat(1 + (Math.floor(t * 4 + i) % 3)), 158 + x, y, '#8f86d8');
    else escreve(c, s.ms === null ? '- - -' : `${Math.min(99999, Math.round(s.ms))} MS`, 206 + x, y, cor, { sombra: NOITE, fim: true });
  }
  for (const [i, l] of p.placarPe.entries()) centro(c, l, 248 + i * 12, '#c9b8ff');
}

function placarDeCima(c: Pincel, pontos: number, recorde: number, hora: string | null) {
  c.fillStyle = 'rgba(9,4,38,.55)';
  c.fillRect(0, 0, LARG, 22);
  escreve(c, '1UP', 28, 3, '#ff4a3a', { meio: true });
  escreve(c, seis(pontos), 28, 12, '#ffffff', { meio: true });
  escreve(c, 'HI', LARG - 28, 3, '#ff4a3a', { meio: true });
  escreve(c, seis(Math.max(recorde, pontos)), LARG - 28, 12, '#ffffff', { meio: true });
  if (hora) escreve(c, hora, MEIO, 4, '#ffe84a', { meio: true, escala: 2, cor2: '#ff9a1f', sombra: NOITE });
}

export function partida(c: Pincel, j: Jogo, t: number, p: Palavras, siglas: readonly string[], recorde: number, demo = false, toque = false, dica = false) {
  c.save();
  if (j.treme > 0) c.translate(Math.round(Math.sin(t * 90) * j.treme * 9), Math.round(Math.cos(t * 71) * j.treme * 7));
  fundo(c, j.minutos, t);
  if (j.buraco) {
    veu(c, 0.35 * Math.min(1, j.buraco * 4));
    buraco(c, j.buraco);
  }
  for (const e of j.inimigos) inimigo(c, e, t);
  if (j.chefe) chefao(c, j.chefe, t, p.sexta);
  for (const g of j.gosmas) gosma(c, g.x, g.y);
  for (const k of j.tiros) tiro(c, k.x, k.y);
  for (const i of j.itens) item(c, i, t);
  racks(c, j.racks, siglas, t, j.escudo);
  jogador(c, j.x, j.vx, j.cafe, t);
  for (const x of j.estouros) estouro(c, x.x, x.y, x.t, x.r);
  for (const f of j.fagulhas) {
    c.fillStyle = f.cor;
    const g = f.t < f.dura * 0.5 ? 2 : 1;
    c.fillRect(Math.round(f.x), Math.round(f.y), g, g);
  }
  for (const a of j.avisos) escreve(c, a.texto, a.x, a.y - 8, a.t < 0.12 ? '#ffffff' : '#ffe84a', { meio: true, sombra: NOITE });
  c.restore();

  placarDeCima(c, j.pontos, recorde, relogio(j));
  if (j.chefe && !j.chefe.morrendo) {
    c.fillStyle = NOITE;
    c.fillRect(33, 24, 158, 6);
    c.fillStyle = '#4a0a18';
    c.fillRect(34, 25, 156, 4);
    c.fillStyle = j.chefe.vida < j.chefe.total / 2 && pisca(t, 4) ? '#ffe84a' : '#ff4a3a';
    c.fillRect(34, 25, Math.round((156 * Math.max(0, j.chefe.vida)) / j.chefe.total), 4);
  }
  for (let i = 0; i < Math.min(4, j.rollbacks); i++) enfeite(c, 'rollback', 9 + i * 13, 283.5);
  if (j.sla > 1) escreve(c, `SLA X${j.sla}`, LARG - 4, 280, ['', '', '#7af0ff', '#3fdc4a', '#ffe84a', pisca(t, 5) ? '#ffffff' : '#ff9a1f'][j.sla], { fim: true });

  // a hora virou: diz o que vem aí
  const m = j.hora < 0 ? 9 : (j.minutos - j.hora * 60) * (17 / 60);
  if (j.estado === 'jogando' && m < 2.3 && !demo && j.hora >= 0) {
    const entra = suave(m / 0.3);
    const sai = suave((m - 1.95) / 0.3);
    const x = Math.round(MEIO + (1 - entra) * -LARG + sai * LARG);
    c.fillStyle = 'rgba(9,4,38,.72)';
    c.fillRect(0, 84, Math.round(LARG * entra * (1 - sai)), 40);
    escreve(c, `0${j.hora}:00`, x, 89, '#ffe84a', { meio: true, escala: 2, cor2: '#ff9a1f', sombra: '#8a1466' });
    escreve(c, p.horas[j.hora], x, 110, '#ffffff', { meio: true, sombra: NOITE });
  }
  if (dica && j.hora === 0 && j.t > 2.4 && j.t < 8) {
    const y = Math.round(142 + (1 - suave((j.t - 2.4) / 0.3)) * 20);
    for (const [i, l] of p.dicas[toque ? 1 : 0].entries()) centro(c, l, y + i * 12, i ? '#ffe84a' : '#ffffff');
  }
  if (demo) {
    if (pisca(t, 1.1)) centro(c, toque ? p.toque : p.aperte, 132, '#ffe84a', { cor2: '#ff9a1f' });
    centro(c, p.nome, 32, '#c9b8ff');
  }
}

export function continua(c: Pincel, t: number, resta: number, p: Palavras, nome: string, volta: string, toque: boolean) {
  fundo(c, 150, t);
  veu(c, 0.74);
  logo(c, p.continua, MEIO, 26, 2, t);
  const n = Math.max(0, Math.ceil(resta));
  const bate = 1 - (Math.ceil(resta) - resta);
  escreve(c, String(Math.min(9, n)), MEIO + 3, 56, bate > 0.85 ? '#ffffff' : '#ff9a1f', { meio: true, escala: 7, cor2: bate > 0.85 ? '#ffe84a' : '#e3172f', sombra: '#5a0f3c' });
  if (pisca(t, 1.3)) centro(c, toque ? p.toque : p.aperte, 120, '#ffe84a');
  const linhas = quebra(volta.toUpperCase(), 25);
  const y = 146;
  c.fillStyle = 'rgba(122,240,255,.12)';
  c.fillRect(4, y - 7, LARG - 8, 37 + linhas.length * 12);
  c.fillStyle = '#7af0ff';
  c.fillRect(4, y - 7, 2, 37 + linhas.length * 12);
  escreve(c, p.real, 13, y, '#7af0ff');
  escreve(c, nome.toUpperCase(), 13, y + 12, '#ffe84a');
  for (const [i, l] of linhas.entries()) escreve(c, l, 13, y + 27 + i * 12, '#ffffff');
}

export function vitoria(c: Pincel, j: Jogo, t: number, p: Palavras, toque: boolean) {
  fundo(c, 360, t, 0.32 + suave(t / 4) * 0.55);
  araras(c, t);
  const grande = p.bomdia.length > 9 ? 2 : 3;
  logo(c, p.bomdia, MEIO, Math.round(30 - (1 - suave(t / 0.6)) * 70), grande, t);
  if (t > 0.7) centro(c, p.passou, 64, '#ffffff', { sombra: '#2a2050' });
  const ficam = j.racks.filter((r) => r.fora <= 0).length;
  const valores = [`${uptime(j).toFixed(1)}%`, String(j.corrigidos), `${ficam}/${RACKS}`, seis(j.pontos)];
  c.fillStyle = 'rgba(11,6,48,.8)';
  c.fillRect(14, 214, LARG - 28, 58);
  for (const [i, nome] of p.conta.entries()) {
    if (t < 1.1 + i * 0.35) break;
    const cor = i === 3 ? '#ffe84a' : '#ffffff';
    escreve(c, nome, 20, 219 + i * 13, i === 3 ? '#ffe84a' : '#c9b8ff');
    escreve(c, valores[i], LARG - 20, 219 + i * 13, cor, { fim: true });
  }
  if (t > 3 && pisca(t, 1.1)) centro(c, toque ? p.toque : p.aperte, 277, '#ffe84a');
}

export function fimDoPlantao(c: Pincel, j: Jogo, t: number, p: Palavras) {
  fundo(c, j.minutos, t);
  veu(c, 0.7);
  logo(c, p.fim, MEIO, 118, 1, t);
  escreve(c, relogio(j), MEIO, 138, '#ffe84a', { meio: true, escala: 3, cor2: '#ff9a1f', sombra: NOITE });
  centro(c, seis(j.pontos), 172, '#ffffff');
}

export function assina(c: Pincel, t: number, p: Palavras, letras: string, onde: number, pontos: number, minutos: number) {
  fundo(c, minutos, t);
  veu(c, 0.66);
  centro(c, p.assine[0], 44, '#ffe84a', { cor2: '#ff9a1f' });
  centro(c, p.assine[1], 60, '#dff6ff');
  escreve(c, seis(pontos), MEIO, 86, '#ffffff', { meio: true, escala: 2, sombra: '#8a1466' });
  for (let i = 0; i < 3; i++) {
    const x = MEIO + (i - 1) * 52;
    const aqui = i === onde;
    c.fillStyle = aqui ? 'rgba(255,90,200,.28)' : 'rgba(122,240,255,.1)';
    c.fillRect(x - 21, 128, 42, 46);
    c.fillStyle = aqui ? '#ff5ac8' : '#3a2a8a';
    c.fillRect(x - 21, 174, 42, 2);
    escreve(c, letras[i] ?? 'A', x + 2, 137, aqui && pisca(t, 2) ? '#ffe84a' : '#ffffff', { meio: true, escala: 4, sombra: NOITE });
    if (aqui) {
      for (let k = 0; k < 5; k++) {
        c.fillStyle = '#ff5ac8';
        c.fillRect(Math.round(x) - k, 114 + k, 2 * k + 1, 1);
        c.fillRect(Math.round(x) - k, 188 - k, 2 * k + 1, 1);
      }
    }
  }
}

export function recordes(c: Pincel, t: number, p: Palavras, lista: readonly Recorde[], meu: number, toque: boolean) {
  fundo(c, 90, t);
  veu(c, 0.64);
  logo(c, p.melhores[0], MEIO, 34, 2, t);
  logo(c, p.melhores[1], MEIO, 53, 2, t);
  for (const [i, r] of lista.entries()) {
    const chega = suave((t - 0.15 - i * 0.12) / 0.3);
    const x = Math.round((1 - chega) * LARG);
    const y = 96 + i * 26;
    const cor = i === meu ? (pisca(t, 4) ? '#ffffff' : '#ffe84a') : FAIXAS[i];
    escreve(c, `${i + 1}º`, 14 + x, y, cor, { sombra: NOITE });
    escreve(c, r.nome, 42 + x, y, cor, { sombra: NOITE });
    escreve(c, r.hora, 82 + x, y, '#c9b8ff', { sombra: NOITE });
    escreve(c, seis(r.pontos), LARG - 14 + x, y, cor, { sombra: NOITE, fim: true });
  }
  if (pisca(t, 1.1)) centro(c, toque ? p.toque : p.aperte, 240, '#ffe84a', { cor2: '#ff9a1f' });
}

export function pausa(c: Pincel, t: number, p: Palavras) {
  veu(c, 0.6);
  logo(c, p.pausa, MEIO, 128, 3, t);
}

export { CHAO };
