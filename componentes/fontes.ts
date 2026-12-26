import { Anybody, Archivo } from 'next/font/google';

const titulo = Anybody({ subsets: ['latin'], style: 'italic', axes: ['wdth'], variable: '--fonte-titulo', display: 'swap' });
const corpo = Archivo({ subsets: ['latin'], variable: '--fonte-corpo', display: 'swap' });

export const fontes = `${titulo.variable} ${corpo.variable}`;
