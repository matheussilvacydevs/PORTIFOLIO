// As nove fases do PLANTÃO. Em cada uma, a noite cai sobre um sistema: duas turmas de problemas e um chefe.
import { LARG, naTela, nasce, type Jogo, type Tipo, type TipoChefe } from './motor.ts';

/** Marca algo para acontecer tantos segundos depois do começo da rodada. */
type Em = (segundos: number, faz: () => void) => void;
type Turma = { dura: number; entra: (j: Jogo, em: Em) => void };
/** `dica` é a rodada em que a tela explica a novidade da fase. */
export type Fase = { ritmo: number; turmas: readonly Turma[]; chefe: TipoChefe; dica: number };

// ---------- jeitos de chegar ----------

/** Lado a lado, balançando juntos. */
function fila(j: Jogo, n: number, v: number, tipo: Tipo = 'bicho') {
  const vao = 21;
  const meia = ((n - 1) * vao) / 2;
  const cx = meia + 26 + j.acaso() * (LARG - 2 * meia - 52);
  const fase = j.acaso() * 6;
  for (let i = 0; i < n; i++) nasce(j, tipo, cx - meia + i * vao, -10 - (i % 2) * 14, v, { amp: 13, fase });
}

/** Em V, com a ponta na frente. */
function cunha(j: Jogo, n: number, v: number, tipo: Tipo = 'bicho') {
  const vao = 18;
  const meia = ((n - 1) * vao) / 2;
  const cx = meia + 16 + j.acaso() * (LARG - 2 * meia - 32);
  for (let i = 0; i < n; i++) nasce(j, tipo, cx - meia + i * vao, -10 - Math.abs(i - (n - 1) / 2) * 13, v);
}

/** Um atrás do outro, serpenteando. */
function cobra(j: Jogo, em: Em, quando: number, n: number, v: number, tipo: Tipo = 'bicho', lado = j.acaso() < 0.5 ? 0 : Math.PI) {
  const cx = 74 + j.acaso() * (LARG - 148);
  for (let i = 0; i < n; i++) em(quando + i * 0.42, () => nasce(j, tipo, cx, -10, v, { amp: 58, fase: lado }));
}

/** De um em um, cada um num canto. `mira` de vez em quando cai em cima de quem joga. */
function pingos(j: Jogo, em: Em, tipo: Tipo, quando: number, n: number, cada: number, v: number, mira = false) {
  const y = tipo === 'pico' ? 22 : -10;
  for (let i = 0; i < n; i++) em(quando + i * cada, () => nasce(j, tipo, mira && i % 3 === 0 ? j.x : naTela(j), y, v, { amp: tipo === 'fantasma' || tipo === 'balao' ? 14 : 0, fase: j.acaso() * 2 }));
}

/** Atravessa o céu de um lado ao outro. */
const cruza = (j: Jogo, y: number, v: number, lado = j.acaso() < 0.5 ? 1 : -1) => nasce(j, 'nuvem', lado > 0 ? -16 : LARG + 16, y, 0, { vx: v * lado });

/** Entra quicando nas paredes. */
const joga = (j: Jogo, v: number, vx: number) => nasce(j, 'bola', naTela(j), -10, v, { vx: j.acaso() < 0.5 ? vx : -vx });

/** Um bloco inteiro marchando. */
function batalhao(j: Jogo, linhas: number, colunas: number, v: number) {
  for (let l = 0; l < linhas; l++) for (let k = 0; k < colunas; k++) nasce(j, 'robo', LARG / 2 + (k - (colunas - 1) / 2) * 22, 34 + l * 17 - linhas * 17, v);
}

// ---------- as noites ----------

export const FASES: readonly Fase[] = [
  // 1. Ônibus Manaus
  {
    ritmo: 1,
    chefe: 'linha404',
    dica: 0,
    turmas: [
      {
        dura: 16,
        entra(j, em) {
          em(0.6, () => fila(j, 5, 21));
          em(4.2, () => cunha(j, 5, 23));
          cobra(j, em, 7.6, 6, 27);
          em(11.6, () => fila(j, 7, 25));
        },
      },
      {
        dura: 17,
        entra(j, em) {
          em(0.6, () => fila(j, 5, 25, 'atraso'));
          cobra(j, em, 4, 7, 29);
          pingos(j, em, 'pico', 5.4, 4, 2.4, 150);
          em(9.4, () => cunha(j, 7, 27));
          em(12.4, () => fila(j, 5, 27, 'atraso'));
        },
      },
    ],
  },
  // 2. ZapDesk
  {
    ritmo: 1.03,
    chefe: 'fila',
    dica: 0,
    turmas: [
      {
        dura: 17,
        entra(j, em) {
          pingos(j, em, 'balao', 0.6, 7, 2, 21);
          em(4, () => fila(j, 6, 25));
          cobra(j, em, 9, 7, 29);
        },
      },
      {
        dura: 18,
        entra(j, em) {
          em(0.6, () => fila(j, 4, 21, 'balao'));
          em(5, () => cunha(j, 7, 27));
          pingos(j, em, 'balao', 6.4, 6, 1.7, 24);
          pingos(j, em, 'pico', 8, 4, 2, 155);
          em(12.6, () => fila(j, 6, 26, 'cuspidor'));
        },
      },
    ],
  },
  // 3. Silver Wolf
  {
    ritmo: 1.05,
    chefe: 'ghost',
    dica: 1,
    turmas: [
      {
        dura: 17,
        entra(j, em) {
          // flood: duas filas cruzadas, uma mensagem atrás da outra
          cobra(j, em, 0.6, 9, 31, 'bicho', 0);
          cobra(j, em, 0.8, 9, 31, 'bicho', Math.PI);
          em(6.6, () => cunha(j, 9, 28));
          cobra(j, em, 9.6, 8, 32, 'cuspidor');
        },
      },
      {
        dura: 18,
        entra(j, em) {
          pingos(j, em, 'fantasma', 0.6, 9, 1.7, 25);
          em(3, () => fila(j, 7, 27));
          em(8.4, () => cunha(j, 7, 28, 'cuspidor'));
          cobra(j, em, 11.4, 8, 33);
        },
      },
    ],
  },
  // 4. RF Imported
  {
    ritmo: 1.06,
    chefe: 'carrinho',
    dica: 0,
    turmas: [
      {
        dura: 17,
        entra(j, em) {
          pingos(j, em, 'caixa', 0.6, 7, 2.1, 17);
          em(3, () => fila(j, 7, 27));
          cobra(j, em, 8, 8, 32);
          em(12, () => cunha(j, 7, 28));
        },
      },
      {
        dura: 18,
        entra(j, em) {
          pingos(j, em, 'pico', 0.8, 11, 1.35, 168, true);
          pingos(j, em, 'caixa', 1.6, 5, 2.8, 18);
          em(4, () => fila(j, 7, 28, 'cuspidor'));
          cobra(j, em, 10, 8, 33, 'atraso');
        },
      },
    ],
  },
  // 5. Vantech do Brasil
  {
    ritmo: 1.1,
    chefe: 'apagao',
    dica: 0,
    turmas: [
      {
        dura: 18,
        entra(j, em) {
          em(0.6, () => cruza(j, 44, 26));
          em(3.2, () => fila(j, 7, 28));
          em(6.4, () => cruza(j, 60, 28));
          cobra(j, em, 8, 9, 33);
          em(11, () => cruza(j, 42, 30));
          em(13.4, () => cunha(j, 7, 30, 'atraso'));
        },
      },
      {
        dura: 18,
        entra(j, em) {
          em(0.6, () => cruza(j, 44, 30, 1));
          em(1.8, () => cruza(j, 66, 27, -1));
          pingos(j, em, 'vazamento', 3, 4, 2.8, 18);
          em(6, () => cunha(j, 9, 31));
          pingos(j, em, 'pico', 7, 6, 1.6, 176, true);
          em(9.2, () => cruza(j, 46, 32));
          em(11.8, () => fila(j, 8, 30, 'cuspidor'));
        },
      },
    ],
  },
  // 6. Amazônia Preserva
  {
    ritmo: 1.17,
    chefe: 'queimada',
    dica: 0,
    turmas: [
      {
        dura: 17,
        entra(j, em) {
          pingos(j, em, 'fogo', 0.6, 9, 1.6, 23);
          em(4, () => cunha(j, 9, 29));
          cobra(j, em, 8.6, 9, 33, 'cuspidor');
          em(13, () => fila(j, 7, 30));
        },
      },
      {
        dura: 18,
        entra(j, em) {
          em(0.6, () => fila(j, 6, 24, 'fogo'));
          pingos(j, em, 'pico', 3, 9, 1.4, 180, true);
          pingos(j, em, 'fogo', 4.6, 9, 1.3, 25);
          em(8, () => fila(j, 8, 31, 'cuspidor'));
          pingos(j, em, 'vazamento', 9.6, 4, 1.8, 19);
        },
      },
    ],
  },
  // 7. Grupo Pool: um batalhão de aquecimento, e o chefe do meio do caminho
  {
    ritmo: 1.15,
    chefe: 'ddos',
    dica: 1,
    turmas: [
      {
        dura: 17,
        entra(j, em) {
          em(0.5, () => batalhao(j, 3, 7, 21));
          pingos(j, em, 'pico', 4, 6, 1.8, 180);
          em(10, () => batalhao(j, 2, 8, 23));
        },
      },
    ],
  },
  // 8. Furina Jogos
  {
    ritmo: 1.2,
    chefe: 'tela_azul',
    dica: 2,
    turmas: [
      {
        dura: 18,
        entra(j, em) {
          for (let i = 0; i < 10; i++) em(0.6 + i * 1.6, () => joga(j, 42, 56 + i * 5));
          em(4, () => fila(j, 7, 29, 'atraso'));
          pingos(j, em, 'balao', 7, 4, 2, 24);
          cobra(j, em, 11.6, 9, 35);
        },
      },
      {
        dura: 19,
        entra(j, em) {
          em(0.6, () => batalhao(j, 2, 7, 23));
          for (let i = 0; i < 9; i++) em(2 + i * 1.7, () => joga(j, 48, 64 + i * 5));
          pingos(j, em, 'fantasma', 4, 6, 1.8, 31);
          pingos(j, em, 'pico', 6, 7, 1.6, 188, true);
          em(12.4, () => fila(j, 8, 32, 'cuspidor'));
        },
      },
    ],
  },
  // 9. Sexta, 17:59: um pouco de cada noite, e alguém aperta o botão de deploy
  {
    ritmo: 1.2,
    chefe: 'sexta',
    dica: 0,
    turmas: [
      {
        dura: 24,
        entra(j, em) {
          em(0.6, () => cunha(j, 9, 32));
          em(2.6, () => cruza(j, 44, 30));
          pingos(j, em, 'balao', 4, 4, 2.2, 23);
          cobra(j, em, 5, 9, 36);
          pingos(j, em, 'caixa', 8, 3, 2.6, 19);
          pingos(j, em, 'fogo', 9, 4, 2, 23);
          em(12, () => batalhao(j, 2, 7, 23));
          pingos(j, em, 'fantasma', 13, 4, 1.8, 29);
          for (let i = 0; i < 4; i++) em(15 + i * 1.6, () => joga(j, 38, 70));
          pingos(j, em, 'pico', 6, 9, 1.8, 188, true);
          em(18.6, () => fila(j, 8, 32, 'cuspidor'));
        },
      },
    ],
  },
];
