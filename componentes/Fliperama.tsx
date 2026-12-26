'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import type { Textos } from '@/conteudo/textos';
import type { Aviso, Maquina, Tecla } from '@/jogo/maquina';
import type { Tubo } from '@/jogo/tubo';
import { CENAS } from './cenas';
import { ajeita } from './encaixe';
import { jaMediu, medeTodos, useMedidas } from './medidas';

const CAPA_CEL = '(max-width: 560px), (max-aspect-ratio: 1/1)';
const MESA_CEL = '(max-aspect-ratio: 9/10)';
const PEDACOS = ['esq', 'dir', 'a', 'b', 's'] as const;
const TECLAS: Record<string, Tecla> = {
  ArrowLeft: 'esq', ArrowRight: 'dir', ArrowUp: 'cima', ArrowDown: 'baixo', ' ': 'a', Enter: 'start',
  a: 'esq', d: 'dir', z: 'a', j: 'a', x: 'b', k: 'b', Shift: 'b',
};
type Papel = 'tela' | 'alavanca' | 'a' | 'b' | 'start';

const reduz = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fotos = (nome: string, ls: readonly number[], tipo: string) => ls.map((l) => `/fliperama/${nome}-${l}.${tipo} ${l}w`).join(', ');

export function Fliperama({ t, children }: { t: Textos; children: ReactNode }) {
  const f = t.fliperama;
  const lista = t.placar.sistemas;
  const foto = useRef<HTMLDivElement>(null);
  const vidro = useRef<HTMLCanvasElement>(null);
  const janela = useRef<HTMLDialogElement>(null);
  const mesa = useRef<HTMLDivElement>(null);
  const monitor = useRef<HTMLCanvasElement>(null);
  const maquina = useRef<Maquina | null>(null);
  const fazTubo = useRef<((cv: HTMLCanvasElement) => Tubo) | null>(null);
  const tubos = useRef<{ capa?: Tubo; mesa?: Tubo }>({});
  const dedos = useRef(new Map<number, Papel>());
  const naVista = useRef(false);
  const [montada, setMontada] = useState(false);
  const [parado, setParado] = useState(false);
  const [mudo, setMudo] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const { ms } = useMedidas();

  const carrega = useCallback(async () => {
    const [{ Maquina }, { tubo }] = await Promise.all([import('@/jogo/maquina'), import('@/jogo/tubo')]);
    fazTubo.current = tubo;
    if (!maquina.current) {
      const m = new Maquina(t.jogo, lista, setAviso, (mao) => mesa.current?.setAttribute('data-mao', mao));
      m.toque = matchMedia('(hover: none) and (pointer: coarse)').matches;
      m.calma = reduz();
      maquina.current = m;
      setMudo(m.mudo);
    }
    return maquina.current;
  }, [lista, t.jogo]);

  // ---------- a máquina ligada na capa ----------
  const medeCapa = useCallback(() => {
    if (!foto.current || !vidro.current) return;
    const [w, h] = ajeita(foto.current, vidro.current, CENAS[matchMedia(CAPA_CEL).matches ? 'heroi_cel' : 'heroi'].tela);
    tubos.current.capa?.mede(w, h);
  }, []);

  const vitrine = useCallback(async () => {
    const quer = () => naVista.current && !janela.current?.open && !document.documentElement.hasAttribute('data-parado') && !reduz();
    if (!quer()) {
      if (!janela.current?.open) maquina.current?.desliga();
      return;
    }
    const m = await carrega();
    if (!quer() || !vidro.current || !fazTubo.current) return;
    tubos.current.capa ??= fazTubo.current(vidro.current);
    medeCapa();
    m.liga(tubos.current.capa, true);
    vidro.current.dataset.ligado = '';
  }, [carrega, medeCapa]);

  useEffect(() => {
    const caixa = foto.current;
    if (!caixa) return;
    const olho = new IntersectionObserver(([x]) => {
      naVista.current = x.isIntersecting;
      vitrine();
    });
    const regua = new ResizeObserver(medeCapa);
    // primeiro a página, depois o jogo
    const comeca = window.setTimeout(() => {
      olho.observe(caixa);
      regua.observe(caixa);
      if (!jaMediu()) medeTodos(lista);
    }, 900);
    return () => {
      clearTimeout(comeca);
      olho.disconnect();
      regua.disconnect();
      maquina.current?.desliga();
    };
  }, [lista, medeCapa, vitrine]);

  useEffect(() => {
    if (maquina.current) maquina.current.tempos = lista.map((s) => ({ sigla: s.sigla, ms: ms[s.id] }));
  }, [lista, ms]);

  const alterna = () => {
    const v = !parado;
    setParado(v);
    document.documentElement.toggleAttribute('data-parado', v);
    vitrine();
  };

  // ---------- a partida, em tela cheia ----------
  const medeMesa = useCallback(() => {
    if (!mesa.current || !monitor.current) return;
    const [w, h] = ajeita(mesa.current, monitor.current, CENAS[matchMedia(MESA_CEL).matches ? 'jogar_cel' : 'jogar'].tela);
    tubos.current.mesa?.mede(w, h);
  }, []);

  const abre = async () => {
    flushSync(() => setMontada(true));
    janela.current?.showModal();
    const m = await carrega();
    if (!janela.current?.open || !monitor.current || !fazTubo.current) return;
    m.tempos = lista.map((s) => ({ sigla: s.sigla, ms: ms[s.id] }));
    tubos.current.mesa ??= fazTubo.current(monitor.current);
    medeMesa();
    m.liga(tubos.current.mesa);
    m.comeca();
    mesa.current?.focus({ preventScroll: true });
  };

  const fecha = () => {
    dedos.current.clear();
    maquina.current?.sai();
    maquina.current?.desliga();
    vitrine();
  };

  useEffect(() => {
    if (!montada || !mesa.current) return;
    const regua = new ResizeObserver(medeMesa);
    regua.observe(mesa.current);
    const some = () => {
      if (document.hidden) maquina.current?.pausa(true);
    };
    const larga = () => maquina.current?.solta();
    document.addEventListener('visibilitychange', some);
    window.addEventListener('blur', larga);
    return () => {
      regua.disconnect();
      document.removeEventListener('visibilitychange', some);
      window.removeEventListener('blur', larga);
    };
  }, [medeMesa, montada]);

  const calar = () => {
    const m = maquina.current;
    if (!m) return;
    m.mudo = !m.mudo;
    setMudo(m.mudo);
  };

  const tecla = (e: KeyboardEvent, desce: boolean) => {
    const m = maquina.current;
    if (!m || e.ctrlKey || e.metaKey || e.altKey) return;
    // Enter e espaço num botão da página continuam valendo para o botão
    if ((e.key === 'Enter' || e.key === ' ') && (e.target as HTMLElement).closest('button, a')) return;
    if (m.estado === 'assina' && (e.key === 'Backspace' || /^[a-z0-9]$/i.test(e.key))) {
      e.preventDefault();
      if (desce && !e.repeat) m.digita(e.key.length === 1 ? e.key.toUpperCase() : e.key);
      return;
    }
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (desce && !e.repeat && k === 'p') m.pausa(m.estado !== 'pausa');
    if (desce && !e.repeat && k === 'm') calar();
    const qual = m.estado === 'assina' && k === 'Enter' ? 'a' : TECLAS[k];
    if (!qual) return;
    e.preventDefault();
    if (e.repeat) return;
    m.som.liga();
    m.aperta(qual, desce);
  };

  const onde = (e: PointerEvent) => {
    const r = (mesa.current as HTMLDivElement).getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, w: r.width, h: r.height };
  };

  const dedo = (e: PointerEvent, fase: 'desce' | 'move' | 'sobe') => {
    const m = maquina.current;
    if (!m || (fase === 'desce' && (e.target as HTMLElement).closest('button, a'))) return;
    const c = CENAS[matchMedia(MESA_CEL).matches ? 'jogar_cel' : 'jogar'];
    const [ce, cd, , be] = c.tela;
    const p = onde(e);
    const longe = (q: readonly [number, number]) => Math.hypot((p.x - q[0]) * p.w, (p.y - q[1]) * p.h);
    const noJogo = () => [((p.x - ce[0]) / (cd[0] - ce[0])) * 224, ((p.y - ce[1]) / (be[1] - ce[1])) * 288] as const;
    const joga = () => m.estado === 'jogando';
    let papel = dedos.current.get(e.pointerId);
    if (fase === 'desce') {
      m.som.liga();
      const naTela = p.x > ce[0] - 0.02 && p.x < cd[0] + 0.02 && p.y > ce[1] - 0.01 && p.y < be[1] + 0.015;
      if (naTela && !joga()) {
        m.toca(...noJogo());
        // o toque que começa a partida já vale como dedo na cadeira
        if (!joga()) return;
      }
      if (p.y < ce[1] - 0.01) return;
      papel = naTela ? 'tela' : longe(c.start) < Math.max(30, p.w * 0.04) ? 'start' : p.x < (c.alavanca[0] + c.a[0]) / 2 ? 'alavanca' : longe(c.a) <= longe(c.b) ? 'a' : 'b';
      dedos.current.set(e.pointerId, papel);
      mesa.current?.setPointerCapture(e.pointerId);
      if (papel === 'a' || papel === 'b' || papel === 'start') m.aperta(papel, true);
    }
    if (!papel) return;
    if (fase === 'sobe') {
      dedos.current.delete(e.pointerId);
      if (papel === 'tela') m.segue(null);
      else if (papel === 'alavanca') m.inclina(null);
      else m.aperta(papel, false);
    } else if (papel === 'tela') m.segue(noJogo()[0]);
    else if (papel === 'alavanca') {
      const x = ((p.x - c.alavanca[0]) * p.w) / Math.max(24, p.w * (c === CENAS.jogar_cel ? 0.055 : 0.02));
      m.inclina(Math.abs(x) < 0.15 ? 0 : Math.max(-1, Math.min(1, x)));
    }
  };

  const falas: Record<string, string> = aviso ? { ...aviso, pontos: aviso.pontos.toLocaleString(t.lang), fase: String(aviso.fase) } : {};
  const fala = aviso ? (f.estados[aviso.estado] ?? '').replace(/{(\w+)}/g, (_, k: string) => falas[k] ?? '') : '';
  const convida = aviso && ['passou', 'vitoria', 'recordes', 'continua'].includes(aviso.estado);

  return (
    <section className="capa" id="inicio">
      <div className="palco">
        <div className="foto" ref={foto}>
          <picture>
            <source media={CAPA_CEL} type="image/avif" srcSet={fotos('heroi-cel', [900, 1500], 'avif')} sizes="max(104.2vw, min(150vw, 58svh))" />
            <source media={CAPA_CEL} type="image/webp" srcSet={fotos('heroi-cel', [900], 'webp')} />
            <source type="image/avif" srcSet={fotos('heroi', [1600, 2400], 'avif')} sizes="max(100vw, 225svh)" />
            <img src="/fliperama/heroi-1600.webp" width={2400} height={1500} alt={f.foto} fetchPriority="high" />
          </picture>
          <canvas ref={vidro} className="vidro" aria-hidden="true" onClick={abre} />
        </div>
      </div>

      <div className="faixa capa-texto">
        {children}
        <p className="acoes">
          <button type="button" className="botao so-js" onClick={abre} aria-label={f.abrir}>
            {t.capa.jogar}
          </button>
          <a className="botao vazado" href="#projetos">
            {t.capa.ver}
          </a>
        </p>
        <p className="vaga">{t.capa.vaga}</p>
      </div>

      <button type="button" className="pausa so-js" onClick={alterna}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          {parado ? <path d="M4 2.5v11l9.5-5.5Z" /> : <path d="M3.5 2.5h3v11h-3Zm6 0h3v11h-3Z" />}
        </svg>
        {parado ? f.seguir : f.parar}
      </button>

      <dialog ref={janela} className="cabine" aria-label={f.janela} onClose={fecha} onKeyDown={(e) => tecla(e, true)} onKeyUp={(e) => tecla(e, false)}>
        {montada && (
          <>
            <div
              className="foto mesa"
              ref={mesa}
              tabIndex={-1}
              role="application"
              aria-label={f.controles}
              onPointerDown={(e) => dedo(e, 'desce')}
              onPointerMove={(e) => dedo(e, 'move')}
              onPointerUp={(e) => dedo(e, 'sobe')}
              onPointerCancel={(e) => dedo(e, 'sobe')}
              onContextMenu={(e) => e.preventDefault()}
            >
              <picture>
                <source media={MESA_CEL} type="image/avif" srcSet={fotos('jogar-cel', [900, 1500], 'avif')} sizes="140vw" />
                <source media={MESA_CEL} type="image/webp" srcSet={fotos('jogar-cel', [900], 'webp')} />
                <source type="image/avif" srcSet="/fliperama/jogar-2400.avif" />
                <img src="/fliperama/jogar-2400.webp" width={2400} height={1500} alt="" draggable={false} />
              </picture>
              {(['jogar', 'jogar_cel'] as const).map((n) =>
                PEDACOS.map((k) => {
                  const q = CENAS[n].pedacos[k];
                  return <img key={n + k} className={`pedaco p-${k} de-${n}`} src={`/fliperama/${n}-${k}.webp`} alt="" draggable={false} loading="lazy" style={{ left: `${q.x * 100}%`, top: `${q.y * 100}%`, width: `${q.w * 100}%`, height: `${q.h * 100}%` }} />;
                }),
              )}
              <canvas ref={monitor} className="vidro" data-ligado="" aria-hidden="true" />
            </div>
            <div className="cabine-topo">
              <button type="button" className="botao vazado" onClick={() => janela.current?.close()}>
                {f.sair}
              </button>
              <button
                type="button"
                className="botao vazado"
                onClick={(e) => {
                  calar();
                  if (e.detail) mesa.current?.focus({ preventScroll: true });
                }}
              >
                {mudo ? f.ligaSom : f.desligaSom}
              </button>
              {convida && (
                <a className="botao" href="#contato" onClick={() => janela.current?.close()}>
                  {f.falar}
                </a>
              )}
            </div>
            <dl className="cabine-teclas">
              {f.teclas.map(([k, v]) => (
                <div key={k}>
                  <dt>
                    <kbd>{k}</kbd>
                  </dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <p className="cabine-toque">{f.toque}</p>
            <p className="so-leitor" role="status">
              {fala}
            </p>
          </>
        )}
      </dialog>
    </section>
  );
}
