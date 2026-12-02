// Tiempos de viaje: una nube sale del lago del valle viejo hacia los sitios clave del mundo grande siguiendo el mejor
// plan de corrientes largas que tenga esa versión del juego (o volando en línea recta si no hay ninguna que ayude).
// Imprime los segundos de juego que tarda en llegar a cada sitio y los compara con volar sin corrientes.
// No es una prueba que falle (salvo por errores de JavaScript): sirve para comparar versiones.
// Uso: node tests/viajes.js [semilla=1]
//      VIAJE_HTML=/ruta/a/otra/index.html node tests/viajes.js   (para medir otra versión, p. ej. la anterior)
const { chromium } = require("playwright");
const path = require("path");
const HTML = process.env.VIAJE_HTML || path.resolve(__dirname, "..", "index.html");
const SEED = +(process.argv[2] || 1);
// planes: ["r", ruta, sentido] = ir al principio de esa corriente larga (REG.rutas[ruta]) y dejarse llevar; luego, al sitio.
// Las rutas 0–7 existían antes; 8–11 son las puertas del valle, 12–14 el circuito de montaña, 15 oasis → base, 16 volcán ↔ Isla Privada.
const SITIOS = {
  "estación de esquí": { t: [12650, 2800], antes: [["r", 1, 0]], despues: [["r", 8, 0]] },
  "refugio del glaciar": { t: [17060, 2760], antes: [["r", 1, 0]], despues: [["r", 8, 0], ["r", 12, 0], ["r", 13, 0], ["r", 14, 0]] },
  "fábrica": { t: [13300, 5800], antes: [["r", 0, 0]], despues: [["r", 0, 0]] },
  "valle del deshielo": { t: [18300, 6150], antes: [["r", 0, 0]], despues: [["r", 9, 0]] },
  "Arenales": { t: [13170, 10090], antes: [["r", 0, 0], ["r", 2, 0]], despues: [["r", 10, 0]] },
  "oasis": { t: [16300, 10300], antes: [["r", 0, 0], ["r", 2, 0]], despues: [["r", 10, 0]] },
  "valla de la base": { t: [17300, 12950], antes: [["r", 0, 0], ["r", 2, 0]], despues: [["r", 10, 0], ["r", 15, 0]] },
  "Isla Grande": { t: [3000, 9700], antes: [["r", 5, 0]], despues: [["r", 11, 0]] },
  "volcán": { t: [6600, 11400], antes: [["r", 5, 0], ["r", 6, 0]], despues: [["r", 11, 0], ["r", 6, 0]] },
  "Isla Privada": { t: [9300, 12900], antes: [["r", 5, 0], ["r", 6, 0]], despues: [["r", 11, 0], ["r", 6, 0], ["r", 16, 0]] }
};

async function viaje(browser, sitio, modo, errors) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  page.on("pageerror", e => errors.push(sitio + ": " + e.message));
  await page.addInitScript(seed => {
    let s = seed * 2654435761 >>> 0;
    Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    try { localStorage.clear(); } catch (e) {}
  }, SEED);
  await page.goto("file://" + HTML);
  await page.click("#btnStart");
  await page.waitForTimeout(200);
  const r = await page.evaluate(([S0, modo]) => {
    const N = window.__nube, P = N.P, S = N.save, F = N.fun, dt = 1 / 30, R = N.REG.rutas;
    const plan = modo === "recta" ? [] : R.length > 8 ? S0.despues : S0.antes;
    if (N.story) N.story.stSaltar(10); // modo historia: todo abierto
    S.lvl = 6; P.m = 6; P.x = P.tx = N.LAKE.x + 700; P.y = P.ty = N.LAKE.y; // ya con el mundo grande abierto
    if (modo === "recta") { const j0 = F.jets.length; F.jets.length = 0; N.REG.rutaLvl = 99; }
    const T = S0.t, d = (a, b, c, e) => Math.hypot(a - c, b - e);
    let t = 0, step = 0, jet = null, enJ = 0;
    while (t < 480) {
      P.w = 100 * P.m * 1.5; N.rivals.length = 0;
      if (modo === "recta") F.jets.length = 0;
      const st = plan[step];
      if (st) {
        const r = R[st[1]], sx = st[2] ? r[2] : r[0], sy = st[2] ? r[3] : r[1], ex = st[2] ? r[0] : r[2], ey = st[2] ? r[1] : r[3], id = st[1] * 2 + st[2];
        if (!jet) { const j = F.jets.find(j => j.ruta === id); if (j && d(P.x, P.y, sx, sy) < 450) jet = j; P.tx = sx; P.ty = sy; }
        if (jet) {
          let bi = 0, bd = 1e9; for (let i = 0; i < jet.pts.length; i++) { const q = jet.pts[i], dd = d(q[0], q[1], P.x, P.y); if (dd < bd) { bd = dd; bi = i } }
          const q = jet.pts[Math.min(jet.pts.length - 1, bi + 3)]; P.tx = q[0]; P.ty = q[1]; enJ += dt;
          if (bi >= jet.pts.length - 2 || F.jets.indexOf(jet) < 0 || d(P.x, P.y, ex, ey) < 350) { jet = null; step++; }
        }
      } else { P.tx = T[0]; P.ty = T[1]; }
      N.update(dt); t += dt;
      if (d(P.x, P.y, T[0], T[1]) < 450) break;
    }
    return { s: Math.round(t), j: Math.round(enJ) };
  }, [SITIOS[sitio], modo]);
  await page.close();
  return r;
}

(async () => {
  const browser = await chromium.launch(), errors = [];
  console.log("Del lago del valle viejo a… (segundos de juego)");
  console.log("sitio".padEnd(20), "sin corrientes", " con corrientes (s en corriente)");
  for (const k of Object.keys(SITIOS)) {
    const a = await viaje(browser, k, "recta", errors), b = await viaje(browser, k, "plan", errors);
    console.log(k.padEnd(20), String(a.s).padStart(8), "s     ", String(b.s).padStart(6), "s (" + b.j + " s)");
  }
  await browser.close();
  if (errors.length) { console.error("FALLA:\n- " + errors.join("\n- ")); process.exit(1); }
})();
