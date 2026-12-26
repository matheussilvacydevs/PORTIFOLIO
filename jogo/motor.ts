// As regras do PLANTÃO. Só contas: nada aqui desenha ou toca som, então dá para testar sem navegador.

export const LARG = 224;
export const ALT = 288;
/** topo dos racks: o que passa daqui acerta um sistema */
export const CHAO = 236;
export const RACKS = 8;
export const PASSO = LARG / RACKS;
export const DT = 1 / 60;
const HORA = 17; // segundos de jogo por hora de plantão
export const VOLTA = 22; // segundos para um sistema reiniciar
/** o quanto a turma de cada hora é mais rápida */
const RITMO = [1, 1.04, 1.1, 1.16, 1.22, 1.22];
/** com tantos sistemas fora ao mesmo tempo, o plantão acaba */
export const LIMITE = 4;

export type Entrada = { dir: number; tiro: boolean; rollback: boolean };
export type Tipo = 'bicho' | 'cuspidor' | 'pico' | 'vazamento';
export type Inimigo = { tipo: Tipo; x: number; y: number; x0: number; v: number; amp: number; fase: number; t: number; vida: number; aviso: number; cospe: number; pisca: number; giro: number };
export type Chefe = { x: number; y: number; vx: number; vida: number; total: number; t: number; solta: number; pisca: number; morrendo: number };
export type Item = { x: number; y: number; tipo: 'cafe' | 'escudo' | 'rollback' };
export type Rack = { vida: number; fora: number; pisca: number };
export type Fagulha = { x: number; y: number; vx: number; vy: number; t: number; dura: number; cor: string; g: number };
export type Estouro = { x: number; y: number; t: number; r: number };
export type Aviso = { x: number; y: number; texto: string; t: number };
export type Evento = 'tiro' | 'acerto' | 'morte' | 'dano' | 'caiu' | 'voltou' | 'item' | 'rollback' | 'hora' | 'chefe' | 'chefe_acerto' | 'chefe_morte' | 'pico' | 'venceu' | 'perdeu';

export type Jogo = {
  t: number;
  minutos: number;
  hora: number;
  estado: 'jogando' | 'venceu' | 'perdeu';
  fim: number;
  x: number;
  vx: number;
  recarga: number;
  cafe: number;
  escudo: number;
  rollbacks: number;
  buraco: number; // 0 = fechado, senão segundos desde que abriu
  segurando: boolean;
  tiros: { x: number; y: number }[];
  gosmas: { x: number; y: number; v: number }[];
  inimigos: Inimigo[];
  itens: Item[];
  racks: Rack[];
  chefe: Chefe | null;
  agenda: { t: number; f: () => void }[];
  fagulhas: Fagulha[];
  estouros: Estouro[];
  avisos: Aviso[];
  treme: number;
  pontos: number;
  sla: number;
  seguidos: number;
  corrigidos: number;
  noAr: number;
  ultimoCaido: number;
  fichas: number;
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

export function novoJogo(semente = Date.now()): Jogo {
  const j: Jogo = {
    t: 0, minutos: 0, hora: -1, estado: 'jogando', fim: 0,
    x: LARG / 2, vx: 0, recarga: 0, cafe: 0, escudo: 0, rollbacks: 2, buraco: 0, segurando: false,
    tiros: [], gosmas: [], inimigos: [], itens: [], racks: Array.from({ length: RACKS }, () => ({ vida: 3, fora: 0, pisca: 0 })),
    chefe: null, agenda: [], fagulhas: [], estouros: [], avisos: [], treme: 0,
    pontos: 0, sla: 1, seguidos: 0, corrigidos: 0, noAr: 0, ultimoCaido: 0, fichas: 0, eventos: [], acaso: sorteio(semente),
  };
  return j;
}

/** Ficha nova: a mesma hora recomeça com tudo de pé, e os pontos voltam a zero. */
export function continuar(j: Jogo) {
  j.minutos = Math.max(0, j.hora) * 60;
  Object.assign(j, { hora: -1, estado: 'jogando', fim: 0, x: LARG / 2, vx: 0, recarga: 0, cafe: 0, escudo: 0, rollbacks: 2, buraco: 0, tiros: [], gosmas: [], inimigos: [], itens: [], chefe: null, agenda: [], pontos: 0, sla: 1, seguidos: 0, t: 0, noAr: 0 });
  j.fichas++;
  for (const r of j.racks) Object.assign(r, { vida: 3, fora: 0, pisca: 0.5 });
}

// ---------- quem entra em cada hora ----------

function nasce(j: Jogo, tipo: Tipo, x: number, y: number, v: number, amp = 0, fase = 0) {
  v *= RITMO[Math.max(0, j.hora)];
  j.inimigos.push({ tipo, x, y, x0: x, v, amp, fase, t: 0, vida: tipo === 'vazamento' ? 3 : 1, aviso: tipo === 'pico' ? 0.75 : 0, cospe: 1.5 + j.acaso() * 3, pisca: 0, giro: 0 });
  if (tipo === 'pico') j.eventos.push('pico');
}

function fila(j: Jogo, n: number, v: number, tipo: Tipo = 'bicho') {
  const vao = 21;
  const meia = ((n - 1) * vao) / 2;
  const cx = meia + 26 + j.acaso() * (LARG - 2 * meia - 52);
  const fase = j.acaso() * 6;
  for (let i = 0; i < n; i++) nasce(j, tipo, cx - meia + i * vao, -10 - (i % 2) * 14, v, 13, fase);
}

function cunha(j: Jogo, n: number, v: number, tipo: Tipo = 'bicho') {
  const vao = 18;
  const meia = ((n - 1) * vao) / 2;
  const cx = meia + 16 + j.acaso() * (LARG - 2 * meia - 32);
  for (let i = 0; i < n; i++) nasce(j, tipo, cx - meia + i * vao, -10 - Math.abs(i - (n - 1) / 2) * 13, v, 0);
}

function cobra(j: Jogo, quando: number, n: number, v: number, tipo: Tipo = 'bicho') {
  const cx = 74 + j.acaso() * (LARG - 148);
  const lado = j.acaso() < 0.5 ? 0 : Math.PI;
  for (let i = 0; i < n; i++) j.agenda.push({ t: quando + i * 0.42, f: () => nasce(j, tipo, cx, -10, v, 58, lado) });
}

const naTela = (j: Jogo) => 16 + j.acaso() * (LARG - 32);

function preparaHora(j: Jogo, h: number) {
  const t = j.t;
  const em = (s: number, f: () => void) => j.agenda.push({ t: t + s, f });
  if (h === 0) {
    em(0.8, () => fila(j, 5, 20));
    em(4.6, () => cunha(j, 5, 22));
    cobra(j, t + 8.6, 6, 26);
    em(12.8, () => fila(j, 7, 24));
  } else if (h === 1) {
    em(1.0, () => fila(j, 7, 25));
    for (let i = 0; i < 7; i++) em(2.6 + i * 1.9, () => nasce(j, 'pico', naTela(j), 22, 150));
    cobra(j, t + 5.8, 8, 29);
    em(11.6, () => cunha(j, 7, 27));
  } else if (h === 2) {
    for (let i = 0; i < 6; i++) em(1 + i * 2.5, () => nasce(j, 'vazamento', naTela(j), -8, 16));
    em(3.0, () => fila(j, 6, 26, 'cuspidor'));
    cobra(j, t + 7.4, 7, 31);
    em(12.2, () => cunha(j, 7, 27, 'cuspidor'));
  } else if (h === 3) {
    for (let i = 0; i < 15; i++) em(0.9 + i * 1.02, () => nasce(j, 'pico', i % 3 ? naTela(j) : j.x, 22, 172));
    em(2.0, () => fila(j, 7, 29));
    cobra(j, t + 5.6, 8, 33);
    em(10.6, () => fila(j, 8, 30, 'cuspidor'));
  } else if (h === 4) {
    em(0.8, () => cunha(j, 9, 32));
    for (let i = 0; i < 4; i++) em(2 + i * 3.6, () => nasce(j, 'vazamento', naTela(j), -8, 18));
    for (let i = 0; i < 10; i++) em(2.2 + i * 1.4, () => nasce(j, 'pico', naTela(j), 22, 185));
    cobra(j, t + 4.4, 9, 37);
    em(8.8, () => fila(j, 8, 33, 'cuspidor'));
    cobra(j, t + 11.6, 9, 38, 'cuspidor');
  } else if (h === 5) {
    em(1.6, () => {
      j.chefe = { x: LARG / 2, y: -34, vx: 36, vida: 84, total: 84, t: 0, solta: 2.2, pisca: 0, morrendo: 0 };
      j.eventos.push('chefe');
    });
  }
  const brinde: Record<number, Item['tipo']> = { 1: 'cafe', 2: 'escudo', 3: 'cafe', 4: 'escudo', 5: 'cafe' };
  if (brinde[h]) em(h === 5 ? 0.5 : 7.5, () => j.itens.push({ x: naTela(j), y: -8, tipo: brinde[h] }));
}

// ---------- o que acontece ----------

function solta(j: Jogo, x: number, y: number, n: number, cores: readonly string[], forca = 60) {
  for (let i = 0; i < n; i++) {
    const a = j.acaso() * Math.PI * 2;
    const v = forca * (0.35 + j.acaso());
    j.fagulhas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 14, t: 0, dura: 0.35 + j.acaso() * 0.4, cor: cores[(j.acaso() * cores.length) | 0], g: 120 });
  }
}

const VERDES = ['#d9ff5c', '#3fdc4a', '#12864e', '#ffffff'];
const ROSAS = ['#ffd0f0', '#ff5ac8', '#b0268e', '#ffffff'];
const FOGO = ['#ffffff', '#ffe84a', '#ff9a1f', '#e3172f'];
const AZUIS = ['#dff6ff', '#7af0ff', '#2f6bff', '#7a4bff'];

function ganha(j: Jogo, n: number, x: number, y: number) {
  const p = n * j.sla;
  j.pontos += p;
  j.avisos.push({ x, y, texto: String(p), t: 0 });
}

function corrige(j: Jogo, e: Inimigo, porBuraco = false) {
  j.corrigidos++;
  j.seguidos++;
  if (j.seguidos % 10 === 0 && j.sla < 5) j.sla++;
  const vale = { bicho: 50, cuspidor: 80, pico: 100, vazamento: 60 + Math.round(120 / (1 + e.t)) }[e.tipo];
  ganha(j, vale, e.x, e.y);
  if (!porBuraco) {
    solta(j, e.x, e.y, 9, e.tipo === 'bicho' ? VERDES : e.tipo === 'cuspidor' ? ROSAS : e.tipo === 'pico' ? FOGO : AZUIS);
    j.estouros.push({ x: e.x, y: e.y, t: 0, r: e.tipo === 'vazamento' ? 14 : 9 });
    if (j.acaso() < 0.045) j.itens.push({ x: e.x, y: e.y, tipo: j.acaso() < 0.6 ? 'cafe' : 'escudo' });
    j.eventos.push('morte');
  }
}

export const indice = (x: number) => Math.max(0, Math.min(RACKS - 1, Math.floor(x / PASSO)));

function bate(j: Jogo, x: number, y: number) {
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

const perto = (ax: number, ay: number, bx: number, by: number, rx: number, ry: number) => Math.abs(ax - bx) < rx && Math.abs(ay - by) < ry;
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

  // relógio: cada hora traz a sua turma; a última só acaba com o chefe
  if (j.chefe) j.minutos = Math.min(359, j.minutos + (dt * 60) / 26);
  else if (j.hora < 5) j.minutos += (dt * 60) / HORA;
  const h = Math.min(5, Math.floor(j.minutos / 60));
  if (h !== j.hora) {
    j.hora = h;
    j.eventos.push('hora');
    preparaHora(j, h);
  }
  for (let i = j.agenda.length - 1; i >= 0; i--) {
    if (j.agenda[i].t <= j.t) j.agenda.splice(i, 1)[0].f();
  }

  // cadeira
  const alvo = Math.max(-1, Math.min(1, e.dir)) * 132;
  j.vx += (alvo - j.vx) * Math.min(1, dt * (alvo ? 16 : 22));
  j.x = Math.max(11, Math.min(LARG - 11, j.x + j.vx * dt));
  j.recarga -= dt;
  j.cafe = Math.max(0, j.cafe - dt);
  j.escudo = Math.max(0, j.escudo - dt);
  if (e.tiro && j.recarga <= 0 && !j.buraco) {
    if (j.cafe > 0) j.tiros.push({ x: j.x - 5, y: JOGADOR_Y - 12 }, { x: j.x + 5, y: JOGADOR_Y - 12 });
    else j.tiros.push({ x: j.x, y: JOGADOR_Y - 14 });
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
  if (j.buraco) {
    j.buraco += dt;
    for (const i of j.inimigos) i.giro = Math.max(i.giro, 0.01);
    j.gosmas.length = 0;
    if (j.buraco > 1.5) {
      j.buraco = 0;
      for (const r of j.racks) {
        if (r.fora > 0 || r.vida < 3) r.pisca = 0.5;
        r.vida = 3;
        r.fora = 0;
      }
      if (j.chefe) fere(j, 14);
      j.eventos.push('voltou');
    }
  }

  // tiros
  for (const t of j.tiros) t.y -= 250 * dt;
  j.tiros = j.tiros.filter((t) => t.y > 12);

  for (const i of j.inimigos) {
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
      continue;
    }
    if (i.aviso > 0) {
      i.aviso -= dt;
      continue;
    }
    i.y += i.v * dt;
    if (i.amp) i.x = Math.max(9, Math.min(LARG - 9, i.x0 + Math.sin(i.t * 1.7 + i.fase) * i.amp));
    if (i.tipo === 'cuspidor' && i.y > 24 && i.y < CHAO - 70 && (i.cospe -= dt) < 0) {
      i.cospe = 2.6 + j.acaso() * 2.4;
      j.gosmas.push({ x: i.x, y: i.y + 8, v: 72 });
    }
    if (i.y >= CHAO - 3) {
      i.vida = 0;
      if (i.tipo === 'vazamento') {
        bate(j, i.x - 9, CHAO);
        bate(j, i.x + 9, CHAO);
      } else bate(j, i.x, CHAO);
    }
  }

  // acertos
  for (const t of j.tiros) {
    for (const i of j.inimigos) {
      if (i.vida <= 0 || i.giro || i.aviso > 0) continue;
      const r = i.tipo === 'vazamento' ? raioVazamento(i) + 2 : 8.5;
      if (!perto(t.x, t.y, i.x, i.y, i.tipo === 'pico' ? 7 : r, r)) continue;
      t.y = -99;
      i.pisca = 0.08;
      if (--i.vida <= 0) corrige(j, i);
      else j.eventos.push('acerto');
      break;
    }
    const c = j.chefe;
    if (c && !c.morrendo && t.y > 0 && perto(t.x, t.y, c.x, c.y, 35, 17)) {
      t.y = -99;
      fere(j, 1);
    }
  }
  j.tiros = j.tiros.filter((t) => t.y > 0);
  j.inimigos = j.inimigos.filter((i) => i.vida > 0);

  for (const g of j.gosmas) {
    g.y += g.v * dt;
    if (g.y >= CHAO - 2) {
      bate(j, g.x, CHAO);
      g.y = 999;
    }
  }
  j.gosmas = j.gosmas.filter((g) => {
    // o tiro também apaga a gosma
    const t = j.tiros.find((k) => perto(k.x, k.y, g.x, g.y, 4, 7));
    if (t) {
      t.y = -99;
      solta(j, g.x, g.y, 4, ROSAS, 40);
      return false;
    }
    return g.y < 900;
  });

  for (const i of j.itens) i.y += 44 * dt;
  j.itens = j.itens.filter((i) => {
    if (perto(i.x, i.y, j.x, JOGADOR_Y, 17, 15)) {
      if (i.tipo === 'cafe') j.cafe = 8;
      else if (i.tipo === 'escudo') j.escudo = 9;
      else j.rollbacks++;
      j.pontos += 200;
      solta(j, i.x, i.y, 10, AZUIS, 50);
      j.eventos.push('item');
      return false;
    }
    return i.y < CHAO + 6;
  });

  chefe(j, dt);

  // sistemas: quem caiu volta sozinho depois de um tempo
  let de_pe = 0;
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
    if (r.fora <= 0) de_pe++;
  }
  j.noAr += (dt * de_pe) / RACKS;
  if (RACKS - de_pe >= LIMITE && !j.buraco) {
    j.estado = 'perdeu';
    j.eventos.push('perdeu');
  }
}

function fere(j: Jogo, n: number) {
  const c = j.chefe;
  if (!c || c.morrendo) return;
  c.vida -= n;
  c.pisca = 0.07;
  if (c.vida > 0) {
    j.eventos.push('chefe_acerto');
    return;
  }
  c.morrendo = 0.001;
  j.gosmas.length = 0;
  for (const i of j.inimigos) {
    i.vida = 0;
    corrige(j, i);
  }
  j.eventos.push('chefe_morte');
}

function chefe(j: Jogo, dt: number) {
  const c = j.chefe;
  if (!c) return;
  c.t += dt;
  c.pisca = Math.max(0, c.pisca - dt);
  if (c.morrendo) {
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
    if (c.morrendo > 2.2) {
      j.chefe = null;
      ganha(j, 3000, c.x, c.y);
      solta(j, c.x, c.y, 60, FOGO, 150);
      j.estouros.push({ x: c.x, y: c.y, t: 0, r: 44 });
      j.minutos = 360;
      j.estado = 'venceu';
      j.pontos += j.racks.filter((r) => r.fora <= 0).length * 500;
      j.eventos.push('venceu');
    }
    return;
  }
  if (c.y < 50) c.y = Math.min(50, c.y + dt * 26);
  const brava = c.vida < c.total / 2;
  c.x += c.vx * dt * (brava ? 1.6 : 1);
  if (c.x < 40 || c.x > LARG - 40) {
    c.vx = Math.abs(c.vx) * (c.x < 40 ? 1 : -1);
    c.x = Math.max(40, Math.min(LARG - 40, c.x));
  }
  if (j.buraco) return;
  c.solta -= dt;
  if (c.solta <= 0) {
    c.solta = brava ? 1.15 : 1.7;
    const n = Math.floor(c.t / 2) % 3;
    if (n === 0) for (const d of [-22, 0, 22]) nasce(j, 'bicho', c.x + d, c.y + 18, 34, 10, d);
    else if (n === 1) for (const d of [-26, 26]) j.gosmas.push({ x: c.x + d, y: c.y + 18, v: 84 });
    else nasce(j, 'pico', brava ? j.x : naTela(j), 26, 165);
    if (brava && j.acaso() < 0.35) nasce(j, 'cuspidor', c.x, c.y + 18, 28, 16);
  }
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

/** Quanto tempo os sistemas ficaram de pé, em porcentagem. */
export const uptime = (j: Jogo) => (j.t > 0 ? Math.min(100, (100 * j.noAr) / Math.max(0.01, j.t - j.fim)) : 100);
export const relogio = (j: Jogo) => {
  const m = Math.floor(j.minutos);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor((m % 60) / 10) * 10 === 60 ? 0 : m % 60).padStart(2, '0')}`;
};

/** Piloto automático: joga sozinho na vitrine e serve para medir a dificuldade. */
export function piloto(j: Jogo, opc: { erro?: number; bomba?: boolean } = {}): Entrada {
  const erro = opc.erro ?? 3;
  let alvo: { x: number; peso: number } | null = null;
  const pensa = (x: number, y: number, v: number, extra = 0) => {
    const falta = (CHAO - y) / Math.max(12, v);
    const longe = Math.abs(x - j.x) / 132;
    const peso = 100 / (1 + falta) - longe * 9 + extra;
    if (!alvo || peso > alvo.peso) alvo = { x, peso };
  };
  for (const i of j.inimigos) {
    if (i.giro) continue;
    const sobe = (JOGADOR_Y - i.y) / 250;
    const x = i.amp ? i.x0 + Math.sin((i.t + sobe) * 1.7 + i.fase) * i.amp : i.x;
    pensa(x, i.y, i.v, j.racks[indice(i.x)].fora > 0 ? -12 : 0);
  }
  for (const g of j.gosmas) pensa(g.x, g.y, g.v, 4);
  for (const i of j.itens) if (i.y > 90) pensa(i.x, i.y, 60, 14);
  if (j.chefe && !j.chefe.morrendo) pensa(j.chefe.x + j.chefe.vx * 0.5, 40, 12, 6);
  const a = alvo as { x: number; peso: number } | null;
  const d = a ? a.x - j.x + Math.sin(j.t * 2.3) * erro : 0;
  const caidos = j.racks.filter((r) => r.fora > 0).length;
  return { dir: Math.abs(d) < 3 ? 0 : Math.max(-1, Math.min(1, d / 12)), tiro: true, rollback: (opc.bomba ?? true) && (caidos >= LIMITE - 1 || j.inimigos.length > 15) && Math.floor(j.t * 4) % 4 === 0 };
}
