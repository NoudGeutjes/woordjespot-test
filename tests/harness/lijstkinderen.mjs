// Woordenlijst voor één, een paar of alle kinderen (v45): vinkjes bij "Voor wie" in de lijsteditor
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
// nieuwe Franse lijst met de gegeven kinderen aangevinkt
async function newList(p, title, kids) {
  await p.evaluate(() => { S.view = "parent"; S.parentTab = "lists"; render(); });
  await click(p, '[data-act="new-list"][data-lang="fr"]'); await wait(100);
  R["vinkjes_start_" + title] = await p.evaluate(() => [...document.querySelectorAll("[data-lkid]")].map(c => c.dataset.lkid + (c.checked ? "✓" : "")));
  await p.evaluate((t, ks) => { document.getElementById("ltitle").value = t; document.querySelectorAll("[data-lkid]").forEach(c => c.checked = ks.includes(c.dataset.lkid)); document.getElementById("bulk").value = "de hond = le chien\nhet huis = la maison"; }, title, kids);
  await click(p, '[data-act="bulk-add"]'); await wait(100);
  await wait(1100);   // v46: vanzelf opgeslagen
}
const saved = (p, t) => p.evaluate(t => { const l = Object.values(FAKE_DB.lists).find(x => x.title === t); return l ? { kid_id: l.kid_id, kid_ids: l.kid_ids } : null; }, t);
const sees = (p, t) => p.evaluate(t => S.kids.map(k => k.name + ":" + listsFor(k.id, "fr").some(l => l.title === t)).join(" "), t);
{ const p = await page("role=parent&kids=3");
  await newList(p, "Twee", ["kid1", "kid3"]); R.twee = { db: await saved(p, "Twee"), ziet: await sees(p, "Twee"), toast: await p.evaluate(() => S.toast) };
  await newList(p, "Alle", ["kid1", "kid2", "kid3"]); R.alle = { db: await saved(p, "Alle"), ziet: await sees(p, "Alle"), robin: await p.evaluate(() => S.kids.find(k => k.id === "kid2").langs) };
  await newList(p, "Een", ["kid2"]); R.een = { db: await saved(p, "Een"), ziet: await sees(p, "Een"), robin: await p.evaluate(() => S.kids.find(k => k.id === "kid2").langs), toast: await p.evaluate(() => S.toast) };
  await newList(p, "Geen", []); R.geen = { db: await saved(p, "Geen"), view: await p.evaluate(() => S.view), balk: await p.evaluate(() => (document.getElementById("save-status")?.innerText || null)) };
  await p.screenshot({ path: `${out}/editor-geen.png` });
  // overzicht
  await p.evaluate(() => { S.edit = null; S.view = "parent"; S.parentTab = "lists"; render(); }); await wait(100);
  R.overzicht = await p.evaluate(() => [...document.querySelectorAll(".lrow .t")].map(x => x.innerText.replace(/\s+/g, " ")));
  await p.screenshot({ path: `${out}/overzicht.png`, fullPage: true });
  // bestaande lijst "Twee" openen: vinkjes kloppen; Robin erbij → opslaan
  const id = await p.evaluate(() => Object.values(S.lists).find(l => l.title === "Twee")?.id);
  R.twee_id = id;
  await p.close(); }
// bestaande lijst bewerken (fake geeft nieuwe rijen geen id, dus via een bestaande lijst met kid_ids)
{ const p = await page("role=parent&kids=3");
  await p.evaluate(() => { const l = FAKE_DB.lists.find(x => x.id === "l0"); l.kid_ids = ["kid1", "kid3"]; S.lists.l0.kid_ids = ["kid1", "kid3"]; S.view = "parent"; S.parentTab = "lists"; render(); });
  await click(p, '[data-act="edit-list"][data-id="l0"]'); await wait(100);
  R.bewerk_vinkjes = await p.evaluate(() => [...document.querySelectorAll("[data-lkid]")].map(c => c.dataset.lkid + (c.checked ? "✓" : "")));
  await p.screenshot({ path: `${out}/editor-bewerk.png`, fullPage: true });
  await click(p, "#lk-kid2"); await wait(1100);
  R.bewerk_na = await p.evaluate(() => { const l = FAKE_DB.lists.find(x => x.id === "l0"); return { kid_id: l.kid_id, kid_ids: l.kid_ids }; });
  // oude lijst met alleen kid_id blijft werken
  await p.evaluate(() => { S.lists.l1.kid_id = "kid2"; });
  R.oud_kid_id = await sees(p, "Frans H2 woordenlijst B");
  // kind ziet alleen eigen lijsten
  await p.evaluate(() => { S.lists.l0.kid_ids = ["kid3"]; S.lists.l0.kid_id = "kid3"; S.view = "kid"; S.kidId = "kid1"; S.sel.lang = "fr"; S.sel.lists = null; render(); }); await wait(100);
  R.sam_lijsten = await p.evaluate(() => [...document.querySelectorAll(".lp-title")].map(x => x.innerText));
  await p.close(); }
await b.close();
console.log(JSON.stringify({ R, errors }, null, 1));
