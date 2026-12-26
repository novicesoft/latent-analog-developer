import {landscape,roll} from './art.js'
import {blank,stage,clock,plan,cue} from './engine.js'
const $=s=>document.querySelector(s), main=$('main'), dialog=$('dialog')
const paths={
 book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
 film:'M3 4h18v16H3zM7 4v16M17 4v16M3 9h4m-4 6h4m10-6h4m-4 6h4',
 lab:'M8 3h8m-6 0v7L3 20q0 1 2 1h14q2 0 2-1l-7-10V3M7 15h10',
 archive:'M3 4h18v5H3zM5 10v10h14V10m-9 3h4',
 plus:'M12 5v14M5 12h14',right:'M9 5l7 7-7 7',left:'M15 5l-7 7 7 7',arrow:'M3 12h17m-7-7 7 7-7 7',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6m0-10v.4',
 bulb:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
 star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 x:'M6 6l12 12M6 18 18 6',copy:'M9 9h11v12H9zM5 15H3V3h11v2',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2'
}
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(a,t,c='outline')=>`<button type="button" class="${c}" data-action="${esc(a)}">${t}</button>`
const input=(k,title,val,extras='')=>`<label>${title}<input name="${k}" value="${esc(val)}" ${extras}></label>`
const num=(k,t,v,min=0,max=9999)=>input(k,t,v,`type="number" inputmode="numeric" min="${min}" max="${max}" required`)
const area=(k,t,v)=>`<label>${t}<textarea name="${k}" maxlength="1600">${esc(v)}</textarea></label>`
const select=(k,t,v,list)=>`<label>${t}<select name="${k}">${list.map(item=>{const [key,label]=Array.isArray(item)?item:[item,item];return `<option value="${esc(key)}" ${String(v)===String(key)?'selected':''}>${esc(label)}</option>`}).join('')}</select></label>`
const check=(k,t,on=false)=>`<label class="check"><input name="${k}" type="checkbox" ${on?'checked':''}>${t}</label>`
const tip=(s,t='Gut zu wissen')=>`<div class="tip"><b>${icon('bulb')}${t}</b>${s}</div>`
const title=(t,action='')=>`<div class="line"><h1>${t}</h1>${action}</div>`
const stack=s=>`<div class="stack panel">${s}</div>`
const back=(where='book',label='Rezeptbuch')=>btn(where,icon('left')+label,'back')
const row=(a,i,t,s)=>btn(a,icon(i)+`<span><b>${esc(t)}</b><small>${esc(s)}</small></span><span class="end">${icon('right')}</span>`,'row')
const tabs=(list,value,action)=>`<div class="tabs">${list.map((t,i)=>btn(action+':'+i,t,i===value?'selected':'')).join('')}</div>`
function modal(t,s){dialog.innerHTML=`<div class="stack"><div class="line"><h2>${t}</h2>${btn('close',icon('x')+'<span>Schließen</span>','')}</div>${s}</div>`;dialog.showModal()}
let toastId
function toast(s){const el=$('#toast');el.textContent=s;el.className='show';clearTimeout(toastId);toastId=setTimeout(()=>el.className='',3200)}
const key='latent.kb.v1'
let data={recipes:[],films:[],archive:[],stock:[],lab:{one:300,two:600,used:0,date:'',sound:true,speak:false},run:null}
try{data=JSON.parse(localStorage.getItem(key))||data}catch{}
function save(){
 try{localStorage.setItem(key,JSON.stringify(data));return true}
 catch{alert('Speicherung nicht möglich. Prüfe freien Speicher und Browserrechte.');return false}
}
const uid=()=>crypto.randomUUID()
let templates
try{templates=await (await fetch('./recipes.json')).json()}
catch(e){main.innerHTML='<p>Rezepte nicht verfügbar. Bitte mit Internetverbindung neu laden.</p>';throw e}
const recipes=()=>templates.concat(data.recipes)
const find=id=>recipes().find(r=>r.id===id)
const own=r=>!templates.includes(r)
const format=r=>r.process==='SW'?'Schwarzweiß':'C-41'
const filmName=r=>r.process==='C-41'&&r.batch?'C-41 Farbfilm':r.film
const labels=['Rezepte','Filme','Labor','Archiv']
const pages=['book','film','lab','archive']
let tab='book',filter=0,featured=0,draft,config,editing,lock,audio,lastTick=-1
$('#info').innerHTML=icon('info')
function page(html,p=tab,scroll=true){
 tab=p
 $('nav').innerHTML=data.run?'':pages.map((q,i)=>btn(q,icon(q)+labels[i],q===p?'selected':'')).join('')
 $('nav').hidden=!!data.run
 $('#info').hidden=!!data.run
 main.innerHTML=html
 if(scroll)window.scrollTo(0,0)
}
const extra=()=>btn('new',icon('plus')+'<span><span class="hide-small">Neues </span>Rezept</span>','primary')
function home(reset=true){
 const cards=recipes().filter(r=>!filter||[null,r.process==='SW',r.process==='C-41',own(r)][filter])
 page(title('Rezeptbuch',extra())+`<section class="hero"></section>
 <div class="line"><h2>Alle Rezepte <span class="muted" style="font:15px var(--mono)">(${cards.length})</span></h2>${btn('import','Importieren','muted')}</div>
 ${tabs(['Alle','Schwarzweiß','C-41','Eigene'],filter,'filter')}
 <div class="grid">${cards.map(r=>btn('open:'+r.id,`<span class="thumb">${roll(r)}</span><span><span class="eyebrow">${format(r)} · ${r.temp} °C</span><b>${esc(r.batch?r.chemistry:r.name)}</b><small>${own(r)?'Eigenes Rezept · ':''}${r.batch?'1 Liter · '+(r.temp===30?'Handentwicklung':'Schneller Prozess'):r.table?'EI '+Object.keys(r.table).join(' / '):esc(r.film)+' · EI '+r.ei}</small></span><span class="end">${icon('right')}</span>`,'card')).join('')||stack('<p>Kopiere ein Standardrezept oder starte mit einem leeren Rezept.</p>'+extra())}</div>`,'book',reset)
 cover()
}
function cover(){
 const r=templates[featured],hero=$('.hero')
 hero.innerHTML=`<canvas aria-hidden="true"></canvas>${roll(r)}
 <div class="eyebrow">${icon('star')} Empfehlung</div>
 <h2>${r.batch?r.name:r.film}</h2><p>${r.chemistry} ${r.batch?'':' · 1+'+r.steps[0].ratio}</p>
 ${btn('open:'+r.id,'Rezept öffnen'+icon('arrow'),'primary')}
 <div class="controls"><span class="counter">0${featured+1} / 0${templates.length}</span>${btn('prev',icon('left'),'')}${btn('next',icon('right'),'')}</div>`
 hero.querySelectorAll('.controls button').forEach((el,i)=>el.ariaLabel=i?'Nächste Empfehlung':'Vorherige Empfehlung')
 landscape($('canvas'),!!r.batch)
 let x
 hero.ontouchstart=e=>x=e.touches[0].clientX
 hero.ontouchend=e=>{const d=x-e.changedTouches[0].clientX;if(Math.abs(d)>55)changeCover(Math.sign(d))}
}
function changeCover(d){featured=(featured+d+templates.length)%templates.length;cover()}
function info(){
 modal('LATENT',`<p>Wähle ein Rezept und passe Film, Belichtung und Bildziel an. Unter „Als Variante“ kannst du jeden Schritt bearbeiten. Eigene Zeiten sind ungeprüft.</p>
 ${tip('Teste erst mit Wasser. Lass die App beim Entwickeln sichtbar. Handy-Sperre, Stummschaltung oder ein Tabwechsel können Signale unterbrechen. Nutze eine zweite Uhr als Reserve.')}
 <p id="offline">Offline-Status wird geprüft …</p>
 <p>Zum Installieren auf dem iPhone in Safari „Teilen“ und „Zum Home-Bildschirm“ wählen. Öffne die installierte App vorab einmal online.</p>
 <p>Lokale Daten in diesem Browser, ohne Konto oder Synchronisierung. Andere Seiten unter derselben Domain können auf denselben Browserspeicher zugreifen. Beim Löschen der Websitedaten gehen Einträge verloren.</p>
 ${btn('backup','Daten als JSON sichern')}
 <a href="https://github.com/novicesoft/latent-analog-developer" target="_blank" rel="noopener noreferrer">Quellcode · AGPL-3.0</a>`)
 $('#offline').textContent=navigator.serviceWorker?.controller?'Offline-Modus aktiv. Externe Datenblätter benötigen Internet.':'Offline-Modus noch nicht aktiv. Nach der ersten Installation online neu laden.'
}
const films=[['Ilford HP5 Plus',400,'SW'],['Kodak Gold 200',200,'C-41'],['Kodak Portra 400',400,'C-41'],['Kodak Ultramax 400',400,'C-41'],['Fujifilm 200',200,'C-41']]
function stockPage(){
 page(title('Meine Filme',btn('addfilm',icon('plus')+'Film','primary'))+`<div class="columns"><div class="stack">
 ${data.films.map(f=>row('editfilm:'+f.id,'film',f.name,'ISO '+f.iso+' · EI '+f.ei+' · '+format(f)+' · '+f.qty+' Rollen')).join('')||stack('<h2>Noch keine Filme</h2><p>Erfasse hier belichtete Rollen. Für ein Rezept kannst du auch direkt einen Film wählen.</p>')}
 </div>${stack('<h3>Film vormerken</h3>'+films.map(([n,iso],i)=>row('preset:'+i,'plus',n,'ISO '+iso)).join(''))}</div>`,'film')
}
function filmForm(f={}){
 modal('Film',`<form class="stack" id="filmForm">${input('name','Film',f.name,'required maxlength="80"')}${select('process','Prozess',f.process||'SW',[['SW','Schwarzweiß'],'C-41'])}
 <div class="fields">${num('iso','Nenn-ISO',f.iso||400,1,51200)}${num('ei','Belichtet als (EI)',f.ei||400,1,51200)}</div>
 ${num('qty','Belichtete Rollen',f.qty||1,1,999)}${area('note','Kamera, Licht und Motiv',f.note)}
 <button class="primary">Speichern</button>${f.id?btn('delFilm:'+f.id,'Aus Bestand entfernen','danger'):''}</form>`)
 $('#filmForm').onsubmit=e=>{
   e.preventDefault();const obj=Object.fromEntries(new FormData(e.target))
   for(const k of ['iso','ei','qty'])obj[k]=+obj[k]
   if(f.id)Object.assign(f,obj);else data.films.push({...obj,id:uid()})
   save();dialog.close();stockPage()
 }
}
function lab(){
 const l=data.lab
 page(title('Mein Labor')+`<form id="labForm" class="columns"><div class="stack">${stack(`<h2>Kippdose · 35 mm</h2>
 <p>Zwei Spiralen, manuelle Bewegung. Prüfe die Mindestfüllmenge am Dosenboden. 300 und 600 ml sind Beispielwerte.</p>
 <div class="fields">${num('one','Eine Rolle · ml',l.one,1)}${num('two','Zwei Rollen · ml',l.two,1)}</div>
 <h3>ADOX C-TEC 41 Rapid · 1 l</h3>${num('used','Bereits entwickelte Filme',l.used,0,16)}${input('date','Ansatzdatum',l.date,'type="date"')}
 <small>Neuer Ansatz? Zähler auf 0 setzen und Datum ändern. Die Zeitstufen gelten für einen gemeinsamen Liter je Bad. Nach Gebrauch in die jeweilige Vorratsflasche zurückgeben.</small>
 ${tip('ADOX nennt bis zu sechs Wochen für hoch gefüllte, geschlossene Flaschen. Luft und Verunreinigung verkürzen die Haltbarkeit. Im Zweifel zuerst testen.')}
 <h3>Timer</h3>${check('sound','Signaltöne',l.sound)}${check('speak','Sprachhinweise, falls verfügbar',l.speak)}
 <button class="primary">Einstellungen speichern</button>`)}
 </div><div class="stack">${stack(`<h2>Chemiebestand</h2><p>Die Standardrezepte bleiben unabhängig vom Bestand verfügbar.</p>
 ${data.stock.map((s,i)=>row('chemical:'+i,'lab',s.name,s.note)).join('')}${btn('chemical',icon('plus')+'Chemie eintragen')}`)}
 ${stack('<h3>Ausrüstung</h3><p>Sous-vide-Wasserbad · Thermometer · Plustek OpticFilm 8300i SE · SilverFast SE Plus 9</p>'+btn('scanHelp','Scan-Einstellungen ansehen'))}</div></form>`,'lab')
 $('#labForm').onsubmit=e=>{
  e.preventDefault();const d=new FormData(e.target)
  if(+d.get('one')>+d.get('two'))return toast('Füllmengen prüfen')
  data.lab={one:+d.get('one'),two:+d.get('two'),used:+d.get('used'),date:d.get('date'),sound:d.has('sound'),speak:d.has('speak')}
  if(save())toast('Labor gespeichert')
 }
}
function chemical(i){
 const s=data.stock[i]||{}
 modal('Chemie',`<form id="chem" class="stack">${input('name','Produkt',s.name,'required maxlength="80"')}${area('note','Menge, Öffnungsdatum und Zustand',s.note)}<button class="primary">Speichern</button>${s.name?btn('delChem:'+i,'Entfernen','danger'):''}</form>`)
 $('#chem').onsubmit=e=>{e.preventDefault();data.stock[i??data.stock.length]=Object.fromEntries(new FormData(e.target));save();dialog.close();lab()}
}
const looks=['Ausgewogen','Weiche Tonwerte','Kräftiger Kontrast','Maximale Details']
const advice=['Halte die Mitteltöne natürlich. Prüfe die hellsten und dunkelsten Stellen vor jeder Korrektur.','Hebe tiefe Schatten behutsam an und flache die Kurve in den Lichtern ab. So bleiben feine Übergänge erhalten.','Nutze nach dem Scannen eine leichte S-Kurve. Überprüfe, dass schwarze Flächen noch Zeichnung haben.','Scanne ohne Schärfung oder Rauschfilter. Vergleiche einen Ausschnitt bei 100 % und schärfe erst für die Ausgabe.']
function openRecipe(id){
 const r=find(id)
 config={id,ei:r.ei,iso:r.iso,film:r.film,rolls:1,look:0,stock:'',light:'Gemischt'}
 detail()
}
function source(r){
 return r.source?`<a href="${r.source}" target="_blank" rel="noopener noreferrer">${r.batch?'ADOX · Anleitung 09/2026':'ILFORD · HP5 Plus Datenblatt'} ↗</a>`:'<small>Eigenes Rezept · Alle Schritte, Konzentrationen und Zeiten selbst prüfen.</small>'
}
function movement(s){
 return [s.initial?s.action+' · erste '+s.initial+' s':'',s.every?(s.again||s.action)+' alle '+s.every+' s':''].filter(Boolean).join(', ')
}
function stages(r){
 return r.steps.map((s,i)=>`<details><summary>${i+1}. ${esc(s.title)} · ${s.duration?clock(s.duration):'manuell'}</summary>
 <p>${esc(s.temperature||r.temp+' °C')} · ${esc(s.tip)}</p><p>${esc(movement(s))}</p></details>`).join('')
}
function compute(){
 const c=config,l=data.lab,vol=c.rolls===1?l.one:l.two
 let {r,error}=plan(find(c.id),c.ei,l.used,c.rolls,vol)
 if(c.stock&&data.films.find(f=>f.id===c.stock)?.qty<c.rolls)error='Nicht genug vorgemerkte Rollen.'
 if(own(find(c.id))&&c.ei!==find(c.id).ei)error="Die Zeiten gelten für EI "+find(c.id).ei+". Zum Ändern bitte das Rezept bearbeiten."
 if(r.batch&&l.date&&Date.now()-Date.parse(l.date)>42*86400000)error='Ansatz älter als sechs Wochen. Bitte im Labor prüfen.'
 if(r.batch){
  const temps=[r.temp+' °C ±1',r.temp+' °C ±1',r.temp+' °C ±5',r.temp+' °C ±2','30–40 °C','20–40 °C']
  r.steps.forEach((s,i)=>s.temperature=temps[i])
 }
 return {r:{...r,film:c.film,iso:c.iso},error,vol}
}
function detail(reset=true){
 const c=config,{r,error,vol}=compute(),base=find(c.id),custom=own(base)
 const filmAdvice=r.table&&c.ei>800?'Für EI 1600 oder 3200 ist DD-X unter diesen Vorlagen die passende Wahl.':r.table&&c.look===3&&c.ei<=800?'Für ausgeprägte Konturen kannst du auch das ILFOSOL-3-Rezept vergleichen.':r.batch?'Kontrolliere die Temperatur in der Lösung. Die Anzeige des Wasserbads allein reicht hier nicht.':''
 const candidates=data.films.filter(f=>f.process===r.process&&((r.batch)||f.name===base.film&&f.iso===base.iso))
 const options=[...films.filter(f=>r.batch?f[2]==='C-41':f[0]===base.film).map(f=>[f[0],f[0]]),...candidates.map(f=>[f.id,f.name+' · EI '+f.ei+' (Bestand)'])]
 if(!options.some(a=>a[0]===base.film))options.unshift([base.film,base.film])
 const delta=Math.log2(c.ei/c.iso), dev=r.steps.find(s=>s.developer)||r.steps[0]
 const exposure=delta>0?`${delta===1?'Eine Blende':'Ca. '+delta.toLocaleString('de-DE',{maximumFractionDigits:1})+' Blenden'} knapper belichtet. ${r.table?'Die Zeit folgt der ILFORD-Tabelle.':r.batch?'Hier bleibt C-41 bei Normalentwicklung. Für bewusstes Pushen bei 38 °C nennt ADOX +30 s je voller Blende im Farbentwickler. Lege dafür eine Variante an.':'Eigene Zeiten bleiben unverändert.'} Fehlende Schattenzeichnung lässt sich nicht zurückholen.`:delta<0?'Reichlicher belichtet. Achte beim Scan besonders auf dichte Lichter.':'EI entspricht der Nennempfindlichkeit. Bei abweichender Kameraeinstellung trage die tatsächlich verwendete Zahl ein.'
 page(back()+title(esc(r.name))+`<div class="columns"><div class="stack">
 ${stack(`<h2>Film &amp; Belichtung</h2><div class="stack" id="settings">
 ${select('stock','Film · 35 mm',c.stock||c.film,options)}
 <div class="fields">${r.table?select('ei','Belichtet als (EI)',c.ei,[...new Set([...Object.keys(r.table),String(c.ei)])]):num('ei','Belichtet als (EI)',c.ei,1,51200)}
 ${select('rolls','In der Dose',c.rolls,[[1,'1 Film'],[2,'2 Filme']])}</div>
 ${tip(exposure,'ISO '+c.iso+' · EI '+c.ei)}
 ${select('light','Licht',c.light,['Gemischt','Harte Sonne','Bedeckt','Nacht'])}
 ${select('look','Bildziel',c.look,looks.map((n,i)=>[i,n]))}
 <p>${advice[c.look]} ${lightAdvice(c.light)} ${filmAdvice} Das Bildziel beeinflusst die Scanempfehlung. Die Badzeiten bleiben gleich.</p></div>`)}
 ${stack(`<h3>Rezept anpassen</h3>${btn('copy',icon('copy')+'Als Variante bearbeiten')}${custom?btn('edit','Eigenes Rezept ändern')+btn('export','JSON exportieren')+btn('delete','Rezept löschen','danger'):''}
 <small>Varianten übernehmen die gerade berechneten Zeiten als feste Werte. Automatische Zeitstaffeln bleiben in der Vorlage.</small>`)}
 </div><div class="stack">${stack(`<span class="eyebrow">${custom?'Eigene Variante':'Standardrezept'} · ${format(r)}</span>
 <h2>${esc(r.chemistry)}</h2><p>${esc(r.note)}</p>
 ${r.batch?`<p>Literansatz · ${data.lab.used} von 16 Filmen verbraucht. Nach je vier Filmen ändern sich die Zeiten.</p>${btn('temp','Zu '+(r.temp===30?38:30)+' °C wechseln')}`:''}
 ${error?tip(error,'Bitte prüfen')+btn('lab','Labor öffnen'):`<div class="metrics"><span><small>Temperatur</small><b>${r.temp} °C</b></span><span><small>${esc(dev.title)}</small><b>${clock(dev.duration)}</b></span><span><small>Füllmenge</small><b>${vol} ml</b></span></div>
 ${btn('prepare','Vorbereitung starten'+icon('arrow'),'primary')}
 ${btn('preview',icon('clock')+'Probelauf ohne Film')}
 <small>Timer und Kippen in Echtzeit üben. Du kannst Schritte überspringen. Bestand und Archiv bleiben unverändert.</small><h3>Ablauf</h3>${stages(r)}`}
 ${source(r)}`)}
 </div></div>`,'book',reset)
 $('#settings').onchange=e=>{
  const k=e.target.name,v=e.target.value
  if(k==='stock'){
   const f=candidates.find(f=>f.id===v)
   c.stock=f?.id||'';c.film=f?.name||v;c.iso=f?.iso||films.find(a=>a[0]===v)?.[1]||base.iso;c.ei=f?.ei||(v===base.film?base.ei:c.iso)
  }else if(e.target.checkValidity()) c[k]=k==='light'?v:Number(v)
  else return e.target.reportValidity()
  detail(false)
 }
}
function lightAdvice(light){
 return ({'Harte Sonne':'Kontrolliere Spitzlichter, bevor du den Weißpunkt setzt.',Bedeckt:'Ein wenig lokaler Kontrast kann Strukturen hervorheben.',Nacht:'Ziehe dunkle Flächen nicht pauschal hoch, sonst verstärkst du das Korn.'})[light]||''
}
function mix(r,vol){
 if(r.batch)return `<h3>Ansatz · je 1.000 ml</h3><p>Nur beim Neuansatz. Teile in Reihenfolge einzeln ins Wasser einrühren. Für jedes Bad eigenes, sauberes Zubehör verwenden.</p>
 <p>CD · 400 ml Wasser + je 200 ml Teil 1, 2 und 3<br>BX · 600 ml Wasser + je 200 ml Teil 1 und 2<br>STAB · 800 ml Wasser + 200 ml Konzentrat</p>
 ${tip('Die Dose braucht je Bad '+vol+' ml. Den gebrauchten Anteil jeweils mit dem restlichen Literansatz desselben Bades vereinigen. Bereits kleine Mengen BX können den Entwickler ruinieren.','Ansatz und Dosenfüllung unterscheiden')}`
 return r.steps.filter(s=>s.mix).map(s=>{
 const parts=vol/(1+s.ratio)
 return `<div><b>${esc(s.mix)} · 1+${s.ratio}</b><p>${+parts.toFixed(2)} ml Ausgangslösung + ${+(vol-parts).toFixed(2)} ml Wasser</p></div>`
 }).join('')
}
function prepare(){
 const {r,vol,error}=compute()
 if(error)return detail()
 page(`<div class="narrow">${back('detail','Zum Rezept')}${stack(`<span class="eyebrow">Vorbereitung · ${esc(r.film)} · EI ${r.ei}</span><h1>${esc(r.name)}</h1>
 <p>${config.rolls} × 35 mm · ${vol} ml je Bad · ${r.temp} °C</p>
 ${mix(r,vol)}${r.batch?tip('Wasserbad mit Sous-vide-Stab stabilisieren. Temperatur in der Flasche messen. Die ADOX-Zeiten enthalten 10 s für Entleeren und Befüllen. Beginne beim Eingießen, plane den Wechsel am Ende ein.','Temperatur und Zeit'):tip(esc(r.note)||'Prüfe Ansatz und Packungsanweisungen.')}
 ${source(r)}${stages(r)}
 <h3>Bevor es losgeht</h3>
 ${check('safety','Packungsanleitung und Sicherheitsdaten geprüft. Schutzbrille, geeignete Handschuhe, Lüftung und beschriftete Sammelbehälter bereit.')}
 ${check('volume','Füllmenge am Dosenboden, Chemie, Temperatur und Zeiten geprüft. Nur gleich zu entwickelnde Rollen in die Dose.')}
 ${tip('Handy außerhalb der Dunkelzone lassen. In völliger Dunkelheit Film auf die trockene Spirale laden, auf das Achsrohr schieben und Dose lichtdicht schließen. Erst dann Licht an.','Film einspulen')}
 ${check('closed','Dose ist lichtdicht verschlossen.')}
 <p>Bildschirm offen lassen. Timer startet pro Bad von Hand. Kein Pausieren, denn die Chemie wirkt weiter. Zweituhr bereithalten.</p>
 ${btn('test','Signale testen')}${btn('ready','Zum Timer'+icon('arrow'),'primary')}`)}</div>`)
}
function scan(run){
 const bw=run.r.process==='SW'
 return `<h3>Plustek 8300i SE · SilverFast</h3>
 <p>1. Erst vollständig trocknen lassen. Am Rand halten, Staub abblasen und den Streifen plan einlegen. Vorschau erstellen und den schwarzen Rand aus dem Messbereich nehmen.</p>
 <p>2. Negativ · ${bw?'Graustufen · iSRD aus. Das Silber im klassischen Schwarzweißfilm stört den Infrarotkanal.':'Farbe · passendes NegaFix-Profil suchen. iSRD für C-41 an einem Ausschnitt testen. Prüfe Details vor und nach der Staubkorrektur.'}</p>
 <p>3. Mit ${run.look===3?'7.200 dpi beginnen und gegen 3.600 dpi vergleichen':'3.600 dpi beginnen'}. Als TIFF speichern, automatische Schärfung zunächst aus. Setze Schwarz- und Weißpunkt so, dass die Tonwerte im Histogramm nicht abgeschnitten werden.</p>
 ${tip(advice[run.look]+' '+lightAdvice(run.light),looks[run.look])}
 <p>4. Original behalten, Bearbeitung an einer Kopie durchführen und erst zum Schluss für die Zielgröße schärfen.</p>`
}
function archive(){
 page(title('Archiv')+`<div class="stack" style="margin-top:22px">${data.archive.map(a=>row('record:'+a.id,'archive',a.r.film+' · EI '+a.r.ei,new Date(a.date).toLocaleDateString('de-DE')+' · '+a.r.name+' · '+(a.scanned?'Gescannt':'Scan offen'))).join('')||stack('<h2>Noch keine Entwicklung</h2><p>Hier findest du nach dem Trocknen deine Protokolle, Scanempfehlungen und Notizen.</p>'+btn('scanHelp','Scan-Assistent öffnen'))}</div>`,'archive')
}
function record(id){
 const a=data.archive.find(x=>x.id===id)
 page(`<div class="narrow">${back('archive','Archiv')}${stack(`<h2>${esc(a.r.film)} · EI ${a.r.ei}</h2><p>${esc(a.r.name)} · ${a.rolls} × 35 mm · ${a.vol} ml · ${a.r.temp} °C</p>
 <details><summary>Rezept und Zeiten</summary>${stages(a.r)}<p>Gemessene Sekunden bis zur Bestätigung (inkl. Reaktionszeit) · ${a.actual.join(' / ')}</p></details>
 ${scan(a)}${area('notes','Ergebnis und Notizen',a.notes)}${check('scanned','Scan abgeschlossen',a.scanned)}
 ${btn('notes:'+id,'Speichern','primary')}${btn('remove:'+id,'Eintrag löschen','danger')}`)}</div>`,'archive')
}
// Copies are plain recipes. Only bundled, reviewed templates can supply rules and links.
function cleanRecipe(obj){
 if(!obj||!Array.isArray(obj.steps)||!obj.steps.length||obj.steps.length>40)throw Error('Schritte prüfen')
 function fields(src,defaults){
  const out={}
  for(const [k,v] of Object.entries(defaults)){
   if(k==='steps')continue
   const x=src[k]??v
   if(typeof x!==typeof v||typeof x==='number'&&(!Number.isFinite(x)||x<0||x>86400)||typeof x==='string'&&x.length>1800)throw Error(k)
   out[k]=x
  }
  return out
 }
 const r=fields(obj,blank())
 if(!['SW','C-41'].includes(r.process))throw Error('Prozess')
 r.steps=obj.steps.map(s=>fields(s,{...stage(),again:'',repeat:0,temperature:''}))
 return r
}
function edit(obj,id){
 draft=cleanRecipe(obj);editing=id
 editor()
}
function editor(keep=false){
 const r=draft
 page(`<div class="narrow">${back('discard','Abbrechen')}
 <form id="editor" class="stack">
 ${stack(`<h2>${editing?'Rezept bearbeiten':'Neues Rezept'}</h2>
 ${input('name','Rezeptname',r.name,'required maxlength="100" placeholder="z. B. HP5 bei Nacht"')}
 ${input('film','Film',r.film,'required maxlength="80"')}
 <div class="fields">${select('process','Prozess',r.process,[['SW','Schwarzweiß'],'C-41'])}${input('temp','Temperatur · °C',r.temp,'type="number" step="0.1" min="1" max="60" required')}
 ${num('iso','Nenn-ISO',r.iso,1,51200)}${num('ei','Belichtet als (EI)',r.ei,1,51200)}</div>
 ${input('chemistry','Chemie',r.chemistry,'required maxlength="100"')}${area('note','Ansatz und Empfehlungen',r.note)}
 ${tip('Eigene Rezepte haben feste Zeiten. EI, Temperatur und Verbrauch lösen keine automatische Anpassung aus. Führe für C-TEC den Zähler im Labor bei eigenen Rezepten selbst nach.','Eigene Verantwortung')}`)}
 ${r.steps.map((s,i)=>stack(`<div class="line"><h3>Schritt ${i+1}</h3><span>${i?btn('up:'+i,'↑',''):''}${i<r.steps.length-1?btn('down:'+i,'↓',''):''}${r.steps.length>1?btn('cut:'+i,'Entfernen','danger'):''}</span></div>
 ${input(i+'-title','Bad oder Tätigkeit',s.title,'required maxlength="100"')}
 <div class="fields">${num(i+'-duration','Dauer · s (0 = manuell)',s.duration,0,86400)}${input(i+'-temperature','Abweichende Temperatur',s.temperature,'placeholder="z. B. 20–40 °C"')}</div>
 ${area(i+'-tip','Anleitung und Begründung',s.tip)}
 <details ${s.mix?'open':''}><summary>Mischung berechnen</summary><div class="fields" style="margin-top:12px">${input(i+'-mix','Ausgangslösung',s.mix)}${num(i+'-ratio','Wasserteile auf 1 Teil',s.ratio)}</div><small>Für fertige Bäder beide Felder leer bzw. auf 0 lassen.</small></details>
 <details ${s.action?'open':''}><summary>Kipprhythmus</summary><div class="stack">
 ${input(i+'-action','Anweisung',s.action,'placeholder="z. B. 4× kippen"')}
 <div class="fields">${num(i+'-initial','Zu Beginn · s',s.initial)}${num(i+'-every','Intervall ab Start · s',s.every)}</div>
 ${input(i+'-again','Folgeanweisung (optional)',s.again)}${num(i+'-repeat','Anzeigedauer je Impuls · s (0 = 3)',s.repeat)}
 <small>0 als Intervall schaltet Wiederholungen ab. Bei 30 s Startphase und 15 s Intervall folgt das erste einzelne Kippen bei 45 s.</small></div></details>`)).join('')}
 ${btn('addstep',icon('plus')+'Schritt hinzufügen')}<button class="primary">Rezept speichern</button>
 </form></div>`,'book',!keep)
 $('#editor').oninput=e=>{
  const [k,prop]=e.target.name.split('-')
  const target=prop?r.steps[+k]:r
  target[prop||k]=e.target.type==='number'?Number(e.target.value):e.target.value
 }
 $('#editor').onsubmit=e=>{
  e.preventDefault()
  if(r.steps.some(s=>s.initial>s.duration||s.every&&(s.repeat||3)>s.every||(s.initial||s.every)&&!s.action.trim()))return alert('Kipprhythmus prüfen. Startphase darf die Dauer nicht überschreiten. Bei Bewegung bitte Anweisung und passendes Intervall angeben.')
  r.id=editing||uid()
  if(editing)data.recipes[data.recipes.findIndex(a=>a.id===editing)]=r
  else data.recipes.push(r)
  save();openRecipe(r.id)
 }
}
function download(obj,name){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}))
 link.download='latent-'+name+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
function importRecipe(){
 const el=document.createElement('input');el.type='file';el.accept='.json'
 el.onchange=async()=>{
  try{
   if(el.files[0].size>250000)throw Error()
   edit(JSON.parse(await el.files[0].text()))
  }catch{toast('Bitte ein einzelnes LATENT-Rezept als JSON wählen.')}
 }
 el.click()
}
async function awake(){
 try{if(!lock||lock.released)lock=await navigator.wakeLock.request('screen')}catch{}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&data.run)awake()})
function unlock(){
 try{if(!audio)audio=new AudioContext();audio.resume()}catch{}
}
function signal(text,end=false){
 if(data.lab.sound&&audio){
  const osc=audio.createOscillator(),gain=audio.createGain()
  osc.frequency.value=end?960:660;osc.connect(gain);gain.connect(audio.destination)
  gain.gain.value=.18;gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+(end?1:.4))
  osc.start();osc.stop(audio.currentTime+1)
 }
 if(data.lab.speak&&window.speechSynthesis){
  const u=new SpeechSynthesisUtterance(text);u.lang='de-DE'
  speechSynthesis.cancel();speechSynthesis.speak(u)
 }
}
function exitPreview(){
 data.run=null
 lock?.release()
 window.speechSynthesis?.cancel()
 detail()
 toast('Probelauf beendet · Kein Verbrauch gebucht')
}
function timer(){
 const a=data.run,s=a.r.steps[a.i],next=a.r.steps[a.i+1]
 awake();lastTick=-1
 page(`<div class="narrow">${stack(`${a.preview?'<div class="practice">Probelauf · Nur mit Wasser üben</div>':''}<div class="line"><span class="eyebrow">Schritt ${a.i+1} / ${a.r.steps.length}</span><b>${esc(s.temperature||a.r.temp+' °C')} · ${a.vol} ml</b></div>
 <h1 class="center">${esc(s.title)}</h1>
 <div class="timer">${s.duration?clock(s.duration):'—'}</div><progress max="${s.duration||1}" value="0"></progress>
 <h2 class="center accent" id="cue" role="status">${s.duration?'Bereit zum Start':'Manueller Schritt'}</h2>
 ${s.duration&&!a.started?btn('start','Jetzt starten','primary'):btn('done',next?'Weiter · '+esc(next.title):'Zur Trocknung','primary')}
 ${a.preview&&s.duration&&!a.started?btn('done','Schritt überspringen'):''}
 ${s.action?'<b>'+esc(movement(s))+'</b>':''}
 ${tip(esc(s.tip)||'Folge deinem Rezept.',esc(s.mix||s.title))}
 <p>Danach · ${next?esc(next.title)+' '+(next.duration?clock(next.duration):''):'Film aufhängen'}</p>
 <small>Beim Wechsel den nächsten Timer direkt beim Eingießen starten. App im Vordergrund lassen.</small>
 ${btn('abort',a.preview?'Probelauf beenden':'Entwicklung abbrechen','danger')}`)}</div>`)
 tick()
}
function tick(){
 const a=data.run
 if(!a?.started||!$('#cue'))return
 const s=a.r.steps[a.i],elapsed=Math.max(0,Math.floor((Date.now()-a.started)/1000))
 if(lastTick===elapsed)return
 const prev=lastTick;lastTick=elapsed
 const status=cue(s,elapsed),remaining=s.duration-elapsed
 $('.timer').textContent=(remaining<0?'+':'')+clock(Math.abs(remaining))
 $('progress').value=elapsed
 $('#cue').textContent=status.text+(remaining>0&&remaining<=10?' · Badwechsel vorbereiten':'')
 if(status.signal||remaining<=0&&prev<s.duration)signal(status.text,remaining<=0)
 else if(remaining===10&&s.duration>10)signal('Noch zehn Sekunden')
}
setInterval(tick,200)
function finishStep(){
 const a=data.run,s=a.r.steps[a.i]
 const t=a.started?Math.floor((Date.now()-a.started)/1000):0
 if(!a.preview&&t<s.duration&&!confirm('Die Zeit läuft noch. Diesen Schritt wirklich vorzeitig beenden?'))return
 a.actual.push(t);a.started=0;a.i++
 if(a.i<a.r.steps.length){if(!a.preview)save();timer();return}
 if(a.preview)return exitPreview()
 if(a.stock){
  const f=data.films.find(f=>f.id===a.stock)
  if(f)f.qty-=a.rolls
  data.films=data.films.filter(f=>f.qty>0)
 }
 data.archive.unshift({...a,date:Date.now(),id:uid(),notes:''})
 data.run=null;save();lock?.release()
 page(`<div class="narrow">${stack(`<h1>Trocknen</h1><p>Den vollständig fixierten und gewässerten Film am Rand anfassen. In einem staubarmen Raum mit Klammern frei aufhängen. Die nasse Schicht ist kratzempfindlich. Erst trocken schneiden und in Negativhüllen ablegen.</p>
 ${tip('Chemie getrennt beschriften und gemäß örtlichen Vorgaben bei der Schadstoffsammlung abgeben. Zubehör gründlich reinigen.')}
 ${btn('record:'+data.archive[0].id,'Zum Scan-Assistenten','primary')}`)}</div>`,'archive')
}
function action(k,v){
 if(!data.run&&['abort','start','done'].includes(k))return
 if(data.run&&!['abort','start','done'].includes(k))return
 switch(k){
 case 'info':return info()
 case 'close':return dialog.close()
 case 'book':filter=0;return home()
 case 'film':return stockPage()
 case 'lab':return lab()
 case 'archive':return archive()
 case 'next':case 'prev':return changeCover(k==='next'?1:-1)
 case 'filter':filter=+v;return home(false)
 case 'open':return openRecipe(v)
 case 'detail':return detail()
 case 'temp':config.id=config.id==='c30'?'c38':'c30';return detail(false)
 case 'new':return edit(blank())
 case 'copy':{const {r,error}=compute();if(error)return alert(error)
  if(r.batch)r.note+=' Vollansatz je 1 l · CD 400 ml Wasser + je 200 ml Teil 1–3, BX 600 ml Wasser + je 200 ml Teil 1–2, STAB 800 ml Wasser + 200 ml Konzentrat. Zeiten fest für Stufe '+(1+Math.floor(data.lab.used/4))+' von 4.'
  return edit({...r,name:r.name+' (Kopie)'})}
 case 'edit':return edit(find(config.id),config.id)
 case 'delete':if(confirm('Eigenes Rezept löschen?')){data.recipes=data.recipes.filter(r=>r.id!==config.id);save();home()}return
 case 'discard':if(confirm('Änderungen verwerfen?'))home();return
 case 'import':return importRecipe()
 case 'export':return download(cleanRecipe(find(config.id)),'rezept')
 case 'backup':return download(data,'backup')
 case 'up':case 'down':{const i=+v,j=i+(k==='up'?-1:1);[draft.steps[i],draft.steps[j]]=[draft.steps[j],draft.steps[i]];return editor(true)}
 case 'cut':draft.steps.splice(+v,1);return editor(true)
 case 'addstep':if(draft.steps.length>=40)return toast('Maximal 40 Schritte');draft.steps.push(stage());editor(true);window.scrollTo(0,document.body.scrollHeight);return
 case 'addfilm':return filmForm()
 case 'preset':{const [name,iso,process]=films[v];return filmForm({name,iso,ei:iso,process})}
 case 'editfilm':return filmForm(data.films.find(f=>f.id===v))
 case 'delFilm':data.films=data.films.filter(f=>f.id!==v);save();dialog.close();return stockPage()
 case 'chemical':return chemical(v)
 case 'delChem':data.stock.splice(+v,1);save();dialog.close();return lab()
 case 'prepare':return prepare()
 case 'test':unlock();return signal('Signaltest')
 case 'preview':{
  const {r,vol,error}=compute()
  if(error)return detail()
  data.run={...config,r,vol,i:0,started:0,actual:[],preview:true}
  unlock();return timer()}
 case 'ready':{
  if($('main input:not(:checked)'))return toast('Bitte alle drei Punkte bestätigen.')
  const {r,vol,error}=compute();if(error)return detail()
  data.run={...config,r,vol,i:0,started:0,actual:[]}
  if(!save()){data.run=null;return}
  unlock();return timer()}
 case 'start':{
  const a=data.run
  if(a.started)return
  unlock();a.started=Date.now()
  if(!a.preview){
   if(a.r.batch&&a.r.steps[a.i].developer)data.lab.used+=a.rolls
   save()
  }
  return timer()}
 case 'done':return finishStep()
 case 'abort':if(data.run.preview)return exitPreview();if(confirm('Timer abbrechen? Die Chemie wirkt weiter. Film lichtdicht lassen und nach Anleitung fertigstellen. Bereits gestartete Farbentwicklung bleibt gezählt.')){data.run=null;lock?.release();save();home()}return
 case 'record':return record(v)
 case 'notes':{const a=data.archive.find(x=>x.id===v);a.notes=$('[name=notes]').value;a.scanned=$('[name=scanned]').checked;save();return archive()}
 case 'remove':if(confirm('Protokoll löschen?')){data.archive=data.archive.filter(x=>x.id!==v);save();archive()}return
 case 'scanHelp':return modal('Scan-Assistent',tabs(['Schwarzweiß','C-41'],+(v||0),'scanHelp')+scan({r:{process:v==='1'?'C-41':'SW'},look:0}))
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]')
 if(b)action(...b.dataset.action.split(':'))
})
window.addEventListener('storage',e=>{if(e.key===key)location.reload()})
if(data.run)timer();else home()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>toast('Offline-Modus nicht verfügbar'))
