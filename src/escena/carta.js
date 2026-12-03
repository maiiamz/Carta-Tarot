// =====================================================================
//  CARTA — flota, sigue al mouse y se quema (uQuema de 0 a 1)
// =====================================================================
import * as THREE from "three";
import { RUTAS, CARTA } from "../config.js";
import { VERTEX, CARTA_FRAGMENT } from "./shaders.js";
import { cargarTextura, placeholderCarta } from "./texturas.js";

export function crearCarta(escena) {
  const grupo = new THREE.Group();
  grupo.position.set(CARTA.posicion.x, CARTA.posicion.y, CARTA.posicion.z);
  escena.add(grupo);

  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: CARTA_FRAGMENT,
    uniforms: {
      uMapa: { value: null },
      uQuema: { value: 0 },                       // la transición (GSAP) lo lleva de 0 a 1
      uTiempo: { value: 0 },
      uReverso: { value: new THREE.Color("#2a0604") },
    },
    side: THREE.DoubleSide,
    transparent: true,
  });

  const malla = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
  malla.visible = false;                          // se muestra cuando carga la imagen
  grupo.add(malla);

  cargarTextura(RUTAS.carta, placeholderCarta, (textura) => {
    material.uniforms.uMapa.value = textura;
    const proporcion = textura.image.width / textura.image.height;   // respeta la proporción de tu imagen
    malla.scale.set(CARTA.altura * proporcion, CARTA.altura, 1);
    malla.visible = true;
  });

  function actualizar(tiempo, mouse) {
    material.uniforms.uTiempo.value = tiempo;

    // Flota y gira siguiendo al mouse
    grupo.position.y = CARTA.posicion.y + Math.sin(tiempo * 1.2) * 0.06;
    grupo.rotation.x = THREE.MathUtils.degToRad(-mouse.y * CARTA.giro.x);
    grupo.rotation.y = THREE.MathUtils.degToRad(mouse.x * CARTA.giro.y);
  }

  return {
    uniforms: material.uniforms,
    actualizar,
    ocultar: () => { grupo.visible = false; },
  };
}