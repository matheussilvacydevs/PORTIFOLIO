// Som de fliperama feito na hora: osciladores em FM, como os chips da época. Nenhum arquivo de áudio.
import type { Evento } from './motor.ts';

const nota = (n: string) => {
  const m = /^([A-G])(#?)(\d)$/.exec(n);
  if (!m) return 0;
  const semi = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] as number;
  return 440 * 2 ** ((semi + (m[2] ? 1 : 0)) / 12 + Number(m[3]) - 4);
};
const linha = (s: string) => s.trim().split(/\s+/);

type Trilha = { bpm: number; repete: boolean; baixo: string[]; canto: string[]; acorde: string[]; bumbo: string; caixa: string; prato: string };

// Cada compasso tem 16 passos. "." segura ou descansa, "-" corta a nota.
const oitavas = (a: string, b: string) => `${a} . ${a} ${b} . ${a} ${a} ${b} ${a} . ${a} ${b} . ${a} ${b} ${a}`;
const NOITE: Trilha = {
  bpm: 140,
  repete: true,
  baixo: linha([oitavas('A1', 'A2'), oitavas('F1', 'F2'), oitavas('G1', 'G2'), oitavas('E1', 'E2'), oitavas('A1', 'A2'), oitavas('F1', 'F2'), oitavas('G1', 'G2'), oitavas('E1', 'E2')].join(' ')),
  canto: linha(`
    A4 . . C5 . . E5 . . . D5 . C5 . B4 .   C5 . . A4 . . F4 . . . . . A4 . C5 .
    D5 . . B4 . . G4 . . . B4 . D5 . G5 .   E5 . . . . . D5 . B4 . . . - . B4 .
    A4 . . C5 . . E5 . . . G5 . E5 . C5 .   F5 . . E5 . . C5 . . . A4 . C5 . F5 .
    G5 . . F5 . . D5 . . . B4 . D5 . G5 .   E5 . . . G#5 . . . B5 . . . G#5 . E5 .`),
  acorde: linha(`
    A3 E4 C4 E4 A3 E4 C4 E4 A3 E4 C4 E4 A3 E4 C4 E4   F3 C4 A3 C4 F3 C4 A3 C4 F3 C4 A3 C4 F3 C4 A3 C4
    G3 D4 B3 D4 G3 D4 B3 D4 G3 D4 B3 D4 G3 D4 B3 D4   E3 B3 G3 B3 E3 B3 G3 B3 E3 B3 G3 B3 E3 B3 G3 B3
    A3 E4 C4 E4 A3 E4 C4 E4 A3 E4 C4 E4 A3 E4 C4 E4   F3 C4 A3 C4 F3 C4 A3 C4 F3 C4 A3 C4 F3 C4 A3 C4
    G3 D4 B3 D4 G3 D4 B3 D4 G3 D4 B3 D4 G3 D4 B3 D4   E3 B3 G#3 B3 E3 B3 G#3 B3 E3 B3 G#3 B3 E3 B3 G#3 B3`),
  bumbo: 'x..x..x.x..x..x.',
  caixa: '....x.......x..x',
  prato: 'x.xxx.xxx.xxx.xx',
};
const SEXTA: Trilha = {
  bpm: 164,
  repete: true,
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
const MANHA: Trilha = {
  bpm: 112,
  repete: true,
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
const TRILHAS = { noite: NOITE, sexta: SEXTA, manha: MANHA };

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
    const n = tr.baixo.length;
    const quanto = (l: string[]) => {
      let k = 1;
      while (k < 8 && l[(i + k) % n] === '.') k++;
      return k * s;
    };
    const b = nota(tr.baixo[i % n]);
    if (b) fm(b, em, Math.min(quanto(tr.baixo), 0.3), 0.5, { razao: 1, indice: 3.4, onde: musica });
    const a = nota(tr.acorde[i % n]);
    if (a) fm(a, em, s * 1.7, 0.1, { razao: 3, indice: 0.9, tipo: 'triangle', onde: musica });
    const c = nota(tr.canto[i % n]);
    if (c) {
      const d = quanto(tr.canto);
      fm(c, em, d * 0.96 + 0.04, 0.2, { razao: 2, indice: 1.3, vibra: d > 0.3, ataque: 0.012, onde: musica });
      fm(c * 1.004, em, d * 0.96 + 0.04, 0.08, { razao: 1, indice: 0.6, tipo: 'square', ataque: 0.012, onde: musica });
    }
    const k = i % 16;
    if (tr.bumbo[k] === 'x') fm(150, em, 0.13, 0.75, { para: 42, indice: 0.4, onde: musica });
    if (tr.caixa[k] === 'x') {
      ruido(em, 0.13, 0.42, 2200, 1100, 'bandpass', musica);
      fm(210, em, 0.07, 0.24, { para: 130, onde: musica });
    }
    if (tr.prato[k] === 'x') ruido(em, k % 4 === 2 ? 0.07 : 0.03, 0.11, 8200, 8200, 'highpass', musica);
  }

  function agenda() {
    if (!ac || !atual || ac.state !== 'running') return;
    const s = 60 / atual.bpm / 4;
    if (proximo < ac.currentTime) proximo = ac.currentTime + 0.04;
    while (proximo < ac.currentTime + 0.22) {
      toca(atual, passo, proximo, s);
      passo = (passo + 1) % atual.baixo.length;
      proximo += s;
    }
  }

  function trilha(nome: keyof typeof TRILHAS | null) {
    const nova = nome ? TRILHAS[nome] : null;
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
  function efeito(e: Evento | 'ficha' | 'comeca' | 'letra' | 'confirma' | 'conta') {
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
      case 'chefe_morte': return ruido(em, 2, 0.6, 2400, 60, 'lowpass');
      case 'ficha':
        fm(988, em, 0.08, 0.16, { tipo: 'square', indice: 0.2 });
        return fm(1319, em + 0.08, 0.42, 0.16, { tipo: 'square', indice: 0.2 });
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
