// As imagens que vestem as máquinas: os desenhos em SVG, a tela do jogo e as telas dos sites. Vão para saida/arte.
// uso: node desenhos.cjs (precisa do Playwright instalado e de internet, para as letras e os sites)
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { stripTypeScriptTypes } = require('node:module');
const { chromium, devices } = require('playwright');

const RAIZ = path.join(__dirname, '../..');
const SAIDA = path.join(__dirname, 'saida/arte');

// desenho: largura, altura e, quando ele traz vários, o nome de cada pedaço de cima para baixo
const DESENHOS = {
  letreiro: [1680, 600],
  lateral: [900, 1900],
  painel: [1680, 855],
  moldura: [1680, 1680],
  carpete: [2048, 2048],
  letreiros: [1120, 2400, ['onibus', 'zapdesk', 'silver', 'rf', 'celestia', 'society'].map((p) => `letreiro-${p}`)],
  telas: [672, 1728, ['tela-celestia', 'tela-society']],
};
const SITES = {
  onibus: 'https://onibus-manaus.vercel.app',
  zapdesk: 'https://zapdesk-sigma.vercel.app',
  silver: 'https://silver-wolf-site.vercel.app',
  rf: 'https://www.rfimported.com.br',
};

/** Entrega os arquivos .ts do site como JavaScript, para a página de rascunho rodar o jogo. */
const servidor = http.createServer((pedido, resposta) => {
  const caminho = decodeURIComponent(pedido.url.split('?')[0]);
  if (caminho === '/') return resposta.end('<!doctype html><meta charset="utf-8">');
  try {
    const codigo = fs.readFileSync(path.join(RAIZ, path.normalize(caminho)), 'utf8');
    resposta.setHeader('content-type', 'text/javascript');
    resposta.end(stripTypeScriptTypes(codigo, { mode: 'transform' }));
  } catch (e) {
    resposta.statusCode = 404;
    resposta.end(String(e));
  }
});

async function desenhos(navegador) {
  for (const [nome, [width, height, pedacos]] of Object.entries(DESENHOS)) {
    const pagina = await navegador.newPage({ viewport: { width, height } });
    await pagina.goto('file://' + path.join(__dirname, 'desenhos', nome + '.html'), { waitUntil: 'load' });
    await pagina.evaluate(() => document.fonts.ready);
    const alto = height / (pedacos?.length ?? 1);
    for (const [i, pedaco] of (pedacos ?? [nome]).entries())
      await pagina.screenshot({ path: path.join(SAIDA, pedaco + '.png'), clip: { x: 0, y: i * alto, width, height: alto } });
    await pagina.close();
    console.log(nome);
  }
}

/** A tela de título do jogo, quatro vezes maior e sem borrar. */
async function telaDoJogo(navegador) {
  const pagina = await navegador.newPage();
  await pagina.goto(`http://127.0.0.1:${servidor.address().port}/`);
  const dados = await pagina.evaluate(async () => {
    const [{ Maquina }, { TEXTOS }] = await Promise.all([import('/jogo/maquina.ts'), import('/conteudo/textos.ts')]);
    const maquina = new Maquina(TEXTOS.pt.jogo, TEXTOS.pt.placar.sistemas, () => {});
    let tela;
    maquina.foto({ mostra: (fonte) => (tela = fonte), mede() {}, solta() {} });
    const grande = document.createElement('canvas');
    grande.width = tela.width * 4;
    grande.height = tela.height * 4;
    const c = grande.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.drawImage(tela, 0, 0, grande.width, grande.height);
    return grande.toDataURL();
  });
  fs.writeFileSync(path.join(SAIDA, 'tela-plantao.png'), Buffer.from(dados.split(',')[1], 'base64'));
  await pagina.close();
  console.log('tela-plantao');
}

/** O topo de cada site no celular, na proporção da tela da máquina (672 x 864). */
async function telasDosSites(navegador) {
  for (const [projeto, endereco] of Object.entries(SITES)) {
    const contexto = await navegador.newContext({ ...devices['Pixel 7'], locale: 'pt-BR', reducedMotion: 'reduce' });
    const pagina = await contexto.newPage();
    await pagina.goto(endereco, { waitUntil: 'load', timeout: 30000 });
    await pagina.waitForTimeout(2000);
    const { width } = pagina.viewportSize();
    await pagina.screenshot({ path: path.join(SAIDA, `tela-${projeto}.png`), clip: { x: 0, y: 0, width, height: (width * 864) / 672 } });
    await contexto.close();
    console.log(`tela-${projeto}`);
  }
}

servidor.listen(0, '127.0.0.1', async () => {
  fs.mkdirSync(SAIDA, { recursive: true });
  const navegador = await chromium.launch();
  try {
    await desenhos(navegador);
    await telaDoJogo(navegador);
    await telasDosSites(navegador);
  } catch (e) {
    console.error(e);
    process.exitCode = 1;
  }
  await navegador.close();
  servidor.close();
});
