// Nada que hacer tras las barreras: juega una partida nueva del capítulo 1 durante N minutos simulados (10 por defecto)
// paseando por toda la zona abierta, sobre todo pegada a los bordes, y cada medio segundo apunta lo que se puede tocar,
// comer, recoger o atender y está al otro lado de una barrera (con la rejilla de 128 px con la que se dibujan):
// nubes sueltas (las que se están deshaciendo no cuentan), vapor, rivales, sucesos de Diversión, corrientes, peticiones,
// árboles ardiendo, la avioneta del aeródromo en el aire y la flecha dorada. Falla si encuentra algo.
// Uso: node tests/barreras.js [minutos=10] [semilla=1]
const { chromium } = require("playwright");
const path = require("path");
const MIN = +(process.argv[2] || 10), SEED = +(process.argv[3] || 1);
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.addInitScript(seed => {
    let s = seed * 2654435761 >>> 0;
    Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    try { localStorage.clear(); } catch (e) {}
  }, SEED);
  await page.goto("file://" + path.resolve(__dirname, "..", "index.html"));
  await page.click("#btnStart");
  await page.waitForTimeout(300);
  await page.evaluate(() => { const N = window.__nube; N.pause(true); document.getElementById("pausePanel").hidden = true; window.__aud = { t: 0, n: {}, ej: {}, tg: null, visto: 0 }; });
  for (let m = 0; m < MIN; m++) {
    await page.evaluate(() => {
      const N = window.__nube, P = N.P, ST = N.story, A = window.__aud, F = N.fun.FUN, dt = 1 / 30;
      const cap = () => ST.stS().cap, libre = (x, y) => ST.capAt(x, y) <= cap();
      const mal = (k, x, y) => { A.n[k] = (A.n[k] || 0) + 1; if (!A.ej[k]) A.ej[k] = [Math.round(x), Math.round(y), Math.round(A.t)]; };
      for (let i = 0; i < 1800; i++) {
        if (!document.getElementById("histPanel").hidden) document.getElementById("btnHist").click();
        // piloto: primero la presentación (sigue la flecha); luego pasea de un sitio abierto a otro, a menudo junto a una barrera
        if (i % 30 === 0) {
          const h = N.hist.mis;
          if (!ST.preHecha() && h) { P.tx = h[0]; P.ty = h[1]; const k = ST.PRE[ST.preP()].k, q = ST.PRQ;
            const on = k === "llover" && q.f && Math.hypot(P.x - q.f.x - q.f.w / 2, P.y - q.f.y - q.f.h / 2) < 150; if (on !== P.rain) document.getElementById("btnRain").click(); }
          else if (!ST.preHecha() && ST.PRE[ST.preP()].k === "vuela") { P.tx = P.x - 900; P.ty = P.y + 200; }
          else {
            if (!A.tg || Math.hypot(P.x - A.tg[0], P.y - A.tg[1]) < 200 || A.t > A.tgT) {
              for (let k = 0; k < 60; k++) { const x = 100 + Math.random() * 10200, y = 100 + Math.random() * 7400; if (!libre(x, y)) continue;
                let borde = false; for (let a = 0; a < 6.28; a += .8) if (!libre(x + Math.cos(a) * 500, y + Math.sin(a) * 500)) borde = true;
                if (borde || Math.random() < .3) { A.tg = [x, y]; A.tgT = A.t + 60; break; } } }
            const w = ST.stRumbo(A.tg[0], A.tg[1]); P.tx = w ? w[0] : A.tg[0]; P.ty = w ? w[1] : A.tg[1];
            if (P.w < 60 * P.m) { P.tx = N.LAKE.x; P.ty = N.LAKE.y; const w2 = ST.stRumbo(P.tx, P.ty); if (w2) { P.tx = w2[0]; P.ty = w2[1]; } }
            if (P.rain) document.getElementById("btnRain").click();
          }
        }
        N.update(dt); A.t += dt;
        if (i % 15) continue;
        // lo que se puede tocar, tras una barrera
        for (const c of N.clouds) if (!c.fixed && !c.stFin && !libre(c.x, c.y)) mal("nube", c.x, c.y);
        for (const o of N.motes) if (!libre(o.x, o.y)) mal("vapor", o.x, o.y);
        for (const c of N.rivals) if (!libre(c.x, c.y)) mal("rival", c.x, c.y);
        for (const t of N.trees) if (t.st === 1 && !libre(t.x, t.y)) mal("fuego", t.x, t.y);
        for (const q of N.hist.petQ) if (!libre(q.x, q.y)) mal("peticion", q.x, q.y);
        for (const j of F.jets) for (const p of j.pts) if (!libre(p[0], p[1])) { mal("corriente", p[0], p[1]); break; }
        const e = F.ev; if (e) { const ps = e.k === "frente" ? e.cl.filter(c => !c.fl && N.clouds.includes(c) && !c.stFin).map(c => [c.x, c.y]) : e.k === "fuego" ? e.grp.filter(t => t.st === 1).map(t => [t.x, t.y]) : e.k === "banco" ? [[e.x, e.y]] : e.k === "herida" ? [[e.c.x, e.c.y]] : [];
          for (const p of ps) if (!libre(p[0], p[1])) { mal("suceso " + e.k, p[0], p[1]); break; } }
        const h = N.hist.mis; if (h && !libre(h[0], h[1])) mal("flecha", h[0], h[1]);
        const av = ST.MUNDO.E.av; if (av.st !== "park" && cap() < 2) mal("avioneta del aeródromo", av.x, av.y);
        if (N.seedPlane && !libre(N.seedPlane.x, N.seedPlane.y)) mal("avioneta siembranubes", N.seedPlane.x, N.seedPlane.y);
        for (const f of N.flocks || []) if (!libre(f.x, f.y)) A.aves = (A.aves || 0) + 1;
      }
    });
  }
  const A = await page.evaluate(() => { const N = window.__nube, ST = N.story; return Object.assign(window.__aud, { cap: ST.stS().cap, pre: ST.preP(), m: N.P.m, nubes: N.clouds.length }); });
  await browser.close();
  console.log("Minutos: " + MIN + " · capítulo al acabar: " + A.cap + " · presentación: paso " + A.pre + " · tamaño " + A.m + " · nubes " + A.nubes);
  const ks = Object.keys(A.n);
  if (!ks.length) console.log("Nada interactivo tras las barreras.");
  for (const k of ks) console.log("TRAS LA BARRERA: " + k + " ×" + A.n[k] + " (la primera en " + A.ej[k][0] + "," + A.ej[k][1] + " a los " + A.ej[k][2] + " s)");
  if (errors.length) console.error("Errores de JavaScript:\n- " + errors.join("\n- "));
  if (ks.length || errors.length) process.exit(1);
})();
