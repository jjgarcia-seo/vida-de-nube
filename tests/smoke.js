// Prueba rápida: abre el juego en un navegador sin ventana, juega unos minutos simulados
// y falla si hay errores de JavaScript o si algo básico deja de funcionar.
// Uso: npm test   (necesita: npm install)
const { chromium } = require("playwright");
const path = require("path");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("file://" + path.resolve(__dirname, "..", "index.html"));
  await page.click("#btnStart");
  await page.waitForTimeout(500);

  const r = await page.evaluate(() => {
    const N = window.__nube, P = N.P;
    const step = s => { for (let i = 0; i < s * 30; i++) N.update(1 / 30); };
    const out = {};
    // capítulo 1: la presentación va paso a paso (flotar, atrapar una nubecita, beber, llover sobre el huerto, vapor)
    const ST0 = N.story, H = N.hist, pre = () => ST0.preP();
    const sigue = (s, f) => { for (let i = 0; i < s * 2 && !f(); i++) { const m = H.mis; if (m) { P.tx = m[0]; P.ty = m[1]; } step(.5); } return f(); };
    step(3); out.pre0 = N.tip === "pre_vuela" && document.getElementById("histPanel").hidden;
    P.tx = P.x - 1200; P.ty = P.y + 300; step(8); out.preVuela = pre() >= 1;
    step(6); out.preNube = pre() >= 2 || !!(ST0.PRQ.c && ST0.stLibre(ST0.PRQ.c.x, ST0.PRQ.c.y)) && sigue(30, () => pre() >= 2); // a veces ya la ha atrapado por el camino
    out.drank = sigue(40, () => pre() >= 3) && P.w > 30;
    out.calma = !H.petQ.length && !N.fun.ev; // durante la presentación nadie pide nada ni hay sucesos
    out.granja = sigue(90, () => ST0.PRQ.f && Math.hypot(P.x - ST0.PRQ.f.x - ST0.PRQ.f.w / 2, P.y - ST0.PRQ.f.y - ST0.PRQ.f.h / 2) < 80);
    document.getElementById("btnRain").click(); step(5); if (P.rain) document.getElementById("btnRain").click();
    out.rained = !!N.save.ach.gotas && pre() >= 4;
    sigue(60, () => pre() >= 5); step(4);
    out.preFin = ST0.preHecha() && !document.getElementById("histPanel").hidden && document.getElementById("histTitle").textContent === "Un vecino con mucha hambre";
    document.getElementById("btnHist").click();
    // la zona del capítulo 1: lago, pueblo y granja; el aeródromo, la feria y la ciudad (2) y el bosque y el viñedo (3), cerrados
    out.zona = ST0.stLibre(2100, 4800) && ST0.stLibre(4700, 3300) && ST0.stLibre(6300, 4300) && !ST0.stLibre(3600, 3700) && !ST0.stLibre(3500, 5450) && !ST0.stLibre(8380, 5330) && !ST0.stLibre(2200, 1700) && !ST0.stLibre(4700, 1850);
    N.gain(N.need(N.save.lvl));
    out.levelled = N.save.lvl >= 2 && N.pend >= 1;
    step(120);
    // nada que hacer tras las barreras: nubes sueltas, vapor, rivales y fuego, solo en zona abierta
    const libre = (x, y) => ST0.capAt(x, y) <= ST0.stS().cap; // la rejilla de 128 px con la que se dibujan las barreras
    out.tras = N.clouds.filter(c => !c.fixed && !c.stFin && !libre(c.x, c.y)).length + N.motes.filter(m => !libre(m.x, m.y)).length + N.rivals.filter(c => !libre(c.x, c.y)).length;
    out.achievements = N.ACH.length;
    out.missions = N.MIS.length;
    // modo historia: se empieza en el capítulo 1 y la barrera no deja ir a la ciudad
    const ST = N.story, cards = () => { for (let i = 0; i < 6 && !document.getElementById("histPanel").hidden; i++) document.getElementById("btnHist").click(); };
    cards();
    out.cap = ST.stS().cap;
    P.tx = 8380; P.ty = 5330; step(40); out.barrera = ST.stLibre(P.x, P.y) && !ST.stLibre(8380, 5330);
    // el Glotón aparece cuando estás preparada y su combate corre sin errores
    for (const m of N.MIS) if (m[0] === 1) N.save.mis[m[1]] = 1; P.m = 3; P.w = 300; N.save.hist.seen.h1 = 1; N.save.c.sen = 1;
    cards(); step(8); out.jefe = !!(ST.b && !ST.b.out);
    step(30); out.jefeSigue = !!ST.b;
    // al vencerlo se abre el capítulo 2 y llega el rayo
    if (ST.b) { ST.b.gana = 1; step(1); } step(1); cards(); step(1); cards();
    out.cap2 = ST.stS().cap === 2 && ST.stLibre(8380, 5330) && !!N.save.ups.rayo;
    // capítulo 2: con las misiones y los vigías, la Escuadrilla llega al aeródromo; vencida, se abre el capítulo 3 con el trueno
    for (const m of N.MIS) if (m[0] === 2) N.save.mis[m[1]] = 1; for (const V of N.esc.ESC.VIG) N.esc.stEsc().vig[V.id] = 1;
    P.x = P.tx = 3800; P.y = P.ty = 3750; P.m = Math.max(P.m, 3); P.w = 100 * P.m; step(8); out.escuadrilla = !!(ST.b && !ST.b.out && ST.b.D.id === "escuadrilla");
    step(20); out.escSigue = !!ST.b; if (ST.b) { ST.b.gana = 1; step(1); } step(1); cards(); step(1); cards();
    out.cap3 = ST.stS().cap === 3 && !!N.save.ups.trueno;
    return out;
  });
  // el mapa grande se abre con M, se mueve, se amplía y se cierra
  await page.evaluate(() => { document.getElementById("histPanel").hidden = true; document.getElementById("pausePanel").hidden = true; });
  await page.keyboard.press("m"); await page.waitForTimeout(300);
  r.mapa = await page.evaluate(() => !document.getElementById("mapPanel").hidden);
  await page.mouse.move(640, 400); await page.mouse.down(); await page.mouse.move(500, 300, { steps: 5 }); await page.mouse.up();
  await page.mouse.wheel(0, -400); await page.waitForTimeout(200);
  await page.mouse.click(640, 380); await page.waitForTimeout(100);
  await page.keyboard.press("Escape"); await page.waitForTimeout(200);
  r.mapaCierra = await page.evaluate(() => document.getElementById("mapPanel").hidden);
  // una partida de antes (con poderes y regiones vistas) se coloca en su capítulo y no pierde nada: con el tornado, el 9
  const page2 = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  page2.on("pageerror", e => errors.push(e.message));
  await page2.goto("file://" + path.resolve(__dirname, "..", "index.html"));
  await page2.evaluate(() => { localStorage.setItem("vidanube.v2", JSON.stringify({ ach: { sorbo: 1, gotas: 1, rayo: 1, isla: 1 }, m: 9, w: 500, x: 5600, y: 4000, seen: { lago: 1, ciudad: 1, bosque: 1, puerto: 1, montana: 1, nieve: 1, industria: 1 }, lvl: 9, xp: 10, ups: { rayo: 2, tornado: 1 }, forms: { cumulo: 1 }, form: "cumulo", mis: { a1: 1, a2: 1 }, c: {}, day: 5, motes: 40, wetP: 3, harv: 0, burnt: 0, ext: 0, found: 1, rescued: 0, t: .3, karma: 0, ft: {} })); });
  await page2.reload(); await page2.click("#btnStart"); await page2.waitForTimeout(400);
  r.vieja = await page2.evaluate(() => { const N = window.__nube, S = N.story.stS(); return { cap: S.cap, m: N.P.m, rayo: N.save.ups.rayo, tornado: N.save.ups.tornado, nevada: N.save.ups.nevada || 0 }; });

  const fails = [];
  if (!r.pre0) fails.push("la partida nueva no empieza con la vieja nube en el bocadillo (y sin tarjeta)");
  if (!r.preVuela || !r.preNube) fails.push("la presentación no avanza al flotar o al atrapar la nubecita");
  if (!r.calma) fails.push("durante la presentación hay peticiones o sucesos");
  if (!r.granja) fails.push("la flecha no lleva a la granja rodeando las barreras");
  if (!r.preFin) fails.push("al acabar la presentación no sale la tarjeta del Glotón");
  if (!r.zona) fails.push("la zona del capítulo 1 no es la esperada (lago, pueblo y granja abiertos; aeródromo, feria, ciudad, bosque y viñedo cerrados)");
  if (r.tras) fails.push("hay " + r.tras + " cosas con las que jugar tras las barreras");
  if (!r.drank) fails.push("la nube no bebe en el lago");
  if (!r.rained) fails.push("llover sobre el huerto no da el logro 'Cuatro gotas' o no avanza la presentación");
  if (!r.levelled) fails.push("la experiencia no sube de nivel");
  if (r.achievements < 100) fails.push("hay menos de 100 logros");
  if (r.cap !== 1) fails.push("la partida nueva no empieza en el capítulo 1");
  if (!r.barrera) fails.push("la barrera no impide ir a la ciudad en el capítulo 1");
  if (!r.jefe) fails.push("el Glotón no aparece al estar preparada");
  if (!r.cap2) fails.push("al vencer al Glotón no se abre el capítulo 2 con el rayo");
  if (!r.escuadrilla || !r.escSigue) fails.push("la Escuadrilla Siembranubes no aparece al estar preparada");
  if (!r.cap3) fails.push("al vencer a la Escuadrilla no se abre el capítulo 3 con el trueno");
  if (!r.mapa || !r.mapaCierra) fails.push("el mapa grande no se abre o no se cierra");
  if (!r.vieja || r.vieja.cap !== 9 || r.vieja.m !== 9 || r.vieja.rayo !== 2 || r.vieja.tornado !== 1 || !r.vieja.nevada) fails.push("una partida de antes no se adapta bien: " + JSON.stringify(r.vieja));
  fails.push(...errors.map(e => "error de JavaScript: " + e));

  await browser.close();
  console.log(JSON.stringify(r));
  if (fails.length) { console.error("FALLA:\n- " + fails.join("\n- ")); process.exit(1); }
  console.log("OK: el juego arranca y lo básico funciona.");
})();
