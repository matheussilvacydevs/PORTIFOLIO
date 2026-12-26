import type { ReactNode } from 'react';
import { TRECHOS, type Trecho } from '@/conteudo/trechos';
import type { Textos } from '@/conteudo/textos';
import { Passos } from './Passos';

const marca = (classe: string, texto: string, k: number) => (
  <span key={k} className={classe}>
    {texto}
  </span>
);

/** Colore uma linha: comentário, chave, texto entre aspas e variável. */
function pinta(linha: string, ling: string): ReactNode {
  if (/^\s*#/.test(linha) || linha === '…') return marca('nota', linha, 0);
  const partes: ReactNode[] = [];
  let resto = linha;
  let k = 0;
  if (ling === 'docker') {
    const m = resto.match(/^[A-Z]+(?=\s)/);
    if (m) {
      partes.push(marca('chave', m[0], k++));
      resto = resto.slice(m[0].length);
    }
  } else if (ling === 'yaml') {
    const m = resto.match(/^(\s*(?:- )?)([\w.$-]+)(:)(?=\s|$)/);
    if (m) {
      partes.push(m[1], marca('chave', m[2], k++), ':');
      resto = resto.slice(m[0].length);
    }
  }
  for (const p of resto.split(/("[^"]*"(?=\s*:)|"[^"]*"|'[^']*'|\$\{[^}]*\}|\$\w+)/)) {
    if (!p) continue;
    if (ling === 'json' && p[0] === '"' && resto.includes(`${p}:`)) partes.push(marca('chave', p, k++));
    else if (p[0] === '"' || p[0] === "'") partes.push(marca('texto', p, k++));
    else if (p[0] === '$') partes.push(marca('var', p, k++));
    else partes.push(p);
  }
  return partes;
}

function Arquivo({ x, abrir, nome }: { x: Trecho; abrir: string; nome: string }) {
  const numeros = x.faixas.flatMap(([a, b], i) => [...(i ? [null] : []), ...Array.from({ length: b - a + 1 }, (_, k) => a + k)]);
  const fim = x.faixas[x.faixas.length - 1][1];
  return (
    <div className="arquivo">
      <p className="arquivo-topo">
        <span className="caminho" translate="no">
          <span>{x.repo.split('/')[1]}/</span>
          <wbr />
          <span>{x.arquivo}</span>
        </span>
        <a href={`https://github.com/${x.repo}/blob/main/${x.arquivo}#L${x.faixas[0][0]}-L${fim}`} target="_blank" rel="noopener">
          {abrir}
          <span className="so-leitor">: {nome}</span>
        </a>
      </p>
      <pre tabIndex={0} aria-label={`${nome}: ${x.arquivo}`}>
        <code translate="no">
          {x.texto.split('\n').map((l, i) => (
            <span className="linha" key={i} data-n={numeros[i] ?? ''}>
              {pinta(l, x.ling)}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

export function Codigo({ t }: { t: Textos['codigo'] }) {
  return (
    <Passos
      fase={t.fase}
      passos={TRECHOS.map((x) => {
        const [nome, frase] = t.passos[x.id];
        return { id: x.id, nome, frase, corpo: <Arquivo x={x} abrir={t.abrir} nome={nome} /> };
      })}
    />
  );
}
