'use client';

import { Fragment, useState, type ReactNode } from 'react';

type Passo = { id: string; nome: string; frase: string; corpo: ReactNode };

/** Lista de passos; o arquivo do passo escolhido aparece ao lado (ou logo abaixo, no celular). */
export function Passos({ passos }: { passos: Passo[] }) {
  const [aberto, setAberto] = useState(passos[0].id);
  return (
    <div className="passos" style={{ '--n': passos.length } as React.CSSProperties}>
      {passos.map((p) => (
        <Fragment key={p.id}>
          <h3 className="passo">
            <button type="button" aria-expanded={aberto === p.id} aria-controls={`arq-${p.id}`} onClick={() => setAberto(p.id)}>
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
