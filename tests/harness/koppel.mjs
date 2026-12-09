// v64: inloggen met een code per mail (ouders) en telefoon koppelen (QR-code, 6 cijfers, koppellink met toestaan).
// node koppel.mjs <poort> <uitmap> [qr.y4m]   (met een y4m-video van een QR-code wordt ook het scannen met de camera getest)
import puppeteer from "puppeteer-core"; import fs from "node:fs";
const [port, out, y4m] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const fake = fs.readFileSync(new URL("./fake-supabase.js", import.meta.url), "utf8");
const args = ["--no-sandbox", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"].concat(y4m ? [`--use-file-for-fake-video-capture=${y4m}`] : []);
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args });
const R = [], errors = [];
const ok = (name, cond, extra) => R.push({ name, ok: !!cond, ...(cond ? {} : { extra }) });
async function page(qs, hash = "", { w = 390, dark = false } = {}) {
  const ctx = await b.createBrowserContext(); const p = await ctx.newPage();
  await p.setViewport({ width: w, height: 844, deviceScaleFactor: 2 });
  if (dark) await p.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }]);
  await p.setBypassServiceWorker(true); await p.setRequestInterception(true);
  p.on("request", r => r.url().includes("vendor/supabase.js") ? r.respond({ contentType: "text/javascript", body: fake }) : r.url().startsWith(`http://localhost:${port}`) ? r.continue() : r.abort());
  p.on("pageerror", e => errors.push(qs + " :: " + e.message));
  await p.evaluateOnNewDocument(() => { localStorage.setItem("wp-tour2-kid", "1"); localStorage.setItem("wp-tour2-parent", "1"); });
  await p.goto(`http://localhost:${port}/index.html?${qs}${hash}`, { waitUntil: "networkidle0" });
  await p.waitForFunction(() => typeof S !== "undefined" && S.view !== "loading", { timeout: 5000 });
  return p;
}
const st = p => p.evaluate(() => ({ view: S.view, modal: S.modal?.type || null, text: document.body.innerText }));
const click = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error("niet gevonden: " + s); e.click(); }, sel);
const type = (p, sel, v) => p.evaluate((s, v) => { document.querySelector(s).value = v; }, sel, v);
const submit = (p, sel) => p.evaluate(s => document.querySelector(s).requestSubmit(), sel);
const log = p => p.evaluate(() => window.FAKE_LOG);
const wait = ms => new Promise(r => setTimeout(r, ms));
const shot = async (p, name) => { const h = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewport({ width: p.viewport().width, height: Math.max(844, h), deviceScaleFactor: 2 }); await p.screenshot({ path: `${out}/${name}.png` }); };

// A. kind: welkom → Ik ben een kind → fout → goede code
{ const p = await page("role=none");
  let s = await st(p); ok("A welkom", s.view === "welcome" && /Ik ben een kind/.test(s.text), s.view);
  await click(p, '[data-act="go-join"]'); s = await st(p);
  ok("A koppelscherm", s.view === "join" && /Telefoon toevoegen/.test(s.text) && /Scan de QR-code/.test(s.text), s.text.slice(0, 300));
  await shot(p, "kind-koppelen");
  await type(p, "#pcode", "12"); await submit(p, '[data-form="join"]'); await wait(100); s = await st(p);
  ok("A te kort", /Vul de 6 cijfers in/.test(s.text));
  await type(p, "#pcode", "000 000"); await submit(p, '[data-form="join"]'); await wait(300); s = await st(p);
  ok("A foute code", s.view === "join" && /klopt niet of is verlopen/.test(s.text), s.text.slice(0, 300));
  const l1 = await log(p); ok("A anoniem ingelogd + naam toestel", l1.some(x => x.auth === "anon") && l1.find(x => x.rpc === "pair_claim")?.args?.p_name, l1.filter(x => x.rpc === "pair_claim"));
  await shot(p, "kind-foute-code");
  await type(p, "#pcode", "111111"); await submit(p, '[data-form="join"]'); await wait(500); s = await st(p);
  ok("A gekoppeld → kinderen", s.view === "home" && /Wie gaat er oefenen/.test(s.text), s.view);
  await p.close(); }

// B. koppellink: wachten op toestemming, daarna vanzelf door
{ const p = await page("role=none", "#koppel=LINKABCDEFGH");
  let s = await st(p); ok("B wacht", s.view === "join" && /Bijna klaar/.test(s.text), s.text.slice(0, 200));
  await shot(p, "kind-wacht");
  await p.evaluate(() => { window.FAKE_APPROVE = true; }); await wait(4800); s = await st(p);
  ok("B toegestaan → kinderen", s.view === "home", s.view);
  await p.close(); }
// B2. wachten en zelf stoppen
{ const p = await page("role=none", "#koppel=LINKABCDEFGH");
  await click(p, '[data-act="pair-stop"]'); await wait(200); const s = await st(p);
  ok("B2 gestopt", s.view === "join" && !/Bijna klaar/.test(s.text) && (await log(p)).some(x => x.rpc === "pair_cancel"));
  await p.close(); }
// C. oude link met gezinscode
{ const p = await page("role=none", "#code=TEST27"); const s = await st(p);
  ok("C oude link", s.view === "join" && /werkt niet meer/.test(s.text), s.text.slice(0, 200)); await p.close(); }

// D. ouder: telefoon toevoegen (QR + cijfers), link maken, gekoppeld
{ const p = await page("role=parent");
  await p.evaluate(() => { S.view = "parent"; S.parentTab = "settings"; render(); });
  await p.evaluate(() => loadDevices().then(render)); await wait(100);
  let s = await st(p);
  ok("D instellingen zonder gezinscode", /Telefoon toevoegen/.test(s.text) && !/Gezinscode voor de kinderen|TEST27/.test(s.text), s.text.slice(0, 400));
  await shot(p, "ouder-instellingen");
  await click(p, '[data-act="pair-open"]'); await wait(300); s = await st(p);
  const qr = await p.evaluate(() => !!document.querySelector(".pair-qr svg path"));
  ok("D venster met QR en cijfers", s.modal === "pair" && qr && /482 915/.test(s.text) && /geldig/.test(s.text), s.text.slice(-400));
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 }); await p.screenshot({ path: `${out}/ouder-qr.png` });
  await p.evaluate(() => document.querySelector(".pair-more").open = true);
  await click(p, '[data-act="pair-link"]'); await wait(300);
  const link = await p.evaluate(() => document.getElementById("pairlink")?.value);
  ok("D koppellink", /#koppel=ABCDEFGHJKLMNPQRSTUV$/.test(link || ""), link);
  await p.screenshot({ path: `${out}/ouder-link.png` });
  await p.evaluate(() => { window.FAKE_CHECK = { status: "ok", device: "iPhone · app op beginscherm" }; }); await wait(3500); s = await st(p);
  ok("D gekoppeld gemeld", /Gekoppeld!/.test(s.text) && /iPhone · app op beginscherm/.test(s.text), s.text.slice(-300));
  await p.screenshot({ path: `${out}/ouder-gekoppeld.png` });
  await click(p, '.modal [data-act="close-modal"]'); await wait(200); s = await st(p);
  ok("D dicht zonder intrekken", !s.modal && !(await log(p)).some(x => x.rpc === "pair_drop"));
  await p.evaluate(() => { window.FAKE_CHECK = null; });
  await click(p, '[data-act="pair-open"]'); await wait(300); await click(p, '.modal [data-act="close-modal"]'); await wait(200);
  ok("D dicht = code ingetrokken", (await log(p)).some(x => x.rpc === "pair_drop"));
  // verlopen
  await click(p, '[data-act="pair-open"]'); await wait(200); await p.evaluate(() => { S.modal.until = Date.now() - 1; }); await wait(1300); s = await st(p);
  ok("D verlopen", /verlopen/.test(s.text) && /Nieuwe code/.test(s.text), s.text.slice(-300));
  await click(p, '[data-act="pair-again"]'); await wait(300); s = await st(p);
  ok("D nieuwe code", s.modal === "pair" && /482 915/.test(s.text));
  await p.close(); }

// E. ouder: telefoon wacht op toestemming (melding op home, toestaan)
{ const p = await page("role=parent&waiting=1");
  let s = await st(p); ok("E melding op startscherm", s.view === "home" && /telefoon wil meedoen/i.test(s.text), s.text.slice(0, 300));
  await shot(p, "ouder-home-wacht");
  await click(p, '[data-act="go-phones"]'); await wait(300); s = await st(p);
  ok("E naar telefoons", s.view === "parent" && /Pixel 8/.test(s.text) && /Toestaan/.test(s.text));
  await shot(p, "ouder-toestaan");
  await click(p, '[data-act="pair-allow"]'); await wait(300); s = await st(p);
  ok("E toegestaan", (await log(p)).some(x => x.rpc === "pair_decide" && x.args.p_ok === true) && !/Pixel 8/.test(s.text), s.text.slice(0, 300));
  await p.close(); }
// E2. melding aangetikt (#telefoons) opent Beheer → Instellingen
{ const p = await page("role=parent&waiting=1", "#telefoons"); const s = await st(p);
  ok("E2 #telefoons", s.view === "parent" && /Toestaan/.test(s.text), s.view); await p.close(); }

// F. ouder: inloggen met code per mail
{ const p = await page("role=none");
  await click(p, '[data-act="go-auth"]'); let s = await st(p);
  ok("F code-scherm", s.view === "auth" && /Stuur mij een code/.test(s.text) && !/Wachtwoord\n/.test(s.text), s.text.slice(0, 300));
  await shot(p, "ouder-mail");
  await type(p, "#email", "geen-mail"); await submit(p, '[data-form="otp"]'); await wait(100); s = await st(p);
  ok("F ongeldig adres niet verstuurd", !(await log(p)).some(x => x.auth === "otp"));
  await type(p, "#email", "Ouder@Voorbeeld.nl "); await submit(p, '[data-form="otp"]'); await wait(200); s = await st(p);
  const l = await log(p); ok("F mail gevraagd", l.some(x => x.auth === "otp" && x.args.email === "ouder@voorbeeld.nl" && x.args.options.shouldCreateUser) && /Code uit de mail/.test(s.text), l.filter(x => x.auth));
  await shot(p, "ouder-code");
  await type(p, "#otp", "999999"); await submit(p, '[data-form="otp"]'); await wait(200); s = await st(p);
  ok("F foute code", /klopt niet of is verlopen/.test(s.text));
  // app opnieuw geopend (bijv. na het lezen van de mail): code-scherm staat er nog
  await p.reload({ waitUntil: "networkidle0" }); await p.waitForFunction(() => typeof S !== "undefined" && S.view !== "loading"); s = await st(p);
  ok("F na herladen nog codescherm", s.view === "auth" && /Code uit de mail/.test(s.text), s.view);
  await type(p, "#otp", "123 456"); await submit(p, '[data-form="otp"]'); await wait(500); s = await st(p);
  ok("F ingelogd", s.view === "home" && /Beheer/.test(s.text) && !(await p.evaluate(() => localStorage.getItem("wp-otp") && JSON.parse(localStorage.getItem("wp-otp")))), s.view);
  await p.close(); }
// F2. wachtwoord kan nog
{ const p = await page("role=none"); await click(p, '[data-act="go-auth"]'); await click(p, '[data-act="auth-mode"][data-v="login"]'); let s = await st(p);
  ok("F2 wachtwoord", /Wachtwoord/.test(s.text) && /Inloggen met een code per mail/.test(s.text));
  await click(p, '[data-act="auth-mode"][data-v="code"]'); s = await st(p); ok("F2 terug naar code", /Stuur mij een code/.test(s.text)); await p.close(); }
// F3. "Wacht nog 40 seconden"
{ const p = await page("role=none"); await click(p, '[data-act="go-auth"]'); await p.evaluate(() => { window.FAKE_OTP_ERR = "For security purposes, you can only request this after 40 seconds."; });
  await type(p, "#email", "a@b.nl"); await submit(p, '[data-form="otp"]'); await wait(200); const s = await st(p);
  ok("F3 wachttijd vertaald", /Wacht nog 40 seconden/.test(s.text)); await p.close(); }

// G. uitleg ouderstap 4
{ const p = await page("role=parent"); await p.evaluate(() => { S.tour = { track: "parent", i: 4 }; render(); }); await wait(100); const s = await st(p);
  ok("G uitleg", /Telefoons koppelen/.test(s.text) && /482 915/.test(s.text) && !/gezinscode/i.test(s.text), s.text.slice(0, 200));
  await p.screenshot({ path: `${out}/uitleg-ouder-4.png` }); await p.close(); }

// H. scannen met de camera (nep-camera met een QR-code)
if (y4m) { const p = await page("role=none");
  await click(p, '[data-act="go-join"]'); await click(p, '[data-act="pair-scan"]'); await wait(300);
  let s = await st(p); ok("H camera open (of al gescand)", /Richt de camera/.test(s.text) || s.view !== "join", s.text.slice(0, 200));
  await p.screenshot({ path: `${out}/kind-scan.png` });
  await p.waitForFunction(() => S.view === "home", { timeout: 12000 }).catch(() => {}); s = await st(p);
  const used = await p.evaluate(() => typeof jsQR !== "undefined" ? "jsQR" : "BarcodeDetector");
  ok("H QR gescand → gekoppeld (" + used + ")", s.view === "home" && (await log(p)).some(x => x.rpc === "pair_claim" && x.args.p_code === "111111"), s.view);
  await p.close(); }
// I. donker en smal
for (const [w, dark] of [[320, false], [320, true], [390, true]]) {
  const p = await page("role=parent", "", { w, dark }); await p.evaluate(() => { S.view = "parent"; S.parentTab = "settings"; render(); });
  await click(p, '[data-act="pair-open"]'); await wait(300);
  const over = await p.evaluate(() => document.querySelector(".modal").scrollWidth > document.querySelector(".modal").clientWidth + 1);
  ok(`I ${w} ${dark ? "donker" : "licht"} past`, !over);
  await p.screenshot({ path: `${out}/ouder-qr-${w}-${dark ? "donker" : "licht"}.png` });
  const k = await page("role=none", "", { w, dark }); await click(k, '[data-act="go-join"]'); await k.screenshot({ path: `${out}/kind-koppelen-${w}-${dark ? "donker" : "licht"}.png` });
  await p.close(); await k.close();
}
await b.close();
const bad = R.filter(x => !x.ok);
fs.writeFileSync(`${out}/koppel.json`, JSON.stringify({ R, errors }, null, 1));
console.log(`${R.length - bad.length}/${R.length} goed`, JSON.stringify({ fout: bad, errors }, null, 1));
