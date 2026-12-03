//  CONCIERTO — lo que aparece detrás del fuego (momento 3)
//  Escenario, luces, banda, instrumentos importados (.glb) y público

import * as THREE from "three";
import gsap from "gsap";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { COLORES, PUBLICO, CAMARA_SLAM, MODELOS, CALOR } from "../config.js";
import { crearMaterialFuego } from "./fuego.js";
import { dibujarPentagrama } from "./texturas.js";

// Material low-poly (caras planas) con la paleta del proyecto
function material(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.75, metalness: 0.1, ...extra });
}

export function crearConcierto(escena) {
  const grupo = new THREE.Group();
  grupo.visible = false;                          // escondido hasta la transición
  escena.add(grupo);

  // Valores que anima GSAP (cada uno en su propio objeto para que no se pisen)
  const estado = { empuje: 0 };                   // cuánto empuja el slam (1 en cada golpe → 0)
  const chispa = { valor: 0 };                    // pirotecnia: 1 al disparar → 0
  const calor = { nivel: 0 };                     // racha de perfectos: 0 normal → 1 máximo


  // ------- Luces --------
  grupo.add(new THREE.HemisphereLight("#ff9a6a", "#0a0202", 0.6));

  // Focos del escenario: parpadean con el ritmo
  const focos = [
    { x: -3.5, color: COLORES.rojo },
    { x: 0,    color: "#ffd7b0" },
    { x: 3.5,  color: COLORES.naranja },
  ].map(({ x, color }) => {
    const foco = new THREE.SpotLight(color, 0, 30, 0.5, 0.6, 1.2);
    foco.position.set(x, 8, -6);
    foco.target.position.set(x * 0.7, 1, -9);
    grupo.add(foco, foco.target);
    return foco;
  });

  // Luz sobre el público
  const luzPublico = new THREE.PointLight(COLORES.naranja, 14, 18, 1.3);
  luzPublico.position.set(0, 5, 1);
  grupo.add(luzPublico);

  // Contraluz de la banda
  const contraluz = new THREE.PointLight(COLORES.rojo, 30, 14, 1.3);
  contraluz.position.set(0, 4, -11);
  grupo.add(contraluz);


  // ------------ Escenario -------------
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), material("#120605", { roughness: 1 }));
  piso.rotation.x = -Math.PI / 2;
  grupo.add(piso);

  const tarima = new THREE.Mesh(new THREE.BoxGeometry(15, 1, 5), material("#1c0a08"));
  tarima.position.set(0, 0.5, -9.5);
  grupo.add(tarima);

  const pared = new THREE.Mesh(new THREE.BoxGeometry(18, 10, 0.4), material("#160505"));
  pared.position.set(0, 5, -12.2);
  grupo.add(pared);

  // Pentagrama gigante en la pared (late con el ritmo)
  const lienzo = document.createElement("canvas");
  lienzo.width = 1024;
  lienzo.height = 1024;
  const ctx = lienzo.getContext("2d");
  ctx.shadowColor = "#ff3a10";
  ctx.shadowBlur = 30;
  dibujarPentagrama(ctx, 512, 512, 380, "#ff3a10", 14);
  const pentagrama = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 7),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lienzo), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  pentagrama.position.set(0, 5.6, -11.9);
  grupo.add(pentagrama);

  // Torres de bocinas a los lados
  const materialBocina = material("#0d0d0d", { roughness: 0.9 });
  const materialCono = material("#1f1f1f");
  [-6.3, 6.3].forEach((x) => {
    for (let i = 0; i < 3; i++) {
      const caja = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 1.1), materialBocina);
      caja.position.set(x, 1.6 + i * 1.25, -9.5);
      grupo.add(caja);
      const cono = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.22, 0.1, 10), materialCono);
      cono.rotation.x = Math.PI / 2;
      cono.position.set(x, 1.6 + i * 1.25, -8.92);
      grupo.add(cono);
    }
  });

  // Columnas de fuego (pirotecnia)
  const columnas = [-4.8, 4.8].map((x, i) => {
    const mat = crearMaterialFuego({ orillas: 1, semilla: i * 5.1, aditivo: true });
    mat.uniforms.uAltura.value = 0.3;
    mat.uniforms.uAspecto.value = 1.6 / 4;
    const plano = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 4), mat);
    plano.position.set(x, 3, -8.6);
    grupo.add(plano);
    return plano;
  });


  // ---------------- Banda (músicos) ----------------
  const materialPiel = material("#3a1a12");
  const materialRopa = material("#0e0909");
  const materialPelo = material("#060404");
  const materialGuitarra = material(COLORES.rojo, { metalness: 0.3, roughness: 0.4 });
  const materialMetal = material("#bdbdbd", { metalness: 0.9, roughness: 0.25 });

  function crearMusico(x, z, conMicro) {
    const musico = new THREE.Group();
    musico.position.set(x, 1, z);

    const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.5, 6), materialRopa);
    cuerpo.position.y = 0.75;
    musico.add(cuerpo);

    // La cabeza gira desde el cuello (headbang)
    const cuello = new THREE.Group();
    cuello.position.y = 1.55;
    musico.add(cuello);
    const cabeza = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), materialPiel);
    cabeza.position.y = 0.2;
    cuello.add(cabeza);
    const pelo = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.7, 6, 1, true), materialPelo);
    pelo.position.set(0, 0.05, -0.04);
    pelo.rotation.x = Math.PI;
    cuello.add(pelo);

    if (conMicro) {
      const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.6, 5), materialBocina);
      pie.position.set(0, 0.8, 0.55);
      musico.add(pie);
      const micro = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 0), materialMetal);
      micro.position.set(0, 1.62, 0.5);
      musico.add(micro);
    }

    grupo.add(musico);
    return { musico, cuello, fase: Math.random() * 0.2 };
  }

  // Los nombres tienen que coincidir con "musico" en MODELOS (config.js)
  const banda = {
    guitarrista: crearMusico(-3.2, -9, false),
    vocalista:   crearMusico(0, -8.8, true),
    bajista:     crearMusico(3.2, -9, false),
    baterista:   crearMusico(0, -11.6, false),       // detrás de la batería
  };


  // -------------- Instrumentos --------------
  const placeholders = {
    guitarra: () => crearPlaceholderCuerdas(materialGuitarra, 0.75),
    bajo: () => crearPlaceholderCuerdas(material("#2b0905", { metalness: 0.3, roughness: 0.4 }), 1.0),
    bateria: () => crearPlaceholderBateria(),
    amp: () => crearPlaceholderAmp(),
  };

  function crearPlaceholderCuerdas(mat, largoMastil) {
    const g = new THREE.Group();
    const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.32, 0.08), mat);
    cuerpo.position.x = -0.2;
    const mastil = new THREE.Mesh(new THREE.BoxGeometry(largoMastil, 0.06, 0.05), materialRopa);
    mastil.position.x = largoMastil / 2;
    g.add(cuerpo, mastil);
    return g;
  }

  function crearPlaceholderBateria() {
    const g = new THREE.Group();
    const materialTambor = material("#2b0905", { metalness: 0.2 });
    const bombo = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.4, 12), materialTambor);
    bombo.rotation.x = Math.PI / 2;
    bombo.position.set(0, 0.4, 0);
    const tarola = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.15, 12), materialTambor);
    tarola.position.set(-0.5, 0.7, 0.1);
    const tom = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.2, 12), materialTambor);
    tom.position.set(0.2, 0.95, -0.05);
    const platilloA = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.01, 14), material("#c99a2e", { metalness: 0.8 }));
    platilloA.position.set(-0.7, 1.2, -0.1);
    const platilloB = platilloA.clone();
    platilloB.position.set(0.7, 1.25, -0.1);
    g.add(bombo, tarola, tom, platilloA, platilloB);
    return g;
  }

  function crearPlaceholderAmp() {
    const g = new THREE.Group();
    const caja = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.8, 0.8), materialBocina);
    caja.position.y = 0.9;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.22, 0.02), material("#c99a2e", { metalness: 0.8 }));
    panel.position.set(0, 1.6, 0.41);
    g.add(caja, panel);
    return g;
  }

  // Escala el objeto a "tamano", lo centra y lo pone en su lugar
  function colocarModelo(objeto, cfg, padre) {
    const contenedor = new THREE.Group();
    contenedor.position.set(cfg.posicion.x, cfg.posicion.y, cfg.posicion.z);
    contenedor.rotation.set(
      THREE.MathUtils.degToRad(cfg.rotacion.x),
      THREE.MathUtils.degToRad(cfg.rotacion.y),
      THREE.MathUtils.degToRad(cfg.rotacion.z)
    );

    // 1. Escala: el lado más largo mide "tamano"
    const caja = new THREE.Box3().setFromObject(objeto);
    const medidas = caja.getSize(new THREE.Vector3());
    const ladoMasLargo = Math.max(medidas.x, medidas.y, medidas.z) || 1;
    objeto.scale.multiplyScalar(cfg.tamano / ladoMasLargo);

    // 2. Centrar: el centro del modelo queda en el punto de "posicion"
    caja.setFromObject(objeto);
    const centro = caja.getCenter(new THREE.Vector3());
    objeto.position.sub(centro);

    // 3. Si va en el escenario, se apoya en el piso (la base queda en "posicion.y")
    if (!cfg.musico) objeto.position.y += (caja.max.y - caja.min.y) / 2;

    contenedor.add(objeto);
    padre.add(contenedor);
  }

  const cargador = new GLTFLoader();
  Object.entries(MODELOS).forEach(([nombre, cfg]) => {
    const padre = cfg.musico && banda[cfg.musico] ? banda[cfg.musico].musico : grupo;

    cargador.load(
      cfg.ruta,
      (gltf) => colocarModelo(gltf.scene, cfg, padre),
      undefined,
      () => {
        console.warn(`No se encontró "${cfg.ruta}" — se usa un placeholder. Pon tu modelo en public${cfg.ruta}.`);
        colocarModelo(placeholders[nombre](), cfg, padre);
      }
    );
  });


  // ------------------- Público -------------------
  const geometriaCuerpo = new THREE.CylinderGeometry(0.2, 0.27, 1.15, 6);
  geometriaCuerpo.translate(0, 0.575, 0);
  const geometriaCabeza = new THREE.IcosahedronGeometry(0.16, 0);

  const cuerpos = new THREE.InstancedMesh(geometriaCuerpo, material("#ffffff"), PUBLICO.cantidad);
  const cabezas = new THREE.InstancedMesh(geometriaCabeza, material("#ffffff"), PUBLICO.cantidad);
  grupo.add(cuerpos, cabezas);

  const camaraXZ = new THREE.Vector2(CAMARA_SLAM.x, CAMARA_SLAM.z);
  const colorRopa = [new THREE.Color("#0c0808"), new THREE.Color("#1a0c0a"), new THREE.Color("#2b0905"), new THREE.Color("#141414")];
  const colorPiel = [new THREE.Color("#3a1a12"), new THREE.Color("#5a2c1c"), new THREE.Color("#2a120c")];

  // Repartir a las personas en una cuadrícula con un poco de desorden
  const lugares = [];
  for (let x = -8; x <= 8; x += 0.85) {
    for (let z = -6.3; z <= 9; z += 0.85) {
      const px = x + (Math.random() - 0.5) * 0.35;
      const pz = z + (Math.random() - 0.5) * 0.35;
      if (new THREE.Vector2(px, pz).distanceTo(camaraXZ) > PUBLICO.espacioLibre) lugares.push([px, pz]);
    }
  }
  lugares.sort(() => Math.random() - 0.5);

  const personas = [];
  for (let i = 0; i < PUBLICO.cantidad && i < lugares.length; i++) {
    const [x, z] = lugares[i];
    const distancia = new THREE.Vector2(x, z).distanceTo(camaraXZ);
    personas.push({
      x, z,
      fase: Math.random(),
      altura: 0.88 + Math.random() * 0.24,
      enSlam: distancia < PUBLICO.radioSlam,               // los de cerca giran a tu alrededor (circle pit)
      angulo: Math.atan2(z - camaraXZ.y, x - camaraXZ.x),
      radio: distancia,
    });
    cuerpos.setColorAt(i, colorRopa[i % colorRopa.length]);
    cabezas.setColorAt(i, colorPiel[i % colorPiel.length]);
  }
  cuerpos.count = personas.length;
  cabezas.count = personas.length;

  const ayudante = new THREE.Object3D();


  // -------------- Acciones ---------------
  // El slam te empuja (se llama en cada acierto)
  function empujar() {
    gsap.fromTo(estado, { empuje: 1 }, { empuje: 0, duration: 0.7, ease: "power2.out", overwrite: true });
  }

  // Pirotecnia: las columnas de fuego se disparan (combos e hitos de perfectos)
  function pirotecnia() {
    gsap.fromTo(chispa, { valor: 1 }, { valor: 0, duration: 1.6, ease: "power2.out", overwrite: true });
  }

  // Calor: la racha de perfectos sube las columnas y las luces (0 a 1)
  function avivar(nivel, duracion = 0.6) {
    gsap.to(calor, { nivel, duration: duracion, ease: nivel > 0 ? "power2.out" : "power2.inOut", overwrite: true });
  }


  // ---------------- Cada Cuadro ------------------
  // pulso: 1 justo en el tiempo de la música y baja a 0 (lo calcula ritmo.js)
  function actualizar(dt, tiempo, { fase, pulso }, camara) {
    if (!grupo.visible) return;

    // Luces con el ritmo (y más fuertes con el calor)
    const extraCalor = 1 + calor.nivel * 0.6;
    focos.forEach((foco, i) => {
      foco.intensity = 40 * (0.25 + pulso * (i === 1 ? 0.8 : 1.3)) * extraCalor;
    });
    contraluz.intensity = 18 + pulso * 30 + calor.nivel * 25;
    pentagrama.material.opacity = Math.min(1, 0.35 + calor.nivel * 0.3 + pulso * 0.65);

    // Columnas de fuego: altura de reposo según el calor + disparo de la pirotecnia
    const alturaReposo = gsap.utils.interpolate(0.3, CALOR.columnasAltura, calor.nivel);
    columnas.forEach((plano) => {
      plano.material.uniforms.uTiempo.value = tiempo;
      plano.material.uniforms.uAltura.value = alturaReposo + chispa.valor * 0.75;
      plano.material.uniforms.uIntensidad.value = 1 + calor.nivel * 0.6;
      plano.lookAt(camara.position.x, plano.position.y, camara.position.z);
    });

    // Banda: headbang en cada tiempo
    Object.values(banda).forEach(({ musico, cuello, fase: desfase }) => {
      const golpe = Math.sin((fase + desfase) * Math.PI * 2);
      cuello.rotation.x = 0.25 + golpe * 0.45;
      musico.position.y = 1 + Math.max(0, golpe) * 0.04;
    });

    // Público
    const vuelta = tiempo * 0.45;
    personas.forEach((p, i) => {
      let x = p.x;
      let z = p.z;
      let inclinacion = 0;

      if (p.enSlam) {
        // Circle pit: giran alrededor de la cámara y se cierran cuando el slam empuja
        const radio = Math.max(PUBLICO.espacioLibre - 0.3, p.radio - estado.empuje * 0.6);
        x = camaraXZ.x + Math.cos(p.angulo + vuelta) * radio;
        z = camaraXZ.y + Math.sin(p.angulo + vuelta) * radio;
        inclinacion = estado.empuje * 0.4;
      }

      const salto = Math.abs(Math.sin((fase + p.fase) * Math.PI)) * (p.enSlam ? 0.28 : 0.14);

      ayudante.position.set(x, salto, z);
      ayudante.rotation.set(inclinacion, p.angulo + vuelta, 0);
      ayudante.scale.set(1, p.altura, 1);
      ayudante.updateMatrix();
      cuerpos.setMatrixAt(i, ayudante.matrix);

      ayudante.position.set(x, salto + 1.15 * p.altura + 0.12, z);
      ayudante.rotation.set(0, 0, 0);
      ayudante.scale.set(1, 1, 1);
      ayudante.updateMatrix();
      cabezas.setMatrixAt(i, ayudante.matrix);
    });
    cuerpos.instanceMatrix.needsUpdate = true;
    cabezas.instanceMatrix.needsUpdate = true;
  }

  return {
    actualizar,
    empujar,
    pirotecnia,
    avivar,
    mostrar: () => { grupo.visible = true; },
  };
}