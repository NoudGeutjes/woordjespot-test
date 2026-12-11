const fs=require('fs');const src=fs.readFileSync(''+require('path').join(__dirname,'../js/oefenen.js')+'','utf8').replace('"use strict";','');
eval(src.split('function buildQueue')[0]+';globalThis.check=check;');
const cases=[["ja","ja, graag","near-part"],["ja, graag","ja, graag","good"],["ja graag","ja, graag","good"],["graag ja","ja, graag","bad"],["il fait beau","il fait beau, il fait chaud","near-part"],["il fait beau, il fait chaud","il fait beau, il fait chaud","good"],
["l ecole","l'école","near-apos"],["l école","l'école","near-apos"],["lécole","l'école","near-apos"],["l'ecole","l'école","near-accent"],["l'école","l'école","good"],["dont","don't","near-apos"],["don t","don't","near-apos"],["ecole","l'école","near-article"],
["groot","groot; lang","good"],["lang","groot / lang","good"],["vert","vert / verte","good"],["blauw","groen/blauw","good"],["in het blauw zetten","in het groen/blauw/zwart zetten","good"],
["der arm","der Arm (die Arme)","good"],["arm","der Arm (die Arme)","near-article"],["chien","le chien","near-article"],["hond","de hond","near-article"],["kat","de hond","bad"]];
let bad=0;for(const [t,a,e] of cases){const r=check(t,a); if(r!==e){bad++;console.log("FOUT",t,"|",a,"→",r,"verwacht",e);}}
console.log(cases.length-bad+"/"+cases.length);
