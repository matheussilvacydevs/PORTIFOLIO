// O vidro do monitor: curva leve, linhas de varredura, brilho que vaza e borda escura, tudo num shader só.
import { ALT, LARG } from './motor.ts';

const VERTICE = 'attribute vec2 a; varying vec2 uv; void main() { uv = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }';

const PONTO = `
precision highp float;
uniform sampler2D tela;
uniform vec2 saida;
uniform float t;
uniform float liga;
varying vec2 uv;
const vec2 RES = vec2(${LARG}., ${ALT}.);

vec3 pega(vec2 p) {
  vec3 c = texture2D(tela, p).rgb;
  return c * c;
}

void main() {
  vec2 q = vec2(uv.x, 1. - uv.y) * 2. - 1.;
  q += q * q.yx * q.yx * vec2(.030, .022);
  q.y /= max(liga, .004);
  vec2 p = q * .5 + .5;
  vec2 borda = smoothstep(vec2(0.), vec2(3.) / saida, p) * smoothstep(vec2(0.), vec2(3.) / saida, 1. - p);
  float dentro = borda.x * borda.y;

  // cada ponto do jogo continua quadrado, sem serrilhar quando a escala não é inteira
  vec2 escala = max(saida / RES, 1.);
  vec2 px = p * RES - .5;
  vec2 i = floor(px);
  vec2 f = clamp((px - i - .5) * escala + .5, 0., 1.);
  vec3 cor = pega((i + f + .5) / RES);

  // o fósforo claro vaza para os vizinhos
  vec3 halo = vec3(0.);
  for (int k = 0; k < 8; k++) {
    float a = float(k) * .7854;
    vec2 d = vec2(cos(a), sin(a)) / RES;
    halo += pega(p + d * 1.6) * .75 + pega(p + d * 4.2) * .5;
  }
  cor += halo * .042;

  float linhas = smoothstep(1.7, 3.2, escala.y) * .34;
  float onda = .5 + .5 * cos((p.y * RES.y - .5) * 6.28318);
  float luz = max(cor.r, max(cor.g, cor.b));
  cor *= 1. - linhas * (1. - onda) * (1. - luz * .55) + linhas * .3;
  float m = mod(gl_FragCoord.x, 3.);
  cor *= mix(vec3(1.), vec3(m < 1. ? 1.12 : .94, m >= 1. && m < 2. ? 1.12 : .94, m >= 2. ? 1.12 : .94), linhas * 1.6);

  vec2 v = p * (1. - p);
  cor *= pow(clamp(v.x * v.y * 18., 0., 1.), .16);
  cor *= 1. + .012 * sin(t * 11. + p.y * 5.);
  cor = mix(vec3(liga < .98 ? .9 : 0.), cor, clamp(liga * 1.4, 0., 1.)) * dentro;
  // reflexo do salão no vidro
  cor += vec3(.55, .5, 1.) * .012 * smoothstep(.35, 0., abs(uv.x * .7 + uv.y - 1.28));
  gl_FragColor = vec4(sqrt(cor), 1.);
}`;

export type Tubo = { mostra(fonte: HTMLCanvasElement, t: number, liga?: number): void; mede(w: number, h: number): void; solta(): void };

/** Sem WebGL, a tela aparece do mesmo jeito, só que lisa. */
function liso(cv: HTMLCanvasElement): Tubo {
  const c = cv.getContext('2d');
  return {
    mostra(fonte) {
      if (!c) return;
      c.imageSmoothingEnabled = false;
      c.drawImage(fonte, 0, 0, cv.width, cv.height);
    },
    mede(w, h) {
      cv.width = w;
      cv.height = h;
    },
    solta() {},
  };
}

export function tubo(cv: HTMLCanvasElement): Tubo {
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return liso(cv);
  let onde: Record<string, WebGLUniformLocation | null> = {};
  let pronto = false;
  const monta = () => {
    const parte = (tipo: number, texto: string) => {
      const s = gl.createShader(tipo) as WebGLShader;
      gl.shaderSource(s, texto);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
      return s;
    };
    const prog = gl.createProgram() as WebGLProgram;
    gl.attachShader(prog, parte(gl.VERTEX_SHADER, VERTICE));
    gl.attachShader(prog, parte(gl.FRAGMENT_SHADER, PONTO));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    onde = Object.fromEntries(['saida', 't', 'liga'].map((n) => [n, gl.getUniformLocation(prog, n)]));
    pronto = true;
  };
  const perdeu = (e: Event) => {
    e.preventDefault();
    pronto = false;
  };
  monta();
  cv.addEventListener('webglcontextlost', perdeu);
  cv.addEventListener('webglcontextrestored', monta);
  return {
    mostra(fonte, t, liga = 1) {
      if (!pronto) return;
      gl.viewport(0, 0, cv.width, cv.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, fonte);
      gl.uniform2f(onde.saida, cv.width, cv.height);
      gl.uniform1f(onde.t, t % 1000);
      gl.uniform1f(onde.liga, liga);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    mede(w, h) {
      if (cv.width !== w) cv.width = w;
      if (cv.height !== h) cv.height = h;
    },
    solta() {
      cv.removeEventListener('webglcontextlost', perdeu);
      cv.removeEventListener('webglcontextrestored', monta);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
