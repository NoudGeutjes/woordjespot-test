// Automatisch opslaan in de lijsteditor (v46). node autosave.mjs <poort> <uitmap>
// Controleert de testlijst uit het bericht "akkoord Noud automatisch opslaan woordenlijsten" (ChatGPT, 7 november).
import puppeteer from "puppeteer-core"; import fs from "node:fs";
const [port, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const fake = fs.readFileSync(new URL("./fake-supabase.js", import.meta.url), "utf8");
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const results = [], errors = [], wait = ms => new Promise(r => setTimeout(r, ms));
const ok = (name, cond, info) => results.push({ name, ok: !!cond, ...(cond ? {} : { info }) });
let ctx;
async function page(qs = "", { width = 390, dark = false, fresh = true } = {}) {
  if (fresh || !ctx) ctx = await b.createBrowserContext();
  const p = await ctx.newPage();
  await p.setViewport({ width, height: 844, deviceScaleFactor: 1 });
  await p.emulateMediaFeatures([{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }]);
  await p.setBypassServiceWorker(true); await p.setRequestInterception(true);
  p.on("request", r => r.url().includes("vendor/supabase.js") ? r.respond({ contentType: "text/javascript", body: fake }) : r.url().startsWith(`http://localhost:${port}`) ? r.continue() : r.abort());
  p.on("pageerror", e => errors.push(qs + " :: " + e.message));
  await p.evaluateOnNewDocument(() => { localStorage.setItem("wp-tour2-kid", "1"); localStorage.setItem("wp-tour2-parent", "1"); });
  await p.goto(`http://localhost:${port}/index.html?role=parent&kids=3&${qs}`, { waitUntil: "networkidle0" });
  await p.waitForFunction(() => typeof S !== "undefined" && S.view !== "loading", { timeout: 5000 });
  return p;
}
const click = (p, sel) => p.evaluate(s => document.querySelector(s).click(), sel);
const st = p => p.evaluate(() => { const e = document.getElementById("save-status"); return e ? e.dataset.st + " | " + e.querySelector(".savebar-t").textContent : "-"; });
const writes = p => p.evaluate(() => FAKE_LOG.filter(x => x.table === "lists" && x.op !== "select").map(x => x.op));
const dbList = (p, id) => p.evaluate(id => { const l = FAKE_DB.lists.find(x => x.id === id); return l && JSON.parse(JSON.stringify(l)); }, id);
const drafts = p => p.evaluate(() => JSON.parse(localStorage.getItem("wp-drafts") || "{}"));
async function editList(p, id) { await p.evaluate(() => { S.view = "parent"; S.parentTab = "lists"; render(); }); await click(p, `[data-act="edit-list"][data-id="${id}"]`); await wait(50); }
async function newList(p, lang = "fr") { await p.evaluate(() => { S.view = "parent"; S.parentTab = "lists"; render(); }); await click(p, `[data-act="new-list"][data-lang="${lang}"]`); await wait(50); }
const typeIn = async (p, sel, text, delay = 30) => { await p.focus(sel); await p.evaluate(s => { const e = document.querySelector(s); const n = e.value.length; e.setSelectionRange?.(n, n); }, sel); await p.keyboard.type(text, { delay }); };
const clear = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); e.value = ""; e.dispatchEvent(new Event("input", { bubbles: true })); }, sel);

// 1. bestaande lijst: typen, één update na 800 ms, focus blijft, geen hertekenen
{ const p = await page();
  await editList(p, "l0");
  ok("bestaand: geen Opslaan-knop", await p.evaluate(() => !document.querySelector('[data-act="save-list"]')));
  ok("bestaand: begint rustig", (await st(p)).includes("vanzelf opgeslagen"), await st(p));
  await p.evaluate(() => { window.__t = document.getElementById("ltitle"); });
  await typeIn(p, "#ltitle", " extra", 120);   // snel achter elkaar, steeds < 800 ms
  ok("bestaand: tijdens typen nog niets verstuurd", (await writes(p)).length === 0, await writes(p));
  await wait(1100);
  ok("bestaand: precies één update", JSON.stringify(await writes(p)) === '["update"]', await writes(p));
  const l = await dbList(p, "l0");
  ok("bestaand: titel op de server", l.title === "Frans H1 woordenlijst A extra" && l.rev === 1, l);
  ok("bestaand: Opgeslagen", (await st(p)).startsWith("ok | Opgeslagen"), await st(p));
  ok("bestaand: focus en element blijven", await p.evaluate(() => document.activeElement === window.__t && window.__t === document.getElementById("ltitle")));
  ok("bestaand: concept weg na opslaan", !Object.keys(await drafts(p)).length, await drafts(p));
  ok("bestaand: met rev gefilterd", await p.evaluate(() => FAKE_LOG.filter(x => x.table === "lists" && x.op === "update").every(x => x.cols.includes("rev"))));
  // kinderen: alles uit = concept, één aan = opslaan voor dat kind, alles aan = alle kinderen
  await click(p, '[data-act="list-kids-none"]'); await wait(900);
  ok("kinderen: niemand = concept", (await st(p)).includes("Vink aan voor welk kind"), await st(p));
  ok("kinderen: server ongemoeid bij niemand", (await writes(p)).length === 1);
  await click(p, "#lk-kid2"); await wait(900);
  let d = await dbList(p, "l0");
  ok("kinderen: los vinkje opgeslagen", JSON.stringify(d.kid_ids) === '["kid2"]' && d.kid_id === "kid2", d);
  ok("kinderen: Robin krijgt Frans erbij", await p.evaluate(() => FAKE_DB.kids.find(k => k.id === "kid2").langs.includes("fr")));
  await click(p, '[data-act="list-kids-all"]'); await wait(900);
  d = await dbList(p, "l0");
  ok("kinderen: alles aan = alle kinderen", d.kid_ids === null && d.kid_id === null, d);
  // halve rij: concept, server houdt 8 woorden; daarna compleet: 9
  await click(p, '[data-act="add-row"]'); await wait(50);
  ok("rij toevoegen: focus in nieuwe rij", await p.evaluate(() => document.activeElement?.id === "wn-8"));
  await p.keyboard.type("de vis");
  await wait(900);
  ok("halve rij: concept met uitleg", (await st(p)).includes("Maak het woordpaar compleet (rij 9)"), await st(p));
  ok("halve rij: server houdt 8 woorden", (await dbList(p, "l0")).words.length === 8);
  ok("halve rij: niet weggefilterd in de editor", await p.evaluate(() => document.getElementById("wn-8")?.value === "de vis"));
  ok("halve rij: concept op het apparaat", Object.values(await drafts(p))[0]?.words?.[8]?.nl === "de vis");
  await typeIn(p, "#wv-8", "le poisson", 10); await wait(900);
  ok("halve rij compleet: 9 woorden opgeslagen", (await dbList(p, "l0")).words.length === 9 && (await st(p)).startsWith("ok"), await st(p));
  // hertekenen (rij toevoegen) bewaart nog niet opgeslagen tekst
  await typeIn(p, "#ltitle", "!", 0); await click(p, '[data-act="add-row"]'); await wait(50);
  ok("hertekenen: titel blijft", await p.evaluate(() => document.getElementById("ltitle").value.endsWith("extra!")));
  await wait(900);
  ok("lege rij telt niet als half", (await st(p)).startsWith("ok"), await st(p));
  await p.close(); }

// 2. nieuwe lijst: pas opslaan met woordpaar + kind, precies één create, daarna updates
{ const p = await page();
  await newList(p);
  ok("nieuw: knoppen Terug en Concept weggooien", await p.evaluate(() => document.getElementById("edit-actions").innerText.includes("Concept weggooien")));
  await typeIn(p, "#ltitle", "Frans H4"); await wait(900);
  ok("nieuw: alleen titel = concept", (await st(p)).includes("Vul minstens één woordpaar in"), await st(p));
  await typeIn(p, "#wn-0", "de vogel"); await wait(900);
  ok("nieuw: half paar = concept", (await st(p)).includes("Maak het woordpaar compleet"), await st(p));
  ok("nieuw: nog geen insert", (await writes(p)).length === 0);
  await typeIn(p, "#wv-0", "l'oiseau"); await wait(1000);
  const id = await p.evaluate(() => S.edit.key);
  ok("nieuw: één insert met eigen id", JSON.stringify(await writes(p)) === '["insert"]' && !!(await dbList(p, id)), await writes(p));
  ok("nieuw: nu Lijst verwijderen", await p.evaluate(() => document.getElementById("edit-actions").innerText.includes("Lijst verwijderen")));
  await typeIn(p, "#ltitle", " B"); await wait(1000);
  ok("nieuw: daarna update, geen tweede insert", JSON.stringify(await writes(p)) === '["insert","update"]', await writes(p));
  ok("nieuw: één lijst met die naam", await p.evaluate(() => FAKE_DB.lists.filter(l => l.title.startsWith("Frans H4")).length === 1));
  // plaktekst: concept, niet stil importeren; Toevoegen = opslaan en vak leeg
  await typeIn(p, "#bulk", "de muis = la souris", 5); await wait(900);
  ok("plakken: niet vanzelf toegevoegd", (await dbList(p, id)).words.length === 1 && (await writes(p)).length === 2);
  ok("plakken: plaktekst in concept", Object.values(await drafts(p)).some(d => d.bulk === "de muis = la souris"));
  await click(p, '[data-act="parent"]'); await wait(100);
  ok("plakken: concept zichtbaar in Woordenlijsten", await p.evaluate(() => !!document.getElementById("drafts")));
  await click(p, `[data-act="edit-list"][data-id="${id}"]`); await wait(50);
  ok("plakken: plaktekst terug na terugkomen", await p.evaluate(() => document.getElementById("bulk").value === "de muis = la souris"));
  await click(p, '[data-act="bulk-add"]'); await wait(1000);
  ok("plakken: toegevoegd en opgeslagen", (await dbList(p, id)).words.length === 2 && await p.evaluate(() => document.getElementById("bulk").value === ""));
  ok("plakken: concept weg", !Object.keys(await drafts(p)).length, await drafts(p));
  await p.close(); }

// 3. vak: lijst lijkt Duits onder Frans → vraag in de balk; "Opslaan als Duits" / "Frans klopt"
{ const p = await page();
  await newList(p);
  await typeIn(p, "#ltitle", "Test", 0);
  await p.evaluate(() => { S.edit.words = [{ nl: "de hond", vt: "der Hund" }, { nl: "de kat", vt: "die Katze" }, { nl: "het huis", vt: "das Haus" }]; render(); });
  await p.evaluate(() => { const i = document.getElementById("wv-2"); i.value += " "; i.dispatchEvent(new Event("input", { bubbles: true })); });
  await wait(900);
  ok("vak: vraag in de balk", (await st(p)).includes("lijkt Duits") && await p.evaluate(() => !!document.querySelector('[data-act="save-lang"]')), await st(p));
  ok("vak: nog niets verstuurd", (await writes(p)).length === 0);
  await click(p, '[data-act="save-lang"]'); await wait(1000);
  const l = await p.evaluate(() => FAKE_DB.lists.find(x => x.title === "Test"));
  ok("vak: opgeslagen als Duits", l?.lang === "de" && await p.evaluate(() => document.getElementById("llang").value === "de"), l);
  ok("vak: vlag loopt mee", await p.evaluate(() => document.querySelectorAll('label[for="llang"] .vak-vlag').length === 1));
  ok("vak: Duits bij de aangevinkte kinderen", await p.evaluate(() => FAKE_DB.kids.filter(k => ["kid1", "kid3"].includes(k.id)).every(k => k.langs.includes("de"))));
  await newList(p);
  await typeIn(p, "#ltitle", "Test2", 0);
  await p.evaluate(() => { S.edit.words = [{ nl: "de hond", vt: "der Hund" }, { nl: "de kat", vt: "die Katze" }]; render(); });
  await p.evaluate(() => { const i = document.getElementById("wv-1"); i.value += " "; i.dispatchEvent(new Event("input", { bubbles: true })); }); await wait(900);
  await click(p, '[data-act="keep-lang"]'); await wait(1000);
  ok("vak: Frans klopt = opgeslagen als Frans", (await p.evaluate(() => FAKE_DB.lists.find(x => x.title === "Test2")?.lang)) === "fr");
  await typeIn(p, "#ltitle", "x", 0); await wait(1000);
  ok("vak: daarna niet nog eens gevraagd", (await st(p)).startsWith("ok"), await st(p));
  await p.close(); }

// 4. navigeren, verversen, herstellen; concept weggooien
{ const p = await page("", { fresh: true });
  await editList(p, "l1");
  await typeIn(p, "#wn-0", " (m)", 0); await clear(p, "#wv-0"); await wait(50);
  await click(p, '[data-act="parent"]'); await wait(300);
  ok("verlaten: half = concept, niet verstuurd", (await writes(p)).length === 0 && await p.evaluate(() => !!document.getElementById("drafts")));
  await p.reload({ waitUntil: "networkidle0" }); await p.waitForFunction(() => typeof S !== "undefined" && S.view !== "loading");
  await p.evaluate(() => { S.view = "parent"; S.parentTab = "kids"; render(); });
  ok("verversen: melding bij Kinderen", await p.evaluate(() => document.body.innerText.includes("nog niet opgeslagen")));
  await click(p, '[data-act="ptab"][data-v="lists"]'); await wait(50);
  await click(p, '[data-act="draft-open"]'); await wait(50);
  ok("herstel: concept teruggezet", await p.evaluate(() => document.getElementById("wn-0").value === "de hond (m)" && document.getElementById("wv-0").value === "" && document.body.innerText.includes("Concept teruggezet")));
  ok("herstel: status concept", (await st(p)).includes("Maak het woordpaar compleet"), await st(p));
  await typeIn(p, "#wv-0", "le chien", 0);
  await click(p, '[data-act="parent"]'); await wait(100);   // geldig en meteen weg: gaat toch mee
  ok("verlaten: geldige wijziging meteen verstuurd", (await dbList(p, "l1")).words[0].nl === "de hond (m)");
  ok("verlaten: geen concept meer", await p.evaluate(() => !document.getElementById("drafts")));
  // nieuw concept weggooien in de editor en in het overzicht
  await newList(p); await typeIn(p, "#ltitle", "Weg", 0);
  await click(p, '[data-act="draft-discard-cur"]'); await click(p, '[data-act="draft-discard-cur"]'); await wait(100);
  ok("weggooien: concept weg, niets verstuurd", !Object.keys(await drafts(p)).length && !(await p.evaluate(() => FAKE_DB.lists.some(l => l.title === "Weg"))));
  await newList(p); await typeIn(p, "#ltitle", "Weg2", 0); await click(p, '[data-act="parent"]'); await wait(50);
  await click(p, '[data-act="draft-discard"]'); await wait(30);
  ok("weggooien overzicht: eerst bevestigen", await p.evaluate(() => document.getElementById("drafts")?.innerText.includes("Echt weggooien?")));
  await click(p, '[data-act="draft-discard"]'); await wait(50);
  ok("weggooien overzicht: weg", await p.evaluate(() => !document.getElementById("drafts")) && !Object.keys(await drafts(p)).length);
  await p.close(); }

// 5. offline, herstel van verbinding, mislukte lokale opslag, serverfout, geen rechten
{ const p = await page();
  await editList(p, "l0");
  await p.evaluate(() => { window.FAKE_OFFLINE = true; });
  await typeIn(p, "#ltitle", " off", 0); await wait(1000);
  ok("offline: melding", (await st(p)).includes("Geen verbinding · concept op dit apparaat") && await p.evaluate(() => !!document.querySelector('[data-act="save-retry"]')), await st(p));
  ok("offline: concept bewaard", Object.values(await drafts(p))[0]?.title.endsWith(" off"));
  await p.evaluate(() => { window.FAKE_OFFLINE = false; dispatchEvent(new Event("online")); }); await wait(300);
  ok("online: alsnog opgeslagen", (await dbList(p, "l0")).title.endsWith(" off") && (await st(p)).startsWith("ok"), await st(p));
  ok("live-regio: niet bij elke toets", await p.evaluate(() => document.getElementById("save-live").getAttribute("aria-live") === "polite"));
  await p.evaluate(() => { window.FAKE_FAIL = true; });
  await typeIn(p, "#ltitle", "1", 0); await wait(1000);
  ok("serverfout: Opslaan mislukt + Opnieuw proberen", (await st(p)).startsWith("bad | Opslaan mislukt") && await p.evaluate(() => !!document.querySelector('[data-act="save-retry"]')), await st(p));
  await p.evaluate(() => { window.FAKE_FAIL = false; }); await click(p, '[data-act="save-retry"]'); await wait(200);
  ok("opnieuw proberen: gelukt", (await st(p)).startsWith("ok"), await st(p));
  await p.evaluate(() => { window.FAKE_DENY = true; });
  await typeIn(p, "#ltitle", "2", 0); await wait(1000);
  ok("geen rechten: aparte melding", (await st(p)).includes("geen toestemming"), await st(p));
  await p.evaluate(() => { window.FAKE_DENY = false; window.FAKE_OFFLINE = true; const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === "wp-drafts") throw new Error("vol"); return o.call(this, k, v); }; });
  await typeIn(p, "#ltitle", "3", 0); await wait(1000);
  ok("lokaal mislukt: Houd dit scherm open", (await st(p)).includes("Nog niet opgeslagen. Houd dit scherm open."), await st(p));
  ok("lokaal mislukt: vertrekwaarschuwing", await p.evaluate(() => { const e = new Event("beforeunload", { cancelable: true }); dispatchEvent(e); return e.defaultPrevented; }));
  await p.close(); }

// 6. traag antwoord: nieuwere invoer niet als opgeslagen; één verzoek tegelijk
{ const p = await page();
  await editList(p, "l0");
  await p.evaluate(() => { window.FAKE_DELAY = 1500; });
  await typeIn(p, "#ltitle", " a", 0); await wait(900);   // verzoek 1 loopt
  await typeIn(p, "#ltitle", "b", 0); await wait(1000);   // timer 2 klaar terwijl 1 nog loopt
  const mid = await st(p);
  ok("traag: na laat antwoord niet Opgeslagen", !mid.startsWith("ok"), mid);
  ok("traag: maar één verzoek tegelijk", (await writes(p)).length === 1, await writes(p));
  await wait(2600);
  ok("traag: daarna nieuwste versie opgeslagen", (await dbList(p, "l0")).title.endsWith(" ab") && (await st(p)).startsWith("ok") && (await writes(p)).length === 2, [await st(p), await writes(p)]);
  // antwoord kwijt na een insert → opnieuw proberen geeft geen dubbele lijst
  await p.evaluate(() => { window.FAKE_DELAY = 0; });
  await newList(p); await typeIn(p, "#ltitle", "Dubbel", 0); await typeIn(p, "#wn-0", "ja", 0);
  await p.evaluate(() => { window.FAKE_LOSE_ONCE = true; });
  await typeIn(p, "#wv-0", "oui", 0); await wait(1000);
  ok("antwoord kwijt: offline-melding", (await st(p)).includes("Geen verbinding"), await st(p));
  await click(p, '[data-act="save-retry"]'); await wait(300);
  ok("antwoord kwijt: één lijst, opgeslagen", (await p.evaluate(() => FAKE_DB.lists.filter(l => l.title === "Dubbel").length)) === 1 && (await st(p)).startsWith("ok"), await st(p));
  await p.close(); }

// 7. ander account / uitloggen: niets versturen
{ const p = await page();
  await editList(p, "l0");
  await typeIn(p, "#ltitle", " zz", 0);
  await p.evaluate(() => { S.session.user.id = "u2"; });
  await wait(1000);
  ok("ander account: niets verstuurd", (await writes(p)).length === 0 && (await st(p)).includes("uitgelogd"), await st(p));
  await p.evaluate(() => { S.session.user.id = "u1"; });
  await typeIn(p, "#ltitle", "q", 0);
  await p.evaluate(() => logout()); await wait(1000);
  ok("uitloggen: niets verstuurd", (await writes(p)).length === 0);
  await p.close(); }

// 8. conflict (ander tabblad/apparaat) en verwijderd elders
{ const p = await page();
  await editList(p, "l0");
  await p.evaluate(() => { const l = FAKE_DB.lists.find(x => x.id === "l0"); l.title = "Anders"; l.rev = 5; });
  await typeIn(p, "#ltitle", " mijn", 0); await wait(1000);
  ok("conflict: melding met twee keuzes", (await st(p)).includes("ergens anders aangepast") && await p.evaluate(() => !!document.querySelector('[data-act="conflict-mine"]') && !!document.querySelector('[data-act="conflict-theirs"]')), await st(p));
  ok("conflict: niet overschreven, invoer blijft", (await dbList(p, "l0")).title === "Anders" && await p.evaluate(() => document.getElementById("ltitle").value.endsWith(" mijn")));
  await typeIn(p, "#ltitle", "!", 0); await wait(1000);
  ok("conflict: verder typen overschrijft niet", (await dbList(p, "l0")).title === "Anders");
  await click(p, '[data-act="conflict-mine"]'); await wait(300);
  ok("conflict: Mijn versie opslaan", (await dbList(p, "l0")).title.endsWith(" mijn!") && (await st(p)).startsWith("ok"), await st(p));
  await p.evaluate(() => { const l = FAKE_DB.lists.find(x => x.id === "l0"); l.title = "Weer anders"; l.rev = 9; });
  await typeIn(p, "#ltitle", "?", 0); await wait(1000);
  await click(p, '[data-act="conflict-theirs"]'); await wait(100);
  ok("conflict: Andere versie laden", await p.evaluate(() => document.getElementById("ltitle").value === "Weer anders") && !Object.keys(await drafts(p)).length);
  await typeIn(p, "#ltitle", " 2", 0); await wait(1000);
  ok("conflict: daarna gewoon verder", (await dbList(p, "l0")).title === "Weer anders 2", await dbList(p, "l0"));
  await p.evaluate(() => { FAKE_DB.lists = FAKE_DB.lists.filter(x => x.id !== "l0"); });
  await typeIn(p, "#ltitle", " 3", 0); await wait(1000);
  ok("verwijderd elders: melding", (await st(p)).includes("ergens anders verwijderd"), await st(p));
  await click(p, '[data-act="conflict-new"]'); await wait(300);
  ok("verwijderd elders: opgeslagen als nieuwe lijst", await p.evaluate(() => FAKE_DB.lists.filter(l => l.title === "Weer anders 2 3").length === 1 && S.edit.key !== "l0"));
  await p.close(); }

// 9. verwijderen tijdens wachten: lijst ontstaat niet opnieuw
{ const p = await page();
  await editList(p, "l1");
  await typeIn(p, "#ltitle", " x", 0);
  await click(p, '[data-act="del-list"]'); await click(p, '[data-act="del-list"]'); await wait(1500);
  ok("verwijderen (timer liep): weg en geen update", !(await dbList(p, "l1")) && !(await writes(p)).includes("update"), await writes(p));
  await editList(p, "l0"); await p.evaluate(() => { window.FAKE_DELAY = 800; });
  await typeIn(p, "#ltitle", " y", 0); await wait(900);   // verzoek loopt
  await click(p, '[data-act="del-list"]'); await click(p, '[data-act="del-list"]'); await wait(2500);
  ok("verwijderen (verzoek liep): weg, niet opnieuw", !(await dbList(p, "l0")) && (await writes(p)).filter(x => x === "insert").length === 0, await writes(p));
  ok("verwijderen: geen concept over", !Object.keys(await drafts(p)).length);
  await p.close(); }

// 10. oude database zonder rev-kolom
{ const p = await page("norev=1");
  await editList(p, "l0");
  await typeIn(p, "#ltitle", " oud", 0); await wait(1000);
  ok("zonder rev: toch opgeslagen", (await dbList(p, "l0")).title.endsWith(" oud") && (await st(p)).startsWith("ok"), await st(p));
  await p.close(); }

// 11. scanner-import: meteen opslaan zodra er een kind is
{ const p = await page();
  await p.evaluate(() => openEdit(null, { title: "Scan", lang: "fr", kidName: "Onbekend", words: [{ nl: "de hond", vt: "le chien" }] })); await wait(1000);
  ok("scanner: onbekend kind = concept", (await st(p)).includes("Vink aan") && (await writes(p)).length === 0, await st(p));
  await click(p, "#lk-kid1"); await wait(1000);
  ok("scanner: na vinkje opgeslagen", await p.evaluate(() => FAKE_DB.lists.some(l => l.title === "Scan" && l.kid_id === "kid1")));
  await p.close(); }

// 12. opmaak: 320/390, licht/donker, lange meldingen, Tab naar knoppen, balk dekt laatste rij niet af
for (const [w, dark] of [[390, false], [320, false], [390, true], [320, true]]) {
  const p = await page("", { width: w, dark });
  await editList(p, "l0");
  const tag = `${w}-${dark ? "donker" : "licht"}`;
  await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await wait(50);
  ok(`opmaak ${tag}: laatste rij niet afgedekt (onderaan)`, await p.evaluate(() => { const r = document.getElementById("wn-7").getBoundingClientRect(), bar = document.getElementById("save-status").getBoundingClientRect(); return r.bottom <= bar.top; }));
  ok(`opmaak ${tag}: geen horizontale scroll`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.screenshot({ path: `${out}/${tag}-rust.png` });
  await p.evaluate(() => { window.FAKE_OFFLINE = true; });
  await typeIn(p, "#ltitle", "!", 0); await wait(1000);
  await p.evaluate(() => scrollTo(0, 400)); await wait(50);
  ok(`opmaak ${tag}: knop ≥ 48 px`, await p.evaluate(() => document.querySelector('[data-act="save-retry"]').getBoundingClientRect().height >= 48));
  ok(`opmaak ${tag}: balk blijft in beeld`, await p.evaluate(() => { const r = document.getElementById("save-status").getBoundingClientRect(); return r.bottom <= innerHeight + 1 && r.top > 0; }));
  ok(`opmaak ${tag}: balk hoogte`, true, await p.evaluate(() => Math.round(document.getElementById("save-status").getBoundingClientRect().height)));
  results.push({ name: `hoogte balk offline ${tag}`, ok: true, info: await p.evaluate(() => Math.round(document.getElementById("save-status").getBoundingClientRect().height)) });
  await p.screenshot({ path: `${out}/${tag}-offline.png` });
  await p.evaluate(() => { const l = FAKE_DB.lists.find(x => x.id === "l0"); l.rev = 7; window.FAKE_OFFLINE = false; dispatchEvent(new Event("online")); }); await wait(300);
  await p.screenshot({ path: `${out}/${tag}-conflict.png` });
  results.push({ name: `hoogte balk conflict ${tag}`, ok: true, info: await p.evaluate(() => Math.round(document.getElementById("save-status").getBoundingClientRect().height)) });
  // Tab bereikt de knoppen in de balk
  await p.focus("#wv-7");
  let reached = false; for (let i = 0; i < 6 && !reached; i++) { await p.keyboard.press("Tab"); reached = await p.evaluate(() => document.activeElement?.dataset?.act === "conflict-mine"); }
  ok(`opmaak ${tag}: Tab naar knop in de balk`, reached);
  // halve rij: concept-melding
  await p.close(); }
{ const p = await page("", { width: 320 });
  await newList(p); await typeIn(p, "#wn-0", "een heel lang Nederlands woord", 0); await wait(1000);
  await p.screenshot({ path: `${out}/320-concept.png` });
  ok("opmaak: lange melding past", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await click(p, '[data-act="parent"]'); await wait(100);
  await p.screenshot({ path: `${out}/320-concepten-overzicht.png`, fullPage: true });
  await p.close(); }

await b.close();
const bad = results.filter(r => !r.ok);
console.log(JSON.stringify({ totaal: results.length, fout: bad, info: results.filter(r => r.info !== undefined && r.ok), errors }, null, 1));
