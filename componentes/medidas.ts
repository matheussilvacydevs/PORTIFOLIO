'use client';

import { useSyncExternalStore } from 'react';

// Uma medição só para a página toda: o placar e a tela do fliperama mostram os mesmos números.
export type Medida = number | null | undefined; // undefined = esperando, null = não respondeu
type Alvo = { id: string; url: string; img?: string };
type Quadro = { ms: Record<string, Medida>; ocupado: boolean; hora: number };

const LIMITE = 9000;
const VAZIO: Quadro = { ms: {}, ocupado: false, hora: 0 };
let quadro = VAZIO;
const ouvintes = new Set<() => void>();

function muda(novo: Partial<Quadro>) {
  quadro = { ...quadro, ...novo };
  ouvintes.forEach((avisa) => avisa());
}

/** Pede um arquivo ao site e conta o tempo no relógio de quem visita. */
function mede(alvo: Alvo): Promise<number | null> {
  return new Promise((ok) => {
    const url = `${alvo.img ?? alvo.url}?m=${Date.now().toString(36)}`;
    const inicio = performance.now();
    const relogio = setTimeout(() => ok(null), LIMITE);
    const fim = (deu: boolean) => {
      clearTimeout(relogio);
      ok(deu ? Math.max(1, Math.round(performance.now() - inicio)) : null);
    };
    if (alvo.img) {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.onload = () => fim(true);
      img.onerror = () => fim(false);
      img.src = url;
    } else {
      fetch(url, { mode: 'no-cors', cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }).then(
        () => fim(true),
        () => fim(false),
      );
    }
  });
}

export async function medeTodos(lista: readonly Alvo[]) {
  if (quadro.ocupado) return;
  muda({ ocupado: true, ms: {} });
  await Promise.all(
    lista.map(async (s) => {
      const ms = await mede(s);
      muda({ ms: { ...quadro.ms, [s.id]: ms } });
    }),
  );
  muda({ ocupado: false, hora: Date.now() });
}

export const jaMediu = () => quadro !== VAZIO;

const assina = (avisa: () => void) => {
  ouvintes.add(avisa);
  return () => {
    ouvintes.delete(avisa);
  };
};

export const useMedidas = () => useSyncExternalStore(assina, () => quadro, () => VAZIO);
