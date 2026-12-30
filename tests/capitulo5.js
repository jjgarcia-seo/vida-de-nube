// Prueba del capítulo 5 (la alta montaña y Cierza): juega el capítulo entero en un navegador sin ventana, con el tiempo
// simulado, y falla si algo no funciona o si hay errores de JavaScript.
// Misiones (pistas, tapones de hielo a bolazos, cornisas, la cordada), un jugador quieto que pierde, y una victoria con el
// piloto en las tres fases, que abre el capítulo 6.
// También comprueba partidas de antes que ya iban por los capítulos 5 y 6.
// Con TORPE=1 el piloto juega como un novato (reacciona tarde y falla a veces): mide el ritmo.
// Uso: node tests/capitulo5.js [semilla] [html]   (con NODE_PATH=/opt/node22/lib/node_modules si playwright no está)
const { chromium } = require("playwright");
const path = require("path");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message + " " + (e.stack || "").split("\n")[1]));
  await page.addInitScript(s => {
    try { localStorage.clear(); } catch (e) {}
    let a = s * 7919 + 13; if (s) Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }, +process.argv[2] || 0);
  await page.goto("file://" + path.resolve(process.argv[3] || path.resolve(__dirname, "..", "index.html")));
  await page.click("#btnStart");
  await page.waitForTimeout(300);

  const r = await page.evaluate(({ torpe }) => {
    const N = window.__nube, P = N.P, ST = N.story, Q = N.h5, H = Q.H5, S = N.save, SE = N.sen, NV = N.nieve.NV, REG = N.REG, out = { t: {} };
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
    const M = Q.MEC, HO = N.vj.VJ_HOYO[0];
    // beber en el lago helado si falta agua
    let bebe = false; const agua = min => { if (P.w < cap() * min) bebe = true; if (P.w > cap() * .92) bebe = false; if (bebe) { setRain(false); go(HO[0], HO[1]); } return bebe; };
    // tirar una bola: nieve fresca encima del blanco y la nubecita en lo alto de esa nieve
    let bola = null; const tira = (tx, ty, sube) => {
      const s = M.snows.filter(s => s !== M.snowP && s.life > 7 && s.s >= .3 && Math.abs(s.x - tx) < s.r * .45 && ty - s.y > 0 && ty - s.y < s.r + 330).pop();
      if (M.snowT > 0) { go(tx, ty - sube); return; }
      if (!s) { go(tx, ty - sube); if (d(P.x, P.y, tx, ty - sube) < 50 && M.scd <= 0) N.h5.mecSnow(); return; }
      const px = tx, py = s.y - s.r * .8; if (SE.SEN.cd > 0) { go(px + 170, py); return; }
      const l = d(P.x, P.y, px, py); if (l > 180 && l < 360) SE.senLanza(px - P.x, py - P.y, l); else go(px + (P.x > px ? 250 : -250), py); };

    ST.stSaltar(5); P.m = 9; P.w = cap(); P.x = P.tx = 13000; P.y = P.ty = 2900; step(1);
    out.cap = ST.stS().cap; out.mis = N.MIS.filter(m => m[0] === 5).map(m => m[1]).join(",");

    // 1) las tres pistas
    let t0 = T; while (!S.mis.k5f && T - t0 < 420) {
      if (!agua(.12)) { const st = N.nieve.stNv(), i = [0, 1, 2].filter(i => !(Q.stH5().pis & 1 << i)).sort((a, b) => st.pi[b].reduce((x, y) => x + y) - st.pi[a].reduce((x, y) => x + y))[0];
        if (i !== undefined) { const p = REG.pistas[i].P, k = Math.max(0, st.pi[i].findIndex(v => v < .6)), q = p.c[Math.floor((k + .5) / 4 * p.c.length)]; go(q[0], q[1]); setRain(d(P.x, P.y, q[0], q[1]) < 170); } }
      tick(); }
    setRain(false); out.k5f = !!S.mis.k5f; out.t.pistas = Math.round(T - t0);

    // 2) tapones: una nubecita sin nieve fresca no rueda; con nieve, sí
    P.x = P.tx = H.TAP[0].x + 250; P.y = P.ty = H.TAP[0].y - 300; SE.SEN.cd = 0; M.snows.length = 0; P.vx = P.vy = 0; SE.senLanza(-1, 0, 250); step(2); out.sinNieve = [H.bol.length, Q.stH5().tap]; SE.SEN.l.length = 0;
    t0 = T; let tiros = 0, nb = 0; while (!S.mis.k5g && T - t0 < 600) {
      if (!agua(.3) || M.snowT > 0) { const i = [0, 1, 2].find(i => !(Q.stH5().tap & 1 << i)); if (i !== undefined) tira(H.TAP[i].x, H.TAP[i].y, 270); }
      if (H.bol.length > nb) tiros++; nb = H.bol.length; tick(); }
    out.k5g = !!S.mis.k5g; out.t.tapones = Math.round(T - t0); out.tiros = tiros;

    // 3) cornisas con un rayo
    t0 = T; while (!S.mis.k5h && T - t0 < 500) {
      if (!agua(.3)) { const i = [1, 0].find(i => !(Q.stH5().cor & 1 << i)), c = REG.cornisas[i], k = N.nieve.stNv().co[i]; if (c) { go(c.x, c.y); if (P.w < cap() * .8 && P.w < 60) bebe = true; if (d(P.x, P.y, c.x, c.y) < 50 && k >= .52 && !NV.av.length) N.strike(); } }
      tick(); }
    out.k5h = !!S.mis.k5h; out.t.cornisas = Math.round(T - t0);

    // 4) la cordada
    t0 = T; while (!S.mis.k5i && T - t0 < 300) { const K = NV.cl, L = K.m[0], g = REG.glaciar;
      if (K.st === "guia" && d(P.x, P.y, L.x, L.y) < 150) go(P.x + (REG.refugio.x - P.x) * .3, P.y + (REG.refugio.y - P.y) * .3); else if (K.st === "perdida" || K.st === "guia") go(L.x, L.y); else go(g.x - 300, g.y + 200); tick(); }
    out.k5i = !!S.mis.k5i; out.t.cordada = Math.round(T - t0); out.t.misiones = Math.round(T);

    const llega = () => { let t = T; while (!(ST.b && !ST.b.out) && T - t < 200) { if (P.w < cap() * .55) bebe = true; if (!agua(.55)) go(H.AR.x, H.AR.y + 150); tick(); } return !!ST.b && !ST.b.out; };
    out.aparece = llega();

    // 5) quieta, pierde en cada fase
    out.quieta = [];
    for (const hp of [100, 66, 30]) { if (!llega()) { out.quieta.push("no llega"); continue; } const b = ST.b, m0 = P.m; if (hp < 100) { b.hp = hp - .1; step(.2); } t0 = T; const x = P.x, y = P.y; while (!b.out && T - t0 < 300) { go(x, y); tick(); }
      out.quieta.push([b.lose ? "pierde" : b.win ? "GANA" : "sigue", Math.round(T - t0), b.pierde || "", m0 - P.m]); P.m = Math.max(P.m, 9); step(20); if (ST.stS().jef.cierza) break; }
    if (ST.stS().jef.cierza) return out;

    // 6) victoria con el piloto
    P.m = 9; const L = out.log = [];
    for (let intento = 0; intento < 5 && !ST.stS().jef.cierza; intento++) {
      if (!llega()) { L.push("no llega"); break; } const b = ST.b; t0 = T; let ph = 0, vio = 0, falla = 0, av = null, kSop = 0, objetivoX = 0, espera = 0, ox = 60, oy = -60, tO = 0;
      while (!b.out && T - t0 < 600) {
        if (b.ph !== ph) { ph = b.ph; L.push("f" + ph + "@" + Math.round(T - t0)); espera = T + (torpe ? 8 : 0); }
        const fr = b.av.find(o => o.k === "franja"), ci = b.av.filter(o => o.k === "circulo");
        if (fr && fr !== av) { av = fr; vio = T + (torpe ? .7 + Math.random() * .8 : .15); falla = torpe && Math.random() < .4; }
        if (torpe && T > tO) { tO = T + 5; ox = (Math.random() - .5) * 460; oy = (Math.random() - .6) * 340; } // el novato no se coloca bien
        const seco = P.w < cap() * (b.ph === 3 ? .35 : .27), frio = H.fr > .6;
        const hog = b.hog.filter(h => h.on && !h.off).sort((p, q) => d(p.x, p.y, P.x, P.y) - d(q.x, q.y, P.x, P.y))[0];
        if (seco) bebe = true; if (P.w > cap() * .8) bebe = false;
        const alM = fr && b.ph === 1 && b.mo.ant && (() => { const c = Math.cos(fr.a), s = Math.sin(fr.a), u = (b.mo.x - fr.x) * c + (b.mo.y - fr.y) * s, v = -(b.mo.x - fr.x) * s + (b.mo.y - fr.y) * c; return u > 0 && u < fr.l && Math.abs(v) < fr.w / 2; })();
        if (alM && T > vio && !falla && H.fr < .6) { const c = Math.cos(fr.a), s = Math.sin(fr.a); go(b.mo.x - c * 90, b.mo.y - s * 90); }
        else if (alM && T > vio && SE.SEN.cd <= 0 && H.fr >= .6) { const c = Math.cos(fr.a), s = Math.sin(fr.a), px = b.mo.x - c * 110, py = b.mo.y - s * 110; SE.senLanza(px - P.x, py - P.y, d(px, py, P.x, P.y)); }
        else if (fr && !alM && T > vio && !falla) { const c = Math.cos(fr.a), s = Math.sin(fr.a), v = -(P.x - fr.x) * s + (P.y - fr.y) * c, g = v > 0 ? 1 : -1; go(P.x - s * g * 300, P.y + c * g * 300); if (Math.abs(v) < 90 && P.dashCd <= 0) N.dash(); }
        else if (ci.length && (!torpe || T - espera > 0) && ci.some(o => d(P.x, P.y, o.x, o.y) < o.r + 40)) { const o = ci[0]; const a = Math.atan2(P.y - o.y, P.x - o.x) || 1; go(P.x + Math.cos(a) * 300, P.y + Math.sin(a) * 300); }
        else if (T < espera) go(P.x, P.y);
        else if (b.ph === 1) go(b.mo.x + ox, b.mo.y + oy);
        else if ((bebe || frio) && hog) go(hog.x, hog.y);
        else if (b.ph === 2) tira(b.x, b.y, 300);
        else { const c = H.COR, lista = b.co >= (torpe ? .6 : .72) && !b.al; // fase 3: que la persiga hasta el canal y rayo
          if (lista) { const debajo = Math.abs(b.x - c.x) < 170 && b.y > c.y + (torpe ? 120 : 300); go(c.x, c.y + 40); if (debajo && d(P.x, P.y, c.x, c.y) < 120) N.strike(); if (!debajo && d(P.x, P.y, c.x, c.y) < 120 && SE.SEN.cd <= 0) SE.senLanza(0, 1, 420); }
          else if (hog) go(hog.x, hog.y); else go(c.x, c.y + 900); }
        setRain(false); tick();
      }
      L.push((b.win ? "GANA" : b.lose ? "pierde: " + b.pierde : "sigue ph" + b.ph + " hp" + Math.round(b.hp)) + "@" + Math.round(T - t0) + " golpes " + b.gol + " helada " + b.hel + " apagadas " + b.apa + " abrigo " + b.abr + " fallos " + b.fal + " tam " + P.m);
      if (!b.win) step(20);
    }
    step(6); out.gana = !!ST.stS().jef.cierza; out.cap6 = ST.stS().cap; out.t.total = Math.round(T);
    return out;
  }, { torpe: !!process.env.TORPE });
  // 7) partidas de antes: en el capítulo 5 con la Cierza de invierno ya vencida (la de la historia sigue pendiente), y en el 6
  const viejas = [];
  for (const cap of [5, 6]) {
    const p2 = await (await browser.newContext()).newPage(); p2.on("pageerror", e => errors.push("partida de antes: " + e.message));
    await p2.goto("file://" + path.resolve(process.argv[3] || path.resolve(__dirname, "..", "index.html"))); await p2.click("#btnStart"); await p2.waitForTimeout(200);
    await p2.evaluate(c => { const N = window.__nube, S = N.save; N.story.stSaltar(c); delete S.c5; S.story.jef.cierza = 1; for (const k of ["k5a", "k5b", "k5c"]) S.mis[k] = 1; for (const k of ["k5f", "k5g", "k5h", "k5i"]) delete S.mis[k];
      if (N.persist) N.persist(); else localStorage.setItem("vidanube.v2", JSON.stringify(S)); window.onbeforeunload = null; }, cap);
    await p2.reload(); await p2.click("#btnStart"); await p2.waitForTimeout(800);
    viejas.push(await p2.evaluate(() => { const N = window.__nube, S = N.story.stS(); for (let i = 0; i < 90; i++) { const h = document.getElementById("histPanel"); if (!h.hidden) document.getElementById("btnHist").click(); N.update(1 / 30); } return { cap: S.cap, jef: !!S.jef.cierza, mis: N.story.misHechas(5) }; }));
  }
  r.viejas = viejas;
  await browser.close();
  console.log(JSON.stringify(r, null, 1));
  const f = [];
  if (r.cap !== 5) f.push("no empieza en el capítulo 5");
  if (!r.k5f) f.push("no se abren las tres pistas");
  if (r.sinNieve && (r.sinNieve[0] || r.sinNieve[1])) f.push("la nubecita rueda sin nieve fresca");
  if (!r.k5g) f.push("los tapones de hielo no se rompen a bolazos");
  if (!r.k5h) f.push("las cornisas no se sueltan con el rayo");
  if (!r.k5i) f.push("la cordada no llega al refugio");
  if (!r.aparece) f.push("Cierza no aparece");
  if (!r.quieta || r.quieta.some(q => q[0] !== "pierde")) f.push("quieta no se pierde siempre: " + JSON.stringify(r.quieta));
  if (!r.gana || r.cap6 !== 6) f.push("vencer a Cierza no abre el capítulo 6");
  const [v5, v6] = r.viejas;
  if (v5.cap !== 5 || v5.jef || v5.mis) f.push("partida de antes en el capítulo 5: " + JSON.stringify(v5));
  if (v6.cap !== 6 || !v6.mis) f.push("partida de antes en el capítulo 6: " + JSON.stringify(v6));
  for (const e of errors) f.push("error de JavaScript: " + e);
  if (f.length) { console.log("FALLA:\n- " + f.join("\n- ")); process.exit(1); }
  console.log("OK: el capítulo 5 se juega de principio a fin.");
})();
