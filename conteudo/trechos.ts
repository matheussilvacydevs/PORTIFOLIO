// Trechos copiados dos repositórios públicos. `faixas` são as linhas de cada pedaço no arquivo original.

export type Trecho = { id: string; repo: string; arquivo: string; ling: string; faixas: readonly (readonly [number, number])[]; texto: string };

export const TRECHOS: readonly Trecho[] = [
  {
    "id": "publicar",
    "repo": "DevzPlayer/celestia-publisher",
    "arquivo": ".github/workflows/publicar.yml",
    "ling": "yaml",
    "faixas": [
      [
        35,
        59
      ]
    ],
    "texto": "- name: Ver se a versão já está no npm\n  id: versao\n  run: |\n    NOME=$(node -p \"require('./package.json').name\")\n    VERSAO=$(node -p \"require('./package.json').version\")\n    echo \"versao=$VERSAO\" >> \"$GITHUB_OUTPUT\"\n    if npm view \"$NOME@$VERSAO\" version >/dev/null 2>&1; then\n      echo \"$NOME@$VERSAO já publicado, nada a fazer.\"\n      echo \"publicar=false\" >> \"$GITHUB_OUTPUT\"\n    else\n      echo \"$NOME@$VERSAO ainda não está no npm, vou publicar.\"\n      echo \"publicar=true\" >> \"$GITHUB_OUTPUT\"\n    fi\n\n- name: Instalar dependências\n  if: steps.versao.outputs.publicar == 'true'\n  run: npm ci --ignore-scripts\n\n- name: Build\n  if: steps.versao.outputs.publicar == 'true'\n  run: npm run build\n\n- name: Testes\n  if: steps.versao.outputs.publicar == 'true'\n  run: npm test"
  },
  {
    "id": "dockerfile",
    "repo": "matheussilvacydevs/zapdesk",
    "arquivo": "Dockerfile",
    "ling": "docker",
    "faixas": [
      [
        1,
        13
      ]
    ],
    "texto": "FROM node:24-slim\nWORKDIR /app\nRUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*\nCOPY package.json package-lock.json ./\nCOPY prisma ./prisma\nRUN npm ci --include=dev\nCOPY . .\n# APP_MODE=worker => só WhatsApp + tempo real (painel na Vercel); sem build do Next\nARG APP_MODE=full\nENV APP_MODE=$APP_MODE\nRUN if [ \"$APP_MODE\" != \"worker\" ]; then npx next build; fi\nENV NODE_ENV=production STORAGE_DIR=/data\nEXPOSE 3000"
  },
  {
    "id": "compose",
    "repo": "matheussilvacydevs/zapdesk",
    "arquivo": "deploy/worker/docker-compose.yml",
    "ling": "yaml",
    "faixas": [
      [
        3,
        9
      ],
      [
        20,
        30
      ]
    ],
    "texto": "services:\n  worker:\n    build:\n      context: ../..\n      args:\n        APP_MODE: worker\n    restart: always\n…\n  # HTTPS automático (Let's Encrypt). Precisa das portas 80 e 443 livres e abertas no servidor.\n  caddy:\n    image: caddy:2\n    restart: always\n    depends_on: [worker]\n    ports:\n      - \"80:80\"\n      - \"443:443\"\n    command: caddy reverse-proxy --from ${WORKER_DOMAIN:?defina WORKER_DOMAIN no .env} --to worker:4000\n    volumes:\n      - caddy_data:/data"
  },
  {
    "id": "railway",
    "repo": "matheussilvacydevs/zapdesk",
    "arquivo": "railway.json",
    "ling": "json",
    "faixas": [
      [
        1,
        9
      ]
    ],
    "texto": "{\n  \"$schema\": \"https://railway.com/railway.schema.json\",\n  \"build\": { \"builder\": \"DOCKERFILE\", \"dockerfilePath\": \"Dockerfile\" },\n  \"deploy\": {\n    \"healthcheckPath\": \"/health\",\n    \"healthcheckTimeout\": 300,\n    \"restartPolicyType\": \"ON_FAILURE\"\n  }\n}"
  },
  {
    "id": "kernel",
    "repo": "matheussilvacydevs/SM-M556B_14_KERNEL-KERNELSU-NEXT",
    "arquivo": ".github/workflows/build-kernel.yml",
    "ling": "yaml",
    "faixas": [
      [
        16,
        26
      ],
      [
        35,
        42
      ]
    ],
    "texto": "# 1️⃣ LIMPEZA DE DISCO\n- name: Free Disk Space\n  uses: jlumbroso/free-disk-space@main\n  with:\n    tool-cache: true\n    android: true\n    dotnet: true\n    haskell: true\n    large-packages: true\n    docker-images: true\n    swap-storage: true\n\n# 3️⃣ SWAP\n- name: Setup Swap (8GB)\n  run: |\n    sudo fallocate -l 8G /swapfile\n    sudo chmod 600 /swapfile\n    sudo mkswap /swapfile\n    sudo swapon /swapfile\n    free -h"
  }
];
