// Fotografa a capa para o cartão que aparece quando alguém compartilha o link (1200 x 630).
// Com o site no ar em BASE: BASE=http://127.0.0.1:3000 node ferramentas/cartoes.cjs
const path = require('node:path');
const { chromium } = require('playwright');

const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const SAIDA = path.join(__dirname, '..', 'public');
const LINHA = { pt: 'Matheus Silva, DevOps e Cloud em Manaus', en: 'Matheus Silva, DevOps and Cloud in Brazil' };

(async () => {
  const navegador = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const lingua of ['pt', 'en']) {
    const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
    await pagina.goto(BASE + (lingua === 'en' ? '/en' : '/'), { waitUntil: 'load' });
    await pagina.addStyleTag({
      content: `
        .topo, .acoes, .vaga, .pausa, .pular { display: none !important; }
        .capa { --alt: 630px !important; }
        .palco .foto { top: 0 !important; --w: 1430px !important; left: -230px !important; }
        .palco::after { background: radial-gradient(86% 100% at 4% 100%, rgb(10 5 28 / .97) 34%, rgb(10 5 28 / .8) 50%, transparent 74%) !important; }
        .capa-texto { width: auto !important; margin: 0 !important; padding: 0 0 58px 60px !important; }
        .capa h1 { font-size: 78px !important; }
        .abre { max-width: none !important; margin-top: 30px !important; font-size: 30px !important; font-weight: 650; color: #fff; }`,
    });
    await pagina.evaluate((texto) => { document.querySelector('.abre').textContent = texto; dispatchEvent(new Event('resize')); }, LINHA[lingua]);
    await pagina.waitForSelector('.palco .vidro[data-ligado]', { state: 'attached' });
    await pagina.waitForTimeout(3300); // a tela de título do jogo
    await pagina.screenshot({ path: path.join(SAIDA, `cartao-${lingua}.jpg`), type: 'jpeg', quality: 88 });
    await pagina.close();
  }
  await navegador.close();
})();
