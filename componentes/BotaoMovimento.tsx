'use client';

import { alternarMovimento, useParado } from './movimento';

export function BotaoMovimento({ parar, seguir }: { parar: string; seguir: string }) {
  const parado = useParado();
  return (
    <button type="button" className="pausa" onClick={alternarMovimento}>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        {parado ? <path d="M4 2.5v11l9.5-5.5Z" /> : <path d="M3.5 2.5h3v11h-3Zm6 0h3v11h-3Z" />}
      </svg>
      {parado ? seguir : parar}
    </button>
  );
}
