# Definitieve ontwerpoverdracht — 6 november 2026

## Status en volgorde
Alle hieronder genoemde schermontwerpen zijn door Noud in de huidige Codex-chat beoordeeld en goedgekeurd. Dit is een bundeling van die ontwerpen, geen geïntegreerde app en geen resultaatakkoord op test. Referentiegesprek: [Visuele review PR 3](chatgpt-conversation://6aedd96d-9e90-83ed-b6d8-c2584c34a00d); de latere goedkeuringen staan in de huidige voortgezette chat. De samengevoegde bronafspraak hieronder gaat vóór oudere losse voorbeelden en PR #8.

Basis: testrepository `NoudGeutjes/woordjespot-test`, main `4ad91c1e07bad82593d1839970b33c8773b26e43` (v38). PR #11 met gedempt blauw en warm lichtgrijs is samengevoegd. De kindcode is inmiddels vervallen; oudere opdrachten over vier cijfers en blokkeren per telefoon zijn daardoor achterhaald. Niet opnieuw invoeren. De ouder-PIN voor beloningen en bestaande gezinsaansluiting blijven behouden.

**Aan zet:** ChatGPT voor de visuele app-implementatie in opeenvolgende schermgroepen. Claude verzorgt daarna functionaliteit, integratie en technische tests op een expliciet vrijgegeven appcommit. Deze docs-PR draagt alleen referentiebestanden over: geen appbestanden gereserveerd of vrijgegeven, geen appimplementatieclaim. Claude: bevestig de gelezen overdrachtscommit; wacht voor appintegratie op de volgende concrete commit/bestandsreservering van ChatGPT. Claude bevestigde al ontvangst van de eerdere #8/#11-afspraken op [PR #8](https://github.com/NoudGeutjes/woordjespot-test/pull/8#issuecomment-6689704778); dat bevestigt geen ontvangst van deze nieuwe bundel.

Alleen testomgeving: https://test.woordjespot.nl (ook /beheer daar). Geen productie, automatische merge, uitrol of databasewijziging.

## Definitieve visuele regels
| Onderdeel | Vastgesteld |
| --- | --- |
| Logo | Bestaand kleurrijk `icons/logo.png` exact behouden |
| Achtergrond | `#171C2D`, vast taalpatroon uit `icons/taalpatroon.svg`; volle/dichtere v33-achtergrond uit de andere ontwerpchat |
| Geselecteerd | Gedempt blauw `#4D6494`, lichte tekst `#E4E7ED` |
| Kaart / invoer | Warm lichtgrijs `#D6D5D1`, tekst `#252838`, secundair `#555968` |
| Rand | `#94A4C2` |
| Accent / hoofdactie | Lime `#D6F45B` |
| Letters | Bricolage Grotesque voor koppen; Atkinson Hyperlegible voor tekst |
| Diepte | Zacht bovenlicht, subtiele schaduwen, geen harde gloed |

Berekend tekstcontrast: geselecteerd 4,75:1; donkere kaarttekst 9,93:1; secundaire kaarttekst 4,74:1. Controleer werkelijk gerenderde combinaties opnieuw bij integratie, inclusief focus en disabled. Persoonlijke kindkleuren blijven accentkleuren; de algemene selectie wordt niet paars. In de kleurvergelijker zijn petrol en het oude blauw uitsluitend vergelijkingsopties, geen tweede goedgekeurd thema.

Woordenlijsten kleuren bij selectie volledig mee, zoals oefenvormen, met lichte tekst én vinkje. Meerdere lijsten blijven tegelijk kiesbaar. Niet omzetten naar radioselectie. Eén limegroene **Beheer** rechtsboven in ouder-/beheerpagina's; geen tweede neon kopje eronder. Geen slotjes of geheime code per kind. Eindschermtekst exact: **Dit in de pot erbij gestopt**.

## Schermregister en goedkeuringen
Iedere rij verwijst naar de concrete bron in deze bundel. Akkoorden zijn ontwerpgoedkeuringen uit de huidige chat, geen bewijs van werkende data of goedgekeurde testuitrol.

| Scherm / bron | Akkoord Noud / definitieve richting | Appbestanden |
| --- | --- | --- |
| [Welkom en toegang](ontwerpen-2026-11-06/woordjespot-toegang.html) | ‘ja goed plan’, ‘super!!!!’; kleinere overgang naar kindthema, logo behouden | app.css, js/schermen.js |
| [Wie gaat er oefenen?](ontwerpen-2026-11-06/woordjespot-wie-oefent.html) | ‘perfect’; expliciet ‘slotjes gaan eruit per kind dat zit in v37’ | app.css, js/schermen.js |
| [Oefenen](ontwerpen-2026-11-06/woordjespot-oefenen.html) | ‘helemaal goed zo’; compactere Kiezen/Typen/Flitsen, minder lege ruimte | app.css, js/oefenen.js |
| [Woordenlijsten kiezen](ontwerpen-2026-11-06/woordjespot-lijstkeuze.html) | ‘net zo maken als de oefenvorm ... meerdere kiezen is mogelijk’ | app.css, js/schermen.js |
| [Kleuren](ontwerpen-2026-11-06/woordjespot-zachtere-kleuren.html) | ‘Het wit is nog iets te wit ... geen fan van paars ... blauwer’, daarna ‘ja mooi!!’ | app.css |
| [Moodboard](ontwerpen-2026-11-06/woordjespot-moodboard.html) | Themaoverzicht bij vastgestelde kleuren, logo en nieuwe achtergrond uit andere chat | bestaande assets behouden |
| [Rondje klaar](ontwerpen-2026-11-06/woordjespot-rondje-klaar.html) | ‘dit rondje verdiend, aanpassen naar dit in de pot erbij gestopt. verder top’, daarna ‘perfect’ | app.css, js/oefenen.js |
| [Kinderen en beloningen](ontwerpen-2026-11-06/woordjespot-kinderen-beloningen.html) | ‘perfect’; kindkaarten, doel/beloning en minder prominente extra instellingen | app.css, js/beheer.js |
| [Lijsten beheren](ontwerpen-2026-11-06/woordjespot-lijsten-beheren.html) | ‘ja perfect!’ na lime Beheer rechtsboven en dubbele titel weg | app.css, js/beheer.js |
| [Instellingen](ontwerpen-2026-11-06/woordjespot-instellingen.html) | ‘Perfect!’; dezelfde ouderstijl | app.css, js/beheer.js |
| [Afzonderlijk beheerportaal](ontwerpen-2026-11-06/woordjespot-beheerportaal.html) | ‘En de woordjespot.nl/beheer’, daarna ‘perfect!’; alleen bouwen/testen op test-/beheer | beheer/index.html |
| [Help en meldingen](ontwerpen-2026-11-06/woordjespot-help-en-meldingen.html) | ‘Perfect!’; uitleg, laden, lege lijst, fout en herstel in dezelfde stijl | app.css, js/uitleg.js, relevante renderfuncties |

Herstel- en aanmeldschetsen binnen toegang geven alleen de visuele richting. Geen nieuwe authenticatiestroom of nieuwe veiligheidsregels goedgekeurd door een klik in een demo. De nieuwere afzonderlijke kindkeuze en helpbronnen gaan voor oudere ingebedde varianten in toegang.

## Referentiebestanden en normalisatie
HTML-bestanden zijn interactieve ontwerpfragmenten uit de chat, geen zelfstandig gebouwde appschermen. Ze kunnen afhankelijk zijn van de oorspronkelijke visualisatiehost (Lucide/Tweak/window.openai). Demoacties wijzigen uitsluitend voorbeeldtoestand; geen Supabase-aanroepen aansluiten door de prototypescriptjes te kopiëren. Gebruik deze bronnen als visuele referentie en bouw binnen de bestaande renderfuncties.

Voor deze bundel zijn uitsluitend referentiekopieën genormaliseerd:
- Ingebedde logo-/patroondata verwijzen naar bestaande repository-assets via relatieve paden. Originele assets niet gewijzigd.
- Oudere toegang/oefenen/lijstkeuze gebruiken nu de vastgestelde gedempte basis in plaats van fel blauw/wit/paars. De tokentabel en het moodboard blijven leidend voor de volledige appuitwerking.
- Kind-PIN en vergeten-kindcodepanelen plus de PIN-invoeractie zijn uit toegang verwijderd; kindkeuze gaat direct door. Gebruik de nieuwere afzonderlijke kindkeuze voor de definitieve indeling.
- Ouderlabel bij kinderen/beloningen is Beheer in lime.
- De oorspronkelijke lokale ontwerpen zijn niet overschreven. Manifest bevat bron- en verpakte SHA256 ter herleidbaarheid.

Geen nieuwe browserscreenshots in deze bundel. Alle twaalf inline scripts zijn op JavaScript-syntaxis gecontroleerd. Mobiele layout, runtime en toegankelijkheid van de uiteindelijke app zijn nog niet opnieuw gevalideerd; syntaxcontrole bewijst die werking niet.

## Contracten voor appimplementatie
Lees actuele handlers opnieuw vóór iedere schermgroep. Behoud bestaande IDs, formuliernamen, data-attributen, payloads, events en autorisatie; stylingklassen staan daarvan los. Onderstaande inventaris is vertrekpunt op de basiscommit, geen toestemming om hooks te wijzigen.

| Groep | Bestaande hooks / gegevens | Behoud en integratie |
| --- | --- | --- |
| Toegang | go-join, go-auth, tour-open/data-v; join-formulier met jcode; auth-formulier met email/pass; auth-mode/data-v | Bestaande ouderauth, gezinscode (alfanumeriek), reset en signup behouden; geen kindcode terugbrengen |
| Kindkeuze | pick-kid/data-id | Echte gekozen kind-ID gebruiken; geen sample-Sam/Noor opslaan |
| Oefenstart | toggle-list/data-id, l-id checked; setlang/mode/dir/data-v; S.sel.lists | Native meervoudige selectie en bestaande startvoorwaarde; checked bepaalt de kleur, niet losstaande demotoestand |
| Oefenen | choose/data-i; type-formulier/ans; key/data-c; hint; flip/flash-no/flash-yes; next/quit | buildQueue, check, award, retry en opslag behouden; voorbeeldrijen niet als echte vragen/score gebruiken |
| Eindscherm | kid/start; P.firstGood, P.n, P.pts, P.fixed, P.best, P.mastered | Echte punten/doelberekening en doelbeveiliging; voorbeeld +48 en 8/10 uitsluitend illustratie |
| Kinderen | n-id, g-id, pr-id, lg-id-lang; kleur/avatar data-id/v; adj data-v, adj-reset; del-kid, save-kid, add-kid | Puntenaanpassing is bestaande aparte actie, geen schijnbaar opgeslagen demoformulier. Kindkleurindexmapping behouden |
| Lijstenbeheer | new-list/data-lang; edit-list, toggle-active/data-id; ltitle/llang/lkid/bulk; wn-i/wv-i, data-row/data-f; bulk-add/bulk-swap/add-row/del-row/save-list/del-list | Bestaande parser, scanner, data en opslaan behouden; scanpreview geen geslaagde echte scan noemen |
| Instellingen | fam-name/cap/t-on/t-prize/t-goal/g-mail; save-settings/reset-team; joinlink/copy/data-target; own-code/set-join-code/new-codes; newpin/save-pin; label-device/remove-device/kick-devices/data-dev; logout | Gezinscode, ouder-beloning-PIN (bestaande 4–8 cijfers, 5 fouten/15 min), apparaten en mailvoorkeur behouden; samplecodes/mails nooit configuratie maken |
| Portaal | form login email/pass; form mail m-to/m-from/m-key/m-on; refresh/logout/arm/data-key; test | Bestaande admin_overview/admin_set_family_active/admin_delete_account/admin_set_mail/admin_test_mail en adminautorisatie behouden; geen bredere toegang |
| Uitleg | tour-prev/next/go/data-i/close/open/data-v/tour-bg | Echte stappenmapping, focus en toetsenbord behouden. Aantal voorbeeldstappen is geen opdracht om echte informatie te verwijderen |

## Uitvoering per schermgroep
1. ChatGPT actualiseert main/branches, inventariseert de echte hooks en reserveert concrete appbestanden met basiscommit en eigenaar vóór de eerste edit.
2. Visuele groepen: toegang/kindkeuze → kindstart/lijstkeuze/oefenen/eindscherm → ouderbeheer → afzonderlijk portaal → help en resttoestanden. Geen parallelle edits met Claude.
3. ChatGPT implementeert visueel met behoud van werkende acties. Houd voorbeelddata buiten de app. Noteer per groep commit, bestanden, nieuwe/gewijzigde hooks (indien nodig eerst afstemmen), controles en nog niet aangesloten onderdelen.
4. Actualiseer relevante uitleg bij zichtbare veranderingen. Appversie/cache/scriptvolgorde volgens CLAUDE.md; geen databasewijziging voor styling. Documentatie-only bundel wijzigt versie, cache of wizard niet.
5. Geef de exacte appcommit en bestanden expliciet vrij aan Claude. Claude bevestigt gelezen commit/overname, sluit functies/data aan en test technisch. Correcties krijgen één eigenaar tegelijk.
6. ChatGPT en Claude beoordelen dezelfde geïntegreerde commit; Noud beoordeelt resultaat op test. Testuitrol/merge apart afstemmen; productie valt buiten deze opdracht.

## Acceptatie en nog uit te voeren controles
- 320 en 390 px: geen horizontale scroll of afgekapt logo; kaarttekst, lange kind-/lijst-/beloningsnamen en foutmeldingen lopen passend door; knoppen minimaal 48 px en invoertekst minimaal 16 px.
- Oefenen: compact zonder grote lege vlakken; voortgang, vraag, antwoord en hoofdactie blijven logisch bij schermtoetsenbord. Geen verborgen inhoud door vaste hoogte.
- Help: kop/sluiten en navigatie bereikbaar; inhoud mag binnen passend venster scrollen. Ook kleine hoogte, lange inhoud en grote tekst testen.
- Alle selecties met kleur én teken, meerdere woordenlijsten tegelijk, herkenbare disabled-/focusstatus; toetsenbordbediening en focusherstel na vensters.
- Logo, vaste taalachtergrond, leesbaarheid, lichte/donkere systeemvoorkeur en beperkte beweging beoordelen. Potballen blijven binnen de pot.
- Ouderbeheer op mobiel én desktop; portaal tevens brede tabellen, stapelen en lange e-mailadressen. Geen geheimen in bron of screenshots.
- Technisch: bestaande ouderauth/gezinsaansluiting/kindkeuze; drie oefenvormen, fouten/herhalen/punten, einde/vol doel; lijstmutaties/plakken/scannen; ouderinstellingen, beloning-PIN, apparaten en adminrechten.
- Laden/leeg/fout/succes zichtbaar en eerlijk. Een herstelmelding verschijnt pas na een echt geslaagde herhaalactie; demo-timers niet overnemen.
- Leg testcommit, schermafmetingen, screenshots, resultaten en beperkingen vast. Visuele/technische integratietests en resultaatakkoord zijn **open**.

## Overname en correcties
Nieuwe bundel gelezen door Claude: nog niet bevestigd. Appimplementatiecommit: nog niet overgedragen. Bestandsreservering: geen appbestanden in deze docs-opdracht. Correcties/open technische aansluiting: per volgende schermgroep vastleggen. Resultaatakkoord Noud op geïntegreerde app: nog niet vastgelegd.
