// v49: oefenscherm en eindscherm na de visuele afwerking van ChatGPT. node oefenscherm.mjs <poort> <uitmap>
import puppeteer from "puppeteer-core"; import fs from "node:fs";
const [port, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const fake = fs.readFileSync(new URL("./fake-supabase.js", import.meta.url), "utf8");
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const results = [], errors = [], wait = ms => new Promise(r => setTimeout(r, ms));
const ok = (name, cond, info) => results.push({ name, ok: !!cond, ...(cond ? {} : { info }) });
async function page(qs, width, height, dark) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage();
  await p.setViewport({ width, height, deviceScaleFactor: 1 });
  await p.emulateMediaFeatures([{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }]);
  await p.setBypassServiceWorker(true); await p.setRequestInterception(true);
  p.on("request", r => r.url().includes("vendor/supabase.js") ? r.respond({ contentType: "text/javascript", body: fake }) : r.url().startsWith(`http://localhost:${port}`) ? r.continue() : r.abort());
  p.on("pageerror", e => errors.push(qs + " :: " + e.message));
  await p.evaluateOnNewDocument(() => { localStorage.setItem("wp-tour2-kid", "1"); });
  await p.goto(`http://localhost:${port}/index.html?kids=1&${qs}`, { waitUntil: "networkidle0" });
  await p.waitForFunction(() => typeof S !== "undefined" && S.view !== "loading");
  if (await p.evaluate(() => S.view !== "kid")) { await p.evaluate(() => document.querySelector('[data-act="pick-kid"]').click()); await wait(50); }
  return p;
}
const checks = async (p, tag) => {
  const r = await p.evaluate(() => {
    const vis = [...document.querySelectorAll(".practice-screen button, .done-screen button")].filter(x => x.offsetParent);
    const small = vis.filter(x => x.getBoundingClientRect().height < 44).map(x => (x.dataset.act || x.innerText).slice(0, 20) + ":" + Math.round(x.getBoundingClientRect().height));
    const ans = document.getElementById("ans");
    return { scrollX: document.documentElement.scrollWidth > innerWidth, small, inputFont: ans ? parseFloat(getComputedStyle(ans).fontSize) : null };
  });
  ok(`${tag}: geen horizontale scroll`, !r.scrollX);
  ok(`${tag}: knoppen ≥ 44 px`, !r.small.length, r.small);
  if (r.inputFont !== null) ok(`${tag}: invoer ≥ 16 px`, r.inputFont >= 16, r.inputFont);
};
for (const [w, h, dark] of [[320, 640, false], [390, 844, false], [320, 640, true], [390, 480, false]]) {
  const tag = `${w}x${h}${dark ? "-donker" : ""}`;
  const p = await page("longlist=1", w, h, dark);
  await p.evaluate(() => { S.lists.l0.words[0] = { nl: "de onverwachte verjaardagsverrassing", vt: "la surprise d'anniversaire inattendue" }; S.sel.lists = ["l0"]; S.sel.mode = "type"; S.sel.dir = "nl2vt"; render(); });
  await p.evaluate(() => document.querySelector('[data-act="start"]').click()); await wait(80);
  await p.evaluate(() => { const P = S.practice; P.queue[0] = { w: S.lists.l0.words[0], dir: "nl2vt" }; P.streak = 4; prepQ(); render(); });
  await p.focus("#ans"); await checks(p, `typen ${tag}`);
  ok(`typen ${tag}: progressbar`, await p.evaluate(() => !!document.querySelector('[role="progressbar"][aria-valuemax]')));
  // bij laag scherm (toetsenbord): invoer zichtbaar na focus
  ok(`typen ${tag}: invoer in beeld`, await p.evaluate(() => { const r = document.getElementById("ans").getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }));
  await p.screenshot({ path: `${out}/typen-${tag}.png` });
  await p.evaluate(() => { answer("bad", "fout"); }); await wait(30); await checks(p, `fout ${tag}`);
  await p.screenshot({ path: `${out}/fout-${tag}.png`, fullPage: true });
  await p.evaluate(() => { next(); S.practice.streak = 0; answer("near-accent", "x"); }); await wait(30);
  await p.screenshot({ path: `${out}/bijna-${tag}.png`, fullPage: true });
  await p.evaluate(() => { S.practice.mode = "mc"; next(); }); await wait(30); await checks(p, `kiezen ${tag}`);
  await p.screenshot({ path: `${out}/kiezen-${tag}.png`, fullPage: true });
  await p.evaluate(() => { S.practice.mode = "flash"; next(); }); await wait(30);
  await p.evaluate(() => document.querySelector('[data-act="flip"]')?.click()); await wait(30); await checks(p, `flitsen ${tag}`);
  await p.screenshot({ path: `${out}/flitsen-${tag}.png`, fullPage: true });
  await p.evaluate(() => { S.practice.mode = "type"; while (S.view === "practice") { answer("good"); next(); } }); await wait(80);
  await checks(p, `eind ${tag}`);
  ok(`eind ${tag}: Punten deze ronde + Nog even oefenen`, await p.evaluate(() => document.body.innerText.includes("Punten deze ronde") && document.body.innerText.includes("Nog even oefenen")));
  await p.screenshot({ path: `${out}/eind-${tag}.png`, fullPage: true });
  // Tab-focus zichtbaar op de hoofdknop
  await p.focus('[data-act="practice-tricky"]');
  ok(`eind ${tag}: focusrand`, await p.evaluate(() => { const c = getComputedStyle(document.activeElement); return c.outlineStyle !== "none" && parseFloat(c.outlineWidth) >= 2 || c.boxShadow !== "none"; }));
  await p.close();
}
// negatieve punten in een rondje
{ const p = await page("pts=50", 390, 844, false);
  await p.evaluate(() => { S.sel.mode = "type"; render(); document.querySelector('[data-act="start"]').click(); });
  await p.evaluate(() => { while (S.view === "practice") { answer("bad"); next(); } }); await wait(50);
  ok("negatief: -punten getoond", await p.evaluate(() => /-\d+/.test(document.querySelector(".done-pts")?.innerText || "")), await p.evaluate(() => document.querySelector(".done-pts")?.innerText));
  await p.screenshot({ path: `${out}/eind-negatief.png`, fullPage: true });
  await p.close(); }
await b.close();
console.log(JSON.stringify({ totaal: results.length, fout: results.filter(r => !r.ok), errors }, null, 1));
