// Prueba de la nubecita señuelo: se lanza con el dedo (y con el ratón) sobre la nube, el tiempo se frena al apuntar, se cancela
// volviendo a la nube, atrae a una rival grande (cebo, lluvia y rayo), a la avioneta y al Glotón, y se recupera al recogerla.
//   node tests/nubecita.js [html] [carpeta para capturas]
const { chromium, devices } = require("playwright"), path = require("path");
const HTML = process.argv[2] || path.join(__dirname, "..", "index.html"), CAP = process.argv[3];
(async () => {
  const b = await chromium.launch(), fails = [], ok = (c, t) => { console.log((c ? "✓ " : "✗ ") + t); if (!c) fails.push(t); };
  const abre = async (opt, tag) => { const c = await b.newContext(opt), p = await c.newPage(); p.on("pageerror", e => fails.push(tag + ": " + e.message)); await p.goto("file://" + path.resolve(HTML)); await p.click("#btnStart"); return p; };
  const cartas = p => p.evaluate(() => { const N = window.__nube; for (let i = 0; i < 8; i++) { const h = document.getElementById("histPanel"); if (!h.hidden) document.getElementById("btnHist").click(); N.update(1 / 30); } });
  // capítulo 2 en campo abierto, con una rival enorme al lado
  const monta = (p, m, cm, dx) => p.evaluate(([m, cm, dx]) => { const N = window.__nube, P = N.P; P.x = P.tx = 5600; P.y = P.ty = 4300; P.vx = P.vy = 0; P.m = m; P.w = 100 * m * .25; P.rain = false; P.cool = 0; P.salvo = 0; P.mf = 0; N.rivals.length = 0; N.clouds.length = 0; N.sen.SEN.l.length = 0; N.sen.SEN.cd = 0; N.sen.SEN.a = null;
    N.rivals.push({ x: 5600 + dx, y: 4300, m: cm, r: 52 + 24 * Math.sqrt(cm), pf: [{ a: 0, d: .2, s: .6 }, { a: 2, d: .4, s: .6 }, { a: 4, d: .4, s: .5 }], h: 0, ph: 0, stun: 0, jg: 1 }); }, [m, cm, dx]);
  const nube = p => p.evaluate(() => window.__nube.sen.centro());
  const est = p => p.evaluate(() => { const N = window.__nube, S = N.sen.SEN; return { n: S.l.length, on: !!(S.a && S.a.on), sl: S.sl, m: N.P.m, tx: N.P.tx, cd: S.cd, q: S.l[0] && [S.l[0].tx, S.l[0].ty, S.l[0].k] }; });

  for (const [tag, opt] of [["móvil", devices["iPhone 13"]], ["ordenador", { viewport: { width: 1280, height: 760 } }]]) {
    const p = await abre(opt, tag), cdp = await p.context().newCDPSession(p), movil = tag === "móvil";
    const toca = async (t, x, y) => movil ? cdp.send("Input.dispatchTouchEvent", { type: { d: "touchStart", m: "touchMove", u: "touchEnd" }[t], touchPoints: t === "u" ? [] : [{ x, y, id: 1 }] })
      : t === "d" ? (await p.mouse.move(x, y), await p.mouse.down()) : t === "m" ? p.mouse.move(x, y) : p.mouse.up();
    await p.evaluate(() => { const N = window.__nube; N.story.stSaltar(2); }); await cartas(p); await p.waitForTimeout(400); await cartas(p);
    await p.evaluate(() => { window.__nube.save.c.sen = 3; }); for (let i = 0; i < 12; i++) { await p.waitForTimeout(300); await cartas(p); } await monta(p, 6, 14, 620); await p.waitForTimeout(500);
    let [x, y] = await nube(p);
    if (CAP) await p.screenshot({ path: CAP + "/sen-" + tag[0] + "-1.png" });
    await toca("d", x, y); await toca("m", x - 40, y + 20); await toca("m", x - 110, y + 40); await p.waitForTimeout(450);
    const e1 = await est(p); if (CAP) await p.screenshot({ path: CAP + "/sen-" + tag[0] + "-2.png" });
    ok(e1.on && e1.sl < .15, tag + ": al arrastrar desde la nube se apunta y el tiempo casi se para (" + e1.sl.toFixed(2) + ")");
    await toca("m", x + 2, y); await toca("u", x + 2, y); await p.waitForTimeout(200); ok((await est(p)).n === 0, tag + ": volver a la nube cancela");
    [x, y] = await nube(p); await toca("d", x, y); await toca("m", x - 40, y + 20); await toca("m", x - 110, y + 40); await toca("u", x - 110, y + 40); await p.waitForTimeout(250);
    const e2 = await est(p); ok(e2.n === 1 && e2.m === 5 && e2.q[0] < 5600, tag + ": al soltar sale hacia ese lado y cuesta 1 de tamaño " + JSON.stringify(e2.q));
    await p.waitForTimeout(900); if (CAP) await p.screenshot({ path: CAP + "/sen-" + tag[0] + "-3.png" });
    await p.close(); }

  const p = await abre({ viewport: { width: 1280, height: 760 } }, "reglas");
  await p.evaluate(() => { const N = window.__nube; N.story.stSaltar(2); }); await cartas(p); await p.evaluate(() => { window.__nube.save.c.sen = 3; });
  const r = await p.evaluate(() => { const N = window.__nube, P = N.P, S = N.sen, out = {};
    const paso = s => { for (let i = 0; i < s * 30; i++) { const h = document.getElementById("histPanel"); if (!h.hidden) document.getElementById("btnHist").click(); N.update(1 / 30); } };
    const pone = (m, cm, dx, w) => { P.x = P.tx = 5600; P.y = P.ty = 4300; P.vx = P.vy = 0; P.m = m; P.w = 100 * m * w; P.rain = false; P.cool = 0; P.salvo = 0; P.mf = 0; N.clouds.length = 0; N.rivals.length = 0; S.SEN.l.length = 0; S.SEN.cd = 0;
      const c = { x: 5600 + dx, y: 4300, m: cm, r: 52 + 24 * Math.sqrt(cm), pf: [{ a: 0, d: .2, s: .6 }], h: 0, ph: 0, stun: 0, jg: 1 }; N.rivals.push(c); return c; };
    let c = pone(30, 50, 560, .25); S.senLanza(0, 1, 600); out.coste30 = 30 - P.m; paso(1.5); out.sigue = c.y > 4330; paso(5); out.cebo = [c.m, c.mas > 0, N.save.c.senR || 0];
    c = pone(30, 50, 560, .25); P.m = 30; P.w = 3000; N.UPS; const rayo = N.save.ups.rayo; N.save.ups.rayo = 0; P.rain = true; S.senLanza(0, 1, 600); P.rain = false; paso(6); out.agua = c.m; N.save.ups.rayo = rayo;
    c = pone(30, 50, 560, .9); out.carga = S.senCarga(); S.senLanza(0, 1, 600); paso(6); out.rayo = [c.m, P.m, c.stun > 0];
    // sin nubecita, la rival muerde; con la nubecita, quieta, la deja en paz un rato
    const muerde = usa => { c = pone(6, 12, 480, .25); if (usa) S.senLanza(-1, .3, 600); let t = 0; const m0 = P.m; while (t < 25 && P.m >= m0) { paso(.1); t += .1; } return +t.toFixed(1); };
    out.sin = muerde(false); out.con = muerde(true);
    pone(6, 1, 5000, .25); N.rivals.length = 0; S.senLanza(1, 0, 300); const m1 = P.m; paso(1.5); const q = S.SEN.l[0]; P.x = P.tx = q.x; P.y = P.ty = q.y; paso(.2); out.recoge = [m1, P.m, S.SEN.l.length];
    pone(6, 1, 5000, .25); N.rivals.length = 0; S.senLanza(1, 0, 300); out.otra = S.senLanza(1, 0, 300); paso(18); out.caduca = [S.SEN.l.length, S.SEN.cd];
    // barrera: hacia una zona cerrada no la cruza
    P.x = P.tx = 5400; P.y = P.ty = 2500; let mal = 0; for (let a = 0; a < 12; a++) { S.SEN.cd = 0; S.SEN.l.length = 0; P.m = 6; const q = S.senLanza(Math.cos(a / 2), Math.sin(a / 2), 900); if (q && !N.story.stLibreR(q.tx, q.ty)) mal++; } out.barrera = mal; return out; });
  console.log(JSON.stringify(r));
  ok(r.coste30 === 3 && r.sigue && r.cebo[0] === 50 && r.cebo[2] >= 1, "cebo: la de 50 deja a la de 30, va detrás y se entretiene");
  ok(r.agua < 40 && r.agua > 30, "agua: encoge a la grande (" + r.agua + ")");
  ok(r.carga === "rayo" && r.rayo[0] < r.rayo[1], "rayo: la deja más pequeña que tú (" + r.rayo[0] + " contra " + r.rayo[1] + ")");
  ok(r.con > r.sin + 5, "quieta, muerde a los " + r.sin + " s; con la nubecita, a los " + r.con + " s");
  ok(r.recoge[0] === 5 && r.recoge[1] === 6 && r.recoge[2] === 0, "recogerla devuelve el tamaño"); ok(!r.otra && r.caduca[0] === 0, "hay que esperar entre una y otra, y se deshace sola"); ok(r.barrera === 0, "no cruza las barreras");

  // capítulo 1: la vieja nube la enseña antes del Glotón, y el Glotón pica
  const g = await abre(devices["iPhone 13"], "Glotón"); await g.evaluate(() => { const N = window.__nube; N.story.stS().pre = 9; N.save.hist.seen.h1 = 1; N.P.m = 4; N.P.w = 300; for (const m of N.MIS) if (m[0] === 1) N.save.mis[m[1]] = 1; });
  await cartas(g); await g.waitForTimeout(500); await cartas(g); let vio = false; for (let i = 0; i < 30 && !vio; i++) { await g.waitForTimeout(400); vio = await g.evaluate(() => /nubecita/.test(document.getElementById("jugTip").textContent) && !document.getElementById("jugTip").hidden && !window.__nube.story.b); if (await g.isVisible("#btnHist")) await g.click("#btnHist"); }
  ok(vio, "capítulo 1: el consejo sale antes de que aparezca el Glotón"); if (CAP) await g.screenshot({ path: CAP + "/sen-tuto.png" });
  const gl = await g.evaluate(() => { const N = window.__nube, P = N.P, S = N.sen, m0 = P.m; S.senLanza(1, 0, 400); const gratis = P.m === m0; const paso = s => { for (let i = 0; i < s * 30; i++) { const h = document.getElementById("histPanel"); if (!h.hidden) document.getElementById("btnHist").click(); N.update(1 / 30); } }; paso(7); const b = N.story.b; if (!b) return { gratis };
    P.x = P.tx = b.x; P.y = P.ty = b.y + 620; S.SEN.l.length = 0; S.SEN.cd = 0; const h0 = b.com; const q = S.senLanza(0, -1, 420); b.atk = 20; paso(3.5); return { gratis, llega: 1, comio: !S.SEN.l.length && b.dig > 0, com: b.com - h0 }; });
  ok(gl.gratis && gl.llega, "la primera es gratis y entonces llega el Glotón"); ok(gl.comio, "el Glotón se va a por ella y se queda haciendo la digestión");
  await b.close(); if (fails.length) { console.log("FALLA:\n- " + fails.join("\n- ")); process.exit(1); } console.log("OK: la nubecita señuelo funciona.");
})();
