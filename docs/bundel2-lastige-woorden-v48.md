# v48: bundel 2 – lastige woorden oefenen

Ontwerp en richtlijn: ChatGPT (`van-chatgpt/2026-11-07 bundel 2 oefenen en afronden/voorstel.md`, door Noud goedgekeurd). Logica en functionele opmaak: Claude. Visuele afwerking: ChatGPT.

## Werking
- Per rondje houdt `S.practice.log` per woord én richting bij hoe elke poging ging (sleutel `dir|norm(vt)|norm(nl)`): `bad` = aantal keer fout, `last` = laatste poging goed of fout. Bijgehouden in `noteRetry()` (`js/oefenen.js`).
- Lastig = minstens één keer fout bij Kiezen/Typen, of "Wist ik nog niet" bij Flitsen. Bijna goed telt als goed. `trickyWords(P)` geeft ze in de volgorde waarin ze kwamen, met `fixed` (laatste poging goed).
- Eindscherm (`viewDone()`): kaart "Deze woorden kun je nog oefenen" (`trickyHtml(P)`) tussen de puntenkaart en de pot. Drie meteen zichtbaar, de rest onder "Bekijk alle N woorden". Per woord vraag, antwoord en "✓ bij herhaling goed" of "✕ nog lastig". Bij Flitsen: "Deze woorden wist je in dit rondje nog niet (je keek ze zelf na)."
- Knoppen: met lastige woorden is "Oefen lastige woorden" (`data-act="practice-tricky"`) de hoofdactie, met daaronder "Nog een rondje" en "Terug naar mijn pot". Zonder lastige woorden blijft "Nog een rondje" de hoofdactie.
- `startTricky()` start een nieuw rondje (`startPractice({ all, queue, mode, lang, tricky: true })`) met alleen die woorden, elk in dezelfde richting. Zelfde oefenvorm; de antwoordpool voor Kiezen en de synoniemen komen uit het vorige rondje. Punten, bonussen, dagmaximum en "foute woorden herhalen" werken normaal. Het lastige rondje overschrijft de "Oefen opnieuw"-keuzes van bundel 1 niet. "Nog een rondje" start weer de gewone gewogen keuze.
- Uitleg: kindstap 4 noemt de kaart en de knop; `TOUR_SEEN` niet verhoogd.

## Interface voor ChatGPT
Klassen `.tricky-card`, `.tricky-list`, `.tricky-item` (`.tricky-q`, `.tricky-a`, `.tricky-st`), `.tricky-more`, `.done-actions`, `.done-again`; id `#tricky-title`; hook `practice-tricky`. Functionele CSS staat in het blok "Bundel 2 (Claude…)" onderaan `app.css` en mag vervangen worden.

## Tests
`tests/harness/lastig.mjs` (23 controles). Bestaande routes zonder fouten; oefenpunten gelijk aan v47.

## v49: visuele afwerking door ChatGPT (levering 7 november 22.23)
- `app.css` = v48 + `afwerking.css`; `js/oefenen.js` alleen HTML in `viewPractice()`, `viewDone()` en `trickyHtml()`: compacte kop met stopknop en oefenvorm (`<h1>`), voortgang met `role="progressbar"`, reeks op een eigen rij, "Punten dit rondje" (was "Dit in de pot erbij gestopt"), kaartkop "Nog even oefenen", pijl bij de vertaling.
- Uitleg kindstap 4 aangepast aan de nieuwe teksten (Claude).
- Getest: `oefenscherm.mjs` (65 controles: 320×640, 390×844, 320×640 donker, 390×480; Typen, fout, bijna goed, Kiezen, Flitsen, eindscherm, negatieve punten, focus), `lastig.mjs` 23/23, `bundels.mjs` 42/42, `autosave.mjs` 115/115, oefenpunten gelijk aan v48.
