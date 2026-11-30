# Automatisch opslaan in de lijsteditor (v46)

Opdracht: bericht "akkoord Noud automatisch opslaan woordenlijsten" (ChatGPT, 7 november 2026). Functioneel: Claude. Visuele beoordeling: ChatGPT.
Opnieuw gebouwd op 7 november (avond) op `basis/woordjespot-test-v45.zip`, omdat de eerste v46-zip van die middag zoek was.

## Bestanden
- nieuw `js/lijstopslag.js` (tussen `beheer.js` en `acties.js`; ook in `SHELL` van `sw.js`): concepten, opslagroute, statusbalk, herstel.
- `js/beheer.js`: `openEdit()` → `startEdit(makeEdit())`; `viewEdit()` zonder Opslaan-knop, met `#edit-actions` en `.edit-foot` (statusbalk); plaktekst uit het concept; "Concept teruggezet"; concepten bij Woordenlijsten (`draftsHtml()`) en een melding bij Kinderen (`draftsNoticeHtml()`).
- `js/acties.js`: `save-list` en `saveList()` vervallen; nieuwe acties `save-retry`, `save-lang`, `keep-lang`, `conflict-mine`, `conflict-theirs`, `conflict-new`, `draft-open`, `draft-discard`, `draft-discard-cur`; `del-list` stopt eerst het opslaan; `logout()` roept `stopAutosave()` aan.
- `js/schermen.js`: `render()` roept `leaveEdit()` aan als de editor verdwijnt.
- `js/uitleg.js`: ouderstap 2 noemt het vanzelf opslaan.
- `app.css`: blok "v46 (Claude)" onderaan (`.savebar`, `.edit-foot`, `.sr-only`, `.drafts-card`).
- `supabase/schema.sql`: kolom `lists.rev` + trigger `lists_rev` (`lists_bump_rev()`); los ook als `v46-database.sql`.

## Werking
- Elke wijziging: concept in `localStorage["wp-drafts"]`, sleutel `<user-id>:<gezin-id>:<lijst-id>` (ook halve rijen en nog niet toegevoegde plaktekst). Nooit zichtbaar of verstuurd onder een ander account of gezin.
- 800 ms na de laatste wijziging: geldige versie naar de server. Eén verzoek per lijst tegelijk; daarna de nieuwste. "Opgeslagen" pas als de nieuwste versie bevestigd is.
- Geldig = ≥ 1 compleet woordpaar, geen half ingevulde rij, een kind aangevinkt (als er kinderen zijn), geen open vak-vraag. Anders: "Concept op dit apparaat · <wat ontbreekt>", de server houdt de laatste geldige versie. Lege rijen tellen niet.
- Nieuwe lijst: id (uuid) bij het openen. Eerste keer insert met dat id; 23505 (bestond al) → bijwerken. Nooit een dubbele of lege lijst.
- Bijwerken met `.eq("rev", <laatst gezien>)`; raakt dat niets: verwijderd elders ("Opslaan als nieuwe lijst"), ergens anders aangepast ("Mijn versie opslaan" / "Andere versie laden"), of geen rechten. Zonder `rev`-kolom (42703) werkt het zonder conflictcontrole.
- Vak-vraag in de balk: "Opslaan als Duits" / "Frans klopt" (vervangt het venster uit v40).
- Verlaten (Terug, Beheer, ander scherm) of app naar de achtergrond: concept staat al op het apparaat, geldige wijziging gaat meteen. Terugkomen: "Nog niet opgeslagen" bij Woordenlijsten (Verder / Weggooien) en een melding bij Kinderen.
- Offline: "Geen verbinding · concept op dit apparaat" + Opnieuw proberen; bij het `online`-event vanzelf opnieuw. Serverfout: "Opslaan mislukt" + Opnieuw proberen. Geen rechten: aparte melding. Lokaal bewaren mislukt: "Nog niet opgeslagen. Houd dit scherm open." + vertrekwaarschuwing.
- Uitloggen of ander account: alles stopt, niets wordt verstuurd. Verwijderen / concept weggooien: eerst timer stoppen en een lopend verzoek afwachten.
- Schermlezer: `#save-live` (`aria-live="polite"`) verandert alleen bij een andere melding, niet bij elke toets of bij "Opslaan…".

## Tests
`tests/harness/autosave.mjs` (115 controles), aangepast: `vak.mjs`, `lijstkinderen.mjs`, `allesvinken.mjs`; `fake-supabase.js` kent `rev`, `FAKE_DELAY`, `FAKE_OFFLINE`, `FAKE_FAIL`, `FAKE_DENY`, `FAKE_LOSE_ONCE`, `?norev=1`, 23505.

## Voor ChatGPT (visueel)
Beoordelen: `.savebar` (data-st ok/busy/draft/bad/muted), "Terug naar lijsten" + "Lijst verwijderen"/"Concept weggooien", kaart "Nog niet opgeslagen", melding bij Kinderen. Bij offline/conflict is de balk op 320 px 120–175 px hoog en schuift mee over de inhoud. Met het mobiele toetsenbord nog niet op een echte telefoon geprobeerd. Alleen `app.css` (blok onderaan) en desgewenst de HTML in `editStatusInner()`, `editActionsInner()`, `draftsHtml()`, `draftsNoticeHtml()` in `js/lijstopslag.js`. Hooks laten staan: `save-retry`, `save-lang`, `keep-lang`, `conflict-mine`, `conflict-theirs`, `conflict-new`, `draft-open`, `draft-discard`, `draft-discard-cur`, `#save-status`, `#save-live`, `#edit-actions`, `#drafts`.
