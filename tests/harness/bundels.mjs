// Bundel 1 (Oefen opnieuw, individuele lijstkeuze, woordtelling (sinds v53 niet meer op Start ronde)) en bundel 3 (ouderoverzicht per kind), v47.
// node bundels.mjs <poort> <uitmap>
import puppeteer from "puppeteer-core"; import fs from "node:fs";
const [port, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const fake = fs.readFileSync(new URL("./fake-supabase.js", import.meta.url), "utf8");
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const results = [], errors = [], wait = ms => new Promise(r => setTimeout(r, ms));
const ok = (name, cond, info) => results.push({ name, ok: !!cond, ...(cond ? {} : { info }) });
async function page(qs = "", { width = 390, dark = false, ctx } = {}) {
  ctx = ctx || await b.createBrowserContext();
  const p = await ctx.newPage();
  await p.setViewport({ width, height: 844, deviceScaleFactor: 1 });
  await p.emulateMediaFeatures([{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }]);
  await p.setBypassServiceWorker(true); await p.setRequestInterception(true);
  p.on("request", r => r.url().includes("vendor/supabase.js") ? r.respond({ contentType: "text/javascript", body: fake }) : r.url().startsWith(`http://localhost:${port}`) ? r.continue() : r.abort());
  p.on("pageerror", e => errors.push(qs + " :: " + e.message));
  await p.evaluateOnNewDocument(() => { localStorage.setItem("wp-tour2-kid", "1"); localStorage.setItem("wp-tour2-parent", "1"); });
  await p.goto(`http://localhost:${port}/index.html?${qs}`, { waitUntil: "networkidle0" });
  await p.waitForFunction(() => typeof S !== "undefined" && S.view !== "loading", { timeout: 5000 });
  p.ctx = ctx; return p;
}
const click = (p, sel) => p.evaluate(s => document.querySelector(s).click(), sel);
const txt = (p, sel) => p.evaluate(s => document.querySelector(s)?.innerText ?? null, sel);
const writes = p => p.evaluate(() => FAKE_LOG.filter(x => x.table === "lists" && x.op !== "select").map(x => x.op));

// ---------- bundel 1: kindscherm ----------
{ const p = await page("kids=3");
  await click(p, '[data-act="pick-kid"][data-id="kid1"]'); await wait(50);
  ok("kind: open op Sam", await p.evaluate(() => S.view === "kid" && S.kidId === "kid1"), await p.evaluate(() => S.view));
  ok("eerste ronde: geen snelstartblok", !(await p.$(".quick-practice")));
  ok("lijstkeuze: geen bulkknoppen, teller of puntenblok", await p.evaluate(() => !document.querySelector(".listpick-tools, .selection-summary") && !document.body.innerText.includes("Hoe verdien je punten?")));
  ok("startknop: alleen Start ronde (v53)", (await txt(p, '[data-act="start"]'))?.trim() === "Start ronde", await txt(p, '[data-act="start"]'));
  ok("lijstkaart: woorden en gekend", (await txt(p, "#l-l0 + .lp-title + .meta, label:has(#l-l0) .meta"))?.includes("van 8 gekend"), await txt(p, "label:has(#l-l0) .meta"));
  await p.evaluate(() => { S.sel.lists = ["l0"]; render(); });
  await click(p, "#l-l1");
  ok("twee lijsten, dubbele woorden één keer", await p.evaluate(() => S.sel.lists.length === 2 && selectedWordCount(S.sel.lists) === 8 && document.querySelector('[data-act="start"]').innerText.trim() === "Start ronde"));
  await click(p, "#l-l1");
  await click(p, "#l-l0");
  ok("geen lijsten: start uit", await p.evaluate(() => document.querySelector('[data-act="start"]').disabled));
  await click(p, "#l-l0");
  await click(p, "#l-l1");
  await p.evaluate(() => { S.sel.mode = "type"; S.sel.dir = "vt2nl"; render(); });
  await click(p, '[data-act="start"]'); await wait(100);
  ok("start: rondje Typen", await p.evaluate(() => S.view === "practice" && S.practice.mode === "type"));
  await click(p, '[data-act="quit"]'); await wait(50);
  const q = await txt(p, ".quick-practice");
  ok("na ronde: één snelstartknop met lijsten, vorm en richting", !!(await p.$('button.quick-practice[data-act="repeat-practice"]')) && q.includes("Oefen opnieuw") && q.includes("Typen · FR → NL") && !q.includes("unieke woorden"), q);
  await p.evaluate(() => { S.sel.lists = ["l0"]; S.sel.mode = "flash"; S.sel.dir = "nl2vt"; render(); });
  await click(p, '[data-act="repeat-practice"]'); await wait(100);
  ok("Oefen opnieuw: zelfde keuzes", await p.evaluate(() => S.view === "practice" && S.practice.mode === "type" && S.sel.dir === "vt2nl" && S.sel.lists.length === 2), await p.evaluate(() => JSON.stringify(S.sel)));
  await click(p, '[data-act="quit"]'); await wait(50);
  await click(p, "#l-l1");
  ok("andere woorden: direct aanpassen via de lijstkaart", await p.evaluate(() => S.sel.lists.length === 1 && S.sel.lists[0] === "l0"));
  // verversen: onthouden op dit apparaat
  await p.reload({ waitUntil: "networkidle0" }); await p.waitForFunction(() => typeof S !== "undefined" && S.view !== "loading");
  ok("verversen: Oefen opnieuw blijft", !!(await p.$('[data-act="repeat-practice"]')));
  // ander kind: geen gedeelde keuzes
  await p.evaluate(() => { S.kidId = "kid3"; S.view = "kid"; S.sel = { lang: null, lists: null, mode: "mc", dir: "nl2vt" }; render(); });
  ok("ander kind: eigen (lege) snelstart", !(await p.$('[data-act="repeat-practice"]')));
  // lijst verborgen: keuze klopt niet meer
  await p.evaluate(() => { S.kidId = "kid1"; S.sel = { lang: null, lists: null, mode: "mc", dir: "nl2vt" }; S.lists.l1.active = false; render(); });
  ok("lijst verborgen: geen Oefen opnieuw", !(await p.$('[data-act="repeat-practice"]')), await txt(p, ".quick-practice"));
  await p.screenshot({ path: `${out}/kind-390.png`, fullPage: true });
  await p.close(); }
// ouder op kindscherm: bevestiging blijft, daarna onthouden
{ const p = await page("role=parent&kids=3");
  await p.evaluate(() => { S.view = "kid"; S.kidId = "kid1"; render(); });
  await click(p, '[data-act="start"]'); await wait(50);
  ok("ouder: eerst bevestigen", await p.evaluate(() => S.modal?.title === "Oefenen als ouder?"));
  await click(p, '[data-act="modal-ok"]'); await wait(100);
  ok("ouder: na OK rondje + onthouden", await p.evaluate(() => S.view === "practice" && Object.keys(localStorage).some(k => k.startsWith("wp-last-practice-"))));
  await p.close(); }
for (const [w, dark] of [[320, false], [320, true], [390, false]]) {
  const p = await page("kids=3&longlist=1", { width: w, dark });
  await click(p, '[data-act="pick-kid"][data-id="kid1"]'); await wait(50);
  await p.evaluate(() => { S.sel.lists = ["l0"]; render(); });
  await click(p, "#l-l1");
  await p.evaluate(() => { S.sel.mode = "type"; render(); }); await click(p, '[data-act="start"]'); await wait(80); await click(p, '[data-act="quit"]'); await wait(50);
  ok(`kind ${w}${dark ? " donker" : ""}: geen horizontale scroll`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  ok(`kind ${w}: knoppen ≥ 48 px`, await p.evaluate(() => [...document.querySelectorAll(".quick-practice, .sticky-start button")].every(x => x.getBoundingClientRect().height >= 48)));
  await (await p.$(".quick-practice")).screenshot({ path: `${out}/snelstart-${w}${dark ? "-donker" : ""}.png` });
  await p.close(); }

// ---------- bundel 3: ouderoverzicht ----------
{ const p = await page("role=parent&kids=3");
  await p.evaluate(() => { S.view = "parent"; S.parentTab = "kids"; render(); });
  const sam = await p.evaluate(() => document.querySelectorAll(".parent-kid-summary")[0]?.innerText);
  ok("overzicht: per kind een samenvatting", (await p.evaluate(() => document.querySelectorAll(".parent-kid-summary").length)) === 3);
  ok("overzicht Sam: vakken + aantal lijsten", sam?.includes("Frans") && /Actieve lijsten\s*3/.test(sam), sam);
  ok("overzicht: formulier ingeklapt", await p.evaluate(() => !document.querySelector("details.kid-beheer").open));
  await p.evaluate(() => { const d = document.querySelector("details.kid-beheer"); d.open = true; const i = document.getElementById("n-kid1"); i.value = "Sammie"; });
  await click(p, '[data-act="kid-open-lists"][data-id="kid2"]'); await wait(50);
  ok("Lijsten bekijken Robin: filter", (await txt(p, ".parent-list-filter"))?.includes("Robin") && await p.evaluate(() => document.querySelectorAll('[data-act="edit-list"]').length === 1 && !!document.querySelector('[data-act="edit-list"][data-id="le"]')));
  await click(p, '[data-act="kid-all-lists"]'); await wait(30);
  ok("Alle kinderen tonen", await p.evaluate(() => !document.querySelector(".parent-list-filter") && document.querySelectorAll('[data-act="edit-list"]').length === 3));
  await p.evaluate(() => { S.parentTab = "kids"; render(); });
  ok("niet-opgeslagen naam blijft + formulier open", await p.evaluate(() => document.getElementById("n-kid1").value === "Sammie" && document.querySelector("details.kid-beheer").open && document.body.innerText.includes("Nog niet opgeslagen")));
  // + Woordenlijst voor Noor: exact dat kind, geen scanner-tekst, niets verstuurd tot het compleet is
  await click(p, '[data-act="kid-quick-list"][data-id="kid3"]'); await wait(80);
  ok("+ Woordenlijst: editor met alleen Noor", await p.evaluate(() => S.view === "edit" && JSON.stringify([...document.querySelectorAll("[data-lkid]")].filter(c => c.checked).map(c => c.dataset.lkid)) === '["kid3"]'));
  ok("+ Woordenlijst: geen scanner-melding", !(await p.evaluate(() => document.body.innerText.includes("vanuit de scanner"))));
  await wait(900);
  ok("+ Woordenlijst: niets verstuurd", (await writes(p)).length === 0);
  await p.focus("#wn-0"); await p.keyboard.type("de hond"); await p.focus("#wv-0"); await p.keyboard.type("le chien"); await wait(1000);
  ok("+ Woordenlijst: opgeslagen voor Noor", await p.evaluate(() => FAKE_DB.lists.some(l => l.kid_id === "kid3" && l.lang === "fr")));
  // kind zonder lijsten: lege melding
  await p.evaluate(() => { S.edit = null; S.view = "parent"; S.parentTab = "lists"; S.parentListKid = "kid2"; S.lists.le.active = false; Object.values(S.lists).forEach(l => { if (l.lang === "en") l.kid_ids = ["kid1"]; }); render(); });
  ok("filter zonder lijsten: lege melding", (await txt(p, "main, body"))?.includes("nog geen woordenlijsten voor"), await p.evaluate(() => document.body.innerText.slice(0, 400)));
  await p.evaluate(() => logout()); await wait(200);
  ok("uitloggen wist kindfilter", await p.evaluate(() => !S.parentListKid));
  await p.close(); }
// laatst geoefend uit timeDays
{ const p = await page("role=parent&kids=3");
  await p.evaluate(() => { const pr = prog("kid1"); pr.timeDays = { [today()]: 120, "2026-01-01": 60, "2099-01-01": 30, "bad": 9 }; S.view = "parent"; S.parentTab = "kids"; render(); });
  ok("laatst geoefend: Vandaag", (await p.evaluate(() => document.querySelectorAll(".parent-kid-summary")[0].innerText)).includes("Vandaag"));
  await p.evaluate(() => { prog("kid1").timeDays = {}; render(); });
  ok("geen tijd: Nog geen oefentijd bekend", (await p.evaluate(() => document.querySelectorAll(".parent-kid-summary")[0].innerText)).includes("Nog geen oefentijd bekend"));
  await p.close(); }
for (const [w, dark] of [[320, false], [390, false], [390, true]]) {
  const p = await page("role=parent&kids=3&name=Maximiliaan-Alexander%20van%20den%20Berg", { width: w, dark });
  await p.evaluate(() => { S.view = "parent"; S.parentTab = "kids"; render(); });
  ok(`ouder ${w}${dark ? " donker" : ""}: geen horizontale scroll`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  ok(`ouder ${w}: snelkoppelingen ≥ 48 px`, await p.evaluate(() => [...document.querySelectorAll(".parent-kid-shortcuts button")].every(x => x.getBoundingClientRect().height >= 48)));
  await (await p.$(".card[style]")).screenshot({ path: `${out}/ouder-kind-${w}${dark ? "-donker" : ""}.png` });
  await p.close(); }

await b.close();
console.log(JSON.stringify({ totaal: results.length, fout: results.filter(r => !r.ok), errors }, null, 1));
