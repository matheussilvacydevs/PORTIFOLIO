import { Hubot_Sans, Mona_Sans } from 'next/font/google';

const titulo = Hubot_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--fonte-titulo', display: 'swap' });
const corpo = Mona_Sans({ subsets: ['latin'], variable: '--fonte-corpo', display: 'swap' });

export const fontes = `${titulo.variable} ${corpo.variable}`;
