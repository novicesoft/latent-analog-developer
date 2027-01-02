// Exposure advice. Pure functions. balance: D = daylight, T = tungsten (3200 K).
export const stock=[
 {name:'Ilford HP5 Plus',iso:400,process:'SW'},
 {name:'Kodak Gold 200',iso:200,process:'C-41',balance:'D'},
 {name:'Kodak Portra 400',iso:400,process:'C-41',balance:'D'},
 {name:'Kodak Ultramax 400',iso:400,process:'C-41',balance:'D'},
 {name:'Fujifilm 200',iso:200,process:'C-41',balance:'D'},
 {name:'CineStill 800T',iso:800,process:'C-41',balance:'T'},
 {name:'Kodak Vision3 500T',iso:500,process:'C-41',balance:'T',cine:true},
 {name:'Kodak Vision3 250D',iso:250,process:'C-41',balance:'D',cine:true}]
// Names to pick from when a tank is loaded, by the process printed on the cartridge.
export const rolls={
 'C-41':['Kodak Gold 200','Kodak Ultramax 400','Kodak ColorPlus 200','Kodak ProImage 100','Kodak Ektar 100','Kodak Portra 160','Kodak Portra 400','Kodak Portra 800','Fujifilm 200','Fujifilm 400','CineStill 50D','CineStill 400D','CineStill 800T','Ilford XP2 Super','Kodak Vision3 250D','Kodak Vision3 500T'],
 SW:['Ilford HP5 Plus','Ilford FP4 Plus','Ilford Pan F Plus','Ilford Delta 100','Ilford Delta 400','Ilford Delta 3200','Kentmere 100','Kentmere 400','Kodak Tri-X 400','Kodak T-Max 100','Kodak T-Max 400','Fomapan 100','Fomapan 200','Fomapan 400']}
// The film decides the process. extra: the user's own films. Returns '' for a name nobody knows.
export const processOf=(name,extra=[])=>extra.find(f=>f.name===name)?.process||Object.keys(rolls).find(p=>rolls[p].includes(name))||''
// One tank, one process: '' means a film is still unknown, 'mix' means they must not be developed together.
export const shared=list=>list.some(p=>!p)?'':new Set(list).size>1?'mix':list[0]||''
// Motion picture stock may carry a remjet layer. Kodak also ships newer stock without it, so the user has to check.
export const cine=name=>/vision\s*3|ecn|\b(500t|200t|250d|50d)\b/i.test(name)&&!/cinestill/i.test(name)
export const lights=[['day','Tageslicht oder Blitz'],['warm','Glühlampen, Kerzen'],['mixed','Mischlicht, Neon, Stadt bei Nacht']]
export const meters=[['ttl','Kamera misst durchs Objektiv'],['hand','Handbelichtungsmesser oder App']]
const filters={
 85:{name:'85er-Filter (orange)',ei:{800:500,500:320},stops:2/3},
 '80A':{name:'80A-Filter (blau)',ei:{},stops:2}}
export function advise(film,light,meter){
 const sw=film.process==='SW',T=film.balance==='T'
 let id='',cast='',why=''
 if(sw)why=light==='day'?'Schwarzweiß kennt keinen Farbstich. Ein Gelbfilter macht blauen Himmel dunkler und Wolken deutlicher. Er ist reine Geschmackssache.':'Schwarzweiß kennt keinen Farbstich, du brauchst keinen Korrekturfilter.'
 else if(T&&light==='day'){id='85';cast='blau';why='Der Film ist auf warmes Kunstlicht abgestimmt. Tageslicht ist für ihn viel zu kühl, die Bilder werden blau. Der orange Filter gleicht das vor der Aufnahme aus.'}
 else if(!T&&light==='warm'){id='80A';cast='gelb-orange';why='Der Film ist auf Tageslicht abgestimmt. Glühlampen sind für ihn zu warm. Der blaue Filter gleicht das aus, schluckt aber viel Licht. Ohne Filter reichlich belichten und im Scan korrigieren: Die blaue Schicht bekommt sonst zu wenig ab.'}
 else if(light==='mixed')why=T?'Hier fühlt sich Kunstlichtfilm wohl. Farbige Lichter dürfen farbig bleiben, ein Filter würde nur Licht kosten.':'Mehrere Lichtfarben zugleich kann kein Filter ausgleichen. Nimm den Farbstich an oder korrigiere ihn im Scan.'
 else why='Film und Licht passen zusammen. Du brauchst keinen Filter.'
 const f=filters[id]
 const filtered=f?f.ei[film.iso]||Math.round(film.iso/2**f.stops):film.iso
 return {filter:f?.name||'',cast,why,plain:film.iso,camera:f&&meter==='hand'?filtered:film.iso,
  meterNote:!f?'':meter==='ttl'?'Deine Kamera misst durch den Filter und gleicht den Lichtverlust selbst aus. Stell deshalb den normalen ISO-Wert ein, sonst korrigierst du doppelt.':`Dein Belichtungsmesser sieht den Filter nicht. Stell ihn auf ${filtered}, damit der Film trotz Filter genug Licht bekommt.`}
}
export const basics=[
 ['Film einlegen','ISO sofort an der Kamera einstellen, wenn sie ihn nicht selbst liest. Nach dem Einlegen zweimal auslösen und weiterspulen. Dreht sich dabei die Rückspulkurbel mit, wird der Film transportiert. Tut sie das nicht, sind am Ende alle 36 Bilder leer.'],
 ['Ein Film, ein ISO-Wert','Der ganze Film wird mit einer Zeit entwickelt. Den ISO-Wert mitten im Film zu ändern hilft nur, um einzelne Bilder heller oder dunkler zu belichten.'],
 ['Lieber etwas zu viel Licht','Bei Negativfilm ist das umgekehrt wie digital. Ausgebrannte Lichter sind selten, leere Schatten lassen sich nie zurückholen. Im Zweifel eine Blende mehr geben.'],
 ['Auf die Schatten achten','Gegenlicht, Schnee und Strand täuschen den Belichtungsmesser, das Motiv wird zu dunkel. Nah herangehen, auf die wichtige Stelle messen oder ein bis zwei Blenden zugeben.'],
 ['Zu wenig Licht: Push','Belichtest du absichtlich knapper, muss der Film länger entwickelt werden. Notiere das auf der Patrone. Er darf nicht mit normal belichteten Filmen in dieselbe Dose.'],
 ['Abgelaufener Film','Alter Farbfilm verliert Empfindlichkeit. Faustregel: pro zehn Jahre eine Blende mehr Licht. Farbstiche bleiben möglich.'],
 ['Flughafen','Film ins Handgepäck und um Handkontrolle bitten. Vor allem CT-Scanner können ihn verschleiern.'],
 ['Film voll','Erst vollständig zurückspulen, dann die Rückwand öffnen. Nie umgekehrt. Danach sofort „belichtet“, ISO und Besonderheiten auf die Patrone schreiben.']]
