// Bot de equilibrio: juega solo una partida nueva durante N minutos simulados y mide el ritmo.
// Uso: node tests/bot.js [minutos=25] [semilla=1] [experto|novato]
// "experto" lo sabe todo y ve el mapa entero; "novato" piensa más despacio, solo ve lo que cabe en
// pantalla, a veces deambula, bebe tarde y huye tarde: se parece más a alguien que empieza.
// No es una prueba que falle: imprime una tabla para ajustar números (experiencia, evaporación,
// rivales, avioneta…). Se mueve hacia vapor y nubes, bebe con poca agua, riega campos sembrados,
// huye de rivales grandes, esquiva la avioneta, lanza rayos y elige mejoras. También va a por los
// sucesos que avisan en el borde (frente de nubes, fuego, banco de vapor, rival herida), se sube a las
// corrientes de viento que le pasan cerca y, cargada de tormenta, se pone a llover para desatarla.
// Con BOT_HTML=/ruta/a/otra/index.html se puede medir otra versión del juego (p. ej. la anterior).
// Modo historia: juega el capítulo 1 desde una partida nueva: la presentación de la vieja nube (flotar, atrapar la nubecita,
// beber, llover sobre el huerto, recoger vapor), las misiones (llover sobre el pueblo, comer nubes, mojar a las vacas,
// descubrir rincones: el novato solo va a los que ve brillar, ayudar a un vecino), crecer hasta tamaño 3, y se enfrenta al Glotón: rescata nubecitas, esquiva los avisos del suelo y en la fase 3 se pone al otro lado
// del portillo y llueve. Al final imprime cuándo llegó el jefe, cuántas veces perdió y cuándo se abrió el capítulo 2.
// Solo va a sitios abiertos (las barreras devuelven a la nube) y, como la flecha dorada, rodea las barreras (story.stRumbo).
// Solo va a sitios abiertos (las barreras devuelven a la nube).
// Con BOT_CAP=2 empieza ya en el capítulo 2 (como window.__nube.story.stSaltar(2)) y juega sus misiones de rayo, se gana a
// los vigías de la ciudad y se enfrenta a la Escuadrilla Siembranubes (esquiva franjas, bebe en el lago y da rayos en la torre,
// en el generador mojado y en la antena). Ejemplo: BOT_CAP=2 node tests/bot.js 12 1 novato
// Con BOT_CAP=3 empieza en el capítulo 3 (tamaño 4): estorninos, rescoldos y bocanadas, rival, ciervos al prado a truenos,
// agua, y la Humareda (apaga los focos de arriba abajo del viento, la dispersa con el trueno si tapa un foco y la remata
// con un trueno cuando se queda sin alimento). El novato a veces empieza por el foco equivocado.
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");
const HTML = process.env.BOT_HTML || path.resolve(__dirname, "..", "index.html");
const NEEDS = JSON.parse(fs.readFileSync(HTML, "utf8").match(/const NEED=(\[[^\]]*\])/)[1]);
const MIN = +(process.argv[2] || 25), SEED = +(process.argv[3] || 1), NOVATO = process.argv[4] === "novato", CAP0 = +(process.env.BOT_CAP || 1), SEN_ON = process.env.BOT_SEN !== "0";

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  // semilla fija para Math.random: dos ejecuciones con la misma semilla se parecen (no son idénticas:
  // el juego también usa temporizadores reales)
  await page.addInitScript(seed => {
    let s = seed * 2654435761 >>> 0;
    Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    try { localStorage.clear(); } catch (e) {}
  }, SEED);
  await page.goto("file://" + HTML);
  await page.click("#btnStart");
  await page.waitForTimeout(300);
  // empezar en otro capítulo (con todo lo anterior hecho)
  if (CAP0 > 1) await page.evaluate(c => { const N = window.__nube, P = N.P; N.story.stSaltar(c); P.m = Math.max(P.m, 3); P.x = P.tx = N.LAKE.x; P.y = P.ty = N.LAKE.y; P.w = 300; }, CAP0);

  // estado del bot dentro de la página
  await page.evaluate(([nov, needs, cap0, senOn]) => {
    const N = window.__nube;
    // que el bucle real no avance mientras el bot simula (si hay menú de pausa, lo usamos)
    if (N.pause) N.pause(true);
    // sin el panel de pausa delante (el juego sigue en pausa): así salen las tarjetas de la historia y se abren las barreras
    document.getElementById("pausePanel").hidden = true;
    // los avisos de logro esperan a que no haya paneles abiertos: aquí el de pausa está siempre delante
    if (N.rl) N.rl.ignoreUI = true;
    window.__bot = {
      t: 0, think: 0, lv: [], cap: [], ach: [], evap: 0, shrink: 0, sizes: [], lastEvt: 0, gaps: [], longGap: 0,
      bigNear: 0, planes: 0, planeHits: 0, lastPlane: null, prevX: N.P.x, prevY: N.P.y, prevM: N.P.m, prevXp: 0,
      lvSeen: N.save.lvl, capSeen: N.curCap(), achSeen: Object.keys(N.save.ach).length, rainT: 0, dryT: 0, mode: "", modes: {},
      nov, see: nov ? 1000 : 1e9, wander: null, NEED: needs, boss: { n: 0, fases: [], pierde: [] }
    };
    // empezar en un capítulo más adelante (como si se hubiera jugado lo anterior)
    if (cap0 > 1 && N.story) { N.story.stSaltar(cap0); N.P.m = Math.max(N.P.m, cap0 + 1); N.P.w = 100 * N.P.m; N.save.lvl = Math.max(N.save.lvl, 2 * cap0 - 1); window.__bot.capSeen = N.curCap(); window.__bot.lvSeen = N.save.lvl; }
    window.SEN_ON = senOn;
  }, [NOVATO, NEEDS, CAP0, SEN_ON]);

  const result = [];
  for (let minute = 0; minute < MIN; minute++) {
    await page.evaluate(() => {
      const N = window.__nube, P = N.P, B = window.__bot, S = N.save, dt = 1 / 30;
      const WATERS = [[N.LAKE.x, N.LAKE.y], [1500, 2500], [8050, 1850], [7300, 2150], [6700, 2500], [6000, 2700], [5200, 3080],
        [4480, 3780], [4250, 4500], [4550, 5200], [4200, 5800], [4050, 6520]];
      const d = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
      // el bot mide el ritmo del principio, que pasa en el valle de siempre (W0×H0): no sale de ahí aunque el mundo sea mayor
      const ST = N.story, libre = (x, y) => !ST || ST.stLibre(x, y);
      const XM = (N.W0 || 10400) - 40, YM = (N.H0 || 7600) - 40, inV = (x, y) => x > 40 && x < XM && y > 40 && y < YM && libre(x, y);
      const up = k => S.ups[k] || 0;
      const cap = () => 100 * P.m * (1 + .25 * up("deposito"));
      const rad = () => 52 + 24 * Math.sqrt(P.m);
      const totXp = () => { let x = S.xp; for (let l = 1; l < S.lvl; l++) x += B.NEED[l - 1] || 450 + 60 * (l - 10); return x; };
      const rainOn = () => document.getElementById("btnRain").classList.contains("on");
      const setRain = v => { if (rainOn() !== v) document.getElementById("btnRain").click(); };
      const stormy = () => { const b = document.getElementById("btnRay"); return !b.hidden && !b.disabled; };
      const PRIO = window.__bot.nov ? ["deposito", "ligera", "rayo", "sorbo", "iman", "fria", "fina", "coraza", "rafaga", "tornado"].sort(() => Math.random() - .5) : ["rayo", "rafaga", "deposito", "sorbo", "fria", "coraza", "ligera", "iman", "fina", "tornado"];
      function chooseUps() {
        while (N.pend > 0) {
          N.openLv();
          const cards = [...document.querySelectorAll("#lvCards .upc")];
          if (!cards.length) break;
          let best = cards[0], bi = 99;
          // el novato sigue el consejo de la misión: si le piden el rayo, lo elige
          if (B.nov && N.curCap() === 3) { const r = cards.find(c => c.querySelector("strong").textContent === "Rayo"); if (r) { r.click(); continue; } }
          for (const c of cards) { const name = c.querySelector("strong").textContent; const k = Object.keys(N.UPS).find(k => N.UPS[k].n === name); const i = PRIO.indexOf(k); if (i >= 0 && i < bi) { bi = i; best = c; } }
          best.click();
        }
        document.getElementById("btnLvClose").click(); // cierra el panel y quita la pausa
      }
      // el Glotón: rescatar nubecitas, esquivar los avisos del suelo y, en la fase 3, empujarlo al portillo con la lluvia
      function pilotoJefe(b, C, Rd) {
        for (const o of b.av) { const den = o.k === "franja" ? (() => { const dx = P.x - o.x, dy = P.y - o.y, c = Math.cos(o.a), s = Math.sin(o.a), u = dx * c + dy * s, v = -dx * s + dy * c; return u > -o.w * .3 && u < o.l && Math.abs(v) < o.w / 2 + Rd * .6; })() : d(P.x, P.y, o.x, o.y) < o.r + Rd * .5;
          if (den) { setRain(false); if (o.k === "franja") { const nx = -Math.sin(o.a), ny = Math.cos(o.a), sd = ((P.x - o.x) * nx + (P.y - o.y) * ny) > 0 ? 1 : -1; P.tx = P.x + nx * sd * 500; P.ty = P.y + ny * sd * 500; } else { const l = d(P.x, P.y, o.x, o.y) || 1; P.tx = P.x + (P.x - o.x) / l * 600; P.ty = P.y + (P.y - o.y) / l * 600; } B.boss.esq = (B.boss.esq || 0) + 1; return "jefe"; } }
        if (b.D.id === "escuadrilla") return pilotoEscuadrilla(b, C, Rd);
        if (b.D.id === "humareda") {
          const lit = b.fo.filter(f => f.on), H3 = N.h3, cerca = d(P.x, P.y, b.x, b.y);
          if (!b.fed) { setRain(false); P.tx = b.x; P.ty = b.y; if (cerca < 380) ST.trueno(); return "jefe"; }
          if (!lit.length) { setRain(false); return "jefe"; }
          const pr = f => f.x * Math.cos(b.wa) + f.y * Math.sin(b.wa);
          let f = (b.ph === 3 && lit.find(f => f.md)) || lit.reduce((m, f) => pr(f) < pr(m) ? f : m);
          if (B.nov && !b.err) { if (!B.humMal || B.humMal.b !== b) B.humMal = { b, f: Math.random() < .5 ? lit.reduce((m, q) => d(q.x, q.y, P.x, P.y) < d(m.x, m.y, P.x, P.y) ? q : m) : null }; if (B.humMal.f && B.humMal.f.on) f = B.humMal.f; }
          const tapa = b.disp <= 0 && d(f.x, f.y, b.x, b.y) < b.r * .5 + Rd * .8 + 60;
          if (tapa) { setRain(false); if (ST.TRU.cd <= 0) { P.tx = b.x; P.ty = b.y; if (cerca < 380) ST.trueno(); } else { const l = cerca || 1; P.tx = b.x + (P.x - b.x) / l * (b.r + Rd + 120); P.ty = b.y + (P.y - b.y) / l * (b.r + Rd + 120); } return "jefe"; }
          P.tx = f.x; P.ty = f.y; const sobre = b.disp <= 0 && cerca < Rd * .8 + b.r * .5 + 40; setRain(d(P.x, P.y, f.x, f.y) < Rd * .5 && !sobre); return "jefe"; }
        if (b.D.id !== "gloton") return null;
        // la nubecita señuelo: cuando llevas nubecitas (o en general, si va cargado a por una), al lado contrario del campanario
        if (SEN_ON && b.ph < 3 && N.sen.senLista() && !b.dig && P.m >= 3 && d(b.x, b.y, P.x, P.y) < 700) { N.sen.senLanza(b.x - ST.GLO.ref.x, b.y - ST.GLO.ref.y, 420); B.sen = (B.sen || 0) + 1; }
        const Rf = ST.GLO.ref;
        if (b.ph < 3) { setRain(false);
          const sig = b.nub.filter(n => n.st === "sigue").length, lib = b.nub.filter(n => n.st === "libre");
          let t = null, ts = -1e9; for (const n of lib) { const s = d(n.x, n.y, b.x, b.y) * (B.nov ? .2 : .6) - d(n.x, n.y, P.x, P.y); if (s > ts) { ts = s; t = n; } }
          if (sig >= 3 || (sig > 0 && (!t || d(t.x, t.y, P.x, P.y) > 900))) { P.tx = Rf.x; P.ty = Rf.y; return "jefe"; }
          if (t) { P.tx = t.x; P.ty = t.y; return "jefe"; }
          if (sig) { P.tx = Rf.x; P.ty = Rf.y; return "jefe"; }
          return null; }
        const po = ST.gloPortillo(), dx = b.x - po.x, dy = b.y - po.y, l = Math.hypot(dx, dy) || 1, k = Rd * .5 + b.r * .3, tx = b.x + dx / l * k, ty = b.y + dy / l * k;
        P.tx = tx; P.ty = ty; setRain(d(P.x, P.y, tx, ty) < 160); return "jefe"; }
      // la presentación del capítulo 1: sigue la flecha de la vieja nube y hace lo que pide
      function presentacion(C) {
        if (!ST || !ST.PRE || ST.preHecha()) return null;
        const k = ST.PRE[ST.preP()].k, q = ST.PRQ, m = N.hist.mis;
        if (k === "vuela") { if (!B.vuela || d(P.x, P.y, B.vuela[0], B.vuela[1]) < 150) { const a = Math.random() * 6.28; B.vuela = [P.x + Math.cos(a) * 700, P.y + Math.sin(a) * 700]; if (!libre(B.vuela[0], B.vuela[1])) B.vuela = [N.LAKE.x + 300, N.LAKE.y + 700]; } P.tx = B.vuela[0]; P.ty = B.vuela[1]; setRain(false); return "presentacion"; }
        if (k === "llover" && q.f) { const fx = q.f.x + q.f.w / 2, fy = q.f.y + q.f.h / 2; if (m) { P.tx = m[0]; P.ty = m[1]; } else { P.tx = fx; P.ty = fy; } setRain(d(P.x, P.y, fx, fy) < 160 && P.w > C * .1); return "presentacion"; }
        setRain(false); if (m) { P.tx = m[0]; P.ty = m[1]; return "presentacion"; }
        return null; }
      // la Escuadrilla: con poca agua, al lago; fase 1 y 3, rayo en la torre (y huir del círculo); fase 2, mojar el generador y rayo
      function pilotoEscuadrilla(b, C, Rd) {
        const E = N.esc.ESC, T = b.ph === 2 ? E.GEN : E.TWR, dT = d(P.x, P.y, T.x, T.y);
        if (P.w < C * .31 || (B.drinkJ && P.w < C * .8)) { B.drinkJ = 1; setRain(false); P.tx = N.LAKE.x; P.ty = N.LAKE.y; return "jefe"; }
        B.drinkJ = 0; P.tx = T.x; P.ty = T.y;
        if (b.ph === 2 && b.gwet < 1) { setRain(dT < 110); return "jefe"; }
        setRain(false); if (dT < Rd * .45 && stormy()) N.strike(); return "jefe"; }
      function decide() {
        const C = cap(), R = rad();
        { const pm = presentacion(C); if (pm) return pm; }
        // 1) huir de rivales grandes
        let threat = null, td = 1e9;
        for (const c of N.rivals) { const k = d(c.x, c.y, P.x, P.y); if (c.m > P.m && k < (B.nov ? 450 : 750) && k < td) { td = k; threat = c; } }
        const sp = N.seedPlane;
        if (sp && stormy() && d(sp.x, sp.y, P.x, P.y) < R * 2.2) N.strike();
        if (threat && N.curCap() === 3 && !S.mis.k3g && td < R * 2.2 && N.story.TRU.cd <= 0 && P.w > C * .15) N.story.trueno(); // aturdirla con el trueno (misión del capítulo 3)
        if (SEN_ON && threat && !threat.stun && td < 520 && N.sen.senLista()) { const l = td || 1; N.sen.senLanza(-(threat.y - P.y) / l, (threat.x - P.x) / l, 600); B.sen = (B.sen || 0) + 1; }
        if (N.sen && N.sen.senTut() && N.sen.senLista()) N.sen.senLanza(1, .3, 400); // el truco de la vieja nube antes del Glotón
        if (threat && !threat.stun) { B.bigNear += .5; const l = td || 1; P.tx = P.x + (P.x - threat.x) / l * 600; P.ty = P.y + (P.y - threat.y) / l * 600; setRain(false); return "huir"; }
        if (sp && !sp.hit && !sp.flee && d(sp.x, sp.y, P.x, P.y) < 900) { // esquivar: perpendicular a su rumbo
          const nx = -Math.sin(sp.a), ny = Math.cos(sp.a); P.tx = P.x + nx * 500; P.ty = P.y + ny * 500; return "esquivar"; }
        // 2) rayos sobre rivales pequeños cercanos (misiones de rayo)
        if (stormy()) for (const c of N.rivals) if (d(c.x, c.y, P.x, P.y) < R * 1.3 + c.r && c.m >= P.m - 1) { N.strike(); break; }
        // 2b) la Escuadrilla avisa en el suelo: esquivar va antes que beber
        const jb0 = ST && ST.b;
        if (SEN_ON && jb0 && !jb0.out && jb0.D.id === "escuadrilla" && P.m >= 5 && N.sen.senLista() && jb0.atk < 1) { N.sen.senLanza(1, 0, 600); B.sen = (B.sen || 0) + 1; }
        if (jb0 && !jb0.out && jb0.D.id === "escuadrilla") { const m = pilotoJefe(jb0, cap(), R); if (m) return m; }
        // 3) beber
        if (P.w < C * (B.nov ? .15 : .28) || (B.drinking && P.w < C * (B.nov ? .7 : .9))) {
          B.drinking = true; setRain(false); let best = WATERS[0], bd = 1e9;
          for (const w of WATERS) { if (!libre(w[0], w[1])) continue; const k = d(w[0], w[1], P.x, P.y); if (k < bd) { bd = k; best = w; } }
          const cy = N.coastY(P.x); if (cy - P.y < bd && libre(P.x, cy + 200)) best = [P.x, cy + 200];
          // un banco de vapor a mano, de camino: se lo bebe antes
          const be = N.fun && N.fun.ev; if (be && be.k === "banco" && be.ms.length && d(be.x, be.y, P.x, P.y) < 800) { let md = 1e9; for (const m of be.ms) { const k = d(m.x, m.y, P.x, P.y); if (k < md) { md = k; best = [m.x, m.y]; } } }
          P.tx = best[0]; P.ty = best[1]; return "beber"; }
        B.drinking = false;
        // 3b) el jefe del capítulo (modo historia)
        const jb = ST && ST.b;
        if (jb && !jb.out) { const m = pilotoJefe(jb, C, R); if (m) return m; }
        // 4) misiones que piden ir a un sitio: llover en pueblo/ciudad/bosque/puerto, espantar cuervos, el aeródromo
        const mis = id => N.curCap() === parseInt(id.slice(1)) && !S.mis[id];
        // capítulo 3: estorninos del viñedo, rival aturdida, bocanadas y rescoldos (de arriba abajo del viento)
        const H3 = N.h3, E3 = H3 && H3.H3E;
        if (mis("k3f") && E3 && E3.st === "in" && P.w > C * .3) { P.tx = E3.x; P.ty = E3.y; if (d(E3.x, E3.y, P.x, P.y) < 400) ST.trueno(); return "mision"; }
        if (mis("k3g")) { let rc = null, rd = 1e9; for (const c of N.rivals) { const k = d(c.x, c.y, P.x, P.y); if (k < rd && libre(c.x, c.y)) { rd = k; rc = c; } }
          if (rc && rd < R * 2) ST.trueno(); if (rc && rd < (B.nov ? 1500 : 3000) && P.w > C * .3) { P.tx = rc.x; P.ty = rc.y; return "mision"; } }
        if ((mis("k3h") || mis("k3i")) && P.w > C * .3) {
          const ev = H3.ev, bo = H3.H3.boc.find(o => !o.gone && d(o.x, o.y, P.x, P.y) < 220);
          if (bo && mis("k3h")) ST.trueno();
          if (ev && !ev.fin) { const pr = f => f.x * Math.cos(ev.wa) + f.y * Math.sin(ev.wa), lit = ev.fo.filter(f => f.on);
            if (lit.length) { const f = B.nov && !ev.err ? lit.reduce((m, q) => d(q.x, q.y, P.x, P.y) < d(m.x, m.y, P.x, P.y) ? q : m) : lit.reduce((m, q) => pr(q) < pr(m) ? q : m);
              P.tx = f.x; P.ty = f.y; setRain(d(f.x, f.y, P.x, P.y) < R * .5); return "mision"; } }
          if (!ev) { P.tx = 2200; P.ty = 1700; setRain(false); return "mision"; } }
        // preparación de la Humareda: ciervos al prado a truenos y agua
        if (N.curCap() === 3 && ST.misHechas(3) && !ST.stS().jef.humareda && !(ST.b && !ST.b.out)) {
          if (!H3.stH3().cs && P.w > C * .25) { const c = H3.h3HerdC(), PR = H3.H3_PRADO, l = d(c[0], c[1], PR.x, PR.y) || 1, bx = c[0] + (c[0] - PR.x) / l * 170, by = c[1] + (c[1] - PR.y) / l * 170;
            P.tx = bx; P.ty = by; setRain(false); if (d(P.x, P.y, bx, by) < 70) ST.trueno(); return "mision"; }
          if (H3.stH3().cs && P.w < C * .85) { B.drinking = true; P.tx = 1500; P.ty = 2500; setRain(false); return "beber"; } }
        if (mis("k4f") && Math.random() < .2) N.dash();
        // capítulo 2: rayos, pararrayos, transformador mojado, susto a la avioneta, vigías y preparación de la Escuadrilla
        if (N.esc && N.curCap() === 2 && !(ST.b && !ST.b.out)) { const E = N.esc.ESC, M = window.__mundo, go = (x, y, rain) => { P.tx = x; P.ty = y; setRain(!!rain); return "mision"; };
          if (!stormy() && P.m >= 3 && P.w < C * .45) { B.drinking = true; return "mision"; }
          if (mis("k2ra") && stormy()) N.strike();
          if (mis("k2rb")) { if (d(P.x, P.y, E.PAR.x, E.PAR.y) < R * .5 && stormy()) N.strike(); return go(E.PAR.x, E.PAR.y); }
          if (mis("k2rc")) { const k = d(P.x, P.y, E.TRF.x, E.TRF.y); if (E.trf.wet >= 1 && k < R * .5 && stormy()) N.strike(); return go(E.TRF.x, E.TRF.y, E.trf.wet < 1 && k < 120); }
          if (mis("k2rd") && M) { const v = M.E.av, k = d(P.x, P.y, v.x, v.y); if (stormy() && (v.h > .3 ? k < R * 1.6 : k < R * .8)) N.strike(); return go(v.x, v.y); }
          const V = N.esc.ESC.VIG.find(V => !N.esc.stEsc().vig[V.id]);
          if (V) { if (V.need === "eat") return go(N.esc.ESC_NUBE.x, N.esc.ESC_NUBE.y); const k = d(P.x, P.y, V.x, V.y); return go(V.x, V.y, V.need === "rain" && k < 120); }
          if (S.mis.k2ra && S.mis.k2rb && S.mis.k2rc && S.mis.k2rd && !N.story.stS().jef.escuadrilla) { if (P.w < C * .6) { B.drinking = true; return "mision"; } return go(E.TWR.x, E.TWR.y); } }
        const spots = [];
        if (mis("k1d")) spots.push([6300, 4300]);
        if (mis("k1e")) { const vs = N.cows.filter(c => !c.fly); if (vs.length) { const v = vs[0]; if (P.w > C * .3) { P.tx = v.x; P.ty = v.y; setRain(d(v.x, v.y, P.x, P.y) < 120); return "mision"; } } }
        if (mis("k1g")) { const q = N.hist.petQ.find(q => libre(q.x, q.y) && q.T.mode !== "fire"); if (q && (q.T.mode === "dry" || P.w > C * .25)) { P.tx = q.x; P.ty = q.y; setRain(q.T.mode !== "dry" && d(q.x, q.y, P.x, P.y) < q.r + R * .3); return "mision"; } }
        if (mis("k1f")) { const S2 = ST.stS(); let rb = null, rd = 1e9; ST.RIN.forEach((o, i) => { if ((S2.rin || 0) >> i & 1) return; const k = d(o.x, o.y, P.x, P.y); if (k < rd && k < B.see) { rd = k; rb = o; } }); if (rb) { P.tx = rb.x; P.ty = rb.y; setRain(false); return "mision"; } }
        if (mis("k2a")) spots.push([8380, 5330]);
        if (mis("k2c")) spots.push([3600, 3700]);
        if (spots.length && P.w > C * .4) { let best = spots[0], bd = 1e9; for (const q of spots) { const k = d(q[0], q[1], P.x, P.y); if (k < bd) { bd = k; best = q; } }
          if (bd > 200 || !B.spotT) { B.spotT = 0; }
          P.tx = best[0] + Math.sin(B.t * .7) * 220; P.ty = best[1] + Math.cos(B.t * .5) * 160; setRain(bd < 350); return "mision"; }
        // 5) regar campos sembrados
        const f = N.fields.find(f => f.st === 1 && libre(f.x + f.w / 2, f.y + f.h / 2) && (!B.nov || d(f.x + f.w / 2, f.y + f.h / 2, P.x, P.y) < 2500));
        if (f && P.w > C * .45) { const fx = f.x + f.w / 2, fy = f.y + f.h / 2; P.tx = fx; P.ty = fy;
          if (d(fx, fy, P.x, P.y) < 220) setRain(true); else setRain(false); return "regar"; }
        // 5b) sucesos con aviso en el borde: el novato no siempre se anima a ir
        const F = N.fun, e = F && F.ev;
        if (e && !e.botSeen) { e.botSeen = 1; B.evGo = !B.nov || Math.random() < .75; }
        if (e && B.evGo && P.w > C * .15) {
          let gx = null, gy = null, wet = false;
          if (e.k === "frente") { let bd = 1e9; for (const c of e.cl) { if (c.fl) continue; const k = d(c.x, c.y, P.x, P.y); if (k < bd) { bd = k; gx = c.x + e.ca * e.v * Math.min(3, k / 180); gy = c.y + e.sa * e.v * Math.min(3, k / 180); } } }
          else if (e.k === "banco") { let bd = 1e9; for (const m of e.ms) { const k = d(m.x, m.y, P.x, P.y); if (k < bd) { bd = k; gx = m.x; gy = m.y; } } }
          else if (e.k === "herida") { gx = e.c.x; gy = e.c.y; }
          else if (e.k === "fuego" && P.w > C * .25) { let bd = 1e9; for (const t of e.grp) { if (t.st !== 1) continue; const k = d(t.x, t.y, P.x, P.y); if (k < bd) { bd = k; gx = t.x; gy = t.y; } } wet = bd < 160; }
          if (gx !== null) { P.tx = Math.max(40, Math.min(XM, gx)); P.ty = Math.max(40, Math.min(YM, gy)); setRain(wet); return "suceso"; }
        }
        // a4: llover un rato donde sea; con carga de tormenta, llover para desatarla
        if (stormy() && P.m >= 5 && P.w > C * (B.storming ? .4 : .75)) { B.storming = 1; setRain(true); }
        else { B.storming = 0; setRain(false); }
        // 5c) una corriente de viento muy cerca: subirse y dejarse llevar
        const jn = F && F.jetNear(P.x, P.y);
        if (jn && jn.d < (B.nov ? 600 : 800) && !jn.j.paid && !jn.j.botDone && jn.s < jn.j.L - 500) { if (jn.s > jn.j.L - 900) jn.j.botDone = 1; const q = F.jetAt(jn.j, Math.min(jn.j.L, jn.s + 700), 0); if (!inV(q[0], q[1])) jn.j.botDone = 1; else { P.tx = Math.max(40, Math.min(XM, q[0])); P.ty = Math.max(40, Math.min(YM, q[1])); return "corriente"; } }
        // 6) lo más rentable cerca: nubes, rivales pequeños, vapor
        if (B.nov && B.wander && B.wander.t > B.t) { P.tx = B.wander.x; P.ty = B.wander.y; return "deambular"; }
        if (B.nov && Math.random() < .12) { const a = Math.random() * 6.28; B.wander = { x: Math.max(100, Math.min(XM - 60, P.x + Math.cos(a) * 900)), y: Math.max(100, Math.min(YM - 60, P.y + Math.sin(a) * 900)), t: B.t + 6 }; return "deambular"; }
        let tgt = null, ts = 0; const vis = o => d(o.x, o.y, P.x, P.y) < B.see && inV(o.x, o.y);
        for (const c of N.clouds) { if (c.age < 1.5 || !vis(c)) continue; const k = d(c.x, c.y, P.x, P.y) + 150; const s = (10 + 5 * c.m) / k; if (s > ts) { ts = s; tgt = c; } }
        for (const c of N.rivals) { if (c.m >= P.m || !vis(c)) continue; const k = d(c.x, c.y, P.x, P.y) + 150; const s = (25 + 5 * c.m) / k; if (s > ts) { ts = s; tgt = c; } }
        for (const m of N.motes) { if (!vis(m)) continue; const k = d(m.x, m.y, P.x, P.y) + 150; const s = 4 / k; if (s > ts) { ts = s; tgt = m; } }
        if (tgt) { P.tx = Math.max(40, Math.min(XM, tgt.x)); P.ty = Math.max(40, Math.min(YM, tgt.y)); return "buscar"; }
        if (!B.wander || B.wander.t < B.t) { const a = Math.random() * 6.28; B.wander = { x: Math.max(100, Math.min(XM - 60, P.x + Math.cos(a) * 900)), y: Math.max(100, Math.min(YM - 60, P.y + Math.sin(a) * 900)), t: B.t + 6 }; }
        P.tx = B.wander.x; P.ty = B.wander.y; return "nada";
      }
      for (let i = 0; i < 1800; i++) {
        if (!document.getElementById("histPanel").hidden) document.getElementById("btnHist").click(); // lee las tarjetas de la vieja nube
        B.think -= dt;
        if (B.think <= 0) { B.think = B.nov ? 1.1 : .5; chooseUps(); B.mode = decide(); const w = ST && ST.stRumbo && ST.stRumbo(P.tx, P.ty); if (w) { P.tx = w[0]; P.ty = w[1]; } }
        B.modes[B.mode] = (B.modes[B.mode] || 0) + dt;
        const xp0 = totXp();
        N.update(dt);
        B.t += dt;
        // medidas
        const xp1 = totXp();
        B.gm = B.gm || {}; B.gm[B.mode] = (B.gm[B.mode] || 0) + dt;
        if (xp1 - xp0 >= 5) { const g = B.t - B.lastEvt; if (g > 20) { B.gaps.push(Math.round(g)); const top = Object.entries(B.gm).sort((a, b) => b[1] - a[1])[0]; B.gapWhy = B.gapWhy || {}; B.gapWhy[top[0]] = (B.gapWhy[top[0]] || 0) + 1; } B.longGap = Math.max(B.longGap, g); B.lastEvt = B.t; B.gm = {}; }
        if (S.lvl !== B.lvSeen) { for (let l = B.lvSeen + 1; l <= S.lvl; l++) B.lv.push([l, Math.round(B.t)]); B.lvSeen = S.lvl; }
        B.misT = B.misT || {}; for (const k in S.mis) if (!(k in B.misT)) B.misT[k] = Math.round(B.t);
        if (ST && ST.PRE) { const pp = ST.preP(); B.pre = B.pre || []; if (pp > B.pre.length && pp <= ST.PRE.length) B.pre.push(ST.PRE[pp - 1].k + "@" + Math.round(B.t)); }
        const c = N.curCap(); if (c !== B.capSeen) { B.cap.push([B.capSeen, Math.round(B.t)]); B.capSeen = c; }
        if (ST) { const jb = ST.b; B.bosses = B.bosses || {}; const bb = jb ? (B.bosses[jb.D.n] = B.bosses[jb.D.n] || { n: 0, fases: [], pierde: [], esq: 0 }) : B.boss; B.boss = bb; if (jb && jb !== bb.last) { bb.last = jb; bb.n++; bb.name = jb.D.n; if (bb.llega === undefined) bb.llega = Math.round(B.t); }
          if (jb && jb.ph > (bb.ph || 1) && !jb.out) { bb.ph = jb.ph; bb.fases.push([jb.ph, Math.round(B.t)]); }
          if (jb && jb.out && !jb.botFin) { jb.botFin = 1; bb.ph = 1; if (jb.win) bb.gana = Math.round(B.t); else bb.pierde.push(Math.round(B.t) + " (" + (jb.pierde || "") + ")"); } }
        const jump = d(P.x, P.y, B.prevX, B.prevY);
        if (jump > 300 && P.m === 1) B.evap++;
        if (P.m < B.prevM && jump < 300) { B.shrink++; const R = rad(); B.why = B.why || {};
          const k = N.rivals.some(c => d(c.x, c.y, P.x, P.y) < R * .6 + c.r * .6 + 30) ? "rival" : (N.seedPlane && N.seedPlane.hit && !N.seedPlane.why) ? "avioneta" : "sol";
          if (k === "avioneta") N.seedPlane.why = 1; B.why[k] = (B.why[k] || 0) + (B.prevM - P.m); }
        B.prevX = P.x; B.prevY = P.y; B.prevM = P.m;
        for (const c of N.rivals) if (!c.botSeen && c.m > P.m && d(c.x, c.y, P.x, P.y) < 900) { c.botSeen = 1; B.enc = (B.enc || 0) + 1; }
        if (N.seedPlane && N.seedPlane !== B.lastPlane) { B.planes++; B.lastPlane = N.seedPlane; }
        if (N.seedPlane && N.seedPlane.hit && !N.seedPlane.counted) { N.seedPlane.counted = 1; B.planeHits++; }
        if (P.w <= 0) B.dryT += dt;
      }
      B.sizes.push(P.m);
    });
    const snap = await page.evaluate(() => { const N = window.__nube, B = window.__bot; const S = N.save; let x = S.xp; for (let l = 1; l < S.lvl; l++) x += B.NEED[l - 1] || 450 + 60 * (l - 10);
      return { min: Math.round(B.t / 60), xp: x, lvl: N.save.lvl, m: N.P.m, ach: N.achN ? N.achN() : Object.keys(N.save.ach).length, cap: N.curCap(), w: Math.round(N.P.w) }; });
    result.push(snap);
  }
  const avisos = await page.evaluate(() => window.__nube.rl ? window.__nube.rl.log : null);
  const B = await page.evaluate(() => { const B = window.__bot; delete B.boss.last; delete B.humMal; const J = window.__nube.save.jug, F = window.__nube.fun; B.dodge = J ? J.dodge : "?"; B.fun = F ? F.FUN.log : null; B.karma = window.__nube.save.karma; B.motes = window.__nube.save.motes; B.tips = J ? Object.keys(J.tips).join(", ") + " (seguidos: " + J.ok + ")" : "?"; return B; });
  const pend = await page.evaluate(() => { const N = window.__nube, c = N.curCap(); return N.MIS.filter(m => m[0] === c && !N.save.mis[m[1]]).map(m => m[1] + " " + m[2] + " (" + Math.floor(m[3]()) + "/" + m[4] + ")"); });
  const prep = await page.evaluate(() => { const N = window.__nube, ST = N.story, c = N.curCap(), I = ST && ST.CAPI[c], D = I && I.jefe && ST.JEFES[I.jefe];
    return D && !ST.stS().jef[D.id] ? D.n + ": " + D.prep.map(r => (r[1]() ? "✓ " : "✗ ") + r[0] + (r[2] ? " (" + r[2]() + ")" : "")).join(" · ") + " · nube en " + Math.round(N.P.x) + "," + Math.round(N.P.y) : ""; });
  await browser.close();

  console.log("Minuto | nivel | exp total | tamaño | logros | capítulo | agua");
  for (const r of result) console.log(String(r.min).padStart(6) + " | " + String(r.lvl).padStart(5) + " | " + String(r.xp).padStart(9) + " | " + String(r.m).padStart(6) + " | " + String(r.ach).padStart(6) + " | " + String(r.cap).padStart(8) + " | " + r.w);
  const fmt = s => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  console.log("\nNiveles (nivel @ m:ss): " + B.lv.map(([l, t]) => l + "@" + fmt(t)).join("  "));
  console.log("Capítulos completados: " + (B.cap.map(([c, t]) => "cap" + c + "@" + fmt(t)).join("  ") || "ninguno"));
  for (const bb of (Object.values(B.bosses || {}).length ? Object.values(B.bosses) : [B.boss])) { console.log((bb.name || "El jefe") + ": " + (bb.llega === undefined ? "no llegó a aparecer" : "llega @" + fmt(bb.llega) + " · fases " + bb.fases.map(([f, t]) => f + "@" + fmt(t)).join(" ") +
      " · derrotas: " + (bb.pierde.length ? bb.pierde.map(x => fmt(+x.split(" ")[0]) + " " + x.split(" ").slice(1).join(" ")).join(", ") : "0") + " · " + (bb.gana !== undefined ? "VENCIDO @" + fmt(bb.gana) + " (combate de " + fmt(bb.gana - bb.llega) + ")" : "sin vencer") + " · avisos esquivados: " + (bb.esq || 0))); }
  const ach = result[result.length - 1].ach;
  console.log("Logros: " + ach + " en " + MIN + " min (" + (ach / MIN).toFixed(2) + "/min) · a los 5 min: " + (result[4] || {}).ach + " · a los 10 min: " + (result[9] || {}).ach);
  if (avisos) { let mx = 0; for (const a of avisos) mx = Math.max(mx, avisos.filter(b => b[0] >= a[0] && b[0] < a[0] + 60).length);
    console.log("Avisos de logro: " + avisos.length + " (juntan " + avisos.reduce((s, a) => s + a[1], 0) + " logros) · como mucho " + mx + " en 60 s · " + avisos.map(a => fmt(a[0]) + (a[1] > 1 ? "×" + a[1] : "")).join(" ")); }
  console.log("Nubecitas señuelo: " + (B.sen || 0) + " sueltas en apuros");
  console.log("Evaporaciones: " + B.evap + " · veces que encoge: " + B.shrink + " · tamaño perdido por causa: " + JSON.stringify(B.why || {}) + " · segundos sin agua: " + Math.round(B.dryT));
  console.log("Encuentros con rivales más grandes (a menos de 900): " + (B.enc || 0) + " · tiempo huyendo (s): " + Math.round(B.bigNear) + " · avionetas: " + B.planes + " (le dieron " + B.planeHits + ", esquivadas " + B.dodge + ")");
  console.log("Huecos >20 s sin nada notable: " + B.gaps.length + " " + JSON.stringify(B.gaps) + " · el más largo: " + Math.round(B.longGap) + " s");
  console.log("Qué hacía el bot en cada hueco (lo que más tiempo ocupó): " + JSON.stringify(B.gapWhy || {}));
  console.log("Reparto del tiempo del bot (s): " + JSON.stringify(Object.fromEntries(Object.entries(B.modes).map(([k, v]) => [k, Math.round(v)]))));
  console.log("Consejos mostrados: " + B.tips);
  console.log("Reputación al final: " + B.karma + " · motas de vapor recogidas: " + B.motes);
  if (B.fun) console.log("Diversión (experiencia por fuente y número de veces, n:/ok:/no:): " + JSON.stringify(B.fun));
  console.log("Presentación (paso@segundo): " + ((B.pre || []).join(" ") || "-"));
  console.log("Misiones (id@segundo): " + Object.entries(B.misT || {}).map(([k, v]) => k + "@" + v).join(" "));
  console.log("Misiones pendientes del capítulo actual: " + (pend.join(" · ") || "ninguna"));
  if (prep) console.log("Preparación del jefe: " + prep);
  if (errors.length) { console.error("Errores de JavaScript:\n- " + errors.join("\n- ")); process.exit(1); }
})();
