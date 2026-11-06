// Klikroutes geheime code (v32): automatisch inloggen, foute codes, blokkade, nieuwe code
import puppeteer from "puppeteer-core"; import fs from "node:fs";
const [port, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const fake = fs.readFileSync(new URL("./fake-supabase.js", import.meta.url), "utf8");
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const R = {}, errors = [];
async function page(qs, ctx) {
  ctx ||= await b.createBrowserContext(); const p = await ctx.newPage(); p.ctx = ctx;
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await p.setBypassServiceWorker(true); await p.setRequestInterception(true);
  p.on("request", r => r.url().includes("vendor/supabase.js") ? r.respond({ contentType: "text/javascript", body: fake }) : r.url().startsWith(`http://localhost:${port}`) ? r.continue() : r.abort());
  p.on("pageerror", e => errors.push(qs + " :: " + e.message));
  await p.evaluateOnNewDocument(() => { localStorage.setItem("wp-tour2-kid", "1"); localStorage.setItem("wp-tour2-parent", "1"); });
  await p.goto(`http://localhost:${port}/index.html?${qs}`, { waitUntil: "networkidle0" });
  await p.waitForFunction(() => typeof S !== "undefined" && S.view === "home", { timeout: 5000 }).catch(async () => { throw new Error("view=" + await p.evaluate(() => typeof S !== "undefined" && S.view + " err=" + S.err) + " fouten=" + errors.join(";")); });
  return p;
}
const st = p => p.evaluate(() => ({ view: S.view, kid: S.kidId, modal: S.modal?.type || null, busy: !!S.modal?.busy, status: document.getElementById("kc-status")?.textContent || "", val: document.getElementById("kc1")?.value ?? null, disabled: document.getElementById("kc1")?.disabled ?? null, focus: document.activeElement?.id || "", ok: !!document.querySelector('form[data-form="kidcode"] button[type=submit]'), calls: FAKE_LOG.filter(x => x.rpc === "kid_unlock").length, lock: localStorage.getItem("wp-codelock") }));
const open = (p, kid = "kid1") => p.evaluate(k => { const el = document.querySelector(`[data-act="pick-kid"][data-id="${k}"]`); el.click(); }, kid);
const wait = ms => new Promise(r => setTimeout(r, ms));

{ const p = await page("locked=1&delay=400"); await open(p);
  R.a_open = await st(p);
  await p.type("#kc1", "246"); await wait(100); R.a_3cijfers = await st(p);
  await p.type("#kc1", "8"); await wait(50); R.a_controleren = await st(p);
  await p.screenshot({ path: `${out}/code-controleren.png` });
  await wait(600); R.a_goed = await st(p); await p.close(); }
{ const p = await page("locked=1&delay=200"); await open(p);
  await p.type("#kc1", "1111"); await wait(400); R.b_fout = await st(p); await p.screenshot({ path: `${out}/code-fout.png` });
  await p.type("#kc1", "12a4"); await wait(300); R.b_letters = await st(p);
  await p.click("#kc1", { clickCount: 3 }); await p.keyboard.press("Backspace");
  await p.evaluate(() => { const i = document.getElementById("kc1"); i.value = "2468"; i.dispatchEvent(new Event("input", { bubbles: true })); }); // plakken
  await wait(400); R.b_plakken = await st(p); await p.close(); }
{ const p = await page("locked=1&delay=300"); await open(p, "kid2");
  await p.type("#kc1", "0123"); await p.keyboard.press("Enter"); await wait(600); R.c_voorloopnul_enter = await st(p); await p.close(); }
{ const p = await page("locked=1&delay=500"); await open(p);
  await p.type("#kc1", "2468"); await wait(100); await p.click('[data-act="close-modal"]'); await wait(700); R.d_laat_antwoord = await st(p); await p.close(); }
{ const p = await page("locked=1&delay=50"); await open(p); await p.evaluate(() => window.FAKE_NETFAIL = true);
  await p.type("#kc1", "2468"); await wait(300); R.e_netwerk = await st(p);
  await p.evaluate(() => window.FAKE_NETFAIL = false); await p.type("#kc1", "2468"); await wait(300); R.e_daarna = await st(p); await p.close(); }
{ const ctx = await b.createBrowserContext(); let p = await page("locked=1&delay=20", ctx); await open(p);
  for (let i = 0; i < 5; i++) { await p.type("#kc1", "000" + i); await wait(150); }
  R.f_slot = await st(p); await p.screenshot({ path: `${out}/code-slot.png` });
  await wait(1200); R.f_timer = await p.evaluate(() => document.getElementById("kc-timer")?.textContent);
  await p.click('[data-act="close-modal"]'); await open(p, "kid2"); R.f_ander_kind = await st(p);
  await p.close(); p = await page("locked=1&delay=20", ctx); await open(p); R.f_na_herladen = await st(p); await p.close(); await ctx.close(); }
{ const p = await page("locked=1&delay=20&locksecs=3"); await open(p);
  for (let i = 0; i < 5; i++) { await p.type("#kc1", "000" + i); await wait(150); }
  R.g_kort_slot = await st(p); await wait(3600); R.g_na_afloop = await st(p);
  await p.type("#kc1", "2468"); await wait(300); R.g_daarna_goed = await st(p); await p.close(); }
{ const p = await page("locked=1&delay=100"); await p.evaluate(() => { S.hasPin.delete("kid1"); }); await open(p);
  R.h_nieuw = await st(p); await p.type("#kc1", "4321"); await wait(300); R.h_nieuw_na_4 = await st(p);
  await p.screenshot({ path: `${out}/code-nieuw.png` });
  await p.type("#kc2", "4321"); await p.click('button[type=submit]'); await wait(400);
  R.h_bewaar = await st(p); R.h_args = await p.evaluate(() => FAKE_LOG.filter(x => x.rpc === "kid_unlock").map(x => x.args.p_new)); await p.close(); }
fs.writeFileSync(`${out}/code.json`, JSON.stringify({ R, errors }, null, 1));
console.log(JSON.stringify({ R, errors }, null, 1)); await b.close();
