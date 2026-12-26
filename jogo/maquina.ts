// A máquina ligada: vitrine, partida, continue, assinatura e placar. Junta as regras, as telas e o som.
import { folha } from './arte.ts';
import { ALT, DT, LARG, avanca, continuar, novoJogo, piloto, relogio, type Entrada, type Jogo } from './motor.ts';
import { criaSom } from './som.ts';
import * as tela from './tela.ts';
import type { Palavras, Recorde, Tempo } from './tela.ts';
import type { Tubo } from './tubo.ts';

export type Estado = 'vitrine' | 'jogando' | 'pausa' | 'fim' | 'continua' | 'vitoria' | 'assina' | 'recordes';
export type Tecla = 'esq' | 'dir' | 'a' | 'b' | 'start' | 'cima' | 'baixo';
export type Sistema = { sigla: string; nome: string; volta: string };
export type Aviso = { estado: Estado; pontos: number; hora: string; ultimo: string };

const COFRE = 'plantao';
const CENAS = [['titulo', 6.5], ['tempos', 7.5], ['demo', 15], ['recordes', 5.5]] as const;
const ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const PADRAO: Recorde[] = [
  { nome: 'BUS', pontos: 40000, hora: '06:00' },
  { nome: 'ZAP', pontos: 30000, hora: '05:40' },
  { nome: 'SLV', pontos: 20000, hora: '04:30' },
  { nome: 'RFI', pontos: 10000, hora: '03:10' },
  { nome: 'CDV', pontos: 5000, hora: '02:00' },
];

type Cofre = { placar?: Recorde[]; nome?: string; mudo?: boolean };
function abreCofre(): Cofre {
  try {
    const c = JSON.parse(localStorage.getItem(COFRE) ?? '{}') as Cofre;
    const certo = Array.isArray(c.placar) && c.placar.length === 5 && c.placar.every((r) => typeof r.nome === 'string' && Number.isFinite(r.pontos) && typeof r.hora === 'string');
    return { ...c, placar: certo ? c.placar : undefined };
  } catch {
    return {};
  }
}

export class Maquina {
  estado: Estado = 'vitrine';
  toque = false;
  /** sem tremor de tela, para quem pede menos movimento */
  calma = false;
  tempos: Tempo[];
  readonly som = criaSom();
  private t = 0;
  private relogio = 0;
  private cena = 0;
  private jogo: Jogo | null = null;
  private demo: Jogo | null = null;
  private resta = 0;
  private placar: Recorde[];
  private meu = -1;
  private letras: string[];
  private onde = 0;
  private repete = 0;
  private teclas: Record<Tecla, boolean> = { esq: false, dir: false, a: false, b: false, start: false, cima: false, baixo: false };
  private eixo: number | null = null;
  private alvo: number | null = null;
  private vidro: Tubo | null = null;
  private pedido = 0;
  private antes = 0;
  private sobra = 0;
  private pulo = false;
  private visto = 0;
  private mao = '';
  private lento = false;
  private readonly fonte: HTMLCanvasElement;
  private readonly c: CanvasRenderingContext2D;
  private readonly siglas: string[];

  constructor(private readonly palavras: Palavras, private readonly sistemas: readonly Sistema[], private readonly avisa: (a: Aviso) => void, private readonly mexeu: (mao: string) => void = () => {}) {
    [this.fonte, this.c] = folha(LARG, ALT);
    this.siglas = sistemas.map((s) => s.sigla);
    this.tempos = sistemas.map((s) => ({ sigla: s.sigla, ms: undefined }));
    const c = abreCofre();
    this.placar = c.placar ?? PADRAO;
    this.letras = [...(/^[A-Z0-9]{3}$/.test(c.nome ?? '') ? (c.nome as string) : 'AAA')];
    this.som.mudo = c.mudo ?? false;
  }

  // ---------- ligar e desligar ----------

  /** Passa a mostrar neste vidro. `lento` poupa bateria na vitrine. */
  liga(vidro: Tubo, lento = false) {
    this.desliga();
    this.vidro = vidro;
    this.lento = lento;
    this.antes = performance.now();
    this.sobra = 0;
    this.pedido = requestAnimationFrame(this.roda);
  }

  desliga() {
    cancelAnimationFrame(this.pedido);
    this.pedido = 0;
  }

  /** Um quadro só, parado: para quem prefere sem movimento. */
  foto(vidro: Tubo) {
    this.desliga();
    this.vidro = vidro;
    this.t = 2.2;
    this.cena = 0;
    this.estado = 'vitrine';
    this.pinta();
  }

  private roda = (agora: number) => {
    this.pedido = requestAnimationFrame(this.roda);
    if (this.lento && (this.pulo = !this.pulo)) return;
    this.sobra += Math.min(0.1, (agora - this.antes) / 1000);
    this.antes = agora;
    if (!this.lento) this.controle();
    let mudou = false;
    while (this.sobra >= DT) {
      this.sobra -= DT;
      this.passo();
      mudou = true;
    }
    if (mudou) this.pinta();
    this.mostraMao();
  };

  /** Conta quais controles estão mexidos, para a foto da máquina acompanhar a mão de quem joga. */
  private mostraMao() {
    const k = this.teclas;
    const x = this.estado === 'jogando' ? this.visto : (this.eixo ?? (k.dir ? 1 : 0) - (k.esq ? 1 : 0));
    const m = `${x < -0.2 ? 'e' : x > 0.2 ? 'd' : ''}${k.a || (this.alvo !== null && this.estado === 'jogando') ? 'a' : ''}${k.b ? 'b' : ''}${k.start ? 's' : ''}`;
    if (m === this.mao) return;
    this.mao = m;
    this.mexeu(m);
  }

  // ---------- comandos ----------

  aperta(k: Tecla, v: boolean) {
    const antes = this.teclas[k];
    this.teclas[k] = v;
    if (v && !antes) this.apertou(k);
  }

  /** Alavanca: de -1 a 1, ou null quando solta. */
  inclina(x: number | null) {
    const antes = this.eixo ?? 0;
    this.eixo = x;
    if (this.estado !== 'assina' || x === null) return;
    if (Math.abs(x) > 0.45 && Math.abs(antes) <= 0.45) this.troca(x > 0 ? 1 : -1);
  }

  /** Dedo na tela: a cadeira corre até ele e atira sozinha. */
  segue(x: number | null) {
    this.alvo = x;
  }

  /** Toque na tela fora da partida, em pontos do jogo. */
  toca(x: number, y: number) {
    if (this.estado !== 'assina') {
      this.aperta('start', true);
      this.aperta('start', false);
      return;
    }
    const i = Math.max(0, Math.min(2, Math.round((x - LARG / 2) / 52) + 1));
    if (y > 200) this.apertou('a');
    else if (i !== this.onde) this.onde = i;
    else this.troca(y < 151 ? 1 : -1);
  }

  solta() {
    for (const k of Object.keys(this.teclas) as Tecla[]) this.teclas[k] = false;
    this.eixo = null;
    this.alvo = null;
  }

  digita(l: string) {
    if (this.estado !== 'assina') return;
    if (l === 'Backspace') {
      this.onde = Math.max(0, this.onde - 1);
      return;
    }
    if (!ALFABETO.includes(l)) return;
    this.letras[this.onde] = l;
    this.som.efeito('letra');
    if (this.onde < 2) this.onde++;
  }

  comeca() {
    this.som.liga();
    this.som.efeito('ficha');
    this.som.efeito('comeca');
    this.jogo = novoJogo();
    this.meu = -1;
    this.vai('jogando');
    this.som.trilha('noite');
  }

  pausa(v = this.estado === 'jogando') {
    if (v && this.estado === 'jogando') {
      this.vai('pausa');
      this.som.trilha(null);
    } else if (!v && this.estado === 'pausa') {
      this.vai('jogando');
      this.som.trilha(this.jogo?.chefe ? 'sexta' : 'noite');
    }
  }

  /** Volta para a vitrine, calada. */
  sai() {
    this.solta();
    this.som.para();
    this.jogo = null;
    this.cena = 0;
    this.vai('vitrine');
  }

  set mudo(v: boolean) {
    this.som.mudo = v;
    this.guarda();
  }

  get mudo() {
    return this.som.mudo;
  }

  private guarda() {
    try {
      localStorage.setItem(COFRE, JSON.stringify({ placar: this.placar, nome: this.letras.join(''), mudo: this.som.mudo }));
    } catch {
      // sem espaço ou navegação privada: o placar vale só até fechar a página
    }
  }

  private apertou(k: Tecla) {
    const vai = k === 'start' || k === 'a';
    switch (this.estado) {
      case 'vitrine':
      case 'recordes':
        if (k === 'start' || (k === 'a' && this.t > 0.6)) this.comeca();
        break;
      case 'jogando':
        if (k === 'start') this.pausa(true);
        break;
      case 'pausa':
        if (vai) this.pausa(false);
        break;
      case 'fim':
        if (vai && this.t > 0.8) this.pergunta();
        break;
      case 'continua':
        if (k === 'start' && this.jogo) {
          this.som.efeito('ficha');
          continuar(this.jogo);
          this.vai('jogando');
          this.som.trilha('noite');
        } else if (vai) this.resta = Math.max(0.01, Math.ceil(this.resta) - 1);
        break;
      case 'vitoria':
        if (vai && this.t > 3) this.acabou();
        break;
      case 'assina':
        if (k === 'esq' || k === 'baixo') this.troca(-1);
        else if (k === 'dir' || k === 'cima') this.troca(1);
        else if (k === 'b') this.onde = Math.max(0, this.onde - 1);
        else if (this.onde < 2) {
          this.onde++;
          this.som.efeito('confirma');
        } else this.anota();
    }
  }

  private troca(n: number) {
    const i = ALFABETO.indexOf(this.letras[this.onde]);
    this.letras[this.onde] = ALFABETO[(i + n + ALFABETO.length) % ALFABETO.length];
    this.repete = 0.32;
    this.som.efeito('letra');
  }

  private controle() {
    const g = navigator.getGamepads?.().find((x) => x?.connected);
    if (!g) return;
    const x = g.axes[0] ?? 0;
    const cruz = (g.buttons[15]?.pressed ? 1 : 0) - (g.buttons[14]?.pressed ? 1 : 0);
    const agora = cruz || (Math.abs(x) > 0.25 ? x : 0);
    if (agora || this.comControle) this.inclina(agora || null);
    this.comControle = agora !== 0;
    for (const [k, i] of [['a', 0], ['b', 1], ['start', 9]] as const) {
      const v = Boolean(g.buttons[i]?.pressed);
      if (v !== Boolean(this.botoes[k])) this.aperta(k, v);
      this.botoes[k] = v;
    }
  }
  private comControle = false;
  private botoes: Partial<Record<Tecla, boolean>> = {};

  // ---------- o tempo passa ----------

  private vai(e: Estado) {
    this.estado = e;
    this.t = 0;
    const j = this.jogo;
    this.avisa({ estado: e, pontos: j?.pontos ?? 0, hora: j ? relogio(j) : '', ultimo: this.sistemas[j?.ultimoCaido ?? 0].nome });
  }

  private pergunta() {
    this.resta = 9.99;
    this.vai('continua');
  }

  private acabou() {
    this.som.trilha(null);
    const j = this.jogo;
    if (j && j.pontos > this.placar[4].pontos) {
      this.onde = 0;
      this.vai('assina');
    } else this.vai('recordes');
  }

  private anota() {
    const j = this.jogo;
    if (!j) return;
    this.som.efeito('confirma');
    const novo: Recorde = { nome: this.letras.join(''), pontos: Math.round(j.pontos), hora: j.estado === 'venceu' ? '06:00' : relogio(j) };
    this.placar = [...this.placar, novo].sort((a, b) => b.pontos - a.pontos).slice(0, 5);
    this.meu = this.placar.indexOf(novo);
    this.guarda();
    this.vai('recordes');
  }

  private passo() {
    this.t += DT;
    this.relogio += DT;
    const j = this.jogo;
    switch (this.estado) {
      case 'vitrine':
        if (this.t > CENAS[this.cena][1]) {
          this.cena = (this.cena + 1) % CENAS.length;
          this.t = 0;
          this.demo = null;
        }
        if (CENAS[this.cena][0] === 'demo') {
          if (!this.demo) {
            this.demo = novoJogo();
            this.demo.minutos = 60 * (1 + Math.floor(this.relogio / 20) % 4);
          }
          avanca(this.demo, piloto(this.demo, { erro: 8 }));
          if (this.demo.estado !== 'jogando') this.demo = null;
        }
        break;
      case 'jogando':
        if (j) this.joga(j);
        break;
      case 'fim':
        if (j) avanca(j, { dir: 0, tiro: false, rollback: false });
        if (this.t > 2.8) this.pergunta();
        break;
      case 'continua': {
        const antes = Math.ceil(this.resta);
        this.resta -= DT / 1.15;
        if (Math.ceil(this.resta) < antes) this.som.efeito('conta');
        if (this.resta <= 0) this.acabou();
        break;
      }
      case 'vitoria':
        if (this.t > 30) this.acabou();
        break;
      case 'assina': {
        // segurar a alavanca corre o alfabeto
        const d = (this.teclas.dir || this.teclas.cima ? 1 : 0) - (this.teclas.esq || this.teclas.baixo ? 1 : 0) || (Math.abs(this.eixo ?? 0) > 0.45 ? Math.sign(this.eixo ?? 0) : 0);
        this.repete -= DT;
        if (d && this.repete < 0) {
          this.troca(d);
          this.repete = 0.09;
        }
        break;
      }
      case 'recordes':
        if (this.t > 9) {
          this.cena = 0;
          this.vai('vitrine');
        }
    }
  }

  private joga(j: Jogo) {
    const k = this.teclas;
    const dir = this.eixo ?? (this.alvo !== null ? Math.max(-1, Math.min(1, (this.alvo - j.x) / 7)) : (k.dir ? 1 : 0) - (k.esq ? 1 : 0));
    this.visto = dir;
    const e: Entrada = { dir, tiro: k.a || this.alvo !== null, rollback: k.b };
    avanca(j, e);
    if (this.calma) j.treme = 0;
    for (const ev of j.eventos) {
      this.som.efeito(ev);
      if (ev === 'caiu') navigator.vibrate?.(70);
      if (ev === 'chefe') this.som.trilha('sexta');
      else if (ev === 'chefe_morte') this.som.trilha(null);
    }
    if (j.estado === 'perdeu') {
      this.som.trilha(null);
      this.vai('fim');
    } else if (j.estado === 'venceu' && j.fim > 1.4) {
      this.som.trilha('manha');
      this.vai('vitoria');
    }
  }

  private pinta() {
    const { c, t, jogo: j, palavras: p, toque } = this;
    const alto = this.placar[0].pontos;
    switch (this.estado) {
      case 'vitrine': {
        const nome = CENAS[this.cena][0];
        if (nome === 'tempos') tela.tempos(c, t, p, this.tempos);
        else if (nome === 'demo' && this.demo) tela.partida(c, this.demo, this.relogio, p, this.siglas, alto, true, toque);
        else if (nome === 'recordes') tela.recordes(c, t, p, this.placar, -1, toque);
        else tela.titulo(c, t, p, this.siglas, toque, alto);
        break;
      }
      case 'jogando':
      case 'pausa':
        if (j) tela.partida(c, j, this.relogio, p, this.siglas, alto, false, toque, j.fichas === 0);
        if (this.estado === 'pausa') tela.pausa(c, t, p);
        break;
      case 'fim':
        if (j) {
          if (t < 1) tela.partida(c, j, this.relogio, p, this.siglas, alto);
          else tela.fimDoPlantao(c, j, t, p);
        }
        break;
      case 'continua': {
        const s = this.sistemas[j?.ultimoCaido ?? 0];
        tela.continua(c, t, this.resta, p, s.nome, s.volta, toque);
        break;
      }
      case 'vitoria':
        if (j) tela.vitoria(c, j, t, p, toque);
        break;
      case 'assina':
        if (j) tela.assina(c, t, p, this.letras.join(''), this.onde, j.pontos, j.minutos);
        break;
      case 'recordes':
        tela.recordes(c, t, p, this.placar, this.meu, toque);
    }
    this.vidro?.mostra(this.fonte, this.relogio);
  }
}
