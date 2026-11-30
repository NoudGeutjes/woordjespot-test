// v46: focusrand in de opslagbalk, balk bedekt geen actief veld (ook lage schermen), knophoogte bij concepten. node v46focus.mjs <poort> <uitmap>
import puppeteer from "puppeteer-core"; import fs from "node:fs";
const port = process.argv[2], out = process.argv[3]; fs.mkdirSync(out, { recursive: true });
const fake = fs.readFileSync(new URL("./fake-supabase.js", import.meta.url), "utf8");
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const wait = ms => new Promise(r => setTimeout(r, ms)), R = {};
async function page(w, h = 844, dark = false) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2 });
  await p.emulateMediaFeatures([{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }]);
  await p.setBypassServiceWorker(true); await p.setRequestInterception(true);
  p.on("request", r => r.url().includes("vendor/supabase.js") ? r.respond({ contentType: "text/javascript", body: fake }) : r.url().startsWith(`http://localhost:${port}`) ? r.continue() : r.abort());
  await p.evaluateOnNewDocument(() => { localStorage.setItem("wp-tour2-kid", "1"); localStorage.setItem("wp-tour2-parent", "1"); });
  await p.goto(`http://localhost:${port}/index.html?role=parent&kids=3`, { waitUntil: "networkidle0" });
  await p.waitForFunction(() => typeof S !== "undefined" && S.view !== "loading");
  return p;
}
const ck = (p, s) => p.evaluate(s => document.querySelector(s).click(), s);
for (const [w, h, dark] of [[320, 844, false], [390, 844, false], [320, 568, false], [390, 600, true]]) {
  const tag = `${w}x${h}${dark ? "-donker" : ""}`, p = await page(w, h, dark), r = R[tag] = {};
  await p.evaluate(() => { S.view = "parent"; S.parentTab = "lists"; render(); }); await ck(p, '[data-act="edit-list"][data-id="l0"]'); await wait(50);
  // conflict-balk + focus op laatste invoer: wordt die bedekt?
  await p.evaluate(() => { const l = FAKE_DB.lists.find(x => x.id === "l0"); l.rev = 5; });
  await p.focus("#ltitle"); await p.keyboard.press("End"); await p.keyboard.type("!"); await wait(1100);
  r.balk = await p.evaluate(() => Math.round(document.getElementById("save-status").getBoundingClientRect().height));
  for (const sel of ["#wv-7", "#wv-3", "#bulk"]) {
    await p.evaluate(() => scrollTo(0, 0)); await p.focus(sel); await wait(80);
    r["bedekt " + sel] = await p.evaluate(s => { const i = document.querySelector(s).getBoundingClientRect(), bar = document.getElementById("save-status").getBoundingClientRect(); return i.bottom > bar.top + 1 && i.top < bar.bottom ? `JA (veld onder ${Math.round(i.bottom)}, balk boven ${Math.round(bar.top)})` : "nee"; }, sel);
  }
  // focusrand op knoppen in de balk
  r.focus = [];
  for (const act of ["conflict-mine", "conflict-theirs"]) {
    await p.focus(`[data-act="${act}"]`); await p.keyboard.press("Shift"); 
    await p.evaluate(a => document.querySelector(`[data-act="${a}"]`).focus({ focusVisible: true }), act); await wait(50);
    r.focus.push(await p.evaluate(a => { const e = document.querySelector(`[data-act="${a}"]`), c = getComputedStyle(e); return `${a}: ${c.outlineStyle} ${c.outlineWidth} ${c.outlineColor}`; }, act));
  }
  await p.evaluate(() => document.querySelector('[data-act="conflict-mine"]').scrollIntoView({ block: "center" }));
  await (await p.$("#save-status")).screenshot({ path: `${out}/focus-${tag}.png` });
  // concepten-kaart: knophoogtes en "Echt weggooien?"
  await p.evaluate(() => { const l = FAKE_DB.lists.find(x => x.id === "l0"); l.rev = 0; });
  await p.evaluate(() => { S.edit.words.push({ nl: "half", vt: "" }); render(); });
  await p.evaluate(() => { const i = document.getElementById("wn-8"); i.dispatchEvent(new Event("input", { bubbles: true })); });
  await ck(p, '[data-act="parent"]'); await wait(100);
  await ck(p, '[data-act="draft-discard"]'); await wait(50);
  r.concept = await p.evaluate(() => ({ knoppen: [...document.querySelectorAll("#drafts button")].map(x => x.innerText + " " + Math.round(x.getBoundingClientRect().height)), scrollX: document.documentElement.scrollWidth > innerWidth }));
  await (await p.$("#drafts")).screenshot({ path: `${out}/concept-${tag}.png` });
  await p.close();
}
await b.close(); console.log(JSON.stringify(R, null, 1));
