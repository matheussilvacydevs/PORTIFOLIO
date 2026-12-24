'use client';

import { useState } from 'react';
import { FILTROS, PROJETOS } from '@/conteudo/projetos';
import type { Textos } from '@/conteudo/textos';

const PRIMEIROS = 8;
const icone = (nome: string) => nome.toLowerCase().replace('.', '').replace(' ', '-');

export function Icone({ nome }: { nome: string }) {
  return (
    <svg className="icone" viewBox="0 0 24 24" aria-hidden="true">
      <use href={`/icones.svg#${icone(nome)}`} />
    </svg>
  );
}

export function Catalogo({ t, ingles }: { t: Textos['catalogo']; ingles: boolean }) {
  const [filtro, setFiltro] = useState('');
  const [tudo, setTudo] = useState(false);
  const mostra = PROJETOS.map((p, i) => (filtro ? p.tec.includes(filtro) : tudo || i < PRIMEIROS));
  const n = filtro ? mostra.filter(Boolean).length : PROJETOS.length;

  return (
    <>
      <div className="ferramentas" role="group" aria-label={t.filtro}>
        {FILTROS.map((f) => (
          <button key={f} type="button" aria-pressed={filtro === f} onClick={() => setFiltro(filtro === f ? '' : f)}>
            <Icone nome={f} />
            {f}
            <span>{PROJETOS.filter((p) => p.tec.includes(f)).length}</span>
          </button>
        ))}
      </div>
      <p className="conta">
        <span role="status">
          {n === 1 ? t.contaUm : t.conta.replace('{n}', String(n))} {filtro && t.com.replace('{f}', filtro)}
        </span>
        {filtro && (
          <button type="button" className="ligacao" onClick={() => setFiltro('')}>
            {t.limpar}
          </button>
        )}
      </p>
      <ul className="catalogo">
        {PROJETOS.map((p, i) => {
          const nome = (ingles && p.en_nome) || p.nome;
          const links = [
            [t.site, p.site],
            [t.apk, p.apk],
            [t.codigo, p.codigo],
          ].filter((x): x is [string, string] => Boolean(x[1]));
          return (
            <li key={p.nome} hidden={!mostra[i]}>
              <span className="ano">{p.ano}</span>
              <h3>{nome}</h3>
              <div className="detalhe">
                <p>{ingles ? p.en : p.pt}</p>
                {p.tec.length > 0 && <p className="tec">{p.tec.join(', ')}</p>}
              </div>
              <p className="links">
                {links.map(([rotulo, url]) => (
                  <a key={rotulo} href={url} target="_blank" rel="noopener">
                    {rotulo}
                    <span className="so-leitor"> {t.de.replace('{nome}', nome)}</span>
                  </a>
                ))}
                {p.fechado && <span>{t.fechado}</span>}
              </p>
            </li>
          );
        })}
      </ul>
      {!filtro && !tudo && (
        <button type="button" className="botao vazado mais" onClick={() => setTudo(true)}>
          {t.mais.replace('{n}', String(PROJETOS.length))}
        </button>
      )}
    </>
  );
}
