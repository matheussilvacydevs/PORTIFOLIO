// Joga cada fase muitas vezes, sem tela, com quatro tipos de jogador, até vencer. A vida e a pressa dos chefes saíram desta conta.
// uso: node ferramentas/dificuldade.ts [partidas por fase]
import { FASES } from '../jogo/fases.ts';
import { avanca, continuar, novoJogo, type Entrada } from '../jogo/motor.ts';
import { piloto } from '../jogo/piloto.ts';

/** De quantos em quantos quadros reage, quantos pontos erra na mira, quanto do tempo passa atirando e se lembra do rollback. */
const GENTE = {
  'primeira vez': { reage: 30, erro: 26, atira: 0.75, bomba: false },
  'pega o jeito': { reage: 17, erro: 14, atira: 0.8, bomba: true },
  'joga bem': { reage: 8, erro: 7, atira: 1, bomba: true },
  mestre: { reage: 3, erro: 3, atira: 1, bomba: true },
};
type Jogador = (typeof GENTE)[keyof typeof GENTE];
const DESISTE = 15;

function joga(fase: number, semente: number, { reage, atira, ...jeito }: Jogador) {
  const j = novoJogo(semente, fase);
  let mao: Entrada = { dir: 0, tiro: false, rollback: false };
  for (let q = 0; j.estado !== 'venceu' && j.fichas < DESISTE; q++) {
    if (j.estado === 'perdeu') continuar(j);
    if (q % reage === 0) mao = piloto(j, jeito);
    avanca(j, { ...mao, tiro: (j.t * 0.5) % 1 < atira });
  }
  return { fichas: j.fichas, segundos: j.t };
}

const partidas = Number(process.argv[2]) || 40;
const tabela: Record<string, Record<string, string>> = {};
for (let fase = 0; fase < FASES.length; fase++) {
  const linha: Record<string, string> = {};
  for (const [nome, gente] of Object.entries(GENTE)) {
    const v = Array.from({ length: partidas }, (_, i) => joga(fase, i * 7919 + fase * 131 + 1, gente));
    const deUmaVez = v.filter((p) => p.fichas === 0).length / partidas;
    const fichas = v.reduce((a, p) => a + p.fichas, 0) / partidas;
    const segundos = v.reduce((a, p) => a + p.segundos, 0) / partidas;
    linha[nome] = `${Math.round(100 * deUmaVez)}% de primeira, ${fichas.toFixed(1)} fichas, ${Math.round(segundos)} s`;
  }
  tabela[`fase ${fase + 1}`] = linha;
}
console.table(tabela);
