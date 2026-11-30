// Schermtests: screenshots (320/390/1000 px, licht/donker, randgevallen, alle uitlegstappen) + klikroutes oefenen, met nep-Supabase.
// Gebruik: node schermen.mjs <poort> <uitmap> [routes]   (routes = alleen de oefenroutes; routes.json vergelijken met main)
import puppeteer from "puppeteer-core";
import fs from "node:fs";
const [port, out, only] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const base = `http://localhost:${port}/index.html`;
const fake = fs.readFileSync(new URL("./fake-supabase.js", import.meta.url), "utf8");
const fontCss = `
@font-face{font-family:"Bricolage Grotesque";src:url(http://localhost:${port}/__fonts/BricolageGrotesque.ttf);font-weight:200 800}
@font-face{font-family:"Atkinson Hyperlegible";src:url(http://localhost:${port}/__fonts/AtkinsonHyperlegible-Regular.ttf.ttf);font-weight:400}
@font-face{font-family:"Atkinson Hyperlegible";src:url(http://localhost:${port}/__fonts/AtkinsonHyperlegible-Bold.ttf.ttf);font-weight:700}`;
const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--font-render-hinting=none"] });
const errors = [];
async function page(qs, { w = 390, h = 900, dark = false, reduce = false, tourSeen = true, seed = 1 } = {}) {
  const ctx = await browser.createBrowserContext(); const p = await ctx.newPage(); p.once("close", () => ctx.close().catch(() => {}));
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2 });
  await p.emulateMediaFeatures([{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }, { name: "prefers-reduced-motion", value: reduce ? "reduce" : "no-preference" }]);
  await p.setBypassServiceWorker(true); await p.setRequestInterception(true);
  p.on("request", r => {
    const u = r.url();
    if (u.includes("vendor/supabase.js")) return r.respond({ contentType: "text/javascript", body: fake });
    if (u.includes("fonts.googleapis.com")) return r.respond({ contentType: "text/css", body: fontCss });
    if (u.includes("/__fonts/")) { const f = new URL("./fonts/" + decodeURIComponent(u.split("/__fonts/")[1]), import.meta.url); return fs.existsSync(f) ? r.respond({ contentType: "font/ttf", body: fs.readFileSync(f) }) : r.respond({ status: 404, body: "" }); }
    if (!u.startsWith(`http://localhost:${port}`)) return r.abort();
    r.continue();
  });
  p.on("pageerror", e => errors.push(`${qs} :: ${e.message}`));
  p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(`${qs} :: console ${m.text()}`); });
  await p.evaluateOnNewDocument((tourSeen, seed) => {
    if (tourSeen) { localStorage.setItem("wp-tour2-kid", "1"); localStorage.setItem("wp-tour2-parent", "1"); }
    localStorage.setItem("wp-open", JSON.stringify("kid1"));
    let s = seed; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }, tourSeen, seed);
  await p.goto(`${base}?${qs}`, { waitUntil: "networkidle0" });
  await p.waitForFunction(() => window.S && ["home", "kid"].includes(S.view), { timeout: 5000 }).catch(() => {});
  await p.evaluate(() => { if (S.view === "home" && !S.tour) openKid("kid1"); });
  await p.evaluate(() => document.fonts.ready);
  await new Promise(r => setTimeout(r, 300));
  return p;
}
const shot = async (p, name) => { const vp = p.viewport(); const h = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewport({ ...vp, height: Math.max(vp.height, h) }); await new Promise(r => setTimeout(r, 100)); await p.screenshot({ path: `${out}/${name}.png` }); await p.setViewport(vp); };

if (only !== "routes") {
  const cases = [];
  for (const w of [320, 390]) for (const dark of [false, true]) {
    const t = `${w}-${dark ? "donker" : "licht"}`;
    cases.push([`${t}-340`, "pts=340", { w, dark }], [`${t}-doel0`, "goal=0&pts=50", { w, dark }], [`${t}-vol`, "pts=520", { w, dark }],
      [`${t}-lang`, "pts=340&name=Maximiliaan-Alexander&prize=Een%20dagje%20naar%20het%20pretpark&longlist=1&lists=3", { w, dark }]);
  }
  for (let c = 0; c < 6; c++) for (const dark of [false, true]) cases.push([`kleur${c}-${dark ? "donker" : "licht"}`, `pts=340&color=${c}`, { dark }]);
  cases.push(["390-geen-lijsten", "pts=340&lists=0&langs=fr", {}], ["390-ouder", "pts=340&role=parent", {}], ["1000-licht-340", "pts=340", { w: 1000 }]);
  for (const [n, qs, o] of cases) { const p = await page(qs, o); await shot(p, n); await p.close(); await new Promise(r => setTimeout(r, 300)); }
  // uitleg: alle stappen kind (320 licht/donker) en ouder (390)
  for (const [track, w, dark] of [["kid", 320, false], ["kid", 320, true], ["kid", 390, false], ["parent", 390, false]]) {
    const p = await page(`pts=340${track === "parent" ? "&role=parent" : ""}`, { w, dark, h: 760 });
    await p.evaluate(t => openTour(t), track);
    const n = await p.evaluate(t => tourSteps(t).length, track);
    for (let i = 0; i < n; i++) { await p.evaluate(i => { S.tour.i = i; render(); }, i); await new Promise(r => setTimeout(r, 120)); await p.screenshot({ path: `${out}/uitleg-${track}-${w}-${dark ? "donker" : "licht"}-${i}.png` }); }
    await p.close();
  }
  // aria-waarden van de voortgangsbalk
  { const r = {}; for (const qs of ["pts=340", "goal=0&pts=50", "pts=640"]) { const p = await page(qs); r[qs] = await p.evaluate(() => { const b = document.querySelector('.playful-hero [role=progressbar]'); if (!b) return "geen balk"; return [b.getAttribute("aria-valuenow"), b.getAttribute("aria-valuemax"), b.querySelector("i").style.width]; }); await p.close(); }
    fs.writeFileSync(`${out}/aria.json`, JSON.stringify(r)); }
}

// klikroutes door oefenen: alle vormen × richtingen; vaste antwoordreeks; punten vergelijken tussen versies
const routes = {};
for (const mode of ["flash", "mc", "type"]) for (const dir of ["nl2vt", "vt2nl", "mix"]) {
  const p = await page("pts=100&lists=1&langs=fr", { seed: 7 });
  const hit = await p.evaluate((mode, dir) => [`[data-act="set-mode"][data-v="${mode}"]`, `[data-act="set-dir"][data-v="${dir}"]`].map(sel => {
    const e = document.querySelector(sel); e.scrollIntoView({ block: "center" }); const r = e.getBoundingClientRect();
    const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e.contains(t); }), mode, dir);
  if (hit.includes(false)) errors.push(`raakvlak bedekt: ${mode}/${dir} ${hit}`);
  await p.click(`[data-act="set-mode"][data-v="${mode}"]`); await p.click(`[data-act="set-dir"][data-v="${dir}"]`);
  const sel = await p.evaluate(() => [S.sel.mode, S.sel.dir, S.view]);
  if (sel[0] !== mode || sel[1] !== dir || sel[2] !== "kid") errors.push(`klik kwam niet aan: wilde ${mode}/${dir}, kreeg ${sel}`);
  await p.evaluate(() => { S.view = "kid"; S.practice = null; S.sel.mode = arguments[0]; }, mode).catch(() => {});
  await p.evaluate((m, d) => { S.sel.mode = m; S.sel.dir = d; render(); }, mode, dir);
  await p.click('[data-act="start"]');
  let n = 0;
  while (await p.evaluate(() => S.view === "practice") && n < 60) {
    const wrong = n % 4 === 1;
    if (mode === "flash") {
      await p.click('[data-act="flip"]'); await p.click(wrong ? '[data-act="flash-no"]' : '[data-act="flash-yes"]');
    } else if (mode === "mc") {
      const i = await p.evaluate(w => { const a = norm(cur().answer); const i = S.practice.choices.findIndex(c => norm(c) === a); return w ? (i + 1) % S.practice.choices.length : i; }, wrong);
      await p.click(`[data-act="choose"][data-i="${i}"]`);
    } else {
      const ans = await p.evaluate(w => w ? "xyz" : cur().answer.split(";")[0], wrong);
      if (!await p.$("#ans")) { const st = await p.evaluate(() => ({ i: S.practice.i, state: S.practice.state, html: document.querySelector("#app").innerText.slice(0, 300) })); throw new Error("geen #ans " + JSON.stringify(st)); }
      await p.type("#ans", ans); await p.keyboard.press("Enter");
    }
    await new Promise(r => setTimeout(r, 30));
    await p.click('[data-act="next"]'); n++;
  }
  await new Promise(r => setTimeout(r, 400));
  if (mode === "type" && dir === "mix") await shot(p, "eindscherm");
  await p.click('[data-act="kid"]').catch(() => {});
  await new Promise(r => setTimeout(r, 400));
  routes[`${mode}/${dir}`] = await p.evaluate(n => ({ answers: n, local: prog("kid1").points, server: FAKE_DB.progress[0].data.points, saves: FAKE_LOG.filter(x => x.rpc === "save_answers").length, otherWrites: FAKE_LOG.filter(x => x.op && x.op !== "select").length, view: S.view }), n);
  await p.close();
}
fs.writeFileSync(`${out}/routes.json`, JSON.stringify(routes, null, 1));
fs.writeFileSync(`${out}/errors.json`, JSON.stringify(errors, null, 1));
console.log(JSON.stringify({ routes, errors }, null, 1));
await browser.close();
