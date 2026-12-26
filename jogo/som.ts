// Som de fliperama feito na hora: osciladores em FM, como os chips da época. Nenhum arquivo de áudio.
import type { Evento } from './motor.ts';

const nota = (n: string) => {
  const m = /^([A-G])(#?)(\d)$/.exec(n);
  if (!m) return 0;
  const semi = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] as number;
  return 440 * 2 ** ((semi + (m[2] ? 1 : 0)) / 12 + Number(m[3]) - 4);
};
const linha = (s: string) => s.trim().split(/\s+/);

/** O timbre de quem canta: a razão e a força do segundo oscilador, e a forma de onda do primeiro. */
type Voz = { razao: number; indice: number; tipo?: OscillatorType };
type Trilha = {
  bpm: number;
  /** semitons acima do que está escrito */
  tom?: number;
  voz?: Voz;
  baixo: string[];
  canto: string[];
  acorde: string[];
  bumbo: string;
  caixa: string;
  prato: string;
  /** tambor de mão: T no meio do couro, t na beirada */
  tambor?: string;
};

// Cada compasso tem 16 passos. "." segura ou descansa, "-" corta a nota. Cada linha dá a volta no seu próprio tamanho.
const oitavas = (a: string, b: string) => `${a} . ${a} ${b} . ${a} ${a} ${b} ${a} . ${a} ${b} . ${a} ${b} ${a}`;
const pulso = (a: string, b: string) => `${a} . ${a} ${a} ${b} . ${a} . ${a} . ${a} ${a} ${b} . ${a} .`;
/** quatro notas dedilhadas até encher o compasso */
const dedo = (...ns: string[]) => Array.from({ length: 16 / ns.length }, () => ns.join(' ')).join(' ');

const NOITE: Trilha = {
  bpm: 140,
  baixo: linha([oitavas('A1', 'A2'), oitavas('F1', 'F2'), oitavas('G1', 'G2'), oitavas('E1', 'E2')].join(' ')),
  canto: linha(`
    A4 . . C5 . . E5 . . . D5 . C5 . B4 .   C5 . . A4 . . F4 . . . . . A4 . C5 .
    D5 . . B4 . . G4 . . . B4 . D5 . G5 .   E5 . . . . . D5 . B4 . . . - . B4 .
    A4 . . C5 . . E5 . . . G5 . E5 . C5 .   F5 . . E5 . . C5 . . . A4 . C5 . F5 .
    G5 . . F5 . . D5 . . . B4 . D5 . G5 .   E5 . . . G#5 . . . B5 . . . G#5 . E5 .`),
  acorde: linha([
    dedo('A3', 'E4', 'C4', 'E4'), dedo('F3', 'C4', 'A3', 'C4'), dedo('G3', 'D4', 'B3', 'D4'), dedo('E3', 'B3', 'G3', 'B3'),
    dedo('A3', 'E4', 'C4', 'E4'), dedo('F3', 'C4', 'A3', 'C4'), dedo('G3', 'D4', 'B3', 'D4'), dedo('E3', 'B3', 'G#3', 'B3'),
  ].join(' ')),
  bumbo: 'x..x..x.x..x..x.',
  caixa: '....x.......x..x',
  prato: 'x.xxx.xxx.xxx.xx',
};
const ATENDIMENTO: Trilha = {
  bpm: 122,
  voz: { razao: 3, indice: 1.1 },
  baixo: linha(`
    D2 . . D2 . . F2 . G2 . . A2 . C3 A2 .   D2 . . D2 . . F2 . G2 . F2 . D2 . C2 .
    A#1 . . A#1 . . D2 . F2 . . G2 . A2 F2 .   C2 . . C2 . . E2 . G2 . . A2 . A#2 B2 .`),
  // o "plim-plim" de mensagem chegando fecha as duas primeiras frases
  canto: linha(`
    D5 . F5 . A5 . . G5 . F5 . . D5 . C5 .   D5 . . . - . A5 D6 . . . . A5 D6 . .
    D5 . F5 . A#5 . . A5 . G5 . . F5 . D5 .   E5 . . . - . G5 C6 . . . . G5 C6 . .
    F5 . . A5 . . D6 . . C6 . A5 . . G5 .   A5 . . . . . G5 . F5 . . D5 . . . .
    A#5 . . A5 . . G5 . . F5 . G5 . . A5 .   G5 . . . E5 . . . C5 . . . E5 . G5 .`),
  acorde: linha(`
    D4 . F4 A4 . . C5 . D4 . F4 A4 . . C5 .   D4 . F4 A4 . . C5 . D4 . F4 A4 . . C5 .
    A#3 . D4 F4 . . A4 . A#3 . D4 F4 . . A4 .   C4 . E4 G4 . . A#4 . C4 . E4 G4 . . A#4 .`),
  bumbo: 'x.....x.x..x....',
  caixa: '....x.......x...',
  prato: 'xxx.xxx.xxx.xxxx',
};
const FANTASMA: Trilha = {
  bpm: 112,
  voz: { razao: 1, indice: 0.9 },
  baixo: linha([pulso('F#1', 'F#2'), pulso('F#1', 'F#2'), pulso('D2', 'D3'), pulso('D2', 'D3'), pulso('B1', 'B2'), pulso('B1', 'B2'), pulso('C#2', 'C#3'), pulso('C#2', 'C#3')].join(' ')),
  canto: linha(`
    C#5 . . . . . A4 . . . F#4 . . . G#4 .   A4 . . . . . . . - . . . A4 . B4 .
    C#5 . . . . . A4 . . . F#4 . . . E5 .   D5 . . . . . . . - . . . D5 . C#5 .
    B4 . . . . . D5 . . . F#5 . . . E5 .   D5 . . . C#5 . . . B4 . . . . . . .
    C#5 . . . . . F5 . . . G#5 . . . F5 .   G#5 . . . . . . . - . . . . . . .`),
  acorde: linha([
    dedo('F#3', 'C#4', 'A3', 'C#4'), dedo('F#3', 'C#4', 'A3', 'C#4'), dedo('D3', 'A3', 'F#3', 'A3'), dedo('D3', 'A3', 'F#3', 'A3'),
    dedo('B3', 'F#4', 'D4', 'F#4'), dedo('B3', 'F#4', 'D4', 'F#4'), dedo('C#4', 'G#4', 'F4', 'G#4'), dedo('C#4', 'G#4', 'F4', 'G#4'),
  ].join(' ')),
  bumbo: 'x...x...x...x...',
  caixa: '....x.......x...',
  prato: '..x...x...x...xx',
};
const LIQUIDACAO: Trilha = {
  bpm: 136,
  voz: { razao: 4, indice: 0.8 },
  baixo: linha(`
    G2 . . D3 . . G2 . . . B2 . D3 . . .   E2 . . B2 . . E2 . . . G2 . B2 . . .
    C2 . . G2 . . C2 . . . E2 . G2 . . .   D2 . . A2 . . D2 . . . F#2 . A2 . B2 .`),
  canto: linha(`
    B4 . D5 . G5 . . F#5 . G5 . . D5 . . .   B4 . D5 . G5 . . A5 . G5 . . E5 . . .
    C5 . E5 . G5 . . E5 . G5 . . A5 . . .   F#5 . . A5 . . F#5 . D5 . . . E5 . F#5 .
    G5 . . B5 . . G5 . D5 . . E5 . . F#5 .   G5 . . . E5 . . . B4 . . . - . . .
    C5 . D5 . E5 . . G5 . . E5 . . D5 . .   D5 . . . F#5 . . . A5 . . . D6 . . .`),
  acorde: linha(`
    G3 . B3 D4 . B3 . D4 G3 . B3 D4 . B3 . D4   E3 . G3 B3 . G3 . B3 E3 . G3 B3 . G3 . B3
    C4 . E4 G4 . E4 . G4 C4 . E4 G4 . E4 . G4   D4 . F#4 A4 . F#4 . A4 D4 . F#4 A4 . F#4 . A4`),
  bumbo: 'x..x..x.x..x..x.',
  caixa: '....x..x....x...',
  prato: 'x.xxx.xxx.xxx.xx',
};
const TEMPESTADE: Trilha = {
  bpm: 132,
  voz: { razao: 1, indice: 2.1 },
  baixo: linha(`
    C2 C2 . C2 . C2 C2 . C2 C2 . C2 D#2 . D2 .   C2 C2 . C2 . C2 C2 . C2 C2 . C2 G1 . A#1 .
    G#1 G#1 . G#1 . G#1 G#1 . G#1 G#1 . G#1 A#1 . B1 .   G1 G1 . G1 . G1 G1 . G1 G1 . G1 B1 . D2 .`),
  canto: linha(`
    G5 . . . . . . D#5 . . . . . . D5 .   C5 . . . . . . . - . . . G4 . C5 .
    D#5 . . . . . . C5 . . . . . . D5 .   D5 . . . B4 . . . G4 . . . - . . .
    G5 . . . . . . D#5 . . . . . . F5 .   G5 . . . C6 . . . A#5 . G5 . D#5 . . .
    G#5 . . . G5 . . . F5 . . . D#5 . . .   D5 . . . F5 . . . B5 . . . D6 . . .`),
  acorde: linha([dedo('C4', 'G4', 'D#4', 'G4', 'C5', 'G4', 'D#4', 'G4'), dedo('C4', 'G4', 'D#4', 'G4', 'C5', 'G4', 'D#4', 'G4'), dedo('G#3', 'D#4', 'C4', 'D#4', 'G#4', 'D#4', 'C4', 'D#4'), dedo('G3', 'D4', 'B3', 'D4', 'G4', 'D4', 'B3', 'D4')].join(' ')),
  bumbo: 'x.....x...x.....',
  caixa: '....x.......x..x',
  prato: 'x.x.x.x.x.x.x.xx',
};
// Floresta: flauta e tambor de mão, no balanço do carimbó
const FLORESTA: Trilha = {
  bpm: 144,
  voz: { razao: 1, indice: 0.35, tipo: 'triangle' },
  baixo: linha(`
    E2 . . E2 . . B2 . E2 . . E2 . . D2 .   E2 . . E2 . . B2 . A2 . . A2 . . B2 .
    C2 . . C2 . . G2 . C2 . . C2 . . G2 .   D2 . . D2 . . A2 . B1 . . B1 . . D2 .`),
  canto: linha(`
    B4 . E5 . . G5 . E5 . . F#5 . E5 . D5 .   E5 . . . . . - . . . B4 . D5 . . .
    E5 . G5 . . C6 . G5 . . E5 . G5 . . .   F#5 . . D5 . . F#5 . D#5 . . . B4 . . .
    B4 . E5 . . G5 . E5 . . F#5 . G5 . A5 .   B5 . . . . . A5 . G5 . . . E5 . . .
    C6 . B5 . . G5 . . E5 . . . G5 . . .   A5 . F#5 . D5 . . . D#5 . F#5 . B5 . . .`),
  acorde: linha(`
    E4 . . G4 . . B4 . . E4 . G4 . B4 . .   E4 . . G4 . . B4 . . E4 . G4 . B4 . .
    C4 . . E4 . . G4 . . C4 . E4 . G4 . .   D4 . . F#4 . . A4 . . B3 . D#4 . F#4 . .`),
  bumbo: 'x.......x.......',
  caixa: '................',
  prato: 'x.xxx.xxx.xxx.xx',
  tambor: 'T.tT.tt.T.tT.ttt',
};
const ACESSOS: Trilha = {
  bpm: 150,
  voz: { razao: 2, indice: 2.2 },
  baixo: linha(`
    G1 . G1 G1 . G1 G1 . A#1 . A#1 . C2 . C#2 .   G1 . G1 G1 . G1 G1 . F1 . F1 . F#1 . F#1 .
    D#2 . D#2 D#2 . D#2 D#2 . D2 . D2 . C2 . C2 .   A#1 . A#1 A#1 . A#1 A#1 . A1 . A1 . F#1 . F#1 .`),
  canto: linha(`
    D5 . . G5 . . D5 . A#4 . . D5 . . C5 .   A#4 . . G4 . . . . - . . . G4 . A4 .
    A#4 . . D#5 . . A#4 . F5 . . D5 . . C5 .   D5 . . . . . . . F#5 . . . D5 . . .
    G5 . . A#5 . . G5 . D5 . . G5 . . F5 .   D#5 . . D5 . . C5 . A#4 . . . C5 . D5 .
    D#5 . . G5 . . D#5 . F5 . . A#5 . . G5 .   F5 . . . D5 . . . F#5 . . . A5 . C6 .`),
  acorde: linha([dedo('G3', 'D4', 'A#3', 'D4'), dedo('G3', 'D4', 'A#3', 'D4'), dedo('D#4', 'A#4', 'G4', 'A#4'), 'A#3 F4 D4 F4 A#3 F4 D4 F4 D4 A4 F#4 A4 D4 A4 F#4 A4'].join(' ')),
  bumbo: 'x...x...x...x.x.',
  caixa: '....x..x.x..x...',
  prato: '..x...x...x...xx',
};
const CARTUCHO: Trilha = {
  bpm: 152,
  voz: { razao: 1, indice: 0.2, tipo: 'square' },
  baixo: linha([dedo('C2', '.', 'C3', '.'), dedo('A1', '.', 'A2', '.'), dedo('F1', '.', 'F2', '.'), dedo('G1', '.', 'G2', '.')].join(' ')),
  canto: linha(`
    E5 . G5 . C6 . . B5 . G5 . . E5 . G5 .   A5 . . E5 . . C5 . E5 . . . A4 . C5 .
    F5 . A5 . C6 . . A5 . F5 . . C5 . F5 .   G5 . . B5 . . D6 . B5 . . . G5 . F5 .
    E5 . G5 . C6 . E6 . . D6 . C6 . B5 . G5   A5 . C6 . E6 . . . D6 . C6 . A5 . E5 .
    F5 . E5 . D5 . C5 . F5 . G5 . A5 . C6 .   B5 . . . G5 . . . D6 . . . - . . .`),
  acorde: linha([dedo('C4', 'E4', 'G4', 'C5'), dedo('A3', 'C4', 'E4', 'A4'), dedo('F3', 'A3', 'C4', 'F4'), dedo('G3', 'B3', 'D4', 'G4')].join(' ')),
  bumbo: 'x...x...x...x...',
  caixa: '....x.......x.xx',
  prato: '..x...x...x...x.',
};

const CHEFE: Trilha = {
  bpm: 154,
  voz: { razao: 1, indice: 2.4 },
  baixo: linha(`
    A1 A1 A2 A1 A1 A1 G2 A1 A1 A1 A2 A1 A#1 A#1 A#2 A#1   A1 A1 A2 A1 A1 A1 G2 A1 F1 F1 F2 F1 G1 G1 G#1 G#1`),
  canto: linha(`
    A4 . . . C5 . . . E5 . . . D#5 . . .   E5 . . . . . . . - . . . . . . .
    A4 . . . C5 . . . E5 . . . F5 . . .   C5 . . . . . B4 . A4 . . . B4 . . .
    A5 . . G5 . . E5 . C5 . . E5 . . F5 .   E5 . . . . . D5 . C5 . . . B4 . . .
    A5 . . G5 . . E5 . A5 . . C6 . . A#5 .   A5 . . . E5 . . . F5 . . . G#5 . . .`),
  acorde: linha(`
    A3 . E4 . A3 . E4 . A3 . E4 . A#3 . F4 .   A3 . E4 . A3 . E4 . F3 . C4 . G#3 . E4 .`),
  bumbo: 'x...x.x.x...x.x.',
  caixa: '....x.......x..x',
  prato: 'x.x.x.x.x.x.x.x.',
};
const SEXTA: Trilha = {
  bpm: 164,
  baixo: linha(`
    E1 E1 E2 E1 F1 E1 E2 E1 E1 E1 E2 E1 G1 F1 E1 F1   E1 E1 E2 E1 F1 E1 E2 E1 A#1 A1 G1 F1 E1 E1 E2 E1
    E1 E1 E2 E1 F1 E1 E2 E1 E1 E1 E2 E1 G1 F1 E1 F1   C2 C2 B1 B1 A#1 A#1 A1 A1 G1 G1 F1 F1 E1 E1 E2 E2`),
  canto: linha(`
    E5 . . . F5 . . . E5 . . . B4 . . .   E5 . . . F5 . . . G5 . . F5 . . E5 .
    E5 . . . F5 . . . E5 . . . B4 . . .   A#4 . B4 . C5 . B4 . A#4 . G4 . F4 . E4 .`),
  acorde: linha(`
    E4 . B4 . E4 . B4 . E4 . B4 . E4 . C5 .   E4 . B4 . E4 . B4 . A#4 . A4 . G4 . F4 .
    E4 . B4 . E4 . B4 . E4 . B4 . E4 . C5 .   C5 . B4 . A#4 . A4 . G4 . F4 . E4 . F4 .`),
  bumbo: 'x.x.x.x.x.x.x.x.',
  caixa: '....x.......x.x.',
  prato: 'xxxxxxxxxxxxxxxx',
};
/** A sexta que não acabou: a mesma música, três semitons acima, mais corrida e com a caixa dobrada. */
const OMEGA: Trilha = { ...SEXTA, bpm: 184, tom: 3, voz: { razao: 1, indice: 2.6 }, caixa: '..x.x..x..x.x.xx' };

const ESCOLHA: Trilha = {
  bpm: 126,
  voz: { razao: 3, indice: 1.4 },
  baixo: linha('A1 . . A1 . . C2 . D2 . . D2 . . E2 .   A1 . . A1 . . C2 . D2 . F#2 . G2 . G#2 .'),
  canto: linha(`
    E5 . . . . . G5 . F#5 . . . . . . .   E5 . . . . . D5 . C5 . . D5 . . . .
    E5 . . . . . G5 . A5 . . . . . F#5 .   G5 . . F#5 . . E5 . D5 . . . - . . .`),
  acorde: linha(`
    C4 . E4 G4 . . C4 . D4 . F#4 A4 . . D4 .   C4 . E4 G4 . . C4 . D4 . F#4 A4 . . D4 .`),
  bumbo: 'x..x..x.x..x..x.',
  caixa: '....x.......x...',
  prato: 'x.x.x.x.x.x.x.x.',
};
const MANHA: Trilha = {
  bpm: 112,
  baixo: linha(`
    A1 . . . . . A1 . A2 . . . E2 . . .   F1 . . . . . F1 . F2 . . . C2 . . .
    C2 . . . . . C2 . C3 . . . G2 . . .   G1 . . . . . G1 . G2 . . . B1 . . .`),
  canto: linha(`
    C5 . . . E5 . . . A5 . . . G5 . E5 .   F5 . . . . . E5 . C5 . . . . . . .
    E5 . . . G5 . . . C6 . . . B5 . G5 .   D5 . . . . . . . B4 . . . D5 . . .`),
  acorde: linha(`
    A3 C4 E4 A4 E4 C4 A3 C4 E4 A4 E4 C4 A3 C4 E4 A4   F3 A3 C4 F4 C4 A3 F3 A3 C4 F4 C4 A3 F3 A3 C4 F4
    C4 E4 G4 C5 G4 E4 C4 E4 G4 C5 G4 E4 C4 E4 G4 C5   G3 B3 D4 G4 D4 B3 G3 B3 D4 G4 D4 B3 G3 B3 D4 G4`),
  bumbo: 'x.......x.......',
  caixa: '....x.......x...',
  prato: 'x.x.x.x.x.x.x.x.',
};

/** A música de cada fase. A nona é a da primeira noite, um tom acima e mais corrida: tudo volta de uma vez. */
const FASES: readonly Trilha[] = [NOITE, ATENDIMENTO, FANTASMA, LIQUIDACAO, TEMPESTADE, FLORESTA, ACESSOS, CARTUCHO, { ...NOITE, bpm: 160, tom: 2 }];
const TRILHAS = { escolha: ESCOLHA, chefe: CHEFE, sexta: SEXTA, omega: OMEGA, manha: MANHA };
/** O nome da música, ou o número da fase (a partir de 0). */
export type Musica = keyof typeof TRILHAS | number;

export type Som = ReturnType<typeof criaSom>;

export function criaSom() {
  let ac: AudioContext | null = null;
  let saida: GainNode;
  let musica: GainNode;
  let efeitos: GainNode;
  let chiado: AudioBuffer;
  let mudo = false;
  let atual: Trilha | null = null;
  let passo = 0;
  let proximo = 0;
  let relogio = 0;

  function liga() {
    if (!ac) {
      ac = new AudioContext({ latencyHint: 'interactive' });
      const aperta = ac.createDynamicsCompressor();
      aperta.threshold.value = -16;
      aperta.ratio.value = 5;
      saida = ac.createGain();
      saida.gain.value = mudo ? 0 : 0.78;
      musica = ac.createGain();
      musica.gain.value = 0.42;
      efeitos = ac.createGain();
      efeitos.gain.value = 1.9;
      musica.connect(saida);
      efeitos.connect(saida);
      saida.connect(aperta).connect(ac.destination);
      chiado = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = chiado.getChannelData(0);
      let s = 1;
      for (let i = 0; i < d.length; i++) {
        s = (s * 16807) % 2147483647;
        d[i] = (s / 2147483647) * 2 - 1;
      }
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
  }

  /** Uma nota em FM: um oscilador balança o outro, e o balanço vai sumindo. */
  function fm(f: number, em: number, dur: number, vol: number, op: { razao?: number; indice?: number; para?: number; ataque?: number; tipo?: OscillatorType; vibra?: boolean; onde?: GainNode } = {}) {
    if (!ac) return;
    const o = ac.createOscillator();
    const m = ac.createOscillator();
    const mg = ac.createGain();
    const g = ac.createGain();
    o.type = op.tipo ?? 'sine';
    o.frequency.setValueAtTime(f, em);
    if (op.para) o.frequency.exponentialRampToValueAtTime(op.para, em + dur);
    m.frequency.setValueAtTime(f * (op.razao ?? 1), em);
    const i = f * (op.indice ?? 1.5);
    mg.gain.setValueAtTime(i, em);
    mg.gain.exponentialRampToValueAtTime(Math.max(1, i * 0.12), em + dur);
    m.connect(mg).connect(o.frequency);
    if (op.vibra) {
      const v = ac.createOscillator();
      const vg = ac.createGain();
      v.frequency.value = 5.6;
      vg.gain.setValueAtTime(0, em);
      vg.gain.linearRampToValueAtTime(f * 0.009, em + 0.25);
      v.connect(vg).connect(o.frequency);
      v.start(em);
      v.stop(em + dur + 0.05);
    }
    g.gain.setValueAtTime(0.0001, em);
    g.gain.exponentialRampToValueAtTime(vol, em + (op.ataque ?? 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, em + dur);
    o.connect(g).connect(op.onde ?? efeitos);
    o.start(em);
    m.start(em);
    o.stop(em + dur + 0.02);
    m.stop(em + dur + 0.02);
  }

  function ruido(em: number, dur: number, vol: number, f: number, para = f, tipo: BiquadFilterType = 'bandpass', onde?: GainNode) {
    if (!ac) return;
    const b = ac.createBufferSource();
    const q = ac.createBiquadFilter();
    const g = ac.createGain();
    b.buffer = chiado;
    b.loop = true;
    q.type = tipo;
    q.Q.value = 0.8;
    q.frequency.setValueAtTime(f, em);
    q.frequency.exponentialRampToValueAtTime(Math.max(40, para), em + dur);
    g.gain.setValueAtTime(vol, em);
    g.gain.exponentialRampToValueAtTime(0.0001, em + dur);
    b.connect(q).connect(g).connect(onde ?? efeitos);
    b.start(em, (f * 0.37) % 0.9);
    b.stop(em + dur + 0.02);
  }

  function toca(tr: Trilha, i: number, em: number, s: number) {
    const sobe = 2 ** ((tr.tom ?? 0) / 12);
    const le = (l: string[]) => nota(l[i % l.length]) * sobe;
    const quanto = (l: string[]) => {
      let k = 1;
      while (k < 8 && l[(i + k) % l.length] === '.') k++;
      return k * s;
    };
    const bate = (p?: string) => p?.[i % p.length];
    const b = le(tr.baixo);
    if (b) fm(b, em, Math.min(quanto(tr.baixo), 0.3), 0.5, { razao: 1, indice: 3.4, onde: musica });
    const a = le(tr.acorde);
    if (a) fm(a, em, s * 1.7, 0.1, { razao: 3, indice: 0.9, tipo: 'triangle', onde: musica });
    const c = le(tr.canto);
    if (c) {
      const d = quanto(tr.canto);
      const voz = tr.voz ?? { razao: 2, indice: 1.3 };
      fm(c, em, d * 0.96 + 0.04, voz.tipo === 'square' ? 0.12 : 0.2, { ...voz, vibra: d > 0.3, ataque: 0.012, onde: musica });
      fm(c * 1.004, em, d * 0.96 + 0.04, 0.08, { razao: 1, indice: 0.6, tipo: 'square', ataque: 0.012, onde: musica });
    }
    if (bate(tr.bumbo) === 'x') fm(150, em, 0.13, 0.75, { para: 42, indice: 0.4, onde: musica });
    if (bate(tr.caixa) === 'x') {
      ruido(em, 0.13, 0.42, 2200, 1100, 'bandpass', musica);
      fm(210, em, 0.07, 0.24, { para: 130, onde: musica });
    }
    if (bate(tr.prato) === 'x') ruido(em, i % 4 === 2 ? 0.07 : 0.03, 0.11, 8200, 8200, 'highpass', musica);
    const mao = bate(tr.tambor);
    if (mao === 'T') fm(118, em, 0.2, 0.5, { para: 84, indice: 0.9, onde: musica });
    else if (mao === 't') fm(262, em, 0.09, 0.3, { para: 205, razao: 1.6, indice: 1.4, onde: musica });
  }

  function agenda() {
    if (!ac || !atual || ac.state !== 'running') return;
    const s = 60 / atual.bpm / 4;
    if (proximo < ac.currentTime) proximo = ac.currentTime + 0.04;
    while (proximo < ac.currentTime + 0.22) {
      toca(atual, passo, proximo, s);
      passo++;
      proximo += s;
    }
  }

  function trilha(nome: Musica | null) {
    const nova = nome === null ? null : typeof nome === 'number' ? FASES[nome] : TRILHAS[nome];
    if (nova === atual) return;
    atual = nova;
    passo = 0;
    if (ac && musica) {
      // corta o que já estava marcado da música anterior
      const velho = musica;
      velho.gain.setTargetAtTime(0, ac.currentTime, 0.03);
      setTimeout(() => velho.disconnect(), 260);
      musica = ac.createGain();
      musica.gain.value = 0.42;
      musica.connect(saida);
      proximo = ac.currentTime + 0.08;
    }
    clearInterval(relogio);
    if (nova) relogio = window.setInterval(agenda, 70);
  }

  const escala = (ns: string[], passoS: number, vol = 0.22, dur = 0.16) => {
    if (!ac) return;
    const em = ac.currentTime;
    ns.forEach((n, i) => fm(nota(n), em + i * passoS, dur, vol, { razao: 2, indice: 1.1, tipo: 'square' }));
  };

  let ultimo: Record<string, number> = {};
  function efeito(e: Evento | 'ficha' | 'comeca' | 'letra' | 'confirma' | 'conta' | 'versus' | 'valendo') {
    if (!ac || mudo) return;
    const em = ac.currentTime;
    // o mesmo barulho não toca em cima dele mesmo
    if (em - (ultimo[e] ?? -1) < (e === 'tiro' ? 0.07 : 0.03)) return;
    ultimo[e] = em;
    switch (e) {
      case 'tiro': return fm(1250, em, 0.06, 0.05, { para: 420, indice: 0.5, tipo: 'square' });
      case 'acerto': return fm(520, em, 0.04, 0.1, { para: 300, razao: 3.1, indice: 2 });
      case 'chefe_acerto': return fm(190, em, 0.05, 0.13, { razao: 2.7, indice: 3 });
      case 'morte':
        ruido(em, 0.16, 0.26, 1800, 300);
        return fm(640, em, 0.13, 0.13, { para: 110, tipo: 'square', indice: 0.8 });
      case 'dano':
        ruido(em, 0.24, 0.5, 700, 90, 'lowpass');
        return fm(130, em, 0.2, 0.4, { para: 45, indice: 2 });
      case 'caiu':
        ruido(em, 0.6, 0.55, 1200, 60, 'lowpass');
        return fm(520, em, 0.85, 0.26, { para: 34, tipo: 'sawtooth', indice: 0.7 });
      case 'voltou': return escala(['E5', 'B5'], 0.07, 0.13);
      case 'item': return escala(['C5', 'E5', 'G5', 'C6'], 0.045, 0.15, 0.12);
      case 'pico': return escala(['A5', 'A5'], 0.12, 0.07, 0.07);
      case 'hora':
        fm(1318, em, 0.9, 0.16, { razao: 3.5, indice: 2.4 });
        return fm(988, em + 0.22, 1.1, 0.16, { razao: 3.5, indice: 2.4 });
      case 'rollback':
        ruido(em, 1.35, 0.5, 120, 5200);
        fm(46, em, 1.4, 0.7, { para: 30, razao: 0.5, indice: 1.4, ataque: 0.5 });
        return fm(880, em + 1.3, 0.5, 0.2, { para: 220, razao: 1.5, indice: 2 });
      case 'chefe':
        for (let i = 0; i < 3; i++) fm(330, em + i * 0.42, 0.36, 0.2, { para: 620, tipo: 'sawtooth', indice: 0.6, ataque: 0.05 });
        return;
      case 'segunda_forma':
        ruido(em, 1.5, 0.4, 90, 3800);
        fm(55, em, 1.6, 0.5, { para: 440, tipo: 'sawtooth', indice: 1.2, ataque: 0.4 });
        for (let i = 0; i < 4; i++) fm(415, em + 1.6 + i * 0.2, 0.16, 0.2, { para: 830, tipo: 'sawtooth', indice: 0.6, ataque: 0.03 });
        return;
      case 'chefe_morte':
        fm(330, em, 1.7, 0.3, { para: 36, tipo: 'sawtooth', indice: 1.4 });
        return ruido(em, 2, 0.6, 2400, 60, 'lowpass');
      case 'mira': return fm(740, em, 0.2, 0.09, { para: 1480, tipo: 'square', indice: 0.3 });
      case 'raio':
        ruido(em, 0.09, 0.34, 6500, 2600, 'highpass');
        ruido(em + 0.03, 0.75, 0.42, 1500, 70, 'lowpass');
        return fm(1900, em, 0.12, 0.12, { para: 90, tipo: 'sawtooth', indice: 2.6 });
      case 'aterrou':
        ruido(em, 0.2, 0.22, 5200, 900);
        return escala(['A5', 'C#6', 'E6'], 0.04, 0.14, 0.14);
      case 'lag':
        // a mesma nota emperrada, cada vez mais grave
        for (let i = 0; i < 5; i++) fm(520 - i * 85, em + i * 0.055, 0.045, 0.16, { tipo: 'square', razao: 0.5, indice: 1.6 });
        return;
      case 'ficha':
        fm(988, em, 0.08, 0.16, { tipo: 'square', indice: 0.2 });
        return fm(1319, em + 0.08, 0.42, 0.16, { tipo: 'square', indice: 0.2 });
      case 'versus':
        fm(74, em, 1.5, 0.4, { razao: 1.41, indice: 4 });
        ruido(em, 0.5, 0.26, 3200, 200, 'lowpass');
        ruido(em + 0.5, 0.35, 0.2, 400, 4200);
        return fm(294, em + 0.85, 0.7, 0.18, { razao: 3.5, indice: 3 });
      case 'valendo':
        fm(880, em, 0.5, 0.2, { razao: 1.5, indice: 1.6 });
        return fm(1319, em, 0.5, 0.12, { razao: 1.5, indice: 1.2 });
      case 'comeca': return escala(['A4', 'C5', 'E5', 'A5', 'E5', 'A5'], 0.08, 0.17);
      case 'letra': return fm(700, em, 0.05, 0.1, { tipo: 'square', indice: 0.3 });
      case 'confirma': return escala(['A5', 'E6'], 0.06, 0.13);
      case 'conta': return fm(300, em, 0.12, 0.2, { razao: 1.4, indice: 2 });
      case 'perdeu': return escala(['E5', 'D#5', 'D5', 'C#5', 'C5', 'B4', 'A#4', 'A4'], 0.11, 0.18, 0.24);
      case 'venceu': return escala(['C5', 'E5', 'G5', 'C6', 'G5', 'C6', 'E6'], 0.1, 0.17, 0.26);
    }
  }

  return {
    liga,
    trilha,
    efeito,
    get mudo() {
      return mudo;
    },
    set mudo(v: boolean) {
      mudo = v;
      if (ac) saida.gain.setTargetAtTime(v ? 0 : 0.78, ac.currentTime, 0.02);
    },
    para() {
      trilha(null);
      ac?.suspend().catch(() => {});
      ultimo = {};
    },
  };
}
