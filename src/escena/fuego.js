// =====================================================================
//  FUEGO — capa que cubre la pantalla (encima de la escena) + brasas
//  Durante el concierto, avivar() lo hace crecer con tu racha de perfectos
//  y estallido() le da un golpe de brillo en cada hito.
// =====================================================================
import * as THREE from "three";
import gsap from "gsap";
import { FUEGO, CALOR } from "../config.js";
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
  const materialBrasas = new THREE.PointsMaterial({
    color: "#ff8a2a",
    size: 3,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  escena.add(new THREE.Points(geometria, materialBrasas));


  // ---------------------------------------------------------------- calor (racha de perfectos)
  // nivelCalor: 0 = fuego normal del concierto, 1 = fuego al máximo
  let nivelCalor = 0;
  let calorSuave = 0;               // para que las brasas aceleren poco a poco

  const alturaPara = (nivel) => gsap.utils.interpolate(FUEGO.concierto, CALOR.fuegoAltura, nivel);
  const intensidadPara = (nivel) => gsap.utils.interpolate(1, CALOR.fuegoIntensidad, nivel);

  // Sube o baja el fuego a un nivel (0 a 1)
  function avivar(nivel, duracion = 0.6) {
    nivelCalor = nivel;
    const ease = nivel > 0 ? "power2.out" : "power2.inOut";    // sube rápido, se apaga suave
    gsap.to(material.uniforms.uAltura, { value: alturaPara(nivel), duration: duracion, ease, overwrite: true });
    gsap.to(material.uniforms.uIntensidad, { value: intensidadPara(nivel), duration: duracion, ease, overwrite: true });
  }

  // Golpe de brillo: el fuego salta y regresa a su nivel actual
  function estallido() {
    gsap.fromTo(material.uniforms.uAltura,
      { value: alturaPara(nivelCalor) + 0.35 },
      { value: alturaPara(nivelCalor), duration: 1.2, ease: "power3.out", overwrite: true });
    gsap.fromTo(material.uniforms.uIntensidad,
      { value: CALOR.fuegoIntensidad + 0.6 },
      { value: intensidadPara(nivelCalor), duration: 1.2, ease: "power3.out", overwrite: true });
  }


  // ---------------------------------------------------------------- cada cuadro
  function actualizar(dt, tiempo) {
    material.uniforms.uTiempo.value = tiempo;

    // Con más calor, las brasas suben más rápido y brillan más
    calorSuave += (nivelCalor - calorSuave) * 0.05;
    const aceleracion = 1 + calorSuave * 2;
    materialBrasas.opacity = 0.85 + calorSuave * 0.15;
    materialBrasas.size = 3 + calorSuave * 2;

    brasas.forEach((b, i) => {
      b.y += b.velocidad * aceleracion * dt;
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

  return { escena, camara, uniforms: material.uniforms, actualizar, nivel, avivar, estallido };
}