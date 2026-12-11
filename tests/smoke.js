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
    P.x = P.tx = N.LAKE.x; P.y = P.ty = N.LAKE.y; step(6);
    out.drank = P.w > 30;
    document.getElementById("btnRain").click(); step(4); document.getElementById("btnRain").click();
    out.rained = !!N.save.ach.gotas;
    N.gain(40);
    out.levelled = N.save.lvl >= 2 && N.pend >= 1;
    step(120);
    out.achievements = N.ACH.length;
    out.missions = N.MIS.length;
    // modo historia: se empieza en el capítulo 1 y la barrera no deja ir a la ciudad
    const ST = N.story, cards = () => { for (let i = 0; i < 6 && !document.getElementById("histPanel").hidden; i++) document.getElementById("btnHist").click(); };
    cards();
    out.cap = ST.stS().cap;
    P.tx = 8380; P.ty = 5330; step(40); out.barrera = ST.stLibre(P.x, P.y) && !ST.stLibre(8380, 5330);
    // el Glotón aparece cuando estás preparada y su combate corre sin errores
    for (const m of N.MIS) if (m[0] === 1) N.save.mis[m[1]] = 1; P.m = 3; P.w = 300; N.save.hist.seen.h1 = 1;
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
  if (!r.drank) fails.push("la nube no bebe en el lago");
  if (!r.rained) fails.push("llover no da el logro 'Cuatro gotas'");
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
