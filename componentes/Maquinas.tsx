'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

type Item = { id: string; nome: string; painel: ReactNode };

/** A fila de máquinas: cada uma abre o panfleto do seu projeto. Sem JavaScript, aparecem todos. */
export function Maquinas({ itens, rotulo }: { itens: readonly Item[]; rotulo: string }) {
  const [aberto, setAberto] = useState(itens[0].id);
  const fila = useRef<HTMLDivElement>(null);
  const paineis = useRef<Record<string, HTMLElement | null>>({});

  // o que está fechado continua achável pela busca do navegador
  useEffect(() => {
    for (const { id } of itens) {
      const p = paineis.current[id];
      if (id !== aberto) p?.setAttribute('hidden', 'until-found');
    }
  }, [aberto, itens]);

  useEffect(() => {
    const vai = () => {
      const id = location.hash.slice(1);
      if (itens.some((i) => i.id === id)) setAberto(id);
    };
    vai();
    addEventListener('hashchange', vai);
    const soltos = itens.map(({ id }) => {
      const p = paineis.current[id];
      const acha = () => setAberto(id);
      p?.addEventListener('beforematch', acha);
      return () => p?.removeEventListener('beforematch', acha);
    });
    return () => {
      removeEventListener('hashchange', vai);
      soltos.forEach((s) => s());
    };
  }, [itens]);

  const anda = (e: KeyboardEvent, i: number) => {
    const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: itens.length - 1 }[e.key];
    if (n === undefined) return;
    e.preventDefault();
    const { id } = itens[(n + itens.length) % itens.length];
    setAberto(id);
    fila.current?.querySelector<HTMLElement>(`#aba-${id}`)?.focus();
  };

  return (
    <>
      <div className="salao so-js">
        <div className="fila" role="tablist" aria-label={rotulo} ref={fila}>
          {itens.map(({ id, nome }, i) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`aba-${id}`}
              aria-selected={aberto === id}
              aria-controls={id}
              tabIndex={aberto === id ? 0 : -1}
              onClick={(e) => {
                setAberto(id);
                e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
              }}
              onKeyDown={(e) => anda(e, i)}
            >
              <picture>
                <source type="image/avif" srcSet={`/fliperama/maq-${id}.avif`} />
                <img src={`/fliperama/maq-${id}.webp`} width={440} height={818} alt="" loading="lazy" decoding="async" />
              </picture>
              <span>{nome}</span>
            </button>
          ))}
        </div>
      </div>
      {itens.map(({ id, painel }) => (
        <div
          key={id}
          id={id}
          className={`panfleto de-${id}`}
          role="tabpanel"
          aria-labelledby={`aba-${id}`}
          hidden={aberto !== id}
          ref={(el) => {
            paineis.current[id] = el;
          }}
        >
          {painel}
        </div>
      ))}
    </>
  );
}
