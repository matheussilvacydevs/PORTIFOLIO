'use client';

import { useEffect, useRef } from 'react';
import type { Textos } from '@/conteudo/textos';
import { jaMediu, medeTodos, useMedidas } from './medidas';

const lugar = (n: number, lang: string) => (lang === 'en' ? `${n}${['ST', 'ND', 'RD'][n - 1] ?? 'TH'}` : `${n}º`);

/** O placar de recordes, só que de verdade: vence quem responde mais rápido. */
export function Placar({ t, lang }: { t: Textos['placar']; lang: string }) {
  const caixa = useRef<HTMLDivElement>(null);
  const { ms, ocupado, hora } = useMedidas();
  const pronto = hora > 0 && !ocupado;

  useEffect(() => {
    const alvo = caixa.current;
    if (!alvo) return;
    const olho = new IntersectionObserver(
      ([x]) => {
        if (!x.isIntersecting) return;
        olho.disconnect();
        if (!jaMediu()) medeTodos(t.sistemas);
      },
      { rootMargin: '200px' },
    );
    olho.observe(alvo);
    return () => olho.disconnect();
  }, [t.sistemas]);

  const ordem = pronto ? [...t.sistemas].sort((a, b) => (ms[a.id] ?? 1e9) - (ms[b.id] ?? 1e9)) : t.sistemas;
  const ok = t.sistemas.filter((s) => typeof ms[s.id] === 'number').length;
  const resumo = pronto
    ? t.resumo
        .replace('{ok}', String(ok))
        .replace('{total}', String(t.sistemas.length))
        .replace('{hora}', new Date(hora).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' }))
    : '';

  return (
    <div className="placar" ref={caixa}>
      <table data-pronto={pronto || undefined}>
        <caption className="so-leitor">{t.titulo}</caption>
        <thead>
          <tr>
            {t.colunas.map((c, i) => (
              <th key={c} scope="col" className={i === 3 ? 'onde' : undefined}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ordem.map((s, i) => {
            const v = ms[s.id];
            return (
              <tr key={s.id}>
                <td>{lugar(i + 1, lang)}</td>
                <td translate="no">{s.sigla}</td>
                <th scope="row">
                  <a href={s.url} target="_blank" rel="noopener">
                    {s.nome}
                  </a>
                </th>
                <td className="onde">{s.onde}</td>
                <td className={v === undefined ? 'medindo' : undefined}>{v === undefined ? t.medindo : v === null ? t.falhou : `${v.toLocaleString(lang)} ms`}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="placar-pe so-js">
        <button type="button" className="botao vazado" onClick={() => medeTodos(t.sistemas)} aria-disabled={ocupado || undefined}>
          {t.medir}
        </button>
        <span role="status">{resumo}</span>
      </p>
    </div>
  );
}
