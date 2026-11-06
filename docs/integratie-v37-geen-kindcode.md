# v37 – geheime code per kind vervallen (Claude)

Verzoek van Noud (6 november 2026): de geheime code van 4 cijfers om op je naam in te loggen helemaal weghalen, voor alle gezinnen.

## Wat er veranderd is
- **Database** (`supabase/schema.sql`): `can_practice` laat een toestel met de gezinscode voor alle kinderen van het eigen gezin oefenen (niet voor een ander gezin, niet als het gezin uit staat). `kid_unlock`, `kid_lock`, `kids_with_pin`, `reset_kid_pin`, `kid_pins` en `device_code_locks` blijven staan voor oudere app-versies, maar de app gebruikt ze niet meer.
- **`js/basis.js`**: `isOpen()` is voor een gezinstoestel altijd waar; codevenster, aftelklok (`wp-codelock`), `locking` en `S.hasPin` weg. `lockKid()` wist alleen nog `wp-open`.
- **`js/acties.js`**: `pick-kid` opent het kind meteen; `reset-kid-pin`, `submitKidCode` en de input-luisteraar weg.
- **`js/schermen.js`**: venster `kidcode` weg, geen 🔒 op de kindkaarten, teksten op welkom, aansluiten en home zonder code.
- **`js/beheer.js`**: blok "Geheime code van …" bij Kinderen weg; telefoons tonen "Gezinscode · voor alle kinderen"; uitleg bij de gezinscode ingekort.
- **`js/uitleg.js`**: kindstap 8 wordt "Klaar met oefenen" (naam tikken, ← Terug, volgende keer vanzelf open); ouder-welkom en ouderstap 4 zonder geheime code. `TOUR_SEEN` niet verhoogd. Het voorbeeld in kindstap 8 heeft `style="color:var(--ink)"` omdat `.kid-playful` de tekst wit maakt; ChatGPT mag dat netter in `app.css` oplossen.
- Versie 37 (v36 is gereserveerd door PR #11).

## Getest
- Lokale PostgreSQL: `can_practice` = waar voor eigen kinderen, onwaar voor een ander gezin en bij gezin uit; `save_answers` slaat op zonder code, weigert een kind van een ander gezin.
- `schermen.mjs`: oefenroutes (alle oefenvormen × richtingen) geven dezelfde punten als `main`; geen JavaScript-fouten.
- `geencode.mjs`: alle punten in orde, geen JavaScript-fouten.
