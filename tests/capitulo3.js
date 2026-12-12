// Prueba del capítulo 3 (el bosque y la Humareda): juega el capítulo entero en un navegador sin ventana, con el tiempo
// simulado, y falla si algo no funciona o si hay errores de JavaScript.
// Misiones (estorninos, rival, bocanadas y rescoldos en el orden del viento, con un error a propósito), preparación
// (ciervos al prado a truenos y agua), una derrota a propósito (llover encima de la Humareda hasta que te envuelve) y
// una victoria con el piloto (focos de arriba abajo, trueno para dispersarla, trueno para rematarla) que abre el capítulo 4.
// Uso: node tests/capitulo3.js   (con NODE_PATH=/opt/node22/lib/node_modules si playwright no está en node_modules)
const { chromium } = require("playwright");
const path = require("path");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
  await page.goto("file://" + path.resolve(__dirname, "..", "index.html"));
  await page.click("#btnStart");
  await page.waitForTimeout(300);

  const r = await page.evaluate(() => {
    const N = window.__nube, P = N.P, ST = N.story, H = N.h3, S = N.save, out = { t: {} };
    if (N.pause) N.pause(true);
    document.getElementById("pausePanel").hidden = true;
    if (N.rl) N.rl.ignoreUI = true;
    const dt = 1 / 30, d = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
    let T = 0;
    const cards = () => { for (let i = 0; i < 6 && !document.getElementById("histPanel").hidden; i++) document.getElementById("btnHist").click(); };
    let rivOk = false;
    const tick = () => { cards(); if (!rivOk) N.rivals.length = 0; N.update(dt); T += dt; }; // sin rivales que molesten (salvo en su misión)
    const step = s => { for (let i = 0; i < s * 30; i++) tick(); };
    const cap = () => 100 * P.m * (1 + .25 * (S.ups.deposito || 0));
    const rad = () => 52 + 24 * Math.sqrt(P.m);
    const rainOn = () => P.rain;
    const setRain = v => { if (rainOn() !== v) document.getElementById("btnRain").click(); };
    const go = (x, y) => { P.tx = x; P.ty = y; };
    const pr = (f, a) => f.x * Math.cos(a) + f.y * Math.sin(a);
    const arriba = (L, a) => L.filter(f => f.on).reduce((m, f) => !m || pr(f, a) < pr(m, a) ? f : m, null);
    const abajo = (L, a) => L.filter(f => f.on).reduce((m, f) => !m || pr(f, a) > pr(m, a) ? f : m, null);
    const beber = () => { setRain(false); go(1500, 2500); };
    let bebiendo = false; const sed = (k) => { if (P.w < cap() * (k || .3)) bebiendo = true; if (P.w > cap() * .85) bebiendo = false; return bebiendo; }; // bebe hasta llenarse

    ST.stSaltar(3); P.m = 4; P.w = cap(); P.x = P.tx = 3300; P.y = P.ty = 1900; step(1);
    out.cap = ST.stS().cap;
    out.mis = N.MIS.filter(m => m[0] === 3).map(m => m[1]).join(",");
    out.jefe = ST.CAPI[3].jefe;

    // 1) estorninos: la lluvia no los asusta, el trueno sí
    const K = H.H3E; P.x = P.tx = K.x; P.y = P.ty = K.y + 60; setRain(true); step(3); setRain(false);
    out.estLluvia = K.st === "in";
    ST.trueno(); step(1); out.k3f = !!S.mis.k3f;

    // 2) una rival aturdida
    P.w = cap(); ST.TRU.cd = 0; rivOk = true;
    N.rivals.push({ x: P.x + 160, y: P.y, m: 2, r: 52 + 24 * Math.sqrt(2), pf: [{ a: 0, d: .3, s: .6 }, { a: 2, d: .3, s: .6 }], h: 0, ph: 0, stun: 0 });
    ST.trueno(); step(1); out.k3g = !!S.mis.k3g; rivOk = false;

    // 3) rescoldos: aparecen al entrar en el bosque; primero uno mal (el de abajo) para ver que vuelve a prender
    P.w = cap(); P.x = P.tx = 2200; P.y = P.ty = 1700; let t0 = T; while (!H.ev && T - t0 < 90) tick(); out.ev = !!H.ev; if (!H.ev) out.evNo = [Math.round(P.x), Math.round(P.y), H.H3.evCd.toFixed(1), N.zoneAt(P.x, P.y), document.getElementById("histPanel").hidden, !!ST.b].join(" ");
    if (H.ev) {
      const ev = H.ev; out.t.rescoldos = Math.round(T);
      // bocanadas: con lluvia crecen
      const b0 = N.h3.H3.boc.find(o => !o.gone); go(b0.x, b0.y); t0 = T; while (d(P.x, P.y, b0.x, b0.y) > 30 && T - t0 < 20) tick();
      P.x = P.tx = b0.x; P.y = P.ty = b0.y; const r0 = b0.r; let rM = r0; setRain(true); for (let i = 0; i < 90; i++) { P.x = P.tx = b0.x; P.y = P.ty = b0.y; P.vx = P.vy = 0; tick(); rM = Math.max(rM, b0.r); } out.bocInfo = [r0, Math.round(rM), P.rain, Math.round(P.w), b0.gone, N.h3.H3.boc.length].join(" "); setRain(false); out.bocCrece = rM > r0 + 8;
      // el de abajo primero: debe volver a encenderse
      const mal = abajo(ev.fo, ev.wa); P.w = cap();
      setRain(true); t0 = T; while (mal.on && T - t0 < 15) { P.x = P.tx = mal.x; P.y = P.ty = mal.y; P.vx = P.vy = 0; tick(); } setRain(false); step(2.5);
      out.reenciende = mal.on === 1 && ev.err >= 1; out.malInfo = [mal.on, mal.rel, ev.err, ev.fo.map(f => f.on).join("")].join(" ");
      // ahora bien: de arriba abajo, y truenos a las bocanadas que pillen cerca
      t0 = T;
      while (!ev.fin && T - t0 < 220) { // con margen: a veces tiene que ir a beber a mitad
        if (sed()) { beber(); tick(); continue; }
        const near = N.h3.H3.boc.find(o => !o.gone && d(o.x, o.y, P.x, P.y) < 200);
        if (near && ST.TRU.cd <= 0) ST.trueno();
        const f = arriba(ev.fo, ev.wa); if (!f) { tick(); continue; }
        go(f.x, f.y); setRain(d(P.x, P.y, f.x, f.y) < rad() * .5); tick();
      }
      setRain(false); step(1); out.k3i = !!S.mis.k3i; out.t.rescoldosFin = Math.round(T);
      // si faltan bocanadas, otra tanda de rescoldos
      t0 = T;
      while (!S.mis.k3h && T - t0 < 150) {
        if (sed(.35)) { beber(); tick(); continue; }
        const o = N.h3.H3.boc.find(o => !o.gone);
        if (o) { go(o.x, o.y); if (d(o.x, o.y, P.x, P.y) < 150 && ST.TRU.cd <= 0) ST.trueno(); }
        else go(2200, 1700);
        tick();
      }
      out.k3h = !!S.mis.k3h;
    }
    out.misHechas = ST.misHechas(3);

    // 4) preparación: los ciervos al prado, a truenos
    t0 = T; let tr = 0; const PR = H.H3_PRADO;
    while (!H.stH3().cs && T - t0 < 200) {
      if (sed()) { beber(); tick(); continue; }
      const c = H.h3HerdC(), l = d(c[0], c[1], PR.x, PR.y) || 1, bx = c[0] + (c[0] - PR.x) / l * 170, by = c[1] + (c[1] - PR.y) / l * 170;
      go(bx, by); if (d(P.x, P.y, bx, by) < 60 && ST.TRU.cd <= 0) { ST.trueno(); tr++; } tick();
    }
    out.ciervos = !!H.stH3().cs; out.ciervosTruenos = tr; out.t.ciervos = Math.round(T - t0);
    // agua: a la charca del bosque
    t0 = T; while (P.w < cap() * .95 && T - t0 < 90) { beber(); tick(); }
    out.listo = ST.jfListo(ST.JEFES.humareda);

    // 5) llega la Humareda. Primero una derrota a propósito: llover encima hasta que crece y te envuelve
    t0 = T; while (!ST.b && T - t0 < 20) tick(); out.aparece = !!ST.b;
    const b1 = ST.b; out.b1 = !!b1;
    if (b1) {
      t0 = T; while (!b1.out && T - t0 < 60) { const bb = ST.b; go(bb.x, bb.y + 10); setRain(d(P.x, P.y, bb.x, bb.y) < rad() * .8 + bb.r * .5 - 20); if (P.w < cap() * .2) P.w = cap(); tick(); }
      setRain(false); out.derrota = !!b1.lose; out.derrotaPor = b1.pierde || ""; out.mTrasPerder = P.m;
    }

    // 6) vuelve a los 20 s: el piloto la vence
    P.m = Math.max(P.m, 4); P.w = cap(); t0 = T;
    while ((!ST.b || ST.b === b1) && T - t0 < 90) { if (P.w < cap() * .85) beber(); else go(H.H3_AR.x, H.H3_AR.y); tick(); } // se recupera y vuelve
    const b = ST.b; out.vuelve = !!b && b !== b1;
    const fases = [], hp = []; let esq = 0, truenos = 0, malos = 0;
    if (b) {
      const tb = T;
      while (!b.out && T - tb < 600) {
        const Rd = rad(), C = cap();
        if (b.ph > (fases.length ? fases[fases.length - 1][0] : 1)) fases.push([b.ph, Math.round(T - tb)]);
        // esquivar los avisos del suelo
        let huye = false;
        for (const o of b.av) {
          const den = o.k === "franja" ? (() => { const dx = P.x - o.x, dy = P.y - o.y, c = Math.cos(o.a), s = Math.sin(o.a), u = dx * c + dy * s, v = -dx * s + dy * c; return u > -o.w * .3 && u < o.l && Math.abs(v) < o.w / 2 + Rd * .6; })() : d(P.x, P.y, o.x, o.y) < o.r + Rd * .5;
          if (den) { huye = true; setRain(false); if (o.k === "franja") { const nx = -Math.sin(o.a), ny = Math.cos(o.a), sd = ((P.x - o.x) * nx + (P.y - o.y) * ny) > 0 ? 1 : -1; go(P.x + nx * sd * 500, P.y + ny * sd * 500); } else { const l = d(P.x, P.y, o.x, o.y) || 1, k = o.r + Rd * .6 + 80; go(o.x + (P.x - o.x) / l * k, o.y + (P.y - o.y) / l * k); } esq++; break; }
        }
        if (!huye) {
          const lit = b.fo.filter(f => f.on);
          if (!b.fed && ST.TRU.cd <= 0 && d(P.x, P.y, b.x, b.y) < 380 && P.w > C * .13) { ST.trueno(); truenos++; } // rematarla si se puede, aunque tengas sed
          if (sed(.22)) beber();
          else if (!lit.length && !b.fo.some(f => f.rel > 0)) { setRain(false); go(b.x, b.y); if (d(P.x, P.y, b.x, b.y) < 380 && ST.TRU.cd <= 0) { ST.trueno(); truenos++; } }
          else if (lit.length) {
            const f = (b.ph === 3 && lit.find(f => f.md)) || arriba(b.fo, b.wa), tapa = b.disp <= 0 && d(f.x, f.y, b.x, b.y) < b.r * .5 + Rd * .8 + 60;
            if (tapa) { setRain(false); if (ST.TRU.cd <= 0) { go(b.x, b.y); if (d(P.x, P.y, b.x, b.y) < 380) { ST.trueno(); truenos++; } } else { const l = d(P.x, P.y, b.x, b.y) || 1; go(b.x + (P.x - b.x) / l * (b.r + Rd + 120), b.y + (P.y - b.y) / l * (b.r + Rd + 120)); } }
            else { go(f.x, f.y); const sobre = b.disp <= 0 && d(P.x, P.y, b.x, b.y) < Rd * .8 + b.r * .5 + 40; setRain(d(P.x, P.y, f.x, f.y) < Rd * .5 && !sobre); }
          } else setRain(false);
        }
        if (b.err > malos) malos = b.err;
        tick();
        if (Math.round(T * 30) % 150 === 0) hp.push(Math.round(b.hp));
      }
      setRain(false);
      out.gana = !!b.win; out.t.combate = Math.round(T - tb); out.fases = JSON.stringify(fases); out.esquivados = esq; out.truenos = truenos; out.malos = malos;
      out.llovido = b.llovido; out.pierde = b.pierde || ""; out.hp = hp.join(" ");
    }
    step(2); cards(); step(1); cards(); step(1);
    out.cap4 = ST.stS().cap === 4 && !!S.ups.rafaga && ST.stLibre(2300, 6000);
    out.logro = !!S.ach.jf_humareda;
    out.tTotal = Math.round(T);
    return out;
  });

  // una partida guardada que ya pasó el capítulo 3 tiene sus misiones nuevas hechas
  const page2 = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  page2.on("pageerror", e => errors.push(e.message));
  await page2.goto("file://" + path.resolve(__dirname, "..", "index.html"));
  await page2.evaluate(() => { localStorage.setItem("vidanube.v2", JSON.stringify({ ach: { sorbo: 1, gotas: 1, rayo: 1 }, m: 6, w: 300, x: 5600, y: 4000, seen: { lago: 1, ciudad: 1, bosque: 1, puerto: 1 }, lvl: 7, xp: 10, ups: { rayo: 1, rafaga: 1 }, forms: { cumulo: 1 }, form: "cumulo", mis: {}, c: {}, day: 3, motes: 0, wetP: 0, harv: 0, burnt: 0, ext: 0, found: 0, rescued: 0, t: .3, karma: 0, ft: {} })); });
  await page2.reload(); await page2.click("#btnStart"); await page2.waitForTimeout(500);
  r.vieja = await page2.evaluate(() => { const N = window.__nube; return { cap: N.story.stS().cap, k3: N.MIS.filter(m => m[0] === 3).every(m => N.save.mis[m[1]]) }; });

  await browser.close();
  console.log(JSON.stringify(r, null, 1));
  const fails = [];
  if (r.cap !== 3 || r.jefe !== "humareda" || r.mis !== "k3f,k3h,k3i,k3g") fails.push("el capítulo 3 no tiene sus misiones o su jefe");
  if (!r.estLluvia || !r.k3f) fails.push("los estorninos no reaccionan bien (la lluvia no debe asustarlos, el trueno sí)");
  if (!r.k3g) fails.push("aturdir a una rival con el trueno no cumple la misión");
  if (!r.ev || !r.bocCrece || !r.reenciende || !r.k3i || !r.k3h) fails.push("los rescoldos o las bocanadas no funcionan como deben");
  if (!r.ciervos || !r.listo || !r.aparece) fails.push("la preparación (ciervos y agua) no deja llegar a la Humareda");
  if (!r.derrota) fails.push("llover encima de la Humareda no acaba en derrota");
  if (!r.vuelve || !r.gana) fails.push("la Humareda no vuelve tras perder o el piloto no la vence");
  if (!r.cap4 || !r.logro) fails.push("al vencer a la Humareda no se abre el capítulo 4 con la ráfaga");
  if (!r.vieja || r.vieja.cap !== 4 || !r.vieja.k3) fails.push("una partida que ya pasó el capítulo 3 no tiene sus misiones hechas: " + JSON.stringify(r.vieja));
  fails.push(...errors.map(e => "error de JavaScript: " + e));
  if (fails.length) { console.error("FALLA:\n- " + fails.join("\n- ")); process.exit(1); }
  console.log("OK: el capítulo 3 se juega de principio a fin.");
})();
