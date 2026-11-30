# App installeren en meldingen (v56)

Gebouwd door Claude op basis van v54 (30 november 2026). De fotoknop uit v55 zit hier **niet** in.

## Wat gebruikers zien
- **Uitnodiging bovenaan het startscherm** ("📲 Woordjespot als app"), alleen op een telefoon die de app nog niet op het beginscherm heeft, of als de browser installeren aanbiedt. "Niet nu" verbergt hem 30 dagen.
  - Android/Chrome: knop **📲 Installeer de app** (de installeerprompt van de browser). Zonder prompt: uitleg via menu ⋮.
  - iPhone/iPad: drie stappen (deelknop → Zet op beginscherm → Voeg toe); in Chrome/Firefox op iOS de tip om Safari te gebruiken.
- **Kaart "📲 App en meldingen"**: ouders bij Beheer → Instellingen, kindertelefoons onderaan het startscherm (inklapbaar).
  - Ouders: doel of samen-pot gehaald · kind klaar met oefenen (met score) · herinnering als er die dag nog niet geoefend is.
  - Kindertelefoon: nieuwe woordenlijst · herinnering om te oefenen.
  - Uur van de herinnering (15.00–20.00), en bij 2+ kinderen over welke kinderen. Knop "Stuur een testmelding".
  - iPhone: meldingen kunnen pas als de app op het beginscherm staat (iOS 16.4+); de kaart legt dat uit.
- Uitloggen of afmelden: dit toestel krijgt geen meldingen meer.
- Uitleg-wizard: ouderstap 4 verwijst naar de nieuwe stap 7 "App en meldingen"; stap 6 noemt de melding naast de mail; kinderstap 8 noemt de kaart onderaan. `TOUR_SEEN` niet verhoogd.

## Techniek
- `js/meldingen.js` (nieuw), `sw.js` (push + notificationclick), `manifest.webmanifest` (id, donkere achtergrond, categorieën), `icons/badge-96.png` (wit W-icoontje voor de Android-statusbalk), CSS-blok "v56" onderaan `app.css` (**ter visuele beoordeling door ChatGPT**).
- Database (`supabase/schema.sql`): tabellen `push_subs`, `push_keys`, `push_log`, `push_done`; kolommen `lists.push_due`/`push_sent` (+ trigger `lists_push`; `lists_bump_rev` verhoogt `rev` niet als alleen die kolommen veranderen); functies `push_public_key`, `push_save`, `push_mine`, `push_remove`, `push_test`, `practice_done` (app), `push_keys_get`, `push_keys_init`, `push_gone` (alleen service role), `push_dispatch`, `push_family`, `push_lists_due`, `push_remind` (intern); cron `woordjespot-push-lijsten` (elke 5 min) en `woordjespot-push-herinnering` (elk uur, minuut 1).
- Edge Function `supabase/functions/meldingen/index.ts` (npm:web-push). Geen handmatige geheimen: de functie maakt de VAPID-sleutels zelf aan en zet ze met haar eigen adres in `push_keys`; de database stuurt met pg_net een geheim (`push_keys.secret`) mee.

## Klaarzetten (per Supabase-project: eerst woordjespot-test, na akkoord woordjespot)
1. `supabase/schema.sql` uitvoeren (SQL Editor, of de GitHub Action zodra GitHub weer werkt).
2. Edge Function **meldingen** uitrollen met **Verify JWT uit** (Dashboard → Edge Functions → Deploy a new function → Via Editor: naam `meldingen`, inhoud van `index.ts`, en bij de instellingen "Enforce JWT verification" uitzetten). Of door Claude met de Supabase-koppeling.
3. Klaar. De eerste keer dat iemand meldingen aanzet, maakt de functie de sleutels aan.
Controle: `select * from push_log order by id desc limit 20;` en de antwoorden in `net._http_response`.

## Getest
`tests/push.sql` (database, PUSH OK), `tests/meldingen/test.ts` (Edge Function met echte versleuteling, MELDINGEN OK), `tests/harness/meldingen.mjs` 43/43. Regressie gelijk aan v54: bundels, autosave, lastig, oefenscherm, vak, vlag, dubbel 20/20, lijstkinderen, allesvinken, v46focus, geencode, oefenroutes; schermen zonder fouten.
Niet te testen zonder echte telefoon en online testsite: het echt binnenkomen van een melding op Android en iPhone.
