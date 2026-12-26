import { PROJETOS } from '@/conteudo/projetos';
import { LINKS, type Textos } from '@/conteudo/textos';
import { Catalogo, Icone } from './Catalogo';
import { Codigo } from './Codigo';
import { Copiar } from './Copiar';
import { Fliperama } from './Fliperama';
import { Maquinas } from './Maquinas';
import { Marca } from './Marca';
import { Panfleto } from './Panfleto';
import { Placar } from './Placar';

const ESTUDANDO = ['Kubernetes', 'Terraform', 'Ansible', 'Prometheus', 'Grafana'];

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
        <Fliperama t={t}>
          <h1>{t.capa.titulo}</h1>
          <p className="abre">{t.capa.texto}</p>
        </Fliperama>

        <section className="secao faixa" id="no-ar" aria-labelledby="titulo-no-ar">
          <div className="cabeca">
            <h2 id="titulo-no-ar">{t.placar.titulo}</h2>
            <p className="guia">{t.placar.texto}</p>
          </div>
          <Placar t={t.placar} lang={t.lang} />
        </section>

        <section className="secao escolha" id="projetos" aria-labelledby="titulo-projetos">
          <div className="cabeca faixa">
            <h2 id="titulo-projetos">{t.projetos.titulo}</h2>
            <p className="guia">{t.projetos.texto}</p>
          </div>
          <Maquinas
            rotulo={t.projetos.titulo}
            itens={t.projetos.casos.map((c) => ({ id: c.id, nome: c.nome, painel: <Panfleto c={c} fechado={t.projetos.fechado} continua={t.projetos.continua} /> }))}
          />
        </section>

        <section className="secao faixa" id="fases" aria-labelledby="titulo-fases">
          <div className="cabeca">
            <h2 id="titulo-fases">{t.codigo.titulo}</h2>
            <p className="guia">{t.codigo.texto}</p>
          </div>
          <Codigo t={t.codigo} />
        </section>

        <section className="cartucho" id="ferramentas" aria-labelledby="titulo-ferramentas">
          <div className="faixa">
            <div className="cabeca">
              <h2 id="titulo-ferramentas">{t.catalogo.titulo.replace('{n}', String(PROJETOS.length))}</h2>
              <p className="guia">{t.catalogo.texto}</p>
            </div>
            <Catalogo t={t.catalogo} ingles={t.lang === 'en'} />
          </div>
        </section>

        <section className="secao faixa sobre" id="sobre" aria-labelledby="titulo-sobre">
          <img className="boneco" src="/fliperama/noite.png" width={150} height={122} alt="" loading="lazy" />
          <div className="sobre-texto">
            <h2 id="titulo-sobre">{t.sobre.titulo}</h2>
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
          <p className="lema">
            <span>{t.rodape.lema.join(' ')}</span>
            <b>Cyber Devs, {t.rodape.lugar}</b>
          </p>
          <p>
            {t.rodape.cena}{' '}
            <a href={LINKS.cena} target="_blank" rel="noopener">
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
