// =====================================================================
//  MAIN — junta todas las piezas y corre el loop de animación
//
//  Mapa del proyecto (para encontrar las cosas rápido):
//    config.js            → rutas, colores, cámaras, RITMO, SCROLL, MODELOS, animaciones
//    escena/base.js       → renderer, escena, cámara
//    escena/carta.js      → la carta (postal)
//    escena/fuego.js      → el fuego que cubre la pantalla
//    escena/concierto.js  → escenario, luces, banda, instrumentos (.glb) y público
//    escena/shaders.js    → GLSL del fuego y de la carta quemándose
//    transicion.js        → Postal → Entrar → scroll quema la carta → Concierto (GSAP)
//    ritmo.js             → el juego del slam, la letra y el boleto final
//    audio.js             → música, efectos y mute
// =====================================================================
import "./estilos/main.css";
import * as THREE from "three";
import { renderer, escena, camara, camaraEstado } from "./escena/base.js";
import { crearCarta } from "./escena/carta.js";
import { crearFuego } from "./escena/fuego.js";
import { crearConcierto } from "./escena/concierto.js";
import { crearTransicion } from "./transicion.js";
import { crearRitmo } from "./ritmo.js";
import { crearAudio } from "./audio.js";

const raiz = document.getElementById("mt");
const postal = document.getElementById("mt-postal");
const botonEntrar = document.getElementById("mt-entrar");
const pistaScroll = document.getElementById("mt-scroll");
const barraScroll = document.getElementById("mt-scroll-barra");

// El empujón del slam: GSAP lo mueve y se suma a la posición de la cámara
const empujon = { x: 0, y: 0, z: 0, rz: 0 };

// ---------------------------------------------------------------- piezas
const carta = crearCarta(escena);
const fuego = crearFuego();
const concierto = crearConcierto(escena);
const audio = crearAudio();
const ritmo = crearRitmo({ audio, concierto, empujon });

const transicion = crearTransicion({
  postal,
  pista: pistaScroll,
  barra: barraScroll,
  carta,
  fuego,
  concierto,
  camaraEstado,
  alTerminar: () => {
    raiz.classList.add("is-concierto");
    ritmo.empezar();
  },
});

// ---------------------------------------------------------------- Entrar (clic o Enter)
let entro = false;
function alEntrar() {
  if (entro) return;
  entro = true;
  audio.iniciar();              // el clic desbloquea el audio
  transicion.entrar();          // ahora el scroll quema la carta
}

botonEntrar.addEventListener("click", alEntrar);
window.addEventListener("keydown", (evento) => {
  if (evento.key === "Enter") alEntrar();
});

// ---------------------------------------------------------------- mouse
const mouse = { x: 0, y: 0 };            // -1 a 1
const mouseSuave = { x: 0, y: 0 };

window.addEventListener("pointermove", (evento) => {
  mouse.x = (evento.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(evento.clientY / window.innerHeight) * 2 + 1;
});

// ---------------------------------------------------------------- loop
const objetivo = new THREE.Vector3();
let anterior = performance.now();
let tiempo = 0;

function animar(ahora) {
  const dt = Math.min((ahora - anterior) / 1000, 0.1);
  anterior = ahora;
  tiempo += dt;

  // Mouse suavizado (lerp)
  mouseSuave.x += (mouse.x - mouseSuave.x) * 0.07;
  mouseSuave.y += (mouse.y - mouseSuave.y) * 0.07;

  // El scroll mueve la quema de la carta
  transicion.actualizar();

  // Cámara = posición de GSAP + empujón del slam + un poco de mouse
  camara.position.set(
    camaraEstado.x + empujon.x + mouseSuave.x * 0.35,
    camaraEstado.y + empujon.y + mouseSuave.y * 0.2,
    camaraEstado.z + empujon.z
  );
  objetivo.set(camaraEstado.mx + mouseSuave.x * 0.8, camaraEstado.my, camaraEstado.mz);
  camara.lookAt(objetivo);
  camara.rotateZ(empujon.rz);

  const musica = ritmo.actualizar(tiempo);          // fase y pulso del ritmo
  carta.actualizar(tiempo, mouseSuave);
  concierto.actualizar(dt, tiempo, musica, camara);
  fuego.actualizar(dt, tiempo);
  audio.actualizar(fuego.nivel(), dt);

  // Dibujar: la escena y encima el fuego
  renderer.clear();
  renderer.render(escena, camara);
  renderer.clearDepth();
  renderer.render(fuego.escena, fuego.camara);

  requestAnimationFrame(animar);
}

requestAnimationFrame(animar);