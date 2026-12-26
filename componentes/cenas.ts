// Onde cada coisa cai nas fotos da máquina, em fração da foto. Números escritos pelo Blender (ferramentas/cena/foto.py).
import type { Cantos } from './encaixe';

type Pedaco = { x: number; y: number; w: number; h: number };
type Ponto = readonly [number, number];
export type Cena = { tela: Cantos };
export type Mesa = Cena & { alavanca: Ponto; a: Ponto; b: Ponto; start: Ponto; pedacos: Record<'esq' | 'dir' | 'a' | 'b' | 's', Pedaco> };

export const CENAS: { heroi: Cena; heroi_cel: Cena; jogar: Mesa; jogar_cel: Mesa } = {
  heroi: { tela: [[0.71728, 0.31598], [0.86981, 0.31635], [0.86867, 0.61826], [0.70940, 0.60851]] },
  heroi_cel: { tela: [[0.38233, 0.38524], [0.62383, 0.38546], [0.62011, 0.62247], [0.36635, 0.61954]] },
  jogar: { tela: [[0.40978, 0.31422], [0.59022, 0.31422], [0.58678, 0.67641], [0.41322, 0.67641]], alavanca: [0.43766, 0.77364], a: [0.52839, 0.81050], b: [0.57520, 0.78033], start: [0.49761, 0.73394],
    pedacos: { esq: { x: 0.38500, y: 0.70000, w: 0.09792, h: 0.13867 }, dir: { x: 0.38500, y: 0.70000, w: 0.09792, h: 0.13867 }, a: { x: 0.50417, y: 0.77667, w: 0.05000, h: 0.07133 }, b: { x: 0.55042, y: 0.74800, w: 0.05125, h: 0.06800 }, s: { x: 0.48458, y: 0.71600, w: 0.02583, h: 0.03800 } } },
  jogar_cel: { tela: [[0.19326, 0.13313], [0.80674, 0.13313], [0.79507, 0.59492], [0.20493, 0.59492]], alavanca: [0.28804, 0.71889], a: [0.59652, 0.76589], b: [0.75566, 0.72743], start: [0.49187, 0.66827],
    pedacos: { esq: { x: 0.10933, y: 0.62560, w: 0.33267, h: 0.17600 }, dir: { x: 0.10933, y: 0.62560, w: 0.33267, h: 0.17600 }, a: { x: 0.51467, y: 0.72280, w: 0.16867, h: 0.09120 }, b: { x: 0.67133, y: 0.68680, w: 0.17400, h: 0.08600 }, s: { x: 0.44800, y: 0.64560, w: 0.08733, h: 0.04840 } } },
};
