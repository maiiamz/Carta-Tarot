// =====================================================================
//  CONFIG — todo lo que vas a querer cambiar está en este archivo
// =====================================================================

// Archivos dentro de public/
// Archivos dentro de public/
export const RUTAS = {
  carta: "/img/tarot.png",            // tu carta (una sola capa)
  musica: "/audio/blind-korn.mp3",        // Blind — Korn (.mp3 o .m4a, nunca .wav)
};

// Paleta del sistema visual (la misma en CSS: src/estilos/main.css)
export const COLORES = {
  negro: "#050303",
  niebla: "#0a0302",
  rojo: "#e01a0a",
  naranja: "#ff6a1a",
  hueso: "#efe4d2",
};

// ---------------------------------------------------------------- momento 1: postal
export const CARTA = {
  altura: 2.0,                        // alto de la carta en unidades 3D
  posicion: { x: 0, y: 1.85, z: 10 },
  giro: { x: 16, y: 24 },             // grados que gira siguiendo al mouse
};

export const CAMARA_INICIO = {
  x: 0, y: 1.7, z: 14,                // dónde está la cámara
  mx: 0, my: 1.7, mz: 10,             // a dónde mira
};

// ---------------------------------------------------------------- momento 3: el concierto
// Dónde queda la cámara: en medio del público, mirando al escenario
export const CAMARA_SLAM = {
  x: 0, y: 2.25, z: 3.5,
  mx: 0, my: 2.1, mz: -8,
};

// El ritmo del slam — Blind (Korn), alrededor de 92 bpm
//   inicioCancion → segundo del mp3 donde empieza a sonar (0 = desde el principio)
//   finCancion    → segundo del mp3 donde termina el concierto (null = hasta el final)
//   bpm           → tempo de la canción
//   desfase       → segundos desde inicioCancion hasta el primer golpe del slam
//   cadaCuantos   → 1 = un golpe en cada tiempo, 2 = cada dos tiempos (más fácil)
//   calibrar      → true = la consola (F12) dice en qué segundo presionas espacio.
//                   Úsalo para medir el desfase y los data-tiempo de la letra. Regrésalo a false al final.
//
//   OJO: el desfase y los data-tiempo de la letra se cuentan desde inicioCancion, no desde el 0 del mp3.
export const RITMO = {
  inicioCancion: 83, //minuto 1:23
  finCancion: 215, //minuto 3:35
  bpm: 92,
  desfase: 4.70,
  cadaCuantos: 2,
  calibrar: false,
  ventanaPerfecto: 0.08,              // segundos de margen para "Perfecto"
  ventanaBien: 0.17,                  // segundos de margen para "Bien"
  duracionSinMusica: 60,              // si todavía no hay canción, el concierto dura esto
};

// Altura del fuego en pantalla (1 = llega hasta arriba)
export const FUEGO = {
  postal: 0.12,                       // llamas bajas en la postal
  cubre: 2.3,                         // toda la pantalla en llamas
  concierto: 0.08,                    // apenas un borde de fuego durante el concierto
};

// Público (instancing: muchas personas con una sola geometría)
export const PUBLICO = {
  cantidad: 240,
  radioSlam: 3.4,                     // las personas dentro de este radio son el slam (te empujan)
  espacioLibre: 1.7,                  // nadie se para más cerca de la cámara que esto
};

// Animaciones (GSAP): duración en segundos y curva (ease) elegidas a propósito
export const ANIMACION = {
  quemaCarta: { duracion: 2.6, ease: "power2.in" },     // empieza lento y se acelera, como el fuego
  fuegoCubre: { duracion: 1.4, ease: "power3.in" },
  fuegoBaja: { duracion: 2.6, ease: "power2.out" },     // se calma poco a poco
  empujon: { duracion: 0.45, ease: "back.out(2.5)" },   // el golpe del slam: rebota
  tropiezo: { duracion: 0.9, ease: "elastic.out(1, 0.35)" },   // cuando fallas: te tambaleas
  estrofa: { duracion: 0.8, ease: "power3.out", escalonado: 0.18 },
  boleto: { duracion: 1.1, ease: "expo.out" },
};

// ---------------------------------------------------------------- momento 2: quemar la carta con scroll
//   rueda     → cuánto se quema por cada pixel de la rueda del mouse
//   tecla     → cuánto se quema con cada flecha ↓ (↑ regresa)
//   tactil    → cuánto se quema al deslizar el dedo (celular)
//   suavizado → 0 a 1: qué tan rápido alcanza la carta a tu scroll (más bajo = más suave)
export const SCROLL = {
  rueda: 0.0007,
  tecla: 0.08,
  tactil: 0.0025,
  suavizado: 0.08,
};

// ---------------------------------------------------------------- modelos 3D de la banda (public/models/)
// Si falta un archivo, aparece un placeholder low-poly en su lugar.
//   ruta     → el archivo .glb
//   musico   → quién lo sostiene ("guitarrista", "bajista"). null = va en el escenario
//   tamano   → medida del lado más largo del modelo, en unidades 3D (1 ≈ 1 metro)
//   posicion → si lo sostiene un músico, es relativa a él (y = altura de la cadera)
//              si va en el escenario, es la posición en la escena (el piso del escenario está en y = 1)
//   rotacion → grados en x, y, z para acomodarlo según cómo venga el modelo
export const MODELOS = {
  guitarra: {
    ruta: "/models/guitar.glb",
    musico: "guitarrista",
    tamano: 1.0,
    posicion: { x: 0.1, y: 0.9, z: 0.4 },
    rotacion: { x: 0, y: 0, z: 30 },
  },
  bajo: {
    ruta: "/models/bass.glb",
    musico: "bajista",
    tamano: 1.15,
    posicion: { x: 0.1, y: 0.9, z: 0.4 },
    rotacion: { x: 0, y: 0, z: 30 },
  },
  bateria: {
    ruta: "/models/drums.glb",
    musico: null,
    tamano: 1.8,
    posicion: { x: 0, y: 1, z: -10.9 },
    rotacion: { x: 0, y: 0, z: 0 },
  },
  amp: {
    ruta: "/models/amp.glb",
    musico: null,
    tamano: 1.4,
    posicion: { x: -4.3, y: 1, z: -11 },
    rotacion: { x: 0, y: 0, z: 0 },
  },
};