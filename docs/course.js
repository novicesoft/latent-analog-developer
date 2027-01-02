// Course content: what the instructor says at each station. Pure functions, no DOM, so it can be tested.
import {cine} from './shoot.js'
// c = {r, vol, rolls, loaded, fresh, preview}. Items: {id, name, why, alt?, opt?, stop?}
export const names={start:'Ausgangslage',gear:'Utensilien',place:'Arbeitsplatz',film:'Dose prüfen',mix:'Chemie',temp:'Temperatur',go:'Letzte Kontrolle',bath:'Entwicklung',dry:'Aufhängen',clean:'Aufräumen'}
export const stations=Object.keys(names)
// Loading the tank is its own course: dry, unhurried, and finished before any chemistry is on the table.
Object.assign(names,{lstart:'Welche Filme',lgear:'Utensilien',ldry:'Trockenübung',lbag:'Sack packen',ldark:'Einspulen',llabel:'Dose beschriften'})
export const loading=['lstart','lgear','ldry','lbag','ldark','llabel']
export const route=a=>a.kind==='load'?loading:stations
const color=c=>c.r.process==='C-41'
const kit=c=>!!c.r.batch
const films=c=>c.rolls===1?'ein Film':c.rolls+' Filme'
const list=(...a)=>a.flat().filter(Boolean)

export function gear(c){
 const col=color(c),k=kit(c)
 return [
 ['Film und Dose',list(
  c.preview&&{id:'g-practice',name:'Leere Übungsdose mit Spiralen',why:'Der Probelauf läuft mit Wasser. '+(c.loaded?'Deine geladene Dose bleibt dabei geschlossen im Schrank.':'Der echte Film bleibt in seiner Patrone.'),alt:'Keine zweite Dose? Nimm ein dicht schließendes Gefäß mit ähnlichem Volumen, zum Beispiel eine saubere Schraubflasche mit Trichter. Eingießen, Kippen, Ausgießen und Timing lassen sich damit genauso üben.'},
  !c.preview&&{id:'g-tank',name:`Deine geladene Dose (${films(c)}) mit wasserdichter Kappe`,why:'Der Lichtschutzdeckel sitzt bereits fest. Die Kappe brauchst du zum Kippen.'},
 )],
 ['Temperatur',list(
  {id:'g-thermo',name:'Genaues Thermometer',why:col?'Beim Farbentwickler zählt ±1 °C. Gemessen wird in der Flasche, nicht im Wasserbad.':'Die Entwicklungszeit gilt nur für '+c.r.temp+' °C.',alt:col?'Unsicher, ob es stimmt? Vergleiche es in lauwarmem Wasser um 37 °C mit einem wasserdichten digitalen Fieberthermometer.':''},
  col&&{id:'g-heat',name:'Sous-vide-Stab',why:'Hält das Wasserbad konstant, während du mit Dose und Flaschen beschäftigt bist.',alt:'Ohne Stab geht es laut ADOX mit einer sehr großen Wanne, die etwa 15 Minuten lang die Temperatur hält. Das klappt bei 30 °C deutlich leichter als bei 38 °C.'},
  col&&{id:'g-tub',name:'Hohe Wanne oder Kiste',why:'Alle Flaschen und die Dose müssen gleichzeitig aufrecht darin stehen. Das Wasser reicht bis zur Schulter der Flaschen. Mindestfüllstand des Sous-vide-Stabs beachten.'}
 )],
 ['Chemie und Mischen',list(
  k&&c.fresh&&{id:'g-kit',name:'ADOX-Karton mit sechs verschiedenen Flaschen',why:'CD Part 1, CD Part 2, CD Part 3, BX Part 1, BX Part 2 und STAB. ADOX weist selbst darauf hin, dass selten eine Flasche doppelt ist und eine andere fehlt.',alt:'Etwas doppelt oder fehlend? Keinen Film verarbeiten und ADOX kontaktieren.',stop:true},
  k&&!c.fresh&&{id:'g-stock',name:'Flasche 1 · CD, Flasche 2 · BX, Flasche 3 · STAB',why:'Dein fertiger Ansatz. Alle drei eindeutig beschriftet.'},
  !k&&{id:'g-chem',name:c.r.chemistry+(c.r.steps.some(s=>s.mix)?' und '+c.r.steps.filter(s=>s.mix).slice(1).map(s=>s.mix).join(', '):''),why:'Haltbarkeit und Öffnungsdatum auf der Flasche prüfen, bevor etwas angesetzt wird.'},
  k&&c.fresh&&{id:'g-bottles',name:'3 Vorratsflaschen zu je 1 Liter',why:'Am besten braunes Glas, dicht schließend und randvoll. Luft lässt den Entwickler altern. Keine Getränkeflaschen, damit niemand daraus trinkt.'},
  {id:'g-jug',name:col?'Messbecher, 1 Liter':'Messbecher oder Messzylinder je Bad',why:col?'Für das Ansatzwasser. Ideal ist je Bad ein eigener Becher. Mit nur einem: nach jedem Bad gründlich ausspülen.':'Kleine Mengen Konzentrat genau abmessen, sonst stimmt die Verdünnung nicht.'},
  {id:'g-funnel',name:col?'3 Trichter, markiert mit 1, 2 und 3':'Trichter',why:col?'Jede Flasche bekommt ihren eigenen Trichter. Wenige Tropfen Bleichfix können den Farbentwickler unbrauchbar machen.':'Zum sauberen Umfüllen.',alt:col?'Nur ein Trichter? Nach jedem Kontakt innen und außen gründlich abspülen und trocknen.':''},
  {id:'g-stir',name:'Rührstab aus Kunststoff oder Glas',why:'Jeder Teil muss sich vollständig lösen, bevor der nächste dazukommt. Holz saugt Chemie auf und verschleppt sie.'},
  col&&{id:'g-water',name:'2 Krüge für warmes Wasser',why:'Für Vorwärmen und Zwischenwäsche. Nach dem Entwickler hast du keine Zeit, Wasser zu temperieren.'},
  col&&{id:'g-demin',name:'Demineralisiertes Wasser, etwa 0,5 Liter',why:'Für das letzte Bad. Hartes Leitungswasser hinterlässt Kalkflecken auf dem Film.',opt:true},
  {id:'g-waste',name:'Beschrifteter Abfallkanister',why:'Fotochemie darf nicht in den Abfluss. Sie gehört zur Schadstoffsammlung.'}
 )],
 ['Schutz',list(
  {id:'g-gloves',name:'Nitrilhandschuhe, mehrere Paar',why:col?'Farbentwickler kann Hautallergien auslösen. Ein frisches Paar nach dem Bleichfix verhindert außerdem Verschleppung.':'Chemie gehört nicht auf die Haut. Mit sauberen Handschuhen verschleppst du auch nichts.'},
  {id:'g-glasses',name:'Schutzbrille',why:'Beim Kippen und beim Öffnen der Kappe kann es spritzen.'},
  {id:'g-air',name:'Fenster oder Lüftung',why:(col?'Bleichfix':'Stoppbad und Fixierer')+' riecht stechend. Nicht in der Küche neben Lebensmitteln arbeiten.'}
 )],
 ['Arbeitsplatz',list(
  {id:'g-towel',name:'Zewa und ein Lappen',why:'Für Hände, Dose, Kappe, Tisch und Tropfen am Boden. Niemals für den nassen Film: Papier hinterlässt Fasern und Kratzer.'},
  {id:'g-label',name:'Klebeband und wasserfester Stift',why:'Beschriftet werden Flasche und Deckel. Vertauschte Deckel verunreinigen die Chemie genauso wie vertauschte Flaschen.'},
  {id:'g-phone',name:'Handy mit Ladekabel, aufgestellt',why:'Die App muss sichtbar bleiben. Ein gesperrtes Handy gibt keine Signale.'},
  {id:'g-clock',name:'Zweite Uhr',why:'Deine Rückversicherung, falls das Handy ausfällt.'}
 )],
 ['Trocknen',list(
  {id:'g-clips',name:2*c.rolls+' Klammern, '+(c.rolls===1?'eine davon':'die Hälfte davon')+' mit Gewicht',why:'Je Film eine oben zum Aufhängen und eine schwere unten, damit er sich nicht einrollt.',alt:'Wäscheklammern gehen. Unten zwei nehmen oder etwas Schweres anhängen.'},
  {id:'g-line',name:'Leine oder Stange, etwa 2 Meter hoch',why:'Ein Film mit 36 Aufnahmen ist rund 1,6 Meter lang und darf weder Boden noch Wand oder Nachbarfilm berühren.'},
  {id:'g-room',name:'Staubarmer Raum, meist das Bad',why:'Die nasse Schicht ist weich. Staub trocknet fest ein. Vorher kurz heiß duschen: Der Dampf bindet den Staub.'},
  {id:'g-sleeves',name:'Negativhüllen',why:'Nach dem Trocknen sofort hinein. Werden erst morgen gebraucht.',opt:true}
 )]]
}

export function place(c){
 const col=color(c)
 return list(
 {id:'p-line',name:'Zuerst die Trockenleine aufhängen',why:'Am Ende hältst du nasse Filme in der Hand. Dann ist es zu spät, nach Klammern zu suchen. Oben und unten alles bereit, darunter Zewa auf den Boden.'},
 {id:'p-zones',name:'Trockene und nasse Seite trennen',why:'Film, Spiralen und Handy auf die trockene Seite. Chemie, Wanne und Abfall auf die andere. Spritzer auf trockenem Film sind Flecken im Bild.'},
 {id:'p-label',name:col?'Flaschen und Deckel beschriften: 1 CD, 2 BX, 3 STAB':'Gefäße beschriften: Entwickler, Stopp, Fixierer',why:'Vertauschte Bäder sind der teuerste Fehler überhaupt. Kommt '+(col?'Bleichfix':'Fixierer')+' vor dem Entwickler in die Dose, ist jedes Bild gelöscht.',stop:true},
 {id:'p-order',name:'Flaschen von links nach rechts aufstellen',why:'So greifst du auch unter Zeitdruck automatisch richtig. Jede Flasche mit ihrem eigenen Trichter.'},
 col&&{id:'p-bath',name:`Wasserbad einschalten: ${c.r.temp} °C`,why:'Es braucht oft länger als gedacht. Wir nutzen die Zeit für Film und Chemie.'},
 {id:'p-towel',name:'Zewa-Blätter vorab abreißen und hinlegen',why:'Mit nassen Handschuhen an der Rolle zu ziehen endet im Chaos.'},
 {id:'p-calm',name:'Ruhe schaffen',why:'Kinder und Haustiere raus, Klingel und Anrufe stumm, Toilette vorher. Sobald der Entwickler in der Dose ist, kannst du nicht weg.'})
}

export function film(c){
 const col=color(c)
 if(c.preview)return list(
 c.loaded&&{id:'f-away',name:'Geladene Dose zukleben, beschriften und wegstellen',why:'Nicht mit Wasser füllen und nicht öffnen. Nasser Film quillt auf und müsste sofort entwickelt werden. Öffnest du die Dose bei Licht, sind alle Bilder weg.',stop:true},
 !c.loaded&&{id:'f-keep',name:'Echte Filme bleiben in der Patrone und im anderen Raum',why:'So kann beim Üben nichts passieren.',stop:true},
 {id:'f-parts',name:'Leere Übungsdose zusammensetzen',why:'Spiralen auf das Achsrohr, in die Dose, Lichtschutzdeckel drehen, bis er einrastet, dann die wasserdichte Kappe. Mach es dreimal. Beim dritten Mal mit geschlossenen Augen.'},
 {id:'f-caps',name:'Beide Deckel unterscheiden lernen',why:'Beim Badwechsel geht nur die kleine, wasserdichte Kappe ab. Der große Lichtschutzdeckel bleibt zu. Diese Verwechslung kostet den Film.',stop:true})
 const check=col?{id:'f-type',name:'Auf jeder Patrone stand „C-41“',why:'Klassischer Schwarzweißfilm wird in diesem Prozess komplett gelöscht, denn sein Bild besteht aus Silber und genau das löst der Bleichfix heraus. Diafilm (E-6) braucht einen anderen Prozess.',stop:true}
  :{id:'f-type',name:'Es ist wirklich '+c.r.film,why:'Die Zeit gilt nur für diesen Film und für EI '+c.r.ei+'.',stop:true}
 return list(
 c.tank&&{id:'f-name',name:'Auf der Dose steht: '+c.tank.names.join(' + '),why:'Steht etwas anderes oder gar nichts darauf, hast du vielleicht die falsche Dose in der Hand.',stop:true},
 check,
 col&&{id:'f-cine',name:c.tank?.names.some(cine)?'Dieser Kinofilm trägt laut Packung keine Remjet-Schicht':'Kein Kinofilm mit Remjet-Schicht dabei',why:'Die schwarze Schicht verschmutzt alle Bäder. Solcher Film braucht vorher den Remjet-Entferner RJR von ADOX. Diesen Schritt enthält die App noch nicht, also hier bitte stoppen.',stop:true},
 {id:'f-tube',name:'Das Achsrohr ist sicher in der Dose',why:(c.tank?.tube?'Beim Laden hast du das bestätigt. ':'')+'Ohne Achsrohr fällt Licht durch den Trichter auf den Film, auch bei geschlossenem Deckel. Unsicher? Nicht nachsehen. In völliger Dunkelheit öffnen, ertasten, wieder schließen.',stop:true},
 {id:'f-lid',name:'Lichtschutzdeckel ist eingerastet',why:'Nur am geschlossenen Deckel prüfen, ob er fest sitzt. Nicht aufdrehen. Ein Streifen Klebeband darüber verhindert den falschen Griff.',stop:true},
 {id:'f-same',name:col?'Alle Filme normal belichtet':'Alle Filme mit EI '+c.r.ei+' belichtet',why:col?'Bei C-41 haben alle Filme dieselbe Zeit, egal ob ISO 100 oder 800, Kodak oder Fuji. Gold 200 und Portra 400 dürfen zusammen in die Dose. Nur absichtlich unterbelichtete Filme (Push) brauchen eine andere Zeit.':'Filme mit unterschiedlicher Zeit gehören nicht in dieselbe Dose.'})
}

// Sequential: shown one at a time, because order matters and nothing can be taken back out.
export function mixing(c){
 const warm=Math.min(45,c.r.temp+10),p=c.preview,look=p?'So sieht es mit echter Chemie aus: ':'Kontrolle: ',part=n=>p?`200 ml Wasser als „${n}“`:`${n}, ganze Flasche (200 ml)`
 if(kit(c)&&c.fresh)return [
 {name:'Sechs Etiketten laut vorlesen',text:'CD Part 1, CD Part 2, CD Part 3, BX Part 1, BX Part 2, STAB. Stell die drei CD links, die zwei BX in die Mitte und STAB rechts.',why:'Der Kit wird von Hand gepackt. Jetzt fällt eine falsche Flasche noch auf, später nicht mehr.',stop:true},
 {name:`Für Flasche 1 · CD: 400 ml Wasser mit ${warm} °C`,text:'In den sauberen Messbecher.',why:`Wärmer als nötig, weil die Lösung beim Mischen abkühlt. Erlaubt sind 20 bis 45 °C. Wir fangen mit dem Entwickler an, weil jetzt garantiert alles frei von Bleichfix ist.`,bath:'CD'},
 {name:part('CD Part 1'),text:'Langsam einrühren.',why:look+'Die Lösung bleibt klar.',bath:'CD'},
 {name:part('CD Part 2'),text:'Erst dazugeben, wenn Part 1 gelöst ist.',why:look+'Die Lösung wird plötzlich pink. Das ist richtig so.',bath:'CD'},
 {name:part('CD Part 3'),text:'Einrühren, ohne Luft einzuschlagen.',why:look+'Die Lösung wird wieder gelblich. Bleibt sie pink oder klar, stimmt die Reihenfolge nicht. Dann hier aufhören.',bath:'CD',stop:true},
 {name:'1.000 ml prüfen und in Flasche 1 füllen',text:'Trichter 1. Deckel mit der Aufschrift CD sofort schließen.',why:'Zu wenig Volumen heißt: Etwas fehlt. Luft lässt den Entwickler altern, deshalb gleich verschließen.',bath:'CD'},
 {name:'Becher, Rührstab und Handschuhe abspülen',text:'Gründlich mit warmem Wasser, dann mit Zewa trocknen.',why:'Ab jetzt kommt Bleichfix ins Spiel. Flasche 1 bleibt zu.',bath:'W'},
 {name:`Für Flasche 2 · BX: 600 ml Wasser mit ${warm} °C`,text:'In den sauberen Messbecher.',why:'Andere Wassermenge als beim Entwickler, weil nur zwei Teile dazukommen.',bath:'BX'},
 {name:part('BX Part 1'),text:'Einrühren. Kopf nicht darüber halten.',why:'Das ist das Bleichmittel. Es ist dunkel und macht Flecken.',bath:'BX'},
 {name:part('BX Part 2'),text:'Einrühren, Fenster auf.',why:'Das ist der Fixieranteil.',bath:'BX'},
 {name:'1.000 ml prüfen und in Flasche 2 füllen',text:'Trichter 2, Deckel BX. Danach Becher und Rührstab besonders gründlich spülen und Handschuhe wechseln.',why:'Bleichfix im Entwickler ist der klassische Farbfehler: flaue Bilder und falsche Maske. Auch alle späteren Filme wären betroffen.',bath:'BX',stop:true},
 {name:'Für Flasche 3 · STAB: 800 ml Wasser',text:'Am besten etwa 270 ml Leitungswasser und 530 ml demineralisiertes Wasser, handwarm.',why:'ADOX empfiehlt diese Mischung gegen Kalkflecken. Hast du weiches Wasser, reicht Leitungswasser.',bath:'STAB'},
 {name:part('STAB'),text:'Langsam rühren, nicht schütteln. In Flasche 3 füllen, Deckel STAB.',why:'Das Bad enthält Netzmittel und schäumt. Schaum hinterlässt Ränder auf dem Film.',bath:'STAB'},
 ...(p?[]:[{name:'Datum und „0 Filme“ auf alle Flaschen schreiben',text:'Die App merkt sich beides zusätzlich.',why:'Der Entwickler hält angesetzt bis zu sechs Wochen, und die Zeiten hängen davon ab, wie viele Filme schon durch sind.'}])]
 if(kit(c))return [
 {name:'Beschriftung aller drei Flaschen prüfen',text:'1 CD, 2 BX, 3 STAB. Auch die Deckel.',why:'Ist eine Flasche nicht eindeutig, wird sie nicht benutzt.',stop:true},
 {name:'Alter und Zähler vergleichen',text:`Steht auf der Flasche dieselbe Filmzahl wie in der App (${c.used||0})?`,why:'Nach je vier Filmen verlängern sich Entwicklung und Bleichfix. Ein falscher Zähler bedeutet eine falsche Zeit.',stop:true},
 {name:'Farbentwickler ansehen',text:'Frisch ist er gelblich.',why:'Ist er deutlich nachgedunkelt oder trüb, opfere keine wichtigen Filme. Im Zweifel neu ansetzen.',bath:'CD'},
 {name:'Füllstand prüfen',text:`Jede Flasche muss mindestens ${c.vol} ml enthalten.`,why:'Was nicht bedeckt ist, wird nicht entwickelt.'}]
 const baths=c.r.steps.filter(s=>s.mix)
 if(!baths.length)return [{name:'Bäder nach Packungsanleitung ansetzen',text:c.r.note||'Mengen und Reihenfolge stehen auf der Packung.',why:'Für dieses eigene Rezept kennt die App keine geprüften Mischmengen. Je Bad ein sauberes Gefäß verwenden.',stop:true}]
 return baths.map((s,i)=>{const stock=c.vol/(1+s.ratio),f=n=>n.toLocaleString('de-DE',{maximumFractionDigits:1})
  return {name:`${s.title}: ${f(stock)} ml ${s.mix}${p?' (Übung: Wasser)':''} + ${f(c.vol-stock)} ml Wasser`,text:`Verdünnung 1+${s.ratio}, zusammen ${c.vol} ml, ${c.r.temp} °C.`,why:(i?'Becher vorher ausspülen. ':'Entwickler zuerst, solange alles sauber ist. ')+(s.developer?'Verdünnten Entwickler nur einmal verwenden.':'Nicht mit dem Entwickler in Berührung bringen.')}})
}

// Measured values the app judges before the film gets wet.
export function probes(c){
 if(color(c))return [{id:'dev',name:kit(c)?'Flasche 1 · CD':'Farbentwickler',target:c.r.temp,tol:1},{id:'bx',name:kit(c)?'Flasche 2 · BX':'Bleichfix',target:c.r.temp,tol:2}]
 return [{id:'dev',name:'Entwickler',target:c.r.temp,tol:.5}]
}
export function judge(p,value){
 const v=Number(String(value??'').replace(',','.'))
 if(!String(value??'').trim()||!Number.isFinite(v))return {ok:false,text:'Noch nicht gemessen'}
 const d=Math.round((v-p.target)*10)/10,n=Math.abs(d).toLocaleString('de-DE')
 if(Math.abs(d)>p.tol)return {ok:false,text:d>0?`${n} °C zu warm. Flasche geschlossen abkühlen lassen, umdrehen, neu messen.`:`${n} °C zu kalt. Im Wasserbad lassen, umdrehen, neu messen.`}
 return {ok:true,text:d?`Im erlaubten Bereich (${d>0?'+':'−'}${n} °C)`:'Genau richtig'}
}
export const temperature=c=>color(c)?[
 {id:'t-in',name:'Alle Flaschen geschlossen ins Wasserbad, Dose noch draußen',why:'Die Dose mit dem Film wird gleich eigens vorgewärmt.'},
 {id:'t-wait',name:'Flaschen ab und zu vorsichtig umdrehen',why:'Außen warm heißt nicht innen warm. Ein Liter braucht im Wasserbad seine Zeit.'},
 {id:'t-wash',name:`Zwei Krüge Wasser mit ${c.r.temp} °C füllen und ins Bad stellen`,why:`Je Krug mindestens ${c.vol} ml: einer zum Vorwärmen, einer für die Zwischenwäsche.`},
 {id:'t-clean',name:'Thermometer zwischen den Flaschen abspülen und abtrocknen',why:'Immer zuerst im Entwickler messen, dann im Bleichfix. Das Thermometer verschleppt sonst Bleichfix in Flasche 1.',stop:true}]:[
 {id:'t-in',name:`Alle Bäder und das Waschwasser auf ${c.r.temp} °C bringen`,why:'Große Temperatursprünge belasten die Schicht und können das Korn vergröbern.'}]

export const go=c=>list(
 {id:'z-lid',name:'Der Lichtschutzdeckel bleibt bis zum Ende des '+(color(c)?'Bleichfix':'Fixierers')+' zu',why:'Beim Badwechsel nehme ich nur die kleine wasserdichte Kappe ab.',stop:true},
 {id:'z-order',name:color(c)?'Reihenfolge sitzt: Wasser, 1 CD, Wasser, 2 BX, Wasser, 3 STAB':'Reihenfolge sitzt: '+c.r.steps.map(s=>s.title).join(', '),why:'Einmal laut aufsagen und dabei auf jede Flasche zeigen.',stop:true},
 kit(c)&&{id:'z-back',name:'Jedes Bad kommt in seine eigene Flasche zurück',why:'Anders als bei vielen Schwarzweißentwicklern wird hier nichts weggeschüttet. CD in 1, BX in 2, STAB in 3.',stop:true},
 {id:'z-safe',name:'Handschuhe und Brille an, Fenster offen',why:'Ab jetzt hast du keine Hand mehr frei.'},
 {id:'z-phone',name:'Handy am Strom, laut, Display sichtbar',why:'Signale unten testen. Die Uhr läuft bei gesperrtem Handy weiter, der Ton aber nicht.'},
 {id:'z-vol',name:`Füllmenge ${c.vol} ml passt zum Aufdruck am Dosenboden`,why:`Zu wenig Flüssigkeit heißt: Der obere Rand des Films bleibt unentwickelt. Die Angabe für ${films(c)} steht auf der Dose.`,stop:true})

const capTip='Nur die wasserdichte Kappe abnehmen, nie den Lichtschutzdeckel.'
const guides={
 'C-41':{
 'Vorwärmen':{bath:'W',out:'Wegschütten',ready:'Krug mit warmem Wasser',
  how:['Warmes Wasser durch den Trichter einfüllen.','Wasserdichte Kappe aufdrücken, Dose ins Wasserbad stellen.','Währenddessen Flasche 1 · CD ein letztes Mal messen.','Beim Signal alles ausgießen und gut abtropfen lassen.'],
  why:'Eine kalte Dose kühlt den Entwickler sofort ab. Bei Schwarzweiß gleichst du das über die Zeit aus. Bei Farbe reagieren drei Schichten unterschiedlich, das Ergebnis wäre ein Farbstich.',
  oops:[['Das Wasser kommt farbig heraus','Normal. Das ist die Lichthofschutzschicht des Films.'],['Ich brauche länger','Kein Problem. Die Dose bleibt warm im Bad, bis der Entwickler bereit ist.']]},
 'Farbentwicklung':{bath:'CD',out:'Zurück in Flasche 1 · CD',ready:'Flasche 1 · CD, geöffnet, und Trichter 1',
  how:['Uhr starten und im selben Moment zügig eingießen.','Kappe drauf, Dose flach auf den Tisch stoßen. Das löst Luftblasen, die sonst runde Flecken geben.','30 Sekunden langsam kippen, am besten im Wasserbad.','Danach bei jedem Signal einmal kippen und zurück ins Bad.','Beim Signal „Ausgießen“ sofort leeren. Die 10 Sekunden dafür sind eingerechnet.'],
  why:'Das wichtigste Bad. Hier entstehen Dichte und Farbe, und nur hier entscheiden Sekunden und Grad. Alles danach verzeiht mehr.',
  oops:[['Ein paar Sekunden zu spät','Sofort ausgießen und normal weitermachen. Die Negative werden etwas dichter, das fängt der Scan meist auf.'],['Die Temperatur ist gefallen','Dose ins Bad zurück, Zeit normal zu Ende führen und notieren. Nicht mitten im Bad an der Zeit schrauben.'],['Die Kappe tropft','Kappe neu festdrücken, mit Zewa abwischen, weiterkippen. Der Lichtschutzdeckel bleibt zu.'],['Ich habe Bleichfix statt Entwickler eingefüllt','Dann sind diese Filme leider verloren. Schütte den Inhalt nicht in Flasche 1, sonst verdirbst du auch den Entwickler für die nächsten Filme.']]},
 'Zwischenwäsche':{bath:'W',out:'In den Abfallkanister',ready:'Zweiter Krug mit warmem Wasser',
  how:['Warmes Wasser sofort einfüllen und die Uhr starten.','Fortlaufend kippen.','Beim Signal vollständig ausgießen und kurz abtropfen lassen.'],
  why:'Das Wasser verdünnt den Entwickler im Film und bremst ihn. Bei C-41 übernimmt es die Rolle deines Stoppbads. Außerdem gelangt so weniger Entwickler in den Bleichfix.',
  oops:[['Das Wasser ist etwas kühler','Bis 5 °C Abweichung sind hier erlaubt.']]},
 'Bleichfixieren':{bath:'BX',out:'Zurück in Flasche 2 · BX',ready:'Flasche 2 · BX und Trichter 2. Flasche 1 ist geschlossen.',
  how:['Flasche 2 eingießen, Uhr starten, Kappe drauf.','30 Sekunden langsam kippen.','Kappe einmal kurz lüften, vom Gesicht weg. Es kann sich Druck aufbauen. '+capTip,'Danach bei jedem Signal einmal kippen.','In Flasche 2 zurückgießen. Nicht in Flasche 1.'],
  why:'Neben dem Farbbild liegt jetzt noch schwarzes Silber im Film. Der Bleichfix löst es heraus, übrig bleiben reine Farben. Zu kurz macht die Bilder bräunlich und flau. Etwas länger schadet nicht.',
  oops:[['Ich habe die Zeit überschritten','Bis zu 50 % länger ist laut ADOX in Ordnung.'],['Ich habe Bleichfix in Flasche 1 gegossen','Der Film in der Dose ist nicht betroffen. Der Entwickler ist aber verdorben: Flasche 1 als Abfall markieren und neu ansetzen.'],['Ich war zu kurz','Gleich noch einmal einfüllen und nachholen. Das geht sogar später noch.'],['Es zischt beim Öffnen','Das ist der Druck. Kappe langsam lösen, Brille aufbehalten.']]},
 'Schlusswässerung':{bath:'W',out:'Wasser ablaufen lassen',ready:'Viel warmes Wasser, 30 bis 40 °C. Wasserhahn einstellen.',
  how:['Jetzt darf der Lichtschutzdeckel ab. Der Film ist nicht mehr lichtempfindlich.','Warmes Wasser laufen lassen oder jede Minute komplett wechseln.','Den Film auf der Spirale lassen und die Schicht nicht berühren.'],
  why:'Alle Chemie muss heraus, sonst verfärben sich die Negative mit den Jahren. Kein kaltes Wasser: Der Temperaturschock kann die weiche Schicht schädigen.',
  oops:[['Der Film sieht milchig oder seltsam aus','Nasser Farbfilm täuscht. Urteile erst, wenn er trocken ist.'],['Ich sehe gar keine Bilder, aber die Randschrift ist da','Dann war die Entwicklung in Ordnung und der Film wohl unbelichtet.'],['Auch die Randschrift fehlt','Dann hat der Entwickler nicht gewirkt, oder zuerst kam Bleichfix hinein. Vor dem nächsten Film die Chemie prüfen.']]},
 'Stabilisieren':{bath:'STAB',out:'Zurück in Flasche 3 · STAB',ready:'Flasche 3 · STAB und Trichter 3',
  how:['STAB in die offene Dose gießen.','Spiralen langsam heben und senken. Nicht kippen, sonst schäumt es.','Nach der Zeit herausnehmen und NICHT mehr abspülen.'],
  why:'Das Bad schützt die Farben und enthält Netzmittel: Das Wasser läuft als Film ab, statt Tropfen zu bilden. Mit Nachspülen wäre beides wieder weg.',
  oops:[['Es schäumt','Kurz warten und den Schaum am Rand abstreifen, bevor du den Film herausziehst.'],['Ich habe aus Versehen nachgespült','Einfach noch einmal eine Minute ins STAB.']]}
 },
 'SW':{
 'Entwickeln':{out:'In den Abfallkanister',ready:'Entwickler',how:['Uhr starten, zügig eingießen, Kappe drauf.','Dose aufstoßen gegen Luftblasen.','Im angezeigten Rhythmus kippen.'],why:'Zeit, Temperatur und Bewegung bestimmen Dichte und Kontrast.',oops:[['Die Kappe tropft','Neu festdrücken. Der Lichtschutzdeckel bleibt zu.']]},
 'Stoppbad':{out:'Zurück ins Gefäß oder Abfallkanister',ready:'Stoppbad',how:['Sofort nach dem Entwickler eingießen.','Sanft bewegen.'],why:'Die Säure beendet die Entwicklung schlagartig.',oops:[]},
 'Fixieren':{out:'Zurück ins Fixiergefäß',ready:'Fixierer',how:['Eingießen, Uhr starten, im Rhythmus kippen.',capTip],why:'Löst das unbelichtete Silbersalz. Erst danach darf Licht an den Film.',oops:[['Der Film ist milchig','Er ist noch nicht ausfixiert. Zurück in den Fixierer.']]},
 'Wässern':{out:'Wasser ablaufen lassen',ready:'Wasser mit ähnlicher Temperatur',how:['Jetzt darf der Deckel ab.','Fließend wässern oder häufig wechseln.'],why:'Fixiererreste machen Negative mit der Zeit fleckig.',oops:[]},
 'Schlussbad':{out:'Ablaufen lassen',ready:'Netzmittel in destilliertem Wasser',how:['Spiralen langsam eintauchen, ohne Schaum.','Nicht mehr abspülen.'],why:'Das Wasser läuft gleichmäßig ab und hinterlässt keine Flecken.',oops:[]}
 }
}
export const guide=(r,s)=>guides[r.process]?.[s.title]||{out:'',ready:s.mix||s.title,how:[],why:'',oops:[]}
// Developer, stop/rinse and fix follow each other without a pause: one tap ends a bath and starts the next clock.
export function handover(r,i){
 const d=r.steps.findIndex(s=>s.developer)
 return d>=0&&i>=d&&i<d+2&&!!r.steps[i+1]?.duration
}
export const bottles={W:['Wasser','Warm, aus dem Krug'],CD:['Flasche 1','CD · Farbentwickler'],BX:['Flasche 2','BX · Bleichfix'],STAB:['Flasche 3','STAB · Stabilisierbad']}

export const dry=c=>list(
 {id:'d-hands',name:'Frische, saubere Handschuhe oder gewaschene Hände',why:'Die Schicht ist jetzt weich wie nasses Papier. Nur an den Kanten und am Filmende anfassen.'},
 {id:'d-out',name:'Spirale öffnen, Film herausheben',why:'Spiralhälften auseinanderdrehen und den Film herausnehmen, statt ihn durch die Führung zu ziehen. Das vermeidet Kratzer.'},
 {id:'d-hang',name:'Obere Klammer an das Filmende, aufhängen, Gewicht nach unten',why:'Zwischen den Filmen eine Handbreit Platz. Aneinanderklebende nasse Filme lassen sich nicht mehr schadlos trennen.'},
 {id:'d-wipe',name:'Nicht abstreifen. Abtropfen lassen',why:'Meine klare Empfehlung für dich: keine Abstreifzange, kein Zewa, keine Finger. Ein Sandkorn in der Zange zieht einen Kratzer über alle Bilder, und der bleibt für immer. Wasserflecken kannst du dagegen mit einem neuen STAB-Bad beheben. Das Netzmittel erledigt den Rest. Hängt unten ein dicker Tropfen, nimm ihn mit einer Zewa-Ecke nur an der Filmkante ab.',stop:true},
 {id:'d-leave',name:'Tür zu und einige Stunden hängen lassen',why:'Kein Föhn, kein Ventilator: Beides wirbelt Staub in die weiche Schicht. Über Nacht ist ideal. Fertig ist er, wenn er sich glatt und nicht mehr klebrig anfühlt, an der Kante getestet.'})
export const clean=c=>list(
 kit(c)&&{id:'c-close',name:'Alle Flaschen mit dem richtigen Deckel verschließen',why:'1 CD, 2 BX, 3 STAB. Möglichst wenig Luft in der Flasche. Kühl, dunkel und für Kinder unerreichbar lagern, nicht bei Lebensmitteln.',stop:true},
 kit(c)&&!c.preview&&{id:'c-count',name:`Filmzahl auf die Flaschen schreiben: ${c.used}`,why:'Davon hängt beim nächsten Mal die Zeit ab. Die App hat den Zähler schon erhöht.'},
 {id:'c-reels',name:'Dose und Spiralen heiß abspülen, ohne Seife',why:(color(c)?'STAB':'Netzmittel')+' trocknet klebrig an. Dann hakt der nächste Film beim Einspulen. Spiralen mit einer alten Zahnbürste ausbürsten.'},
 {id:'c-dry',name:'Spiralen komplett trocknen lassen, am besten über Nacht',why:'Für deine nächsten Filme heißt das: heute nur so viele Dosen, wie du trockene Spiralen hast.'},
 {id:'c-wipe',name:'Flächen, Trichter und Thermometer abwischen',why:'Eingetrocknete Chemie wird zu Staub und landet auf dem nächsten Film.'},
 {id:'c-waste',name:'Abfallkanister verschließen und beschriften',why:'Zur Schadstoffsammlung oder zum Wertstoffhof. Nicht in den Abfluss.'},
 c.preview&&{id:'c-switch',name:'Wasser aus allen Flaschen, Krügen und der Übungsdose gießen und trocknen',why:'Restwasser würde beim echten Ansatz die Chemie verdünnen.',stop:true})

// ADOX C-TEC 41 troubleshooting table, 9/2026, paraphrased.
export const faults=[
 ['Blasse Bilder, Maske normal','Der Film war unterbelichtet. Belichtungsmessung prüfen.'],
 ['Blasse Bilder, wenig Kontrast, Maske zu hell','Unterentwickelt: zu kurz oder zu kalt. Beim nächsten Mal Temperatur in der Flasche prüfen und 15 bis 30 Sekunden länger entwickeln.'],
 ['Maske bräunlich','Zu kurz im Bleichfix oder Bleichfix falsch angesetzt. Lässt sich retten: noch einmal bleichfixieren, wässern, stabilisieren.'],
 ['Milchige Schlieren nach dem Trocknen','Bleichfix oder Benetzung unvollständig. Lässt sich retten: noch einmal bleichfixieren, wässern, stabilisieren.'],
 ['Weißliche Flecken','Kalk. Film erneut in STAB baden, das mit zwei Dritteln demineralisiertem Wasser angesetzt ist.'],
 ['Maske in falscher Farbe, Bilder flau und grau','Bleichfix ist in den Entwickler geraten. Entwickler neu ansetzen, bevor der nächste Film hineinkommt.']]

// --- Loading course. c = {rolls, bag, preview, names} ---
const two=c=>c.rolls>1
export const lgear=c=>list(
 c.preview?{id:'l-dummy',name:'Opferfilm',why:'Ein abgelaufener oder billiger Film zum Üben, den du mehrmals einspulst. Kein Film mit Bildern.',alt:'Frag im Fotolabor oder Drogeriemarkt nach altem Film. Notfalls opfere die günstigste neue Rolle. Das kostet weniger als ein verlorener Urlaub.'}
 :{id:'l-films',name:c.rolls+' × belichteter Film: '+c.names.filter(Boolean).join(' und '),why:'Lies die Patronen noch einmal ab. Alles in einer Dose durchläuft denselben Prozess.',stop:true},
 c.preview&&{id:'l-away',name:'Alle echten Filme und geladenen Dosen sind weggeräumt',why:'Beim Üben wird bei Licht geöffnet. Nichts Echtes darf in Reichweite liegen.',stop:true},
 {id:'l-tank',name:'Leere Dose',why:'Hineinsehen, auch wenn du sicher bist. Achtung: Liegt schon ein Film darin, ist er damit verloren. Nimm deshalb nur eine Dose, die nicht beschriftet oder zugeklebt ist.',stop:true},
 {id:'l-tube',name:'Achsrohr',why:'Es hält die Spiralen und macht den Trichter lichtdicht. Ohne Achsrohr fällt Licht auf den Film, auch bei geschlossenem Deckel.',stop:true},
 {id:'l-lid',name:'Lichtschutzdeckel',why:'Der große Deckel mit dem Trichter. Die kleine wasserdichte Kappe brauchst du erst beim Entwickeln.'},
 {id:'l-reels',name:c.rolls+' × Filmspirale, auf 35 mm eingestellt, staubtrocken',why:'Ein einziger Tropfen lässt den Film kleben. Prüfe, ob die Kugeln im Einlauf frei rollen und die Hälften sich leicht gegeneinander drehen.',alt:'Hakt etwas? Heiß abspülen, mit einer alten Zahnbürste reinigen und über Nacht trocknen.'},
 {id:'l-scissors',name:'Kleine Schere mit runder Spitze',why:'Spitze Scheren stechen Löcher in den Sack. Jedes Loch ist ein Lichtleck.'},
 {id:'l-opener',name:'Patronenöffner oder Flaschenöffner',why:'Zum Abhebeln des flachen Patronendeckels.'},
 c.bag&&{id:'l-bag',name:'Wechselsack, geprüft',why:'Innen nach außen wenden und ausschütteln: Staub und Filmreste kratzen. Beide Reißverschlüsse und die Gummibündchen ansehen.'},
 c.bag&&{id:'l-box',name:'Flache Schale oder Karton für innen',why:'Hält den Stoff hoch und die Teile zusammen. Sonst liegt der Sack auf dem Film und die Schere ist verschwunden.',opt:true},
 {id:'l-hands',name:'Hände gewaschen und wirklich trocken',why:'Fett und Feuchtigkeit gibt Flecken. '+(c.bag?'Im Sack schwitzen die Hände schnell.':'')},
 {id:'l-watch',name:'Uhr, Smartwatch, Fitnessband und Ringe abgelegt',why:'Ein aufleuchtendes Display am Handgelenk belichtet den Film. Ringe kratzen.',stop:true})

export const ldry=c=>list(
 {id:'y-parts',name:'Dose bei Licht leer zusammensetzen',why:'Spiralen auf das Achsrohr, hinein in die Dose, Deckel drehen bis er einrastet. Merke dir, wie sich das Einrasten anfühlt.'},
 {id:'y-side',name:'Einlauf der Spirale mit dem Daumen finden',why:'Zwei kleine Nasen liegen direkt nebeneinander an der Öffnung. Zeigt die Öffnung nach oben und zu dir, liegt die Spirale richtig.'},
 {id:'y-walk',name:'Drehbewegung üben',why:'Abwechselnd links und rechts eine Hälfte vor und zurück drehen. Die Kugeln greifen den Film und ziehen ihn hinein. Nicht schieben.'},
 {id:'y-blind',name:'Alles einmal mit geschlossenen Augen',why:'Öffnung finden, drehen, aufstecken, Deckel einrasten. Klappt es zweimal hintereinander, bist du bereit.'},
 {id:'y-leader',name:'Ragt die Filmzunge noch aus der Patrone?',why:'Dann hast du es leichter: Bei Licht nur die schmale Zunge gerade abschneiden, Ecken leicht runden und höchstens die ersten Zentimeter in die Spirale einführen. Diese Stelle ist ohnehin belichtet. Nicht weiter herausziehen.',opt:true})

export const lbag=c=>list(
 {id:'b-room',name:c.bag?'Schattiger Platz, kein direktes Sonnenlicht':'Raum fünf Minuten lang dunkel geprüft',why:c.bag?'Ein Wechselsack ist gut, aber nicht perfekt. Gedämpftes Raumlicht gibt dir Reserve.':'Nach fünf Minuten sehen deine Augen jedes Lichtleck. Türspalt mit einem Handtuch abdichten.'},
 {id:'b-count',name:`Hineinlegen und laut mitzählen: Dose, Deckel, Achsrohr, ${c.rolls} × Spirale, ${c.rolls} × Film, Schere, Öffner`,why:'Was jetzt draußen liegt, kannst du nicht mehr holen, sobald der erste Film offen ist.',stop:true},
 {id:'b-sort',name:'Links Filme und Werkzeug, rechts Spiralen und Dose',why:'Deckel mit der Öffnung nach oben, Achsrohr in der Dose. So findest du alles blind.'},
 {id:'b-phone',name:'Handy bleibt draußen, gut sichtbar aufgestellt',why:c.bag?'Der nächste Schritt zeigt alles auf einer Seite. Du musst nichts antippen.':'Im dunklen Raum darf das Handy nicht dabei sein. Präge dir die Reihenfolge vorher ein.',stop:!c.bag},
 c.bag&&{id:'b-zip',name:'Inneren und äußeren Reißverschluss ganz schließen',why:'Erst innen, dann außen. Danach beide Arme bis über die Bündchen hinein, Ärmel hochgeschoben.',stop:true},
 c.bag&&{id:'b-check',name:'Im Sack noch einmal alles ertasten',why:'Noch ist kein Film offen. Fehlt etwas, kannst du jetzt gefahrlos abbrechen.'})

// Short titles: the whole list must fit one phone screen, because nobody can scroll with both hands in the bag.
export const dark=c=>[
 ['Patrone öffnen','Flachen Deckel abhebeln, Filmrolle herausnehmen. Locker halten, nur an den Kanten anfassen.'],
 ['Anfang gerade schneiden','Zunge abschneiden, Ecken leicht runden.'],
 ['Einlauf suchen, Film unter die Nasen','Nasen mit dem Daumen ertasten, Film flach darunterschieben, bis er hinter den Kugeln liegt.'],
 ['Langsam eindrehen','Abwechselnd vor und zurück. Langsam, denn schnelles Ziehen kann im Dunkeln Funken auslösen.'],
 ['Ende abschneiden, ganz eindrehen','Am Spulenkern abschneiden, die letzten Zentimeter mit eindrehen, den Kern weglegen.'],
 ['Spiralen auf das Achsrohr',(two(c)?'Beide':'Die volle nach unten, die leere darüber')+'. Bis ganz nach unten schieben.'],
 ['Alles in die Dose','Das breite Ende des Achsrohrs steht unten.'],
 ['Deckel drehen, bis er einrastet','Rundum fühlen, ob er gerade sitzt. Leicht daran ziehen.'],
 ['Tasten, dann erst öffnen','Liegt noch ein Film lose herum? Wenn nicht, darf Licht an.']]
export const perFilm=5
export const darkHelp=[
 ['Der Film klemmt','Nicht drücken. Einige Zentimeter zurückziehen, Spirale leicht auf die Hand klopfen, weiterdrehen. Hilft das nicht: Film ganz heraus, Anfang neu schneiden und von vorn.'],
 ['Die Hände sind feucht, alles klebt','Pause machen, aber sicher: Film lose aufrollen, mit dem Achsrohr in die Dose legen, Deckel einrasten. Dann darfst du den Sack öffnen, Hände trocknen und lüften.'],
 ['Der Film ist heruntergefallen','Ruhig bleiben, im Sack geht nichts verloren. An den Kanten aufnehmen und locker aufrollen.'],
 ['Ich finde ein Teil nicht','Alles Offene wie oben in die Dose. Nie den Reißverschluss öffnen, solange Film frei liegt.'],
 ['Der Film hat geknackt oder geknickt','Weitermachen. Ein Knick kostet höchstens ein Bild. Achte darauf, dass sich die Lagen nicht berühren.']]
export const llabel=c=>list(
 {id:'e-lid',name:'Deckel ist eingerastet und das Achsrohr ist drin',why:'Du hast es gerade selbst eingesetzt. In zwei Wochen weißt du das nicht mehr, deshalb merkt es sich die App.',stop:true},
 !c.preview&&{id:'e-tape',name:'Klebestreifen über Deckel und Dose',why:'Schützt vor dem gedankenlosen Aufdrehen.'},
 !c.preview&&{id:'e-note',name:'Auf den Streifen schreiben: '+c.names.filter(Boolean).join(' + ')+', Datum, „GELADEN“',why:'Eine geladene und eine leere Dose sehen genau gleich aus.',stop:true},
 c.preview&&{id:'e-look',name:'Dose bei Licht öffnen und das Ergebnis ansehen',why:'Jede Lage muss in ihrer eigenen Rille liegen. Berühren sich zwei Lagen, kommt dort keine Chemie hin und das Bild fehlt.'},
 {id:'e-store',name:c.preview?'Opferfilm zurückrollen und aufheben':'Kühl und trocken lagern, bald entwickeln',why:c.preview?'Übe, bis es dreimal nacheinander ohne Haken klappt.':'Belichteter Farbfilm verändert sich langsam. Ein paar Tage sind kein Problem.'})
