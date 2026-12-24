'use client';

import { useSyncExternalStore } from 'react';

// Um interruptor só para tudo que se mexe na página (filme e órbitas).
let parado = false;
const ouvintes = new Set<() => void>();

export function alternarMovimento() {
  parado = !parado;
  document.documentElement.toggleAttribute('data-parado', parado);
  ouvintes.forEach((avisa) => avisa());
}

const assina = (avisa: () => void) => {
  ouvintes.add(avisa);
  return () => {
    ouvintes.delete(avisa);
  };
};

export const useParado = () => useSyncExternalStore(assina, () => parado, () => false);

export const semMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
