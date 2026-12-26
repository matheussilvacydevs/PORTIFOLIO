// As regras do PLANTÃO. Só contas: nada aqui desenha ou toca som, então dá para testar sem navegador.
import { CHEFES } from './chefes.ts';
import { FASES } from './fases.ts';

export const LARG = 224;
export const ALT = 288;
/** topo dos racks: o que passa daqui acerta um sistema */
export const CHAO = 236;
export const RACKS = 8;
export const PASSO = LARG / RACKS;
export const DT = 1 / 60;
export const VOLTA = 22; // segundos para um sistema reiniciar
/** com tantos sistemas fora ao mesmo tempo, o plantão acaba */
export const LIMITE = 4;
/** as turmas vêm de 00:00 às 04:00; daí em diante é com o chefe */
const HORA_DO_CHEFE = 240;
/** segundos entre o aviso e a queda do raio */
export const MIRA = 1.2;

export type Entrada = { dir: number; tiro: boolean; rollback: boolean };
export type Tipo = 'bicho' | 'cuspidor' | 'pico' | 'vazamento' | 'atraso' | 'balao' | 'recado' | 'fantasma' | 'caixa' | 'nuvem' | 'fogo' | 'robo' | 'bola';
export type Inimigo = { tipo: Tipo; x: number; y: number; x0: number; y0: number; vx: number; v: number; amp: number; fase: number; t: number; vida: number; aviso: number; cospe: number; pisca: number; giro: number };
export type TipoChefe = 'linha404' | 'fila' | 'ghost' | 'carrinho' | 'apagao' | 'queimada' | 'ddos' | 'tela_azul' | 'sexta' | 'omega';
export type Parte = { a: number; x: number; y: number; vida: number; pisca: number };
export type Chefe = {
  tipo: TipoChefe; x: number; y: number; vx: number; vida: number; total: number; t: number; solta: number; pisca: number; morrendo: number;
  /** o que ele está fazendo, e há quanto tempo */
  modo: number; relogio: number; alvo: number;
  /** 0 = à vista, 1 = sumido */
  some: number;
  partes: Parte[];
  /** quantas partes ainda podem entrar */
  reserva: number;
};
export type Item = { x: number; y: number; tipo: 'cafe' | 'escudo' | 'rollback' | 'hotfix' };
export type Rack = { vida: number; fora: number; pisca: number };
export type Tiro = { x: number; y: number; vx: number };
export type Gosma = { x: number; y: number; vx: number; v: number; tipo: 'gosma' | 'lag' | 'moeda' };
export type Raio = { x: number; t: number; pego: boolean };
export type Fagulha = { x: number; y: number; vx: number; vy: number; t: number; dura: number; cor: string; g: number };
export type Estouro = { x: number; y: number; t: number; r: number };
export type Aviso = { x: number; y: number; texto: string; t: number };
export type Evento = 'tiro' | 'acerto' | 'morte' | 'dano' | 'caiu' | 'voltou' | 'item' | 'rollback' | 'hora' | 'chefe' | 'chefe_acerto' | 'chefe_morte' | 'segunda_forma' | 'pico' | 'mira' | 'raio' | 'aterrou' | 'lag' | 'venceu' | 'perdeu';

export type Jogo = {
  /** 0 a 8 */
  fase: number;
  /** -1 antes de começar; a última é a do chefe */
  rodada: number;
  /** segundos desde que a rodada começou */
  rodou: number;
  t: number;
  minutos: number;
  estado: 'jogando' | 'venceu' | 'perdeu';
  fim: number;
  x: number;
  vx: number;
  recarga: number;
  cafe: number;
  escudo: number;
  hotfix: number;
  /** a cadeira travada */
  lag: number;
  rollbacks: number;
  buraco: number; // 0 = fechado, senão segundos desde que abriu
  segurando: boolean;
  tiros: Tiro[];
  gosmas: Gosma[];
  raios: Raio[];
  inimigos: Inimigo[];
  itens: Item[];
  racks: Rack[];
  chefe: Chefe | null;
  /** quanto a luz já caiu, de 0 a 1 */
  escuro: number;
  agenda: { t: number; f: () => void }[];
  fagulhas: Fagulha[];
  estouros: Estouro[];
  avisos: Aviso[];
  treme: number;
  pontos: number;
  sla: number;
  seguidos: number;
  /** os números da partida toda e os da fase, para a conta no fim */
  corrigidos: number;
  noAr: number;
  jogado: number;
  antes: { corrigidos: number; noAr: number; jogado: number; pontos: number };
  ultimoCaido: number;
  fichas: number;
  /** quantas dessas fichas foram nesta fase: cada uma deixa o chefe um pouco mais fraco */
  tentativas: number;
  eventos: Evento[];
  acaso: () => number;
};

function sorteio(semente: number) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Tudo o que recomeça do zero a cada noite e a cada ficha. */
const limpa = () => ({
  rodada: -1, rodou: 0, minutos: 0, estado: 'jogando' as const, fim: 0,
  x: LARG / 2, vx: 0, recarga: 0, cafe: 0, escudo: 0, hotfix: 0, lag: 0, buraco: 0, segurando: true,
  tiros: [], gosmas: [], raios: [], inimigos: [], itens: [], chefe: null, escuro: 0, agenda: [], avisos: [],
  racks: Array.from({ length: RACKS }, () => ({ vida: 3, fora: 0, pisca: 0 })),
});

export function novoJogo(semente = Date.now(), fase = 0): Jogo {
  return {
    ...limpa(), fase, t: 0, rollbacks: 2, fagulhas: [], estouros: [], treme: 0,
    pontos: 0, sla: 1, seguidos: 0, corrigidos: 0, noAr: 0, jogado: 0, antes: { corrigidos: 0, noAr: 0, jogado: 0, pontos: 0 },
    ultimoCaido: 0, fichas: 0, tentativas: 0, eventos: [], acaso: sorteio(semente),
  };
}

/** Ficha nova: a mesma rodada recomeça com tudo de pé, e os pontos voltam a zero. */
export function continuar(j: Jogo) {
  const rodada = Math.max(0, j.rodada);
  Object.assign(j, limpa(), { rollbacks: 3, pontos: 0, sla: 1, seguidos: 0, corrigidos: 0, noAr: 0, jogado: 0, antes: { corrigidos: 0, noAr: 0, jogado: 0, pontos: 0 } });
  j.minutos = rodada * horasDaRodada(j);
  j.escudo = 6;
  j.fichas++;
  j.tentativas++;
  for (const r of j.racks) r.pisca = 0.5;
}

/** Outra noite, em outro sistema. Os pontos seguem, e quem chegou até aqui ganha um rollback. */
export function proxima(j: Jogo) {
  Object.assign(j, limpa());
  j.fase++;
  j.tentativas = 0;
  j.rollbacks = Math.min(4, j.rollbacks + 1);
  j.antes = { corrigidos: j.corrigidos, noAr: j.noAr, jogado: j.jogado, pontos: j.pontos };
}

const horasDaRodada = (j: Jogo) => HORA_DO_CHEFE / FASES[j.fase].turmas.length;

// ---------- quem é quem ----------

/** vida, quanto vale e metade do tamanho que o tiro acerta */
const FICHA: Record<Tipo, { vida: number; vale: number; rx: number; ry: number }> = {
  bicho: { vida: 1, vale: 50, rx: 8.5, ry: 8.5 },
  cuspidor: { vida: 1, vale: 80, rx: 8.5, ry: 8.5 },
  pico: { vida: 1, vale: 100, rx: 7, ry: 8.5 },
  vazamento: { vida: 3, vale: 60, rx: 8, ry: 8 },
  atraso: { vida: 1, vale: 70, rx: 8.5, ry: 8.5 },
  balao: { vida: 1, vale: 60, rx: 10.5, ry: 8 },
  recado: { vida: 1, vale: 40, rx: 7, ry: 6 },
  fantasma: { vida: 1, vale: 120, rx: 8.5, ry: 9 },
  caixa: { vida: 3, vale: 120, rx: 9, ry: 9 },
  nuvem: { vida: 4, vale: 200, rx: 14, ry: 9 },
  fogo: { vida: 1, vale: 60, rx: 7.5, ry: 9 },
  robo: { vida: 1, vale: 70, rx: 8, ry: 8 },
  bola: { vida: 1, vale: 90, rx: 8.5, ry: 8.5 },
};

export function nasce(j: Jogo, tipo: Tipo, x: number, y: number, v: number, mais: { amp?: number; fase?: number; vx?: number } = {}) {
  v *= FASES[j.fase].ritmo;
  j.inimigos.push({
    tipo, x, y, x0: x, y0: y, v, vx: mais.vx ?? 0, amp: mais.amp ?? 0, fase: mais.fase ?? 0, t: 0, vida: FICHA[tipo].vida, aviso: tipo === 'pico' ? 0.75 : 0,
    cospe: tipo === 'nuvem' ? 1.4 : tipo === 'fogo' ? 1.5 + j.acaso() * 1.3 : 1.5 + j.acaso() * 3, pisca: 0, giro: 0,
  });
  if (tipo === 'pico') j.eventos.push('pico');
}

export const naTela = (j: Jogo) => 16 + j.acaso() * (LARG - 32);
export const cospe = (j: Jogo, x: number, y: number, v: number, vx = 0, tipo: Gosma['tipo'] = 'gosma') => j.gosmas.push({ x, y, v, vx, tipo });
export function mira(j: Jogo, x: number) {
  j.raios.push({ x: Math.max(12, Math.min(LARG - 12, x)), t: 0, pego: false });
  j.eventos.push('mira');
}

/** O fantasma só leva tiro enquanto aparece. */
export const sumido = (i: Inimigo) => i.tipo === 'fantasma' && (i.t + i.fase) % 2.5 > 1.55;

/** Como cada um se mexe. Quem não está aqui só desce. */
const ANDA: Partial<Record<Tipo, (j: Jogo, i: Inimigo, dt: number) => void>> = {
  // para, dispara, para de novo
  atraso(_, i, dt) {
    i.y += i.v * ((i.t + i.fase) % 0.95 < 0.26 ? 3.1 : 0.12) * dt;
  },
  recado(_, i, dt) {
    i.y += i.v * dt;
    quica(i, dt);
  },
  bola(_, i, dt) {
    i.y += i.v * dt;
    quica(i, dt);
  },
  // cruza o céu; quando a carga enche, mira um raio
  nuvem(j, i, dt) {
    i.x += i.vx * dt;
    i.y = i.y0 + Math.sin(i.t * 2) * 3;
    if (i.x > 14 && i.x < LARG - 14 && (i.cospe -= dt) < 0) {
      i.cospe = 2.7;
      mira(j, i.x);
    }
    if (i.x < -20 || i.x > LARG + 20) i.vida = -1;
  },
  // quem demora a apagar vê o fogo dobrar
  fogo(j, i, dt) {
    i.y += i.v * dt;
    i.x = i.x0 + Math.sin(i.t * 3 + i.fase) * 5;
    if (i.y > 30 && i.y < CHAO - 60 && (i.cospe -= dt) < 0) {
      i.cospe = 99;
      if (j.inimigos.filter((k) => k.tipo === 'fogo').length < 14) {
        const lado = i.x < 40 ? 1 : i.x > LARG - 40 ? -1 : j.acaso() < 0.5 ? 1 : -1;
        nasce(j, 'fogo', i.x0 + lado * 19, i.y - 6, i.v / FASES[j.fase].ritmo, { fase: i.fase + 1 });
      }
    }
  },
  // marcha em bloco, aos passos: de lado, de lado, desce
  robo(_, i) {
    const n = Math.floor(i.t / (4.4 / i.v));
    const volta = Math.floor(n / 5);
    const dentro = Math.min(4, n % 5);
    i.x = i.x0 + (volta % 2 ? 4 - dentro : dentro) * 7 - 14;
    i.y = i.y0 + volta * 13 + (n > 0 ? 6 : 0);
  },
};

function quica(i: Inimigo, dt: number) {
  i.x += i.vx * dt;
  if (i.x < 9 || i.x > LARG - 9) {
    i.vx = Math.abs(i.vx) * (i.x < 9 ? 1 : -1);
    i.x = Math.max(9, Math.min(LARG - 9, i.x));
  }
}

// ---------- o que acontece ----------

export function solta(j: Jogo, x: number, y: number, n: number, cores: readonly string[], forca = 60) {
  for (let i = 0; i < n && j.fagulhas.length < 260; i++) {
    const a = j.acaso() * Math.PI * 2;
    const v = forca * (0.35 + j.acaso());
    j.fagulhas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 14, t: 0, dura: 0.35 + j.acaso() * 0.4, cor: cores[(j.acaso() * cores.length) | 0], g: 120 });
  }
}

const VERDES = ['#d9ff5c', '#3fdc4a', '#12864e', '#ffffff'];
const ROSAS = ['#ffd0f0', '#ff5ac8', '#b0268e', '#ffffff'];
export const FOGO = ['#ffffff', '#ffe84a', '#ff9a1f', '#e3172f'];
const AZUIS = ['#dff6ff', '#7af0ff', '#2f6bff', '#7a4bff'];
const PAPEL = ['#ffe0b0', '#d9a05a', '#8a5a2e', '#ffffff'];
const CINZAS = ['#ffffff', '#aab2cc', '#5b6078', '#7af0ff'];
const CORES: Record<Tipo, readonly string[]> = {
  bicho: VERDES, cuspidor: ROSAS, pico: FOGO, vazamento: AZUIS, atraso: FOGO, balao: VERDES, recado: VERDES,
  fantasma: AZUIS, caixa: PAPEL, nuvem: CINZAS, fogo: FOGO, robo: CINZAS, bola: ROSAS,
};

export function ganha(j: Jogo, n: number, x: number, y: number) {
  const p = n * j.sla;
  j.pontos += p;
  j.avisos.push({ x, y, texto: String(p), t: 0 });
}

export function corrige(j: Jogo, e: Inimigo, porBuraco = false) {
  j.corrigidos++;
  j.seguidos++;
  if (j.seguidos % 10 === 0 && j.sla < 5) j.sla++;
  ganha(j, FICHA[e.tipo].vale + (e.tipo === 'vazamento' ? Math.round(120 / (1 + e.t)) : 0), e.x, e.y);
  if (porBuraco) return;
  solta(j, e.x, e.y, 9, CORES[e.tipo]);
  j.estouros.push({ x: e.x, y: e.y, t: 0, r: e.tipo === 'vazamento' || e.tipo === 'nuvem' ? 14 : 9 });
  // uma conversa respondida vira duas
  if (e.tipo === 'balao' && e.y < CHAO - 24) for (const d of [-1, 1]) nasce(j, 'recado', e.x + d * 6, e.y, 30, { vx: d * 34 });
  if (j.acaso() < 0.04) {
    const q = j.acaso();
    j.itens.push({ x: Math.max(12, Math.min(LARG - 12, e.x)), y: e.y, tipo: q < 0.45 ? 'cafe' : q < 0.75 ? 'hotfix' : 'escudo' });
  }
  j.eventos.push('morte');
}

export const indice = (x: number) => Math.max(0, Math.min(RACKS - 1, Math.floor(x / PASSO)));

export function bate(j: Jogo, x: number, y: number) {
  solta(j, x, y, 8, FOGO, 70);
  if (j.escudo > 0) {
    j.eventos.push('acerto');
    return;
  }
  const i = indice(x);
  const r = j.racks[i];
  j.treme = 0.18;
  j.sla = 1;
  j.seguidos = 0;
  if (r.fora > 0) return;
  r.vida--;
  r.pisca = 0.35;
  if (r.vida > 0) j.eventos.push('dano');
  else {
    r.fora = VOLTA;
    j.ultimoCaido = i;
    j.treme = 0.4;
    j.estouros.push({ x: i * PASSO + PASSO / 2, y: CHAO + 12, t: 0, r: 20 });
    solta(j, i * PASSO + PASSO / 2, CHAO + 8, 18, FOGO, 90);
    j.eventos.push('caiu');
  }
}

export const perto = (ax: number, ay: number, bx: number, by: number, rx: number, ry: number) => Math.abs(ax - bx) < rx && Math.abs(ay - by) < ry;
export const raioVazamento = (e: Inimigo) => Math.min(11, 5 + e.t * 0.62);
/** onde o buraco negro do rollback se abre */
export const CENTRO = { x: LARG / 2, y: 112 };
export const JOGADOR_Y = CHAO - 12;

export function avanca(j: Jogo, e: Entrada, dt = DT) {
  j.eventos.length = 0;
  j.t += dt;
  efeitos(j, dt);
  if (j.estado !== 'jogando') {
    j.fim += dt;
    return;
  }

  anoitece(j, dt);
  cadeira(j, e, dt);
  if (j.buraco) puxa(j, dt);

  for (const i of j.inimigos) anda(j, i, dt);
  for (const t of j.tiros) {
    t.y -= 250 * dt;
    t.x += t.vx * dt;
  }
  acertos(j);
  j.tiros = j.tiros.filter((t) => t.y > 12);
  j.inimigos = j.inimigos.filter((i) => i.vida > 0);
  gosmas(j, dt);
  raios(j, dt);
  itens(j, dt);
  chefe(j, dt);
  sistemas(j, dt);
}

/** O relógio: cada rodada traz a sua turma, e a última só acaba com o chefe. */
function anoitece(j: Jogo, dt: number) {
  const f = FASES[j.fase];
  const horas = horasDaRodada(j);
  j.rodou += dt;
  if (j.chefe) j.minutos = Math.min(359, j.minutos + (dt * 60) / 15);
  else if (j.rodada < 0) j.minutos += 0.001;
  else if (j.rodada < f.turmas.length) j.minutos += (dt * horas) / f.turmas[j.rodada].dura;
  const r = Math.min(f.turmas.length, Math.floor(j.minutos / horas + 1e-6));
  if (r !== j.rodada) {
    j.rodada = r;
    j.rodou = 0;
    j.eventos.push('hora');
    const comeco = j.t;
    const em = (s: number, faz: () => void) => j.agenda.push({ t: comeco + s, f: faz });
    if (r < f.turmas.length) {
      f.turmas[r].entra(j, em);
      em(f.turmas[r].dura * 0.45, () => j.itens.push({ x: naTela(j), y: -8, tipo: r ? 'escudo' : 'cafe' }));
    } else {
      em(1.5, () => chegaChefe(j, f.chefe));
      em(0.6, () => j.itens.push({ x: naTela(j), y: -8, tipo: 'hotfix' }));
    }
  }
  for (let i = j.agenda.length - 1; i >= 0; i--) {
    if (j.agenda[i].t <= j.t) j.agenda.splice(i, 1)[0].f();
  }
}

function cadeira(j: Jogo, e: Entrada, dt: number) {
  j.lag = Math.max(0, j.lag - dt);
  const alvo = Math.max(-1, Math.min(1, e.dir)) * (j.lag > 0 ? 44 : 132);
  j.vx += (alvo - j.vx) * Math.min(1, dt * (alvo ? 16 : 22));
  j.x = Math.max(11, Math.min(LARG - 11, j.x + j.vx * dt));
  j.recarga -= dt;
  j.cafe = Math.max(0, j.cafe - dt);
  j.escudo = Math.max(0, j.escudo - dt);
  j.hotfix = Math.max(0, j.hotfix - dt);
  if (e.tiro && j.recarga <= 0 && !j.buraco) {
    const y = JOGADOR_Y - 14;
    if (j.hotfix > 0) for (const d of [-1, 0, 1]) j.tiros.push({ x: j.x + d * 4, y: y + Math.abs(d) * 3, vx: d * 46 });
    else if (j.cafe > 0) for (const d of [-5, 5]) j.tiros.push({ x: j.x + d, y: y + 2, vx: 0 });
    else j.tiros.push({ x: j.x, y, vx: 0 });
    j.recarga = j.cafe > 0 ? 0.105 : 0.165;
    j.eventos.push('tiro');
  }
  // rollback: um buraco negro engole tudo e a versão boa volta
  if (e.rollback && !j.segurando && j.rollbacks > 0 && !j.buraco) {
    j.rollbacks--;
    j.buraco = dt;
    j.eventos.push('rollback');
  }
  j.segurando = e.rollback;
}

function puxa(j: Jogo, dt: number) {
  j.buraco += dt;
  for (const i of j.inimigos) i.giro = Math.max(i.giro, 0.01);
  j.gosmas.length = 0;
  j.raios.length = 0;
  j.lag = 0;
  if (j.buraco <= 1.5) return;
  j.buraco = 0;
  for (const r of j.racks) {
    if (r.fora > 0 || r.vida < 3) r.pisca = 0.5;
    r.vida = 3;
    r.fora = 0;
  }
  if (j.chefe) fere(j, 14);
  j.eventos.push('voltou');
}

function anda(j: Jogo, i: Inimigo, dt: number) {
  i.t += dt;
  i.pisca = Math.max(0, i.pisca - dt);
  if (i.giro) {
    // caindo no buraco negro: cada vez mais perto e mais rápido
    i.giro += dt;
    const dx = i.x - CENTRO.x;
    const dy = i.y - CENTRO.y;
    const a = Math.atan2(dy, dx) + dt * (2.5 + i.giro * 9);
    const r = Math.hypot(dx, dy) * Math.exp(-dt * (0.6 + i.giro * 4.2));
    i.x = CENTRO.x + Math.cos(a) * r;
    i.y = CENTRO.y + Math.sin(a) * r;
    if (r < 9 || !j.buraco) {
      i.vida = 0;
      corrige(j, i, true);
    }
    return;
  }
  if (i.aviso > 0) {
    i.aviso -= dt;
    return;
  }
  const jeito = ANDA[i.tipo];
  if (jeito) jeito(j, i, dt);
  else {
    i.y += i.v * dt;
    if (i.amp) i.x = Math.max(9, Math.min(LARG - 9, i.x0 + Math.sin(i.t * 1.7 + i.fase) * i.amp));
  }
  if (i.tipo === 'cuspidor' && i.y > 24 && i.y < CHAO - 70 && (i.cospe -= dt) < 0) {
    i.cospe = 2.6 + j.acaso() * 2.4;
    cospe(j, i.x, i.y + 8, 72);
  }
  if (i.vida > 0 && i.y >= CHAO - 3) {
    i.vida = 0;
    if (i.tipo === 'vazamento' || i.tipo === 'caixa') {
      bate(j, i.x - 9, CHAO);
      bate(j, i.x + 9, CHAO);
    } else bate(j, i.x, CHAO);
  }
}

function acertos(j: Jogo) {
  const c = j.chefe;
  for (const t of j.tiros) {
    if (c && !c.morrendo && CHEFES[c.tipo].acerta(j, c, t)) {
      t.y = -99;
      continue;
    }
    for (const i of j.inimigos) {
      if (i.vida <= 0 || i.giro || i.aviso > 0 || sumido(i)) continue;
      const { rx, ry } = FICHA[i.tipo];
      const cresce = i.tipo === 'vazamento' ? raioVazamento(i) - 6 : 0;
      if (!perto(t.x, t.y, i.x, i.y, rx + cresce, ry + cresce)) continue;
      t.y = -99;
      i.pisca = 0.08;
      if (--i.vida <= 0) corrige(j, i);
      else {
        // sem o paraquedas, a caixa despenca
        if (i.tipo === 'caixa' && i.vida === 2) i.v = 62;
        j.eventos.push('acerto');
      }
      break;
    }
  }
}

function gosmas(j: Jogo, dt: number) {
  j.gosmas = j.gosmas.filter((g) => {
    g.y += g.v * dt;
    g.x += g.vx * dt;
    if (g.x < 3 || g.x > LARG - 3) g.vx = -g.vx;
    if (g.tipo === 'lag' && perto(g.x, g.y, j.x, JOGADOR_Y, 14, 11)) {
      j.lag = 1.5;
      j.avisos.push({ x: j.x, y: JOGADOR_Y - 16, texto: 'LAG!', t: 0 });
      j.eventos.push('lag');
      return false;
    }
    if (g.y >= CHAO - 2) {
      bate(j, g.x, CHAO);
      return false;
    }
    // o tiro também apaga a gosma
    const t = j.tiros.find((k) => perto(k.x, k.y, g.x, g.y, g.tipo === 'gosma' ? 4 : 6, 7));
    if (!t) return true;
    t.y = -99;
    solta(j, g.x, g.y, 4, g.tipo === 'gosma' ? ROSAS : g.tipo === 'lag' ? AZUIS : FOGO, 40);
    return false;
  });
}

/** O raio cai onde mirou. Quem estiver embaixo serve de fio terra e salva o sistema. */
function raios(j: Jogo, dt: number) {
  j.raios = j.raios.filter((r) => {
    const antes = r.t;
    r.t += dt;
    if (antes < MIRA && r.t >= MIRA) {
      r.pego = Math.abs(j.x - r.x) < 18;
      j.eventos.push('raio');
      if (r.pego) {
        ganha(j, 150, j.x, JOGADOR_Y - 18);
        solta(j, j.x, JOGADOR_Y, 14, AZUIS, 80);
        j.eventos.push('aterrou');
      } else bate(j, r.x, CHAO);
    }
    return r.t < MIRA + 0.28;
  });
}

function itens(j: Jogo, dt: number) {
  j.itens = j.itens.filter((i) => {
    i.y += 44 * dt;
    if (!perto(i.x, i.y, j.x, JOGADOR_Y, 17, 15)) return i.y < CHAO + 6;
    if (i.tipo === 'cafe') j.cafe = 8;
    else if (i.tipo === 'escudo') j.escudo = 9;
    else if (i.tipo === 'hotfix') j.hotfix = 8;
    else j.rollbacks = Math.min(4, j.rollbacks + 1);
    j.pontos += 200;
    solta(j, i.x, i.y, 10, AZUIS, 50);
    j.eventos.push('item');
    return false;
  });
}

/** Quem caiu volta sozinho depois de um tempo. */
function sistemas(j: Jogo, dt: number) {
  let dePe = 0;
  for (const r of j.racks) {
    r.pisca = Math.max(0, r.pisca - dt);
    if (r.fora > 0) {
      r.fora -= dt;
      if (r.fora <= 0) {
        r.fora = 0;
        r.vida = 3;
        r.pisca = 0.5;
        j.eventos.push('voltou');
      }
    }
    if (r.fora <= 0) dePe++;
  }
  j.jogado += dt;
  j.noAr += (dt * dePe) / RACKS;
  if (RACKS - dePe >= LIMITE && !j.buraco && !j.chefe?.morrendo) {
    j.estado = 'perdeu';
    j.eventos.push('perdeu');
  }
}

// ---------- o chefe ----------

function chegaChefe(j: Jogo, tipo: TipoChefe) {
  const { vida: inteira, comeca } = CHEFES[tipo];
  const vida = Math.round(inteira * Math.max(0.55, 1 - j.tentativas * 0.12));
  j.chefe = { tipo, x: LARG / 2, y: -40, vx: 0, vida, total: vida, t: 0, solta: 1.6, pisca: 0, morrendo: 0, modo: 0, relogio: 0, alvo: LARG / 2, some: 0, partes: [], reserva: 0 };
  comeca?.(j, j.chefe);
  j.eventos.push('chefe');
}

export function fere(j: Jogo, n: number) {
  const c = j.chefe;
  if (!c || c.morrendo) return;
  c.vida -= n;
  c.pisca = 0.07;
  if (c.vida > 0) {
    j.eventos.push('chefe_acerto');
    return;
  }
  c.morrendo = 0.001;
  c.some = 0;
  j.gosmas.length = 0;
  j.raios.length = 0;
  for (const i of j.inimigos) {
    i.vida = 0;
    corrige(j, i);
  }
  j.inimigos.length = 0;
  j.eventos.push('chefe_morte');
}

/** segundos entre a última pancada e o clarão */
export const QUEDA = 2.2;

function chefe(j: Jogo, dt: number) {
  const c = j.chefe;
  const apaga = c && !c.morrendo && !j.buraco ? (CHEFES[c.tipo].escuro?.(c) ?? 0) : 0;
  j.escuro += (apaga - j.escuro) * Math.min(1, dt * 3);
  if (!c) return;
  c.t += dt;
  c.pisca = Math.max(0, c.pisca - dt);
  if (!c.morrendo) {
    if (!j.buraco) {
      c.relogio += dt;
      c.solta -= dt;
      CHEFES[c.tipo].passo(j, c, dt);
    }
    return;
  }

  const antes = Math.floor(c.morrendo * 7);
  c.morrendo += dt;
  c.y += dt * 9;
  if (Math.floor(c.morrendo * 7) !== antes) {
    const x = c.x - 30 + j.acaso() * 60;
    const y = c.y - 14 + j.acaso() * 28;
    j.estouros.push({ x, y, t: 0, r: 16 });
    solta(j, x, y, 10, FOGO, 90);
    j.treme = 0.2;
    j.eventos.push('morte');
  }
  if (c.morrendo < QUEDA) return;
  solta(j, c.x, c.y, 60, FOGO, 150);
  j.estouros.push({ x: c.x, y: c.y, t: 0, r: 44 });
  ganha(j, 3000, c.x, c.y);
  const volta = CHEFES[c.tipo].voltaComo;
  if (volta) {
    // achou que tinha acabado?
    const { x, y } = c;
    chegaChefe(j, volta);
    Object.assign(j.chefe as Chefe, { x, y });
    j.eventos.push('segunda_forma');
    return;
  }
  j.chefe = null;
  j.minutos = 360;
  j.estado = 'venceu';
  j.pontos += j.racks.filter((r) => r.fora <= 0).length * 500;
  j.eventos.push('venceu');
}

function efeitos(j: Jogo, dt: number) {
  j.treme = Math.max(0, j.treme - dt);
  for (const f of j.fagulhas) {
    f.t += dt;
    f.vy += f.g * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
  }
  j.fagulhas = j.fagulhas.filter((f) => f.t < f.dura && f.y < CHAO + 34);
  for (const x of j.estouros) x.t += dt;
  j.estouros = j.estouros.filter((x) => x.t < 0.45);
  for (const a of j.avisos) {
    a.t += dt;
    a.y -= 18 * dt;
  }
  j.avisos = j.avisos.filter((a) => a.t < 0.7);
}

/** Quanto tempo os sistemas ficaram de pé, em porcentagem: na partida toda ou só nesta fase. */
export function uptime(j: Jogo, soFase = false) {
  const tempo = j.jogado - (soFase ? j.antes.jogado : 0);
  return tempo > 0 ? Math.min(100, (100 * (j.noAr - (soFase ? j.antes.noAr : 0))) / tempo) : 100;
}

export const relogio = (j: Jogo) => {
  const m = Math.floor(j.minutos);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};
