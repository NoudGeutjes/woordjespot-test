// v61: woordjes uit de scanner komen in de lijst waarvoor de scanner geopend is; anders kiest de ouder waar ze heen gaan.
// node scanner.mjs <poort> <uitmap>
import puppeteer from "puppeteer-core"; import fs from "node:fs";
const [port, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const fake = fs.readFileSync(new URL("./fake-supabase.js", import.meta.url), "utf8");
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const results = [], errors = [], wait = ms => new Promise(r => setTimeout(r, ms));
const ok = (name, cond, info) => results.push({ name, ok: !!cond, ...(cond ? {} : { info }) });
const b64 = s => Buffer.from(s, "utf8").toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const hash = (w, t = "Frans H4 Au marché", l = "fr") => "#import=" + b64(JSON.stringify({ v: 2, t, l, w }));
const W1 = [["de markt", "le marché"], ["kopen", "acheter (il achète)"]], W2 = [["de kaas", "le fromage"]];
async function page(qs = "", { width = 390, ctx, h = "" } = {}) {
  ctx = ctx || await b.createBrowserContext();
  const p = await ctx.newPage();
  await p.setViewport({ width, height: 844, deviceScaleFactor: 1 });
  await p.setBypassServiceWorker(true); await p.setRequestInterception(true);
  p.on("request", r => r.url().includes("vendor/supabase.js") ? r.respond({ contentType: "text/javascript", body: fake }) : r.url().startsWith(`http://localhost:${port}`) ? r.continue() : r.abort());
  p.on("pageerror", e => errors.push(qs + " :: " + e.message));
  await p.evaluateOnNewDocument(() => { localStorage.setItem("wp-tour2-kid", "1"); localStorage.setItem("wp-tour2-parent", "1"); });
  await p.goto(`http://localhost:${port}/index.html?${qs}${h}`, { waitUntil: "networkidle0" });
  await p.waitForFunction(() => typeof S !== "undefined" && S.view !== "loading", { timeout: 5000 });
  p.ctx = ctx; return p;
}
const txt = p => p.evaluate(() => document.body.innerText);
const has = (p, sel) => p.evaluate(s => !!document.querySelector(s), sel);
// klik op "Open de scanner" zonder echt naar claude.ai te gaan
const openScanner = p => p.evaluate(() => { const a = document.querySelector('[data-act="open-scanner"]'); a.addEventListener("click", e => e.preventDefault(), { once: true }); a.click(); });
async function shot(p, name) { const h = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewport({ width: p.viewport().width, height: Math.min(h, 4000), deviceScaleFactor: 1 }); await p.screenshot({ path: `${out}/${name}.png` }); }

// 1. bestaande lijst: scannerkaart staat er ook, woordjes komen onderaan erbij (app stond al open: hashchange)
{ const p = await page("role=parent");
  await p.evaluate(() => { S.view = "parent"; S.parentTab = "lists"; render(); openEdit("l0"); }); await wait(150);
  const n0 = await p.evaluate(() => S.edit.words.length), t0 = await p.evaluate(() => S.edit.title);
  ok("bestaande lijst: scannerkaart", (await has(p, '[data-act="open-scanner"]')) && (await txt(p)).includes("Nog een bladzijde scannen"));
  ok("scannerlink in de kaart", (await p.evaluate(() => document.querySelector('[data-act="open-scanner"]').href)).startsWith("https://claude.ai/artifact/"));
  await openScanner(p);
  ok("doel onthouden", await p.evaluate(() => lsGet("wp-scan-to")?.key === "l0"));
  await p.evaluate(h => { location.hash = h; }, hash(W1)); await wait(1400);
  ok("aangevuld in dezelfde lijst", await p.evaluate(n => S.view === "edit" && S.edit.key === "l0" && S.edit.words.length === n + 2 && S.edit.words.at(-1).vt === "acheter (il achète)", n0), await p.evaluate(() => [S.view, S.edit?.key, S.edit?.words.length]));
  ok("titel blijft staan", (await p.evaluate(() => S.edit.title)) === t0);
  ok("melding toegevoegd", (await txt(p)).includes("2 woordjes uit de scanner toegevoegd"));
  ok("opgeslagen op de server", (await p.evaluate(() => FAKE_DB.lists.find(l => l.id === "l0").words.length)) === n0 + 2);
  ok("#import weg uit het adres", await p.evaluate(() => !location.hash));
  await shot(p, "scanner-aangevuld-390");
  // 2. nog een bladzijde: weer in dezelfde lijst
  await p.evaluate(h => { location.hash = h; }, hash(W2)); await wait(1400);
  ok("tweede bladzijde ook erbij", (await p.evaluate(() => FAKE_DB.lists.find(l => l.id === "l0").words.length)) === n0 + 3);
  await p.close(); }

// 3. nieuwe lijst: naam en kind ingevuld, scanner geopend, link opent opnieuw (nieuw laden): alles blijft, woordjes erin
{ const ctx = await b.createBrowserContext();
  let p = await page("role=parent", { ctx });
  await p.evaluate(() => { S.view = "parent"; S.parentTab = "lists"; render(); document.querySelector('[data-act="new-list"][data-lang="fr"]').click(); }); await wait(150);
  ok("nieuwe lijst: scannerkaart", (await txt(p)).includes("Woordjes uit een foto"));
  await p.type("#ltitle", "Frans H9 eigen naam");
  await p.evaluate(() => { document.querySelector('[data-act="list-kids-none"]').click(); document.querySelector('[data-lkid="kid1"]').click(); });
  await openScanner(p); await wait(100);
  const key = await p.evaluate(() => S.edit.key);
  await p.close();
  p = await page("role=parent", { ctx, h: hash(W1) }); await wait(1400);
  ok("nieuwe lijst: in de lijst die open stond", await p.evaluate(k => S.view === "edit" && S.edit.key === k, key));
  ok("nieuwe lijst: naam niet vergeten", (await p.evaluate(() => S.edit.title)) === "Frans H9 eigen naam");
  ok("nieuwe lijst: kind niet vergeten", (await p.evaluate(() => JSON.stringify(S.edit.kids))) === '["kid1"]');
  ok("nieuwe lijst: geen lege eerste rij", await p.evaluate(() => S.edit.words.length === 2));
  ok("nieuwe lijst: opgeslagen", await p.evaluate(k => FAKE_DB.lists.find(l => l.id === k)?.words.length === 2 && FAKE_DB.lists.find(l => l.id === k).title === "Frans H9 eigen naam", key));
  await p.close(); await ctx.close(); }

// 4. geen doel bekend (scanner los geopend, of andere browser): keuzescherm
{ const p = await page("role=parent", { h: hash(W1) });
  ok("keuzescherm", await p.evaluate(() => S.view === "import"));
  const t = await txt(p);
  ok("keuzescherm: aantal en vak", t.includes("2 woordjes klaar") && t.includes("Frans"));
  ok("keuzescherm: nieuwe lijst met titel", t.includes("Nieuwe lijst: Frans H4 Au marché"));
  ok("keuzescherm: bestaande lijsten, Frans eerst", await p.evaluate(() => { const b = [...document.querySelectorAll('[data-act="imp-to"]')]; return b.length > 0 && S.lists[b[0].dataset.id].lang === "fr"; }));
  await shot(p, "scanner-keuze-390");
  await p.evaluate(() => document.querySelector('[data-act="imp-to"][data-id="l0"]').click()); await wait(1400);
  ok("keuze bestaand: erbij gezet", await p.evaluate(() => S.view === "edit" && S.edit.key === "l0" && S.edit.words.at(-1).vt === "acheter (il achète)"));
  ok("keuze bestaand: volgende bladzijde gaat vanzelf naar dezelfde lijst", await p.evaluate(() => lsGet("wp-scan-to")?.key === "l0"));
  await p.close(); }
{ const p = await page("role=parent", { h: hash(W1) });
  await p.evaluate(() => document.querySelector('[data-act="imp-new"]').click()); await wait(1400);
  ok("keuze nieuw: lijst met titel uit de scanner", await p.evaluate(() => S.view === "edit" && S.edit.title === "Frans H4 Au marché" && S.edit.lang === "fr" && S.edit.words.length === 2));
  ok("keuze nieuw: opgeslagen", await p.evaluate(() => FAKE_DB.lists.some(l => l.title === "Frans H4 Au marché")));
  await p.close(); }
{ const p = await page("role=parent", { h: hash(W1) });
  await p.evaluate(() => document.querySelector('[data-act="imp-drop"]').click()); await wait(200);
  ok("weggooien: terug naar woordenlijsten", await p.evaluate(() => S.view === "parent" && S.parentTab === "lists" && !lsGet("wp-import")));
  await p.close(); }

// 5. oude import (ouder dan 6 uur) telt niet; kindertelefoon laat de import liggen
{ const p = await page("role=parent");
  await p.evaluate(() => { lsSet("wp-import", { title: "x", lang: "fr", words: [{ nl: "a", vt: "b" }], at: Date.now() - 7 * 3600e3 }); }); await p.reload({ waitUntil: "networkidle0" }); await wait(300);
  ok("verlopen import genegeerd", await p.evaluate(() => S.view === "home" && !lsGet("wp-import")));
  await p.close(); }
{ const p = await page("role=device", { h: hash(W1) });
  ok("kindertelefoon: geen keuzescherm", await p.evaluate(() => S.view !== "import" && S.view !== "edit"));
  await p.close(); }

// 6. twee tabbladen: de lijst stond nog open in het eerste, woordjes kwamen in het tweede binnen
{ const ctx = await b.createBrowserContext();
  const p1 = await page("role=parent", { ctx });
  await p1.evaluate(() => { S.view = "parent"; S.parentTab = "lists"; render(); openEdit("l0"); }); await wait(150);
  await openScanner(p1);
  const p2 = await page("role=parent", { ctx, h: hash(W1) }); await wait(1400);
  ok("tab 2: woordjes in l0", await p2.evaluate(() => S.view === "edit" && S.edit.key === "l0" && S.edit.added === 2));
  await wait(300);
  ok("tab 1: editor dicht met uitleg", await p1.evaluate(() => S.view === "parent" && !AS.cur) && (await txt(p1)).includes("in een ander tabblad"));
  await p1.close(); await p2.close(); await ctx.close(); }

// 7. smal: geen horizontale scroll
for (const w of [320, 390]) {
  const p = await page("role=parent", { width: w, h: hash(W1) });
  ok(`${w}: keuzescherm past`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.evaluate(() => document.querySelector('[data-act="imp-new"]').click()); await wait(300);
  ok(`${w}: editor past`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  if (w === 320) await shot(p, "scanner-editor-320");
  await p.close(); }

await b.close();
fs.writeFileSync(`${out}/scanner.json`, JSON.stringify({ results, errors }, null, 1));
const bad = results.filter(r => !r.ok);
console.log(`${results.length - bad.length}/${results.length} goed, ${errors.length} fouten`); bad.forEach(r => console.log("FOUT", r.name, JSON.stringify(r.info ?? "")));
errors.forEach(e => console.log("JS", e));
