'use client';

import { useState } from 'react';

export function Copiar({ texto, copiar, copiado }: { texto: string; copiar: string; copiado: string }) {
  const [feito, setFeito] = useState(false);
  return (
    <button
      type="button"
      className="botao vazado copiar"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(texto);
          setFeito(true);
          setTimeout(() => setFeito(false), 2500);
        } catch {
          location.href = `mailto:${texto}`;
        }
      }}
    >
      <span role="status">{feito ? copiado : copiar}</span>
    </button>
  );
}
