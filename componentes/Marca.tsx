import { DESENHO, faixas } from './marca';

/** O controle do ícone do site, desenhado ponto a ponto. */
export function Marca() {
  return (
    <svg className="simbolo" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      {faixas(DESENHO).map(([x, y, w, cor]) => (
        <rect key={`${x}.${y}`} x={x} y={y} width={w} height={1} fill={cor} />
      ))}
    </svg>
  );
}
