// v69/v71: Toets – 15 willekeurige woorden typen, geen tussentijds nakijken, aan het eind cijfer (70% = 6) en goed/fout
import puppeteer from "puppeteer-core"; import fs from "node:fs";
const [port, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const fake = fs.readFileSync(new URL("./fake-supabase.js", import.meta.url), "utf8");
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const errors = []; let ok = 0, bad = 0; const fails = [];
const eq = (naam, a, e) => { const g = JSON.stringify(a) === JSON.stringify(e); g ? ok++ : (bad++, fails.push(`${naam}: kreeg ${JSON.stringify(a)}, verwacht ${JSON.stringify(e)}`)); };
const p = await (await b.createBrowserContext()).newPage(); await p.setViewport({ width: 390, height: 844 });
await p.setBypassServiceWorker(true); await p.setRequestInterception(true);
p.on("request", r => r.url().includes("vendor/supabase.js") ? r.respond({ contentType: "text/javascript", body: fake }) : r.url().startsWith(`http://localhost:${port}`) ? r.continue() : r.abort());
p.on("pageerror", e => errors.push(e.message));
await p.evaluateOnNewDocument(() => { localStorage.setItem("wp-tour2-kid", "1"); localStorage.setItem("wp-tour2-parent", "1"); window.SAID = [];
  Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { getVoices: () => [{ name: "T", lang: "fr-FR", localService: true }], cancel() {}, speak(u) { window.SAID.push(u.text); } } }); });
await p.goto(`http://localhost:${port}/index.html?locked=1&lists=2`, { waitUntil: "networkidle0" });
await p.waitForFunction(() => typeof S !== "undefined" && S.view !== "loading", { timeout: 5000 });
const click = sel => p.evaluate(s => document.querySelector(s).click(), sel);
const has = sel => p.evaluate(s => !!document.querySelector(s), sel);
const txt = sel => p.evaluate(s => document.querySelector(s)?.textContent.replace(/\s+/g, " ").trim(), sel);
const wait = ms => new Promise(r => setTimeout(r, ms));

// cijfer
eq("cijfers", await p.evaluate(() => [[0, 10], [7, 10], [10, 10], [5, 10], [8, 10], [17, 20], [1, 3], [0, 0]].map(([g, n]) => cijferTekst(toetsCijfer(g, n)))),
  ["1,0", "6,0", "10,0", "4,6", "7,3", "8,0", "3,4", "1,0"]);

await click('[data-act="pick-kid"][data-id="kid1"]'); await wait(100);
eq("knop toets", await has('[data-act="set-mode"][data-v="toets"]'), true);
await click('[data-act="set-mode"][data-v="toets"]'); await click('[data-act="set-dir"][data-v="nl2vt"]');
// twee lijsten kiezen
await p.evaluate(() => { document.querySelectorAll('[data-act="toggle-list"]').forEach(c => { if (!c.checked) c.click(); }); });
const n = await p.evaluate(() => selectedWordCount(S.sel.lists));
eq("startknop", await txt('[data-act="start"]'), `Start toets (${n} woorden)`);
await p.screenshot({ path: `${out}/toets-kind.png`, fullPage: true });
const pts0 = await p.evaluate(() => prog("kid1").points);
await click('[data-act="start"]'); await wait(50);
eq("alle woorden", await p.evaluate(() => S.practice.queue.length), n);
eq("geen hint/punten/uitspraak", await p.evaluate(() => [!!document.querySelector('[data-act="hint"]'), !!document.querySelector(".pts-chip"), !!document.querySelector('[data-act="say-toggle"]'), !!document.querySelector('[data-act="speak"]')]), [false, false, false, false]);
await p.screenshot({ path: `${out}/toets-vraag.png` });
// antwoorden: eerste 2 fout (1 leeg via Weet ik niet), 1 bijna (lidwoord vergeten), rest goed
const plan = [];
for (let i = 0; i < n; i++) {
  const a = await p.evaluate(() => cur().answer);
  if (i === 0) { await click('[data-act="toets-skip"]'); plan.push("bad"); }
  else {
    const v = i === 1 ? "xyz" : i === 2 ? (/^(le|la|les|l')\s*/i.test(a) ? a.replace(/^(le|la|les|l')\s*/i, "") : a.replace(/[éèê]/, "e")) : a;
    await p.evaluate(v => { document.getElementById("ans").value = v; document.querySelector('form[data-form="type"] [type=submit]').click(); }, v);
    plan.push(i === 1 ? "bad" : i === 2 ? (v === a ? "good" : "near") : "good");
    if (i === 1) eq("geen feedback tussendoor", await p.evaluate(() => [S.view, !!document.querySelector(".fb"), S.practice.i]), ["practice", false, 2]);
  }
  await wait(10);
}
eq("eindscherm", await p.evaluate(() => S.view), "done");
const good = plan.filter(x => x === "good").length;
const expCijfer = await p.evaluate(([g, n]) => cijferTekst(toetsCijfer(g, n)), [good, n]);
eq("cijfer op scherm", await txt(".toets-cijfer"), expCijfer);
eq("aantal fout", await p.evaluate(() => document.querySelectorAll(".toets-bad,.toets-near").length), plan.filter(x => x !== "good").length);
eq("aantal goed", await p.evaluate(() => document.querySelectorAll(".toets-good").length), good);
eq("niet ingevuld", await p.evaluate(() => document.querySelector(".toets-bad .tricky-st").textContent), "Niet ingevuld");
eq("bijna telt fout", await p.evaluate(() => document.querySelector(".toets-near .tricky-st")?.textContent.includes("telt in de toets als fout") || false), plan.includes("near"));
eq("geen uitspraak", await p.evaluate(() => window.SAID.length), 0);
const res = await p.evaluate(p0 => ({ pts: S.practice.pts, diff: prog("kid1").points - p0, pushed: S.practice.firstGood }), pts0);
eq("punten in pot", res.diff, res.pts); eq("firstGood", res.pushed, good);
await p.screenshot({ path: `${out}/toets-eind.png`, fullPage: true });
// foute woorden oefenen = Typen met alleen de foute woorden
await click('[data-act="practice-tricky"]'); await wait(50);
eq("foute woorden", await p.evaluate(() => [S.view, S.practice.mode, S.practice.queue.length]), ["practice", "type", plan.filter(x => x !== "good").length]);
await click('[data-act="quit"]'); await wait(50);
// stoppen tijdens toets vraagt bevestiging
await click('[data-act="start"]'); await wait(30);
await click('[data-act="toets-skip"]'); await click('[data-act="toets-quit"]'); await wait(30);
eq("stoppen vraagt", await p.evaluate(() => S.modal?.title), "Toets stoppen?");
await click('[data-act="modal-ok"]'); await wait(30);
eq("gestopt", await p.evaluate(() => [S.view, S.practice]), ["kid", null]);
// Oefen opnieuw onthoudt Toets
eq("oefen opnieuw", (await txt('[data-act="repeat-practice"]'))?.includes("Toets"), true);
// door elkaar
await click('[data-act="set-dir"][data-v="mix"]'); await click('[data-act="start"]'); await wait(30);
eq("mix", await p.evaluate(() => new Set(S.practice.queue.map(q => q.dir)).size > 1), true);
await click('[data-act="toets-quit"]'); await wait(20); await click('[data-act="modal-ok"]').catch(() => {});
// uitleg
eq("uitleg kind", await p.evaluate(() => tourSteps("kid")[2].d.includes("Toets") && tourSteps("kid")[2].v.includes("Toets")), true);
eq("uitleg ouder", await p.evaluate(() => tourSteps("parent").some(s => s.d.includes("Toets"))), true);
// gewone ronde ongewijzigd: 10 woorden
await click('[data-act="set-mode"][data-v="type"]'); await click('[data-act="start"]'); await wait(30);
eq("typen hooguit 10", await p.evaluate(() => [S.practice.mode, S.practice.queue.length]), ["type", Math.min(10, n)]);
// v71: grote lijst → hooguit 15 willekeurige woorden, elke toets anders
await click('[data-act="quit"]').catch(() => {}); await wait(30);
await p.evaluate(() => { S.view = "kid"; const l = S.lists.l0; l.words = Array.from({ length: 40 }, (_, i) => ({ nl: "woord " + i, vt: "mot " + i })); S.sel.lists = [l.id]; S.sel.mode = "toets"; S.sel.dir = "nl2vt"; render(); });
eq("v71 startknop 15", await txt('[data-act="start"]'), "Start toets (15 woorden)");
eq("v71 knoptekst", await p.evaluate(() => document.querySelector('[data-act="set-mode"][data-v="toets"]').textContent.includes("15 woorden, cijfer aan het eind")), true);
const sets = [];
for (let k = 0; k < 3; k++) {
  await click('[data-act="start"]'); await wait(30);
  sets.push(await p.evaluate(() => S.practice.queue.map(q => q.w.nl)));
  await p.evaluate(() => { S.view = "kid"; S.practice = null; render(); });
}
eq("v71 15 woorden, geen dubbele, uit de lijst", sets.every(x => x.length === 15 && new Set(x).size === 15 && x.every(w => /^woord \d+$/.test(w))), true);
eq("v71 willekeurig: niet steeds dezelfde", new Set(sets.map(x => [...x].sort().join("|"))).size > 1, true);
await p.evaluate(() => { S.lists.l0.words = S.lists.l0.words.slice(0, 9); render(); });
eq("v71 kleine lijst: allemaal", await txt('[data-act="start"]'), "Start toets (9 woorden)");
eq("v71 uitleg 15", await p.evaluate(() => tourSteps("kid")[2].d.includes("15 willekeurige") && tourSteps("parent").some(s => s.d.includes("15 willekeurige"))), true);
console.log(JSON.stringify({ ok, bad, fails, errors }, null, 1));
await b.close(); process.exit(bad || errors.length ? 1 : 0);
