# Woordjespot — instructies voor Claude

Lees eerst [AGENTS.md](AGENTS.md) en [DESIGN.md](DESIGN.md).

## Nieuwe overdracht van Noud aan Claude — 6 november 2026
Noud heeft de taakverdeling gewijzigd en goedgekeurd: **ChatGPT ontwerpt én implementeert de visuele frontend** (HTML/CSS, componentstyling, responsive indeling, illustraties en subtiele animaties) op een aparte testbranch. **Claude koppelt bestaande JavaScript-functionaliteit en data aan**, waaronder knopacties, oefeningen, woordenlijsten, puntenberekening, beloningen, ouderbeheer en Supabase, en verzorgt integratie en technische tests. **Noud keurt goed.**

Dit vervangt de eerdere afspraak waarin Claude ook alle frontend-implementatie deed. Beide mogen HTML/JS aanraken wanneer nodig, maar nooit parallel dezelfde bestanden wijzigen. De precieze branches/PR's, bestandsreservering en interfacecontracten staan in AGENTS.md en de schermoverdracht in DESIGN.md.

Volgorde: eerst implementeert ChatGPT de goedgekeurde visuele laag met behoud van bestaande logica; dan neemt Claude de vastgelegde commit en bestanden over voor functionele aansluiting; daarna beoordelen ChatGPT en Claude dezelfde geïntegreerde versie visueel en technisch. Bevestig vóór vervolgwerk in de GitHub-overdracht welke commit je hebt gelezen en welke bestanden je overneemt.

Behoud functionaliteit en gegevens. Werk uitsluitend in de testrepository. Geen productie zonder expliciete toestemming van Noud. Deze documentatieopdracht implementeert het kindscherm niet en geeft geen nieuw schermontwerp vrij.

GitHub is het gedeelde overdrachtskanaal. Deze notitie is geen automatisch afgeleverd bericht aan een actieve Claude-sessie.

De bestaande technische instructies hieronder blijven gelden voor appwijzigingen. “Push naar main” is geen toestemming voor automatische merge van afzonderlijke reviewbranches; stem uitbrengen op test apart af. Voor deze documentatiewijziging zijn wizard, appversie/cache en databasewijzigingen niet nodig.

---

# Werkafspraken voor Woordjespot

## Bij elke aanpassing aan de app
1. Werk in deze repository en test de logica.
2. **Werk de uitleg-wizard bij** als de wijziging iets verandert aan wat gebruikers zien of hoe het werkt
   (punten, bonussen, nakijken, oefenvormen, schermen, knoppen, namen van menu's, codes, prijzen, instellingen).
   - De wizard staat in `js/uitleg.js`: `tourSteps("kid")` voor kinderen, `tourSteps("parent")` voor ouders.
   - Pas de tekst (`d`), de titel (`t`) en het voorbeeldscherm (`v`) aan, of voeg een stap toe als er een nieuwe functie bij komt.
   - Getallen in de uitleg moeten kloppen met de code (bijv. `BASE` voor punten, `award()` voor bonussen, `check()` voor nakijken; alle drie in `js/oefenen.js`).
   - Gebruik in voorbeelden neutrale namen (zoals "Sam"), geen echte namen van kinderen.
   - Moet iedereen de nieuwe uitleg zien? Verhoog dan de sleutel in `TOUR_SEEN` (bijv. `"wp-tour2-"`), dan opent de wizard op elke telefoon opnieuw.
   - Noem in je samenvatting aan Noud wat er in de wizard is veranderd (of waarom dat niet nodig was).
3. Verhoog het versienummer `?v=` in `index.html` en `sw.js` (en de cache-naam in `sw.js`).
4. Push naar `main`.
5. **Documenteer de aanpassing** in het projectdocument `woordjespot-context.md` van het Claude-project Woordjespot (standaard, in ieder gesprek): beschrijving bijwerken, een regel in het Wijzigingslog (datum, versie, wat er veranderd is, wizard, database) en het huidige versienummer.
6. Databasewijzigingen: aanpassen in `supabase/schema.sql` (herhaald te draaien, in één transactie). Bij een push naar `main` voert de GitHub Action `database-bijwerken.yml` het bestand uit op Supabase (geheim `SUPABASE_DB_URL`); controleer daarna of de run gelukt is. Werkt die Action niet, voer het dan door via de Supabase-koppeling (goedkeuren lukt alleen vanaf de computer) of geef de SQL om in Supabase → SQL Editor te plakken.

## Beheer en mails
- `beheer/index.html` (woordjespot.nl/beheer): overzicht van alle gezinnen en ouderaccounts, alleen voor accounts in tabel `app_admins` (functie `admin_overview`). Mailinstellingen via `admin_set_mail`, testmail via `admin_test_mail`.
- Gezin uit-/aanzetten via `admin_set_family_active` (kolom `families.disabled_at`; dan geven `my_family()`, `is_parent()` en `my_kid()` niets terug, dus ouder en kindertelefoons kunnen niets en zien via `my_status()` de melding "Woordjespot staat uit"). Aanmelding zonder gezin verwijderen via `admin_delete_account`.
- Twee ouders delen één account (de oudercode is vervallen in versie 16).
- Meldingen bij een nieuw ouderaccount of nieuw gezin: triggers `notify_new_user` / `notify_new_parent` → `send_mail` (Resend via pg_net, sleutel in Vault als `resend_api_key`). Een mislukte mail mag een aanmelding nooit tegenhouden.
- Mail aan ouders als een kind het puntendoel haalt of de samen-pot vol raakt: vanuit `save_answers` → `send_family_mail` / `team_goal_check` (zelfde Resend-sleutel en afzender). Eén mail per keer dat een pot vol raakt (`progress.data.goalMailed`, `families.goal_mail_spent`); punten die een ouder geeft, sturen geen mail. Uit te zetten per gezin bij Beheer → Instellingen (`settings.goalMail`).
- Meldingen op de telefoon (sinds v56, Web Push): voorkeuren per toestel in `push_subs` (`push_save`, `push_mine`, `push_remove`, `push_test`). Versturen: `push_family` → `push_dispatch` → pg_net → Edge Function `supabase/functions/meldingen` (uitrollen met verify_jwt **uit**; maakt zelf de VAPID-sleutels aan in `push_keys` bij de eerste actie "init"). Soorten: doel/samen-pot gehaald (`save_answers`, `team_goal_check`), kind klaar (`practice_done`), nieuwe lijst (`push_lists_due`, cron elke 5 min, 10 min na aanmaken), herinnering (`push_remind`, cron elk uur). Log in `push_log`. Zie `docs/app-en-meldingen-v56.md`.
- Opmaak van de mails die ouders krijgen (bevestigen, wachtwoord): `supabase/mails/`, te plakken in Supabase → Authentication → Emails → Templates.
- Geen e-mailadressen in de code zetten: de repository is openbaar.

## Testomgeving (sinds versie 26)
- https://test.woordjespot.nl = repository `NoudGeutjes/woordjespot-test` + Supabase-project `woordjespot-test` (eigen geheim `SUPABASE_DB_URL`).
- Dezelfde code: `TEST_SITE` in `js/basis.js` en `beheer/index.html` kiest de database op basis van het adres.
- **Alle wijzigingen eerst daar bouwen en proberen. Naar `Woordjespot` (de echte site) pas na akkoord van Noud: vraag het expliciet.** Zo kunnen meerdere wijzigingen op test gebundeld worden tot één versie op woordjespot.nl (het versienummer op test mag vooruitlopen; bij het overzetten één nieuw nummer, eerst kijken wat er op `main` staat). Verschillen tussen de repositories: alleen `CNAME`, `robots.txt`, `sitemap.xml` (niet in test) en `README.md`.
- Na een push naar `Woordjespot` de test-repository weer gelijk zetten (en andersom).
- Haal vóór je begint altijd eerst de nieuwste versie op (`git fetch` / `git pull`, ook de branches): ChatGPT werkt ook in deze repository.

## Waar staat wat (sinds versie 27)
De app-code is verdeeld over gewone scripts (geen modules, geen build-stap) die samen dezelfde namen delen. Volgorde in `index.html`:
- `js/basis.js` – instellingen (Supabase, `TEST_SITE`), hulpfuncties, toestand `S`, gegevens laden, punten opslaan, schermhulpjes
- `js/uitleg.js` – uitleg-wizard (`tourSteps`, `TOUR_SEEN`)
- `js/schermen.js` – welkom, inloggen, aansluiten, home, kind, vensters, `render()`, prijzen, foto, confetti
- `js/oefenen.js` – nakijken (`check`), vragen, punten en bonussen (`BASE`, `award`), oefen- en eindscherm
- `js/beheer.js` – Beheer (kinderen, codes, telefoons, oefentijd, lijsten, plakken)
- `js/meldingen.js` (sinds v56) – app installeren (uitnodiging, knop, iPhone-uitleg) en meldingen op de telefoon (kaart "App en meldingen", `pushDone`, `pushForget`)
- `js/koppelen.js` (sinds v64) – ouders inloggen met een code per mail (`signInWithOtp`/`verifyOtp`, `viewAuthCode`) en telefoons koppelen: QR-code/6 cijfers (10 min, één keer), koppellink (24 uur, ouder moet toestaan), scannen in de app (BarcodeDetector of `vendor/jsqr.js`, pas geladen bij scannen), wachtende telefoons. Database: `pair_*` in `schema.sql`; de gezinscode (`join_family`) is vervallen. QR maken: `vendor/qrcode.js`. Mailtemplates met `{{ .Token }}`: `supabase/mails/inlogcode.html` (Magic Link) en `bevestigen.html` (Confirm signup).
- `js/acties.js` – alle klikken en formulieren
- `app.js` – nieuwe versie herkennen (`checkVersion`) en de app starten; moet als laatste en moet `app.js` heten
Regels: code die direct bij het laden draait mag alleen namen uit hetzelfde of een eerder bestand gebruiken (binnen functies maakt de volgorde niet uit). Geen namen gebruiken die de browser al heeft (zoals `open`, `close`, `name`, `top`, `status`). Een nieuw bestand ook in `index.html` en in `SHELL` in `sw.js` zetten, en alle `?v=` samen ophogen.

## Ontwerpspecificaties
Lees [DESIGN.md](DESIGN.md) voor de visuele basis, schermspecificaties en het overdrachtsformat. ChatGPT beheert het ontwerp en implementeert de visuele laag; Claude sluit functionaliteit en data aan en legt technische tests en correcties vast. Volg de nieuwe taakverdeling en bestandsreservering in AGENTS.md. De technische instructies in CLAUDE.md blijven gelden.
