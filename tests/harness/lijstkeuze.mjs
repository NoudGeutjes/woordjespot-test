// v62: keuze op het kindscherm (vak, lijsten per vak, vorm, richting) blijft per kind bewaard op dit toestel
import puppeteer from "puppeteer-core"; import fs from "node:fs";
const [port, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const fake = fs.readFileSync(new URL("./fake-supabase.js", import.meta.url), "utf8");
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const errors = []; let ok = 0, bad = 0; const fails = [];
const eq = (naam, a, e) => { const g = JSON.stringify(a) === JSON.stringify(e); g ? ok++ : (bad++, fails.push(`${naam}: kreeg ${JSON.stringify(a)}, verwacht ${JSON.stringify(e)}`)); };
async function page(ctx, qs) {
  const p = await ctx.newPage(); await p.setViewport({ width: 390, height: 844 });
  await p.setBypassServiceWorker(true); await p.setRequestInterception(true);
  p.on("request", r => r.url().includes("vendor/supabase.js") ? r.respond({ contentType: "text/javascript", body: fake }) : r.url().startsWith(`http://localhost:${port}`) ? r.continue() : r.abort());
  p.on("pageerror", e => errors.push(e.message));
  await p.evaluateOnNewDocument(() => { localStorage.setItem("wp-tour2-kid", "1"); localStorage.setItem("wp-tour2-parent", "1"); });
  await p.goto(`http://localhost:${port}/index.html?${qs}`, { waitUntil: "networkidle0" });
  await p.waitForFunction(() => typeof S !== "undefined" && S.view !== "loading", { timeout: 5000 });
  return p;
}
const click = (p, sel) => p.evaluate(s => document.querySelector(s).click(), sel);
const wait = ms => new Promise(r => setTimeout(r, ms));
const keuze = p => p.evaluate(() => ({ view: S.view, kid: S.kidId, lang: S.sel.lang, mode: S.sel.mode, dir: S.sel.dir,
  aan: [...document.querySelectorAll('[data-act="toggle-list"]')].filter(i => i.checked).map(i => i.dataset.id) }));

for (const qs of ["locked=1&lists=3", "role=parent&lists=3"]) {
  const ctx = await b.createBrowserContext();
  let p = await page(ctx, qs);
  await click(p, '[data-act="pick-kid"][data-id="kid1"]'); await wait(100);
  const eerste = await p.evaluate(() => document.querySelector('[data-act="toggle-list"]').dataset.id);
  eq(qs + " eerste keer", await keuze(p), { view: "kid", kid: "kid1", lang: "fr", mode: "mc", dir: "nl2vt", aan: [eerste] });
  await click(p, '#l-l2'); await wait(50); if (eerste !== "l2") { await click(p, '#l-' + eerste); await wait(50); }
  await click(p, '[data-act="set-mode"][data-v="type"]'); await click(p, '[data-act="set-dir"][data-v="vt2nl"]'); await wait(50);
  eq(qs + " na kiezen", await keuze(p), { view: "kid", kid: "kid1", lang: "fr", mode: "type", dir: "vt2nl", aan: ["l2"] });
  // naar Engels en terug: Frans-keuze blijft
  await click(p, '[data-act="set-lang"][data-v="en"]'); await wait(50);
  eq(qs + " engels", (await keuze(p)).aan, ["le"]);
  await click(p, '[data-act="set-lang"][data-v="fr"]'); await wait(50);
  eq(qs + " terug frans", (await keuze(p)).aan, ["l2"]);
  // terug naar overzicht, ander kind, weer Sam
  await click(p, '[data-act="home"]'); await wait(50);
  await click(p, '[data-act="pick-kid"][data-id="kid2"]'); await wait(50);
  eq(qs + " robin eigen keuze", (await keuze(p)).aan, ["le"]);
  await click(p, '[data-act="home"]'); await wait(50);
  await click(p, '[data-act="pick-kid"][data-id="kid1"]'); await wait(50);
  eq(qs + " sam weer open", await keuze(p), { view: "kid", kid: "kid1", lang: "fr", mode: "type", dir: "vt2nl", aan: ["l2"] });
  // app helemaal opnieuw openen
  await p.close(); p = await page(ctx, qs);
  if ((await keuze(p)).view !== "kid") { await click(p, '[data-act="pick-kid"][data-id="kid1"]'); await wait(100); }
  eq(qs + " na opnieuw openen", await keuze(p), { view: "kid", kid: "kid1", lang: "fr", mode: "type", dir: "vt2nl", aan: ["l2"] });
  await p.screenshot({ path: `${out}/lijstkeuze-${qs.split("&")[0].replace("=", "-")}.png` });
  // laatst gekozen vak onthouden
  await click(p, '[data-act="set-lang"][data-v="en"]'); await wait(50);
  await p.close(); p = await page(ctx, qs);
  if ((await keuze(p)).view !== "kid") { await click(p, '[data-act="pick-kid"][data-id="kid1"]'); await wait(100); }
  eq(qs + " vak onthouden", (await keuze(p)).lang, "en");
  // verwijderde lijst: valt terug op de eerste
  await click(p, '[data-act="set-lang"][data-v="fr"]'); await wait(50);
  await p.evaluate(() => { delete S.lists.l2; S.sel.lists = null; render(); }); await wait(50);
  eq(qs + " lijst weg", (await keuze(p)).aan, [await p.evaluate(() => document.querySelector('[data-act="toggle-list"]').dataset.id)]);
  await p.close(); await ctx.close();
}
await b.close();
const R = { ok, bad, fails, errors }; fs.writeFileSync(`${out}/lijstkeuze.json`, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R, null, 1));
