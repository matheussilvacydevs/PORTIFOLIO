import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { LINKS, SITE, type Textos } from '@/conteudo/textos';
import { fontes } from './fontes';

export const viewport: Viewport = { themeColor: '#06040f', colorScheme: 'dark' };

export function metadados(t: Textos): Metadata {
  return {
    metadataBase: new URL(SITE),
    title: t.titulo,
    description: t.descricao,
    authors: [{ name: 'Matheus Silva', url: LINKS.github }],
    alternates: { canonical: t.caminho, languages: { 'pt-BR': '/', en: '/en', 'x-default': '/' } },
    openGraph: {
      type: 'website',
      url: t.caminho,
      siteName: 'Matheus Silva',
      title: t.titulo,
      description: t.descricao,
      locale: t.lang === 'en' ? 'en_US' : 'pt_BR',
      images: [{ url: t.cartao, width: 1200, height: 630, alt: `${t.capa.antes} ${t.capa.cai}` }],
    },
    twitter: { card: 'summary_large_image' },
  };
}

export function Documento({ t, children }: { t: Textos; children: ReactNode }) {
  const pessoa = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Matheus Silva',
    jobTitle: 'DevOps',
    url: SITE,
    address: { '@type': 'PostalAddress', addressLocality: 'Manaus', addressRegion: 'AM', addressCountry: 'BR' },
    sameAs: [LINKS.github, LINKS.linkedin],
  };
  return (
    <html lang={t.lang} className={fontes}>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pessoa) }} />
      </body>
    </html>
  );
}

