// Como cada chefe anda, ataca e apanha. O desenho deles fica em arte_chefes.ts.
import { JOGADOR_Y, LARG, cospe, fere, ganha, mira, nasce, naTela, perto, type Chefe, type Gosma, type Jogo, type Parte, type TipoChefe, type Tiro } from './motor.ts';

type Regra = {
  vida: number;
  comeca?: (j: Jogo, c: Chefe) => void;
  passo: (j: Jogo, c: Chefe, dt: number) => void;
  /** O tiro bateu nele? Quem responde também tira a vida. */
  acerta: (j: Jogo, c: Chefe, t: Tiro) => boolean;
  /** quanto ele apaga a luz do lugar */
  escuro?: (c: Chefe) => number;
  /** a forma que assume depois de cair */
  voltaComo?: TipoChefe;
};

export const bravo = (c: Chefe) => c.vida < c.total / 2;

// ---------- movimentos que vários usam ----------

/** Entra por cima. Diz se já chegou no lugar. */
function desce(c: Chefe, y: number, dt: number) {
  if (c.y < y) c.y = Math.min(y, c.y + dt * 34);
  return c.y >= y;
}

function vaiAte(c: Chefe, v: number, dt: number) {
  const falta = c.alvo - c.x;
  c.vx = Math.sign(falta) * Math.min(v, Math.abs(falta) / dt);
  c.x += c.vx * dt;
  return Math.abs(falta) < 1;
}

function muda(c: Chefe, modo: number) {
  c.modo = modo;
  c.relogio = 0;
}

const lugar = (j: Jogo, borda = 38) => borda + j.acaso() * (LARG - 2 * borda);
const balanca = (c: Chefe, pressa: number, quanto: number) => {
  c.x += (LARG / 2 + Math.sin(c.t * pressa) * quanto - c.x) * 0.08;
};

const corpo = (rx: number, ry: number) => (j: Jogo, c: Chefe, t: Tiro) => {
  if (!perto(t.x, t.y, c.x, c.y, rx, ry)) return false;
  fere(j, 1);
  return true;
};

/** Vários tiros abertos em leque, em volta de uma direção (0 = reto para baixo). */
function leque(j: Jogo, x: number, y: number, n: number, v: number, tipo: Gosma['tipo'] = 'gosma', para = 0, abre = 0.32) {
  for (let i = 0; i < n; i++) {
    const a = para + (i - (n - 1) / 2) * abre;
    cospe(j, x, y, Math.cos(a) * v, Math.sin(a) * v, tipo);
  }
}

const naMira = (j: Jogo, c: Chefe) => Math.max(-0.7, Math.min(0.7, Math.atan2(j.x - c.x, JOGADOR_Y - c.y)));

function quebra(j: Jogo, p: Parte, vale: number) {
  j.estouros.push({ x: p.x, y: p.y, t: 0, r: 11 });
  ganha(j, vale, p.x, p.y);
  j.eventos.push('morte');
}

// ---------- a fila sem fim ----------

const VAO = 0.25;
const NA_FILA = 8;
/** O caminho em oito que a fila percorre. */
export const caminho = (a: number) => [LARG / 2 + 86 * Math.sin(a), 72 + 28 * Math.sin(2 * a + 0.6)] as const;

/** Os golpes da segunda forma: um de cada chefe que ficou pelo caminho, na ordem das fases. */
export const GOLPES: readonly { cada: number; vezes: number; faz: (j: Jogo, c: Chefe, n: number) => void }[] = [
  { cada: 0.3, vezes: 5, faz: (j, c, n) => nasce(j, n % 2 ? 'atraso' : 'bicho', c.x + (n - 2) * 15, c.y + 20, 34, { amp: 8, fase: n }) },
  { cada: 0.24, vezes: 7, faz: (j, c, n) => nasce(j, 'recado', c.x, c.y + 18, 36, { vx: (n - 3) * 26 }) },
  { cada: 1, vezes: 2, faz: (j, c) => leque(j, c.x, c.y + 20, 5, 84) },
  { cada: 0.5, vezes: 4, faz: (j, c, n) => (n % 2 ? leque(j, c.x, c.y + 20, 3, 90, 'moeda') : nasce(j, 'caixa', lugar(j, 24), c.y, 24)) },
  { cada: 0.72, vezes: 3, faz: (j) => mira(j, naTela(j)) },
  { cada: 0.12, vezes: 5, faz: (j, _, n) => nasce(j, 'fogo', 28 + n * 42, 20, 30, { fase: n }) },
  { cada: 0.26, vezes: 7, faz: (j, _, n) => nasce(j, 'pico', n % 3 ? naTela(j) : j.x, 24, 175) },
  { cada: 0.9, vezes: 2, faz: (j, c) => leque(j, c.x, c.y + 20, 4, 88, 'lag', naMira(j, c)) },
];
const SOME = 2;
const APAGA = 4;

export const CHEFES: Record<TipoChefe, Regra> = {
  /** Um ônibus que não existe em linha nenhuma. Para no ponto, abre a porta e quem desce é bug. */
  linha404: {
    vida: 42,
    acerta: corpo(28, 22),
    passo(j, c, dt) {
      if (!desce(c, 54, dt)) return;
      if (c.modo === 0) {
        if (!vaiAte(c, bravo(c) ? 92 : 62, dt)) return;
        muda(c, 1);
        c.solta = 0.35;
        c.reserva = 0;
        return;
      }
      if (c.solta <= 0 && c.relogio < 1.5) {
        c.solta = 0.36;
        const n = c.reserva++;
        nasce(j, bravo(c) && n % 2 ? 'atraso' : 'bicho', c.x + (n % 2 ? 12 : -12), c.y + 24, bravo(c) ? 38 : 32, { amp: 12, fase: c.t });
      }
      if (c.relogio > 1.7) {
        muda(c, 0);
        c.alvo = lugar(j, 34);
      }
    },
  },

  /** Conversas uma atrás da outra. Quem demora para atender vê chegar mais gente. */
  fila: {
    vida: (NA_FILA + 6) * 4,
    comeca(_, c) {
      c.alvo = -1.2;
      c.reserva = 6;
      for (let k = 0; k < NA_FILA; k++) c.partes.push({ a: c.alvo - k * VAO, x: 0, y: -40, vida: 4, pisca: 0 });
    },
    passo(j, c, dt) {
      c.alvo += dt * (bravo(c) ? 1.15 : 0.85);
      const entra = Math.max(0, 1 - c.t / 1.4) * 120;
      for (const [k, p] of c.partes.entries()) {
        p.a += (c.alvo - k * VAO - p.a) * Math.min(1, dt * 7);
        const [x, y] = caminho(p.a);
        p.x = x;
        p.y = y - entra;
        p.pisca = Math.max(0, p.pisca - dt);
      }
      if (c.reserva > 0 && c.partes.length < NA_FILA && c.relogio > (c.partes.length ? 2.4 : 0.2)) {
        c.relogio = 0;
        c.reserva--;
        c.partes.push({ a: (c.partes.at(-1)?.a ?? c.alvo) - VAO * 1.8, x: 0, y: -40, vida: 4, pisca: 0 });
      }
      if (c.solta <= 0 && c.partes.length) {
        c.solta = bravo(c) ? 0.85 : 1.3;
        const p = c.partes[(j.acaso() * c.partes.length) | 0];
        if (p.y > 24) nasce(j, 'recado', p.x, p.y + 8, 32, { vx: j.acaso() < 0.5 ? 26 : -26 });
      }
      if (c.partes[0]) [c.x, c.y] = [c.partes[0].x, c.partes[0].y];
    },
    acerta(j, c, t) {
      const k = c.partes.findIndex((p) => perto(t.x, t.y, p.x, p.y, 11, 9));
      if (k < 0) return false;
      const p = c.partes[k];
      p.pisca = 0.08;
      if (--p.vida <= 0) {
        c.partes.splice(k, 1);
        quebra(j, p, 150);
      }
      fere(j, 1);
      return true;
    },
  },

  /** Aparece, ataca, some e volta em outro canto. */
  ghost: {
    vida: 36,
    acerta: (j, c, t) => c.some < 0.5 && corpo(22, 20)(j, c, t),
    passo(j, c, dt) {
      if (!desce(c, 58, dt)) return;
      if (c.modo === 0) {
        c.some = Math.max(0, c.some - dt * 3.4);
        c.x = Math.max(30, Math.min(LARG - 30, c.x + Math.sin(c.t * 1.6) * 30 * dt));
        if (c.solta <= 0) {
          c.solta = bravo(c) ? 1.25 : 1.5;
          leque(j, c.x, c.y + 18, bravo(c) ? 4 : 3, 74);
        }
        if (c.relogio > 2.9) muda(c, 1);
        return;
      }
      c.some = Math.min(1, c.some + dt * 3.4);
      if (c.relogio < 1.2) return;
      c.x = lugar(j, 34);
      for (let i = bravo(c) ? 2 : 1; i > 0; i--) nasce(j, 'fantasma', naTela(j), 20, 27, { amp: 14, fase: 1.4 });
      muda(c, 0);
      c.solta = 0.7;
    },
  },

  /** O carrinho da promoção: corre pela loja e derruba caixa, moeda e oferta relâmpago. */
  carrinho: {
    vida: 44,
    acerta: corpo(28, 21),
    passo(j, c, dt) {
      if (!desce(c, 56, dt)) return;
      if (c.modo === 0) {
        if (bravo(c) && c.solta <= 0) {
          c.solta = 0.3;
          cospe(j, c.x, c.y + 20, 84, 0, 'moeda');
        }
        if (!vaiAte(c, bravo(c) ? 160 : 118, dt)) return;
        muda(c, 1);
        c.solta = 0.3;
        c.reserva = (c.reserva + 1) % 3;
        return;
      }
      if (c.solta <= 0 && c.relogio < 1.2) {
        c.solta = 0.5;
        if (c.reserva === 0) nasce(j, 'caixa', c.x + (c.relogio < 0.6 ? -18 : 18), c.y + 14, 20);
        else if (c.reserva === 1) leque(j, c.x, c.y + 20, 3, 76, 'moeda');
        else nasce(j, 'pico', naTela(j), 24, 165);
      }
      if (c.relogio > 1.5) {
        muda(c, 0);
        c.alvo = lugar(j, 34);
        c.solta = 0.1;
      }
    },
  },

  /** Apaga a luz do prédio e solta raio. Só dá para salvar o sistema servindo de fio terra. */
  apagao: {
    vida: 54,
    acerta: corpo(40, 18),
    escuro: (c) => (c.y > 20 ? 0.84 : 0),
    passo(j, c, dt) {
      if (!desce(c, 60, dt)) return;
      balanca(c, 0.55, 58);
      if (c.solta > 0) return;
      c.solta = bravo(c) ? 1.6 : 1.9;
      c.reserva = (c.reserva + 1) % 3;
      mira(j, naTela(j));
      // bravo, o segundo raio cai perto de quem acabou de aterrar o primeiro
      if (bravo(c) && c.reserva === 1) j.agenda.push({ t: j.t + 0.85, f: () => mira(j, Math.max(12, Math.min(LARG - 12, j.x + (j.x > LARG / 2 ? -64 : 64)))) });
      if (c.reserva === 0) for (let i = -2; i <= 2; i++) nasce(j, 'bicho', c.x + i * 17, c.y + 16, bravo(c) ? 36 : 31, { amp: 10, fase: 0 });
      else for (const d of bravo(c) ? [-14, 14] : [0]) nasce(j, 'cuspidor', c.x + d, c.y + 16, 28, { amp: 24, fase: c.t + d });
    },
  },

  /** Quanto mais apanha, menor fica. Cada faísca que cai pode virar duas. */
  queimada: {
    vida: 64,
    acerta: (j, c, t) => corpo(22 + (20 * c.vida) / c.total, 20)(j, c, t),
    passo(j, c, dt) {
      if (!desce(c, 64, dt)) return;
      balanca(c, 0.7, 46);
      if (c.solta > 0) return;
      c.solta = bravo(c) ? 0.8 : 1.1;
      c.reserva = (c.reserva + 1) % 4;
      if (c.reserva === 3) for (let i = 0; i < 5; i++) nasce(j, 'fogo', 28 + i * 42, 26, bravo(c) ? 38 : 32, { fase: i });
      else nasce(j, 'fogo', c.x + (j.acaso() - 0.5) * 90, c.y + 16, bravo(c) ? 40 : 34, { fase: c.t });
      if (c.reserva === 1) nasce(j, 'pico', bravo(c) ? j.x : naTela(j), 24, 172);
    },
  },

  /** O núcleo só apanha pelos buracos da roda de robôs, que se refaz sozinha. */
  ddos: {
    vida: 42,
    comeca(_, c) {
      for (let k = 0; k < 9; k++) c.partes.push({ a: (k / 9) * Math.PI * 2, x: c.x, y: c.y, vida: 2, pisca: 0 });
    },
    passo(j, c, dt) {
      const chegou = desce(c, 70, dt);
      c.modo += dt * (bravo(c) ? 1.6 : 1.05);
      const r = 33 + (1 + Math.sin(c.t * 1.2)) * (bravo(c) ? 11 : 6);
      for (const p of c.partes) {
        p.x = c.x + Math.cos(p.a + c.modo) * r;
        p.y = c.y + Math.sin(p.a + c.modo) * r * 0.86;
        p.pisca = Math.max(0, p.pisca - dt);
        // abaixo de zero, a vida conta o tempo até outro robô tomar o lugar
        if (p.vida < 0 && (p.vida += dt) >= 0) p.vida = 2;
      }
      if (!chegou) return;
      balanca(c, 0.6, 44);
      if (c.solta > 0) return;
      c.solta = bravo(c) ? 1.3 : 1.7;
      c.reserva = (c.reserva + 1) % 3;
      if (c.reserva === 0) for (const d of [-1, 1]) nasce(j, 'pico', d < 0 ? j.x : naTela(j), 24, 175);
      else if (c.reserva === 1) leque(j, c.x, c.y + 16, bravo(c) ? 4 : 3, 74);
      else for (const d of [-26, 0, 26]) nasce(j, 'bicho', c.x + d, c.y + 34, 34, { amp: 10, fase: d });
    },
    acerta(j, c, t) {
      const p = c.partes.find((q) => q.vida > 0 && perto(t.x, t.y, q.x, q.y, 8, 8));
      if (!p) return corpo(14, 14)(j, c, t);
      p.pisca = 0.08;
      if (--p.vida <= 0) {
        p.vida = -6;
        quebra(j, p, 60);
      } else j.eventos.push('acerto');
      return true;
    },
  },

  /** Trava quem joga. Na metade da vida, resolve reiniciar bem na hora errada. */
  tela_azul: {
    vida: 66,
    acerta: corpo(31, 25),
    passo(j, c, dt) {
      if (!desce(c, 58, dt)) return;
      if (c.modo === 1) {
        if (c.relogio < 3) return;
        leque(j, c.x, c.y + 24, 8, 84, 'lag', 0, 0.26);
        for (let i = 0; i < 3; i++) nasce(j, 'pico', naTela(j), 24, 170);
        muda(c, 2);
        c.solta = 1.6;
        return;
      }
      balanca(c, 0.8, 60);
      if (c.modo === 0 && bravo(c)) {
        muda(c, 1);
        return;
      }
      if (c.solta > 0) return;
      c.solta = c.modo ? 1 : 1.3;
      c.reserva = (c.reserva + 1) % 3;
      if (c.reserva === 2) for (const d of [-1, 1]) nasce(j, 'bola', c.x + d * 20, c.y + 22, c.modo ? 56 : 48, { vx: d * 80 });
      else if (c.modo && c.reserva === 1) for (const d of [-1, 0, 1]) nasce(j, 'robo', c.x + d * 24, c.y + 26, 42);
      else leque(j, c.x, c.y + 24, c.modo ? 5 : 4, 82, 'lag', naMira(j, c), 0.36);
    },
  },

  /** O deploy de sexta: um contêiner pendurado, de mau humor. */
  sexta: {
    vida: 60,
    voltaComo: 'omega',
    comeca(_, c) {
      c.vx = 38;
    },
    acerta: corpo(35, 17),
    passo(j, c, dt) {
      desce(c, 50, dt);
      const brava = bravo(c);
      c.x += c.vx * dt * (brava ? 1.6 : 1);
      if (c.x < 40 || c.x > LARG - 40) {
        c.vx = Math.abs(c.vx) * (c.x < 40 ? 1 : -1);
        c.x = Math.max(40, Math.min(LARG - 40, c.x));
      }
      if (c.solta > 0) return;
      c.solta = brava ? 1.05 : 1.5;
      const n = Math.floor(c.t / 2) % 3;
      if (n === 0) for (const d of [-22, 0, 22]) nasce(j, 'bicho', c.x + d, c.y + 18, 34, { amp: 10, fase: d });
      else if (n === 1) for (const d of [-26, 26]) cospe(j, c.x + d, c.y + 18, 86);
      else nasce(j, 'pico', brava ? j.x : naTela(j), 26, 165);
      if (brava && j.acaso() < 0.35) nasce(j, 'cuspidor', c.x, c.y + 18, 28, { amp: 16 });
    },
  },

  /** O que estava dentro do contêiner. Usa um golpe de cada chefe que você já venceu. */
  omega: {
    vida: 88,
    comeca(_, c) {
      c.modo = -1;
    },
    acerta: (j, c, t) => c.some < 0.5 && corpo(29, 23)(j, c, t),
    escuro: (c) => (c.modo === APAGA ? 0.72 : 0),
    passo(j, c, dt) {
      if (!desce(c, 60, dt)) return;
      const g = GOLPES[c.modo];
      const some = c.modo === SOME && c.relogio < 0.8;
      c.some = Math.max(0, Math.min(1, c.some + (some ? dt : -dt) * 3.6));
      if (c.modo !== SOME) balanca(c, 0.75, 58);
      else if (some && c.some >= 1 && c.alvo >= 0) {
        c.x = lugar(j, 36);
        c.alvo = -1;
      }
      if (g && c.reserva < g.vezes && c.solta <= 0) {
        g.faz(j, c, c.reserva++);
        c.solta = g.cada;
      }
      if (c.relogio < (bravo(c) ? 2.3 : 2.9)) return;
      // nunca o mesmo duas vezes seguidas
      muda(c, (c.modo + 1 + Math.floor(j.acaso() * (GOLPES.length - 1))) % GOLPES.length);
      c.reserva = 0;
      c.alvo = 0;
      c.solta = c.modo === SOME ? 0.95 : 0.55;
    },
  },
};
