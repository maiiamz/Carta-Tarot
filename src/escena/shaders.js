// =====================================================================
//  SHADERS (GLSL) — el fuego y la carta que se quema
// =====================================================================

// Ruido: da la forma irregular a las llamas y a la quemadura
const RUIDO = /* glsl */`
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }
`;

export const VERTEX = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Fuego: llamas que suben. uAltura controla qué tan alto llegan.
export const FUEGO_FRAGMENT = /* glsl */`
  uniform float uTiempo;
  uniform float uAltura;
  uniform float uIntensidad;
  uniform float uAspecto;
  uniform float uOrillas;     // 1 = las orillas se desvanecen (llamas del escenario)
  uniform float uSemilla;
  varying vec2 vUv;

  ${RUIDO}

  void main() {
    vec2 uv = vUv;
    if (uv.y > uAltura * 1.35 + 0.25) discard;        // arriba de las llamas: no calcular nada (rendimiento)
    vec2 p = vec2(uv.x * uAspecto * 2.4 + uSemilla, uv.y * 2.0);

    float n1 = fbm(p + vec2(0.0, -uTiempo * 1.3));
    float n2 = fbm(p * 1.9 + vec2(uTiempo * 0.25, -uTiempo * 2.4));

    float turbulencia = (n1 * 0.6 + n2 * 0.4 - 0.45) * 0.55 * (0.7 + uAltura);
    float forma = uAltura - uv.y + turbulencia;

    float orilla = smoothstep(0.0, 0.3, uv.x) * smoothstep(1.0, 0.7, uv.x);
    forma *= mix(1.0, orilla, uOrillas);

    float llama = clamp(forma * 3.2, 0.0, 1.0);
    if (llama <= 0.002) discard;

    // Color: rojo oscuro → naranja → amarillo → casi blanco
    float t = clamp(llama * (0.55 + 0.6 * n2), 0.0, 1.0);
    vec3 col = mix(vec3(0.30, 0.01, 0.0), vec3(0.95, 0.16, 0.02), smoothstep(0.0, 0.35, t));
    col = mix(col, vec3(1.0, 0.55, 0.10), smoothstep(0.35, 0.7, t));
    col = mix(col, vec3(1.0, 0.92, 0.65), smoothstep(0.78, 1.0, t) * 0.85);

    gl_FragColor = vec4(col * uIntensidad, smoothstep(0.0, 0.18, llama));
  }
`;

// Carta: se quema desde las orillas con un borde encendido. uQuema va de 0 a 1.
export const CARTA_FRAGMENT = /* glsl */`
  uniform sampler2D uMapa;
  uniform float uQuema;
  uniform float uTiempo;
  uniform vec3 uReverso;
  varying vec2 vUv;

  ${RUIDO}

  void main() {
    vec4 frente = texture2D(uMapa, vUv);
    if (frente.a < 0.05) discard;                                            // ← PNG: lo transparente no se dibuja
    vec4 tex = gl_FrontFacing ? frente : vec4(uReverso, frente.a);           // ← PNG: el reverso usa la misma silueta

    float orilla = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));   // 0 en la orilla, 0.5 al centro
    float n = fbm(vUv * 6.0 + vec2(0.0, uTiempo * 0.05));
    float puntaje = orilla * 2.0 * 0.62 + n * 0.38;

    float limite = uQuema * 1.08;
    if (puntaje < limite) discard;                                           // esta parte ya se quemó

    float quemando = step(0.001, uQuema);
    float brillo = (1.0 - smoothstep(limite, limite + 0.045, puntaje)) * quemando;     // borde encendido
    float chamuscado = (1.0 - smoothstep(limite, limite + 0.16, puntaje)) * quemando;  // zona negra

    vec3 col = tex.rgb * (1.0 - chamuscado * 0.85);
    col = mix(col, vec3(1.0, 0.45, 0.05), brillo);
    col += brillo * vec3(0.8, 0.3, 0.0);

    gl_FragColor = vec4(col, tex.a);                                         // ← PNG: respeta la transparencia
  }
`;