# Overdracht: toegang, oefenschermen en lijstkeuze

Datum: 6 november 2026. Uitsluitend NoudGeutjes/woordjespot-test en test.woordjespot.nl.

## Status, akkoord en rollen

Dit pakket bevat goedgekeurde ontwerpbronnen en concrete aansluitafspraken, geen geïntegreerde appwijziging. Noud vroeg in de huidige Codex-chat: “kun je het klaarzetten voor claude?”.

- Toegang: het getoonde voorstel werd beantwoord met “super!!!!”; vervolgens vroeg Noud om het volgende scherm.
- Oefenen: Kiezen, Typen en Flitsen inclusief feedback werden beantwoord met “helemaal goed zo”. De getoonde geselecteerde variant was Flitsen; het akkoord volgde op het geheel van de drie oefenschermen.
- Lijstkeuze: aanvullende directe opdracht van Noud: lijsten volledig laten meekleuren zoals de oefenvorm, met behoud van meerdere tegelijk kiezen. De nieuwe componentbron is daarvan de uitwerking; een apart resultaatakkoord volgt nog.
- Akkoord betreft de visuele richting, geen wijziging van spelregels, authenticatie, database of productie-uitgave. Herstel-, registratie- en eindschermen in de voorbeelden zijn ondersteunende schetsen, geen afzonderlijk goedgekeurde nieuwe gebruikersstromen.

ChatGPT beheert ontwerp en visuele app-implementatie. Claude leest/bevestigt deze overdracht, beoordeelt de aansluiting en verzorgt daarna integratie en technische tests. Deze ontwerpbron mag niet als reeds geïntegreerde visuele commit worden behandeld. Eerst de echte templates en styling op een aparte visual-branch aansluiten met behoud van hooks; daarna de concrete appcommit aan Claude vrijgeven volgens AGENTS.md. Geen gelijktijdige wijzigingen in dezelfde bestanden.

## Basis en afhankelijkheden

Deze documentatiebranch is gebaseerd op de actuele main-commit die in de PR is vastgelegd. PR #6 (automatisch inloggen, toestelblokkade) is inmiddels samengevoegd; ook de v33-taalachtergrond staat in de actuele basis. Behoud dat werk. Gebruik geen oudere v31/v32-kopie als basis en verwijder het vaste woordpatroon niet stilzwijgend.

De app-bestanden zijn door dit documentatiepakket niet gewijzigd of gereserveerd. Alleen de hieronder genoemde nieuwe ontwerpbestanden en deze notitie zijn toegevoegd; DESIGN.md krijgt een verwijzing. Claude kan nu de ontwerpen en interfaces lezen, maar er is nog geen nieuwe appcommit om functioneel over te nemen. Leg vóór implementatie eigenaar/branch/commit en reservering vast voor app.css, js/schermen.js, js/oefenen.js, js/uitleg.js, index.html en sw.js; basis/acties alleen indien technisch nodig. Geen automatische merge of uitrol.

## Exacte ontwerpbronnen

- [Toegang](ontwerpen/toegang-goedgekeurd.html): welkom, gezinscode, kindkeuze, eigen code en ouderinlog; ondersteunende voorbeeldroutes.
- [Oefenen](ontwerpen/oefenen-goedgekeurd.html): drie afzonderlijke ontwerpen Kiezen, Typen en Flitsen, met feedback, herhaling en een voorbeeldafsluiting.
- [Meervoudige lijstkeuze](ontwerpen/lijstkeuze-meervoudig.html): onafhankelijke geselecteerde kaarten met een volledig blauw vlak.

Deze bestanden zijn HTML-fragmenten uit de aan Noud getoonde voorbeelden. Ze zijn inspecteerbare ontwerpbronnen en werken in de gespreksweergave met de daar beschikbare carousel, optionele Tweak en Lucide. Ze zijn geen zelfstandige apppagina's. Voor buiten die weergave is een preview-wrapper met variantselectie en iconen nodig. De bestaande logo-afbeelding is in de repositorybronnen alleen vervangen van een ingebedde kopie naar ../../icons/logo.png: hetzelfde bestaande logo, geen nieuw ontwerp. De eigen logo-assets blijven ongewijzigd.

De scripts in deze voorbeelden zijn uitsluitend lokale demonstraties met fictieve gegevens: TEST27, Sam/Noor, Franse voorbeeldwoorden en voorbeeldpunten. Geen van deze namen, codes, scores, aantallen of scripts als echte gezinsgegevens of appfunctionaliteit overnemen. Geen Supabase-aanroepen of geheimen in dit pakket.

## Visuele specificatie: toegang

Doel: de grote visuele sprong tussen inloggen en het kindscherm wegnemen.

- Doorlopende donkerblauwe basis #17172B; elektrisch blauw #4263FF; lime #D6F45B; secundaire tekst #C3CAEF. Het bestaande kleurrijke logo intact houden.
- Bricolage Grotesque voor koppen, Atkinson Hyperlegible voor tekst. Basistekst 16 px, toelichtingen 14 px; voorbeeldkoppen 30–34 px. Bestaande lettertypebronnen hergebruiken.
- Welkom: origineel logo, speelse glazen pot, korte belofte, lime “Ik heb een code”, rustiger “Ik ben ouder”, uitleg bereikbaar.
- Gezinscode: duidelijke veldtitel, leesbare invoer, lime Verder. Gezinscode blijft letters én cijfers ondersteunen; geen numeriek toetsenbord afdwingen op dit veld.
- Kindkeuze: witte naamkaarten, avatar en eigen kindkleur, voortgang en slotje. Niet alleen kleur gebruiken om de toegangstoestand aan te geven.
- Geheime code: zelfde stijl en vier verborgen cijfers met cijfertoetsenbord. Het werkende automatische inloggen, foutafhandeling, timer en toestelblokkade uit PR #6 behouden. De demo accepteert willekeurige vier cijfers: dat gedrag NOOIT naar de app kopiëren.
- Ouderinlog: bestaande login/signup/reset/newpass-functionaliteit behouden. De demonstratievelden zijn readonly en de prototypeknop simuleert navigatie: geen echte authenticatie. Geen demo-gedrag overnemen.

## Visuele specificatie: oefenen

- Zelfde donkere basis, compact origineel logo, stopknop, voortgang en rondjepunten. Woord centraal op een helder afgebakende donkerblauwe kaart.
- Kiezen: vier grote witte antwoordrijen; correct groen + ✓, fout zachtrood + ✕; juiste antwoord tonen; na beantwoorden niet dubbel kunnen klikken.
- Typen: groot wit antwoordveld, taalafhankelijke accentknoppen, Hint en lime Nakijken. Behoud de mobiele toetsenbordruimte en de invoerfocus.
- Flitsen: één duidelijke woordkaart, lime omdraaiknop, daarna het antwoord en “Wist ik nog niet” / “Wist ik!”.
- Feedback: correct groen, bijna goed amber, fout zachtrood; altijd ook een teken en tekst. Bestaande delta en bonusnotities tonen. De primaire vervolgstap is lime.
- Ondersteunende korte tekst mag aanmoedigen, maar mag geen foutieve spelregel beloven. De voorbeelden starten met drie vragen; de echte wachtrij/rondegrootte blijft uit de huidige app komen.
- De carousel en breedtekeuze zijn uitsluitend ontwerpbediening. GEEN oefenvormwisselaar toevoegen tijdens een echte oefensessie.
- Het voorbeeld-eindscherm is niet de specificatie voor een volledig nieuw eindscherm. Bestaande resultaten, eerste-pogingstatistiek, beloning en terug/start-acties bewaren.

## Aanvulling: woordenlijsten kleuren volledig mee

- Niet gekozen: witte kaart, donkerblauwe naam, leesbare secundaire voortgang.
- Gekozen: volledig blauw #4263FF, witte naam én voortgangstekst, lichtblauwe rand en duidelijk wit vinkje. Voortgang blijft leesbaar op blauw. Geen extra gloed nodig.
- Gehele kaart aanklikbaar; opnieuw kiezen zet alleen die kaart uit. Twee of meer kaarten mogen tegelijkertijd blauw zijn. Dit is meervoudige selectie, geen radiogroep.
- In de app de bestaande checkbox, id l-<lijst-id>, data-act=toggle-list, data-id en checked behouden; selected state blijft uitsluitend afgeleid van S.sel.lists. Geen tweede selectietoestand of nieuwe payload introduceren.
- Gebruik :has(input:checked) of een gelijkwaardige stylingklasse afgeleid van de bestaande toestand. Een vinkje blijft zichtbaar naast kleur; native checkbox blijft toegankelijk voor toetsenbord en schermlezer. Alleen een klein selectievakje kleuren is niet voldoende.
- Geen selectie: starten blijft uitgeschakeld zoals nu. Bij meerdere lijsten: bestaande startselectie en aantal behouden. De aanvullende tekst “X lijsten gekozen” is optioneel presentatietekst, geen nieuwe functie.
- Deze expliciete blauwe selectiestijl vervangt voor deze kaarten de eerdere witte-kaart-met-kindkleurrand. De persoonlijke kindkleur blijft op avatar/puntenkaart en andere afgesproken plekken behouden.

## Bestaande interfaces: behouden bij visuele app-implementatie

| Onderdeel | Bestaande interface | Aandachtspunt |
| --- | --- | --- |
| Welkom | go-join, go-auth, tour-open met data-v | Bestaande route gebruiken |
| Gezinscode | data-form=join, #jcode | Code en busy-/fouttoestand behouden |
| Ouderinlog | data-form=auth, #email, #pass, auth-mode/data-v | Alle bestaande modi en herstel behouden |
| Kindkeuze | pick-kid/data-id | Eigen kind, slotstatus en gedeeld toestel behouden |
| Kindcode | data-form=kidcode, #kc1/#kc2, submitKidCode en bestaande timer | PR #6 behouden; nieuw kiezen blijft Bewaar |
| Woordenlijsten | toggle-list/data-id, #l-<id>, checked | Onafhankelijk meerdere kunnen kiezen |
| Kiezen | choose/data-i | Bestaande antwoordindex, disabled en handler |
| Typen | data-form=type, #ans | Bestaande check(), accent/lidwoord/varianten |
| Speciale letters | key/data-c | Taalafhankelijke toetsen behouden |
| Hint | hint | Bestaande hint, disabled en puntencorrectie |
| Flitsen | flip, flash-no, flash-yes | Bestaande omdraaien/zelfbeoordeling |
| Vervolg/stop | next, quit | Herhaling, bewaren en stopbevestiging behouden |
| Resultaat | kid, start | Bestaande resultaten/terugnavigatie bewaren |

De prototypeattributen data-go, data-screen, data-action, data-answer, data-mode en data-letter zijn geen appcontracten. Vervang ze bij implementatie door de bestaande interfaces hierboven. Kopieer geen prototype-state, voorbeeldqueues of voorbeeldpuntenberekening naar js/oefenen.js. Laat BASE, award(), check(), buildQueue(), noteRetry(), next(), save_answers en gegevensstructuren intact. Ook streaks, dagmaximum, bonussen, gekende woorden, alle richtingen en beperkte-keuzelijsten blijven volgens de bestaande logica werken.

## Controle en acceptatie

- Uitgevoerd voor dit pakket: ontwerpbronnen teruggelezen, alle drie scripts syntactisch gecontroleerd; originele logo-referentie behouden; geen appbestand aangepast. Noud bekeek de interactieve voorstellen in de chat en gaf bovenstaand ontwerpakkoord.
- Niet uitgevoerd: geïntegreerde browsercontrole, contrastmeting of Supabase-regressietests voor deze nieuwe ontwerpen. Geen definitief resultaatakkoord of vrijgave op basis van de prototypes claimen.
- Visueel controleren op 320 en 390 px: lange namen/lijsten/woorden, gekozen/niet gekozen en meerdere gekozen lijsten, geen lijsten, fout/laden/offline/disabled, toetsenbordfocus, telefoonkeyboard, lichte/donkere systeemvoorkeur en beperkte beweging. Geen horizontale overloop of afgedekte actieknoppen.
- Technisch: inloggen/herstel/code aanmaken/automatisch code controleren/toesteltimer, lijsten aan/uit, drie oefenvormen × drie richtingen, punten/bonussen/opslag/herhaling/stoppen en resultaten vergelijken met de actuele basis.
- Werk de uitlegvoorbeelden bij zodra de echte app verandert; dan pas één passend volgend versie-/cachenummer kiezen. Dit documentatiepakket verhoogt versie/cache niet en wijzigt geen database.
- Claude bevestigt in de PR de gelezen ontwerpcommit, eventuele contractvragen en huidige bestandsreserveringen. Opslag op GitHub bewijst geen ontvangst door een actieve Claude-sessie.
- Na de visuele appcommit en integratie beoordelen ChatGPT en Claude dezelfde testcommit. Noud geeft resultaatakkoord en apart akkoord voor uitrol; productie vereist altijd afzonderlijke toestemming.
