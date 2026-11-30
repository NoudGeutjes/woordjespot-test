
// App installeren en meldingen (v56). node meldingen.mjs <poort> <uitmap>  → "N/N ok"
let window_dbg;
// Pushdienst, toestemming en service worker zijn nagebootst (headless Chrome heeft geen pushdienst).
import puppeteer from "puppeteer-core"; import fs from "node:fs";
const [port, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const fake = fs.readFileSync(new URL("./fake-supabase.js", import.meta.url), "utf8");
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const UA = {
  android: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  desktop: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
};
const checks = [], errors = [];
const ok = (c, m, extra) => checks.push({ ok: !!c, m, ...(c ? {} : { extra }) });
const wait = ms => new Promise(r => setTimeout(r, ms));
// opts: ua, push (pushdienst aanwezig), perm, standalone, sub (bestaand abonnement), ls (localStorage), width
async function page(qs, opts = {}) {
  const ctx = await b.createBrowserContext(); const p = await ctx.newPage();
  await p.setViewport({ width: opts.width || 390, height: 844, deviceScaleFactor: 1 });
  await p.setUserAgent(UA[opts.ua || "android"]);
  await p.setBypassServiceWorker(true); await p.setRequestInterception(true);
  p.on("request", r => r.url().includes("vendor/supabase.js") ? r.respond({ contentType: "text/javascript", body: fake }) : r.url().startsWith(`http://localhost:${port}`) ? r.continue() : r.abort());
  p.on("pageerror", e => errors.push(qs + " :: " + e.message));
  await p.evaluateOnNewDocument(o => {
    localStorage.setItem("wp-tour2-kid", "1"); localStorage.setItem("wp-tour2-parent", "1");
    for (const [k, v] of Object.entries(o.ls || {})) localStorage.setItem(k, JSON.stringify(v));
    window.__perm = o.perm || "default"; window.__sub = o.sub ? mkSub(o.sub) : null; window.__subscribed = 0; window.__unsub = 0; window.__prompted = 0;
    function mkSub(ep) { return { endpoint: ep, toJSON() { return { endpoint: ep, keys: { p256dh: "PK", auth: "AU" } }; }, getKey() { return new ArrayBuffer(1); }, unsubscribe: async () => { window.__unsub++; window.__sub = null; return true; } }; }
    if (o.standalone) { const mm = window.matchMedia.bind(window); window.matchMedia = q => q.includes("standalone") ? { matches: true, addEventListener() {}, removeEventListener() {} } : mm(q); }
    if (o.push === false) { delete window.PushManager; try { delete window.Notification; } catch {} window.Notification = undefined; delete window.Notification; }
    else {
      const N = function () {}; Object.defineProperty(N, "permission", { get: () => window.__perm });
      N.requestPermission = async () => { window.__prompted++; window.__perm = window.__answer || "granted"; return window.__perm; };
      window.Notification = N; window.PushManager = window.PushManager || function () {};
    }
    const pm = { getSubscription: async () => window.__sub, subscribe: async opt => { window.__subscribed++; window.__subKeyLen = opt.applicationServerKey.length; window.__sub = mkSub("https://push.example/nieuw"); return window.__sub; } };
    const reg = { pushManager: pm };
    Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: { ready: Promise.resolve(reg), getRegistration: async () => reg, register: async () => reg } });
    window.FAKE_RPC = {
      push_public_key: () => window.__pubkey || null,
      push_save: a => { const p = { ...a.p_prefs }; for (const k of ["goal", "done", "list", "remind"]) p[k] = !!p[k]; p.hour ||= 18; p.kids ||= []; window.__saved = p; return p; },
      push_mine: () => window.__mine ?? null,
      push_remove: () => null, push_test: () => null, practice_done: () => null,
    };
    window.FAKE_FN = (n, body) => n === "meldingen" && body?.action === "init" ? { data: { publicKey: "BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U" }, error: null } : { data: null, error: { message: "?" } };
  }, opts);
  await p.goto(`http://localhost:${port}/index.html?${qs}`, { waitUntil: "networkidle0" });
  await p.waitForFunction(() => typeof S !== "undefined" && S.view !== "loading", { timeout: 5000 });
  return p;
}
const txt = p => p.evaluate(() => document.body.innerText);
const click = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error("niet gevonden: " + s); e.click(); }, sel);
const rpcs = (p, n) => p.evaluate(n => (window.FAKE_LOG || []).filter(x => x.rpc === n).map(x => x.args), n);
const settingsTab = p => p.evaluate(() => { S.view = "parent"; S.parentTab = "settings"; render(); });
const loaded = p => p.waitForFunction(() => !/Even kijken wat er aan staat/.test(document.getElementById("push-card")?.innerText || ""), { timeout: 3000 });
const busyDone = p => p.waitForFunction(() => !document.querySelector("#push-card input:disabled"), { timeout: 3000 }).then(() => wait(50));

// 1. Ouder, Android, Instellingen: uitleg zonder prompt; prompt komt binnen zonder dat ingevulde velden verdwijnen
{ const p = await page("role=parent&kids=2");
  await settingsTab(p); await loaded(p);
  let t = await txt(p);
  ok(t.includes("App en meldingen") && /App installeren/.test(t), "ouder: kaart met Android-uitleg");
  await p.evaluate(() => { document.getElementById("fam-name").value = "Nog niet opgeslagen"; });
  await p.evaluate(() => { const e = new Event("beforeinstallprompt", { cancelable: true }); e.prompt = () => { window.__installPrompt = 1; }; e.userChoice = Promise.resolve({ outcome: "accepted" }); dispatchEvent(e); });
  await wait(50);
  ok(await p.$('[data-pact="install"]'), "prompt: knop Installeer de app");
  ok(await p.evaluate(() => document.getElementById("fam-name").value) === "Nog niet opgeslagen", "prompt: ingevuld veld blijft staan");
  await p.screenshot({ path: `${out}/instellingen-installeren-390.png`, fullPage: true });
  await click(p, '[data-pact="install"]'); await wait(50);
  ok(await p.evaluate(() => window.__installPrompt === 1) && !(await p.$('[data-pact="install"]')), "installeren: prompt getoond, knop weg");
  await p.evaluate(() => dispatchEvent(new Event("appinstalled"))); await wait(50);
  ok((await txt(p)).includes("staat nu als app"), "na installeren een melding");
  // 2. meldingen aanzetten: toestemming, sleutel via init, abonnement, opslaan
  t = await txt(p);
  ok(t.includes("Een kind haalt het puntendoel") && t.includes("klaar met oefenen") && !t.includes("nieuwe woordenlijst"), "ouder: juiste soorten");
  await p.evaluate(() => { document.getElementById("fam-name").value = "Weer iets"; });
  await click(p, '[data-push="goal"]'); await busyDone(p);
  ok(await p.evaluate(() => window.__prompted === 1 && window.__subscribed === 1 && window.__subKeyLen === 65), "toestemming gevraagd en geabonneerd met sleutel");
  ok(await p.evaluate(() => (window.FAKE_LOG || []).some(x => x.fn === "meldingen" && x.body?.action === "init")), "sleutel via init opgehaald");
  let s = await rpcs(p, "push_save");
  ok(s.length === 1 && s[0].p_endpoint === "https://push.example/nieuw" && s[0].p_p256dh === "PK" && s[0].p_prefs.goal === true && s[0].p_prefs.done === false, "push_save goal", s);
  ok((await txt(p)).includes("Opgeslagen.") && await p.evaluate(() => document.getElementById("fam-name").value) === "Weer iets", "opgeslagen, veld blijft staan");
  ok(JSON.parse(await p.evaluate(() => localStorage.getItem("wp-push"))).goal === true, "keuze lokaal onthouden");
  await click(p, '[data-push="remind"]'); await busyDone(p);
  ok(await p.$("#push-hour"), "herinnering: uur te kiezen");
  await p.select("#push-hour", "20"); await busyDone(p);
  s = await rpcs(p, "push_save"); ok(s.at(-1).p_prefs.hour === 20 && s.at(-1).p_prefs.remind === true, "uur opgeslagen", s.at(-1));
  ok(await p.evaluate(() => window.__subscribed === 1), "geen tweede abonnement");
  // kinderen kiezen
  const kb = await p.$$("[data-push-kid]"); ok(kb.length === 2, "twee kinderen te kiezen");
  await p.evaluate(() => document.querySelectorAll("[data-push-kid]")[1].click()); await busyDone(p);
  s = await rpcs(p, "push_save"); ok(JSON.stringify(s.at(-1).p_prefs.kids) === JSON.stringify(["kid1"]), "alleen eerste kind", s.at(-1).p_prefs.kids);
  await p.evaluate(() => document.querySelectorAll("[data-push-kid]")[0].click()); await wait(100);
  ok((await txt(p)).includes("Kies minstens één kind") && (await rpcs(p, "push_save")).length === s.length, "geen kind: melding, niet opgeslagen");
  await p.evaluate(() => { S.parentTab = "settings"; render(); }); await wait(50);
  await p.screenshot({ path: `${out}/instellingen-meldingen-390.png`, fullPage: true });
  await click(p, '[data-pact="push-test"]'); await busyDone(p);
  ok((await rpcs(p, "push_test")).length === 1 && (await txt(p)).includes("Testmelding verstuurd"), "testmelding");
  // alles uit = afmelden
  await click(p, '[data-push="goal"]'); await busyDone(p); await click(p, '[data-push="remind"]'); await busyDone(p);
  ok((await rpcs(p, "push_remove")).length === 1 && await p.evaluate(() => window.__unsub === 1 && !window.__sub), "alles uit: afgemeld");
  ok((await txt(p)).includes("staan uit op dit toestel"), "melding uit");
  await p.close(); }

// 3. Toestemming geweigerd en geblokkeerd
{ const p = await page("role=parent", { });
  await p.evaluate(() => { window.__answer = "denied"; }); await settingsTab(p); await loaded(p);
  await click(p, '[data-push="done"]'); await busyDone(p);
  ok((await txt(p)).includes("Zonder toestemming") && (await rpcs(p, "push_save")).length === 0, "geweigerd: niets opgeslagen");
  await p.close(); }
{ const p = await page("role=parent", { perm: "denied" }); await settingsTab(p); await wait(100);
  ok((await txt(p)).includes("geblokkeerd") && !(await p.$("[data-push]")), "geblokkeerd: uitleg, geen schakelaars"); await p.close(); }

// 4. Bestaand abonnement: voorkeuren van de server; kwijt op de server → herstellen met laatste keuze
{ const p = await page("role=parent", { perm: "granted", sub: "https://push.example/oud" });
  await p.evaluate(() => { window.__mine = { goal: false, done: true, remind: false, hour: 18, kids: [] }; });
  await settingsTab(p); await loaded(p);
  ok(await p.evaluate(() => document.querySelector('[data-push="done"]').checked && !document.querySelector('[data-push="goal"]').checked), "voorkeuren van de server");
  ok((await rpcs(p, "push_save")).length === 0, "niets opnieuw opgeslagen"); await p.close(); }
{ const p = await page("role=parent", { perm: "granted", sub: "https://push.example/oud", ls: { "wp-push": { goal: true, hour: 18, kids: [] } } });
  await settingsTab(p); await loaded(p); await wait(100);
  const s = await rpcs(p, "push_save");
  ok(s.length === 1 && s[0].p_endpoint === "https://push.example/oud" && s[0].p_prefs.goal, "abonnement hersteld", s);
  ok(await p.evaluate(() => document.querySelector('[data-push="goal"]').checked), "hersteld: aan"); await p.close(); }

// 5. Kindertelefoon: uitnodiging bovenaan, "Niet nu", kaart onderaan met list + remind
{ const p = await page("role=device&locked=1&kids=2");
  let t = await txt(p);
  ok(t.includes("Woordjespot als app") && t.indexOf("Woordjespot als app") < t.indexOf("Wie gaat er oefenen"), "kind: uitnodiging bovenaan");
  await p.screenshot({ path: `${out}/home-kind-uitnodiging-390.png`, fullPage: true });
  ok(await p.$("details.app-details"), "kind: App en meldingen onderaan");
  await p.evaluate(() => { const d = document.querySelector("details.app-details"); d.open = true; }); await wait(50); await loaded(p);
  t = await txt(p);
  ok(t.includes("nieuwe woordenlijst") && t.includes("Herinnering om te oefenen") && !t.includes("puntendoel haalt"), "kind: juiste soorten");
  await click(p, '[data-push="list"]'); await busyDone(p);
  ok((await rpcs(p, "push_save")).at(-1)?.p_prefs.list === true, "kind: lijstmelding aan");
  await p.evaluate(() => render()); await wait(50);
  ok(await p.evaluate(() => document.querySelector("details.app-details").open), "kaart blijft open na verversen");
  await p.screenshot({ path: `${out}/home-kind-meldingen-390.png`, fullPage: true });
  await click(p, '[data-pact="install-hide"]'); await wait(50);
  ok(!(await txt(p)).includes("Woordjespot als app"), "Niet nu: weg");
  await p.reload({ waitUntil: "networkidle0" }); await p.waitForFunction(() => typeof S !== "undefined" && S.view === "home");
  ok(!(await txt(p)).includes("Woordjespot als app"), "Niet nu: blijft weg na herladen");
  await p.evaluate(() => { window.__perm = "granted"; window.__sub = { endpoint: "https://push.example/kind", toJSON() { return { keys: { p256dh: "PK", auth: "AU" } }; }, unsubscribe: async () => { window.__unsub++; window.__sub = null; return true; } }; });
  // 6. rondje klaar → practice_done
  await p.evaluate(() => { S.sel.mode = "mc"; }); await click(p, '[data-act="pick-kid"][data-id="kid1"]'); await wait(100);
  await click(p, '[data-act="start"]'); await wait(150);
  for (let i = 0; i < 120 && await p.evaluate(() => S.view === "practice"); i++) {
    await p.evaluate(() => { if (S.practice.state === "ask") document.querySelector(".choice:not([disabled])")?.click(); else document.querySelector('[data-act="next"]')?.click(); }); await wait(120);
  }
  const d = await rpcs(p, "practice_done");
  ok(await p.evaluate(() => S.view) === "done" && d.length === 1 && d[0].p_kid === "kid1" && d[0].p_mode === "mc" && d[0].p_n > 0 && typeof d[0].p_pts === "number", "klaar: practice_done", { d, view: await p.evaluate(() => S.view) });
  // 7. uitloggen = afmelden voor meldingen
  await p.evaluate(() => logout()); await wait(300);
  window_dbg = await p.evaluate(() => JSON.stringify({ log: (window.FAKE_LOG || []).filter(x => x.rpc?.startsWith("push")), sub: !!window.__sub, ls: localStorage.getItem("wp-push") }));
  ok((await rpcs(p, "push_remove")).length === 1 && !(await p.evaluate(() => localStorage.getItem("wp-push") && JSON.parse(localStorage.getItem("wp-push")))), "uitloggen: afgemeld", window_dbg);
  await p.close(); }

// 8. iPhone in Safari (geen pushdienst buiten het beginscherm)
{ const p = await page("role=device&locked=1", { ua: "iphone", push: false, width: 320 });
  let t = await txt(p);
  ok(t.includes("Zet op beginscherm") && t.includes("deelknop"), "iPhone: stappen in de uitnodiging");
  await p.evaluate(() => { document.querySelector("details.app-details").open = true; }); await wait(50);
  ok((await txt(p)).includes("pas als Woordjespot op je beginscherm"), "iPhone: meldingen pas na beginscherm");
  await p.screenshot({ path: `${out}/home-iphone-320.png`, fullPage: true }); await p.close(); }
{ const p = await page("role=parent", { ua: "iphone", standalone: true });
  ok(!(await txt(p)).includes("Woordjespot als app"), "iPhone-app: geen uitnodiging");
  await settingsTab(p); await loaded(p);
  ok((await txt(p)).includes("✓ Woordjespot staat als app") && await p.$('[data-push="goal"]'), "iPhone-app: geïnstalleerd en schakelaars"); await p.close(); }
// 9. computer zonder prompt: geen uitnodiging op het startscherm
{ const p = await page("role=device&locked=1", { ua: "desktop" });
  ok(!(await txt(p)).includes("Woordjespot als app"), "computer: geen uitnodiging"); await p.close(); }
// 10. smal scherm zonder horizontale scroll
for (const w of [320, 390]) {
  const p = await page("role=parent&kids=2", { width: w, perm: "granted", sub: "https://push.example/oud" });
  await p.evaluate(() => { window.__mine = { goal: true, done: true, remind: true, hour: 19, kids: [] }; });
  await settingsTab(p); await loaded(p); await wait(50);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${w}px: geen horizontale scroll`);
  await p.evaluate(() => document.getElementById("app-card").scrollIntoView());
  await p.screenshot({ path: `${out}/instellingen-alles-aan-${w}.png` }); await p.close();
}
// 11. uitleg-wizard ouder stap 7
{ const p = await page("role=parent"); await p.evaluate(() => { S.tour = { track: "parent", i: 7 }; render(); }); await wait(50);
  const t = await txt(p); ok(t.includes("7. App en meldingen") && t.includes("Installeer de app"), "uitleg ouder stap 7");
  await p.screenshot({ path: `${out}/uitleg-ouder-7.png` }); await p.close(); }

await b.close();
const n = checks.filter(c => c.ok).length;
fs.writeFileSync(`${out}/meldingen.json`, JSON.stringify({ checks, errors }, null, 1));
console.log(JSON.stringify({ fout: checks.filter(c => !c.ok), errors }, null, 1));
console.log(`${n}/${checks.length} ok`);
