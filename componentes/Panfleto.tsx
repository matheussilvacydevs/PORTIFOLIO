import type { Caso, Foto as TFoto } from '@/conteudo/textos';

/** passo do trilho em que o workflow pode parar */
const SAIDA = 1;

function Foto({ f, sizes }: { f: TFoto; sizes: string }) {
  return (
    <img
      src={`/fotos/${f.nome}-${f.larguras[f.larguras.length - 1]}.webp`}
      srcSet={f.larguras.map((l) => `/fotos/${f.nome}-${l}.webp ${l}w`).join(', ')}
      sizes={sizes}
      width={f.w}
      height={f.h}
      alt={f.alt}
      loading="lazy"
      decoding="async"
      className={f.h > f.w ? 'em-pe' : f.h === f.w ? 'quadrada' : 'deitada'}
    />
  );
}

/** O folheto que os fabricantes mandavam junto com cada máquina. */
export function Panfleto({ c, fechado, continua }: { c: Caso; fechado: string; continua: string }) {
  return (
    <article className="folheto">
      <div className="folheto-arte" data-fotos={c.fotos.length}>
        {c.fotos.map((f) => (
          <Foto key={f.nome} f={f} sizes={f.h > f.w ? '(max-width: 900px) 34vw, 210px' : f.h === f.w ? '(max-width: 900px) 64vw, 380px' : '(max-width: 900px) 84vw, 620px'} />
        ))}
        {c.trilho && (
          <ol className="trilho" aria-label={c.trilho.alt}>
            {c.trilho.passos.map(([nome, ordem], i) => (
              <li key={nome}>
                <b>{nome}</b>
                <code translate="no">{ordem}</code>
                {i === SAIDA && <span className="saida">{c.trilho?.saida}</span>}
              </li>
            ))}
          </ol>
        )}
      </div>
      <div className="folheto-texto">
        <h3>{c.nome}</h3>
        <p className="resumo">{c.resumo}</p>
        <p>{c.texto}</p>
        <dl className="ficha">
          {c.ficha.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="ligacoes">
          {c.ligacoes.map((l) => (
            <a key={l.url} className="botao" href={l.url} target="_blank" rel="noopener">
              {l.texto}
              <span className="so-leitor">: {c.nome}</span>
            </a>
          ))}
          {c.fechado && <span>{fechado}</span>}
        </p>
      </div>
      <div className="continue">
        <p className="continue-placa" aria-hidden="true">
          {continua}
        </p>
        <div>
          <h4>{c.queda[0]}</h4>
          <p>{c.queda[1]}</p>
        </div>
      </div>
      {c.credito && <p className="credito">{c.credito}</p>}
    </article>
  );
}
