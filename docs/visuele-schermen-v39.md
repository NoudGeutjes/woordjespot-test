# v39 — visuele appimplementatie en overname Claude

## Status / opdracht
Noud vroeg in de voortgezette Codex-chat expliciet: “kun jij die schermen gaan bouwen”. Ontwerpen/akkoorden: [PR #14](https://github.com/NoudGeutjes/woordjespot-test/pull/14), ontwerpcommit a822c9ee04b8c3aa1b72a293c5fc65e80d5477fd. Dit is nu appcode, geen los prototype. Ontwerpgoedkeuring is geen resultaatakkoord.

Basis main: 4ad91c1e07bad82593d1839970b33c8773b26e43 (v38). Visuele branch: visual/goedgekeurde-schermen-v39. Alleen NoudGeutjes/woordjespot-test. Geen merge/uitrol, geen productie. De bestaande testwebsite toont deze branch nog niet.

## Schermen / wijzigingen
| Scherm | Implementatie / bestaande koppeling |
| --- | --- |
| Welkom | Groot bestaand logo, “Een rondje voor je pot”, glazen pot, gezinscode/ouderscherm/uitleg via bestaande acties |
| Aansluiten en ouderauth | Kaarten in dezelfde stijl; bestaande join/auth-formulieren en reset/signup/newpass intact |
| Wie oefent | Grote kindkaarten, voortgang/beloning, duidelijke kop; bestaande pick-kid en bestaande autorisatie behouden |
| Mijn pot en selectie | Bestaande echte punten/pot en v38-meervoudige lijstselectie behouden; palet en rest van app gelijkgetrokken |
| Kiezen/Typen/Flitsen | Compactere kaart, oefenvormlabel, antwoordknoppen en feedback; originele oefenflow en berekeningen |
| Eindscherm | “Dit in de pot erbij gestopt”, netto P.pts, firstGood/n en fixed, echte potvoortgang, opnieuw/terug |
| Kinderen en beloningen | Naam/doel/beloning voorop; oefentijd, kleur/plaatje, punten/prijzen onder details; puntenknoppen expliciet direct werkend |
| Lijsten en editor | Consistente kaarten, mobiel stapelende lijstacties en invoervelden; originele parser/scanner/save-handlers |
| Instellingen | Gezinscode, apparaten, team, mail en ouder-PIN in dezelfde stijl, bestaande velden/acties |
| Afzonderlijk portaal | Zelfde kleuren/achtergrond/logo, overzicht op brede schermen, gestapelde mobiele statistieken/accounts; rechten/RPC ongewijzigd |
| Help / meldingen | Leesbare lichte inhoud, vaste helpkop/-voet met scrollbare inhoud; laden/fout/uitgezet in dezelfde schermfamilie |

Kleuren: achtergrond #171C2D met bestaande icons/taalpatroon.svg vast op alle schermen; selectie #4D6494 / #E4E7ED; kaarten #D6D5D1 met #252838/#555968; lime #D6F45B. Zelfde palet bij lichte/donkere systeemvoorkeur. Originele logoassets niet gewijzigd; persoonlijke kindkleuren en datamapping behouden. Geen kindcodes opnieuw toegevoegd. Bestaande legacy device-rechten blijven intact.

## Bestanden / vrijgave
Na de gepubliceerde visuele commit in de gekoppelde PR draagt ChatGPT over aan Claude:
- app.css: algemene tokens en componenten, responsive regels, reduced motion.
- js/schermen.js: viewWelcome/viewJoin/viewAuth/viewHome/render; nieuwe visualTopBar is uitsluitend navigatiemarkup met bestaande acties.
- js/oefenen.js: viewPractice/viewDone.
- js/beheer.js: viewParent/viewEdit.
- js/uitleg.js: uitlegteksten over inklapbare oudersecties en netto rondjepunten; bestaande stappen/TOUR_SEEN behouden.
- beheer/index.html: visuele markup/CSS-link/theme-meta, bestaande adminlogica intact.
- index.html, sw.js: v39/cache en themakleur.

Geen wijzigingen in js/acties.js of js/basis.js. Geen DB/schema/authlogica. Geen nieuwe scriptbestanden of dependencies. Claude neemt deze bestanden opeenvolgend over voor integratie/tests; ChatGPT wijzigt ze daarna niet parallel. Graag eerst de gelezen appcommit bevestigen.

## Interfaces en staten
Bestaande data-act, data-form, IDs en payloads behouden: pick-kid/data-id; toggle-list/data-id met native checked; **set-lang, set-mode, set-dir** / data-v; start; choose/data-i; type/ans; key/data-c; hint/flip/flash-no/flash-yes/next/quit; alle oudervelden, ptab, scanner, lijstmutaties en instellingen; admin form/login/mail, refresh/logout/arm/data-key/test; tour-*.
Nieuwe data-screen op #app is uitsluitend visuele toestand, geen functionele hook of opgeslagen gegeven. visualTopBar verandert presentatie, geen handlers. Op parent/edit staat Beheer rechtsboven in lime, zonder dubbele Beheer-kop. De oude topBar in basis.js blijft intact voor eventuele andere aanroepen.

Vervallen ID wf-h hoorde uitsluitend bij de verwijderde oude welkom-uitlegsectie, geen handler; de uitlegknop blijft. Geen contractwijziging. Alle actuele acties zijn al aangesloten op bestaande handlers; Claude hoeft geen prototypescripts in te voegen.

Toestanden: bestaande busy/disabled, geselecteerd, leeg, fout, laden, feedback en succes worden gebruikt; geen fake-API of demonstratiedata in app toegevoegd. P.pts blijft netto resultaat inclusief dagmaximum zoals door bestaande award bepaald. Fout-opnieuw gebruikt bestaande retry; geen gefingeerd herstelsucces. Goal 0 op eindscherm toont geen volle-potclaim.

## Uitgevoerde controles
- JavaScript-syntax van gewijzigde scripts, serviceworker en inline adminscript geslaagd.
- 39 geïsoleerde renders met uitsluitend fictieve fixtures, zonder netwerk/DB: welkom, join, vier authmodi, kindkeuze, mijn pot, drie beheertabs, lijsteditor, drie oefenvormen in vraag/antwoord, einde, alle 17 bestaande uitlegstappen, laden/fout/uitgezet.
- Gerenderde HTML op sluitende/nestende tags gecontroleerd: geen fouten.
- Twee lijsten tegelijk checked; exacte eindtekst en +23 uit P.pts gecontroleerd.
- js/acties.js en js/basis.js bytegelijk aan basiscommit.
- 31 bestaande functies buiten view*/render vergeleken: ongewijzigd (waaronder queue, nakijken, award, herhalen, plakken en bewaren).
- Adminhandlers/RPC-code vanaf render-dispatch ongewijzigd.
- Bestaande functionele attributen in schermbronnen behouden; index/SW-verwijzingen op v39 consistent.

Dit zijn bron-/rendercontroles, geen volledige browsertests. Browsercontrole van lokale 320/390px-voorbeelden is door Computer Use gestopt omdat het lokale browseradres niet betrouwbaar kon worden vastgesteld. Geen visuele screenshots of succesvolle mobiele runtimecontrole claimen. De lokale proefpagina's bevatten testfixtures en zijn niet aan de app toegevoegd.

## Claude: technische en mobiele controle
1. Bevestig de gelezen appcommit; maak integration-branch op die commit. Geen parallelle edits, geen automatische merge/uitrol.
2. Render in een geschikte lokale/previewomgeving met expliciete testconfiguratie. De huidige TEST_SITE-keuze gebruikt bij localhost de andere configuratie; start de live app daar niet ongemerkt met echte accounts. Gebruik testhostname/testbackend, geen productie.
3. Controleer 320/390px én korte hoogte/schermtoetsenbord: overflow, logo/header, lange namen/lijsttitels/beloningen, knoppen en focus, schermen in licht/donker en reduced motion; portaal ook desktop.
4. Controleer helpkop/sluiten, scrollen van inhoud, alle stappen en vorige/volgende met toetsenbord; behoud informatie.
5. Test alle bestaande auth/join/kindselectie, drie oefenvormen, lijstselectie, punten/dagmaximum/herhalen/einde/opslag, ouderbeheer en scanner/parser, instellingen/PIN/apparaten en adminrechten. Alleen testgegevens.
6. Let extra op DOM-verplaatsing naar details bij ouder-kindformulieren: collect/read/save, rerenders bij kleur/avatar en directe puntenaanpassing blijven correct.
7. Noteer geteste commit, URL, geslaagd/fout/niet testbaar, screenshots en concrete correcties. Technische correcties Claude; visuele correcties afstemmen met ChatGPT. Gezamenlijke beoordeling op dezelfde geïntegreerde commit volgt.
8. Werk het externe Claude-projectdocument woordjespot-context.md bij: v39, wizardteksten hierboven, geen databasewijziging. Dat projectdocument is in deze omgeving niet beschikbaar; deze overdracht is het repositorylog.

Open: browser-/Supabase-integratietests, gezamenlijke visuele beoordeling en Nouds resultaatakkoord. Ontwerpbron #14 heeft nog één door Claude gevonden oude zin over kindcode in toegang; de apptekst is al correct (“Daarna tik je op je eigen naam en kun je oefenen”). Gebruik de actuele app/overdracht, niet die achterhaalde zin. Geen ongevraagde functionaliteitswijziging of productie.
