# Matheus Silva, DevOps e Cloud

O código do meu portfólio: **[portifolio-cdevs.vercel.app](https://portifolio-cdevs.vercel.app)** · [in English](https://portifolio-cdevs.vercel.app/en)

[![Um fliperama dos anos 90 com o jogo Plantão na tela e a frase: Não deixe o sistema cair.](public/cartao-pt.jpg)](https://portifolio-cdevs.vercel.app)

## O que tem aqui

- **Um fliperama que funciona.** A máquina da capa é uma foto 3D e, no vidro dela, o jogo está rodando. Em Plantão, os bugs chegam à noite e você segura os meus sistemas no ar até as 06:00. São nove fases: uma em cada sistema meu e a última numa sexta-feira, às 17:59. Cada uma tem cenário, música, inimigos e chefe próprios. Joga com teclado, controle, mouse ou dedo.
- **No ar agora.** O navegador de quem visita pede um arquivo a cada sistema meu, mede a resposta e monta o placar com os tempos.
- **Escolha a máquina.** Cada projeto é um gabinete e responde o que acontece quando ele para.
- **Do commit ao ar.** Trechos dos arquivos que testam, publicam e mantêm meus projetos no ar, com link para o original.
- **39 em 1.** Todos os projetos numa lista, com filtro por ferramenta.

## Feito com

| Parte | O que usei |
|---|---|
| Páginas | Next.js 16, React 19 e TypeScript. Todas estáticas, em português e inglês |
| Visual | CSS puro, sem biblioteca de componentes nem de animação |
| Jogo | TypeScript e Canvas 2D, sem motor pronto. Um shader em WebGL imita o tubo da TV |
| Som | Web Audio. Música e efeitos são gerados na hora, sem nenhum arquivo de áudio |
| Máquinas | Modeladas por código, em Python, no Blender |
| Publicação | Vercel: cada push na `main` vai para o ar |

A página também funciona sem JavaScript (menos o jogo), pelo teclado e com o movimento reduzido.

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
| `componentes/` | As partes da página |
| `conteudo/` | Os textos, a lista de projetos e os trechos de código |
| `jogo/` | O jogo, explicado logo abaixo |
| `public/` | Fotos e ícones |
| `ferramentas/` | Os programas que geram as máquinas, as paisagens, a letra do jogo e o cartão de compartilhamento, e o que mede a dificuldade das fases |

## Por dentro do jogo

| Arquivo | O que faz |
|---|---|
| `motor.ts` | As regras. Não desenha nem toca nada, por isso roda também sem tela |
| `fases.ts` | O que chega em cada round das nove noites |
| `chefes.ts` | Como cada chefe anda, ataca e apanha |
| `cenarios.ts` | Os lugares, da meia-noite às seis da manhã |
| `arte.ts` e `arte_chefes.ts` | Os bonecos, desenhados em grades de letras |
| `tela.ts` e `fonte.ts` | As telas e a letra |
| `maquina.ts` | Vitrine, escolha de fase, partida, continue e placar |
| `som.ts` | As músicas, escritas nota por nota, e os efeitos |
| `tubo.ts` | A TV de tubo, em WebGL |
| `piloto.ts` | Joga sozinho na vitrine |

O piloto também mede a dificuldade. `node ferramentas/dificuldade.ts` joga cada fase dezenas de vezes, com mira boa e ruim, e mostra quantas partidas terminam em vitória.

## Como o jogo entra na foto

Depois de fotografar a máquina, `ferramentas/cena/foto.py` anota onde os quatro cantos da tela caíram. Com esses pontos, `componentes/encaixe.ts` calcula a perspectiva e deita o jogo em cima do vidro, em qualquer tamanho de tela.

A alavanca e os botões também são da foto. Cada posição foi fotografada em separado, e a página troca o pedaço conforme a mão de quem joga.

## Refazer as máquinas

Precisa do Playwright e de Python com [bpy](https://pypi.org/project/bpy/), NumPy e Pillow.

```bash
ESCALA=15 RUIDO=4 ./ferramentas/cena/gera.sh   # prova rápida, em tamanho pequeno
./ferramentas/cena/gera.sh                     # tamanho final
```

As fotos prontas vão para `public/fliperama/`, no lugar das que estão lá.

## Créditos

Letras [Anybody](https://github.com/Etcetera-Type-Co/Anybody) e [Archivo](https://github.com/Omnibus-Type/Archivo). Nos letreiros das máquinas, Black Ops One, Bungee, Dela Gothic One, Kanit, Racing Sans One e Yellowtail, todas do Google Fonts. Logos das ferramentas do [Simple Icons](https://simpleicons.org) (CC0). As fotos do Ônibus Manaus têm mapa dos colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright). A personagem Silver Wolf é de Honkai: Star Rail, da HoYoverse.

As versões anteriores deste site estão nas tags [`buraco-negro`](https://github.com/matheussilvacydevs/PORTIFOLIO/tree/buraco-negro) e [`site-2024`](https://github.com/matheussilvacydevs/PORTIFOLIO/tree/site-2024).

## Autor

**Matheus Silva** · [GitHub](https://github.com/matheussilvacydevs) · [LinkedIn](https://www.linkedin.com/in/devstudding/)
