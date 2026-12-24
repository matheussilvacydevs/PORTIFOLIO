import type { MetadataRoute } from 'next';
import { SITE } from '@/conteudo/textos';

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${SITE}/sitemap.xml` };
}
