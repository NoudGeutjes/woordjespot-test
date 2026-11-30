// Bundel 2 (v48): lastige woorden op het eindscherm en "Oefen lastige woorden". node lastig.mjs <poort> <uitmap>
import puppeteer from "puppeteer-core"; import fs from "node:fs";
const [port, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const fake = fs.readFileSync(new URL("./fake-supabase.js", import.meta.url), "utf8");
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const results = [], errors = [], wait = ms => new Promise(r => setTimeout(r, ms));
const ok = (name, cond, info) => results.push({ name, ok: !!cond, ...(cond ? {} : { info }) });
async function page(qs = "", { width = 390, dark = false } = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage();
  await p.setViewport({ width, height: 844, deviceScaleFactor: 1 });
  await p.emulateMediaFeatures([{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }]);
  await p.setBypassServiceWorker(true); await p.setRequestInterception(true);
  p.on("request", r => r.url().includes("vendor/supabase.js") ? r.respond({ contentType: "text/javascript", body: fake }) : r.url().startsWith(`http://localhost:${port}`) ? r.continue() : r.abort());
  p.on("pageerror", e => errors.push(qs + " :: " + e.message));
  await p.evaluateOnNewDocument(() => { localStorage.setItem("wp-tour2-kid", "1"); localStorage.setItem("wp-tour2-parent", "1"); });
  await p.goto(`http://localhost:${port}/index.html?kids=1&${qs}`, { waitUntil: "networkidle0" });
  await p.waitForFunction(() => typeof S !== "undefined" && S.view !== "loading", { timeout: 5000 });
  if (await p.evaluate(() => S.view !== "kid")) { await p.evaluate(() => document.querySelector('[data-act="pick-kid"][data-id="kid1"]').click()); await wait(50); }
  return p;
}
const click = (p, sel) => p.evaluate(s => document.querySelector(s).click(), sel);
// Speel een rondje: plan(prompt, poging) → "good" | "bad" | "near-accent"
async function play(p, plan) {
  return p.evaluate(planSrc => {
    const plan = new Function("return " + planSrc)(), seen = {};
    let guard = 0;
    while (S.view === "practice" && guard++ < 60) {
      const P = S.practice, q = P.queue[P.i], key = q.dir + q.w.nl;
      seen[key] = (seen[key] || 0) + 1;
      answer(plan(q.w.nl, seen[key], P.i));
      next();
    }
    return S.view;
  }, plan.toString());
}
const start = async (p, mode, dir = "nl2vt") => { await p.evaluate((m, d) => { S.sel.mode = m; S.sel.dir = d; S.sel.lists = Object.keys(S.lists).filter(id => S.lists[id].lang === "fr"); render(); }, mode, dir); await click(p, '[data-act="start"]'); await wait(50); };

// 1. Typen: 2 woorden fout (één daarna goed, één blijft fout), 1 bijna goed
{ const p = await page();
  await start(p, "type");
  const words = await p.evaluate(() => S.practice.queue.map(q => q.w.nl));
  const [w1, w2, w3] = words;
  ok("rondje: 8 woorden", words.length === 8, words);
  const view = await play(p, `(nl, n) => nl === ${JSON.stringify(w1)} ? (n === 1 ? "bad" : "good") : nl === ${JSON.stringify(w2)} ? "bad" : nl === ${JSON.stringify(w3)} && n === 1 ? "near-accent" : "good"`);
  ok("rondje klaar", view === "done", view);
  const card = await p.evaluate(() => document.querySelector(".tricky-card")?.innerText || null);
  ok("eindscherm: kaart lastige woorden", !!card && card.includes("Nog even oefenen"), card);
  ok("eindscherm: precies 2 lastig (bijna goed telt niet)", await p.evaluate(() => document.querySelectorAll(".tricky-card .tricky-item").length === 2));
  ok("eindscherm: hersteld en nog lastig", card.includes("✓ bij herhaling goed") && card.includes("✕ nog lastig"), card);
  ok("eindscherm: hoofdactie Oefen lastige woorden", await p.evaluate(() => document.querySelector(".done-actions .btn-primary")?.dataset.act === "practice-tricky" && !!document.querySelector('.done-actions [data-act="start"]')));
  ok("eindscherm: tellingen kloppen", await p.evaluate(() => S.practice.firstGood === 6 && S.practice.fixed === 1));
  await p.screenshot({ path: `${out}/eind-390.png`, fullPage: true });
  const before = await p.evaluate(() => ({ pts: prog("kid1").points, saves: FAKE_LOG.filter(x => x?.rpc === "save_answers").length }));
  await click(p, '[data-act="practice-tricky"]'); await wait(50);
  const P2 = await p.evaluate(() => ({ view: S.view, tricky: S.practice.tricky, n: S.practice.n, mode: S.practice.mode, words: S.practice.queue.map(q => q.w.nl + "|" + q.dir) }));
  ok("lastige woorden: nieuw rondje met alleen die 2", P2.view === "practice" && P2.tricky && P2.n === 2 && P2.mode === "type" && P2.words.every(x => x.startsWith(w1) || x.startsWith(w2)), P2);
  await play(p, () => "good"); await wait(100);
  const after = await p.evaluate(() => ({ pts: prog("kid1").points, saves: FAKE_LOG.filter(x => x?.rpc === "save_answers").length, rondje: S.practice.pts }));
  ok("lastige woorden: punten tellen gewoon (2×10)", after.rondje === 20 && after.pts === before.pts + 20, [before, after]);
  ok("na foutloos lastig rondje: geen kaart, Nog een rondje is hoofdactie", await p.evaluate(() => !document.querySelector(".tricky-card") && document.querySelector(".done-actions .btn-primary")?.dataset.act === "start"));
  await click(p, '[data-act="start"]'); await wait(50);
  ok("Nog een rondje: weer gewone selectie", await p.evaluate(() => S.view === "practice" && !S.practice.tricky && S.practice.n === 8));
  await p.close(); }

// 2. meer dan 3 lastig → "Bekijk alle", alles goed → geen kaart, richting door elkaar blijft per woord
{ const p = await page();
  await start(p, "mc", "mix");
  await play(p, (nl, n) => n === 1 ? "bad" : "good");
  ok("veel fout: 3 zichtbaar + Bekijk alle 8", await p.evaluate(() => document.querySelectorAll(".tricky-card > .tricky-list .tricky-item").length === 3 && document.querySelector(".tricky-more summary")?.innerText.includes("Bekijk alle 8")));
  const dirs = await p.evaluate(() => trickyWords(S.practice).map(x => x.w.nl + "|" + x.dir).sort().join());
  await click(p, '[data-act="practice-tricky"]'); await wait(50);
  ok("door elkaar: zelfde woord+richting terug", (await p.evaluate(() => S.practice.queue.map(q => q.w.nl + "|" + q.dir).sort().join())) === dirs);
  ok("Kiezen: antwoordpool van het vorige rondje (4 keuzes)", await p.evaluate(() => S.practice.mode === "mc" && S.practice.choices.length === 4));
  await p.screenshot({ path: `${out}/eind-veel.png`, fullPage: true });
  await p.close(); }
{ const p = await page();
  await start(p, "type"); await play(p, () => "good");
  ok("alles goed: geen kaart", await p.evaluate(() => !document.querySelector(".tricky-card") && document.querySelector(".done-actions .btn-primary")?.dataset.act === "start"));
  await p.close(); }

// 3. Flitsen: "Wist ik nog niet" = lastig, met eigen uitleg
{ const p = await page();
  await start(p, "flash");
  await play(p, (nl, n, i) => i === 0 ? "bad" : "good");
  const card = await p.evaluate(() => document.querySelector(".tricky-card")?.innerText || "");
  ok("flitsen: kaart met 'wist je nog niet'", card.includes("wist je in deze ronde nog niet"), card);
  await p.close(); }

// 4. dagmaximum blijft gelden in het lastige rondje
{ const p = await page("cap=12");
  await p.evaluate(() => { prog("kid1").day = { d: today(), e: 0 }; });
  await start(p, "type"); await play(p, (nl, n, i) => i === 0 && n === 1 ? "bad" : "good");
  const r1 = await p.evaluate(() => S.practice.pts);
  await p.evaluate(() => { prog("kid1").day = { d: today(), e: 0 }; });   // nepserver zet zijn eigen dagteller terug; opnieuw vanaf 0
  await click(p, '[data-act="practice-tricky"]'); await wait(50);
  await p.evaluate(() => { prog("kid1").day = { d: today(), e: 12 }; });   // dagmaximum al bereikt
  await play(p, () => "good");
  const r2 = await p.evaluate(() => S.practice.pts);
  ok("dagmaximum: eerste rondje hooguit 12, lastig rondje 0 bij vol maximum", r1 <= 12 && r2 === 0, [r1, r2]);
  await p.close(); }

// 5. opmaak
for (const [w, dark] of [[320, false], [320, true], [390, true]]) {
  const p = await page("longlist=1", { width: w, dark });
  await p.evaluate(() => { const l = S.lists.l0; l.words[0] = { nl: "de onverwachte verjaardagsverrassing voor oma", vt: "la surprise d'anniversaire inattendue pour grand-mère" }; });
  await start(p, "type"); await play(p, (nl, n) => n === 1 ? "bad" : "good");
  ok(`opmaak ${w}${dark ? " donker" : ""}: geen horizontale scroll`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  ok(`opmaak ${w}: knoppen ≥ 48 px`, await p.evaluate(() => [...document.querySelectorAll(".done-actions button, .tricky-more summary")].every(x => x.getBoundingClientRect().height >= 48)));
  await (await p.$(".tricky-card")).screenshot({ path: `${out}/kaart-${w}${dark ? "-donker" : ""}.png` });
  await p.close(); }

await b.close();
console.log(JSON.stringify({ totaal: results.length, fout: results.filter(r => !r.ok), errors }, null, 1));
