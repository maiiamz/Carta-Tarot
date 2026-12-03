// =====================================================================
//  TEXTURAS — carga imágenes; si no existen, dibuja un placeholder
// =====================================================================
import * as THREE from "three";

const cargador = new THREE.TextureLoader();

export function cargarTextura(ruta, dibujarPlaceholder, listo) {
  cargador.load(
    ruta,
    (textura) => {
      textura.colorSpace = THREE.SRGBColorSpace;
      listo(textura);
    },
    undefined,
    () => {
      console.warn(`No se encontró "${ruta}" — se usa un placeholder. Pon tu archivo en public${ruta}.`);
      const textura = new THREE.CanvasTexture(dibujarPlaceholder());
      textura.colorSpace = THREE.SRGBColorSpace;
      listo(textura);
    }
  );
}

export function dibujarPentagrama(ctx, cx, cy, radio, color, grosor) {
  ctx.strokeStyle = color;
  ctx.lineWidth = grosor;

  ctx.beginPath();
  ctx.arc(cx, cy, radio * 1.12, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  for (let i = 0; i <= 5; i++) {
    const punta = (i * 2) % 5;                                    // unir cada 2 puntas = estrella
    const angulo = -Math.PI / 2 + punta * ((Math.PI * 2) / 5);
    const x = cx + Math.cos(angulo) * radio;
    const y = cy + Math.sin(angulo) * radio;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

export function placeholderCarta() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 880;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#0b0505";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = "#e01a0a";
  ctx.lineWidth = 10;
  ctx.strokeRect(22, 22, c.width - 44, c.height - 44);
  dibujarPentagrama(ctx, 256, 420, 150, "#e01a0a", 6);
  ctx.fillStyle = "#efe4d2";
  ctx.textAlign = "center";
  ctx.font = "64px serif";
  ctx.fillText("XV", 256, 130);
  ctx.font = "20px monospace";
  ctx.fillText("tarot.jpg", 256, 780);
  return c;
}