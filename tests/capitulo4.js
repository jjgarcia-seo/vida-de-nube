// Prueba del capítulo 4 (la costa y la Galerna): juega el capítulo entero en un navegador sin ventana, con el tiempo
// simulado, y falla si algo no funciona o si hay errores de JavaScript.
// Misiones (boyas: sin ráfaga no se llega y con ráfaga sí; barcas a puerto; pistas de la isla; el náufrago), una derrota a
// propósito (se lleva las tres barcas) y una victoria con el piloto (ojo, barcas y el ojo que señala el humo), que abre el 5.
// Con TORPE=1 el piloto juega como un novato (tarda en reaccionar, elige mal algún ojo, salva antes las barcas): mide el ritmo.
// Uso: node tests/capitulo4.js [semilla] [html]   (con NODE_PATH=/opt/node22/lib/node_modules si playwright no está)
const { chromium } = require("playwright");
const path = require("path");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.addInitScript(s => {
    try { localStorage.clear(); } catch (e) {}
    let a = s * 7919 + 13; if (s) Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }, +process.argv[2] || 0);
  await page.goto("file://" + path.resolve(process.argv[3] || path.resolve(__dirname, "..", "index.html")));
  await page.click("#btnStart");
  await page.waitForTimeout(300);

  const r = await page.evaluate(torpe => {
    const N = window.__nube, P = N.P, ST = N.story, Q = N.h4, H = Q.H4, S = N.save, out = { t: {} };
    if (N.pause) N.pause(true);
    document.getElementById("pausePanel").hidden = true;
    if (N.rl) N.rl.ignoreUI = true;
    const dt = 1 / 30, d = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
    let T = 0;
    const cards = () => { for (let i = 0; i < 6 && !document.getElementById("histPanel").hidden; i++) document.getElementById("btnHist").click(); };
    const tick = () => { cards(); N.rivals.length = 0; N.update(dt); T += dt; };
    const step = s => { for (let i = 0; i < s * 30; i++) tick(); };
    const cap = () => 100 * P.m * (1 + .25 * (S.ups.deposito || 0));
    const setRain = v => { if (P.rain !== v) document.getElementById("btnRain").click(); };
    const go = (x, y) => { P.tx = x; P.ty = y; };
    // entrar en un molinete: se acerca hasta el borde y, con la ráfaga lista, sale disparada hacia el centro
    const entra = (x, y, R) => { const dd = d(P.x, P.y, x, y); go(x, y); if (dd < R + 25 && P.dashCd <= 0) N.dash(); };
    // empujar una barca: ponerse detrás (del lado contrario al destino) y soltar la ráfaga
    const empuja = (q, tx, ty) => {
      const l = d(q.x, q.y, tx, ty) || 1, ux = (tx - q.x) / l, uy = (ty - q.y) / l, bx = q.x - ux * 170, by = q.y - uy * 170;
      const u = (P.x - q.x) * ux + (P.y - q.y) * uy, v = Math.abs(-(P.x - q.x) * uy + (P.y - q.y) * ux);
      if (P.dash > 0 || u < -70 && v < 45) { go(q.x + ux * 400, q.y + uy * 400); if (u < -70 && P.dashCd <= 0) N.dash(); }
      else if (u > -70 && v < 150) go(P.x - uy * 200 * (v > 0 ? 1 : 1) - ux * 200, P.y + ux * 200 - uy * 200); else go(bx, by);
    };

    ST.stSaltar(4); P.m = 8; P.w = cap(); P.x = P.tx = 3500; P.y = P.ty = 6350; step(1);
    out.cap = ST.stS().cap; out.mis = N.MIS.filter(m => m[0] === 4).map(m => m[1]).join(",");

    // 1) boyas: sin ráfaga no se llega (20 s intentándolo desde varios lados); con ráfaga, sí
    let min = 1e9, t0 = T; const o0 = H.BOY[0]; while (T - t0 < 24) { const k = Math.floor((T - t0) / 6); if ((T - t0) % 6 < dt) { P.x = o0.x + Math.cos(k * 1.57) * 300; P.y = o0.y + Math.sin(k * 1.57) * 300; } go(o0.x, o0.y); tick(); min = Math.min(min, d(P.x, P.y, o0.x, o0.y)); }
    out.sinRafaga = Math.round(min); out.boySin = Q.stH4().boy;
    t0 = T; while (!S.mis.k4f && T - t0 < 200) { const i = [0, 1, 2].find(i => !(Q.stH4().boy & 1 << i)); if (i !== undefined) entra(H.BOY[i].x, H.BOY[i].y, H.BR); tick(); }
    out.k4f = !!S.mis.k4f; out.t.boyas = Math.round(T - t0);

    // 2) barcas a puerto
    t0 = T; while (!S.mis.k4g && T - t0 < 400) { const q = H.bar.filter(q => !(Q.stH4().bar & 1 << q.i)).sort((a, b) => d(a.x, a.y, P.x, P.y) - d(b.x, b.y, P.x, P.y))[0]; if (q) empuja(q, H.DOCK.x, H.DOCK.y); tick(); }
    out.k4g = !!S.mis.k4g; out.t.barcas = Math.round(T - t0);

    // 3) pistas hasta la isla, y el náufrago
    t0 = T; for (const p of [H.PIS[0], H.PIS[1], { x: 8900, y: 7230 }]) { while (d(P.x, P.y, p.x, p.y) > 60 && T - t0 < 200) { go(p.x, p.y); tick(); } }
    step(1); out.pis = Q.stH4().pis; out.k4d = !!S.mis.k4d; out.t.isla = Math.round(T - t0);
    t0 = T; setRain(true); while (N.isl.water < 1 && T - t0 < 60) { go(8900, 7230); P.w = Math.max(P.w, 50); tick(); } setRain(false);
    while (!S.mis.k4e && T - t0 < 200) { P.w = cap(); go(8955, 7205); if (d(P.x, P.y, 8955, 7205) < 12 && !(N.isl.fire > 0)) N.strike(); tick(); }
    out.k4e = !!S.mis.k4e; out.t.naufrago = Math.round(T - t0);
    out.misHechas = ST.misHechas(4);

    // 4) la jefa: en la fase 2 no salva las barcas y pierde
    const llega = () => { let t = T; while (!(ST.b && !ST.b.out) && T - t < 60) { go(H.AR.x, H.AR.y + 150); tick(); } return !!ST.b && !ST.b.out; };
    out.aparece = llega();
    if (out.aparece) {
      const b = ST.b, m0 = P.m; b.hp = 66; t0 = T; while (!b.out && T - t0 < 150) { go(6900, 6600); if (P.dash > 0) P.dash = 0; tick(); }
      out.derrota = !!b.lose; out.pierde = b.pierde; out.m = [m0, P.m]; out.t.derrota = Math.round(T - t0);
    }
    step(25);

    // 5) victoria con el piloto
    P.m = Math.max(P.m, 8); out.vuelve = llega(); const L = out.log = [];
    for (let intento = 0; intento < 4 && !ST.stS().jef.galerna; intento++) {
      if (!llega()) break; const b = ST.b; t0 = T; let ph = 0, tP = T, reac = 0, elige = null, falla = 0;
      while (!b.out && T - t0 < 420) {
        if (b.ph !== ph) { ph = b.ph; tP = T; L.push("f" + ph + "@" + Math.round(T - t0)); }
        const fr = (torpe ? b.rach : b.av.concat(b.rach)).find(o => { const c = Math.cos(o.a), s = Math.sin(o.a), v = -(P.x - o.x) * s + (P.y - o.y) * c, u = (P.x - o.x) * c + (P.y - o.y) * s; return u > -200 && u < o.l && Math.abs(v) < o.w / 2 + 40; });
        let ojo = b.ojos.find(o => o.real);
        if (torpe) { // novato: ve el ojo tarde y en la fase 3 a veces se fía de otro
          if (!b.ojos.length) { reac = T + .8 + Math.random() * .9; elige = null; falla = Math.random() < .3; }
          if (T < reac || falla && b.et < 2) ojo = null;
          else if (b.ph === 3 && ojo) { elige = elige || (Math.random() < .5 ? ojo : b.ojos[(Math.random() * 3) | 0]); ojo = b.ojos.includes(elige) ? elige : ojo; }
        }
        if (fr && !(P.dash > 0)) { const c = Math.cos(fr.a), s = Math.sin(fr.a), v = -(P.x - fr.x) * s + (P.y - fr.y) * c; let g = v > 0 ? 1 : -1; if (!ST.stLibre(P.x - s * g * 260, P.y + c * g * 260)) g = -g; go(P.x - s * g * 300, P.y + c * g * 300); }
        else if (ojo && (b.st === "abre" || b.ph === 3 || b.ph === 1 || b.far)) { const R = H.OJ; if (b.st === "abre") entra(ojo.x, ojo.y, R); else { const a = Math.atan2(P.y - ojo.y, P.x - ojo.x); go(ojo.x + Math.cos(a) * (R + 20), ojo.y + Math.sin(a) * (R + 20)); } }
        else if (b.ph === 2 && b.bar.some(q => q.st === 0)) { const q = b.bar.filter(q => q.st === 0).sort((a, b) => b.y - a.y)[0]; empuja(q, q.x, N.coastY(q.x)); }
        else if (b.ph === 3) go(8900, 7100); else { const a = Math.atan2(P.y - b.y, P.x - b.x); go(b.x + Math.cos(a) * 400, b.y + Math.sin(a) * 400); }
        tick();
      }
      L.push((b.win ? "GANA" : "pierde: " + b.pierde) + "@" + Math.round(T - t0) + " golpes " + b.gol + " bruma " + b.mal + " muro " + b.cho + " esquivas " + b.esq + " barcas " + b.far + "/" + b.per);
      if (!b.win) step(24);
    }
    step(6); out.gana = !!ST.stS().jef.galerna; out.cap5 = ST.stS().cap; out.t.total = Math.round(T);
    return out;
  }, !!process.env.TORPE);
  await browser.close();
  console.log(JSON.stringify(r, null, 1));
  const f = [];
  if (r.cap !== 4) f.push("no empieza en el capítulo 4");
  if (r.boySin || r.sinRafaga < 90) f.push("se llega a la boya sin la ráfaga (" + r.sinRafaga + ")");
  if (!r.k4f) f.push("las boyas no suenan con la ráfaga");
  if (!r.k4g) f.push("las barcas no llegan a puerto");
  if (r.pis !== 2 || !r.k4d) f.push("las pistas no llevan a la isla");
  if (!r.k4e) f.push("no se rescata al náufrago");
  if (!r.aparece) f.push("la Galerna no aparece");
  if (!r.derrota) f.push("perder las tres barcas no es una derrota");
  if (!r.vuelve) f.push("la Galerna no vuelve tras la derrota");
  if (!r.gana || r.cap5 !== 5) f.push("vencer a la Galerna no abre el capítulo 5");
  for (const e of errors) f.push("error de JavaScript: " + e);
  if (f.length) { console.log("FALLA:\n- " + f.join("\n- ")); process.exit(1); }
  console.log("OK: el capítulo 4 se juega de principio a fin.");
})();
