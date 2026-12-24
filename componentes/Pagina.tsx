import type { CSSProperties } from 'react';
import { LINKS, type Caso as TCaso, type Foto as TFoto, type Ligacao, type Textos } from '@/conteudo/textos';
import { BotaoMovimento } from './BotaoMovimento';
import { Catalogo, Icone } from './Catalogo';
import { Codigo } from './Codigo';
import { Copiar } from './Copiar';
import { Filme } from './Filme';
import { Marca } from './Marca';
import { Orbita } from './Orbita';

/** passo do trilho em que o workflow pode parar */
const SAIDA = 1;
const ESTUDANDO = ['Kubernetes', 'Terraform', 'Ansible', 'Prometheus', 'Grafana'];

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
      className={f.h > f.w ? 'em-pe' : undefined}
    />
  );
}

function Ligacoes({ itens, nome }: { itens: readonly Ligacao[]; nome: string }) {
  return itens.map((l) => (
    <a key={l.url} href={l.url} target="_blank" rel="noopener">
      {l.texto}
      <span className="so-leitor">: {nome}</span>
    </a>
  ));
}

function Caso({ c, fechado }: { c: TCaso; fechado: string }) {
  const forma = c.fotos.length === 1 ? 'uma' : c.fotos.length ? 'duas' : 'trilha';
  return (
    <article className="caso" id={c.id} aria-labelledby={`nome-${c.id}`}>
      <div className="caso-nome">
        <h3 id={`nome-${c.id}`}>{c.nome}</h3>
        <p className="resumo">{c.resumo}</p>
        <p className="ligacoes">
          <Ligacoes itens={c.ligacoes} nome={c.nome} />
          {c.fechado && <span>{fechado}</span>}
        </p>
      </div>
      <div className={`caso-corpo ${forma}`}>
        {c.fotos.length > 0 && (
          <div className="fotos" style={{ '--colunas': c.fotos.map((f) => `${(f.w / f.h).toFixed(4)}fr`).join(' ') } as CSSProperties}>
            {c.fotos.map((f) => (
              <Foto key={f.nome} f={f} sizes={f.h > f.w ? '(max-width: 900px) 60vw, 240px' : f.h === f.w ? '(max-width: 900px) 70vw, 300px' : '(max-width: 900px) 92vw, 620px'} />
            ))}
          </div>
        )}
        {c.trilho && (
          <div className="trilho">
            <ol aria-label={c.trilho.alt}>
              {c.trilho.passos.map(([nome, ordem], i) => (
                <li key={nome}>
                  <b>{nome}</b>
                  <code translate="no">{ordem}</code>
                  {i === SAIDA && <span className="saida">{c.trilho?.saida}</span>}
                </li>
              ))}
            </ol>
          </div>
        )}
        <div className="detalhes">
          <p>{c.texto}</p>
          <dl className="ficha">
            {c.ficha.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="queda">
          <h4>{c.queda[0]}</h4>
          <p>{c.queda[1]}</p>
        </div>
        {c.credito && <p className="credito">{c.credito}</p>}
      </div>
    </article>
  );
}

export function Pagina({ t }: { t: Textos }) {
  return (
    <>
      <a className="pular" href="#conteudo">
        {t.pular}
      </a>
      <header className="topo">
        <div className="faixa">
          <a className="marca" href="#inicio">
            <Marca />
            <span>Matheus Silva</span>
          </a>
          <nav aria-label={t.secoes}>
            {t.menu.map(([href, nome]) => (
              <a key={href} href={href}>
                {nome}
              </a>
            ))}
          </nav>
          <a className="idioma" href={t.outro.href} hrefLang={t.outro.lang} lang={t.outro.lang}>
            {t.outro.curto}
            <span className="so-leitor">, {t.outro.nome}</span>
          </a>
        </div>
      </header>

      <main id="conteudo">
        <section className="capa" id="inicio">
          <div className="faixa">
            <Filme />
            <div className="capa-texto">
              <h1>
                {t.capa.antes} <span className="cai">{t.capa.cai}</span>
              </h1>
              <p className="abre">{t.capa.texto}</p>
              <p className="acoes">
                <a className="botao" href="#projetos">
                  {t.capa.ver}
                </a>
                <a className="botao vazado" href="#contato">
                  {t.capa.falar}
                </a>
              </p>
              <p className="vaga">{t.capa.vaga}</p>
            </div>
            <BotaoMovimento parar={t.capa.parar} seguir={t.capa.seguir} />
          </div>
        </section>

        <section className="secao faixa" id="orbita" aria-labelledby="titulo-orbita">
          <Orbita t={t.orbita} lang={t.lang} />
        </section>

        <section className="secao faixa" id="projetos" aria-labelledby="titulo-projetos">
          <div className="cabeca">
            <h2 id="titulo-projetos">{t.projetos.titulo}</h2>
            <p className="guia">{t.projetos.texto}</p>
          </div>
          {t.projetos.casos.map((c) => (
            <Caso key={c.id} c={c} fechado={t.projetos.fechado} />
          ))}
        </section>

        <section className="secao faixa" id="codigo" aria-labelledby="titulo-codigo">
          <div className="cabeca">
            <h2 id="titulo-codigo">{t.codigo.titulo}</h2>
            <p className="guia">{t.codigo.texto}</p>
          </div>
          <Codigo t={t.codigo} />
        </section>

        <section className="secao faixa" id="ferramentas" aria-labelledby="titulo-ferramentas">
          <div className="cabeca">
            <h2 id="titulo-ferramentas">{t.catalogo.titulo}</h2>
            <p className="guia">{t.catalogo.texto}</p>
          </div>
          <Catalogo t={t.catalogo} ingles={t.lang === 'en'} />
        </section>

        <section className="secao faixa sobre" id="sobre" aria-labelledby="titulo-sobre">
          <h2 id="titulo-sobre">{t.sobre.titulo}</h2>
          <div className="sobre-texto">
            {t.sobre.textos.map((x) => (
              <p key={x}>{x}</p>
            ))}
            <h3>{t.catalogo.estudando}</h3>
            <ul className="estudando">
              {ESTUDANDO.map((x) => (
                <li key={x}>
                  <Icone nome={x} />
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="contato" id="contato" aria-labelledby="titulo-contato">
          <picture>
            <source type="image/avif" srcSet="/filme/horizonte-1200.avif 1200w, /filme/horizonte-2400.avif 2400w" sizes="(max-width: 900px) 190vw, 100vw" />
            <img src="/filme/horizonte-1200.webp" srcSet="/filme/horizonte-1200.webp 1200w, /filme/horizonte-2400.webp 2400w" sizes="(max-width: 900px) 190vw, 100vw" width={2400} height={900} alt="" loading="lazy" decoding="async" />
          </picture>
          <div className="faixa">
            <h2 id="titulo-contato">{t.contato.titulo}</h2>
            <p className="guia">{t.contato.texto}</p>
            <p className="email">
              <a href={`mailto:${LINKS.email}`} translate="no">
                {LINKS.email}
              </a>
            </p>
            <p className="acoes">
              <Copiar texto={LINKS.email} copiar={t.contato.copiar} copiado={t.contato.copiado} />
              <a className="botao vazado" href={LINKS.linkedin} target="_blank" rel="noopener">
                LinkedIn
              </a>
              <a className="botao vazado" href={LINKS.github} target="_blank" rel="noopener">
                GitHub
              </a>
            </p>
          </div>
        </section>
      </main>

      <footer className="rodape">
        <div className="faixa">
          <p>
            <b>Cyber Devs</b>
            <span>{t.rodape.lugar}</span>
          </p>
          <p>
            {t.rodape.filme}{' '}
            <a href={LINKS.buraco} target="_blank" rel="noopener">
              {t.rodape.programa}
            </a>
          </p>
          <p className="rodape-links">
            <a href={LINKS.fonte} target="_blank" rel="noopener">
              {t.rodape.fonte}
            </a>
            <a href="#inicio">{t.rodape.topo}</a>
            <span>{t.rodape.letras}</span>
          </p>
        </div>
      </footer>
    </>
  );
}
