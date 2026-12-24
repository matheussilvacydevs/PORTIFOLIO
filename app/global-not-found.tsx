import type { Metadata } from 'next';
import { fontes } from '@/componentes/fontes';
import { TEXTOS } from '@/conteudo/textos';
import './estilo.css';

export const metadata: Metadata = { title: `404. ${TEXTOS.pt.perdido.titulo}`, robots: { index: false } };

export default function Perdido() {
  const { pt, en } = TEXTOS;
  return (
    <html lang="pt-BR" className={fontes}>
      <body>
        <main className="perdido">
          <picture>
            <source type="image/avif" srcSet="/filme/buraco-1280.avif" />
            <img src="/filme/buraco-1280.webp" width={1280} height={960} alt="" />
          </picture>
          <h1>{pt.perdido.titulo}</h1>
          <p>{pt.perdido.texto}</p>
          <p className="acoes">
            <a className="botao" href="/">
              {pt.perdido.volta}
            </a>
            <a className="botao vazado" href="/en" lang="en" hrefLang="en">
              {en.perdido.volta}
            </a>
          </p>
        </main>
      </body>
    </html>
  );
}
