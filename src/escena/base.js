// =====================================================================
//  BASE — renderer, escena, cámara y tamaño de ventana
// =====================================================================
import * as THREE from "three";
import { COLORES, CAMARA_INICIO } from "../config.js";

const lienzo = document.getElementById("mt-lienzo");

export const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.autoClear = false;                     // dibujamos 2 capas: la escena y el fuego encima
renderer.setClearColor(COLORES.negro);

// Una sola escena: la carta y el escenario viven aquí juntos
export const escena = new THREE.Scene();
escena.fog = new THREE.Fog(COLORES.niebla, 10, 26);

export const camara = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);

// GSAP anima ESTE objeto (posición + punto al que mira). main.js lo aplica a la cámara.
export const camaraEstado = { ...CAMARA_INICIO };

// Otros archivos pueden pedir que se les avise cuando cambia el tamaño
const avisos = [];
export function alRedimensionar(funcion) {
  avisos.push(funcion);
}

window.addEventListener("resize", () => {
  const ancho = window.innerWidth;
  const alto = window.innerHeight;
  camara.aspect = ancho / alto;
  camara.updateProjectionMatrix();
  renderer.setSize(ancho, alto);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  avisos.forEach((funcion) => funcion(ancho, alto));
});