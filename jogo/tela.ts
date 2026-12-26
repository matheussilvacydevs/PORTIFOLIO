// As telas do PLANTÃO, na resolução dos fliperamas em pé dos anos 90: 224 por 288.
import type { Textos } from '../conteudo/textos.ts';
import { amplia, araras, buraco, enfeite, escuridao, estouro, folha, fundo, gosma, inimigo, item, jogador, linha, racks, raio, tiro, type Pincel } from './arte.ts';
import { chefao, pose } from './arte_chefes.ts';
import { VISTAS, adianta, cenario } from './cenarios.ts';
import { GOLPES } from './chefes.ts';
import { FASES } from './fases.ts';
import { LARGO, acesos, escreve, quebra } from './fonte.ts';
import { ALT, CHAO, JOGADOR_Y, LARG, MIRA, RACKS, relogio, uptime, type Jogo } from './motor.ts';

export type Palavras = Textos['jogo'];
export type Tempo = { sigla: string; ms: number | null | undefined };
/** `hora` só existe nos placares de quando o jogo tinha uma noite só. */
export type Recorde = { nome: string; pontos: number; fase?: number; hora?: string };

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
const SANGUE = ['#ffe0d0', '#ff9a7a', '#ff4a3a', '#ffffff', '#e3172f', '#a80c22', '#6a0618'];
const BRASA = ['#ffffff', '#fff0d0', '#ffd0a0', '#ffffff', '#ffa878', '#ff8a5a', '#ff6a4a'];
const GELO = ['#ffffff', '#dff6ff', '#7af0ff', '#ffffff', '#4aa8ff', '#2f6bff', '#16349c'];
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

// ---------- a vitrine ----------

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
  if (t > 1.3) centro(c, p.nove, 148, '#ff8ad8');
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

// ---------- a partida ----------

function placarDeCima(c: Pincel, pontos: number, recorde: number, hora: string | null) {
  c.fillStyle = 'rgba(9,4,38,.55)';
  c.fillRect(0, 0, LARG, 22);
  escreve(c, '1UP', 28, 3, '#ff4a3a', { meio: true });
  escreve(c, seis(pontos), 28, 12, '#ffffff', { meio: true });
  escreve(c, 'HI', LARG - 28, 3, '#ff4a3a', { meio: true });
  escreve(c, seis(Math.max(recorde, pontos)), LARG - 28, 12, '#ffffff', { meio: true });
  if (hora) escreve(c, hora, MEIO, 4, '#ffe84a', { meio: true, escala: 2, cor2: '#ff9a1f', sombra: NOITE });
}

/** De onde vem luz durante o apagão: a lanterna da cadeira, os tiros e as explosões. */
function luzes(j: Jogo) {
  const l: [number, number, number][] = [[j.x, JOGADOR_Y, 34], [j.x, JOGADOR_Y - 40, 28], [j.x, JOGADOR_Y - 78, 34], [j.x, JOGADOR_Y - 118, 40]];
  for (const k of j.tiros) l.push([k.x, k.y, 11]);
  for (const x of j.estouros) l.push([x.x, x.y, x.r * 2]);
  return l;
}

export function partida(c: Pincel, j: Jogo, t: number, p: Palavras, siglas: readonly string[], recorde: number, demo = false, toque = false, dica = false) {
  const caindo = j.raios.some((r) => r.t >= MIRA);
  const breu = caindo ? j.escuro * 0.3 : j.escuro;
  c.save();
  if (j.treme > 0) c.translate(Math.round(Math.sin(t * 90) * j.treme * 9), Math.round(Math.cos(t * 71) * j.treme * 7));
  cenario(c, j.fase, j.minutos, t, p.painel);
  if (breu > 0.03) escuridao(c, breu, luzes(j));
  if (j.buraco) {
    veu(c, 0.35 * Math.min(1, j.buraco * 4));
    buraco(c, j.buraco);
  }
  for (const e of j.inimigos) inimigo(c, e, t);
  if (j.chefe) chefao(c, j.chefe, t, p.sexta);
  if (breu > 0.03) escuridao(c, breu * 0.5, luzes(j));
  for (const g of j.gosmas) gosma(c, g, t);
  for (const k of j.tiros) tiro(c, k.x, k.y);
  for (const i of j.itens) item(c, i, t);
  racks(c, j.racks, siglas, t, j.escudo);
  jogador(c, j.x, j.vx, j.cafe, t, j.lag, j.hotfix);
  for (const r of j.raios) raio(c, r, j.x, t);
  for (const x of j.estouros) estouro(c, x.x, x.y, x.t, x.r);
  for (const f of j.fagulhas) {
    c.fillStyle = f.cor;
    const g = f.t < f.dura * 0.5 ? 2 : 1;
    c.fillRect(Math.round(f.x), Math.round(f.y), g, g);
  }
  for (const a of j.avisos) escreve(c, a.texto, a.x, a.y - 8, a.t < 0.12 ? '#ffffff' : '#ffe84a', { meio: true, sombra: NOITE });
  c.restore();

  placarDeCima(c, j.pontos, recorde, relogio(j));
  vidaDoChefe(c, j, t, p);
  for (let i = 0; i < Math.min(4, j.rollbacks); i++) enfeite(c, 'rollback', 9 + i * 13, 283.5);
  escreve(c, `${p.fase} ${j.fase + 1}`, MEIO, 280, '#8f86d8', { meio: true });
  if (j.sla > 1) escreve(c, `SLA X${j.sla}`, LARG - 4, 280, ['', '', '#7af0ff', '#3fdc4a', '#ffe84a', pisca(t, 5) ? '#ffffff' : '#ff9a1f'][j.sla], { fim: true });

  if (demo) {
    if (pisca(t, 1.1)) centro(c, toque ? p.toque : p.aperte, 142, '#ffe84a', { cor2: '#ff9a1f' });
    return;
  }
  anuncia(c, j, t, p);
  // com dois sistemas no chão, lembra do botão que levanta todo mundo
  const caidos = j.racks.filter((r) => r.fora > 0).length;
  if (caidos > 1 && j.rollbacks > 0 && !j.buraco && j.estado === 'jogando' && !j.chefe?.morrendo && pisca(t, 2)) centro(c, p.socorro[toque ? 1 : 0], 198, '#7af0ff');
  const f = FASES[j.fase];
  if (dica && j.estado === 'jogando' && j.rodada === f.dica && j.rodou > 2.9 && j.rodou < 8.5 && !j.chefe?.morrendo) {
    const y = Math.round(146 + (1 - suave((j.rodou - 2.9) / 0.3)) * 20);
    for (const [i, l] of (j.fase ? p.fases[j.fase].dica : p.dicas[toque ? 1 : 0]).entries()) centro(c, l, y + i * 12, i ? '#ffe84a' : '#ffffff');
  }
}

function vidaDoChefe(c: Pincel, j: Jogo, t: number, p: Palavras) {
  const b = j.chefe;
  if (!b || b.morrendo) return;
  const omega = b.tipo === 'omega';
  // a barra enche quando ele chega
  const cheia = Math.min(1, b.t / 0.9) * Math.max(0, b.vida / b.total);
  c.fillStyle = NOITE;
  c.fillRect(33, 23, 158, 11);
  c.fillStyle = '#3a0a1c';
  c.fillRect(34, 24, 156, 9);
  c.fillStyle = b.vida < b.total / 2 && pisca(t, 4) ? '#ff9a1f' : omega ? '#b0268e' : '#d81c30';
  c.fillRect(34, 24, Math.round(156 * cheia), 9);
  c.fillStyle = 'rgba(255,255,255,.28)';
  c.fillRect(34, 24, Math.round(156 * cheia), 2);
  escreve(c, omega ? p.omega : p.fases[j.fase].chefe, MEIO + 0.5, 25, '#ffffff', { meio: true, sombra: NOITE });
  // a segunda forma avisa de quem é o golpe
  if (omega && b.modo >= 0 && b.relogio < 1.3) escreve(c, p.fases[b.modo % GOLPES.length].chefe, MEIO, 37, pisca(t, 5) ? '#ffffff' : '#ff8ad8', { meio: true, sombra: NOITE });
}

/** A faixa que cruza a tela a cada round, o grito de começo e o K.O. */
function anuncia(c: Pincel, j: Jogo, t: number, p: Palavras) {
  const b = j.chefe;
  if (b?.morrendo && b.morrendo > 0.3) {
    const s = (b.morrendo - 0.3) / 0.22;
    logo(c, p.ko, MEIO, Math.round(108 - (1 - suave(s)) * 40), 5, t, SANGUE);
    return;
  }
  if (j.estado !== 'jogando' || j.rodada < 0) return;
  const segunda = b?.tipo === 'omega';
  const chefe = j.rodada >= FASES[j.fase].turmas.length;
  const s = segunda ? b.t : j.rodou;
  if (s < 2.3) {
    const abre = suave(s / 0.3) * (1 - suave((s - 1.95) / 0.3));
    const x = Math.round(MEIO + (1 - suave(s / 0.3)) * -LARG + suave((s - 1.95) / 0.3) * LARG);
    const y = segunda ? 118 : 84;
    c.fillStyle = 'rgba(9,4,38,.78)';
    c.fillRect(0, y, Math.round(LARG * abre), 43);
    if (chefe) {
      // fita de isolamento correndo em cima e embaixo
      for (const [q, vai] of [[y - 6, 1], [y + 43, -1]]) {
        c.fillStyle = '#ffe84a';
        c.fillRect(0, q, Math.round(LARG * abre), 6);
        c.fillStyle = NOITE;
        for (let i = -1; i < 15; i++) for (let l = 0; l < 6; l++) c.fillRect(Math.round(((i * 16 + vai * t * 40) % 240) + (vai < 0 ? 224 : 0) - l), q + l, abre > 0.9 ? 8 : 0, 1);
      }
    }
    const [grande, nome] = segunda ? [p.omega, p.aindaNao] : chefe ? [p.final, p.fases[j.fase].chefe] : [`${p.round} ${j.rodada + 1}`, p.fases[j.fase].rounds[j.rodada]];
    logo(c, grande, x, y + 6, 2, t, chefe ? SANGUE : METAL);
    escreve(c, nome, x, y + 29, chefe ? '#ffe84a' : '#ffffff', { meio: true, sombra: NOITE });
  } else if (!chefe && j.rodada === 0 && s < 2.95) logo(c, p.valendo, MEIO, 92 - Math.round((1 - suave((s - 2.3) / 0.12)) * 12), 3, t, GELO);
}

// ---------- entre uma fase e outra ----------

/** A trilha das nove noites: as vencidas acesas, a de agora piscando. */
function trilha(c: Pincel, y: number, agora: number, t: number, feita = false) {
  c.fillStyle = '#3a2a8a';
  c.fillRect(24, y + 5, 177, 2);
  c.fillStyle = '#3fdc4a';
  c.fillRect(24, y + 5, 22 * (feita ? Math.min(agora + Math.min(1, t / 0.8), 8) : agora), 2);
  for (let i = 0; i < 9; i++) {
    const x = 24 + i * 22;
    const passou = i < agora || (feita && i === agora);
    const aqui = i === agora && !feita;
    c.fillStyle = NOITE;
    c.fillRect(x - 7, y - 2, 15, 15);
    c.fillStyle = passou ? '#12864e' : aqui ? (pisca(t, 2.5) ? '#ffe84a' : '#ff9a1f') : '#2a1a6a';
    c.fillRect(x - 6, y - 1, 13, 13);
    escreve(c, String(i + 1), x + 1, y + 2, passou ? '#d9ff5c' : aqui ? NOITE : '#8f86d8', { meio: true });
  }
}

const [cartaz, tintaCartaz] = typeof document === 'undefined' ? [null, null] : folha(LARG, CHAO);
/** Chefe de um lado, cadeira do outro, e um raio no meio. */
export function versus(c: Pincel, t: number, p: Palavras, fase: number, sistema: string) {
  cenario(c, fase, 0, t, p.painel);
  c.fillStyle = 'rgba(90,4,40,.5)';
  c.fillRect(0, 0, LARG, ALT);
  // a metade de baixo, azul, cortada na diagonal
  const corte = (x: number) => 176 - x * 0.14;
  for (let x = 0; x < LARG; x++) {
    c.fillStyle = '#0d1450';
    c.fillRect(x, Math.round(corte(x)), 1, ALT);
  }
  for (let i = 0; i < 22; i++) {
    const y = 178 + ((i * 29) % 88);
    const x = ((i * 67 + t * (150 + (i % 4) * 60)) % (LARG + 80)) - 60;
    c.fillStyle = i % 3 ? 'rgba(47,107,255,.35)' : 'rgba(122,240,255,.3)';
    if (y > corte(x) + 6) c.fillRect(Math.round(x), y, 30 + (i % 4) * 12, 1);
  }
  // o chefe, com o dobro do tamanho
  const chega = suave(t / 0.45);
  const x = tintaCartaz as Pincel;
  x.clearRect(0, 0, LARG, CHAO);
  chefao(x, pose(FASES[fase].chefe, MEIO, 100, t), t, p.sexta);
  c.drawImage(cartaz as HTMLCanvasElement, 56, 54, 112, 88, Math.round((1 - chega) * LARG), 28 + (fase === 8 ? 8 : 0), LARG, 176);
  for (let i = 0; i < 6; i++) linha(c, 0, 176 + i - 3, LARG, 176 - LARG * 0.14 + i - 3, ['#ff5ac8', '#ffe84a', '#ffffff', '#ffffff', '#ffe84a', '#2f6bff'][i]);
  amplia(c, 'cadeira', 52 - (1 - chega) * 140, 219, 3);

  // de quem é a noite
  c.fillStyle = 'rgba(9,4,38,.7)';
  c.fillRect(0, 0, LARG, 36);
  centro(c, `${p.fase} ${fase + 1}`, 5, '#ffe84a', { cor2: '#ff9a1f' });
  const grande = sistema.length * 16 < LARG - 6;
  logo(c, sistema.toUpperCase(), MEIO, grande ? 17 : 20, grande ? 2 : 1, t);
  if (t > 0.35) {
    const k = suave((t - 0.35) / 0.2);
    logo(c, 'VS', 178, Math.round(152 - (1 - k) * 60), k < 1 ? 5 : 4, t);
  }
  if (t > 0.55) {
    for (const [i, l] of quebra(p.fases[fase].chefe, 13).entries()) logo(c, l, 158, 190 + i * 13, 1, t, BRASA);
    escreve(c, p.voce, 92, 240, '#7af0ff', { sombra: NOITE });
  }
  c.fillStyle = 'rgba(9,4,38,.8)';
  c.fillRect(0, 262, LARG, 26);
  trilha(c, 269, fase, t);
  if (t > 0.6) adianta(fase, p.painel);
}

function contas(c: Pincel, y: number, t: number, nomes: readonly string[], valores: readonly string[]) {
  c.fillStyle = 'rgba(11,6,48,.8)';
  c.fillRect(14, y - 5, LARG - 28, 58);
  for (const [i, nome] of nomes.entries()) {
    if (t < i * 0.3) break;
    const cor = i === 3 ? '#ffe84a' : '#ffffff';
    escreve(c, nome, 20, y + i * 13, i === 3 ? '#ffe84a' : '#c9b8ff');
    escreve(c, valores[i], LARG - 20, y + i * 13, cor, { fim: true });
  }
}

/** Amanheceu: a conta desta noite, e o caminho até a próxima. */
export function passou(c: Pincel, j: Jogo, t: number, p: Palavras, sistema: string, toque: boolean) {
  cenario(c, j.fase, 360, t, p.painel);
  const y = Math.round((1 - suave(t / 0.5)) * -80);
  c.fillStyle = 'rgba(9,4,38,.72)';
  c.fillRect(0, 26 + y, LARG, 62);
  const linhas = quebra(sistema.toUpperCase(), 13);
  for (const [i, l] of linhas.entries()) centro(c, l, 34 + y + i * 11 + (linhas.length > 1 ? 0 : 5), '#dff6ff');
  logo(c, p.segue, MEIO, 60 + y, 2, t);
  const no = uptime(j, true);
  const perfeito = no >= 99.95;
  if (perfeito && t > 1.7) logo(c, p.perfeito, MEIO, Math.round(112 - (1 - suave((t - 1.7) / 0.18)) * 26), 2, t, GELO);
  if (t > 0.6) contas(c, 170, t - 0.7, p.conta, [`${no.toFixed(1)}%`, String(j.corrigidos - j.antes.corrigidos), `${j.racks.filter((r) => r.fora <= 0).length}/${RACKS}`, seis(j.pontos)]);
  c.fillStyle = 'rgba(9,4,38,.8)';
  c.fillRect(0, 236, LARG, 52);
  trilha(c, 246, j.fase, Math.max(0, t - 1.2), t > 1.2);
  if (t > 1.6 && pisca(t, 1.1)) centro(c, toque ? p.toque : p.aperte, 273, '#ffe84a');
  if (t > 2) adianta(j.fase + 1, p.painel);
}

// ---------- escolher a fase ----------

const vistas: HTMLCanvasElement[] = [];
/** Um pedaço de cada lugar, recortado sem encolher. Prepara um por quadro. */
function vista(fase: number, p: Palavras) {
  if (vistas[fase]) return vistas[fase];
  if (vistas.length < fase) return null;
  const [f, c] = folha(64, 42);
  const [x, y] = VISTAS[fase];
  c.translate(-x, -y);
  cenario(c, fase, fase === 8 ? 300 : 100, 2.2, p.painel);
  vistas[fase] = f;
  return f;
}

/** Qual quadro da tela de escolha está neste ponto, ou -1. */
export function quadro(x: number, y: number) {
  const a = Math.floor((x - 8) / 72);
  const b = Math.floor((y - 48) / 62);
  return a >= 0 && a < 3 && b >= 0 && b < 3 ? b * 3 + a : -1;
}

export function escolhe(c: Pincel, t: number, p: Palavras, sistemas: readonly string[], siglas: readonly string[], onde: number, aberta: number, toque: boolean) {
  fundo(c, 24, t);
  veu(c, 0.78);
  logo(c, p.escolha, MEIO, 8, 2, t);
  centro(c, p.escolhaPe, 30, '#c9b8ff');
  for (let i = 0; i < 9; i++) {
    const x = 8 + (i % 3) * 72;
    const y = 48 + Math.floor(i / 3) * 62;
    const livre = i <= aberta;
    const aqui = i === onde;
    c.fillStyle = aqui ? (pisca(t, 3) ? '#ffe84a' : '#ff5ac8') : livre ? '#4a3ab0' : '#241a5a';
    c.fillRect(x - 2, y - 2, 68, 58);
    c.fillStyle = NOITE;
    c.fillRect(x, y, 64, 54);
    const v = vista(i, p);
    if (v) c.drawImage(v, x, y);
    if (!livre) {
      c.fillStyle = 'rgba(9,4,38,.82)';
      c.fillRect(x, y, 64, 42);
      // cadeado
      c.fillStyle = '#6a5ac0';
      c.fillRect(x + 26, y + 19, 13, 10);
      c.fillRect(x + 28, y + 13, 2, 6);
      c.fillRect(x + 35, y + 13, 2, 6);
      c.fillRect(x + 29, y + 12, 7, 2);
      c.fillStyle = NOITE;
      c.fillRect(x + 32, y + 22, 1, 4);
    }
    escreve(c, String(i + 1), x + 4, y + 45, aqui ? '#ffe84a' : livre ? '#ffffff' : '#5a4aa8');
    escreve(c, siglas[i] ?? p.painel[0], x + 61, y + 45, aqui ? '#ffe84a' : livre ? '#7af0ff' : '#5a4aa8', { fim: true });
  }
  centro(c, (sistemas[onde] ?? p.nona).toUpperCase(), 240, '#ffffff');
  centro(c, p.fases[onde].chefe, 253, '#ff8a6a');
  if (pisca(t, 1.1)) centro(c, toque ? p.toqueFase : p.aperte, 272, '#ffe84a', { cor2: '#ff9a1f' });
}

// ---------- o fim ----------

export function continua(c: Pincel, t: number, resta: number, p: Palavras, nome: string, volta: string, toque: boolean, fase = 0) {
  cenario(c, fase, 150, t, p.painel);
  veu(c, 0.78);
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

/** A última manhã: de volta a Manaus, com o sol subindo. */
export function vitoria(c: Pincel, j: Jogo, t: number, p: Palavras, toque: boolean) {
  fundo(c, 360, t, 0.32 + suave(t / 4) * 0.55);
  araras(c, t);
  const grande = p.bomdia.length > 9 ? 2 : 3;
  logo(c, p.bomdia, MEIO, Math.round(30 - (1 - suave(t / 0.6)) * 70), grande, t);
  if (t > 0.7) centro(c, p.passou, 64, '#ffffff', { sombra: '#2a2050' });
  const ficam = j.racks.filter((r) => r.fora <= 0).length;
  if (t > 1.1) contas(c, 219, t - 1.1, p.conta, [`${uptime(j).toFixed(1)}%`, String(j.corrigidos), `${ficam}/${RACKS}`, seis(j.pontos)]);
  if (t > 3 && pisca(t, 1.1)) centro(c, toque ? p.toque : p.aperte, 277, '#ffe84a');
}

export function fimDoPlantao(c: Pincel, j: Jogo, t: number, p: Palavras) {
  cenario(c, j.fase, j.minutos, t, p.painel);
  veu(c, 0.7);
  logo(c, p.fim, MEIO, 118, 1, t);
  escreve(c, relogio(j), MEIO, 138, '#ffe84a', { meio: true, escala: 3, cor2: '#ff9a1f', sombra: NOITE });
  centro(c, `${p.fase} ${j.fase + 1}`, 172, '#c9b8ff');
  centro(c, seis(j.pontos), 186, '#ffffff');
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
    escreve(c, r.fase ? (r.fase > 9 ? p.zerou : `${p.fase} ${r.fase}`) : (r.hora ?? ''), 78 + x, y, r.fase && r.fase > 9 ? '#ff8ad8' : '#c9b8ff', { sombra: NOITE });
    escreve(c, seis(r.pontos), LARG - 14 + x, y, cor, { sombra: NOITE, fim: true });
  }
  if (pisca(t, 1.1)) centro(c, toque ? p.toque : p.aperte, 240, '#ffe84a', { cor2: '#ff9a1f' });
}

export function pausa(c: Pincel, t: number, p: Palavras) {
  veu(c, 0.6);
  logo(c, p.pausa, MEIO, 128, 3, t);
}
