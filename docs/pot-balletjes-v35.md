# Balletjes binnen de pot — v35
6 november 2026. Alleen testrepository.

Noud meldde balletjes buiten de pot en vroeg of de pot voller wordt naarmate je verder bent. De bestaande koppeling in viewKid is punten / spaardoel; die blijft gelijk, net als afronding naar maximaal 18 balletjes. Geen wijziging in puntenberekening, doel, opslag of uitbetaling.

Visuele correctie in playfulJar: vaste stapel van onder naar boven, passende bovenste rij en een SVG-clipPath langs de bestaande glascontour. Het glas wordt daarna zoals voorheen over de balletjes getekend. Hierdoor kan geen balletje buiten het glas zichtbaar zijn, ook niet bij 100% of overschrijding van het doel. Geen wijziging van handlers, IDs/data-act van de app of logo.

Basis: 390548488cd02073a744b1629e60e34ac7ceb791. Branch visual/pot-balletjes-v35. Bestanden js/schermen.js, index.html, sw.js, deze notitie na commit vrijgegeven. Open PR #8 betreft alleen ontwerp/documentatie; geen parallelle appimplementatie daarin aangetroffen.

Controles: echte playfulJar-functie uitgevoerd bij 0/1/25/50/75/100/150%, negatief en NaN. Aantallen 0/0/5/9/14/18/18/0/0; percentage begrensd en clipping aanwezig. Meer punten geeft stapsgewijs meer balletjes; 1 balletje vertegenwoordigt ongeveer 5,6% van het doel. Bij doel 0 blijft de bestaande lege pot behouden. Browsercontrole niet uitgevoerd.

Wizard: geen tekstwijziging nodig; bestaande potvoorbeeld gebruikt dezelfde playfulJar-functie en erft de correctie. Versie en cache naar v35. Geen database- of productieaanpassing. Extern Claude-contextdocument niet beschikbaar; deze notitie dient als wijzigingslog.
