import type { ReactNode } from 'react';
import { Documento, metadados, viewport } from '@/componentes/Documento';
import { TEXTOS } from '@/conteudo/textos';
import '../estilo.css';

export { viewport };
export const metadata = metadados(TEXTOS.en);

export default function Layout({ children }: { children: ReactNode }) {
  return <Documento t={TEXTOS.en}>{children}</Documento>;
}
