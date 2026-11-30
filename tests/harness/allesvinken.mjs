// "Alles aanvinken" / "Alles uitvinken" bij "Voor wie" in de lijsteditor (v45, aanvulling ChatGPT)
// node allesvinken.mjs <poort> <uitmap>
import puppeteer from "puppeteer-core"; import fs from "node:fs";
const [port, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const fake = fs.readFileSync(new URL("./fake-supabase.js", import.meta.url), "utf8");
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const R = {}, errors = [], wait = ms => new Promise(r => setTimeout(r, ms));
async function page(qs, width = 390, dark = false) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage();
  await p.setViewport({ width, height: 844, deviceScaleFactor: 2 });
  await p.emulateMediaFeatures([{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }]);
  await p.setBypassServiceWorker(true); await p.setRequestInterception(true);
  p.on("request", r => r.url().includes("vendor/supabase.js") ? r.respond({ contentType: "text/javascript", body: fake }) : r.url().startsWith(`http://localhost:${port}`) ? r.continue() : r.abort());
  p.on("pageerror", e => errors.push(qs + " :: " + e.message));
  await p.evaluateOnNewDocument(() => { localStorage.setItem("wp-tour2-kid", "1"); localStorage.setItem("wp-tour2-parent", "1"); });
  await p.goto(`http://localhost:${port}/index.html?${qs}`, { waitUntil: "networkidle0" });
  await p.waitForFunction(() => typeof S !== "undefined" && S.view !== "loading", { timeout: 5000 });
  return p;
}
const click = (p, sel) => p.evaluate(s => document.querySelector(s).click(), sel);
const boxes = p => p.evaluate(() => [...document.querySelectorAll("[data-lkid]")].map(c => c.dataset.lkid + (c.checked ? "✓" : "")).join(" "));
const extraKids = (p, names) => p.evaluate(ns => {
  ns.forEach((n, i) => { const k = { id: "kx" + i, family_id: S.kids[0].family_id, name: n, color: (i + 4) % 6, avatar: "🐸", goal: 300, prize: "", langs: ["fr"], sort: 10 + i, created_at: "9" + i };
    FAKE_DB.kids.push(k); S.kids.push({ ...k }); });
}, names);
async function openNew(p) {
  await p.evaluate(() => { S.view = "parent"; S.parentTab = "lists"; render(); });
  await click(p, '[data-act="new-list"][data-lang="fr"]'); await wait(100);
}

// 1. werking: velden blijven staan, geen render, vinkjes en S.edit.kids kloppen
{ const p = await page("role=parent&kids=3");
  await openNew(p);
  R.start = await boxes(p);
  await p.evaluate(() => {
    document.getElementById("ltitle").value = "Frans H4";
    document.getElementById("bulk").value = "de kat = le chat";
    document.querySelector('[data-row="0"][data-f="nl"]').value = "de hond";
    document.querySelector('[data-row="0"][data-f="vt"]').value = "le chien";
    window.__marker = document.getElementById("ltitle"); // zelfde element = geen render()
  });
  await p.focus('[data-act="list-kids-none"]');
  await click(p, '[data-act="list-kids-none"]'); await wait(50);
  R.na_uit = { vinkjes: await boxes(p), edit: await p.evaluate(() => S.edit.kids.join(",")) };
  await click(p, "#lk-kid3"); await wait(50);
  R.los_noor = await p.evaluate(() => S.edit.kids.join(","));
  await click(p, '[data-act="list-kids-all"]'); await wait(50);
  R.na_aan = { vinkjes: await boxes(p), edit: await p.evaluate(() => S.edit.kids.join(",")) };
  await click(p, "#lk-kid2"); await wait(50);   // daarna nog los uitvinken
  R.los_robin_uit = await boxes(p);
  R.velden = await p.evaluate(() => ({ zelfde: window.__marker === document.getElementById("ltitle"), titel: document.getElementById("ltitle").value,
    bulk: document.getElementById("bulk").value, rij: S.edit.words[0], focus: document.activeElement?.dataset?.act || document.activeElement?.id }));
  // vak wijzigen en rij toevoegen (render) houden de keuze
  await p.select("#llang", "de"); await click(p, '[data-act="add-row"]'); await wait(100);
  R.na_rij = { vinkjes: await boxes(p), titel: await p.evaluate(() => document.getElementById("ltitle").value) };
  await p.select("#llang", "fr");
  // niets aangevinkt → bestaande melding
  await click(p, '[data-act="list-kids-none"]'); await wait(1100);   // v46: vanzelf opslaan; niemand = concept
  R.geen = { view: await p.evaluate(() => S.view), balk: await p.evaluate(() => (document.getElementById("save-status")?.innerText || null)) };
  // alles aan → opslaan
  await click(p, '[data-act="list-kids-all"]'); await wait(1100);
  R.alle_opgeslagen = await p.evaluate(() => { const l = Object.values(FAKE_DB.lists).find(x => x.title === "Frans H4"); return l ? { kid_id: l.kid_id, kid_ids: l.kid_ids, n: l.words?.length } : null; });
  R.view_na = await p.evaluate(() => S.view);
  // tijdens busy: niets
  await openNew(p);
  await p.evaluate(() => { S.busy = true; document.querySelector('[data-act="list-kids-none"]').disabled = false; });
  await click(p, '[data-act="list-kids-none"]'); await wait(50);
  R.busy = await boxes(p);
  await p.close(); }

// 2. opmaak: 320/390, licht/donker, 1/3/5 kinderen, lange namen
for (const [w, dark, kids, extra] of [[390, false, 3, []], [320, false, 3, []], [390, true, 3, []], [320, true, 3, []], [390, false, 1, []],
  [320, false, 3, ["Maximiliaan-Alexander", "Wilhelmina Charlotte"]], [390, false, 3, ["Maximiliaan-Alexander van den Berg", "Jo"]]]) {
  const p = await page("role=parent&kids=" + kids, w, dark);
  if (extra.length) await extraKids(p, extra);
  await openNew(p);
  const tag = `${w}-${dark ? "donker" : "licht"}-${kids + extra.length}k${extra.length ? "-lang" : ""}`;
  R["maat_" + tag] = await p.evaluate(() => {
    const o = document.querySelector(".lkids"), r = o.getBoundingClientRect();
    const btn = [...o.querySelectorAll(".lkids-actions button")].map(x => Math.round(x.getBoundingClientRect().height));
    const lab = [...o.querySelectorAll(".langchecks label")].map(x => Math.round(x.getBoundingClientRect().height));
    const cols = new Set([...o.querySelectorAll(".langchecks label")].map(x => Math.round(x.getBoundingClientRect().left))).size;
    const cs = getComputedStyle(o.querySelector(".langchecks label"));
    return { scrollX: document.documentElement.scrollWidth > innerWidth, binnen: r.right <= innerWidth && r.left >= 0, knoppen: btn, labels: lab, kolommen: cols, kleur: cs.color, achtergrond: cs.backgroundColor };
  });
  await p.evaluate(() => document.querySelector(".lkids").scrollIntoView({ block: "center" }));
  await p.focus("#lk-kid1").catch(() => {});
  await p.keyboard.down("Shift"); await p.keyboard.press("Tab"); await p.keyboard.up("Shift"); await p.keyboard.press("Tab");
  const el = await p.$(".lkids"); await el.screenshot({ path: `${out}/voorwie-${tag}.png` });
  await p.close(); }
await b.close();
console.log(JSON.stringify({ R, errors }, null, 1));
