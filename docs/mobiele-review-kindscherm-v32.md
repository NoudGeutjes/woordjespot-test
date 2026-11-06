# Mobiele ontwerpcontrole kindscherm en help — v32
Datum: 6 november 2026.
Repository: uitsluitend NoudGeutjes/woordjespot-test.
Basiscommit: d5bb8b519ee5d055df1217ab1ea27d1238c6aa13.
Branch: visual/mobiel-kindscherm-help-v32.
Status: visuele implementatie gereed voor integratie; browsercontrole van de wijzigingen nog open.
Noud gaf in de huidige Codex-chat akkoord: “ok start met aanpassen”, na de concrete voorstellen voor compacte oefenvormen, passende help en numerieke kindcode. Vervolgens vroeg Noud om automatisch inloggen na vier cijfers en vijf minuten blokkeren op die telefoon na vijf foute pogingen; dit is hieronder een technische opdracht voor Claude, geen reeds werkende wijziging.

## Scope en specificatie
- Oefenvormen: één kolom met drie compacte keuzerijen, minimaal 72 px hoog. Icoon, naam/toelichting en punten naast elkaar. Geselecteerde rij blauw, met vinkje bij punten. Geen lege vierde plek.
- Bovenbalk: bestaande logo-klein.png ongewijzigd tussen Terug en hulp; geen nieuw logo. Terug, hulp en avatar krijgen minimaal 48 px aanraakvlak.
- Puntenkaart: bestaande punten en beloning, voortgangsbalk over de volle kaartbreedte met teller en percentage eronder.
- Lijsten: naam plus expliciete “X van Y gekend” op 14 px; eigen kindkleur bij selectie behouden; minder gloed. Elke lijst blijft volledig aanklikbaar.
- Richtingskeuze: op smalle schermen twee opties naast elkaar, Door elkaar eronder over de volle breedte; vanaf 420 px drie naast elkaar.
- Help: header en footer buiten de scrollbare inhoud; titel/tekst vóór het voorbeeld. Inhoud past binnen de schermbreedte en scrollt bij langere stappen. Sluiten en Vorige/Volgende blijven bereikbaar. Navigatiestippen hebben 24 px targets; voorbeeldtegels, badges en kaartopmaak passen zich aan de smalle modal aan.
- Kindcode: bestaande password-invoer met inputmode=numeric behouden; pattern [0-9]{4}, min/maxlengte vier, required, enterkeyhint en beschrijving toegevoegd. Voorloopnul blijft een teken.
- Wizardvoorbeelden volgen de compacte oefenvormen en lijsttellingen. De voorbeeldpunten zijn voortaan afgeleid van het voorbeeldspaardoel, zodat 62% klopt bij een persoonlijk doel.
- Alle ?v-verwijzingen en serviceworkercache naar v32. TOUR_SEEN ongewijzigd: help blijft oproepbaar, geen gedwongen heropening.
- Geen verandering aan puntenlogica, opgeslagen gegevens, oefenvragen of productie.

## Bestanden en eigendom
ChatGPT heeft uitsluitend app.css, js/schermen.js (viewKid/modalHtml), js/uitleg.js (tourSteps/tourHtml), index.html, sw.js, DESIGN.md en deze notitie bewerkt.
Deze bestanden zijn na de PR-commit vrijgegeven voor opeenvolgende integratie door Claude. Geen parallelle edits. Claude bevestigt vóór overname de concrete PR-commit en de bestanden in deze overdracht/PR.
Niet gewijzigd: js/basis.js, js/acties.js, js/oefenen.js, js/beheer.js, supabase/schema.sql en logo-afbeeldingen.
Er waren bij aanvang geen open PR's; de bestaande branches en actuele afspraken zijn gelezen. Er is geen automatische merge naar main en geen uitrol uitgevoerd.

## Bestaande interfaces
Alle gerenderde data-act/data-v/data-id-waarden van viewKid zijn gelijk aan de basis in de gecontroleerde toestanden. De eigen bovenbalk gebruikt dezelfde home- en help-acties als topBar.
- toggle-list: input id l-<lijst-id>, data-id, checked en bestaande change/klikafhandeling behouden.
- set-lang / set-mode / set-dir: bestaande waarden, aria-pressed en bestaande handler behouden.
- start: bestaande selectie en disabled-voorwaarde behouden.
- pick-photo / claim-kid / ask-logout / home / help: bestaande handlers behouden.
- data-form=kidcode, kc1 en kc2, data-form=pin en pin behouden; geen nieuwe payload.
- tour-prev, tour-next, tour-go/data-i, tour-close, tour-open/data-v en tour-bg blijven ongewijzigd.
Er zijn voor de visuele wijziging geen nieuwe functionele hooks. Nieuwe code-logincontracten hieronder zijn nog niet geïmplementeerd.

## Technische opdracht Claude: automatisch inloggen en toestelblokkade
Huidig gedrag: de frontend verstuurt via data-form=kidcode; kid_unlock(p_kid,p_code,p_new) controleert de code. Een foutmelding rendert het formulier opnieuw, waardoor de invoer al wordt gewist. De database houdt fails/locked_until nu bij op kid_pins: per kind, vijf fout = vijftien minuten. Dat voldoet NIET aan de nieuwe wens.

Gevraagd gedrag:
1. Bij het invullen van een bestaande kindcode: na precies vier cijfers één loginpoging, zonder OK-knop. Ook plakken en een code met voorloopnul ondersteunen. Geen poging bij minder cijfers of letters.
2. Tijdens controleren: invoer geblokkeerd en status “Code controleren…”. Voorkom dubbele verzending door input/Enter en meerdere gelijktijdige aanvragen. Negeer een late respons als het venster is gesloten of van kind gewisseld.
3. Correct: bestaand openKid-pad, gegevens en rechten behouden.
4. Fout: invoer leeg, focus terug, melding “Die code klopt niet. Probeer het nog eens.” Geen code bewaren of loggen.
5. Na vijf daadwerkelijk onjuiste codes: het betreffende toestel vijf minuten blokkeren voor nieuwe kindcodepogingen, met leeg/disabled veld en melding “Te vaak een foute code. Probeer het over 4:59 opnieuw.” Geen OK-knop in deze bestaande-codeflow. Annuleren blijft mogelijk.
6. De vijf minuten gelden voor de aangesloten toestelsessie (serveridentiteit members.user_id/auth.uid()), over kinderen heen op die sessie, zodat een ander kind kiezen de blokkade niet omzeilt. Andere aangemelde toestellen blijven bruikbaar. Een toestelsessie is geen gegarandeerde fysieke hardware-identiteit.
7. Blokkade en resterende tijd servermatig bewaken; refresh, venster sluiten/openen en kind wisselen mogen de timer niet wissen of verlengen. Na afloop vijf nieuwe pogingen; bij succesvolle login teller resetten. Netwerkfouten en onvolledige invoer tellen niet als foute code.
8. Een nieuwe code kiezen blijft twee invoervelden en expliciet Bewaar, zodat er niet onbedoeld een nieuwe code wordt vastgelegd. Dit is onderscheiden van inloggen met een bestaande code.
9. De ouderpincode voor prijzen (vier tot acht cijfers, bestaande vijftienminutenregel) blijft buiten deze opdracht.
10. Voorgesteld responscontract voor Claude: behoud NEW/HAS/CODE, voeg een expliciete LOCKED-status met server locked_until/retry_after en eventueel attempts_remaining toe. Stem de definitieve velden af in deze notitie voordat ze gebruikt worden. Geen bestaande code- of accountgegevens wissen.
11. Pas bij de integratie de relevante helpteksten aan op het daadwerkelijk werkende automatische inloggen en de vijfminutenregel. Deze visuele PR claimt dat gedrag nog niet.

Claude verzorgt benodigde wijzigingen aan acties/basis/schermen, timeropruiming en testdatabase/schema op een integration-branch vanaf de visuele PR-commit. Volg CLAUDE.md voor herhaalbare databasewijziging en test-only uitrol. Geen productiemigratie.

## Uitgevoerde controles ChatGPT
- Live basisversie v31 op test.woordjespot.nl visueel bekeken bij 320 en 390 px, Sam met 58/100 punten en twee lijsten. Dit zijn bevindingen vóór deze aanpassing.
- JavaScript-syntax schermen, uitleg en serviceworker: geslaagd.
- Werkelijke viewKid-templates geïsoleerd uitgevoerd met voorbeeldgegevens: 0, 58, 100 en 140 punten; doel 0; geen lijsten; lange naam/beloning. Alle bestaande acties en start-/claimvoorwaarden gelijk aan de basis.
- Alle negen kindhelpstappen, acht ouderhelpstappen en twee codeformulieren gerenderd. HTML-structuur van 26 toestanden correct.
- js/acties.js en puntenlogica ongewijzigd.
- Geen database of echte gezinsgegevens gebruikt in de werkversie.
- NIEUWE browsercontrole 320/390 niet voltooid: de in-app browser bereikt de lokale werkserver niet. Een portable lokaal voorbeeld kon ook niet worden geopend door het browserbeleid. Geen screenshots of contrast/focus/responsive-resultaten van deze wijzigingen als geslaagd presenteren.
- Lokale voorbeelden en controles staan uitsluitend in de lokale werkmap review-v32 en worden niet meegecommit.

## Acceptatiecriteria en vervolg
Claude: bevestig overname van de concrete visuele commit en bestanden, sluit de nieuwe codeflow aan en test vijf pogingen/300 seconden, twee aparte toestelsessies, wisselen van kind, refresh, dubbel input-event, voorloopnul, netwerkfouten en nieuw-codebevestiging. Test ook behouden lijstkeuze, richting, oefenvorm, start, terug, hulp en prijzen.
ChatGPT: controleer daarna dezelfde geïntegreerde versie op 320/390 px, alle helpstappen, lange tekst, lege/volle pot en doel 0, focus, contrast, donkere voorkeur en beperkte beweging. Controleer dat header/footer zichtbaar blijven bij scrollende help en dat de startknop geen keuzes afdekt.
Noud: resultaatakkoord en uitbrengen op test nog niet gegeven. Productie vereist apart expliciet akkoord.
Extern Claude-projectdocument woordjespot-context.md is hier niet beschikbaar; Claude werkt dat bij bij integratie (versie, wizard, database en wijzigingslog).
