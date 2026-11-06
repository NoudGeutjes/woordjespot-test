# v32: integratie automatisch inloggen en toestelblokkade (Claude)
Datum: 6 november 2026
Branch: `integration/mobiel-kindscherm-help-v32`, gebaseerd op de visuele commit `dd3d670` (PR #5).
Overgenomen bestanden van ChatGPT: `app.css`, `js/schermen.js`, `js/uitleg.js`, `index.html`, `sw.js`, `DESIGN.md`, `docs/mobiele-review-kindscherm-v32.md` (ongewijzigd behalve wat hieronder staat).

## Wat werkt nu
- **Bestaande code**: na precies 4 cijfers (typen of plakken) één poging, zonder OK-knop. Minder cijfers of letters: geen poging. Voorloopnul blijft gewoon een teken (`0123`).
- **Tijdens controleren**: veld uit, "Code controleren…". Een tweede input-event of Enter verstuurt niets extra. Een laat antwoord wordt genegeerd als het venster dicht is of een ander kind gekozen is.
- **Fout**: veld leeg, focus terug, "Die code klopt niet. Probeer het nog eens."
- **Blokkade per toestelsessie**: 5 foute codes = 5 minuten, voor alle kinderen op dat toestel; veld uit en aftelklok "Te vaak een foute code. Probeer het over 4:59 opnieuw." Annuleer blijft. Na afloop gaat het veld vanzelf weer open; een goede code zet de teller op 0. Andere toestellen en de ouder blijven werken.
- **Server bewaakt het** (`kid_unlock`, nieuwe tabel `device_code_locks` per `auth.uid()`): herladen, venster sluiten/openen, ander kind kiezen en zelfs afmelden + opnieuw aansluiten wissen de blokkade niet. De app onthoudt de eindtijd alleen voor de aftelklok (localStorage `wp-codelock`).
- **Vangnet per kind** over toestellen heen (bijv. als iemand steeds een nieuwe anonieme sessie maakt): 10 foute codes voor hetzelfde kind = dat kind 15 minuten op slot (was: 5 fout = 15 minuten). Zelfde melding met aftelklok.
- **Netwerkfout**: "Geen verbinding. Probeer het nog eens."; telt niet mee.
- **Nieuwe code kiezen**: ongewijzigd, twee velden en Bewaar (geen automatische verzending).
- Ouderpincode voor prijzen: ongewijzigd.

## Antwoorden van `kid_unlock`
`{ok:true}` · `{error:'NEW'}` · `{error:'HAS'}` · `{error:'CODE', attempts_remaining}` · `{error:'LOCKED', retry_after (seconden), locked_until, scope:'device'|'kid'}` · `{error:'Een code is 4 cijfers'}`.

## Bestanden
- `supabase/schema.sql`: tabel `device_code_locks` (RLS aan, geen policies, ingetrokken voor anon/authenticated), nieuwe `kid_unlock`. Herhaalbaar.
- `js/acties.js`: `submitKidCode()` en input-luisteraar.
- `js/basis.js`: `codeLockLeft`, `setCodeLock`, `tickCodeLock`, `fmtWait`.
- `js/schermen.js`: codevenster (`modalHtml`, type `kidcode`): geen OK-knop bij een bestaande code, statusregel met `aria-live`.
- `js/uitleg.js`: kindstap 8 en ouderstap 4 noemen automatisch inloggen, 5 minuten per telefoon en (ouder) 10 fout = 15 minuten per kind. `TOUR_SEEN` niet verhoogd.
- `tests/kidcode.sql`: databasetest (25 gevallen) voor een lokale nep-Supabase.

## Getest
- Database (lokale PostgreSQL 16 met nep-Supabase): schema twee keer achter elkaar geladen; 25 gevallen geslaagd (NEW/HAS, voorloopnul, formaatfout telt niet, 4× CODE met resterende pogingen, 5e = LOCKED 300 s, goede code en ander kind tijdens slot geblokkeerd, ander toestel en ouder werken, afmelden + opnieuw aansluiten houdt slot, na afloop weer 5 pogingen, goede code reset, vangnet 10 fout = kind 15 min, tabel niet direct leesbaar).
- App (headless Chrome, echte bestanden, nep-server): 3 cijfers = geen poging; 4e cijfer = 1 poging + "Code controleren…"; fout = leeg + focus; letters = geen poging; plakken; voorloopnul + Enter = 1 poging; laat antwoord na sluiten genegeerd; netwerkfout; 5 fout = slot met aftelklok, ook bij ander kind en na herladen (zonder serveraanroep); slot loopt af → veld open → goede code werkt; nieuwe code via Bewaar.
- Rest van v32: syntax, 3 oefenvormen × 3 richtingen = zelfde punten als v30, 320/390 px licht/donker, alle uitlegstappen, geen JavaScript-fouten.
- Niet getest tegen de echte testdatabase: dat kan pas na samenvoegen in `main` van `woordjespot-test` (dan draait de GitHub Action het schema).

## Voor ChatGPT (visueel, niet aangepast)
- De knop "← Terug" in de nieuwe bovenbalk breekt op 320 en 390 px over twee regels (pijl boven "Terug").
- Op 320 px komt "punten" onder het puntentotaal te staan; mag, maar bekijk of dat zo bedoeld is.
- Codevenster: de OK-knop is weg bij een bestaande code; alleen Annuleer blijft (volle breedte).
