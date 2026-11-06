// Klikroutes zonder geheime code (v37): op je naam tikken = meteen oefenen, ← Terug, volgende keer vanzelf open
import puppeteer from "puppeteer-core"; import fs from "node:fs";
const [port, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const fake = fs.readFileSync(new URL("./fake-supabase.js", import.meta.url), "utf8");
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const R = {}, errors = [];
async function page(qs, ctx, pre) {
  ctx ||= await b.createBrowserContext(); const p = await ctx.newPage();
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await p.setBypassServiceWorker(true); await p.setRequestInterception(true);
  p.on("request", r => r.url().includes("vendor/supabase.js") ? r.respond({ contentType: "text/javascript", body: fake }) : r.url().startsWith(`http://localhost:${port}`) ? r.continue() : r.abort());
  p.on("pageerror", e => errors.push(qs + " :: " + e.message));
  await p.evaluateOnNewDocument(pre => { localStorage.setItem("wp-tour2-kid", "1"); localStorage.setItem("wp-tour2-parent", "1"); if (pre) localStorage.setItem("wp-open", JSON.stringify(pre)); }, pre || null);
  await p.goto(`http://localhost:${port}/index.html?${qs}`, { waitUntil: "networkidle0" });
  await p.waitForFunction(() => typeof S !== "undefined" && !["loading"].includes(S.view), { timeout: 5000 });
  return p;
}
const st = p => p.evaluate(() => ({ view: S.view, kid: S.kidId, modal: S.modal?.type || null, open: localStorage.getItem("wp-open"),
  slotjes: document.body.innerText.includes("🔒"), tekstCode: /geheime code|eigen code/i.test(document.body.innerText) }));
const click = (p, sel) => p.evaluate(s => document.querySelector(s).click(), sel);
const wait = ms => new Promise(r => setTimeout(r, ms));

{ const p = await page("locked=1");                       // toestel waarop nog geen enkel kind "open" stond
  R.a_home = await st(p); await p.screenshot({ path: `${out}/home.png` });
  await click(p, '[data-act="pick-kid"][data-id="kid1"]'); await wait(100); R.a_sam = await st(p);
  await click(p, '[data-act="home"]'); await wait(100); R.a_terug = await st(p);
  await click(p, '[data-act="pick-kid"][data-id="kid2"]'); await wait(100); R.a_robin = await st(p); R.a_view_na_start = null;
  // rondje Kiezen: één antwoord geven en kijken of het naar de server gaat
  await p.evaluate(() => { S.sel.mode = "mc"; }); await click(p, '[data-act="start"]'); await wait(150); R.a_view_na_start = await p.evaluate(() => S.view + " " + (S.modal?.type || ""));
  await p.evaluate(() => document.querySelector('[data-act="mc"], .choice')?.click()); await wait(1500);
  R.a_opgeslagen = await p.evaluate(() => (window.FAKE_LOG || []).filter(x => x?.rpc === "save_answers").map(x => x.args?.p_kid + " " + x.args?.p_delta));
  await p.close(); }
{ const p = await page("locked=1", null, "kid2"); R.b_vanzelf_open = await st(p); await p.close(); }
{ const p = await page("role=parent"); await p.evaluate(() => { S.view = "parent"; S.parentTab = "kids"; render(); }); R.c_beheer_kinderen = await st(p);
  await p.screenshot({ path: `${out}/beheer-kinderen.png`, fullPage: true });
  await p.evaluate(() => { S.parentTab = "settings"; render(); }); R.c_beheer_instellingen = await st(p);
  await p.screenshot({ path: `${out}/beheer-instellingen.png`, fullPage: true }); await p.close(); }
{ const p = await page("locked=1"); await p.evaluate(() => { S.tour = { track: "kid", i: 8 }; render(); }); await wait(100);
  await p.screenshot({ path: `${out}/uitleg-kind-8.png` });
  R.d_uitleg = await p.evaluate(() => document.body.innerText.match(/Klaar met oefenen[\s\S]{0,60}/)?.[0] || null);
  await p.evaluate(() => { S.tour = { track: "parent", i: 4 }; render(); }); await wait(100);
  await p.screenshot({ path: `${out}/uitleg-ouder-4.png` }); R.d_uitleg_ouder_code = await p.evaluate(() => /geheime code/i.test(document.body.innerText));
  await p.close(); }
await b.close();
fs.writeFileSync(`${out}/geencode.json`, JSON.stringify({ R, errors }, null, 1)); console.log(JSON.stringify({ R, errors }, null, 1));
