// Desenha em PNG as artes de pixel que a página usa paradas. uso: node gera.cjs (precisa do Playwright instalado)
const http = require('http'), fs = require('fs'), path = require('path');
const { stripTypeScriptTypes } = require('node:module');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '../..'), SAIDA = path.join(RAIZ, 'public/fliperama');

const servidor = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/') return r.end('<!doctype html><meta charset=utf-8>');
  try {
    r.setHeader('content-type', 'text/javascript');
    r.end(stripTypeScriptTypes(fs.readFileSync(path.join(RAIZ, path.normalize(u)), 'utf8'), { mode: 'strip' }));
  } catch (e) {
    r.statusCode = 404;
    r.end(String(e));
  }
}).listen(0, async () => {
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage();
  pagina.on('pageerror', (e) => console.log('ERRO', e.message));
  await pagina.goto(`http://127.0.0.1:${servidor.address().port}/`);
  const artes = await pagina.evaluate(async () => {
    const P = await import('/ferramentas/pixels/panorama.ts');
    const { DESENHO, faixas } = await import('/componentes/marca.ts');
    const cv = document.createElement('canvas');
    cv.width = cv.height = 180;
    const c = cv.getContext('2d');
    c.fillStyle = '#0c0722';
    c.fillRect(0, 0, 180, 180);
    for (const [x, y, w, cor] of faixas(DESENHO)) {
      c.fillStyle = cor;
      c.fillRect(18 + x * 9, 18 + y * 9, w * 9, 9);
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">${faixas(DESENHO).map(([x, y, w, cor]) => `<path fill="${cor}" d="M${x} ${y}h${w}v1h-${w}z"/>`).join('')}</svg>`;
    return { svg, png: { panorama: P.panorama().toDataURL(), noite: P.noite().toDataURL(), perdido: P.perdido().toDataURL(), icone: cv.toDataURL() } };
  });
  fs.writeFileSync(path.join(RAIZ, 'app/icon.svg'), artes.svg + '\n');
  for (const [nome, dados] of Object.entries(artes.png)) {
    const destino = nome === 'icone' ? path.join(RAIZ, 'app/apple-icon.png') : path.join(SAIDA, `${nome}.png`);
    fs.writeFileSync(destino, Buffer.from(dados.split(',')[1], 'base64'));
    console.log(path.relative(RAIZ, destino), fs.statSync(destino).size);
  }
  await navegador.close();
  servidor.close();
});
