// =====================================================================
//  AUDIO — música, efectos (SFX) y mute
//  Todo pasa por Web Audio: el mute hace un fade y no truena ("pop").
//  Se desbloquea al hacer clic en "Entrar".
//
//  La canción suena desde RITMO.inicioCancion hasta RITMO.finCancion
//  (config.js), así no hace falta cortar el mp3.
//
//  Si todavía no hay canción en public/audio/, suena una batería guía
//  generada con código al mismo bpm, para poder probar el juego.
// =====================================================================
import { RUTAS, RITMO } from "./config.js";

export function crearAudio() {
  const botonMute = document.getElementById("mt-mute");
  const volumen = document.getElementById("mt-volumen");

  let ctx = null;
  let maestro = null;             // volumen general (mute)
  let filtro = null;              // se "apaga" el sonido cuando fallas
  let gananciaMusica = null;      // volumen de la música (slider)
  let fadeCancion = null;         // entrada y salida suave de la canción
  let ruido = null;               // buffer de ruido para los efectos
  let sonidoFuego = null;
  let silenciado = false;

  // Concierto
  let musicaLista = false;
  let usarMusica = false;
  let inicio = 0;
  let enConcierto = false;
  let siguienteBateria = 0;       // próximo tiempo programado de la batería guía

  const musica = new Audio(RUTAS.musica);
  musica.preload = "auto";
  musica.addEventListener("canplaythrough", () => { musicaLista = true; });
  musica.addEventListener("error", () => {
    console.warn(`No se encontró "${RUTAS.musica}" — suena una batería guía. Pon tu canción en public${RUTAS.musica}.`);
  });

  // ---------------------------------------------------------------- iniciar (clic en Entrar)
  function iniciar() {
    if (ctx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    ctx = new AudioContext();

    maestro = ctx.createGain();
    maestro.gain.value = silenciado ? 0 : 1;
    maestro.connect(ctx.destination);

    filtro = ctx.createBiquadFilter();
    filtro.type = "lowpass";
    filtro.frequency.value = 20000;
    filtro.connect(maestro);

    gananciaMusica = ctx.createGain();
    gananciaMusica.gain.value = Number(volumen.value);
    gananciaMusica.connect(filtro);

    fadeCancion = ctx.createGain();
    fadeCancion.gain.value = 0;
    fadeCancion.connect(gananciaMusica);
    ctx.createMediaElementSource(musica).connect(fadeCancion);

    ruido = crearRuido(ctx);
    sonidoFuego = crearSonidoFuego(ctx, maestro, ruido);
  }

  // ---------------------------------------------------------------- concierto
  function empezarConcierto() {
    if (!ctx) iniciar();
    enConcierto = true;
    inicio = ctx.currentTime;
    siguienteBateria = 0;
    usarMusica = musicaLista;
    filtro.frequency.cancelScheduledValues(ctx.currentTime);
    filtro.frequency.setValueAtTime(20000, ctx.currentTime);

    if (usarMusica) {
      musica.currentTime = RITMO.inicioCancion;                   // empieza en el fragmento elegido
      fadeCancion.gain.cancelScheduledValues(ctx.currentTime);
      fadeCancion.gain.setValueAtTime(0, ctx.currentTime);
      fadeCancion.gain.setTargetAtTime(1, ctx.currentTime, 0.05);  // entrada suave (sin "pop")
      musica.play().catch(() => {});
    }
  }

  // Al terminar: la canción se desvanece y se pausa
  function detenerConcierto() {
    enConcierto = false;
    if (!ctx || !usarMusica) return;
    fadeCancion.gain.cancelScheduledValues(ctx.currentTime);
    fadeCancion.gain.setTargetAtTime(0, ctx.currentTime, 0.5);
    setTimeout(() => {
      if (!enConcierto) musica.pause();
    }, 2500);
  }

  // Segundo actual del concierto, contado desde inicioCancion (el reloj del juego)
  function tiempoConcierto() {
    if (!ctx) return 0;
    return usarMusica ? musica.currentTime - RITMO.inicioCancion : ctx.currentTime - inicio;
  }

  // Cuánto dura el concierto
  function duracion() {
    if (!usarMusica || !isFinite(musica.duration)) return RITMO.duracionSinMusica;
    const fin = RITMO.finCancion ?? musica.duration;
    return Math.min(fin, musica.duration) - RITMO.inicioCancion;
  }

  // Golpe del slam (acierto): un "thump" grave
  function golpe() {
    if (!ctx) return;
    const ahora = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.setValueAtTime(120, ahora);
    osc.frequency.exponentialRampToValueAtTime(40, ahora + 0.18);
    g.gain.setValueAtTime(0.9, ahora);
    g.gain.exponentialRampToValueAtTime(0.001, ahora + 0.25);
    osc.connect(g).connect(maestro);
    osc.start(ahora);
    osc.stop(ahora + 0.3);
  }

  // Fallo: todo se escucha apagado, como si te sacaran del slam, y regresa
  function fallo() {
    if (!ctx) return;
    const ahora = ctx.currentTime;
    filtro.frequency.cancelScheduledValues(ahora);
    filtro.frequency.setValueAtTime(450, ahora);
    filtro.frequency.setTargetAtTime(20000, ahora + 0.2, 0.25);
  }

  // ---------------------------------------------------------------- batería guía (sin canción)
  function programarBateria() {
    const segundosPorTiempo = 60 / RITMO.bpm;
    const paso = segundosPorTiempo / 2;                     // corcheas
    while (siguienteBateria < tiempoConcierto() + 0.15) {
      const cuando = inicio + siguienteBateria;
      const indice = Math.round(siguienteBateria / paso);
      const enTiempo = indice % 2 === 0;
      const numeroTiempo = Math.floor(indice / 2);

      if (siguienteBateria >= RITMO.desfase - 0.01) {
        if (enTiempo && numeroTiempo % 2 === 0) tocar(bombo, cuando);
        if (enTiempo && numeroTiempo % 2 === 1) tocar(tarola, cuando);
      }
      tocar(platillo, cuando);                              // antes del desfase solo suena el platillo (cuenta)
      siguienteBateria += paso;
    }
  }

  function tocar(instrumento, cuando) {
    instrumento(ctx, gananciaMusica, ruido, Math.max(cuando, ctx.currentTime));
  }

  // ---------------------------------------------------------------- cada cuadro
  function actualizar(nivelFuego, dt) {
    if (!ctx) return;
    sonidoFuego.actualizar(nivelFuego, dt);
    if (enConcierto && !usarMusica && tiempoConcierto() < duracion()) programarBateria();
  }

  // ---------------------------------------------------------------- mute y volumen
  function cambiarMute() {
    silenciado = !silenciado;
    botonMute.textContent = silenciado ? "Sonido OFF" : "Sonido ON";
    botonMute.setAttribute("aria-pressed", String(silenciado));
    botonMute.classList.toggle("is-off", silenciado);
    if (maestro) maestro.gain.setTargetAtTime(silenciado ? 0 : 1, ctx.currentTime, 0.08);   // fade corto
  }

  botonMute.addEventListener("click", cambiarMute);
  window.addEventListener("keydown", (evento) => {
    if (evento.key === "m" || evento.key === "M") cambiarMute();
  });

  volumen.addEventListener("input", () => {
    if (gananciaMusica) gananciaMusica.gain.setTargetAtTime(Number(volumen.value), ctx.currentTime, 0.05);
  });

  return { iniciar, empezarConcierto, detenerConcierto, tiempoConcierto, duracion, golpe, fallo, actualizar };
}


// =====================================================================
//  Sonidos generados con código
// =====================================================================
function crearRuido(ctx) {
  const largo = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, largo, ctx.sampleRate);
  const datos = buffer.getChannelData(0);
  for (let i = 0; i < largo; i++) datos[i] = Math.random() * 2 - 1;
  return buffer;
}

function bombo(ctx, destino, ruido, cuando) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.frequency.setValueAtTime(150, cuando);
  osc.frequency.exponentialRampToValueAtTime(45, cuando + 0.12);
  g.gain.setValueAtTime(1, cuando);
  g.gain.exponentialRampToValueAtTime(0.001, cuando + 0.3);
  osc.connect(g).connect(destino);
  osc.start(cuando);
  osc.stop(cuando + 0.35);
}

function tarola(ctx, destino, ruido, cuando) {
  const fuente = ctx.createBufferSource();
  fuente.buffer = ruido;
  const filtro = ctx.createBiquadFilter();
  filtro.type = "highpass";
  filtro.frequency.value = 1500;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.6, cuando);
  g.gain.exponentialRampToValueAtTime(0.001, cuando + 0.18);
  fuente.connect(filtro).connect(g).connect(destino);
  fuente.start(cuando, Math.random(), 0.2);
}

function platillo(ctx, destino, ruido, cuando) {
  const fuente = ctx.createBufferSource();
  fuente.buffer = ruido;
  const filtro = ctx.createBiquadFilter();
  filtro.type = "highpass";
  filtro.frequency.value = 7000;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.15, cuando);
  g.gain.exponentialRampToValueAtTime(0.001, cuando + 0.05);
  fuente.connect(filtro).connect(g).connect(destino);
  fuente.start(cuando, Math.random(), 0.06);
}

// Fuego: rugido grave + siseo + chasquidos al azar
function crearSonidoFuego(ctx, destino, ruido) {
  const salida = ctx.createGain();
  salida.gain.value = 0;
  salida.connect(destino);

  const rugido = ctx.createBufferSource();
  rugido.buffer = ruido;
  rugido.loop = true;
  const grave = ctx.createBiquadFilter();
  grave.type = "lowpass";
  grave.frequency.value = 350;
  rugido.connect(grave).connect(salida);
  rugido.start();

  const chasquidos = ctx.createBiquadFilter();
  chasquidos.type = "highpass";
  chasquidos.frequency.value = 1400;
  chasquidos.connect(salida);

  function chasquido(fuerza) {
    const fuente = ctx.createBufferSource();
    fuente.buffer = ruido;
    fuente.playbackRate.value = 0.5 + Math.random() * 1.5;
    const g = ctx.createGain();
    const ahora = ctx.currentTime;
    const dura = 0.01 + Math.random() * 0.05;
    g.gain.setValueAtTime(0.25 + Math.random() * 0.6 * fuerza, ahora);
    g.gain.exponentialRampToValueAtTime(0.001, ahora + dura);
    fuente.connect(g).connect(chasquidos);
    fuente.start(ahora, Math.random() * 1.5, dura + 0.02);
  }

  function actualizar(nivel, dt) {
    salida.gain.setTargetAtTime(nivel * 0.35, ctx.currentTime, 0.15);
    if (Math.random() < nivel * 14 * dt) chasquido(nivel);
  }

  return { actualizar };
}