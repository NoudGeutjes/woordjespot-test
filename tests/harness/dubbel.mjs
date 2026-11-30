// v53: dubbele woordjes in de lijsteditor melden (weghalen of laten staan) en Start ronde zonder telling.
// node dubbel.mjs <poort> <uitmap>
import puppeteer from "puppeteer-core"; import fs from "node:fs";
const [port, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const fake = fs.readFileSync(new URL("./fake-supabase.js", import.meta.url), "utf8");
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const results = [], errors = [], wait = ms => new Promise(r => setTimeout(r, ms));
const ok = (name, cond, info) => results.push({ name, ok: !!cond, ...(cond ? {} : { info }) });
async function page(qs = "", { width = 390, dark = false, ctx } = {}) {
  ctx = ctx || await b.createBrowserContext();
  const p = await ctx.newPage();
  await p.setViewport({ width, height: 844, deviceScaleFactor: 1 });
  await p.emulateMediaFeatures([{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }]);
  await p.setBypassServiceWorker(true); await p.setRequestInterception(true);
  p.on("request", r => r.url().includes("vendor/supabase.js") ? r.respond({ contentType: "text/javascript", body: fake }) : r.url().startsWith(`http://localhost:${port}`) ? r.continue() : r.abort());
  p.on("pageerror", e => errors.push(qs + " :: " + e.message));
  await p.evaluateOnNewDocument(() => { localStorage.setItem("wp-tour2-kid", "1"); localStorage.setItem("wp-tour2-parent", "1"); });
  await p.goto(`http://localhost:${port}/index.html?${qs}`, { waitUntil: "networkidle0" });
  await p.waitForFunction(() => typeof S !== "undefined" && S.view !== "loading", { timeout: 5000 });
  p.ctx = ctx; return p;
}
const click = (p, sel) => p.evaluate(s => document.querySelector(s).click(), sel);
const has = (p, sel) => p.evaluate(s => !!document.querySelector(s), sel);
const dbWords = (p, id) => p.evaluate(id => FAKE_DB.lists.find(x => x.id === id)?.words.length, id);
const toastTxt = p => p.evaluate(() => [...document.querySelectorAll(".toast, #toast")].map(e => e.textContent).join(" "));
async function shot(p, name) { const h = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewport({ width: p.viewport().width, height: Math.min(h, 4000), deviceScaleFactor: 1 }); await p.screenshot({ path: `${out}/${name}.png` }); }
async function editList(p, id) { await p.evaluate(id => { S.view = "parent"; S.parentTab = "lists"; render(); openEdit(id); }, id); await wait(100); }
async function paste(p, text) { await p.evaluate(t => { document.getElementById("bulk").value = t; document.querySelector('[data-act="bulk-add"]').click(); }, text); await wait(100); }

// 1. bestaande lijst zonder dubbele: geen melding
{ const p = await page("role=parent");
  await editList(p, "l0");
  ok("geen dubbele: geen melding", !(await has(p, "#dup-note")) && !(await has(p, "tr.dup-row")));
  const first = await p.evaluate(() => S.edit.words.slice(0, 2).map(w => `${w.nl} = ${w.vt}`).join("\n"));
  // 2. twee bestaande woorden opnieuw plakken (één met andere hoofdletters/spaties) + één nieuw
  const variant = first.split("\n")[1].toUpperCase().replace(" = ", "  =  ");
  await paste(p, first.split("\n")[0] + "\n" + variant + "\nde boom = l'arbre (m)");
  ok("plakken: toast noemt dubbel", (await toastTxt(p)).includes("3 woordjes toegevoegd, waarvan 2 dubbel"), await toastTxt(p));
  ok("plakken: melding met aantal", (await p.evaluate(() => document.getElementById("dup-note")?.innerText || "")).includes("2 woordjes staan dubbel"));
  ok("plakken: precies 2 rijen gemarkeerd (de herhalingen)", await p.evaluate(() => { const r = [...document.querySelectorAll(".wtable tbody tr")]; return r.filter(x => x.classList.contains("dup-row")).length === 2 && !r[0].classList.contains("dup-row") && !r[1].classList.contains("dup-row"); }));
  await wait(1200);
  ok("plakken: wordt gewoon opgeslagen (11)", (await dbWords(p, "l0")) === 11, await dbWords(p, "l0"));
  await shot(p, "dubbel-melding-390");
  // 3. weghalen: eerste blijft staan, opgeslagen met 9
  await click(p, '[data-act="dup-remove"]'); await wait(1200);
  ok("weghalen: melding weg", !(await has(p, "#dup-note")) && !(await has(p, "tr.dup-row")));
  ok("weghalen: 9 woordjes, nieuw woord bewaard", await p.evaluate(() => S.edit.words.length === 9 && S.edit.words.some(w => w.vt === "l'arbre (m)")));
  ok("weghalen: opgeslagen op de server", (await dbWords(p, "l0")) === 9, await dbWords(p, "l0"));
  ok("weghalen: toast", (await toastTxt(p)).includes("2 dubbele woordjes weggehaald"), await toastTxt(p));
  // 4. laten staan: melding weg, woorden blijven, onthouden bij opnieuw openen
  await paste(p, first.split("\n")[0]);
  ok("opnieuw dubbel: melding 1 woordje", (await p.evaluate(() => document.getElementById("dup-note")?.innerText || "")).includes("1 woordje staat dubbel"));
  await click(p, '[data-act="dup-keep"]'); await wait(1200);
  ok("laten staan: melding weg, 10 woordjes", !(await has(p, "#dup-note")) && (await dbWords(p, "l0")) === 10);
  await p.evaluate(() => { leaveEdit ? leaveEdit() : null; }).catch(() => {});
  await editList(p, "l0");
  ok("laten staan: onthouden bij opnieuw openen", !(await has(p, "#dup-note")));
  await paste(p, first.split("\n")[1]);
  ok("laten staan, daarna nóg een dubbele: melding komt terug (2)", (await p.evaluate(() => document.getElementById("dup-note")?.innerText || "")).includes("2 woordjes staan dubbel"));
  // 5. kindscherm: lijstkaart telt alle regels (ook dubbele), Start ronde zonder telling
  await click(p, '[data-act="dup-keep"]'); await wait(1200);
  await p.evaluate(() => { leaveEdit(); S.edit = null; S.view = "kid"; S.kidId = "kid1"; S.sel.lists = ["l0"]; render(); }); await wait(100);
  ok("kind: lijstkaart telt alle 11 regels", (await p.evaluate(() => document.querySelector("label:has(#l-l0) .meta")?.innerText || "")).includes("van 11 gekend"));
  ok("kind: Start ronde zonder telling", (await p.evaluate(() => document.querySelector('[data-act="start"]').innerText.trim())) === "Start ronde");
  { const q = await p.evaluate(() => { S.sel.lists = ["l0"]; const q = buildQueue(S.kidId); return { all: q.all.length, n: q.queue.length, u: new Set(q.queue.map(x => pairKey(x.w))).size, lists: S.sel.lists }; }); ok("kind: rondje zonder dubbele woorden", q.all === 9 && q.u === q.n, q); }
  await p.close(); }

// 6. scanner-import met dubbele: melding meteen, ook in de importkaart
{ const p = await page("role=parent");
  await p.evaluate(() => { S.view = "parent"; S.parentTab = "lists"; render(); openEdit(null, { title: "Scan", lang: "fr", kidName: "Sam", words: [{ nl: "de hond", vt: "le chien" }, { nl: "de kat", vt: "le chat" }, { nl: "de hond", vt: "le chien" }] }); }); await wait(300);
  ok("scanner: importkaart noemt dubbel", (await p.evaluate(() => document.body.innerText)).includes("Er staat 1 woordje dubbel in"));
  ok("scanner: melding bij de woordjes", await has(p, "#dup-note"));
  await p.close(); }

// 7. smal en donker: melding past
for (const [w, dark] of [[320, false], [390, true]]) {
  const p = await page("role=parent", { width: w, dark });
  await editList(p, "l0");
  await p.evaluate(() => { document.getElementById("bulk").value = S.edit.words.slice(0, 3).map(w => `${w.nl} = ${w.vt}`).join("\n"); document.querySelector('[data-act="bulk-add"]').click(); }); await wait(100);
  ok(`${w}${dark ? " donker" : ""}: geen horizontale scroll`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.evaluate(() => document.getElementById("dup-note").scrollIntoView());
  await p.screenshot({ path: `${out}/dubbel-${w}${dark ? "-donker" : ""}.png` });
  await p.close(); }

await b.close();
const fout = results.filter(r => !r.ok);
fs.writeFileSync(`${out}/dubbel.json`, JSON.stringify({ results, errors }, null, 1));
console.log(`${results.length - fout.length}/${results.length} ok`, JSON.stringify({ fout, errors }));
