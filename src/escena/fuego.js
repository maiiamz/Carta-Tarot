// =====================================================================
//  FUEGO — capa que cubre la pantalla (encima de la escena) + brasas
// =====================================================================
import * as THREE from "three";
import { FUEGO } from "../config.js";
import { VERTEX, FUEGO_FRAGMENT } from "./shaders.js";
import { alRedimensionar } from "./base.js";

// Material de fuego reutilizable (también lo usa el concierto)
export function crearMaterialFuego({ orillas = 0, semilla = 0, aditivo = false } = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FUEGO_FRAGMENT,
    uniforms: {
      uTiempo: { value: 0 },
      uAltura: { value: FUEGO.postal },
      uIntensidad: { value: 1 },
      uAspecto: { value: window.innerWidth / window.innerHeight },
      uOrillas: { value: orillas },
      uSemilla: { value: semilla },
    },
    transparent: true,
    depthWrite: false,
    depthTest: aditivo,
    blending: aditivo ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
}

export function crearFuego() {
  // Escena aparte con cámara ortográfica: un plano que siempre cubre toda la pantalla
  const escena = new THREE.Scene();
  const camara = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const material = crearMaterialFuego();
  escena.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));

  alRedimensionar((ancho, alto) => {
    material.uniforms.uAspecto.value = ancho / alto;
  });

  // Brasas que suben
  const CANTIDAD = 140;
  const posiciones = new Float32Array(CANTIDAD * 3);
  const brasas = [];
  for (let i = 0; i < CANTIDAD; i++) {
    brasas.push({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, velocidad: 0.12 + Math.random() * 0.35, fase: Math.random() * 6 });
  }
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute("position", new THREE.BufferAttribute(posiciones, 3));
  escena.add(new THREE.Points(geometria, new THREE.PointsMaterial({
    color: "#ff8a2a",
    size: 3,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })));

  function actualizar(dt, tiempo) {
    material.uniforms.uTiempo.value = tiempo;

    brasas.forEach((b, i) => {
      b.y += b.velocidad * dt;
      b.x += Math.sin(tiempo * 2 + b.fase) * 0.0015;
      if (b.y > 1.1) {
        b.y = -1.05;
        b.x = Math.random() * 2 - 1;
      }
      posiciones[i * 3] = b.x;
      posiciones[i * 3 + 1] = b.y;
    });
    geometria.attributes.position.needsUpdate = true;
  }

  // Qué tan fuerte está el fuego (0 a 1): lo usa el sonido
  function nivel() {
    return THREE.MathUtils.clamp(material.uniforms.uAltura.value / 1.2, 0.15, 1);
  }

  return { escena, camara, uniforms: material.uniforms, actualizar, nivel };
}