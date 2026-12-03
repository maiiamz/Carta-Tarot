//---------------------RITMO — el juego del slam--------------------------

import gsap from "gsap";
import { RITMO, ANIMACION, CALOR } from "./config.js";

export function crearRitmo({ audio, concierto, fuego, empujon }) {
  const contenedor = document.getElementById("mt-concierto");
  const aro = document.getElementById("mt-golpe-aro");
  const indicador = document.getElementById("mt-golpe");
  const veredicto = document.getElementById("mt-veredicto");
  const textoCombo = document.getElementById("mt-combo");
  const instruccion = document.getElementById("mt-instruccion");
  const letra = document.getElementById("mt-letra");
  const estrofas = [...document.querySelectorAll(".mt-estrofa")]
    .map((el) => ({ el, tiempo: Number(el.dataset.tiempo) }))
    .sort((a, b) => a.tiempo - b.tiempo);

  const boleto = document.getElementById("mt-boleto");
  const botonOtra = document.getElementById("mt-otra");
  const datos = {
    titulo: document.getElementById("mt-boleto-titulo"),
    perfectos: document.getElementById("mt-dato-perfectos"),
    bien: document.getElementById("mt-dato-bien"),
    fallos: document.getElementById("mt-dato-fallos"),
    combo: document.getElementById("mt-dato-combo"),
  };

  const segundosPorTiempo = 60 / RITMO.bpm;
  const segundosPorGolpe = segundosPorTiempo * RITMO.cadaCuantos;

  let activo = false;
  let estadisticas;
  let juzgados;               // golpes que ya se calificaron (para no contar dos veces)
  let ultimoRevisado;         // último golpe que revisamos por si nadie lo presionó
  let estrofaActual;
  let rachaPerfectos = 0;     // perfectos seguidos: aviva el fuego
  let marcasCalibrar = [];    // segundos en los que presionaste (modo calibrar)

  gsap.set(estrofas.map((e) => e.el), { autoAlpha: 0 });
  gsap.set(boleto, { autoAlpha: 0 });

  // El segundo exacto del concierto en el que cae el golpe número n
  function tiempoDelGolpe(n) {
    return RITMO.desfase + n * segundosPorGolpe;
  }


  // -----------------empezar----------------
  function empezar() {
    estadisticas = { perfectos: 0, bien: 0, fallos: 0, combo: 0, mejorCombo: 0 };
    juzgados = new Set();
    ultimoRevisado = -1;
    estrofaActual = -1;
    rachaPerfectos = 0;
    marcasCalibrar = [];
    textoCombo.textContent = "";
    gsap.set(estrofas.map((e) => e.el), { autoAlpha: 0 });
    calentar(0);

    activo = true;
    contenedor.classList.add("is-activo");
    contenedor.setAttribute("aria-hidden", "false");
    audio.empezarConcierto();

    gsap.fromTo(instruccion, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" });
    gsap.to(instruccion, { autoAlpha: 0, duration: 0.6, delay: RITMO.desfase + segundosPorGolpe * 4 });
  }


  // -------------- presionar (espacio o clic) ------------------------
  function presionar() {
    if (!activo) return;
    const t = audio.tiempoConcierto();

    // MODO CALIBRAR: la consola dice el segundo exacto y, después de varios, el bpm que vas marcando
    if (RITMO.calibrar) {
      marcasCalibrar.push(t);
      let mensaje = `Espacio en el segundo ${t.toFixed(2)} (en el mp3: ${(t + RITMO.inicioCancion).toFixed(2)})`;
      if (marcasCalibrar.length >= 4) {
        const primera = marcasCalibrar[0];
        const intervalo = (t - primera) / (marcasCalibrar.length - 1);
        const bpmMedido = (60 * RITMO.cadaCuantos) / intervalo;
        mensaje += `  ·  bpm medido: ${bpmMedido.toFixed(1)} (desde tu primer golpe en ${primera.toFixed(2)})`;
      }
      console.log(mensaje);
    }

    const n = Math.round((t - RITMO.desfase) / segundosPorGolpe);
    if (n < 0) return;                                          // todavía no empieza el slam

    const diferencia = Math.abs(t - tiempoDelGolpe(n));

    // Presionar sin golpe cerca (o dos veces el mismo) = fallo
    if (juzgados.has(n) || diferencia > RITMO.ventanaBien) {
      if (!juzgados.has(n)) juzgados.add(n);                    // ese golpe ya se perdió: no se cuenta otra vez
      fallo("A destiempo");
      return;
    }

    juzgados.add(n);
    if (diferencia <= RITMO.ventanaPerfecto) acierto("Perfecto", true);
    else acierto("Bien", false);
  }


  // ------------- calor: el fuego sigue la racha de perfectos ---------------
  function calentar(nivel, duracion = 0.6) {
    fuego.avivar(nivel, duracion);
    concierto.avivar(nivel, duracion);
  }


  function acierto(texto, perfecto) {
    if (perfecto) estadisticas.perfectos++;
    else estadisticas.bien++;
    estadisticas.combo++;
    estadisticas.mejorCombo = Math.max(estadisticas.mejorCombo, estadisticas.combo);

    // Racha de perfectos → el fuego crece. "Bien" no la rompe, pero tampoco la sube.
    let hito = false;
    if (perfecto) {
      rachaPerfectos++;
      calentar(Math.min(rachaPerfectos / CALOR.perfectosParaMaximo, 1));
      hito = rachaPerfectos % CALOR.hito === 0;
    }

    if (hito) {
      // Cada CALOR.hito perfectos seguidos: estallido de fuego
      mostrarVeredicto("¡En llamas!", "is-perfecto");
      fuego.estallido();
      concierto.pirotecnia();
    } else {
      mostrarVeredicto(texto, perfecto ? "is-perfecto" : "is-bien");
      if (estadisticas.combo % 8 === 0) concierto.pirotecnia();   // cada 8 seguidos: pirotecnia
    }
    mostrarCombo();

    // La cámara recibe el empujón y regresa rebotando
    const lado = Math.random() < 0.5 ? -1 : 1;
    gsap.fromTo(empujon,
      { x: lado * 0.3, z: 0.22, rz: lado * 0.05 },
      { x: 0, z: 0, rz: 0, duration: ANIMACION.empujon.duracion, ease: ANIMACION.empujon.ease, overwrite: true });

    concierto.empujar();
    audio.golpe();
  }

  function fallo(texto) {
    estadisticas.fallos++;
    estadisticas.combo = 0;
    rachaPerfectos = 0;
    calentar(0, 1.2);    // el fuego se calma poco a poco
    mostrarVeredicto(texto, "is-fallo");
    mostrarCombo();

    // Te avientan: la cámara se va de lado y se tambalea
    const lado = Math.random() < 0.5 ? -1 : 1;
    gsap.fromTo(empujon,
      { x: lado * 0.7, y: -0.25, rz: lado * 0.16 },
      { x: 0, y: 0, rz: 0, duration: ANIMACION.tropiezo.duracion, ease: ANIMACION.tropiezo.ease, overwrite: true });

    audio.fallo();
    letra.classList.add("is-perdida");   // la letra se borra un momento
    gsap.delayedCall(0.6, () => letra.classList.remove("is-perdida"));
  }

  function mostrarVeredicto(texto, clase) {
    veredicto.textContent = texto;
    veredicto.className = `mt-veredicto ${clase}`;
    gsap.fromTo(veredicto,
      { autoAlpha: 1, scale: 1.35, y: 0 },
      { scale: 1, duration: 0.35, ease: "back.out(3)", overwrite: true });
    gsap.to(veredicto, { autoAlpha: 0, y: -16, duration: 0.4, delay: 0.45, ease: "power1.in" });
  }

  function mostrarCombo() {
    if (estadisticas.combo < 2) {
      textoCombo.textContent = "";
      return;
    }
    textoCombo.textContent = `×${estadisticas.combo}`;
    gsap.fromTo(textoCombo, { scale: 1.25 }, { scale: 1, duration: 0.3, ease: "power2.out", overwrite: true });
  }


  // ------------- letra ---------------
  function cambiarEstrofa(indice) {
    const anterior = estrofas[estrofaActual];
    const nueva = estrofas[indice];
    estrofaActual = indice;

    if (anterior) gsap.to(anterior.el, { autoAlpha: 0, y: -20, duration: 0.5, ease: "power2.in" });

    gsap.set(nueva.el, { autoAlpha: 1, y: 0 });
    gsap.fromTo(nueva.el.children,
      { autoAlpha: 0, y: 28, filter: "blur(6px)" },
      {
        autoAlpha: 1, y: 0, filter: "blur(0px)",
        duration: ANIMACION.estrofa.duracion,
        ease: ANIMACION.estrofa.ease,
        stagger: ANIMACION.estrofa.escalonado,
        delay: anterior ? 0.35 : 0,
      });
  }


  // ------------- final: ticket ---------------
  function terminar() {
    activo = false;
    contenedor.classList.remove("is-activo");
    contenedor.setAttribute("aria-hidden", "true");
    audio.detenerConcierto();                                   // la canción se desvanece
    calentar(0, 1.5);                                           // el fuego se apaga al final

    const { perfectos, bien, fallos, mejorCombo } = estadisticas;
    const total = perfectos + bien + fallos;
    const precision = total ? (perfectos + bien) / total : 0;

    // Cambia estos títulos por los tuyos
    if (precision >= 0.8) datos.titulo.textContent = "Sobreviviste el slam";
    else if (precision >= 0.5) datos.titulo.textContent = "Saliste con un moretón";
    else datos.titulo.textContent = "El slam te escupió";

    datos.perfectos.textContent = perfectos;
    datos.bien.textContent = bien;
    datos.fallos.textContent = fallos;
    datos.combo.textContent = mejorCombo;

    boleto.setAttribute("aria-hidden", "false");
    gsap.fromTo(boleto,
      { autoAlpha: 0, y: 80, rotation: -9 },
      { autoAlpha: 1, y: 0, rotation: -2.5, duration: ANIMACION.boleto.duracion, ease: ANIMACION.boleto.ease });
    botonOtra.focus();
  }

  botonOtra.addEventListener("click", () => {
    gsap.to(boleto, { autoAlpha: 0, y: 60, duration: 0.5, ease: "power2.in", onComplete: empezar });
    boleto.setAttribute("aria-hidden", "true");
  });


  // ---------------- entradas -----------------
  window.addEventListener("keydown", (evento) => {
    if (evento.code !== "Space") return;
    evento.preventDefault();
    if (!evento.repeat) presionar();    // dejarla presionada no cuenta
  });

  window.addEventListener("pointerdown", (evento) => {
    if (evento.target.closest("button, input, a")) return;  // los botones no cuentan como golpe
    presionar();
  });


  // ----------------- cada cuadro ---------------------
  function actualizar(tiempoEscena) {
    if (!activo) {
      return { fase: (tiempoEscena / segundosPorTiempo) % 1, pulso: 0.2 };
    }

    const t = audio.tiempoConcierto();

    // 1. Golpes que pasaron sin que nadie presionara → fallo
    const ultimoQuePaso = Math.floor((t - RITMO.ventanaBien - RITMO.desfase) / segundosPorGolpe);
    for (let n = ultimoRevisado + 1; n <= ultimoQuePaso; n++) {
      if (n >= 0 && !juzgados.has(n)) {
        juzgados.add(n);
        fallo("Fallaste");
      }
    }
    ultimoRevisado = Math.max(ultimoRevisado, ultimoQuePaso);

    // 2. El aro: se cierra hacia el centro conforme se acerca el siguiente golpe
    let siguiente = Math.max(0, Math.ceil((t - RITMO.desfase - RITMO.ventanaBien) / segundosPorGolpe));
    while (juzgados.has(siguiente)) siguiente++;
    const faltan = tiempoDelGolpe(siguiente) - t;
    const progreso = Math.min(Math.max(faltan / segundosPorGolpe, 0), 1);   // 1 = lejos, 0 = ahora
    aro.style.transform = `scale(${1 + progreso * 2.4})`;
    aro.style.opacity = faltan > segundosPorGolpe * 1.5 ? 0 : 1 - progreso * 0.6;
    indicador.classList.toggle("is-cerca", Math.abs(faltan) < RITMO.ventanaBien);

    // 3. La letra
    let indice = -1;
    estrofas.forEach((e, i) => { if (t >= e.tiempo) indice = i; });
    if (indice !== -1 && indice !== estrofaActual) cambiarEstrofa(indice);

    // 4. ¿Ya terminó el fragmento?
    if (t >= audio.duracion() - 0.05) terminar();

    // Fase musical para la escena
    const tiempos = (t - RITMO.desfase) / segundosPorTiempo;
    const fase = ((tiempos % 1) + 1) % 1;
    const pulso = Math.exp(-fase * segundosPorTiempo * 7);
    return { fase, pulso };
  }

  return { empezar, actualizar };
}