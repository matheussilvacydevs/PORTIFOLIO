// Um buraco negro de Schwarzschild com um disco de gás em volta, visto por uma câmera.
//
//   1. De cada ponto da imagem sai um raio de luz para trás, em direção ao buraco. A gravidade
//      curva o caminho dele, e o programa guarda onde o raio atravessa o disco.
//   2. Esses caminhos não mudam de um quadro para o outro, então são calculados uma vez só.
//   3. Em cada quadro o gás gira, a luz é somada ao longo dos raios e vira cor.
//
// A unidade de distância é o raio do horizonte: r = 1 é o ponto sem volta.
//
//   gcc -O3 -march=native -ffast-math -o buraco buraco.c -lm -lpthread
//   ./buraco largura altura amostras elevacao inclinacao distancia campo dentro fora cx cy
//            segundos qps primeiro ultimo ganho > quadros.rgb

#include <math.h>
#include <pthread.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define FIOS 4        // threads
#define TRAVESSIAS 3  // quantas vezes um mesmo raio pode atravessar o disco
#define LINHAS 768    // tabela de ruído: uma linha por raio do disco...
#define COLUNAS 4096  // ...e uma coluna por ângulo
#define TONS 1024     // degraus da rampa de cor

typedef struct { double x, y, z; } vetor;

static vetor anda(vetor a, vetor b, double k) { return (vetor){a.x + b.x * k, a.y + b.y * k, a.z + b.z * k}; }
static double escalar(vetor a, vetor b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static vetor vetorial(vetor a, vetor b) { return (vetor){a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
static vetor unitario(vetor a) { double k = 1 / sqrt(escalar(a, a)); return (vetor){a.x * k, a.y * k, a.z * k}; }
static double limita(double v, double a, double b) { return v < a ? a : v > b ? b : v; }
static double suave(double t) { return t * t * (3 - 2 * t); }

// ---------- a cena ----------

static int W, H, SS;                          // tamanho da imagem e amostras por lado de cada ponto
static double centro_x, centro_y, escala;     // onde fica o buraco na imagem e o tamanho de um ponto
static double DENTRO, FORA;                   // bordas do disco
static vetor camera, frente, direita, cima;

static double CICLO, VOLTAS = 1.15;           // duração do laço, em segundos, e giros do gás nesse tempo
static double GANHO, agora;                   // brilho geral e instante do quadro

// ---------- 1. o caminho da luz ----------

typedef struct { float r, angulo, desvio; } travessia;

// O puxão que curva a luz. h2 é o momento angular do raio ao quadrado, que não muda no caminho.
static vetor puxao(vetor p, double h2) {
  double r2 = escalar(p, p), k = -1.5 * h2 / (r2 * r2 * sqrt(r2));
  return (vetor){p.x * k, p.y * k, p.z * k};
}

// Segue um raio (Runge-Kutta de quarta ordem) e devolve quantas vezes ele atravessou o disco.
static int segue(double sx, double sy, travessia *t) {
  vetor v = unitario(anda(anda(frente, direita, sx), cima, sy)), p = camera;
  vetor h = vetorial(p, v);
  double h2 = escalar(h, h);
  int n = 0;

  for (int passo = 0; passo < 4000 && n < TRAVESSIAS; passo++) {
    double r = sqrt(escalar(p, p));
    if (r < 1.0005) break;                     // passou do horizonte
    if (r > 40 && escalar(p, v) > 0) break;    // escapou
    double dt = limita(0.035 * (r - 0.75), 0.004, 0.35);  // perto do buraco, passos menores

    vetor v1 = v, a1 = puxao(p, h2);
    vetor v2 = anda(v, a1, dt / 2), a2 = puxao(anda(p, v1, dt / 2), h2);
    vetor v3 = anda(v, a2, dt / 2), a3 = puxao(anda(p, v2, dt / 2), h2);
    vetor v4 = anda(v, a3, dt), a4 = puxao(anda(p, v3, dt), h2);
    vetor q = {p.x + dt / 6 * (v1.x + 2 * v2.x + 2 * v3.x + v4.x),
               p.y + dt / 6 * (v1.y + 2 * v2.y + 2 * v3.y + v4.y),
               p.z + dt / 6 * (v1.z + 2 * v2.z + 2 * v3.z + v4.z)};
    vetor w = {v.x + dt / 6 * (a1.x + 2 * a2.x + 2 * a3.x + a4.x),
               v.y + dt / 6 * (a1.y + 2 * a2.y + 2 * a3.y + a4.y),
               v.z + dt / 6 * (a1.z + 2 * a2.z + 2 * a3.z + a4.z)};

    if ((p.y > 0) != (q.y > 0)) {              // cruzou o plano do disco
      double k = p.y / (p.y - q.y), x = p.x + (q.x - p.x) * k, z = p.z + (q.z - p.z) * k;
      double raio = sqrt(x * x + z * z);
      if (raio > DENTRO && raio < FORA) {
        // O gás vindo na nossa direção fica mais azul e mais forte (Doppler); perto do buraco a
        // luz perde energia para sair. "desvio" junta os dois efeitos.
        double b = fmin(sqrt(0.5 / (raio - 1)), 0.75);
        vetor gas = {-z / raio, 0, x / raio};
        double lado = -escalar(gas, unitario(v));
        double desvio = sqrt(1 - b * b) / (1 - b * lado) * sqrt(1 - 1 / raio);
        t[n++] = (travessia){raio, atan2(z, x), desvio};
      }
    }
    p = q;
    v = w;
  }
  return n;
}

// ---------- 2. o que fica guardado de cada raio ----------

typedef struct {
  uint16_t x;       // coluna da imagem
  uint8_t novo;     // é a primeira travessia deste raio
  uint8_t ordem;    // 0: imagem direta; 1 e 2: luz que contornou o buraco
  float linha;      // raio, já em linhas da tabela de ruído
  float angulo;     // em voltas
  float giro;       // voltas por segundo do gás neste raio
  float densidade;
  float brilho;
  float azul;       // 0: gás indo embora (rosa); 1: gás chegando (azul)
  float espessura;  // quanto ele esconde o que está atrás
} marca;

typedef struct { marca *m; int n, cabem; } fila;

static fila *filas;

static void traca(int y) {
  fila *f = &filas[y];
  travessia t[TRAVESSIAS];
  for (int x = 0; x < W * SS; x++) {
    double sx = ((x + 0.5) / SS - W * centro_x) * escala, sy = (H * centro_y - (y + 0.5) / SS) * escala;
    int n = segue(sx, sy, t);
    for (int i = 0; i < n; i++) {
      double r = t[i].r, desvio = t[i].desvio, d = (r - DENTRO) / (FORA - DENTRO);
      if (f->n == f->cabem) {
        f->cabem = f->cabem ? f->cabem * 2 : 1024;
        f->m = realloc(f->m, f->cabem * sizeof(marca));
      }
      f->m[f->n++] = (marca){
        .x = x / SS,
        .novo = i == 0,
        .ordem = i,
        .linha = log(r / DENTRO) / log(FORA / DENTRO) * (LINHAS - 1),
        .angulo = t[i].angulo / (2 * M_PI),
        .giro = VOLTAS / CICLO * pow(4.2 / r, 1.5),  // Kepler: quanto mais perto, mais rápido
        .densidade = pow(limita((r - DENTRO) / .45, 0, 1), .8) * pow(limita((1 - d) / .62, 0, 1), 1.5) * pow(r / DENTRO, -.62),
        .brilho = pow(DENTRO / r, .95) * pow(limita(desvio, 0, 3), 1.45),
        .azul = suave(limita((desvio - .62) / .5, 0, 1)),
        .espessura = limita(1.15 - d, 0, 1),
      };
    }
  }
}

// ---------- 3. um quadro ----------

static float *ruido[2];                // duas tabelas: uma entra enquanto a outra sai
static float cores[2][TONS + 1][3];    // rampas rosa e azul
static float *luz;                     // a imagem, ainda sem limite de brilho

static float le(const float *tabela, float linha, float angulo) {
  angulo = (angulo - floorf(angulo)) * COLUNAS;
  int x = (int)angulo, y = (int)linha;
  float ax = angulo - x, ay = linha - y;
  x &= COLUNAS - 1;
  int x2 = (x + 1) & (COLUNAS - 1), y2 = y < LINHAS - 1 ? y + 1 : y;
  const float *a = tabela + (size_t)y * COLUNAS, *b = tabela + (size_t)y2 * COLUNAS;
  return (a[x] * (1 - ax) + a[x2] * ax) * (1 - ay) + (b[x] * (1 - ax) + b[x2] * ax) * ay;
}

// O gás de dentro gira mais rápido que o de fora e, com o tempo, a textura viraria um borrão.
// Por isso são duas camadas defasadas de meio ciclo: cada uma some antes de esticar demais, e no
// fim do ciclo o quadro é igual ao primeiro.
static void pinta(int y) {
  float *linha = luz + (size_t)y * W * 3;
  memset(linha, 0, W * 3 * sizeof(float));
  double t0 = agora / CICLO - floor(agora / CICLO), t1 = t0 + .5;
  if (t1 >= 1) t1 -= 1;
  float p0 = 1 - fabs(2 * t0 - 1), p1 = 1 - fabs(2 * t1 - 1);
  float norma = 1 / sqrtf(p0 * p0 + p1 * p1), parte = 1.f / (SS * SS);

  for (int s = 0; s < SS; s++) {
    fila *f = &filas[y * SS + s];
    float passa = 1;                   // quanto da luz de trás ainda chega
    for (int i = 0; i < f->n; i++) {
      marca *m = f->m + i;
      if (m->novo) passa = 1;
      if (passa < .004f) continue;

      float n = 0;
      if (p0 > 0) n += p0 * le(ruido[0], m->linha, m->angulo - m->giro * (t0 - .5) * CICLO);
      if (p1 > 0) n += p1 * le(ruido[1], m->linha, m->angulo - m->giro * (t1 - .5) * CICLO);

      float gas = expf(.70f * n * norma) * m->densidade, brilho = gas * m->brilho;
      float tapa = 1 - expf(-2.2f * gas * m->espessura);
      if (m->ordem == 2) tapa *= .45f;
      int tom = (int)(fminf(.20f + .56f * logf(1 + 1.75f * brilho), 1) * TONS);
      float forca = (.25f + brilho * 1.15f) * tapa * passa * parte * GANHO;
      for (int c = 0; c < 3; c++)
        linha[m->x * 3 + c] += (cores[0][tom][c] * (1 - m->azul) + cores[1][tom][c] * m->azul) * forca;
      passa *= 1 - tapa;
    }
  }
}

// ---------- brilho espalhado, como numa lente ----------

static float *borra(const float *e, int w, int h, double sigma) {
  int r = (int)ceil(sigma * 3);
  float *k = malloc((r + 1) * sizeof(float)), total = 0;
  for (int i = 0; i <= r; i++) {
    k[i] = exp(-.5 * i * i / sigma / sigma);
    total += i ? 2 * k[i] : k[i];
  }
  for (int i = 0; i <= r; i++) k[i] /= total;

  float *a = calloc((size_t)w * h * 3, sizeof(float)), *b = calloc((size_t)w * h * 3, sizeof(float));
  for (int y = 0; y < h; y++)
    for (int x = 0; x < w; x++)
      for (int i = -r; i <= r; i++) {
        if (x + i < 0 || x + i >= w) continue;
        for (int c = 0; c < 3; c++) a[((size_t)y * w + x) * 3 + c] += e[((size_t)y * w + x + i) * 3 + c] * k[abs(i)];
      }
  for (int y = 0; y < h; y++)
    for (int i = -r; i <= r; i++) {
      if (y + i < 0 || y + i >= h) continue;
      for (int x = 0; x < w * 3; x++) b[(size_t)y * w * 3 + x] += a[(size_t)(y + i) * w * 3 + x] * k[abs(i)];
    }
  free(a);
  free(k);
  return b;
}

static float *reduz(const float *e, int d, int *w, int *h) {
  *w = W / d;
  *h = H / d;
  float *s = calloc((size_t)*w * *h * 3, sizeof(float));
  for (int y = 0; y < *h * d; y++)
    for (int x = 0; x < *w * d; x++)
      for (int c = 0; c < 3; c++) s[((y / d) * *w + x / d) * 3 + c] += e[((size_t)y * W + x) * 3 + c] / (d * d);
  return s;
}

static void espalha(const float *e, int w, int h, int d, float peso) {
  for (int y = 0; y < H; y++) {
    float v = limita((y + .5f) / d - .5f, 0, h - 1.001f);
    int y0 = (int)v;
    float ay = v - y0;
    for (int x = 0; x < W; x++) {
      float u = limita((x + .5f) / d - .5f, 0, w - 1.001f);
      int x0 = (int)u;
      float ax = u - x0;
      for (int c = 0; c < 3; c++) {
        const float *q = e + ((size_t)y0 * w + x0) * 3 + c;
        luz[((size_t)y * W + x) * 3 + c] +=
            peso * ((q[0] * (1 - ax) + q[3] * ax) * (1 - ay) + (q[w * 3] * (1 - ax) + q[w * 3 + 3] * ax) * ay);
      }
    }
  }
}

// Quanto maior a imagem, maior o borrão. Os dois mais largos são feitos numa cópia pequena.
static void clarao(void) {
  double k = W / 1440.;
  int w4, h4, w8, h8;
  float *e4 = reduz(luz, 4, &w4, &h4), *e8 = reduz(luz, 8, &w8, &h8);
  float *perto = borra(luz, W, H, 2.2 * k), *medio = borra(e4, w4, h4, 10 * k / 4), *longe = borra(e8, w8, h8, 40 * k / 8);
  for (size_t i = 0; i < (size_t)W * H * 3; i++) luz[i] += .16f * perto[i];
  espalha(medio, w4, h4, 4, .13f);
  espalha(longe, w8, h8, 8, .12f);
  free(e4); free(e8); free(perto); free(medio); free(longe);
}

// Traz o brilho para 0 a 255 sem estourar: o que passa do limite caminha para o branco.
static void revela(unsigned char *saida) {
  for (size_t i = 0; i < (size_t)W * H; i++) {
    float *p = luz + i * 3, maior = 1e-6f;
    for (int c = 0; c < 3; c++) {
      p[c] *= 1.18f;
      if (p[c] > maior) maior = p[c];
    }
    float nivel = 1 - expf(-maior), branco = limita((maior - 1.6f) / 3.2f, 0, 1) * .75f;
    for (int c = 0; c < 3; c++) {
      float v = p[c] / maior * nivel * (1 - branco) + nivel * branco;
      saida[i * 3 + c] = (unsigned char)(powf(limita(v, 0, 1), 1 / 2.2f) * 255 + .5f);
    }
  }
}

// ---------- divide as linhas entre as threads ----------

static void (*tarefa)(int);
static int proxima, ate;
static pthread_mutex_t trava = PTHREAD_MUTEX_INITIALIZER;

static void *trabalha(void *nada) {
  (void)nada;
  for (;;) {
    pthread_mutex_lock(&trava);
    int y = proxima++;
    pthread_mutex_unlock(&trava);
    if (y >= ate) return NULL;
    tarefa(y);
  }
}

static void reparte(void (*t)(int), int linhas) {
  pthread_t fio[FIOS];
  tarefa = t;
  ate = linhas;
  proxima = 0;
  for (int i = 0; i < FIOS; i++) pthread_create(&fio[i], NULL, trabalha, NULL);
  for (int i = 0; i < FIOS; i++) pthread_join(fio[i], NULL);
}

// ---------- cores, ruído e câmera ----------

static void rampa(double c[6][4], float saida[TONS + 1][3]) {
  for (int i = 0; i <= TONS; i++) {
    double t = i / (double)TONS;
    int j = 0;
    while (j < 4 && t > c[j + 1][0]) j++;
    double k = (t - c[j][0]) / (c[j + 1][0] - c[j][0]);
    for (int n = 0; n < 3; n++) saida[i][n] = c[j][n + 1] * (1 - k) + c[j + 1][n + 1] * k;
  }
}

static float *abre(const char *arquivo) {
  size_t n = (size_t)LINHAS * COLUNAS;
  float *t = malloc(n * sizeof(float));
  FILE *f = fopen(arquivo, "rb");
  if (!f || fread(t, sizeof(float), n, f) != n) {
    fprintf(stderr, "Falta o arquivo %s. Rode antes: python3 ruido.py\n", arquivo);
    exit(2);
  }
  fclose(f);
  return t;
}

static void aponta(double elevacao, double inclinacao, double distancia, double campo) {
  camera = (vetor){0, distancia * sin(elevacao), distancia * cos(elevacao)};
  frente = unitario((vetor){-camera.x, -camera.y, -camera.z});
  vetor lado = unitario(vetorial(frente, (vetor){0, 1, 0})), topo = vetorial(lado, frente);
  direita = anda((vetor){lado.x * cos(inclinacao), lado.y * cos(inclinacao), lado.z * cos(inclinacao)}, topo, sin(inclinacao));
  cima = vetorial(direita, frente);
  escala = campo / distancia / W;
}

int main(int n, char **a) {
  if (n < 17) {
    fprintf(stderr, "uso: %s largura altura amostras elevacao inclinacao distancia campo dentro fora cx cy "
                    "segundos qps primeiro ultimo ganho > quadros.rgb\n", a[0]);
    return 1;
  }
  W = atoi(a[1]); H = atoi(a[2]); SS = atoi(a[3]);
  DENTRO = atof(a[8]); FORA = atof(a[9]);
  centro_x = atof(a[10]); centro_y = atof(a[11]);
  CICLO = atof(a[12]);
  double qps = atof(a[13]);
  int primeiro = atoi(a[14]), ultimo = atoi(a[15]);
  GANHO = atof(a[16]);
  aponta(atof(a[4]) * M_PI / 180, atof(a[5]) * M_PI / 180, atof(a[6]), atof(a[7]));

  // brilho, vermelho, verde, azul
  double rosa[6][4] = {{0, .006, .001, .016}, {.18, .070, .006, .13}, {.40, .36, .035, .55}, {.62, .80, .22, .92}, {.82, 1, .70, .95}, {1, 1, .96, .96}};
  double azul[6][4] = {{0, .002, .002, .020}, {.18, .020, .016, .20}, {.40, .115, .075, .78}, {.62, .36, .30, 1}, {.82, .80, .80, 1}, {1, .98, .98, 1}};
  rampa(rosa, cores[0]);
  rampa(azul, cores[1]);
  ruido[0] = abre("ruido0.bin");
  ruido[1] = abre("ruido1.bin");

  filas = calloc((size_t)H * SS, sizeof(fila));
  luz = malloc((size_t)W * H * 3 * sizeof(float));
  unsigned char *saida = malloc((size_t)W * H * 3);

  reparte(traca, H * SS);
  for (int q = primeiro; q < ultimo; q++) {
    agora = q / qps;
    reparte(pinta, H);
    clarao();
    revela(saida);
    fwrite(saida, 1, (size_t)W * H * 3, stdout);
  }
  return 0;
}
