# Matheus Silva, DevOps e Cloud

O código do meu portfólio: **[portifolio-cdevs.vercel.app](https://portifolio-cdevs.vercel.app)** · [in English](https://portifolio-cdevs.vercel.app/en)

[![Um buraco negro visto de lado e a frase: Meu trabalho é não deixar o sistema cair.](public/cartao-pt.jpg)](https://portifolio-cdevs.vercel.app)

## O que tem aqui

- **Em órbita agora.** O navegador de quem visita pede um arquivo a cada sistema meu e mede a resposta. Quanto mais lento, mais perto do buraco negro ele gira. Dá para derrubar um deles, só na simulação, e ver como ele volta.
- **E se cair?** Cada projeto responde o que acontece quando ele para.
- **Do commit ao ar.** Trechos dos arquivos que testam, publicam e mantêm meus projetos no ar, com link para o original.
- **Um buraco negro calculado.** A imagem não veio pronta: um programa em C segue a luz de cada ponto da tela enquanto a gravidade desvia o caminho dela.

## Feito com

| Parte | O que usei |
|---|---|
| Páginas | Next.js 16, React 19 e TypeScript. Todas estáticas, em português e inglês |
| Visual | CSS puro, sem biblioteca de componentes nem de animação |
| Mapa das órbitas | Canvas 2D |
| Buraco negro | C para os quadros, Python para as fotos, FFmpeg para o filme (AV1 e H.264) |
| Publicação | Vercel: cada push na `main` vai para o ar |

O site também funciona sem JavaScript, pelo teclado e com o movimento reduzido.

## Rodar no seu computador

Precisa do Node.js 24.

```bash
npm ci
npm run dev
```

Depois abra [http://localhost:3000](http://localhost:3000).

## Onde fica cada coisa

| Pasta | O que tem |
|---|---|
| `app/` | As páginas em cada idioma, a página 404 e o CSS |
| `componentes/` | As partes da página. A conta das órbitas está em `orbitas.ts` |
| `conteudo/` | Os textos, a lista de projetos e os trechos de código |
| `public/` | Fotos, filme e ícones |
| `ferramentas/buraco-negro/` | O programa que desenha o buraco negro |

## O buraco negro

`ferramentas/buraco-negro/buraco.c` parte da câmera e segue cada raio de luz para trás, com Runge-Kutta de quarta ordem, na métrica de Schwarzschild. Onde o raio atravessa o disco, o gás ganha brilho e cor: o lado que vem na nossa direção fica azul e mais forte, o que se afasta fica rosa e mais fraco. O arco por cima da sombra é a parte de trás do disco, vista por luz que deu a volta no buraco.

As cores foram escolhidas para o site. O caminho da luz, não.

Para refazer as fotos e o filme (precisa de gcc, FFmpeg e Python com NumPy e Pillow):

```bash
./ferramentas/buraco-negro/gera.sh
```

## Créditos

Letras [Hubot Sans e Mona Sans](https://github.com/github/mona-sans), do GitHub (SIL OFL). Logos das ferramentas do [Simple Icons](https://simpleicons.org) (CC0). As fotos do Ônibus Manaus têm mapa dos colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright).

A versão anterior deste site, de 2024, está na tag [`site-2024`](https://github.com/matheussilvacydevs/PORTIFOLIO/tree/site-2024).

## Autor

**Matheus Silva** · [GitHub](https://github.com/matheussilvacydevs) · [LinkedIn](https://www.linkedin.com/in/devstudding/)
