// Piloto automático: joga sozinho na vitrine e serve para medir a dificuldade de cada fase.
import { caminho } from './chefes.ts';
import { CHAO, JOGADOR_Y, LARG, LIMITE, MIRA, indice, sumido, type Chefe, type Entrada, type Jogo } from './motor.ts';

/** Para onde atirar no chefe, ou null se agora não adianta. */
function pontoFraco(c: Chefe) {
  if (c.morrendo || c.some > 0.6 || c.y < 0) return null;
  if (c.tipo === 'fila') {
    const p = c.partes.reduce((a, b) => (b.y > a.y ? b : a), c.partes[0]);
    return p ? caminho(p.a + 0.55)[0] : null;
  }
  return Math.max(12, Math.min(LARG - 12, c.x + c.vx * 0.5));
}

export function piloto(j: Jogo, opc: { erro?: number; bomba?: boolean } = {}): Entrada {
  const erro = opc.erro ?? 3;
  let alvo: { x: number; peso: number } | null = null;
  const pensa = (x: number, y: number, v: number, extra = 0) => {
    const falta = (CHAO - y) / Math.max(12, v);
    const longe = Math.abs(x - j.x) / 132;
    const peso = 100 / (1 + falta) - longe * 9 + extra;
    if (!alvo || peso > alvo.peso) alvo = { x, peso };
  };
  for (const i of j.inimigos) {
    if (i.giro) continue;
    const sobe = (JOGADOR_Y - i.y) / 250;
    const x = i.tipo === 'nuvem' || i.tipo === 'bola' || i.tipo === 'recado' ? i.x + i.vx * sobe : i.amp ? i.x0 + Math.sin((i.t + sobe) * 1.7 + i.fase) * i.amp : i.x;
    pensa(Math.max(9, Math.min(LARG - 9, x)), i.y, i.tipo === 'nuvem' ? 40 : i.v, (j.racks[indice(i.x)].fora > 0 ? -12 : 0) - (sumido(i) ? 20 : 0));
  }
  for (const g of j.gosmas) pensa(g.x + g.vx * 0.3, g.y, g.v, g.tipo === 'lag' && g.y > JOGADOR_Y - 60 ? -40 : 4);
  for (const i of j.itens) if (i.y > 90) pensa(i.x, i.y, 60, 14);
  for (const r of j.raios) if (r.t < MIRA && Math.abs(r.x - j.x) / 132 < MIRA - r.t + 0.15) pensa(r.x, CHAO - 10, 60, 45);
  const c = j.chefe && pontoFraco(j.chefe);
  if (c !== null) pensa(c, 40, 12, 6);
  const a = alvo as { x: number; peso: number } | null;
  const d = a ? a.x - j.x + Math.sin(j.t * 2.3) * erro : 0;
  const caidos = j.racks.filter((r) => r.fora > 0).length;
  return {
    dir: Math.abs(d) < 3 ? 0 : Math.max(-1, Math.min(1, d / 12)),
    tiro: true,
    rollback: (opc.bomba ?? true) && !j.segurando && (caidos >= LIMITE - 1 || j.inimigos.length > 26),
  };
}
