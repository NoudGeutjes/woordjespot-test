// v72: dagen-reeks – kindscherm, home, eindscherm, instellingen, uitleg; regels gelijk aan reeks_step in schema.sql
import puppeteer from "puppeteer-core"; import fs from "node:fs";
const [port, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const fake = fs.readFileSync(new URL("./fake-supabase.js", import.meta.url), "utf8");
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const errors = []; let ok = 0, bad = 0; const fails = [];
const eq = (naam, a, e) => { JSON.stringify(a) === JSON.stringify(e) ? ok++ : (bad++, fails.push(`${naam}: kreeg ${JSON.stringify(a)}, verwacht ${JSON.stringify(e)}`)); };
const wait = ms => new Promise(r => setTimeout(r, ms));
async function start(q) {
  const p = await (await b.createBrowserContext()).newPage(); await p.setViewport({ width: 390, height: 844 });
  await p.setBypassServiceWorker(true); await p.setRequestInterception(true);
  p.on("request", r => r.url().includes("vendor/supabase.js") ? r.respond({ contentType: "text/javascript", body: fake }) : r.url().startsWith(`http://localhost:${port}`) ? r.continue() : r.abort());
  p.on("pageerror", e => errors.push(e.message));
  await p.evaluateOnNewDocument(() => { localStorage.setItem("wp-tour2-kid", "1"); localStorage.setItem("wp-tour2-parent", "1"); });
  await p.goto(`http://localhost:${port}/index.html?${q}`, { waitUntil: "networkidle0" });
  await p.waitForFunction(() => typeof S !== "undefined" && S.view !== "loading", { timeout: 5000 });
  return p;
}
const click = (p, s) => p.evaluate(s => document.querySelector(s).click(), s);
const txt = (p, s) => p.evaluate(s => document.querySelector(s)?.textContent.replace(/\s+/g, " ").trim() ?? null, s);

let p = await start("locked=1&lists=2");
const nu = (reeks, secs = 0, streak = {}) => p.evaluate(([r, s, st]) => {
  const D = n => dagErbij(today(), n), f = x => typeof x === "number" ? D(x) : x ?? null;
  S.family.settings = { ...(S.family.settings || {}), streak: { on: st.on ?? true, pauses: (st.pauses || []).map(x => ({ from: f(x.from), to: f(x.to) })) } };
  const R = reeksNu({ reeks: r && { ...r, last: f(r.last), joker: f(r.joker) }, timeDays: { [today()]: s } });
  return [R.n, R.done, R.gered, R.jokerVrij, R.pause, R.volgende];
}, [reeks, secs, streak]);
eq("nieuw", await nu(null), [0, false, false, true, false, 3]);
eq("gisteren", await nu({ n: 2, last: -1 }), [2, false, false, true, false, 3]);
eq("vandaag", await nu({ n: 3, last: 0 }, 200), [3, true, false, true, false, 7]);
eq("joker gisteren", await nu({ n: 4, last: -2 }), [4, false, true, false, false, 7]);
eq("twee gemist", await nu({ n: 4, last: -3 }), [0, false, false, true, false, 3]);
eq("joker al op", await nu({ n: 4, last: -2, joker: -5 }), [0, false, false, true, false, 3]);
eq("joker weer vrij", await nu({ n: 8, last: -2, joker: -8 }), [8, false, true, false, false, 14]);
eq("pauze", await nu({ n: 5, last: -10 }, 0, { pauses: [{ from: -9 }] }), [5, false, false, true, true, 7]);
eq("pauze voorbij", await nu({ n: 5, last: -10 }, 0, { pauses: [{ from: -9, to: 0 }] }), [5, false, false, true, false, 7]);

// kindscherm + ronde waarin de dag gaat meetellen
await p.evaluate(() => { S.family.settings.streak = { on: true, pauses: [] }; prog("kid1").reeks = { n: 2, last: dagErbij(today(), -1), best: 2 }; prog("kid1").timeDays = { [today()]: 70 }; render(); });
eq("vuurtje op home", await txt(p, '[data-id="kid1"] .reeks-tag'), "🔥 2");
await p.screenshot({ path: `${out}/home.png` });
await click(p, '[data-act="pick-kid"][data-id="kid1"]'); await wait(80);
eq("kaart", await txt(p, ".reeks-card"), "🔥 2 dagen op rijNog 2 minuten oefenen en je reeks groeit. Nog 1 dag tot +25 · 🃏 joker klaar");
await p.screenshot({ path: `${out}/kind.png`, fullPage: true });
await p.evaluate(() => { window.FAKE_REEKS = { n: 3, last: today(), best: 3 }; window.FAKE_DAYS = { [today()]: 200 }; });
const ronde = async () => { await p.evaluate(() => { S.sel.mode = "flash"; startPractice(); }); while (await p.evaluate(() => S.view === "practice")) { await p.evaluate(() => { if (S.practice.state === "ask") { S.practice.flipped = true; render(); document.querySelector('[data-act="flash-yes"]').click(); } else document.querySelector('[data-act="next"]').click(); }); await wait(15); } await wait(150); };
await ronde();
eq("eindscherm bonus", await txt(p, ".reeks-card"), "🔥3 dagen op rij!+25 bonuspunten voor je dagen-reeks.");
await p.screenshot({ path: `${out}/klaar.png`, fullPage: true });
await ronde(); eq("tweede ronde: niet nog eens", await txt(p, ".reeks-card"), null);
await click(p, '[data-act="kid"]'); await wait(50);
eq("kaart gehaald", await txt(p, ".reeks-card"), "🔥 3 dagen op rij✓ Vandaag telt mee. Je kreeg +25 bonuspunten! Nog 4 dagen tot +75 · 🃏 joker klaar");
for (const w of [320, 390]) { await p.setViewport({ width: w, height: 844 }); eq("geen zijwaarts scrollen " + w, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true); await p.screenshot({ path: `${out}/kind-${w}.png`, fullPage: true }); }
await p.evaluate(() => { S.family.settings.streak = { on: false, pauses: [] }; render(); }); eq("uit = geen kaart", await txt(p, ".reeks-card"), null);
eq("uitleg kind", await p.evaluate(() => tourSteps("kid").map(s => s.t).filter(t => /^\d/.test(t)).map(t => parseInt(t))), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
await p.evaluate(() => { S.family.settings.streak = { on: true, pauses: [] }; openTour("kid"); S.tour.i = 7; render(); }); await p.screenshot({ path: `${out}/uitleg.png` });

// ouder: vakantiestand aan, uit en reeks uit
p = await start("role=parent");
const inst = async () => { await p.evaluate(() => { S.view = "parent"; S.parentTab = "settings"; render(); }); await wait(30); };
const zet = async (id, v) => { await inst(); await p.evaluate(([id, v]) => { document.getElementById(id).checked = v; document.querySelector('[data-act="save-settings"]').click(); }, [id, v]); await wait(250); return p.evaluate(() => { const s = settings().streak; return [s.on, s.pauses.length, inPauze(today(), s)]; }); };
eq("pauze aan", await zet("r-pause", true), [true, 1, true]);
eq("nog eens opslaan", await zet("r-pause", true), [true, 1, true]);
await inst(); await (await p.$("#r-on")).scrollIntoView(); await p.screenshot({ path: `${out}/instellingen.png` });
eq("pauze zelfde dag uit", await zet("r-pause", false), [true, 0, false]);
await p.evaluate(() => { S.family.settings.streak = { on: true, pauses: [{ from: "2026-01-01", to: null }] }; });
eq("oude pauze uit", await zet("r-pause", false), [true, 1, false]);
eq("reeks uit", await zet("r-on", false), [false, 1, false]);
eq("fouten", errors, []);
console.log(`${ok} goed, ${bad} fout`); fails.forEach(f => console.log(" -", f));
await b.close(); process.exit(bad ? 1 : 0);
