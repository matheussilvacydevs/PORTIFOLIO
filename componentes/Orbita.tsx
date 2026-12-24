'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Textos } from '@/conteudo/textos';
import { semMovimento, useParado } from './movimento';
import { avanca, cor, desenha, giroEm, mede, raio, type Corpo } from './orbitas';

type Medida = number | null | undefined; // undefined = medindo, null = não respondeu
type Diario = { id: string; etapa: 'caiu' | 'voltou'; ms?: number | null } | null;

const FORA = 0.97;
const espera = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

export function Orbita({ t, lang }: { t: Textos['orbita']; lang: string }) {
  const lista = t.sistemas;
  const total = lista.length;
  const [medidas, setMedidas] = useState<Record<string, Medida>>({});
  const [fora, setFora] = useState<Record<string, boolean>>({});
  const [diario, setDiario] = useState<Diario>(null);
  const [resumo, setResumo] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const parado = useParado();

  const mapa = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const siglas = useRef<Record<string, HTMLElement | null>>({});
  const corpos = useRef<Corpo[]>([]);
  const foco = useRef<string | null>(null);
  const quadro = useRef<() => void>(() => {});
  const sumiu = useRef<Record<string, () => void>>({});
  const jaMediu = useRef(false);

  if (!corpos.current.length) {
    corpos.current = lista.map((s, i) => ({ id: s.id, ang: -Math.PI / 2 + (i * 2 * Math.PI) / total, r: FORA, v: 0, alvo: FORA, giro: 1, brilho: 0.35, fase: 'girando' as const, cor: cor(undefined), rastro: [] }));
  }

  // ---------- desenho ----------
  useEffect(() => {
    const cv = tela.current;
    const caixa = mapa.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !caixa || !ctx) return;
    const quieto = semMovimento();
    let lado = 0;
    let relogio = 0;
    let antes = 0;
    let pedido = 0;
    let visivel = false;

    const pinta = () => {
      ctx.clearRect(0, 0, lado, lado);
      for (const c of corpos.current) {
        const [x, y] = desenha(ctx, c, lado / 2, relogio, foco.current === c.id);
        const el = siglas.current[c.id];
        if (el) {
          el.style.transform = `translate(${((x + 1) * lado) / 2}px, ${((y + 1) * lado) / 2}px)`;
          el.style.opacity = c.fase === 'girando' ? String(c.brilho) : '0';
        }
      }
    };

    const roda = (agora: number) => {
      // Passos curtos e iguais: o rastro sai liso mesmo num aparelho lento.
      const passou = Math.min(0.12, (agora - antes) / 1000);
      antes = agora;
      const n = Math.ceil(passou / 0.017);
      for (let k = 0; k < n; k++) {
        relogio += passou / n;
        for (const c of corpos.current) if (avanca(c, passou / n, relogio)) sumiu.current[c.id]?.();
      }
      pinta();
      pedido = requestAnimationFrame(roda);
    };

    // Sem movimento: cada um vai direto para o lugar, sem girar.
    const assenta = () => {
      for (const c of corpos.current) {
        if (c.fase === 'caindo') {
          c.fase = 'fora';
          sumiu.current[c.id]?.();
        }
        c.r = c.alvo;
        c.v = 0;
        c.brilho = c.fase === 'fora' ? 0 : 1;
        c.rastro = [];
      }
      pinta();
    };

    const liga = () => {
      cancelAnimationFrame(pedido);
      if (quieto || parado) assenta();
      else if (visivel) {
        antes = performance.now();
        pedido = requestAnimationFrame(roda);
      }
    };
    quadro.current = () => {
      if (quieto || parado) assenta();
    };

    const tamanho = new ResizeObserver(() => {
      lado = caixa.clientWidth;
      const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = cv.height = Math.round(lado * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pinta();
    });
    tamanho.observe(caixa);
    const olho = new IntersectionObserver(([x]) => {
      visivel = x.isIntersecting;
      liga();
    });
    olho.observe(caixa);

    // Rastro inicial, para o mapa não começar vazio.
    if (!quieto) {
      for (const c of corpos.current) {
        if (c.rastro.length) continue;
        for (let k = 60; k > 0; k--) {
          const a = c.ang + giroEm(c.r) * k * 0.15;
          c.rastro.push({ x: c.r * Math.cos(a), y: c.r * Math.sin(a), t: -k * 0.15 });
        }
      }
    }
    liga();
    return () => {
      cancelAnimationFrame(pedido);
      tamanho.disconnect();
      olho.disconnect();
    };
  }, [parado]);

  // ---------- medição ----------
  const anota = useCallback((id: string, ms: number | null) => {
    setMedidas((m) => ({ ...m, [id]: ms }));
    const c = corpos.current.find((x) => x.id === id);
    if (c) {
      c.cor = cor(ms);
      c.alvo = ms === null ? raio(9000) : raio(ms);
    }
    quadro.current();
  }, []);

  const medeTodos = useCallback(async () => {
    setOcupado(true);
    setMedidas({});
    const tempos = await Promise.all(
      lista.map(async (s) => {
        const ms = await mede(s);
        anota(s.id, ms);
        return ms;
      }),
    );
    const ok = tempos.filter((x) => x !== null).length;
    const hora = new Date().toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' });
    setResumo(t.resumo.replace('{ok}', String(ok)).replace('{total}', String(total)).replace('{hora}', hora));
    setOcupado(false);
  }, [anota, lang, lista, t.resumo, total]);

  useEffect(() => {
    const alvo = mapa.current;
    if (!alvo) return;
    const olho = new IntersectionObserver(
      ([x]) => {
        if (!x.isIntersecting || jaMediu.current) return;
        jaMediu.current = true;
        olho.disconnect();
        medeTodos();
      },
      { rootMargin: '160px' },
    );
    olho.observe(alvo);
    return () => olho.disconnect();
  }, [medeTodos]);

  // ---------- a queda (simulação) ----------
  const derruba = async (id: string) => {
    const c = corpos.current.find((x) => x.id === id);
    const s = lista.find((x) => x.id === id);
    if (!c || !s || c.fase !== 'girando') return;
    setFora((f) => ({ ...f, [id]: true }));
    setDiario({ id, etapa: 'caiu' });
    await new Promise<void>((ok) => {
      sumiu.current[id] = ok;
      c.fase = 'caindo';
      c.v = 0;
      quadro.current();
      setTimeout(ok, 6000); // se a aba dormir no meio, a volta acontece do mesmo jeito
    });
    delete sumiu.current[id];
    c.fase = 'fora';
    await espera(2200);
    const ms = await mede(s);
    Object.assign(c, { fase: 'girando', r: FORA, v: 0, giro: 1, brilho: 0, rastro: [] });
    anota(id, ms);
    setFora((f) => ({ ...f, [id]: false }));
    setDiario((d) => (d?.id === id ? { id, etapa: 'voltou', ms } : d));
  };

  const numero = (ms: number) => ms.toLocaleString(lang);
  const caido = diario && lista.find((s) => s.id === diario.id);
  const aponta = (id: string | null) => () => {
    foco.current = id;
  };

  return (
    <div className="orbita">
      <div className="painel-orbita">
        <h2 id="titulo-orbita">{t.titulo}</h2>
        <p className="guia">{t.texto}</p>
        <ul className="sistemas">
          {lista.map((s) => {
            const ms = medidas[s.id];
            const caiu = fora[s.id];
            return (
              <li key={s.id} onPointerEnter={aponta(s.id)} onPointerLeave={aponta(null)}>
                <span className="codigo-sat" style={{ color: caiu ? undefined : cor(ms) }} aria-hidden="true">
                  {s.sigla}
                </span>
                <a href={s.url} target="_blank" rel="noopener">
                  {s.nome}
                </a>
                <span className="onde">{s.onde}</span>
                <span className="ms">{caiu ? t.fora : ms === undefined ? <span className="medindo">{t.medindo}</span> : ms === null ? t.falhou : `${numero(ms)} ms`}</span>
                <button type="button" onClick={() => derruba(s.id)} aria-disabled={caiu || undefined} aria-label={t.derrubarNome.replace('{nome}', s.nome)}>
                  {t.derrubar}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="diario" role="status">
          {!diario || !caido ? (
            <p>{t.convite}</p>
          ) : (
            <>
              <p>
                <strong>{t.caiu.replace('{nome}', caido.nome)}</strong> {caido.volta}
              </p>
              {diario.etapa === 'voltou' && <p className="voltou">{diario.ms == null ? t.naoVoltou : t.voltou.replace('{ms}', numero(diario.ms))}</p>}
            </>
          )}
        </div>
        <p className="medicao">
          <button type="button" className="ligacao" onClick={() => !ocupado && medeTodos()} aria-disabled={ocupado || undefined}>
            {t.medir}
          </button>
          <span role="status">{resumo}</span>
        </p>
      </div>

      <div className="mapa" ref={mapa} role="img" aria-label={t.mapa}>
        <svg className="aneis" viewBox="-1 -1 2 2" aria-hidden="true">
          {t.aneis.map(([ms]) => (
            <circle key={ms} r={raio(ms)} />
          ))}
        </svg>
        {t.aneis.map(([ms, nome]) => (
          <span key={ms} className="anel-nome" style={{ top: `${(50 + raio(ms) * 50).toFixed(2)}%` }} aria-hidden="true">
            {nome}
          </span>
        ))}
        <picture>
          <source type="image/avif" srcSet="/filme/cima-560.avif" />
          <img className="cima" src="/filme/cima-560.webp" width={560} height={560} alt="" loading="lazy" decoding="async" />
        </picture>
        <canvas ref={tela} aria-hidden="true" />
        {lista.map((s) => (
          <span key={s.id} className="sigla" aria-hidden="true" ref={(el) => { siglas.current[s.id] = el; }}>
            {s.sigla}
          </span>
        ))}
      </div>
    </div>
  );
}
