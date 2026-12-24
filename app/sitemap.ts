import type { MetadataRoute } from 'next';
import { SITE } from '@/conteudo/textos';

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = { 'pt-BR': SITE, en: `${SITE}/en` };
  return [
    { url: SITE, alternates: { languages } },
    { url: `${SITE}/en`, alternates: { languages } },
  ];
}
