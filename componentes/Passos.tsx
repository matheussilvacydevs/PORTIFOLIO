'use client';

import { Fragment, useState, type CSSProperties, type ReactNode } from 'react';

type Passo = { id: string; nome: string; frase: string; corpo: ReactNode };

/** As fases; o arquivo da fase escolhida aparece ao lado (ou logo abaixo, no celular). */
export function Passos({ passos, fase }: { passos: Passo[]; fase: string }) {
  const [aberto, setAberto] = useState(passos[0].id);
  return (
    <div className="passos" style={{ '--n': passos.length } as CSSProperties}>
      {passos.map((p, i) => (
        <Fragment key={p.id}>
          <h3 className="passo">
            <button type="button" aria-expanded={aberto === p.id} aria-controls={`arq-${p.id}`} onClick={() => setAberto(p.id)}>
              <i>
                <span className="so-leitor">{fase} </span>
                {i + 1}
              </i>
              <b>{p.nome}</b>
              <span>{p.frase}</span>
            </button>
          </h3>
          <div className="passo-corpo" id={`arq-${p.id}`} data-aberto={aberto === p.id || undefined}>
            {p.corpo}
          </div>
        </Fragment>
      ))}
    </div>
  );
}
