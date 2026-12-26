// O controle do ícone do site, um caractere por ponto.
const COR: Record<string, string> = { r: '#ff3b4e', R: '#c8102a', w: '#ffffff', c: '#cfd3e6', C: '#7f86a8', b: '#4a2fb0', B: '#2c1a78', y: '#ffc400', a: '#2b8cff', k: '#0c0722' };

export const DESENHO = `
......kkkk......
.....krrrrk.....
....krwrrrrk....
....krrrrrRk....
....krrrrRRk....
.....kRRRRk.....
......kccCk.....
......kccCk.....
......kccCk.....
..kkkkkccCkkkk..
.kbbbkkkkkkbbbk.
kbbbbbbbbbbyybbk
kbbbbbbbbaabbbbk
kBBBBBBBBBBBBBBk
kBBBBBBBBBBBBBBk
.kkkkkkkkkkkkkk.`;

/** Junta pontos vizinhos da mesma cor: [x, y, largura, cor]. */
export function faixas(desenho: string) {
  const r: [number, number, number, string][] = [];
  desenho.trim().split('\n').forEach((linha, y) => {
    for (let x = 0; x < linha.length; ) {
      const l = linha[x];
      let w = 1;
      while (linha[x + w] === l) w++;
      if (COR[l]) r.push([x, y, w, COR[l]]);
      x += w;
    }
  });
  return r;
}
