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
  c.preview&&{id:'g-practice',name:'Leere Übungsdose mit Spiralen',why:'Der Probelauf läuft mit Wasser. '+(c.loaded?'Deine geladene Dose bleibt dabei geschlossen im Schrank.':'Der echte Film bleibt in seiner Patrone.'),alt:'Keine zweite Dose? Nimm ein dicht schließendes Gefäß mit ähnlichem Volumen, zum Beispiel eine saubere Schraubflasche. Eingießen, Kippen, Ausgießen und Timing lassen sich damit genauso üben.'},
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
  col&&{id:'g-scale',name:'Küchenwaage',why:`Damit weißt du sicher, wie viel ${c.vol} ml sind: ${c.vol} g Wasser sind genau ${c.vol} ml. Wir wiegen nur Wasser, nie Chemie.`,alt:`Keine Waage? Miss ${c.vol} ml Wasser mit dem Messbecher ab und gieße es um.`},
  col&&{id:'g-cups',name:`3 Becher, markiert mit 1, 2 und 3, je mindestens ${c.vol+150} ml`,why:'Jedes Bad steht darin fertig abgemessen bereit. Beim Badwechsel gießt du einfach den ganzen Becher in die Dose und musst nichts schätzen.',alt:'Große Gläser oder Plastikbecher gehen auch. Danach nie wieder für Lebensmittel verwenden.'},
  {id:'g-funnel',name:col?'3 Trichter, markiert mit 1, 2 und 3':'Trichter',why:col?'Nur für die Flaschen: zum Abfüllen und zum Zurückgießen. In die Dose gießt du ohne Trichter, ihr Deckel hat selbst eine Einfüllöffnung. Jede Flasche bekommt ihren eigenen Trichter. Wenige Tropfen Bleichfix können den Farbentwickler unbrauchbar machen.':'Zum sauberen Umfüllen.',alt:col?'Nur ein Trichter? Nach jedem Kontakt innen und außen gründlich abspülen und trocknen.':''},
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
 {id:'p-label',name:col?'Flaschen und Deckel beschriften: 1 CD, 2 BX, 3 STAB':'Gefäße beschriften: Entwickler, Stopp, Fixierer',why:(col?'CD ist der Farbentwickler, BX der Bleichfix, STAB das Stabilisierbad. So steht es auch auf den Fläschchen. ':'')+'Vertauschte Bäder sind der teuerste Fehler überhaupt. Kommt '+(col?'Bleichfix':'Fixierer')+' vor dem Entwickler in die Dose, ist jedes Bild gelöscht.',stop:true},
 col&&{id:'p-mark',name:`Strich bei ${c.vol} ml auf alle drei Becher`,why:`Leeren Becher auf die Waage, auf null stellen, ${c.vol} g Wasser einfüllen, in Höhe des Wassers einen Strich machen. Ausleeren, abtrocknen, nächster Becher. Später füllst du jedes Bad nur bis zum Strich. Die Chemie selbst nicht wiegen: Sie ist etwas schwerer als Wasser, du hättest dann zu wenig in der Dose.`,stop:true},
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
 {id:'f-cover',name:`Probe: Reichen ${c.vol} ml?`,why:`Gieße ${c.vol} ml Wasser in die offene Übungsdose mit ${c.rolls===1?'einer Spirale':'zwei Spiralen'}. Das Wasser muss ${c.rolls===1?'die Spirale':'auch die obere Spirale'} ganz bedecken. Danach ausleeren.`,alt:'Schaut die Spirale heraus? Die richtige Menge steht meist auf dem Dosenboden. Trag sie in der App im Labor ein und beginne den Probelauf neu. Übst du mit einer Schraubflasche, lies den Dosenboden vor dem Laden ab.',stop:true},
 {id:'f-caps',name:'Beide Deckel unterscheiden lernen',why:'Beim Badwechsel geht nur die kleine, wasserdichte Kappe ab. Der große Lichtschutzdeckel bleibt zu. Diese Verwechslung kostet den Film.',stop:true})
 const check=col?{id:'f-type',name:'Auf jeder Patrone stand „C-41“',why:'Klassischer Schwarzweißfilm wird in diesem Prozess komplett gelöscht, denn sein Bild besteht aus Silber und genau das löst der Bleichfix heraus. Diafilm (E-6) braucht einen anderen Prozess.',stop:true}
  :{id:'f-type',name:'Es ist wirklich '+c.r.film,why:'Die Zeit gilt nur für diesen Film und für EI '+c.r.ei+'.',stop:true}
 return list(
 c.tank&&{id:'f-name',name:'Auf der Dose steht: '+label(c.tank.names),why:'Steht etwas anderes oder gar nichts darauf, hast du vielleicht die falsche Dose in der Hand.',stop:true},
 check,
 col&&{id:'f-cine',name:c.tank?.names.some(cine)?'Dieser Kinofilm trägt laut Packung keine Remjet-Schicht':'Kein Kinofilm mit Remjet-Schicht dabei',why:'Die schwarze Schicht verschmutzt alle Bäder. Solcher Film braucht vorher den Remjet-Entferner RJR von ADOX. Diesen Schritt enthält die App noch nicht, also hier bitte stoppen.',stop:true},
 {id:'f-tube',name:'Das Achsrohr ist sicher in der Dose',why:(c.tank?.tube?'Beim Laden hast du das bestätigt. ':'')+'Ohne Achsrohr fällt Licht durch die Einfüllöffnung auf den Film, auch bei geschlossenem Deckel. Unsicher? Nicht nachsehen. In völliger Dunkelheit öffnen, ertasten, wieder schließen.',stop:true},
 {id:'f-lid',name:'Lichtschutzdeckel ist eingerastet',why:'Nur am geschlossenen Deckel prüfen, ob er fest sitzt. Nicht aufdrehen. Ein Streifen Klebeband darüber verhindert den falschen Griff.',stop:true},
 {id:'f-same',name:col?'Alle Filme normal belichtet':'Alle Filme mit EI '+c.r.ei+' belichtet',why:col?'Bei C-41 haben alle Filme dieselbe Zeit, egal ob ISO 100 oder 800, Kodak oder Fuji. Gold 200 und Portra 400 dürfen zusammen in die Dose. Nur absichtlich unterbelichtete Filme (Push) brauchen eine andere Zeit.':'Filme mit unterschiedlicher Zeit gehören nicht in dieselbe Dose.'})
}

// The three baths of the kit: what the label means, what the bath does, what goes in.
export const baths=[
 {id:'CD',no:1,name:'Farbentwickler',label:'CD',does:'Macht aus dem unsichtbaren Bild auf dem Film ein farbiges.',sum:'400 ml Wasser + 3 Fläschchen zu 200 ml = 1 Liter'},
 {id:'BX',no:2,name:'Bleichfix',label:'BX',does:'Entfernt das Silber und macht den Film lichtfest. Übrig bleibt nur Farbe.',sum:'600 ml Wasser + 2 Fläschchen zu 200 ml = 1 Liter'},
 {id:'STAB',no:3,name:'Stabilisierbad',label:'STAB',does:'Schützt die Farben und lässt den Film ohne Flecken trocknen.',sum:'800 ml Wasser + 1 Fläschchen zu 200 ml = 1 Liter'}]
// Sequential: shown one at a time, because order matters and nothing can be taken back out.
// level: ml in the jug after this step. tint: colour of the real solution.
export function mixing(c){
 const warm=Math.min(45,c.r.temp+10),p=c.preview
 const part=(bath,n,level,text,why,tint,more={})=>({bath,pic:p?'mix:'+level:`mix:${level}:${tint}:${n==='STAB'?'STAB':n[0]+n.slice(-1)}`,level,...more,
  name:p?`Statt „${n}“: 200 ml Wasser dazugeben`:`Fläschchen „${n}“ dazugeben`,
  text:p?`Beim echten Ansatz gießt du hier das ganze Fläschchen „${n}“ hinein. Heute nimmst du dafür Wasser.`:`Das ganze Fläschchen, 200 ml. ${text}`,
  why:(p?'In echt: ':'Kontrolle: ')+why})
 const pour=(bath,no,text,why)=>({bath,level:1000,pic:'fill:'+bath,name:`In die große Flasche ${no} umfüllen`,text:`Im Messbecher müssen jetzt 1.000 ml stehen. Über Trichter ${no} in die Flasche „${no} ${bath}“ gießen und zuschrauben. ${text}`,why})
 if(kit(c)&&c.fresh)return [
 {pic:'kit',name:p?'Die sechs Fläschchen aus dem Karton ansehen':'Die sechs Fläschchen aus dem Karton prüfen',text:'Drei heißen CD (Part 1, 2, 3), zwei heißen BX (Part 1, 2), eines heißt STAB. Stell sie in drei Gruppen hin.'+(p?' Heute bleiben sie zu.':''),why:'Jede Gruppe wird gleich zu einer großen Flasche. Der Karton wird von Hand gepackt: Ist eines doppelt und ein anderes fehlt, hier aufhören.',stop:true},
 {bath:'CD',level:400,pic:'mix:400',name:`400 ml Wasser mit ${warm} °C in den Messbecher`,text:'Der Becher muss sauber sein.',why:`Etwas wärmer als später gebraucht, weil es beim Mischen abkühlt. Wir beginnen mit dem Entwickler, weil jetzt noch nirgends Bleichfix klebt.`},
 part('CD','CD Part 1',600,'Langsam einrühren.','Die Lösung bleibt klar.','#cfd8d6'),
 part('CD','CD Part 2',800,'Erst, wenn das vorige gelöst ist.','Die Lösung wird plötzlich pink. Das ist richtig so.','#e889ad'),
 part('CD','CD Part 3',1000,'Einrühren, ohne Luft einzuschlagen.','Die Lösung wird wieder gelblich. Bleibt sie pink oder klar, hat etwas nicht gestimmt. Dann nicht weitermachen.','#e5cf7a',{stop:true}),
 pour('CD',1,'','Steht weniger im Becher, fehlt etwas. Luft lässt den Entwickler altern, deshalb gleich verschließen.'),
 {bath:'CD',level:0,pic:'rinse',name:'Becher, Rührstab und Handschuhe abspülen',text:'Gründlich mit warmem Wasser, dann mit Zewa trocknen.',why:'Jetzt kommt Bleichfix. Flasche 1 bleibt ab hier zu.'},
 {bath:'BX',level:600,pic:'mix:600',name:`600 ml Wasser mit ${warm} °C in den Messbecher`,text:'Mehr Wasser als eben, weil nur zwei Fläschchen dazukommen.',why:'Am Ende ist es wieder genau ein Liter.'},
 part('BX','BX Part 1',800,'Einrühren. Kopf nicht darüber halten.','Die Lösung ist dunkel und macht Flecken.','#6b4a3a'),
 part('BX','BX Part 2',1000,'Einrühren, Fenster auf.','Es riecht stechend. Das ist normal.','#6b4a3a'),
 pour('BX',2,'Danach Becher und Rührstab besonders gründlich spülen, Handschuhe wechseln.','Schon wenig Bleichfix in Flasche 1 verdirbt den Entwickler und damit jeden weiteren Film.'),
 {bath:'STAB',level:800,pic:'mix:800',name:'800 ml handwarmes Wasser in den Messbecher',text:'Am besten 270 ml aus der Leitung und 530 ml demineralisiertes Wasser.',why:'Hartes Wasser hinterlässt Kalkflecken auf dem Film. Hast du weiches Wasser, reicht Leitungswasser.'},
 part('STAB','STAB',1000,'Langsam rühren, nicht schütteln.','Es schäumt leicht. Schaum hinterlässt Ränder auf dem Film, also sachte.','#cfd8d6'),
 pour('STAB',3,'','Damit stehen alle drei Bäder bereit.'),
 ...(p?[]:[{pic:'labels',name:'Datum und „0 Filme“ auf alle drei Flaschen schreiben',text:'Die App merkt sich beides zusätzlich.',why:'Der Entwickler hält angesetzt bis zu sechs Wochen, und die Zeiten hängen davon ab, wie viele Filme schon durch sind.'}])]
 if(kit(c))return [
 {pic:'labels',name:'Beschriftung aller drei Flaschen prüfen',text:'1 CD, 2 BX, 3 STAB. Auch die Deckel.',why:'Ist eine Flasche nicht eindeutig, wird sie nicht benutzt.',stop:true},
 {pic:'count:'+(c.used||0),name:'Alter und Zähler vergleichen',text:`Steht auf der Flasche dieselbe Filmzahl wie in der App (${c.used||0})?`,why:'Nach je vier Filmen verlängern sich Entwicklung und Bleichfix. Ein falscher Zähler bedeutet eine falsche Zeit.',stop:true},
 {pic:'bottle:CD',name:'Farbentwickler ansehen',text:'Frisch ist er gelblich.',why:'Ist er deutlich nachgedunkelt oder trüb, opfere keine wichtigen Filme. Im Zweifel neu ansetzen.',bath:'CD'},
 {pic:'bottles',name:'Füllstand prüfen',text:`Jede Flasche muss mindestens ${c.vol} ml enthalten.`,why:'Was nicht bedeckt ist, wird nicht entwickelt.'}]
 const own=c.r.steps.filter(s=>s.mix)
 if(!own.length)return [{pic:'jug',name:'Bäder nach Packungsanleitung ansetzen',text:c.r.note||'Mengen und Reihenfolge stehen auf der Packung.',why:'Für dieses eigene Rezept kennt die App keine geprüften Mischmengen. Je Bad ein sauberes Gefäß verwenden.',stop:true}]
 return own.map((s,i)=>{const stock=c.vol/(1+s.ratio),f=n=>n.toLocaleString('de-DE',{maximumFractionDigits:1})
  return {pic:'stir',name:`${s.title}: ${f(stock)} ml ${s.mix}${c.preview?' (Übung: Wasser)':''} + ${f(c.vol-stock)} ml Wasser`,text:`Verdünnung 1+${s.ratio}, zusammen ${c.vol} ml, ${c.r.temp} °C.`,why:(i?'Becher vorher ausspülen. ':'Entwickler zuerst, solange alles sauber ist. ')+(s.developer?'Verdünnten Entwickler nur einmal verwenden.':'Nicht mit dem Entwickler in Berührung bringen.')}})
}

// Ticked, not typed: nobody enters numbers with wet gloves. The allowed range is spelled out instead.
const num=n=>n.toLocaleString('de-DE')
const measured=(id,name,target,tol,why)=>({id,name:`${name} hat ${num(target-tol)} bis ${num(target+tol)} °C`,why,stop:true,
 alt:`Zu kalt: geschlossen im Wasserbad lassen, ab und zu umdrehen, neu messen. Zu warm: geschlossen aus dem Bad nehmen, abkühlen lassen, neu messen. Lieber zehn Minuten warten, als den Film zu riskieren.`})
export const probes=c=>color(c)?[
 measured('t-dev',kit(c)?'Flasche 1 (Farbentwickler)':'Farbentwickler',c.r.temp,1,`Am besten genau ${num(c.r.temp)} °C. In der Flasche messen, nicht im Wasserbad. Hier zählt jedes Grad.`),
 measured('t-bx',kit(c)?'Flasche 2 (Bleichfix)':'Bleichfix',c.r.temp,2,'Thermometer vorher abspülen. Dieses Bad ist etwas toleranter.')]
 :[measured('t-dev','Entwickler',c.r.temp,.5,`Die Entwicklungszeit gilt für ${num(c.r.temp)} °C.`)]
export const temperature=c=>color(c)?[
 {id:'t-in',name:'Alle Flaschen geschlossen ins Wasserbad, Dose noch draußen',why:'Die Dose mit dem Film wird gleich eigens vorgewärmt.'},
 {id:'t-wait',name:'Flaschen ab und zu vorsichtig umdrehen',why:'Außen warm heißt nicht innen warm. Ein Liter braucht im Wasserbad seine Zeit.'},
 {id:'t-wash',name:`Zwei Krüge Wasser mit ${c.r.temp} °C füllen und ins Bad stellen`,why:`Je Krug mindestens ${c.vol} ml: einer zum Vorwärmen, einer für die Zwischenwäsche. Bei Wasser kommt es nicht genau darauf an, du füllst die Dose einfach fast voll.`},
 {id:'t-clean',name:'Thermometer zwischen den Flaschen abspülen und abtrocknen',why:'Immer zuerst im Entwickler messen, dann im Bleichfix. Das Thermometer verschleppt sonst Bleichfix in Flasche 1.',stop:true}]:[
 {id:'t-in',name:`Alle Bäder und das Waschwasser auf ${c.r.temp} °C bringen`,why:'Große Temperatursprünge belasten die Schicht und können das Korn vergröbern.'}]

// Measured out before the clock starts, so that a bath change is one single pour.
export const portion=c=>color(c)?[
 ...[['q-dev','CD',1],['q-bx','BX',2],['q-stab','STAB',3]].map(([id,b,n])=>({id,name:`Flasche ${n} · ${b}: bis zum Strich in Becher ${n} gießen`,why:`Das sind ${c.vol} ml. ${n===1?'Den Rest in der Flasche lassen und zuschrauben.':n===2?'Nichts in Becher 1 spritzen lassen. Danach Handschuhe abspülen.':'Langsam gießen, damit es nicht schäumt.'}`,stop:n<3})),
 {id:'q-bath',name:'Die drei Becher ins Wasserbad, die Flaschen daneben',why:'So bleibt alles warm. Das Wasserbad darf nicht höher stehen als die Flüssigkeit in den Bechern, sonst kippen sie um. Auf jede Flasche kommt später ihr Trichter: Dorthin gießt du das Bad nach Gebrauch zurück.'}]:[]
export const go=c=>list(
 {id:'z-lid',name:'Der Lichtschutzdeckel bleibt bis zum Ende des '+(color(c)?'Bleichfix':'Fixierers')+' zu',why:'Beim Badwechsel nehme ich nur die kleine wasserdichte Kappe ab.',stop:true},
 {id:'z-order',name:color(c)?'Reihenfolge sitzt: Wasser, 1 CD, Wasser, 2 BX, Wasser, 3 STAB':'Reihenfolge sitzt: '+c.r.steps.map(s=>s.title).join(', '),why:'Einmal laut aufsagen und dabei auf jede Flasche zeigen.',stop:true},
 kit(c)&&{id:'z-back',name:'Jedes Bad kommt in seine eigene Flasche zurück',why:'Anders als bei vielen Schwarzweißentwicklern wird hier nichts weggeschüttet. Aus der Dose durch den Trichter: CD in Flasche 1, BX in Flasche 2, STAB in Flasche 3.',stop:true},
 {id:'z-safe',name:'Handschuhe und Brille an, Fenster offen',why:'Ab jetzt hast du keine Hand mehr frei.'},
 {id:'z-phone',name:'Handy am Strom, laut, Display sichtbar',why:'Signale unten testen. Die Uhr läuft bei gesperrtem Handy weiter, der Ton aber nicht.'},
 {id:'z-vol',name:`Füllmenge ${c.vol} ml passt zum Aufdruck am Dosenboden`,why:`Zu wenig Flüssigkeit heißt: Der obere Rand des Films bleibt unentwickelt. Die Angabe für ${films(c)} steht auf der Dose.`,stop:true})

const guides={
 'C-41':{
 'Vorwärmen':{bath:'W',in:'pour:W',out:'Ins Waschbecken',outPic:'sink',ready:'Krug mit warmem Wasser',
  how:[['caps','Nur die kleine Kappe abnehmen. Der Deckel darunter bleibt zu.'],['pour:W','Warmes Wasser aus dem Krug direkt in die Öffnung im Deckel gießen, bis die Dose fast voll ist. Du brauchst dafür keinen Trichter.'],['cap','Kleine, wasserdichte Kappe fest aufdrücken.'],['rest','Dose ins Wasserbad stellen und warten.'],['sink','Beim Signal Kappe ab und das Wasser ins Waschbecken gießen. Gut abtropfen lassen.']],
  why:'Eine kalte Dose kühlt den Entwickler sofort ab. Bei Schwarzweiß gleichst du das über die Zeit aus. Bei Farbe reagieren drei Schichten unterschiedlich, das Ergebnis wäre ein Farbstich.',
  oops:[['Das Wasser kommt farbig heraus','Normal. Das ist die Lichthofschutzschicht des Films.'],['Ich brauche länger','Kein Problem. Die Dose bleibt warm im Bad, bis der Entwickler bereit ist.']]},
 'Farbentwicklung':{bath:'CD',in:'pour:CD',out:'Zurück in Flasche 1 · CD',outPic:'back:CD',ready:'Becher 1 · CD. Flasche 1 steht offen mit Trichter 1 daneben.',
  how:[['pour:CD','Uhr starten und im selben Moment den ganzen Becher 1 zügig in die Dose gießen.'],['cap','Kleine, wasserdichte Kappe fest aufdrücken.'],['tapdown','Dose flach auf den Tisch stoßen. Das löst Luftblasen, die sonst runde Flecken geben.'],['invert','30 Sekunden langsam kippen: auf den Kopf und zurück.'],['rest','Dann zurück ins Wasserbad. Bei jedem Signal einmal kippen.'],['back:CD','Beim Signal Kappe ab und durch Trichter 1 zurück in Flasche 1 gießen. Die 10 Sekunden dafür sind eingerechnet.']],
  why:'Das wichtigste Bad. Hier entstehen Dichte und Farbe, und nur hier entscheiden Sekunden und Grad. Alles danach verzeiht mehr.',
  oops:[['Ein paar Sekunden zu spät','Sofort ausgießen und normal weitermachen. Die Negative werden etwas dichter, das fängt der Scan meist auf.'],['Die Temperatur ist gefallen','Dose ins Bad zurück, Zeit normal zu Ende führen und notieren. Nicht mitten im Bad an der Zeit schrauben.'],['Die Kappe tropft','Kappe neu festdrücken, mit Zewa abwischen, weiterkippen. Der Lichtschutzdeckel bleibt zu.'],['Ich habe Bleichfix statt Entwickler eingefüllt','Dann sind diese Filme leider verloren. Schütte den Inhalt nicht in Flasche 1, sonst verdirbst du auch den Entwickler für die nächsten Filme.']]},
 'Zwischenwäsche':{bath:'W',in:'pour:W',out:'In den Abfallkanister',outPic:'waste',ready:'Zweiter Krug mit warmem Wasser',
  how:[['pour:W','Warmes Wasser aus dem zweiten Krug sofort in die Dose gießen und die Uhr starten.'],['cap','Kleine, wasserdichte Kappe fest aufdrücken.'],['invert','Ohne Pause kippen.'],['waste','Beim Signal in den Abfallkanister gießen. Nicht in eine Flasche.']],
  why:'Das Wasser verdünnt den Entwickler im Film und bremst ihn. Bei C-41 übernimmt es die Rolle deines Stoppbads. Außerdem gelangt so weniger Entwickler in den Bleichfix.',
  oops:[['Das Wasser ist etwas kühler','Bis 5 °C Abweichung sind hier erlaubt.']]},
 'Bleichfixieren':{bath:'BX',in:'pour:BX',out:'Zurück in Flasche 2 · BX',outPic:'back:BX',ready:'Becher 2 · BX. Flasche 2 steht offen mit Trichter 2 daneben, Flasche 1 ist zu.',
  how:[['pour:BX','Den ganzen Becher 2 in die Dose gießen und die Uhr starten.'],['cap','Kleine, wasserdichte Kappe fest aufdrücken.'],['invert','30 Sekunden langsam kippen.'],['vent','Kappe einmal kurz lüften, vom Gesicht weg. Es kann sich Druck aufbauen. Nur die kleine Kappe, nie den Deckel.'],['rest','Zurück ins Wasserbad. Bei jedem Signal einmal kippen.'],['back:BX','Beim Signal durch Trichter 2 zurück in Flasche 2 gießen. Nicht in Flasche 1.']],
  why:'Neben dem Farbbild liegt jetzt noch schwarzes Silber im Film. Der Bleichfix löst es heraus, übrig bleiben reine Farben. Zu kurz macht die Bilder bräunlich und flau. Etwas länger schadet nicht.',
  oops:[['Ich habe die Zeit überschritten','Bis zu 50 % länger ist laut ADOX in Ordnung.'],['Ich habe Bleichfix in Flasche 1 gegossen','Der Film in der Dose ist nicht betroffen. Der Entwickler ist aber verdorben: Flasche 1 als Abfall markieren und neu ansetzen.'],['Ich war zu kurz','Gleich noch einmal einfüllen und nachholen. Das geht sogar später noch.'],['Es zischt beim Öffnen','Das ist der Druck. Kappe langsam lösen, Brille aufbehalten.']]},
 'Schlusswässerung':{bath:'W',in:'running',out:'Ins Waschbecken',outPic:'sink',ready:'Viel warmes Wasser, 30 bis 40 °C. Wasserhahn einstellen.',
  how:[['open','Jetzt darf der Deckel ab. Der Film ist nicht mehr lichtempfindlich.'],['running','Warmes Wasser laufen lassen oder jede Minute komplett wechseln.'],['hands','Den Film auf der Spirale lassen und nicht anfassen.'],['sink','Am Ende alles Wasser ins Waschbecken gießen.']],
  why:'Alle Chemie muss heraus, sonst verfärben sich die Negative mit den Jahren. Kein kaltes Wasser: Der Temperaturschock kann die weiche Schicht schädigen.',
  oops:[['Der Film sieht milchig oder seltsam aus','Nasser Farbfilm täuscht. Urteile erst, wenn er trocken ist.'],['Ich sehe gar keine Bilder, aber die Randschrift ist da','Dann war die Entwicklung in Ordnung und der Film wohl unbelichtet.'],['Auch die Randschrift fehlt','Dann hat der Entwickler nicht gewirkt, oder zuerst kam Bleichfix hinein. Vor dem nächsten Film die Chemie prüfen.']]},
 'Stabilisieren':{bath:'STAB',in:'dip:STAB',out:'Zurück in Flasche 3 · STAB',outPic:'back:STAB',ready:'Becher 3 · STAB. Flasche 3 steht offen mit Trichter 3 daneben.',
  how:[['dip:STAB','Den ganzen Becher 3 in die offene Dose gießen. Spiralen langsam heben und senken, nicht kippen, sonst schäumt es.'],['norinse','Spiralen herausnehmen und NICHT mehr abspülen.'],['back:STAB','Das Bad durch Trichter 3 zurück in Flasche 3 gießen.']],
  why:'Das Bad schützt die Farben und enthält Netzmittel: Das Wasser läuft als Film ab, statt Tropfen zu bilden. Mit Nachspülen wäre beides wieder weg.',
  oops:[['Es schäumt','Kurz warten und den Schaum am Rand abstreifen, bevor du den Film herausziehst.'],['Ich habe aus Versehen nachgespült','Einfach noch einmal eine Minute ins STAB.']]}
 },
 'SW':{
 'Entwickeln':{in:'pour:DEV',out:'In den Abfallkanister',outPic:'waste',ready:'Entwickler',
  how:[['pour:DEV','Uhr starten und zügig in die Öffnung im Deckel gießen.'],['cap','Kleine, wasserdichte Kappe fest aufdrücken.'],['tapdown','Dose aufstoßen gegen Luftblasen.'],['invert','Im angezeigten Rhythmus kippen.'],['waste','Zum Schluss in den Abfallkanister gießen. Dieser Entwickler ist verbraucht.']],why:'Zeit, Temperatur und Bewegung bestimmen Dichte und Kontrast.',oops:[['Die Kappe tropft','Neu festdrücken. Der Lichtschutzdeckel bleibt zu.']]},
 'Stoppbad':{in:'pour:STOP',out:'Zurück ins Stopp-Gefäß',outPic:'back:STOP',ready:'Stoppbad',
  how:[['pour:STOP','Sofort nach dem Entwickler eingießen.'],['invert','Kappe drauf, sanft bewegen.'],['back:STOP','Zurück ins Stopp-Gefäß gießen.']],why:'Die Säure beendet die Entwicklung schlagartig.',oops:[]},
 'Fixieren':{in:'pour:FIX',out:'Zurück ins Fixiergefäß',outPic:'back:FIX',ready:'Fixierer',
  how:[['pour:FIX','Eingießen und die Uhr starten.'],['invert','Kappe drauf, im angezeigten Rhythmus kippen.'],['caps','Zum Ausgießen nur die kleine Kappe abnehmen, nie den Deckel.'],['back:FIX','Zurück ins Fixiergefäß gießen.']],why:'Löst das unbelichtete Silbersalz. Erst danach darf Licht an den Film.',oops:[['Der Film ist milchig','Er ist noch nicht ausfixiert. Zurück in den Fixierer.']]},
 'Wässern':{in:'running',out:'Ins Waschbecken',outPic:'sink',ready:'Wasser mit ähnlicher Temperatur',
  how:[['open','Jetzt darf der Deckel ab.'],['running','Fließend wässern oder häufig wechseln.'],['sink','Wasser ins Waschbecken gießen.']],why:'Fixiererreste machen Negative mit der Zeit fleckig.',oops:[]},
 'Schlussbad':{in:'dip:WET',out:'Ins Waschbecken',outPic:'sink',ready:'Netzmittel in destilliertem Wasser',
  how:[['dip:WET','Spiralen langsam eintauchen, ohne Schaum.'],['norinse','Nicht mehr abspülen.']],why:'Das Wasser läuft gleichmäßig ab und hinterlässt keine Flecken.',oops:[]}
 }
}
export const guide=(r,s)=>guides[r.process]?.[s.title]||{in:'',out:'',outPic:'',ready:s.mix||s.title,how:[],why:'',oops:[]}
// Developer, stop/rinse and fix follow each other without a pause: one tap ends a bath and starts the next clock.
export function handover(r,i){
 const d=r.steps.findIndex(s=>s.developer)
 return d>=0&&i>=d&&i<d+2&&!!r.steps[i+1]?.duration
}
// What to pick up for each bath. The bottle with the same number only takes the bath back.
export const cups={W:['Wasser','Warm, aus dem Krug'],CD:['Becher 1','CD · Farbentwickler'],BX:['Becher 2','BX · Bleichfix'],STAB:['Becher 3','STAB · Stabilisierbad']}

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
 {id:'c-wipe',name:'Becher und Trichter ausspülen, Flächen und Thermometer abwischen',why:'Eingetrocknete Chemie wird zu Staub und landet auf dem nächsten Film.'},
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
 {id:'l-tube',name:'Achsrohr',why:'Es hält die Spiralen und macht die Einfüllöffnung lichtdicht. Ohne Achsrohr fällt Licht auf den Film, auch bei geschlossenem Deckel.',stop:true},
 {id:'l-lid',name:'Lichtschutzdeckel',why:'Der große Deckel mit der Einfüllöffnung. Die kleine wasserdichte Kappe brauchst du erst beim Entwickeln.'},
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

// --- From a loaded tank to the right recipe ---
export const label=names=>[...new Set(names)].map(n=>{const k=names.filter(x=>x===n).length;return (k>1?k+' × ':'')+n}).join(' + ')
const key=n=>/hp\s*5/i.test(n)?'hp5':n.trim().toLowerCase()
// Colour negative films share one time. Black and white times belong to one specific film.
export const fits=(tank,r)=>tank.process===r.process&&(r.process==='C-41'||tank.names.every(n=>key(n)===key(r.film)))
export function recommend(tank){
 if(tank.process==='C-41')return {id:'c30',why:'Alle C-41-Filme haben dieselbe Zeit, egal welche Marke oder ISO. ADOX empfiehlt zu Hause 30 °C: Die Temperatur ist leichter zu halten, und 8 statt gut 3 Minuten verzeihen einen langsamen Handgriff.'}
 if(fits(tank,{process:'SW',film:'HP5'}))return {id:'dd',why:'DD-X nutzt die Empfindlichkeit von HP5 gut aus und deckt EI 400 bis 3200 ab. Prüfe im Rezept, mit welchem EI du belichtet hast.'}
 return null
}
