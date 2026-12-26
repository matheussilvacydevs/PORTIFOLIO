// Tira de jogo/fonte.ts os pontos de cada letra e escreve um JSON para o gera.py virar fonte de verdade.
import { acesos } from '../../jogo/fonte.ts';
const letras = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,:!?-+%/()\'><*=_©ºÁÀÂÃÉÊÍÓÔÕÚÜÇ'].filter((c) => c !== 'Ü');
const tudo = {};
for (const c of letras) {
  tudo[c] = acesos(c);
  const m = c.toLowerCase();
  if (m !== c) tudo[m] = tudo[c];
}
tudo['·'] = [[3, 3], [4, 3], [3, 4], [4, 4]];
tudo['×'] = acesos('*');
tudo['’'] = acesos("'");
tudo[' '] = [];
process.stdout.write(JSON.stringify(tudo));
