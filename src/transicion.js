// =====================================================================
//  TRANSICIÓN — Postal → Entrar → (scroll) quemar la carta → caer al concierto
//
//  1. Entrar: la postal se desvanece y aparece la pista "Haz scroll"
//  2. Scroll: TÚ quemas la carta. El scroll mueve el progreso de una
//     timeline de GSAP pausada (puedes ir y regresar)
//  3. Cuando el fuego cubre toda la pantalla, sigue sola otra timeline:
//     detrás del fuego aparece el concierto y la cámara cae en el slam
// =====================================================================
import gsap from "gsap";
import { FUEGO, CAMARA_SLAM, ANIMACION, SCROLL } from "./config.js";

export function crearTransicion({ postal, pista, barra, carta, fuego, concierto, camaraEstado, alTerminar }) {
  let fase = "postal";            // postal → quemando → cayendo → concierto
  let objetivo = 0;               // a dónde quiere llegar tu scroll (0 a 1)
  let actual = 0;                 // progreso suavizado (lo que se ve)

  gsap.set(pista, { autoAlpha: 0 });


  // ---------------------------------------------------------------- 2. LA QUEMA (la controla el scroll)
  // Timeline pausada: no corre sola, el scroll decide en qué punto está
  const quema = gsap.timeline({ paused: true });
  quema
    // La carta se quema, el fuego crece y la cámara se acerca
    .to(carta.uniforms.uQuema, { value: 1, duration: ANIMACION.quemaCarta.duracion, ease: ANIMACION.quemaCarta.ease }, 0)
    .to(fuego.uniforms.uAltura, { value: 0.5, duration: ANIMACION.quemaCarta.duracion, ease: "sine.inOut" }, 0)
    .to(camaraEstado, { z: camaraEstado.z - 1.2, duration: ANIMACION.quemaCarta.duracion, ease: "power1.in" }, 0)

    // El fuego cubre toda la pantalla
    .fromTo(fuego.uniforms.uAltura,
      { value: 0.5 },
      { value: FUEGO.cubre, duration: ANIMACION.fuegoCubre.duracion, ease: ANIMACION.fuegoCubre.ease, immediateRender: false })
    .to(fuego.uniforms.uIntensidad, { value: 1.25, duration: ANIMACION.fuegoCubre.duracion, ease: "power2.in" }, "<");


  // ---------------------------------------------------------------- 3. LA CAÍDA (automática)
  function caer() {
    fase = "cayendo";
    gsap.to(pista, { autoAlpha: 0, duration: 0.4, ease: "power1.out" });

    gsap.timeline({ onComplete: () => { fase = "concierto"; alTerminar(); } })
      // Cambio escondido detrás del fuego (misma escena: solo se mueve la cámara)
      .add(() => {
        carta.ocultar();
        concierto.mostrar();
        gsap.set(camaraEstado, { ...CAMARA_SLAM, y: CAMARA_SLAM.y + 3, z: CAMARA_SLAM.z + 4 });   // arriba y atrás del público
      })
      // El fuego baja y la cámara "cae" en medio del slam
      .to(fuego.uniforms.uAltura, { value: FUEGO.concierto, duration: ANIMACION.fuegoBaja.duracion, ease: ANIMACION.fuegoBaja.ease }, "+=0.35")
      .to(fuego.uniforms.uIntensidad, { value: 1, duration: ANIMACION.fuegoBaja.duracion, ease: "power1.out" }, "<")
      .to(camaraEstado, { ...CAMARA_SLAM, duration: 3, ease: "power3.out" }, "<");
  }


  // ---------------------------------------------------------------- 1. ENTRAR
  function entrar() {
    if (fase !== "postal") return;
    fase = "quemando";
    gsap.to(postal, { autoAlpha: 0, duration: 0.5, ease: "power1.out" });
    gsap.fromTo(pista, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.4, ease: "power2.out" });
  }


  // ---------------------------------------------------------------- entradas: rueda, flechas y dedo
  function avanzar(cantidad) {
    if (fase !== "quemando") return;
    objetivo = gsap.utils.clamp(0, 1, objetivo + cantidad);
  }

  window.addEventListener("wheel", (evento) => {
    const pixeles = evento.deltaMode === 1 ? evento.deltaY * 16 : evento.deltaY;   // Firefox a veces mide en líneas
    avanzar(pixeles * SCROLL.rueda);
  }, { passive: true });

  window.addEventListener("keydown", (evento) => {
    if (fase !== "quemando") return;
    if (evento.key === "ArrowDown" || evento.key === "PageDown") {
      evento.preventDefault();
      avanzar(SCROLL.tecla);
    }
    if (evento.key === "ArrowUp" || evento.key === "PageUp") {
      evento.preventDefault();
      avanzar(-SCROLL.tecla);
    }
  });

  let dedoY = null;
  window.addEventListener("touchstart", (evento) => { dedoY = evento.touches[0].clientY; }, { passive: true });
  window.addEventListener("touchmove", (evento) => {
    if (dedoY === null) return;
    const y = evento.touches[0].clientY;
    avanzar((dedoY - y) * SCROLL.tactil);
    dedoY = y;
  }, { passive: true });
  window.addEventListener("touchend", () => { dedoY = null; });


  // ---------------------------------------------------------------- cada cuadro
  function actualizar() {
    if (fase !== "quemando") return;

    actual += (objetivo - actual) * SCROLL.suavizado;          // la carta alcanza a tu scroll poco a poco
    if (Math.abs(objetivo - actual) < 0.0005) actual = objetivo;

    quema.progress(actual);                                     // el scroll mueve la timeline
    barra.style.transform = `scaleX(${actual})`;

    if (actual >= 0.999) caer();                                // ya se quemó toda: caemos al concierto
  }

  return { entrar, actualizar };
}