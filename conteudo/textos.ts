// Todos os textos do site, em português e inglês.
// `en` segue o mesmo formato de `pt`: se faltar algum texto, o TypeScript avisa.

export const SITE = 'https://portifolio-cdevs.vercel.app';

export const LINKS = {
  github: 'https://github.com/matheussilvacydevs',
  linkedin: 'https://www.linkedin.com/in/devstudding/',
  email: 'matheussilva706@hotmail.com',
  fonte: 'https://github.com/matheussilvacydevs/PORTIFOLIO',
  cena: 'https://github.com/matheussilvacydevs/PORTIFOLIO/tree/main/ferramentas',
};

export type Par = readonly [string, string];
export type Foto = { nome: string; w: number; h: number; larguras: readonly number[]; alt: string };
export type Ligacao = { texto: string; url: string };
export type Caso = {
  id: string;
  nome: string;
  resumo: string;
  texto: string;
  ficha: readonly Par[];
  queda: Par;
  fotos: readonly Foto[];
  trilho?: { alt: string; passos: readonly Par[]; saida: string };
  ligacoes: readonly Ligacao[];
  fechado?: boolean;
  credito?: string;
};
export type Sistema = {
  id: string;
  sigla: string;
  nome: string;
  onde: string;
  url: string;
  /** arquivo pequeno e fixo do site: só conta como resposta se ele chegar de verdade */
  img?: string;
  volta: string;
};

const foto = (nome: string, w: number, h: number, larguras: readonly number[], alt: string): Foto => ({ nome, w, h, larguras, alt });
const M = LINKS.github + '/';

const pt = {
  lang: 'pt-BR',
  caminho: '/',
  outro: { nome: 'English', curto: 'EN', href: '/en', lang: 'en' },
  titulo: 'Matheus Silva, DevOps e Cloud',
  descricao: 'Portfólio de Matheus Silva, DevOps e Cloud em Manaus: um fliperama dos anos 90 com um jogo de verdade e os meus sistemas medidos ao vivo.',
  cartao: '/cartao-pt.jpg',
  pular: 'Ir para o conteúdo',
  secoes: 'Seções',
  menu: [['#no-ar', 'No ar'], ['#projetos', 'Projetos'], ['#fases', 'Código'], ['#contato', 'Contato']] as readonly Par[],
  capa: {
    titulo: 'Não deixe o sistema cair.',
    texto: 'Sou Matheus Silva, DevOps e Cloud em Manaus. Segurar os sistemas no ar é o objetivo deste jogo, e é o meu trabalho fora dele.',
    jogar: 'Jogar',
    ver: 'Ver os projetos',
    vaga: 'Aberto a vagas de DevOps, Cloud e SRE',
  },
  fliperama: {
    foto: 'Salão de fliperama dos anos 90. Na frente, uma máquina vermelha com o jogo Plantão ligado; atrás, outras máquinas e um neon escrito 24/7.',
    abrir: 'Jogar Plantão',
    janela: 'Plantão, o jogo',
    controles: 'Alavanca e botões da máquina',
    sair: 'Sair',
    ligaSom: 'Ligar som',
    desligaSom: 'Desligar som',
    parar: 'Pausar a tela',
    seguir: 'Ligar a tela',
    teclas: [['← →', 'mover'], ['Espaço', 'atirar'], ['X', 'rollback'], ['P', 'pausa']] as readonly Par[],
    toque: 'Arraste o dedo na tela ou use os botões.',
    falar: 'Falar com o Matheus',
    estados: {
      jogando: 'Começou o plantão. Segure os sistemas no ar até as 06:00.',
      pausa: 'Jogo em pausa.',
      fim: 'Quatro sistemas caíram às {hora}. Você fez {pontos} pontos.',
      continua: 'Continue? Aperte start para tentar de novo a mesma hora.',
      vitoria: 'Bom dia! Você segurou o plantão até as 06:00, com {pontos} pontos.',
      assina: 'Você entrou no placar com {pontos} pontos. Assine com três letras.',
      recordes: 'Placar dos melhores plantões. Aperte start para jogar de novo.',
    } as Record<string, string>,
  },
  placar: {
    titulo: 'No ar agora',
    texto: 'Estes sistemas são meus. Seu navegador pede um arquivo a cada um e conta quanto demora para chegar.',
    colunas: ['Lugar', 'Sigla', 'Sistema', 'Onde', 'Resposta'],
    medindo: 'medindo',
    falhou: 'sem resposta',
    medir: 'Medir de novo',
    resumo: '{ok} de {total} responderam às {hora}.',
    sistemas: [
      { id: 'onibus', sigla: 'BUS', nome: 'Ônibus Manaus', onde: 'Vercel', url: 'https://onibus-manaus.vercel.app', img: 'https://onibus-manaus.vercel.app/icon.png',
        volta: 'O site continua abrindo na Vercel, avisa que o servidor não respondeu e deixa tentar de novo.' },
      { id: 'zapdesk', sigla: 'ZAP', nome: 'ZapDesk', onde: 'Vercel', url: 'https://zapdesk-sigma.vercel.app', img: 'https://zapdesk-sigma.vercel.app/icon.svg',
        volta: 'O /health para de responder e o Railway reinicia o container. Ao subir, ele religa sozinho cada número de WhatsApp.' },
      { id: 'silver', sigla: 'SLV', nome: 'Silver Wolf', onde: 'Vercel', url: 'https://silver-wolf-site.vercel.app', img: 'https://silver-wolf-site.vercel.app/favicon.ico',
        volta: 'O PM2 percebe que o processo do bot morreu e sobe de novo. Áudio, API e vigia são processos à parte e seguem rodando.' },
      { id: 'rf', sigla: 'RFI', nome: 'RF Imported', onde: 'domínio próprio', url: 'https://www.rfimported.com.br', img: 'https://www.rfimported.com.br/icone.png',
        volta: 'Volto para a versão anterior, que a Vercel guarda. Os pedidos ficam no PostgreSQL, separado do site, então nenhum se perde.' },
      { id: 'vantech', sigla: 'VAN', nome: 'Vantech do Brasil', onde: 'domínio próprio', url: 'https://www.vantechdobrasil.com.br', img: 'https://www.vantechdobrasil.com.br/favicon.ico',
        volta: 'A Vercel guarda a versão anterior do site. Volto para ela e corrijo com calma.' },
      { id: 'amazonia', sigla: 'AMZ', nome: 'Amazônia Preserva', onde: 'Vercel', url: 'https://amazonia-preserva.vercel.app',
        volta: 'A Vercel guarda a versão anterior do site. Volto para ela e corrijo com calma.' },
      { id: 'pool', sigla: 'POL', nome: 'Grupo Pool', onde: 'Vercel', url: 'https://grupopool.vercel.app', img: 'https://grupopool.vercel.app/favicon.ico',
        volta: 'A Vercel guarda a versão anterior do site. Volto para ela e corrijo com calma.' },
      { id: 'furina', sigla: 'FUR', nome: 'Furina Jogos', onde: 'GitHub Pages', url: 'https://devzplayer.github.io/furina-jogos/',
        volta: 'São páginas estáticas: desfaço o commit com defeito e o GitHub Pages publica de novo.' },
    ] as readonly Sistema[],
  },
  projetos: {
    titulo: 'Escolha a máquina',
    texto: 'Seis projetos, cada um com a pergunta que importa em produção: e se cair?',
    fechado: 'Código fechado',
    continua: 'Continue?',
    casos: [
      {
        id: 'onibus',
        nome: 'Ônibus Manaus',
        resumo: 'Todos os ônibus de Manaus no mapa, ao vivo.',
        texto: 'O servidor faz uma consulta só e atende todo mundo com ela. Ele aprende o caminho de cada linha vendo os ônibus na rua e calcula a chegada pela velocidade média de cada trecho.',
        ficha: [
          ['Servidor', 'Node.js com SQLite'],
          ['Site', 'Next.js na Vercel, com mapa em MapLibre'],
          ['Aplicativo', 'React Native e Expo, com os ônibus em 3D'],
          ['Tamanho', '230 linhas, 4.040 paradas e 385 mil endereços'],
        ],
        queda: ['Se cair', 'O site fica na Vercel, separado do servidor: continua abrindo, avisa que não teve resposta e deixa tentar de novo.'],
        fotos: [
          foto('onibus-linha', 1280, 800, [640, 1280], 'Linha 640 no site do Ônibus Manaus, com o caminho e os ônibus dela no mapa'),
          foto('onibus-app', 640, 1211, [320, 640], 'Aplicativo do Ônibus Manaus seguindo um ônibus da linha 652'),
        ],
        ligacoes: [
          { texto: 'Abrir o site', url: 'https://onibus-manaus.vercel.app' },
          { texto: 'Baixar o aplicativo', url: M + 'onibus-manaus/releases/latest' },
        ],
        credito: 'Os ônibus das fotos são simulados. Mapa e ruas: colaboradores do OpenStreetMap (ODbL), com OpenFreeMap e OpenMapTiles. Lugares: Overture Maps. Endereços: IBGE. Projeto independente, sem ligação com a Prefeitura de Manaus, o IMMU ou as empresas de ônibus.',
      },
      {
        id: 'zapdesk',
        nome: 'ZapDesk',
        resumo: 'Atendimento de provedor de internet pelo WhatsApp, com vários atendentes no mesmo número.',
        texto: 'A Vercel não mantém processo ligado, e a conexão com o WhatsApp precisa ficar aberta o dia inteiro. Por isso são duas partes: o painel na Vercel e a conexão num container com disco próprio.',
        ficha: [
          ['Container', 'Um Dockerfile, dois modos: completo ou só a conexão'],
          ['Deploy', 'Railway, ou qualquer VPS com Docker Compose'],
          ['HTTPS', 'Caddy, que tira e renova o certificado'],
          ['Banco', 'PostgreSQL no Neon, com Prisma'],
        ],
        queda: ['Se cair', 'O Railway checa o /health e reinicia o container que não responde. Num VPS, o Docker sobe de novo. A sessão do WhatsApp fica no disco, então ninguém precisa ler o QR Code outra vez.'],
        fotos: [
          foto('zapdesk', 1280, 746, [640, 1280], 'Tela de atendimento do ZapDesk: o cliente avisa que a internet caiu e o chatbot responde'),
          foto('zapdesk-cel', 640, 1313, [320, 640], 'ZapDesk aberto no celular'),
        ],
        ligacoes: [
          { texto: 'Ver a demonstração', url: 'https://zapdesk-sigma.vercel.app' },
          { texto: 'Ver o código', url: M + 'zapdesk' },
        ],
      },
      {
        id: 'silver',
        nome: 'Silver Wolf',
        resumo: 'Bot de WhatsApp com mais de 200 comandos, ligado dia e noite.',
        texto: 'Cada parte é um processo separado num servidor Linux: o bot, o áudio, a API e um vigia que acompanha tudo.',
        ficha: [
          ['Servidor', 'VPS Linux, com os processos no PM2'],
          ['API', 'Exposta por um túnel da Cloudflare'],
          ['Medição', 'Mensagem que passa de 300 ms vai para o log com o tempo'],
          ['Site', 'Next.js na Vercel'],
        ],
        queda: ['Se cair', 'O PM2 sobe de novo o processo que caiu e os outros seguem rodando. Quando o WhatsApp para de entregar mensagens sem avisar, o bot percebe e reconecta.'],
        fotos: [
          foto('silver', 1280, 800, [640, 1280], 'Site da Silver Wolf: ela na frente de um buraco negro e o campo para colar o link do grupo'),
          foto('silver-cel', 640, 1302, [320, 640], 'Site da Silver Wolf aberto no celular'),
        ],
        ligacoes: [{ texto: 'Abrir o site', url: 'https://silver-wolf-site.vercel.app' }],
        fechado: true,
      },
      {
        id: 'rf',
        nome: 'RF Imported',
        resumo: 'Loja virtual completa, com o pagamento na própria página.',
        texto: 'A pessoa busca, compra e acompanha o pedido sem sair da loja. Quando o Pix cai, a tela do pedido se atualiza sozinha.',
        ficha: [
          ['Site', 'Next.js na Vercel, com domínio próprio'],
          ['Banco', 'PostgreSQL, com Prisma'],
          ['Pagamento', 'Pix, boleto e cartão em até 10 vezes sem juros'],
          ['Cobrança', 'Clicar duas vezes em pagar não cobra duas vezes'],
        ],
        queda: ['Se cair', 'A Vercel guarda a versão anterior, e eu volto para ela. Os pedidos ficam no PostgreSQL, separado do site, então nenhum se perde.'],
        fotos: [
          foto('rf', 1280, 800, [640, 1280], 'Página inicial da RF Imported: busca, departamentos e ofertas do dia'),
          foto('rf-cel', 640, 1302, [320, 640], 'RF Imported aberta no celular'),
        ],
        ligacoes: [{ texto: 'Abrir a loja', url: 'https://www.rfimported.com.br' }],
        fechado: true,
        credito: 'Fotos de dezembro de 2026. Produtos e preços mudam na loja.',
      },
      {
        id: 'celestia',
        nome: 'Celestia',
        resumo: 'Biblioteca de WhatsApp para Node.js que se publica sozinha no npm.',
        texto: 'Um workflow agendado compara a versão do código com a do npm. Se for nova, instala, compila, testa e publica. Se não for, termina sem mexer em nada.',
        ficha: [
          ['Trava', 'Uma execução por vez, no máximo 20 minutos'],
          ['Segredo', 'O token do npm fica no cofre do GitHub'],
          ['Origem', 'Fork da Baileys, com botões, listas, álbuns e carrossel'],
        ],
        queda: ['Se o teste falhar', 'A publicação não acontece e quem usa a biblioteca continua com a versão anterior, que funciona.'],
        fotos: [],
        trilho: {
          alt: 'Etapas do workflow que publica a Celestia',
          passos: [['Agenda', 'a cada hora'], ['Versão nova?', 'npm view'], ['Instala', 'npm ci'], ['Compila', 'npm run build'], ['Testa', 'npm test'], ['Publica', 'npm publish']],
          saida: 'Se não for nova, para aqui',
        },
        ligacoes: [
          { texto: 'Ver no npm', url: 'https://www.npmjs.com/package/celestia-baileys' },
          { texto: 'Ver o código', url: M + 'celestia' },
          { texto: 'Ver o workflow', url: 'https://github.com/DevzPlayer/celestia-publisher/blob/main/.github/workflows/publicar.yml' },
        ],
      },
      {
        id: 'society',
        nome: 'Society Bots',
        resumo: 'Aplicativo Android para criar e controlar bots que rodam no servidor.',
        texto: 'O que pediria terminal e SSH vira botão no celular: criar o bot, ligar, parar, reiniciar e ler os logs.',
        ficha: [
          ['Aplicativo', 'Kotlin e Jetpack Compose'],
          ['API', 'Node.js, com o login do Firebase conferido no servidor'],
          ['Projeto importado', 'Caminho suspeito ou arquivo grande demais é barrado antes de extrair'],
        ],
        queda: ['Se cair', 'Cada bot é um processo solto da API. Se ela cair, os bots continuam ligados, e na volta ela encontra cada um pelo /proc.'],
        fotos: [foto('society', 640, 640, [320, 640], 'Tela de abertura do aplicativo Society Bots')],
        ligacoes: [
          { texto: 'Baixar o APK', url: M + 'SocietyBots/releases/latest' },
          { texto: 'Ver o código', url: M + 'SocietyBots' },
        ],
      },
    ] as readonly Caso[],
  },
  codigo: {
    titulo: 'Do commit ao ar',
    texto: 'Cinco fases, com os arquivos de verdade, copiados dos meus repositórios públicos.',
    fase: 'Fase',
    abrir: 'Abrir no GitHub',
    passos: {
      publicar: ['Testa antes de publicar', 'Só instala, compila e testa quando a versão ainda não está no npm.'],
      dockerfile: ['Vira um container', 'O mesmo Dockerfile gera o sistema completo ou só a parte que segura a conexão.'],
      compose: ['Sobe no servidor', 'Um comando liga o sistema e o Caddy, que cuida do certificado HTTPS.'],
      railway: ['Volta sozinho', 'O Railway checa o /health e reinicia o container que não responde.'],
      kernel: ['E se não couber', 'Compilar um kernel é grande demais para a máquina do GitHub. O workflow libera disco e cria 8 GB de swap antes.'],
    } as Record<string, Par>,
  },
  catalogo: {
    titulo: '{n} em 1',
    texto: 'Todos os meus projetos num cartucho só. Escolha uma ferramenta para ver onde eu usei.',
    filtro: 'Filtrar por ferramenta',
    conta: '{n} projetos',
    contaUm: '1 projeto',
    com: 'com {f}',
    limpar: 'Ver todos',
    mais: 'Mostrar os {n} projetos',
    fechado: 'código fechado',
    site: 'Site',
    codigo: 'Código',
    apk: 'APK',
    de: 'de {nome}',
    estudando: 'Estudando agora',
  },
  sobre: {
    titulo: 'Jogador 1',
    textos: [
      'Meu foco é o caminho entre o código e a produção: pipelines de CI/CD, containers, servidores Linux e serviços na nuvem. Vim do desenvolvimento (Android, back-end e web), então entendo o que estou colocando no ar.',
      'Meu primeiro repositório é um bot de WhatsApp, de agosto de 2022. Depois vieram aplicativos Android, sites, jogos e até kernel de celular.',
    ],
  },
  contato: {
    titulo: 'Jogador 2, aperte start.',
    texto: 'Vaga, projeto ou infraestrutura: me escreva.',
    copiar: 'Copiar e-mail',
    copiado: 'E-mail copiado',
  },
  rodape: {
    lugar: 'Manaus, Amazonas',
    lema: ['Vencedores', 'testam o', 'backup'],
    cena: 'As máquinas são 3D, feitas no Blender. O jogo, a letra e o som são só código.',
    programa: 'Ver como foi feito',
    fonte: 'Código deste site',
    letras: 'Letras: Anybody e Archivo',
    topo: 'Voltar ao topo',
  },
  jogo: {
    nome: 'PLANTÃO',
    lema: ['SEGURE OS SISTEMAS', 'NO AR ATÉ AS 06:00'],
    aperte: 'APERTE START',
    toque: 'TOQUE PARA JOGAR',
    dono: '© 2026 MATHEUS SILVA',
    placar: ['TEMPO DE', 'RESPOSTA'],
    placarPe: ['MEDIDO AGORA MESMO', 'DO SEU NAVEGADOR'],
    mudo: 'SEM RESPOSTA',
    horas: ['BUGS EM PRODUÇÃO', 'PICO DE ACESSOS', 'VAZAMENTO DE MEMÓRIA', 'O SITE VIRALIZOU', 'TUDO AO MESMO TEMPO', 'DEPLOY DE SEXTA'],
    sexta: 'SEXTA',
    continua: 'CONTINUE?',
    real: 'NA VIDA REAL',
    fim: 'FIM DO PLANTÃO',
    bomdia: 'BOM DIA!',
    passou: 'OS SISTEMAS FICARAM DE PÉ',
    conta: ['NO AR', 'BUGS CORRIGIDOS', 'SISTEMAS DE PÉ', 'PONTOS'],
    assine: ['ENTROU PRO PLACAR', 'ASSINE COM 3 LETRAS'],
    melhores: ['MELHORES', 'PLANTÕES'],
    pausa: 'PAUSA',
    dicas: [['SETAS PARA MOVER', 'ESPAÇO ATIRA, X ROLLBACK'], ['ARRASTE O DEDO NA TELA', 'BOTÃO AZUL: ROLLBACK']],
  },
  perdido: { titulo: 'Game over', texto: 'Esta página não existe ou mudou de lugar.', volta: 'Continuar do início' },
};

export type Textos = typeof pt;

const en: Textos = {
  lang: 'en',
  caminho: '/en',
  outro: { nome: 'Português', curto: 'PT', href: '/', lang: 'pt-BR' },
  titulo: 'Matheus Silva, DevOps and Cloud',
  descricao: 'Portfolio of Matheus Silva, DevOps and Cloud in Manaus, Brazil: a 90s arcade with a real game and my systems timed live.',
  cartao: '/cartao-en.jpg',
  pular: 'Skip to content',
  secoes: 'Sections',
  menu: [['#no-ar', 'Live'], ['#projetos', 'Projects'], ['#fases', 'Code'], ['#contato', 'Contact']],
  capa: {
    titulo: 'Don’t let the system go down.',
    texto: 'I’m Matheus Silva, DevOps and Cloud in Manaus, Brazil. Keeping the systems up is the goal of this game, and my job outside it.',
    jogar: 'Play',
    ver: 'See the projects',
    vaga: 'Open to DevOps, Cloud and SRE roles',
  },
  fliperama: {
    foto: 'A 90s arcade. In front, a red cabinet running the game Plantão; behind it, other cabinets and a neon sign that says 24/7.',
    abrir: 'Play Plantão',
    janela: 'Plantão, the game',
    controles: 'The cabinet’s joystick and buttons',
    sair: 'Leave',
    ligaSom: 'Turn sound on',
    desligaSom: 'Turn sound off',
    parar: 'Pause the screen',
    seguir: 'Resume the screen',
    teclas: [['← →', 'move'], ['Space', 'shoot'], ['X', 'rollback'], ['P', 'pause']],
    toque: 'Drag your finger on the screen or use the buttons.',
    falar: 'Talk to Matheus',
    estados: {
      jogando: 'Your on-call shift has started. Keep the systems up until 06:00.',
      pausa: 'Game paused.',
      fim: 'Four systems went down at {hora}. You scored {pontos} points.',
      continua: 'Continue? Press start to try the same hour again.',
      vitoria: 'Good morning! You held the shift until 06:00 and scored {pontos} points.',
      assina: 'You made the board with {pontos} points. Sign with three letters.',
      recordes: 'Best shifts board. Press start to play again.',
    },
  },
  placar: {
    titulo: 'Live right now',
    texto: 'These systems are mine. Your browser asks each one for a file and counts how long it takes to arrive.',
    colunas: ['Rank', 'Code', 'System', 'Where', 'Response'],
    medindo: 'timing',
    falhou: 'no answer',
    medir: 'Measure again',
    resumo: '{ok} of {total} answered at {hora}.',
    sistemas: pt.placar.sistemas.map((s) => ({
      ...s,
      onde: s.id === 'vantech' || s.id === 'rf' ? 'own domain' : s.onde,
      volta: ({
        onibus: 'The website still opens on Vercel, says the server did not answer and lets you try again.',
        zapdesk: '/health stops answering and Railway restarts the container. On start, it reconnects every WhatsApp number by itself.',
        silver: 'PM2 notices the bot process died and brings it back. Audio, API and watcher are separate processes and keep running.',
        rf: 'I go back to the previous version, which Vercel keeps. Orders live in PostgreSQL, apart from the site, so none is lost.',
        furina: 'These are static pages: I revert the bad commit and GitHub Pages publishes again.',
      } as Record<string, string>)[s.id] ?? 'Vercel keeps the previous version of the site. I go back to it and fix the problem without rushing.',
    })),
  },
  projetos: {
    titulo: 'Pick a cabinet',
    texto: 'Six projects, each with the question that matters in production: what if it goes down?',
    fechado: 'Closed source',
    continua: 'Continue?',
    casos: [
      {
        ...pt.projetos.casos[0],
        resumo: 'Every bus in Manaus on the map, live.',
        texto: 'The server makes a single request and serves everyone with it. It learns the path of each line by watching the buses on the street and works out arrival times from the average speed of each stretch.',
        ficha: [
          ['Server', 'Node.js with SQLite'],
          ['Website', 'Next.js on Vercel, with a MapLibre map'],
          ['App', 'React Native and Expo, with 3D buses'],
          ['Size', '230 lines, 4,040 stops and 385k addresses'],
        ],
        queda: ['If it goes down', 'The website lives on Vercel, apart from the server: it still opens, says there was no answer and lets you try again.'],
        fotos: [
          { ...pt.projetos.casos[0].fotos[0], alt: 'Line 640 on the Ônibus Manaus website, with its route and buses on the map' },
          { ...pt.projetos.casos[0].fotos[1], alt: 'Ônibus Manaus app following a line 652 bus' },
        ],
        ligacoes: [
          { texto: 'Open the website', url: pt.projetos.casos[0].ligacoes[0].url },
          { texto: 'Download the app', url: pt.projetos.casos[0].ligacoes[1].url },
        ],
        credito: 'The buses in the screenshots are simulated. Map and streets: OpenStreetMap contributors (ODbL), with OpenFreeMap and OpenMapTiles. Places: Overture Maps. Addresses: IBGE. Independent project, not affiliated with the City of Manaus, IMMU or the bus companies.',
      },
      {
        ...pt.projetos.casos[1],
        resumo: 'WhatsApp support desk for internet providers, with many agents on the same number.',
        texto: 'Vercel does not keep a process running, and the WhatsApp connection has to stay open all day. So there are two parts: the panel on Vercel and the connection in a container with its own disk.',
        ficha: [
          ['Container', 'One Dockerfile, two modes: full system or just the connection'],
          ['Deploy', 'Railway, or any VPS with Docker Compose'],
          ['HTTPS', 'Caddy, which gets and renews the certificate'],
          ['Database', 'PostgreSQL on Neon, with Prisma'],
        ],
        queda: ['If it goes down', 'Railway checks /health and restarts a container that stops answering. On a VPS, Docker brings it back. The WhatsApp session is kept on disk, so nobody has to scan the QR code again.'],
        fotos: [
          { ...pt.projetos.casos[1].fotos[0], alt: 'ZapDesk support screen: a customer says the internet is down and the chatbot replies' },
          { ...pt.projetos.casos[1].fotos[1], alt: 'ZapDesk on a phone' },
        ],
        ligacoes: [
          { texto: 'See the demo', url: pt.projetos.casos[1].ligacoes[0].url },
          { texto: 'See the code', url: pt.projetos.casos[1].ligacoes[1].url },
        ],
      },
      {
        ...pt.projetos.casos[2],
        resumo: 'A WhatsApp bot with over 200 commands, running day and night.',
        texto: 'Each part is a separate process on a Linux server: the bot, the audio, the API and a watcher that keeps an eye on everything.',
        ficha: [
          ['Server', 'Linux VPS, with the processes on PM2'],
          ['API', 'Exposed through a Cloudflare tunnel'],
          ['Timing', 'Any message that takes over 300 ms is logged with its time'],
          ['Website', 'Next.js on Vercel'],
        ],
        queda: ['If it goes down', 'PM2 brings back the process that died and the others keep running. When WhatsApp silently stops delivering messages, the bot notices and reconnects.'],
        fotos: [
          { ...pt.projetos.casos[2].fotos[0], alt: 'Silver Wolf website: the character in front of a black hole and a field to paste the group link' },
          { ...pt.projetos.casos[2].fotos[1], alt: 'Silver Wolf website on a phone' },
        ],
        ligacoes: [{ texto: 'Open the website', url: pt.projetos.casos[2].ligacoes[0].url }],
      },
      {
        ...pt.projetos.casos[3],
        resumo: 'A full online store, with payment on the page itself.',
        texto: 'People search, buy and track the order without leaving the store. When the Pix payment lands, the order page updates by itself.',
        ficha: [
          ['Website', 'Next.js on Vercel, on its own domain'],
          ['Database', 'PostgreSQL, with Prisma'],
          ['Payment', 'Pix, bank slip and card in up to 10 interest-free instalments'],
          ['Charging', 'Clicking pay twice does not charge twice'],
        ],
        queda: ['If it goes down', 'Vercel keeps the previous version, and I go back to it. Orders live in PostgreSQL, apart from the site, so none is lost.'],
        fotos: [
          { ...pt.projetos.casos[3].fotos[0], alt: 'RF Imported home page: search, departments and today’s deals' },
          { ...pt.projetos.casos[3].fotos[1], alt: 'RF Imported on a phone' },
        ],
        ligacoes: [{ texto: 'Open the store', url: pt.projetos.casos[3].ligacoes[0].url }],
        credito: 'Screenshots from December 2026. Products and prices change in the store.',
      },
      {
        ...pt.projetos.casos[4],
        resumo: 'A WhatsApp library for Node.js that publishes itself to npm.',
        texto: 'A scheduled workflow compares the version in the code with the one on npm. If it is new, it installs, builds, tests and publishes. If not, it stops without touching anything.',
        ficha: [
          ['Lock', 'One run at a time, 20 minutes at most'],
          ['Secret', 'The npm token stays in GitHub’s vault'],
          ['Origin', 'A fork of Baileys, with buttons, lists, albums and carousels'],
        ],
        queda: ['If a test fails', 'Nothing gets published, and whoever uses the library stays on the previous version, which works.'],
        trilho: {
          alt: 'Steps of the workflow that publishes Celestia',
          passos: [['Schedule', 'every hour'], ['New version?', 'npm view'], ['Install', 'npm ci'], ['Build', 'npm run build'], ['Test', 'npm test'], ['Publish', 'npm publish']],
          saida: 'If it is not new, it stops here',
        },
        ligacoes: [
          { texto: 'See it on npm', url: pt.projetos.casos[4].ligacoes[0].url },
          { texto: 'See the code', url: pt.projetos.casos[4].ligacoes[1].url },
          { texto: 'See the workflow', url: pt.projetos.casos[4].ligacoes[2].url },
        ],
      },
      {
        ...pt.projetos.casos[5],
        resumo: 'An Android app to create and control bots that run on a server.',
        texto: 'What would take a terminal and SSH becomes a button on the phone: create the bot, start it, stop it, restart it and read its logs.',
        ficha: [
          ['App', 'Kotlin and Jetpack Compose'],
          ['API', 'Node.js, with the Firebase login checked on the server'],
          ['Imported projects', 'Suspicious paths and oversized files are blocked before extraction'],
        ],
        queda: ['If it goes down', 'Each bot is a process detached from the API. If the API dies, the bots keep running, and when it is back it finds each one through /proc.'],
        fotos: [{ ...pt.projetos.casos[5].fotos[0], alt: 'Society Bots app splash screen' }],
        ligacoes: [
          { texto: 'Download the APK', url: pt.projetos.casos[5].ligacoes[0].url },
          { texto: 'See the code', url: pt.projetos.casos[5].ligacoes[1].url },
        ],
      },
    ],
  },
  codigo: {
    titulo: 'From commit to production',
    texto: 'Five stages, with the real files, copied from my public repositories.',
    fase: 'Stage',
    abrir: 'Open on GitHub',
    passos: {
      publicar: ['Tests before publishing', 'It only installs, builds and tests when the version is not on npm yet.'],
      dockerfile: ['Becomes a container', 'The same Dockerfile builds the full system or just the part that holds the connection.'],
      compose: ['Goes up on the server', 'One command starts the system and Caddy, which takes care of the HTTPS certificate.'],
      railway: ['Comes back by itself', 'Railway checks /health and restarts the container that stops answering.'],
      kernel: ['And if it does not fit', 'A kernel build is too big for GitHub’s machine. The workflow frees disk space and creates 8 GB of swap first.'],
    },
  },
  catalogo: {
    titulo: '{n} in 1',
    texto: 'All my projects on a single cartridge. Pick a tool to see where I have used it.',
    filtro: 'Filter by tool',
    conta: '{n} projects',
    contaUm: '1 project',
    com: 'with {f}',
    limpar: 'See all',
    mais: 'Show all {n} projects',
    fechado: 'closed source',
    site: 'Website',
    codigo: 'Code',
    apk: 'APK',
    de: 'for {nome}',
    estudando: 'Studying now',
  },
  sobre: {
    titulo: 'Player 1',
    textos: [
      'My focus is the path between code and production: CI/CD pipelines, containers, Linux servers and cloud services. I come from development (Android, back end and web), so I understand what I am putting online.',
      'My first repository is a WhatsApp bot, from August 2022. After that came Android apps, websites, games and even phone kernels.',
    ],
  },
  contato: {
    titulo: 'Player 2, press start.',
    texto: 'A role, a project or some infrastructure: write to me.',
    copiar: 'Copy email',
    copiado: 'Email copied',
  },
  rodape: {
    lugar: 'Manaus, Brazil',
    lema: ['Winners', 'test their', 'backups'],
    cena: 'The cabinets are 3D, made in Blender. The game, the lettering and the sound are pure code.',
    programa: 'See how it was made',
    fonte: 'Source of this site',
    letras: 'Typefaces: Anybody and Archivo',
    topo: 'Back to top',
  },
  jogo: {
    nome: 'PLANTÃO',
    lema: ['KEEP THE SYSTEMS UP', 'UNTIL 06:00'],
    aperte: 'PRESS START',
    toque: 'TAP TO PLAY',
    dono: '© 2026 MATHEUS SILVA',
    placar: ['RESPONSE', 'TIMES'],
    placarPe: ['TIMED JUST NOW', 'FROM YOUR BROWSER'],
    mudo: 'NO ANSWER',
    horas: ['BUGS IN PRODUCTION', 'TRAFFIC SPIKE', 'MEMORY LEAK', 'THE SITE WENT VIRAL', 'EVERYTHING AT ONCE', 'FRIDAY DEPLOY'],
    sexta: 'FRIDAY',
    continua: 'CONTINUE?',
    real: 'IN REAL LIFE',
    fim: 'SHIFT OVER',
    bomdia: 'GOOD MORNING!',
    passou: 'THE SYSTEMS STAYED UP',
    conta: ['UPTIME', 'BUGS FIXED', 'SYSTEMS UP', 'SCORE'],
    assine: ['YOU MADE THE BOARD', 'SIGN WITH 3 LETTERS'],
    melhores: ['BEST', 'SHIFTS'],
    pausa: 'PAUSED',
    dicas: [['ARROW KEYS TO MOVE', 'SPACE SHOOTS, X ROLLBACK'], ['DRAG ON THE SCREEN', 'BLUE BUTTON: ROLLBACK']],
  },
  perdido: { titulo: 'Game over', texto: 'This page does not exist or has moved.', volta: 'Continue from the start' },
};

export const TEXTOS = { pt, en };
