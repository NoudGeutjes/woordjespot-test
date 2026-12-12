// v67/v68: gekende woorden komen na een paar dagen terug (herhalen) en 🔊 Luister (spraak van de telefoon)
import puppeteer from "puppeteer-core"; import fs from "node:fs";
const [port, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const fake = fs.readFileSync(new URL("./fake-supabase.js", import.meta.url), "utf8");
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const errors = []; let ok = 0, bad = 0; const fails = [];
const eq = (naam, a, e) => { const g = JSON.stringify(a) === JSON.stringify(e); g ? ok++ : (bad++, fails.push(`${naam}: kreeg ${JSON.stringify(a)}, verwacht ${JSON.stringify(e)}`)); };
async function page(ctx, qs, voices) {
  const p = await ctx.newPage(); await p.setViewport({ width: 390, height: 844 });
  await p.setBypassServiceWorker(true); await p.setRequestInterception(true);
  p.on("request", r => r.url().includes("vendor/supabase.js") ? r.respond({ contentType: "text/javascript", body: fake }) : r.url().startsWith(`http://localhost:${port}`) ? r.continue() : r.abort());
  p.on("pageerror", e => errors.push(e.message));
  await p.evaluateOnNewDocument(v => {
    localStorage.setItem("wp-tour2-kid", "1"); localStorage.setItem("wp-tour2-parent", "1");
    // nep-spraak: onthoudt wat er uitgesproken wordt
    window.SAID = [];
    class U { constructor(t) { this.text = t; } }
    Object.defineProperty(window, "SpeechSynthesisUtterance", { value: U, configurable: true });
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: {
      getVoices: () => v, cancel() {}, speak(u) { window.SAID.push({ text: u.text, lang: u.lang, voice: u.voice?.name || null }); setTimeout(() => u.onend && u.onend(), window.SAY_MS || 0); } } });
  }, voices);
  await p.goto(`http://localhost:${port}/index.html?${qs}`, { waitUntil: "networkidle0" });
  await p.waitForFunction(() => typeof S !== "undefined" && S.view !== "loading", { timeout: 5000 });
  return p;
}
const click = (p, sel) => p.evaluate(s => document.querySelector(s).click(), sel);
const has = (p, sel) => p.evaluate(s => !!document.querySelector(s), sel);
const wait = ms => new Promise(r => setTimeout(r, ms));
const VOICES = [{ name: "Thomas", lang: "fr-FR", localService: true }, { name: "Anna", lang: "de_DE", localService: true }, { name: "Daniel", lang: "en-GB", localService: false }];

const ctx = await b.createBrowserContext();
const p = await page(ctx, "locked=1&lists=1", VOICES);

// --- logica ---
eq("REVIEW_DAYS", await p.evaluate(() => REVIEW_DAYS), [3, 7, 14, 30, 60]);
eq("isDue", await p.evaluate(() => {
  const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const n = "nl2vt";
  return [isDue(undefined, n), isDue({ s: 2 }, n), isDue({ m: true }, n), isDue({ m: true, d: today(), r: 0 }, n), isDue({ m: true, d: ago(2), r: 0 }, n), isDue({ m: true, d: ago(3), r: 0 }, n),
    isDue({ m: true, d: ago(6), r: 1 }, n), isDue({ m: true, d: ago(7), r: 1 }, n), isDue({ m: true, d: ago(59), r: 9 }, n), isDue({ m: true, d: ago(60), r: 4 }, n), isDue({ m: true, d: ago(-3), r: 0 }, n),
    isDue({ m: true, d: ago(5) }, "vt2nl"), isDue({ mr: true, dr: ago(5), rr: 1 }, "vt2nl")];
}), [false, false, false, false, false, true, false, true, false, true, false, false, false]);
eq("speakText", await p.evaluate(() => ["danser (elle danse)", "vert / verte", "to attend; to join", "  la  fille "].map(speakText)),
  ["danser", "vert, verte", "to attend, to join", "la fille"]);
eq("canSpeak", await p.evaluate(() => ["fr", "de", "en", "es", "la", "gr", "xx"].map(canSpeak)), [true, true, true, true, false, false, false]);

// --- kindscherm: oud gekend woord zonder datum blijft gekend, niet herhalen ---
await click(p, '[data-act="pick-kid"][data-id="kid1"]'); await wait(100);
eq("lijst oud gekend", await p.evaluate(() => document.querySelector('[data-act="toggle-list"]').closest("label").querySelector(".meta").textContent), "1 van 8 gekend");

// alle woorden van de lijst gekend: 3 aan de beurt (10 dagen geleden), 5 niet (vandaag)
const keys = await p.evaluate(() => {
  const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const ws = expandWords(S.lists.l0.words), w = prog("kid1").words;
  ws.forEach((x, i) => { const d = i < 3 ? ago(10) : today(); w[wkey(x, "fr")] = { m: true, s: 3, d, r: 0, mr: true, sr: 3, dr: d, rr: 0, c: 6, w: 0 }; });
  render(); return ws.map(x => wkey(x, "fr"));
});
eq("lijst 3 herhalen", await p.evaluate(() => document.querySelector('[data-act="toggle-list"]').closest("label").querySelector(".meta").textContent), "5 van 8 gekend · 🔁 3 herhalen");
await p.screenshot({ path: `${out}/herhalen-lijst.png` });

// --- ronde Typen, vreemde taal → NL ---
await click(p, '[data-act="set-mode"][data-v="type"]'); await click(p, '[data-act="set-dir"][data-v="vt2nl"]'); await wait(50);
await p.evaluate(() => { S.parentOk = { kid1: true }; }); await click(p, '[data-act="start"]'); await wait(100);
eq("in oefenscherm", await p.evaluate(() => S.view), "practice");
// alle vragen naar een "aan de beurt" woord en een gewoon gekend woord zetten
await p.evaluate(k => { const P = S.practice, ws = expandWords(S.lists.l0.words);
  P.queue = [{ w: ws[0], dir: "vt2nl" }, { w: ws[5], dir: "vt2nl" }, { w: ws[1], dir: "vt2nl" }, { w: ws[2], dir: "nl2vt" }]; P.n = 4; P.i = 0; prepQ(); render(); }, keys);
eq("herhaling-melding", await has(p, ".review-note"), true);
eq("luisterknop (vt in beeld)", await has(p, '[data-act="speak"]'), true);
await click(p, '[data-act="speak"]'); await wait(30);
eq("uitgesproken", await p.evaluate(() => SAID.at(-1)), await p.evaluate(() => ({ text: speakText(expandWords(S.lists.l0.words)[0].vt), lang: "fr-FR", voice: "Thomas" })));
eq("focus terug op invoer", await p.evaluate(() => document.activeElement?.id), "ans");
await p.screenshot({ path: `${out}/herhalen-vraag.png` });
// goed antwoord op een woord dat aan de beurt is: volle punten, stap 1, datum vandaag
const typeGood = () => p.evaluate(() => { document.getElementById("ans").value = cur().answer; document.querySelector('[data-form="type"] [type="submit"]').click(); });
await typeGood(); await wait(50);
eq("herhaald: volle punten", await p.evaluate(() => S.practice.fb.delta), 10);
eq("herhaald: notitie", await p.evaluate(() => S.practice.fb.notes), ["🔁 Nog steeds gekend! Over 7 dagen komt dit woord terug."]);
eq("herhaald: stand vt2nl", await p.evaluate(k => { const s = prog("kid1").words[k]; return [s.mr, s.rr, s.dr === today(), s.r, s.d === today()]; }, keys[0]), [true, 1, true, 0, false]);
eq("naar server", await p.evaluate(k => { const q = JSON.parse(localStorage.getItem("wp-pend") || "{}").kid1; return q ? q.words[k]?.rr : "verstuurd"; }, keys[0]).then(x => x === 1 || x === "verstuurd"), true);
eq("geen herhaal-melding na antwoord", await has(p, ".review-note"), false);
eq("luisterknop na antwoord", await has(p, '[data-act="speak"]'), true);
// tik op Luister na een goed antwoord: niet vanzelf door
await click(p, '[data-act="speak"]'); await wait(1900);
eq("blijft staan na Luister", await p.evaluate(() => [S.practice.i, S.practice.state]), [0, "answered"]);
await click(p, '[data-act="next"]'); await wait(50);
// gewoon gekend woord (vandaag): halve punten, geen herhaling
eq("niet aan de beurt: geen melding", await has(p, ".review-note"), false);
await typeGood(); await wait(50);
eq("gekend: halve punten", await p.evaluate(() => S.practice.fb.delta), 5);
eq("gekend: geen 🔁", await p.evaluate(() => S.practice.fb.notes.some(n => n.startsWith("🔁"))), false);
await wait(1800); // gaat vanzelf door
eq("vanzelf door", await p.evaluate(() => S.practice.i), 2);
// fout op een woord dat aan de beurt is: niet meer gekend, stap 0
await p.evaluate(() => { document.getElementById("ans").value = "zzz"; document.querySelector('[data-form="type"] [type="submit"]').click(); }); await wait(50);
eq("fout: niet meer gekend", await p.evaluate(k => { const s = prog("kid1").words[k]; return [s.mr, s.rr, s.sr, s.m]; }, keys[1]), [false, 0, 0, true]);
await click(p, '[data-act="next"]'); await wait(50);
// NL → Frans: geen luisterknop vóór het antwoord, wel erna
eq("nl2vt: geen knop vooraf", await has(p, '[data-act="speak"]'), false);
await typeGood(); await wait(50);
eq("nl2vt: knop na antwoord", await has(p, '[data-act="speak"]'), true);
eq("tweede herhaling", await p.evaluate(() => S.practice.reviewed), 2);
await p.evaluate(() => { clearTimeout(S.practice.t); }); await click(p, '[data-act="next"]'); await wait(50);
// herhaling van "fout" woord komt terug; maak de ronde af
for (let i = 0; i < 5 && (await p.evaluate(() => S.view)) === "practice"; i++) { await typeGood(); await wait(50); await p.evaluate(() => clearTimeout(S.practice?.t)); if (await has(p, '[data-act="next"]')) await click(p, '[data-act="next"]'); await wait(50); }
eq("eindscherm", await p.evaluate(() => S.view), "done");
eq("eindscherm herhaald", await p.evaluate(() => [...document.querySelectorAll(".done-card p.small")].map(x => x.textContent).find(t => t.includes("🔁"))), "🔁 2 woorden herhaald en nog steeds gekend");
await p.screenshot({ path: `${out}/herhalen-eind.png`, fullPage: true });

// --- stap 1 aan de beurt: na goed antwoord stap 2 (14 dagen) ---
await p.evaluate(() => { const w = expandWords(S.lists.l0.words)[3], d = new Date(); d.setDate(d.getDate() - 8);
  prog("kid1").words[wkey(w, "fr")] = { mr: true, sr: 3, rr: 1, dr: d.toISOString().slice(0, 10) };
  S.view = "kid"; render(); });
await click(p, '[data-act="start"]'); await wait(100);
await p.evaluate(() => { const P = S.practice, w = expandWords(S.lists.l0.words)[3]; P.queue = [{ w, dir: "vt2nl" }]; P.n = 1; P.i = 0; prepQ(); render(); });
await typeGood(); await wait(50);
eq("stap 2: notitie 14 dagen", await p.evaluate(() => S.practice.fb.notes), ["🔁 Nog steeds gekend! Over 14 dagen komt dit woord terug."]);
eq("stap 2: stand", await p.evaluate(() => { const s = prog("kid1").words[wkey(expandWords(S.lists.l0.words)[3], "fr")]; return [s.rr, s.dr === today()]; }), [2, true]);

// --- nieuw woord wordt gekend: datum en stap 0 ---
eq("nieuw gekend", await p.evaluate(() => {
  const w = expandWords(S.lists.l0.words)[4], k = wkey(w, "fr"); prog("kid1").words[k] = { sr: 2, c: 2, w: 0 };
  S.practice = { ...S.practice, queue: [{ w, dir: "vt2nl" }], i: 0, state: "ask", streak: 0, mastered: 0, reviewed: 0, log: {} };
  award("good"); clearTimeout(S.practice.t); const s = prog("kid1").words[k]; return [s.mr, s.rr, s.dr === today()];
}), [true, 0, true]);

// --- Flitsen: geen herhaling-melding, wel luisterknop na omdraaien ---
await p.evaluate(() => { S.view = "kid"; S.sel.mode = "flash"; S.sel.dir = "nl2vt"; render(); });
await click(p, '[data-act="start"]'); await wait(100);
await p.evaluate(() => { const P = S.practice, w = expandWords(S.lists.l0.words)[0]; prog("kid1").words[wkey(w, "fr")].d = "2000-01-01"; P.queue = [{ w, dir: "nl2vt" }]; P.n = 1; P.i = 0; prepQ(); render(); });
eq("flits: geen melding", await has(p, ".review-note"), false);
eq("flits: geen knop vooraf", await has(p, '[data-act="speak"]'), false);
await click(p, '[data-act="flip"]'); await wait(50);
eq("flits: knop na omdraaien", await has(p, '[data-act="speak"]'), true);
await click(p, '[data-act="flash-yes"]'); await wait(50);
eq("flits telt niet als herhaling", await p.evaluate(() => prog("kid1").words[wkey(expandWords(S.lists.l0.words)[0], "fr")].d), "2000-01-01");
await p.close();

// --- geen stem voor de taal: melding; Latijn: geen knop ---
const p2 = await page(ctx, "locked=1&lists=1", [{ name: "Anna", lang: "de-DE" }]);
eq("geen franse stem", await p2.evaluate(() => [speak("le chien", "fr"), SAID.length]), [null, 0]);
eq("melding geen stem", await p2.evaluate(() => S.toast), "Deze telefoon heeft geen stem voor het Frans. Die kun je toevoegen bij de spraakinstellingen van de telefoon.");
eq("stemmen nog niet geladen: wel spreken", await p2.evaluate(() => { speechSynthesis.getVoices = () => []; return [!!speak("the dog", "en"), SAID.at(-1)]; }), [true, { text: "the dog", lang: "en-GB", voice: null }]);
eq("latijn: niet", await p2.evaluate(() => speak("rosa", "la")), null);
await p2.close();

// --- v68: vanzelf uitspreken na het antwoord, wachten op de stem, aan/uit ---
const p4 = await page(ctx, "locked=1&lists=1", VOICES);
if (await has(p4, '[data-act="pick-kid"][data-id="kid1"]')) { await click(p4, '[data-act="pick-kid"][data-id="kid1"]'); await wait(100); }
await click(p4, '[data-act="set-mode"][data-v="mc"]'); await click(p4, '[data-act="set-dir"][data-v="nl2vt"]'); await wait(50);
await p4.evaluate(() => { S.parentOk = { kid1: true }; window.SAY_MS = 2500; }); await click(p4, '[data-act="start"]'); await wait(100);
eq("schakelaar zichtbaar 🔊", await p4.evaluate(() => document.querySelector('[data-act="say-toggle"]')?.textContent), "🔊");
const chooseGood = pp => pp.evaluate(() => { const i = S.practice.choices.findIndex(c => norm(c) === norm(cur().answer)); document.querySelectorAll('[data-act="choose"]')[i].click(); });
await chooseGood(p4); await wait(50);
eq("vanzelf uitgesproken", await p4.evaluate(() => [SAID.length, SAID.at(-1).text === speakText(cur().q.w.vt), SAID.at(-1).lang]), [1, true, "fr-FR"]);
await wait(1700);
eq("wacht op de stem (na 1,7 s nog dezelfde vraag)", await p4.evaluate(() => [S.practice.i, S.practice.state]), [0, "answered"]);
await wait(1400);
eq("na de stem door", await p4.evaluate(() => [S.practice.i, S.practice.state]), [1, "ask"]);
// stem die nooit klaar meldt: na 6 s toch door
await p4.evaluate(() => { window.SAY_MS = 1e9; }); await chooseGood(p4); await wait(5000);
eq("geen 'klaar': nog even wachten", await p4.evaluate(() => S.practice.i), 1);
await wait(1300);
eq("geen 'klaar': na 6 s door", await p4.evaluate(() => S.practice.i), 2);
// uitspraak uit
await p4.evaluate(() => { window.SAY_MS = 0; }); await click(p4, '[data-act="say-toggle"]'); await wait(50);
eq("schakelaar 🔇 en bewaard", await p4.evaluate(() => [document.querySelector('[data-act="say-toggle"]').textContent, localStorage.getItem("wp-say")]), ["🔇", "0"]);
const n0 = await p4.evaluate(() => SAID.length); await chooseGood(p4); await wait(50);
eq("uit: niets uitgesproken", await p4.evaluate(() => SAID.length), n0);
await wait(1300);
eq("uit: gewone 1,1 s", await p4.evaluate(() => S.practice.i), 3);
await click(p4, '[data-act="say-toggle"]'); await wait(50);
eq("weer aan", await p4.evaluate(() => [localStorage.getItem("wp-say"), document.querySelector('[data-act="say-toggle"]').textContent]), ["1", "🔊"]);
await p4.screenshot({ path: `${out}/uitspraak-schakelaar.png` });
// fout antwoord: ook uitgesproken, wacht op tik
const n1 = await p4.evaluate(() => SAID.length);
await p4.evaluate(() => { const i = S.practice.choices.findIndex(c => norm(c) !== norm(cur().answer)); document.querySelectorAll('[data-act="choose"]')[i].click(); }); await wait(1800);
eq("fout: uitgesproken en blijft staan", await p4.evaluate(() => [SAID.length, S.practice.i, S.practice.state]), [n1 + 1, 3, "answered"]);
await click(p4, '[data-act="quit"]'); await wait(50);
await p4.close();
// geen stem voor Frans: vanzelf uitspreken zonder melding
const p5 = await page(ctx, "locked=1&lists=1", [{ name: "Anna", lang: "de-DE" }]);
if (await has(p5, '[data-act="pick-kid"][data-id="kid1"]')) { await click(p5, '[data-act="pick-kid"][data-id="kid1"]'); await wait(100); }
await click(p5, '[data-act="set-mode"][data-v="mc"]'); await wait(50);
await p5.evaluate(() => { S.parentOk = { kid1: true }; }); await click(p5, '[data-act="start"]'); await wait(100);
await chooseGood(p5); await wait(50);
eq("geen stem: stil, geen melding", await p5.evaluate(() => [SAID.length, S.toast || null]), [0, null]);
await wait(1300);
eq("geen stem: gewoon door", await p5.evaluate(() => S.practice.i), 1);
await p5.close();

// --- uitleg ---
const p3 = await page(ctx, "role=parent&lists=1", VOICES);
eq("uitleg kind", await p3.evaluate(() => { const t = tourSteps("kid").map(s => s.d).join(" "); return [t.includes("Luister"), t.includes("Herhalen"), t.includes("3, 7, 14 en 30"), t.includes("zegt de telefoon het woord")]; }), [true, true, true, true]);
eq("uitleg ouder", await p3.evaluate(() => { const t = tourSteps("parent").map(s => s.d).join(" "); return [t.includes("Luister"), t.includes("herhaling")]; }), [true, true]);
await p3.close();

await ctx.close(); await b.close();
const R = { ok, bad, fails, errors }; fs.writeFileSync(`${out}/herhalen.json`, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R, null, 1));
