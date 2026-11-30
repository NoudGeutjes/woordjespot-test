// Vak van een woordenlijst: waarschuwen als de lijst een ander vak lijkt, en het vak bij het kind zetten (v40)
import puppeteer from "puppeteer-core"; import fs from "node:fs";
const [port, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const fake = fs.readFileSync(new URL("./fake-supabase.js", import.meta.url), "utf8");
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const R = {}, errors = [], wait = ms => new Promise(r => setTimeout(r, ms));
async function page(qs) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage();
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await p.setBypassServiceWorker(true); await p.setRequestInterception(true);
  p.on("request", r => r.url().includes("vendor/supabase.js") ? r.respond({ contentType: "text/javascript", body: fake }) : r.url().startsWith(`http://localhost:${port}`) ? r.continue() : r.abort());
  p.on("pageerror", e => errors.push(qs + " :: " + e.message));
  await p.evaluateOnNewDocument(() => { localStorage.setItem("wp-tour2-kid", "1"); localStorage.setItem("wp-tour2-parent", "1"); });
  await p.goto(`http://localhost:${port}/index.html?${qs}`, { waitUntil: "networkidle0" });
  await p.waitForFunction(() => typeof S !== "undefined" && S.view !== "loading", { timeout: 5000 });
  return p;
}
const click = (p, sel) => p.evaluate(s => document.querySelector(s).click(), sel);
async function newList(p, title, text) {
  await p.evaluate(() => { S.view = "parent"; S.parentTab = "lists"; render(); });
  await click(p, '[data-act="new-list"][data-lang="fr"]'); await wait(100);
  await p.evaluate((t, x) => { document.getElementById("ltitle").value = t; document.querySelectorAll("[data-lkid]").forEach(c => c.checked = c.dataset.lkid === "kid1"); document.getElementById("bulk").value = x; }, title, text);
  await click(p, '[data-act="bulk-add"]'); await wait(100);
  await wait(1100);   // v46: geen Opslaan-knop meer, de lijst slaat vanzelf op
}
const state = p => p.evaluate(() => ({ view: S.view, balk: (document.getElementById("save-status")?.innerText || null), lists: Object.values(S.lists).map(l => l.title + ":" + l.lang), sam: S.kids.find(k => k.id === "kid1").langs, toast: S.toast }));
const DE = "de arm = der Arm (die Arme)\nde hond = der Hund\nhet huis = das Haus", FR = "de hond = le chien\nhet huis = la maison";
// 1. Duitse lijst onder Frans → vraag → "Opslaan als Duits" → lijst de, Sam krijgt de
{ const p = await page("role=parent&langs=fr&kids=1"); await newList(p, "Duits H1", DE); R.a_vraag = await state(p);
  await p.screenshot({ path: `${out}/vraag.png` });
  await click(p, '[data-act="save-lang"]'); await wait(1100); R.a_na_ok = await state(p);
  await p.evaluate(() => { S.view = "kid"; S.kidId = "kid1"; S.sel.lang = null; S.sel.lists = null; render(); }); await wait(100);
  await click(p, '[data-act="set-lang"][data-v="de"]'); await wait(100);
  R.a_kind_richting = await p.evaluate(() => [...document.querySelectorAll('[data-act="set-dir"]')].map(x => x.innerText));
  await click(p, '[data-act="start"]'); await wait(150); if (await p.$('[data-act="modal-ok"]')) { await click(p, '[data-act="modal-ok"]'); await wait(200); }
  R.a_opdracht = await p.evaluate(() => document.querySelector(".qcard .label")?.innerText + " | " + S.practice?.lang);
  await p.screenshot({ path: `${out}/oefenen-duits.png` }); await p.close(); }
// 2. Annuleer → vak blijft; tweede keer opslaan vraagt niet opnieuw
{ const p = await page("role=parent&langs=fr&kids=1"); await newList(p, "Duits H1", DE);
  await click(p, '[data-act="keep-lang"]'); await wait(1100); R.b_na_annuleer = await state(p);
  await p.focus("#ltitle"); await p.keyboard.press("End"); await p.keyboard.type(" B"); await wait(1100); R.b_tweede_keer = await state(p); await p.close(); }
// 3. Franse lijst onder Frans → geen vraag
{ const p = await page("role=parent&langs=fr&kids=1"); await newList(p, "Frans H2", FR); R.c_frans = await state(p); await p.close(); }
await b.close();
console.log(JSON.stringify({ R, errors }, null, 1));
