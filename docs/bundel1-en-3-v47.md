# v47: bundel 1 (rest) en bundel 3 (ouderoverzicht)

Visueel en grotendeels gebouwd door ChatGPT (leveringen 7 november 21.22 en 21.25); integratie en tests door Claude.

## Bundel 1 – kindscherm
- Snelstartkaart: "Oefen opnieuw" (laatst gestarte vak, lijsten, oefenvorm en richting, per account/gezin/kind in localStorage `wp-last-practice-…`) en "Andere woordjes kiezen".
- Alles kiezen / Alles wissen bij de lijstkeuze, "X lijsten gekozen · Y unieke woorden", startknop "Start rondje · 10 van Y woorden".
- Bestanden: `js/schermen.js`, `js/acties.js`, `js/uitleg.js` (kindstap 1) van ChatGPT ongewijzigd overgenomen; CSS-blok "Bundel 1" in `app.css`.

## Bundel 3 – Beheer → Kinderen en Woordenlijsten
- Per kind: vakken, actieve lijsten, laatst geregistreerd geoefend (uit `timeDays`), knoppen "+ Woordenlijst" en "Lijsten bekijken".
- Gegevens en beloning (inclusief kleur/plaatje en punten) in een inklapbaar blok `details.kid-beheer`; staat open zolang er iets niet is opgeslagen.
- Woordenlijsten: filter per kind (`S.parentListKid`), "Alle kinderen tonen", lege melding.
- Code: `parentKidLists`, `parentKidLastDay`, `parentKidSummaryHtml`, `parentListMatches`, `parentListFilterHtml`, `parentOverviewAction` onderaan `js/beheer.js`; hook in de klikafhandeling van `js/acties.js`; ouderstap 1 van de uitleg.

## Aanpassingen bij integratie (Claude)
- "+ Woordenlijst": `makeEdit(null, { lang })` zou als scanner-import tellen (melding "vanuit de scanner" en meteen opslaan). Nu: `S.newLang = lang; makeEdit(null)`.
- Kop "Ga verder met jouw woordjes" was wit op lichtgrijs (regel `.kid-playful>.stack-lg>section>h3`); nu donker.

## Tests
`tests/harness/bundels.mjs` (42 controles), `autosave.mjs` (115), `vak.mjs`/`lijstkinderen.mjs` gelijk aan v46, `allesvinken.mjs`, `vlag.mjs`, `geencode.mjs`, `v46focus.mjs`; oefenpunten gelijk aan v46.
