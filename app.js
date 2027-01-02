import {landscape,roll} from './art.js'
import {blank,stage,clock,plan,cue,passed,pace,lead} from './engine.js'
import * as course from './course.js'
import * as shoot from './shoot.js'
import {pic,parts,itemPics,darkPics,basicPics} from './pictures.js'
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
 home:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',tanks:'M7 3h10v3H7zM5 6h14v15H5zM5 11h14',
 check:'M4 12l6 6L20 6',warn:'M12 3 2 21h20zM12 10v5m0 3v.1',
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
const stop=(s,t='Unumkehrbar')=>`<div class="tip stop"><b>${icon('warn')}${t}</b>${s}</div>`
const title=(t,action='')=>`<div class="line"><h1>${t}</h1>${action}</div>`
const stack=s=>`<div class="stack panel">${s}</div>`
const back=(where='book',label='Rezeptbuch')=>btn(where,icon('left')+label,'back')
const row=(a,i,t,s)=>btn(a,icon(i)+`<span><b>${esc(t)}</b><small>${esc(s)}</small></span><span class="end">${icon('right')}</span>`,'row')
const tabs=(list,value,action)=>`<div class="tabs">${list.map((t,i)=>btn(action+':'+i,t,i===value?'selected':'')).join('')}</div>`
function modal(t,s){dialog.innerHTML=`<div class="stack"><div class="line"><h2>${t}</h2>${btn('close',icon('x')+'<span>Schließen</span>','')}</div>${s}</div>`;if(!dialog.open)dialog.showModal()}
let toastId
function toast(s){const el=$('#toast');el.textContent=s;el.className='show';clearTimeout(toastId);toastId=setTimeout(()=>el.className='',3200)}
const key='latent.kb.v1'
let data={recipes:[],films:[],archive:[],stock:[],lab:{one:300,two:600,used:0,date:'',sound:true,speak:false},run:null}
try{data=JSON.parse(localStorage.getItem(key))||data}catch{}
data.practiced??={};data.tanks??=[]
// A run saved by an older version has no stations. It was already past the preparation.
if(data.run&&!data.run.at)Object.assign(data.run,{at:'bath',checks:{},sub:0,log:[]})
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
const labels=['Start','Foto','Dose','Entwickeln','Scan']
const pages=['home','film','tanks','book','archive']
let tab='home',filter=0,featured=Math.max(0,templates.findIndex(r=>r.id==='c30')),draft,config,editing,lock,audio,lastTick=-1
$('#info').innerHTML=icon('info')
function page(html,p=tab,scroll=true){
 tab=p
 $('#toast').className=''
 $('nav').innerHTML=data.run?'':pages.map((q,i)=>btn(q,icon(q)+labels[i],q===p?'selected':'')).join('')
 $('nav').hidden=!!data.run
 $('#info').hidden=!!data.run
 main.innerHTML=html
 if(scroll)window.scrollTo(0,0)
}
const extra=()=>btn('new',icon('plus')+'<span><span class="hide-small">Neues </span>Rezept</span>',data.tanks.length?'outline':'primary')
function home(reset=true){
 const cards=recipes().filter(r=>!filter||[null,r.process==='SW',r.process==='C-41',own(r)][filter])
 const tanks=data.tanks.length
 page(title(tanks?'Weiter mit deiner Dose':'Was entwickeln wir heute?',extra())+resume()+`${tanks?`<div class="nextup">${tankCards()}</div>`:'<section class="hero"></section>'}
 <div class="line"><h2>${tanks?'Oder ein anderes Rezept':'Alle Rezepte'} <span class="muted" style="font:15px var(--mono)">(${cards.length})</span></h2>${btn('import','Importieren','muted')}</div>
 ${tabs(['Alle','Schwarzweiß','C-41','Eigene'],filter,'filter')}
 <div class="grid">${cards.map(r=>btn('open:'+r.id,`<span class="thumb">${roll(r)}</span><span><span class="eyebrow">${format(r)} · ${r.temp} °C</span><b>${esc(r.batch?r.chemistry:r.name)}</b><small>${own(r)?'Eigenes Rezept · ':''}${r.batch?'1 Liter · '+(r.temp===30?'Handentwicklung':'Schneller Prozess'):r.table?'EI '+Object.keys(r.table).join(' / '):esc(r.film)+' · EI '+r.ei}</small></span><span class="end">${icon('right')}</span>`,'card')).join('')||stack('<p>Kopiere ein Standardrezept oder starte mit einem leeren Rezept.</p>'+extra())}</div><div class="below">${row('lab','lab','Mein Labor','Füllmengen, Chemie-Zähler, Signale')}</div>`,'book',reset)
 if(!tanks)cover()
}
// Home follows the way of a picture: expose, load, develop, scan.
function overview(){
 const rolls=data.films.reduce((n,f)=>n+f.qty,0),open=data.archive.filter(a=>!a.scanned).length,l=data.lab
 const way=[['film','Fotografieren','ISO, Licht und Filter. Was vor dem Auslösen entschieden wird, rettet keine Entwicklung.',rolls?rolls+(rolls===1?' Rolle wartet':' Rollen warten')+' aufs Einspulen':''],
 ['tanks','Dose laden','Den Film im Wechselsack auf die Spirale bringen. Ohne Licht, ohne Eile.',data.tanks.length?data.tanks.length+(data.tanks.length===1?' Dose ist':' Dosen sind')+' geladen':''],
 ['book','Entwickeln','Geführt durch jedes Bad, erst als Probelauf mit Wasser, dann mit Film.',l.date?`C-41-Ansatz: ${l.used} von 16 Filmen`:''],
 ['archive','Scannen','Trockene Negative beurteilen, digitalisieren, Notizen festhalten.',open?open+' noch nicht gescannt':'']]
 page(`<h1>Vom Motiv zum Negativ</h1><p class="lead">Vier Schritte, immer in dieser Reihenfolge. Jeder hat seinen eigenen Bereich, und zwischen ihnen darfst du Tage vergehen lassen.</p>${resume()}${data.tanks.length?`<div class="nextup">${tankCards()}</div>`:''}
 <ol class="way">${way.map(([k,t,x,n],i)=>`<li>${btn(k,`<span class="no">${i+1}</span><span><b>${t}</b><small>${x}</small>${n?`<em>${n}</em>`:''}</span><span class="end">${icon('right')}</span>`,'card')}</li>`).join('')}</ol>`,'home')
}
function tanksPage(){
 page(title('Dose laden')+resume()+`<p class="lead">Film einspulen ist ein eigener Arbeitsgang. Danach ist die Dose lichtdicht, und du kannst bei Licht entwickeln, wann du willst.</p>
 <div class="columns"><div class="stack">${stack(`<h2>Filme einspulen</h2><p>${data.practiced.load?'Zuletzt geübt am '+new Date(data.practiced.load).toLocaleDateString('de-DE')+'.':'Übe zuerst mit einem Opferfilm. Der Ablauf ist derselbe.'}</p>
 ${btn('load:practice','Mit Opferfilm üben'+icon('arrow'),data.practiced.load?'outline':'primary')}${btn('load:real','Echten Film einspulen'+icon('arrow'),data.practiced.load?'primary':'outline')}`)}
 ${stack(`<h2>Geladene Dosen</h2>${tankList()||'<p>Noch keine eingetragen.</p>'}${btn('addTank',icon('plus')+'Schon geladene Dose eintragen')}`)}</div>
 <div class="stack">${stack(`<h3>Warum so viel Aufhebens?</h3><p>Der Film ist bis zum Ende des Bleichfix oder Fixierers lichtempfindlich. Ein kurzer Lichteinfall löscht alle Bilder, und du merkst es erst nach der Entwicklung.</p><h3>Das brauchst du</h3><ul>${course.lgear({rolls:1,bag:true,preview:false,names:['dein Film']}).map(i=>`<li>${esc(i.name)}</li>`).join('')}</ul>`)}</div></div>`,'tanks')
}
// A real list, because phones hide the suggestions of a text field. The film decides the process, so only unknown films are asked for it.
function filmPick(i,name,kind){
 const own=[...new Set(data.films.map(f=>f.name))],known=n=>own.includes(n)||shoot.processOf(n)
 const free=!!name&&!known(name),group=(t,l)=>l.length?`<optgroup label="${t}">${l.map(n=>`<option ${n===name?'selected':''}>${esc(n)}</option>`).join('')}</optgroup>`:'',rest=p=>shoot.rolls[p].filter(n=>!own.includes(n))
 return `<label>Film ${i+1}<select data-film="${i}" required><option value="">Bitte wählen</option>${group('Dein Bestand',own)}${group('Farbe (und XP2)',rest('C-41'))}${group('Schwarzweiß',rest('SW'))}<option value="*" ${free?'selected':''}>Anderer Film, selbst eintippen</option></select></label>
 ${free?`<label>Name von Film ${i+1}, wie auf der Patrone<input data-film="${i}" required maxlength="60" value="${esc(name.trim())}"></label>
 <label>Was steht auf der Patrone?<select data-kind="${i}" required>${[['','Bitte wählen'],['C-41','C-41 (fast jeder Farbfilm)'],['SW','Schwarzweiß, kein C-41']].map(([v,x])=>`<option value="${v}" ${v===(kind||'')?'selected':''}>${x}</option>`).join('')}</select></label>`:''}`
}
// Stores one answer in t.names / t.kinds. A single space marks "other film, nothing typed yet".
function pickFilm(t,el){
 if(el.dataset.film)t.names[el.dataset.film]=el.value==='*'?' ':el.value
 else if(el.dataset.kind)(t.kinds??=[])[el.dataset.kind]=el.value
 else return false
 return true
}
const processes=t=>shoot.shared(t.names.slice(0,t.rolls).map((n,i)=>n.trim()?shoot.processOf(n.trim(),data.films)||t.kinds?.[i]||'':''))
const mixed=t=>processes(t)==='mix'
function tankForm(t={rolls:0,names:['',''],kinds:[],tube:false}){
 modal('Geladene Dose eintragen',`<form id="tankForm" class="stack"><p>Nicht öffnen und nicht nachsehen. Trag nur ein, was du sicher weißt.</p>
 <label>Wie viele Filme sind drin?<select name="rolls" required>${[['','Bitte wählen'],[1,'Ein Film'],[2,'Zwei Filme']].map(([v,x])=>`<option value="${v}" ${v===t.rolls?'selected':''}>${x}</option>`).join('')}</select></label>
 ${Array.from({length:t.rolls},(_,i)=>filmPick(i,t.names[i],t.kinds[i])).join('')}
 ${mixed(t)?stop('Farbfilm und Schwarzweißfilm brauchen verschiedene Chemie. Zusammen entwickelt wäre einer davon zerstört. Dose geschlossen lassen und die Filme im Wechselsack auf zwei Dosen verteilen.','So nicht entwickeln'):''}
 ${check('tube','Ich bin sicher, dass das Achsrohr in der Dose ist',t.tube)}
 <small>Nicht sicher? Trotzdem eintragen. Die App erinnert dich vor dem Entwickeln daran.</small><button class="primary">Eintragen</button></form>`)
 const form=$('#tankForm')
 form.oninput=e=>{
  const el=e.target
  if(!pickFilm(t,el)){if(el.name==='tube')t.tube=el.checked;else t.rolls=+el.value}
  if(el.tagName==='SELECT'){const at=[...form.querySelectorAll('select')].indexOf(el);tankForm(t);$('#tankForm').querySelectorAll('select')[at]?.focus()}
 }
 form.onsubmit=e=>{
  e.preventDefault();const process=processes(t)
  if(!process)return toast('Wähl bitte jeden Film aus.')
  if(process==='mix')return toast('Farbe und Schwarzweiß gehören nicht in dieselbe Dose.')
  dialog.close();registerTank({names:t.names.slice(0,t.rolls).map(n=>n.trim()),process,tube:t.tube})
 }
}
function resume(){
 const a=data.paused
 return a?`<div class="resume">${row('resume','clock',(a.kind==='load'?'Dose laden':a.preview?'Probelauf':'Entwicklung')+' fortsetzen',(a.r?.name||'Wechselsack')+' · Station '+(course.route(a).indexOf(a.at)+1)+': '+course.names[a.at])}</div>`:''
}
function cover(){
 const r=templates[featured],hero=$('.hero')
 hero.innerHTML=`<canvas aria-hidden="true"></canvas>${roll(r)}
 <div class="eyebrow">${icon('star')} Empfehlung</div>
 <h2>${r.batch?r.name:r.film}</h2><p>${r.chemistry} ${r.batch?'':' · 1+'+r.steps[0].ratio}</p>
 ${btn('open:'+r.id,(r.batch?'Kurs öffnen':'Rezept öffnen')+icon('arrow'),'primary')}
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
 ${tip('Jeder Durchgang führt dich durch zehn Stationen, von den Utensilien bis zum Aufräumen. Mach zuerst den Probelauf mit Wasser. Lass die App beim Entwickeln sichtbar. Handy-Sperre, Stummschaltung oder ein Tabwechsel können Signale unterbrechen. Nutze eine zweite Uhr als Reserve.')}
 <p id="offline">Offline-Status wird geprüft …</p>
 <p>Zum Installieren auf dem iPhone in Safari „Teilen“ und „Zum Home-Bildschirm“ wählen. Öffne die installierte App vorab einmal online.</p>
 <p>Lokale Daten in diesem Browser, ohne Konto oder Synchronisierung. Andere Seiten unter derselben Domain können auf denselben Browserspeicher zugreifen. Beim Löschen der Websitedaten gehen Einträge verloren.</p>
 ${btn('backup','Daten als JSON sichern')}
 <a href="https://github.com/novicesoft/latent-analog-developer" target="_blank" rel="noopener noreferrer">Quellcode · AGPL-3.0</a>`)
 $('#offline').textContent=navigator.serviceWorker?.controller?'Offline-Modus aktiv. Externe Datenblätter benötigen Internet.':'Offline-Modus noch nicht aktiv. Nach der ersten Installation online neu laden.'
}
const films=shoot.stock.map(f=>[f.name,f.iso,f.process])
let shot={film:1,light:'day',meter:'ttl'}
function stockPage(scroll=true){
 const f=shoot.stock[shot.film],a=shoot.advise(f,shot.light,shot.meter)
 page(title('Fotografieren')+`<p class="lead">Die Entwicklung kann nur zeigen, was auf dem Film ist. Diese Entscheidungen fallen vor dem Auslösen.</p>
 <div class="columns"><div class="stack">${stack(`<h2>Was stelle ich ein?</h2><div class="stack" id="shot">
 ${select('film','Film in der Kamera',shot.film,shoot.stock.map((x,i)=>[i,x.name+(x.balance==='T'?' · Kunstlicht':'')]))}
 ${select('light','Licht',shot.light,shoot.lights)}${f.process==='SW'?'':select('meter','Belichtungsmessung',shot.meter,shoot.meters)}</div>
 <div class="metrics"><span><small>ISO einstellen</small><b>${a.camera}</b></span><span><small>Filter</small><b class="text">${a.filter||'keiner'}</b></span></div>
 ${a.cast?tip(`Ohne Filter werden die Bilder ${a.cast}. ${a.meterNote}`,'Farbstich vermeiden'):''}
 <p>${a.why}</p>
 ${a.filter?`<small>Ohne Filter stellst du ISO ${a.plain} ein und korrigierst beim Scannen. Das geht, kostet aber Farbqualität.</small><small>Der Filter ändert nichts an der Entwicklung. Der Film gilt als normal belichtet.</small>`:''}
 ${f.cine?stop('Kinofilm kann eine schwarze Remjet-Schicht tragen. Sie muss vor dem C-41-Prozess herunter, sonst verschmutzt sie Chemie und Film. Neuere Kodak-Ware gibt es auch ohne. Steht auf der Packung nichts dazu, frag den Händler.','Vor dem Entwickeln klären'):''}
 ${btn('preset:'+shot.film,icon('check')+'Film ist voll · Rolle vormerken','primary')}`)}
 ${stack(`<div class="line"><h2>Belichtete Rollen</h2>${btn('addfilm',icon('plus')+'Andere')}</div>${data.films.map(f=>row('editfilm:'+f.id,'film',f.name,'ISO '+f.iso+' · EI '+f.ei+' · '+format(f)+' · '+f.qty+(f.qty===1?' Rolle':' Rollen'))).join('')||'<p>Noch keine. Wenn ein Film voll ist, merk ihn hier vor.</p>'}${data.films.length?btn('tanks','Weiter: Dose laden'+icon('arrow')):''}`)}</div>
 ${stack('<h2>Worauf es ankommt</h2>'+shoot.basics.map(([t,x],i)=>`<details ${i<1?'open':''}><summary>${t}</summary>${pic(basicPics[i],'pic side')}<p>${x}</p></details>`).join(''))}</div>`,'film',scroll)
 $('#shot').onchange=e=>{shot[e.target.name]=e.target.name==='film'?+e.target.value:e.target.value;stockPage(false)}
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
 page(back('book','Entwickeln')+title('Mein Labor')+`<form id="labForm" class="columns"><div class="stack">${stack(`<h2>Kippdose · 35 mm</h2>
 <p>Zwei Spiralen, manuelle Bewegung. Prüfe die Mindestfüllmenge am Dosenboden. 300 und 600 ml sind Beispielwerte.</p>
 <div class="fields">${num('one','Eine Rolle · ml',l.one,1)}${num('two','Zwei Rollen · ml',l.two,1)}</div>
 <h3>ADOX C-TEC 41 Rapid · 1 l</h3>${num('used','Bereits entwickelte Filme',l.used,0,16)}${input('date','Ansatzdatum',l.date,'type="date"')}
 <small>Neuer Ansatz? Zähler auf 0 setzen und Datum ändern. Die Zeitstufen gelten für einen gemeinsamen Liter je Bad. Nach Gebrauch in die jeweilige Vorratsflasche zurückgeben.</small>
 ${tip('ADOX nennt bis zu sechs Wochen für hoch gefüllte, geschlossene Flaschen. Luft und Verunreinigung verkürzen die Haltbarkeit. Im Zweifel zuerst testen.')}
 <h3>Timer</h3>${check('sound','Signaltöne',l.sound)}${check('speak','Sprachhinweise, falls verfügbar',l.speak)}
 <button class="primary">Einstellungen speichern</button>`)}
 </div><div class="stack">${stack(`<h2>Chemiebestand</h2><p>Die Standardrezepte bleiben unabhängig vom Bestand verfügbar.</p>
 ${data.stock.map((s,i)=>row('chemical:'+i,'lab',s.name,s.note)).join('')}${btn('chemical',icon('plus')+'Chemie eintragen')}`)}
 ${stack('<h3>Ausrüstung</h3><p>Sous-vide-Wasserbad · Thermometer · Plustek OpticFilm 8300i SE · SilverFast SE Plus 9</p>'+btn('scanHelp','Scan-Einstellungen ansehen'))}</div></form>`,'book')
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
const plain=r=>({id:r.id,ei:r.ei,iso:r.iso,film:r.film,rolls:1,look:0,stock:'',light:'Gemischt',tank:''})
function forTank(r,t){
 const iso=r.batch&&shoot.stock.find(f=>f.name===t.names[0])?.iso||r.iso
 return {...plain(r),tank:t.id,rolls:t.rolls,film:course.label(t.names),iso,ei:r.batch?iso:r.ei}
}
function openRecipe(id,t){
 const r=find(id)
 t??=data.tanks.find(t=>course.fits(t,r))
 config=t?forTank(r,t):plain(r)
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
function compute(c=config,fresh=false){
 const l=data.lab,vol=c.rolls===1?l.one:l.two
 let {r,error}=plan(find(c.id),c.ei,fresh?0:l.used,c.rolls,vol)
 if(c.stock&&data.films.find(f=>f.id===c.stock)?.qty<c.rolls)error='Nicht genug vorgemerkte Rollen.'
 if(own(find(c.id))&&c.ei!==find(c.id).ei)error="Die Zeiten gelten für EI "+find(c.id).ei+". Zum Ändern bitte das Rezept bearbeiten."
 if(r.batch&&!fresh&&l.date&&Date.now()-Date.parse(l.date)>42*86400000)error='Ansatz älter als sechs Wochen. Bitte im Labor prüfen.'
 if(r.batch){
  const temps=[r.temp+' °C ±1',r.temp+' °C ±1',r.temp+' °C ±5',r.temp+' °C ±2','30–40 °C','20–40 °C']
  r.steps.forEach((s,i)=>s.temperature=temps[i])
 }
 return {r:{...r,film:c.film,iso:c.iso},error,vol}
}
function detail(reset=true){
 const c=config
 if(c.tank&&!data.tanks.some(t=>t.id===c.tank))config=Object.assign(c,plain(find(c.id)))
 const {r,error,vol}=compute(),base=find(c.id),custom=own(base),tanks=data.tanks.filter(t=>course.fits(t,base)),fixed=!!c.tank
 const filmAdvice=r.table&&c.ei>800?'Für EI 1600 oder 3200 ist DD-X unter diesen Vorlagen die passende Wahl.':r.table&&c.look===3&&c.ei<=800?'Für ausgeprägte Konturen kannst du auch das ILFOSOL-3-Rezept vergleichen.':r.batch?'Kontrolliere die Temperatur in der Lösung. Die Anzeige des Wasserbads allein reicht hier nicht.':''
 const candidates=data.films.filter(f=>f.process===r.process&&((r.batch)||f.name===base.film&&f.iso===base.iso))
 const options=[...films.filter(f=>r.batch?f[2]==='C-41':f[0]===base.film).map(f=>[f[0],f[0]]),...candidates.map(f=>[f.id,f.name+' · EI '+f.ei+' (Bestand)'])]
 if(!options.some(a=>a[0]===base.film))options.unshift([base.film,base.film])
 options.unshift(...tanks.map(t=>['tank:'+t.id,'Geladene Dose: '+course.label(t.names)]))
 const delta=Math.log2(c.ei/c.iso), dev=r.steps.find(s=>s.developer)||r.steps[0]
 const exposure=delta>0?`${delta===1?'Eine Blende':'Ca. '+delta.toLocaleString('de-DE',{maximumFractionDigits:1})+' Blenden'} knapper belichtet. ${r.table?'Die Zeit folgt der ILFORD-Tabelle.':r.batch?'Hier bleibt C-41 bei Normalentwicklung. Für bewusstes Pushen bei 38 °C nennt ADOX +30 s je voller Blende im Farbentwickler. Lege dafür eine Variante an.':'Eigene Zeiten bleiben unverändert.'} Fehlende Schattenzeichnung lässt sich nicht zurückholen.`:delta<0?'Reichlicher belichtet. Achte beim Scan besonders auf dichte Lichter.':'EI entspricht der Nennempfindlichkeit. Bei abweichender Kameraeinstellung trage die tatsächlich verwendete Zahl ein.'
 page(back()+title(esc(r.name))+`<div class="columns${fixed?' lead-right':''}"><div class="stack">
 ${stack(`<h2>Film &amp; Belichtung</h2><div class="stack" id="settings">
 ${select('stock','Film · 35 mm',c.tank?'tank:'+c.tank:c.stock||c.film,options)}
 ${fixed?`<p>${c.rolls===1?'Ein Film':c.rolls+' Filme'} in der Dose, ${vol} ml je Bad.${r.batch?' ISO und Marke ändern bei C-41 nichts an der Zeit.':''}</p>`:''}
 ${fixed&&r.batch?'':`<div class="fields">${r.table?select('ei','Belichtet als (EI)',c.ei,[...new Set([...Object.keys(r.table),String(c.ei)])]):num('ei','Belichtet als (EI)',c.ei,1,51200)}
 ${fixed?'':select('rolls','In der Dose',c.rolls,[[1,'1 Film'],[2,'2 Filme']])}</div>
 ${tip(exposure,'ISO '+c.iso+' · EI '+c.ei)}`}
 ${select('light','Licht',c.light,['Gemischt','Harte Sonne','Bedeckt','Nacht'])}
 ${select('look','Bildziel',c.look,looks.map((n,i)=>[i,n]))}
 <p>${advice[c.look]} ${lightAdvice(c.light)} ${filmAdvice} Das Bildziel beeinflusst die Scanempfehlung. Die Badzeiten bleiben gleich.</p></div>`)}
 ${stack(`<h3>Rezept anpassen</h3>${btn('copy',icon('copy')+'Als Variante bearbeiten')}${custom?btn('edit','Eigenes Rezept ändern')+btn('export','JSON exportieren')+btn('delete','Rezept löschen','danger'):''}
 <small>Varianten übernehmen die gerade berechneten Zeiten als feste Werte. Automatische Zeitstaffeln bleiben in der Vorlage.</small>`)}
 </div><div class="stack">${stack(`<span class="eyebrow">${custom?'Eigene Variante':'Standardrezept'} · ${format(r)}</span>
 <h2>${esc(r.chemistry)}</h2><p>${esc(r.note)}</p>
 ${r.batch?`<p>Literansatz · ${data.lab.used} von 16 Filmen verbraucht. Nach je vier Filmen ändern sich die Zeiten.</p>${btn('temp','Zu '+(r.temp===30?38:30)+' °C wechseln')}`:''}
 ${error?tip(error,'Bitte prüfen')+(base.batch&&!compute(c,true).error?btn('begin:fresh','Mit neuem Ansatz starten'+icon('arrow'),'primary'):'')+btn('lab','Labor öffnen'):`<div class="metrics"><span><small>Temperatur</small><b>${r.temp} °C</b></span><span><small>${esc(dev.title)}</small><b>${clock(dev.duration)}</b></span><span><small>Füllmenge</small><b>${vol} ml</b></span></div>
 ${data.practiced[c.id]?`<small>Probelauf gemacht am ${new Date(data.practiced[c.id]).toLocaleDateString('de-DE')}.</small>`:tip('Der Probelauf ist Station für Station identisch mit der echten Entwicklung, nur mit Wasser und ohne Film. Wenn dabei etwas schiefgeht, kostet es nichts.','Mein Rat: erst üben')}
 ${btn('begin:practice','Probelauf ohne Film'+icon('arrow'),data.practiced[c.id]?'outline':'primary')}
 ${btn('begin:real',(fixed?'Diese Dose entwickeln':'Film entwickeln')+icon('arrow'),data.practiced[c.id]?'primary':'outline')}
 <h3>Das brauchst du</h3>${needs({r,vol,rolls:c.rolls,loaded:fixed,fresh:!data.lab.date,preview:false})}
 <h3>Ablauf</h3>${stages(r)}`}
 ${source(r)}`)}
 </div></div>`,'book',reset)
 $('#settings').onchange=e=>{
  const k=e.target.name,v=e.target.value
  if(k==='stock'&&v.startsWith('tank:')){config=forTank(base,tanks.find(t=>t.id===v.slice(5)))
  }else if(k==='stock'){
   if(c.tank)Object.assign(c,{tank:'',rolls:1})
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
function needs(c){
 return course.gear(c).map(([t,items])=>`<details><summary>${t} · ${items.length}</summary><ul>${items.map(i=>`<li>${esc(i.name)}${i.opt?' <span class="muted">(optional)</span>':''}</li>`).join('')}</ul></details>`).join('')
}
// --- Guided session. Practice and real development use the same stations and the same screens. ---
const ctx=(a=data.run)=>a.kind==='load'?{rolls:a.rolls,bag:a.bag==='yes',preview:a.preview,names:a.names.slice(0,a.rolls)}:({r:a.r,vol:a.vol,rolls:a.rolls,loaded:a.loaded==='yes',fresh:a.fresh==='yes',preview:a.preview,used:data.lab.used,tank:data.tanks.find(t=>t.id===a.tank)})
function begin(kind,from){
 const l=data.lab
 data.run={...config,preview:kind==='practice',loaded:config.tank||kind==='practice'&&data.tanks.length?'yes':'',fresh:kind==='fresh'||!l.date&&!l.used?'yes':'no',at:'start',sub:0,checks:{},i:0,started:0,actual:[],log:[],...from}
 if(!refresh()&&!data.run.r){data.run=null;return}
 if(!save()){data.run=null;return}
 unlock();station()
}
// Recalculates volume and times after an answer changed. Never called once the film is wet.
function refresh(){
 const a=data.run
 if(a.tank)a.stock=''
 const {r,vol,error}=compute(a,a.fresh==='yes'&&!a.mixed)
 const t=data.tanks.find(t=>t.id===a.tank)
 if(t)r.film=course.label(t.names)
 Object.assign(a,{r,vol,error})
 return !error
}
const progress=a=>{const all=course.route(a),n=all.indexOf(a.at);return `<div class="route" role="img" aria-label="Station ${n+1} von ${all.length}">${all.map((_,i)=>`<i class="${i<n?'past':i===n?'now':''}"></i>`).join('')}</div>`}
const banner=a=>a.preview?`<div class="practice">${a.kind==='load'?'Übung · Nur mit Opferfilm':'Probelauf · Nur Wasser, kein Film, keine Chemie'}</div>`:''
const choice=(k,q,v,list)=>`<fieldset><legend>${q}</legend>${list.map(([id,t,s])=>btn(`choose:${k}:${id}`,`<span><b>${t}</b><small>${s}</small></span>`,'pick'+(String(v)===id?' on':''))).join('')}</fieldset>`
function items(list){
 const a=data.run
 return list.map(i=>`<div class="item${i.stop?' vital':''}"><label><input type="checkbox" data-check="${i.id}" ${i.opt?'data-opt':''} ${a.checks[i.id]?'checked':''}><span>${pic(itemPics[i.id],'pic side')}<b>${esc(i.name)}${i.opt?' <em>optional</em>':''}</b><small>${esc(i.why)}</small></span></label>${i.alt?`<details><summary>Nicht da oder unsicher?</summary><p>${esc(i.alt)}</p></details>`:''}</div>`).join('')
}
const intro={
 gear:['Was wir brauchen','Hol alles auf den Tisch und hake es ab. Erst wenn wirklich alles dasteht, fangen wir an. Mitten im Entwickler ist es zu spät, etwas zu suchen.'],
 place:['Arbeitsplatz einrichten','Gute Laborarbeit ist zur Hälfte Aufräumen. Jeder Griff soll später ohne Nachdenken sitzen.'],
 film:['Dose prüfen','Zuerst der trockene Teil, bevor irgendwo Chemie steht.'],
 lgear:['Was wir brauchen','Im Dunkeln kannst du nichts nachholen. Deshalb liegt alles vorher da.'],
 ldry:['Erst bei Licht','Was die Hände können, müssen die Augen nicht sehen. Noch ist kein Film im Spiel.'],
 lbag:['Alles hinein','Ab dem Schließen arbeitest du nur noch mit den Fingern.'],
 llabel:['Geschafft','Der Film ist sicher. Jetzt noch dafür sorgen, dass es so bleibt.'],
 go:['Letzte Kontrolle','Ab dem nächsten Schritt gibt es keinen Rückweg. Nimm dir die Minute.'],
 dry:['Aufhängen und trocknen','Das Schwierigste ist geschafft. Jetzt nur noch nichts anfassen.'],
 clean:['Aufräumen','Der nächste Film dankt es dir.']
}
function shell(body,{next='',label='Weiter',leave=true}={}){
 const a=data.run,all=course.route(a),n=all.indexOf(a.at),wet=a.kind==='load'?a.at==='ldark'||a.at==='llabel':n>=all.indexOf('bath')
 page(`<div class="narrow">${banner(a)}<div class="line station"><span class="eyebrow">Station ${n+1} / ${all.length} · ${course.names[a.at]}</span>${leave&&!wet?btn('pause','Pause','muted'):''}</div>${progress(a)}
 ${stack(body)}<div class="steer">${n&&!wet?btn('prevStation',icon('left')+'Zurück'):''}${next?btn(next,label+icon('arrow'),'primary'):''}</div>
 ${leave&&!wet?btn('quit',a.preview?'Übung beenden':'Durchgang verwerfen','danger'):''}</div>`)
}
function station(){
 const a=data.run,c=ctx()
 if(a.at==='bath')return timer()
 if(a.at==='start')return startStation(a,c)
 if(a.at==='lstart')return loadStart(a)
 if(a.at==='ldark')return darkStation(a,c)
 if(a.at==='mix')return mixStation(a,c)
 if(a.at==='temp')return tempStation(a,c)
 const list=a.at==='gear'?course.gear(c):[['',course[a.at](c)]]
 const [head,text]=intro[a.at]
 let extra=''
 if(a.at==='gear')extra=btn('missing','Was fehlt noch? Liste anzeigen')
 if(a.at==='film'&&!a.preview)extra=stop('Ein Lichtblitz genügt, und alle Bilder in der Dose sind weg. Im Zweifel bleibt der Deckel zu.')
 if(a.at==='film'&&a.preview&&c.loaded)extra=stop('Deine geladene Dose ist nicht die Übungsdose.','Nicht verwechseln')
 if(a.at==='ldry')extra=`<h3>So läuft es gleich im Dunkeln</h3><p>Lies es jetzt in Ruhe. Im nächsten Schritt siehst du nur noch die Stichworte.</p><ol class="how">${course.dark(c).map(([t,x],i)=>`<li>${pic(darkPics[i],'pic side')}<b>${esc(t)}</b><br>${esc(x)}</li>`).join('')}</ol>`
 if(a.at==='film'||a.at==='ldry')extra=`<h3>So heißen die Teile</h3>${parts()}`+extra
 if(a.at==='go')extra=`<h3>Signale</h3>${check('sound','Signaltöne',data.lab.sound)}${check('speak','Ansagen vorlesen, praktisch mit nassen Handschuhen',data.lab.speak)}${btn('test','Jetzt testen')}`
 shell(`<h1>${head}</h1><p>${text}</p>${list.map(([t,i])=>(t?`<h3>${t}</h3>`:'')+items(i)).join('')}${extra}`,
 a.at==='llabel'?{next:'tankDone',label:a.preview?'Übung abschließen':'Dose eintragen'}:a.at==='clean'?{next:'finish',label:a.preview?'Auswertung':'Abschließen'}:{next:'nextStation',label:a.at==='go'?'Alles bereit. Los geht’s':'Weiter: '+course.names[course.route(a)[course.route(a).indexOf(a.at)+1]]})
 recount()
}
function tankChoice(a){
 const list=data.tanks.filter(t=>course.fits(t,find(a.id)))
 return choice('tank','Welche Dose entwickeln wir?',a.loaded==='yes'?a.tank||'other':'',[...list.map(t=>[t.id,esc(course.label(t.names)),'Geladen am '+new Date(t.date).toLocaleDateString('de-DE')]),['other','Andere geladene Dose','Nicht in der App eingetragen. Wir prüfen sie gleich gemeinsam.']])
 +btn('loadFirst',icon('film')+'Filme sind noch in der Patrone · erst Dose laden')
}
// --- Loading course ---
function beginLoad(preview,from={}){
 data.run={kind:'load',preview,at:'lstart',rolls:1,bag:'yes',process:'C-41',names:['',''],checks:{},...from}
 if(save()){unlock();station()}else data.run=null
}
function loadStart(a){
 shell(`<h1>${a.preview?'Einspulen üben':'Dose laden'}</h1><p>${a.preview?'Derselbe Ablauf wie mit echtem Film, aber mit einem Opferfilm. Wiederhole ihn, bis es langweilig wird.':'Das machen wir getrennt vom Entwickeln, ohne Zeitdruck und ohne Chemie in der Nähe. Die fertige Dose kann danach liegen bleiben.'}</p>
 ${!a.preview&&!data.practiced.load?tip('Noch nie mit dem Wechselsack gearbeitet? Übe zuerst mit einem Opferfilm. Das Einspulen ist der Schritt, bei dem die meisten Anfänger Bilder verlieren.','Mein Rat'):''}
 ${choice('bag','Wo spulst du ein?',a.bag,[['yes','Im Wechselsack','Hände im Sack, Licht im Raum bleibt an'],['no','Im dunklen Raum','Absolut dunkel, ohne Handy']])}
 ${choice('rolls','Wie viele Filme kommen in die Dose?',a.rolls,[['1','Ein Film','Für das erste Mal entspannter'],['2','Zwei Filme','Nur mit gleichem Prozess']])}
 ${a.preview?'':`${Array.from({length:a.rolls},(_,i)=>filmPick(i,a.names[i],a.kinds?.[i])).join('')}
 ${stop('Farbfilm und klassischer Schwarzweißfilm dürfen nie in dieselbe Dose. Einer von beiden wäre zerstört.','Nicht mischen')}`}`,{next:'nextStation',label:'Zu den Utensilien'})
}
// Hands are inside the bag: everything fits one list, nothing has to be touched. Tapping only marks the place.
function darkStation(a,c){
 const list=course.dark(c)
 a.sub=Math.min(a.sub||0,list.length-1)
 awake()
 const li=(from,to)=>list.slice(from,to).map(([t],i)=>`<li class="${i+from===a.sub?'now':i+from<a.sub?'past':''}">${esc(t)}</li>`).join('')
 shell(`<button type="button" class="dark" data-action="darkNext"><b>${a.rolls>1?'Für jeden der '+a.rolls+' Filme':'Film'}</b><ol>${li(0,course.perFilm)}</ol><b>Danach</b><ol start="${course.perFilm+1}">${li(course.perFilm)}</ol></button>
 ${stop('Kein Licht, bis der Deckel eingerastet ist. Auch bei Problemen.','Zu lassen')}
 <p>${c.bag?'Du musst nichts antippen. Stößt ein Helfer oder dein Ellenbogen an die Liste, lese ich den nächsten Schritt vor.':'Präge dir die Reihenfolge ein. Das Handy bleibt draußen.'}</p>
 <h3>Wenn es hakt</h3>${course.darkHelp.map(([q,x])=>`<p><b>${q}</b><br>${x}</p>`).join('')}`,{next:'nextStation',label:'Deckel ist eingerastet'})
}
function tankDone(){
 const a=data.run
 if(open_().length)return nextStation()
 data.run=null;lock?.release()
 if(a.preview)data.practiced.load=Date.now()
 else for(const n of a.names.slice(0,a.rolls)){
  const f=data.films.find(f=>f.name.trim().toLowerCase()===n.trim().toLowerCase())
  if(f)f.qty--
 }
 data.films=data.films.filter(f=>f.qty>0)
 if(!a.preview)return registerTank({tube:true,names:a.names.slice(0,a.rolls).map(n=>n.trim()),process:a.process})
 save()
 page(`<div class="narrow">${stack(`<h1>Gut geübt</h1><p>Lagen alle in ihrer eigenen Rille? Dann bist du bereit. Wenn nicht, gleich noch einmal, jetzt sind die Finger warm.</p>${btn('load:practice','Noch einmal üben')}${btn('load:real','Echten Film einspulen'+icon('arrow'),'primary')}`)}${btn('home','Zur Startseite','muted')}</div>`)
}
// A registered tank always leads straight on to its development.
function registerTank(t){
 Object.assign(t,{id:uid(),rolls:t.names.length,date:Date.now()})
 data.tanks.push(t)
 const p=data.paused,waiting=p&&p.kind!=='load'&&!p.preview&&p.r.process===t.process
 if(waiting)Object.assign(p,{tank:t.id,loaded:'yes',rolls:t.rolls})
 save()
 page(`<div class="narrow"><h1>Dose ist eingetragen</h1><p class="lead">Ab jetzt bleibt der Deckel zu, bis der Film entwickelt ist. So geht es weiter:</p>
 ${waiting?stack(btn('resume','Begonnene Entwicklung fortsetzen'+icon('arrow'),'primary')):tankCard(t)}
 <div class="steer">${btn('load:real','Noch eine Dose laden')}${btn('home','Später, zur Startseite','muted')}</div></div>`,'tanks')
}
// Own recipes step in where no bundled recipe covers the film.
function advised(t){
 const mine=!course.recommend(t)&&data.recipes.find(r=>course.fits(t,r))
 return mine?{id:mine.id,why:'Dein eigenes Rezept für diesen Film. Die Zeiten hast du selbst festgelegt.'}:course.recommend(t)
}
function tankCard(t){
 const rec=advised(t),r=rec&&find(rec.id),sub='Geladen am '+new Date(t.date).toLocaleDateString('de-DE')+' · '+(t.rolls===1?'1 Film':t.rolls+' Filme')
 const head=`<span class="eyebrow">${icon('tanks')}Deine geladene Dose</span><h2>${esc(course.label(t.names))}</h2><small>${sub}</small>`
 const doubt=t.tube?'':stop('Du warst dir beim Achsrohr nicht sicher. Ertaste es vor dem Entwickeln im geschlossenen Wechselsack. Ohne Achsrohr ist die Dose nicht lichtdicht.','Noch offen')
 if(!r)return `<section class="panel stack next">${head}${doubt}${tip('Für diesen Film oder diese Mischung hat die App kein geprüftes Rezept. Nimm die Zeit vom Datenblatt des Entwicklers und leg damit ein eigenes Rezept an. Filme mit verschiedenen Zeiten gehören nicht in dieselbe Dose.','Kein passendes Rezept')}${btn('new',icon('plus')+'Eigenes Rezept anlegen','primary')}</section>`
 const c=forTank(r,t),now=compute(c),fresh=now.error&&r.batch&&!compute(c,true).error,{r:x,vol}=fresh?compute(c,true):now
 const done=data.practiced[r.id],dev=x.steps.find(s=>s.developer)||x.steps[0]
 const practice=btn(`tankGo:${t.id}:practice`,(done?'Noch einmal üben':'Erst üben: Probelauf mit Wasser')+(done?'':icon('arrow')),done?'outline':'primary')
 const real=r.table?btn(`tankGo:${t.id}:open`,'Rezept öffnen und EI prüfen'+icon('arrow'),done?'primary':'outline'):btn(`tankGo:${t.id}:${fresh?'fresh':'real'}`,'Diese Dose entwickeln'+icon('arrow'),done?'primary':'outline')
 return `<section class="panel stack next">${head}${doubt}
 <div><b>Meine Empfehlung: ${esc(r.name)}</b><p>${esc(r.chemistry)}. ${esc(rec.why)}</p></div>
 <div class="metrics"><span><small>Temperatur</small><b>${x.temp} °C</b></span><span><small>${esc(dev.title)}</small><b>${clock(dev.duration)}</b></span><span><small>Je Bad</small><b>${vol} ml</b></span></div>
 ${fresh?tip('Dein bisheriger Ansatz ist verbraucht oder zu alt. Wir setzen im Kurs neu an.','Chemie'):''}
 ${done?real+practice:practice+'<small>Die geladene Dose bleibt dabei im Schrank. Du übst mit einer leeren Dose oder einer Schraubflasche.</small>'+real}
 ${r.table?'':btn(`tankGo:${t.id}:open`,'Rezept ansehen oder anpassen','muted')}</section>`
}
const tankCards=()=>data.tanks.map(tankCard).join('')
function tankList(){
 return data.tanks.map(t=>row('tank:'+t.id,'film',course.label(t.names),(t.process==='SW'?'Schwarzweiß':t.process)+' · geladen am '+new Date(t.date).toLocaleDateString('de-DE')+' · nicht öffnen')).join('')
}
function startStation(a,c){
 const col=a.r.process==='C-41',sum=a.r.steps.reduce((n,s)=>n+s.duration,0)
 shell(`<h1>${a.preview?'Willkommen zum Probelauf':'Willkommen im Labor'}</h1>
 <p>${a.preview?'Wir gehen exakt den echten Ablauf durch, mit Wasser statt Chemie und ohne Film. Jeder Handgriff darf schiefgehen.':'Ich führe dich Schritt für Schritt. Du machst immer nur eine Sache, und ich sage dir, warum.'}</p>
 ${a.preview?choice('loaded','Hast du schon eine Dose mit echtem Film?',a.loaded,[['yes','Ja, eine ist geladen','Sie bleibt heute im Schrank'],['no','Nein','Alle Filme sind noch in der Patrone']]):tankChoice(a)}
 ${col?pic('sequence','pic wide')+'<small class="center">Wasser, Flasche 1, Wasser, Flasche 2, Wasser, Flasche 3. Mehr ist es nicht.</small>':''}
 ${a.tank?'':choice('rolls','Wie viele Filme in dieser Dose?',a.rolls,[['1','Ein Film',data.lab.one+' ml je Bad'],['2','Zwei Filme',data.lab.two+' ml je Bad'+(col?' · mehr empfiehlt ADOX nicht':'')]])}
 ${a.r.batch?choice('fresh','Wie steht es um die Chemie?',a.fresh,[['yes','Kit noch nicht angesetzt','Wir mischen den ganzen Liter je Bad. Für zwei Filme reicht ein halber nicht.'],['no','Fertig in drei Flaschen',`${data.lab.used} von 16 Filmen verbraucht`]]):''}
 ${a.preview&&a.loaded==='yes'?stop('Diese Dose bleibt beim Üben geschlossen und trocken. Wir nehmen eine zweite, leere Dose oder ein verschließbares Gefäß.','Nicht mit der geladenen Dose üben'):''}
 ${a.error?tip(esc(a.error),'Bitte prüfen'):`<div class="metrics"><span><small>Temperatur</small><b>${a.r.temp} °C</b></span><span><small>Je Bad</small><b>${a.vol} ml</b></span><span><small>Reine Badzeit</small><b>${Math.ceil(sum/60)} min</b></span></div>
 <small>Plane mit Vorbereitung, Aufwärmen und Aufräumen rund zwei bis drei Stunden ein. Danach trocknet der Film über Nacht.</small>`}
 ${col?`<details><summary>Du kennst Schwarzweiß? Das ist bei Farbe anders</summary><ul>
 <li><b>Temperatur:</b> ±1 °C statt „ungefähr 20“. Abweichungen werden zum Farbstich.</li>
 <li><b>Eine Zeit für alle:</b> ISO und Marke spielen keine Rolle. Verschiedene C-41-Filme dürfen zusammen in die Dose.</li>
 <li><b>Kein Stoppbad:</b> Warmes Wasser übernimmt das.</li>
 <li><b>Bleichfix statt Fixierer:</b> Er entfernt das gesamte Silber. Deshalb überlebt klassischer Schwarzweißfilm diesen Prozess nicht.</li>
 <li><b>Chemie wird wiederverwendet:</b> Jedes Bad geht zurück in seine Flasche.</li></ul></details>`:''}`,
 {next:'nextStation',label:'Zu den Utensilien'})
}
function mixStep(x){
 return `<div class="mixnow b-${x.bath||'none'}">${pic(x.pic)}<div><h3>${esc(x.name)}</h3><p>${esc(x.text)}</p><p class="why">${esc(x.why)}</p>${x.stop?'<strong>Erst weiter, wenn das sicher stimmt.</strong>':''}</div>${btn('mixed',icon('check')+'Erledigt','primary')}</div>`
}
function mixStation(a,c){
 const list=course.mixing(c),s=list[a.sub],done=a.sub>=list.length,kit=a.r.batch&&c.fresh
 const line=(x,i)=>i<a.sub?`<li class="done">${icon('check')}<span>${esc(x.name)}</span></li>`:`<li class="later"><span>${esc(x.name)}</span></li>`
 const foot=(a.sub&&!done?btn('unmix','Einen Schritt zurückblättern','muted'):'')
 const go=done?{next:'nextStation',label:'Weiter: Temperatur'}:{}
 if(!kit){
  shell(`<h1>${a.r.batch?'Ansatz prüfen':a.preview?'Ansetzen üben':'Chemie ansetzen'}</h1>
  <p>${!a.r.batch&&a.preview?'Gleiche Reihenfolge, gleiche Mengen, aber nur Wasser.':'Ein Schritt nach dem anderen.'}</p>
  <ol class="mix">${list.map((x,i)=>i===a.sub?`<li class="current">${mixStep(x)}</li>`:line(x,i)).join('')}</ol>${foot}`,go)
 }else if(done){
  shell(`<h1>Drei Flaschen stehen bereit</h1><p>${a.preview?'Heute ist in allen dreien nur Wasser. Beim echten Ansatz stehen hier dieselben drei Flaschen mit fertiger Chemie.':'Jede enthält einen Liter fertiges Bad.'}</p>
  ${course.baths.map(b=>`<div class="bottle b-${b.id}">${pic('bottle:'+b.id,'pic side')}<b>Flasche ${b.no}</b><span>${b.label} · ${b.name}</span><small>${b.does}</small></div>`).join('')}
  ${tip(`In dieser Reihenfolge kommen sie nachher in die Dose, jeweils ${a.vol} ml davon. Die messen wir gleich in drei Becher ab. Nach jedem Bad gießt du jedes Bad in seine eigene Flasche zurück. So reicht ein Ansatz für bis zu 16 Filme.`,'Was passiert damit?')}
  ${btn('unmix','Noch einmal zurückblättern','muted')}`,go)
 }else{
  const at=course.baths.findIndex(b=>b.id===s.bath)
  shell(`<h1>${a.preview?'Ansetzen üben':'Chemie ansetzen'}</h1>
  <p>Aus sechs kleinen Fläschchen werden drei große Flaschen, jede mit einem Liter fertigem Bad.${a.preview?' Heute machen wir dieselben Handgriffe nur mit Wasser.':' Was einmal im Becher ist, kommt nicht mehr heraus.'}</p>
  ${s.bath?'':mixStep(s)}
  ${course.baths.map((b,i)=>{
   const steps=list.map((x,n)=>[x,n]).filter(([x])=>x.bath===b.id),ready=a.sub>steps.at(-1)[1]
   return `<section class="mixbath b-${b.id}${i===at?' open':ready?' ready-bath':''}"><header><span>${ready?icon('check'):b.no}</span><div><b>Flasche ${b.no}: ${b.name}</b><small>Auf dem Etikett: ${b.label}. ${b.does}</small>${i===at||!ready?`<small class="sum">${b.sum}</small>`:'<small>Fertig und verschlossen.</small>'}</div></header>
   ${i===at?`<ol class="mix">${steps.map(([x,n])=>n===a.sub?`<li class="current">${mixStep(x)}</li>`:line(x,n)).join('')}</ol>`:''}</section>`}).join('')}
  ${foot}`,go)
 }
 if(a.sub&&!done)$('.mixnow')?.scrollIntoView({block:'center'})
}
function tempStation(a,c){
 shell(`<h1>${a.r.temp} °C, in der Flasche</h1><p>Nicht die Anzeige am Wasserbad zählt, sondern die Flüssigkeit, die gleich in die Dose kommt.</p>
 ${items(course.temperature(c))}<h3>Jetzt messen</h3>${items(course.probes(c))}
 ${course.portion(c).length?`<h3>${a.vol} ml je Bad abfüllen</h3><p>Erst wenn die Temperatur passt. Der Strich auf dem Becher zeigt dir die richtige Menge.</p>${items(course.portion(c))}`:''}
 ${a.preview?'<small>Miss auch beim Üben wirklich. So merkst du, wie lange dein Wasserbad braucht.</small>':''}`,{next:'nextStation',label:'Weiter: Letzte Kontrolle'})
 recount()
}
const open_=()=>[...main.querySelectorAll('[data-check]:not([data-opt]):not(:checked)')]
function recount(){
 const b=$('.steer .primary'),n=open_().length
 if(!b)return
 b.dataset.label??=b.innerHTML
 b.innerHTML=n?`Noch ${n} ${n===1?'Punkt':'Punkte'} offen`:b.dataset.label
 b.classList.toggle('waiting',!!n)
}
main.addEventListener('change',e=>{
 const t=e.target
 if(!data.run)return
 if(t.dataset.check){data.run.checks[t.dataset.check]=t.checked;save();recount()}
 if(data.run.at==='go'&&['sound','speak'].includes(t.name)){data.lab[t.name]=t.checked;save()}
})
main.addEventListener('input',e=>{
 const el=e.target
 if(!data.run||!pickFilm(data.run,el))return
 save()
 if(el.tagName==='SELECT'){const y=scrollY;station();window.scrollTo(0,y)}
})
function nextStation(){
 const a=data.run,missing=open_()
 if(missing.length){
  const el=missing[0].closest('.item');el.scrollIntoView({block:'center',behavior:'smooth'});el.classList.add('look')
  return toast('Das ist noch offen. Erst abhaken, wenn es wirklich stimmt.')
 }
 if(a.at==='lstart'&&!a.preview){
  const process=processes(a)
  if(!process)return toast('Wähl bitte jeden Film aus.')
  if(process==='mix')return toast('Farbe und Schwarzweiß gehören nicht in dieselbe Dose.')
  a.process=process
 }
 if(a.at==='start'){
  if(!a.loaded)return toast(a.preview?'Sag mir zuerst, ob schon eine Dose geladen ist.':'Wähl zuerst die Dose aus.')
  if(!refresh())return station()
 }
 // The batch may have been used since this session was paused.
 if(a.at==='go'&&!refresh()){a.at='start';save();return station()}
 if(a.at==='mix'&&!a.preview&&a.r.batch&&a.fresh==='yes'&&!a.mixed){
  const d=new Date();a.mixed=true
  data.lab.used=0;data.lab.date=new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
 }
 a.at=course.route(a)[course.route(a).indexOf(a.at)+1]
 save();station()
}
function missing(){
 const text=open_().map(el=>'• '+el.closest('.item').querySelector('b').textContent).join('\n')
 modal('Fehlt noch',text?`<pre>${esc(text)}</pre><p>Zum Einkaufen: Text markieren und kopieren. Mit „Pause“ bleibt dein Stand gespeichert.</p>`:'<p>Alles da. Es kann losgehen.</p>')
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
 page(title('Scannen und Archiv')+`<div class="stack" style="margin-top:22px">${data.archive.map(a=>row('record:'+a.id,'archive',a.r.film+' · EI '+a.r.ei,new Date(a.date).toLocaleDateString('de-DE')+' · '+a.r.name+' · '+(a.scanned?'Gescannt':'Scan offen'))).join('')||stack('<h2>Noch keine Entwicklung</h2><p>Hier findest du nach dem Trocknen deine Protokolle, Scanempfehlungen und Notizen.</p>'+btn('scanHelp','Scan-Assistent öffnen'))}</div>`,'archive')
}
function record(id){
 const a=data.archive.find(x=>x.id===id)
 page(`<div class="narrow">${back('archive','Archiv')}${stack(`<h2>${esc(a.r.film)} · EI ${a.r.ei}</h2><p>${esc(a.r.name)} · ${a.rolls} × 35 mm · ${a.vol} ml · ${a.r.temp} °C</p>
 <details><summary>Rezept und Zeiten</summary>${stages(a.r)}<p>Gemessene Sekunden bis zur Bestätigung (inkl. Reaktionszeit) · ${a.actual.join(' / ')}</p></details>
 ${a.r.process==='C-41'?`<h3>Negative beurteilen</h3><p>Erst wenn sie ganz trocken sind, gegen ein weißes Licht.</p>${course.faults.map(([q,x])=>`<details><summary>${q}</summary><p>${x}</p></details>`).join('')}`:''}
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
 r.steps=obj.steps.map(s=>fields(s,{...stage(),again:'',repeat:0,temperature:'',verb:'',drain:0,slack:0,developer:false}))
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
 if(data.lab.speak)say(text)
}
function say(text){
 if(!window.speechSynthesis)return
 const u=new SpeechSynthesisUtterance(text.replaceAll('·',','));u.lang='de-DE'
 speechSynthesis.cancel();speechSynthesis.speak(u)
}
const selection=a=>({id:a.id,ei:a.ei,iso:a.iso,film:a.film,rolls:a.rolls,look:a.look,stock:a.stock,light:a.light,tank:data.tanks.some(t=>t.id===a.tank)?a.tank:''})
function exitPreview(){
 config=selection(data.run)
 data.run=null;save()
 lock?.release()
 window.speechSynthesis?.cancel()
 detail()
 toast('Probelauf beendet · Kein Verbrauch gebucht')
}
function timer(){
 const a=data.run,s=a.r.steps[a.i],next=a.r.steps[a.i+1],g=course.guide(a.r,s),ng=next&&course.guide(a.r,next)
 const b=course.cups[g.bath]||['Bad '+(a.i+1),s.mix||s.title]
 awake();lastTick=-1;lastAct=''
 page(`<div class="narrow">${banner(a)}<div class="line station"><span class="eyebrow">Schritt ${a.i+1} / ${a.r.steps.length}</span><b>${esc(s.temperature||a.r.temp+' °C')} · ${a.vol} ml</b></div>${progress(a)}
 <div class="stack panel" id="bath"><div class="flow b-${g.bath||'none'}"><div>${pic(g.in)}<small>${a.started?'In der Dose':'Jetzt in die Dose'}</small><b>${esc(b[0])}</b><span>${esc(b[1])}${a.preview&&g.bath&&g.bath!=='W'?' (heute Wasser)':''}</span></div>
 ${g.out?`<div>${pic(g.outPic)}<small>${s.duration?'Nach '+clock(s.duration)+' ausgießen':'Danach ausgießen'}</small><b>${esc(g.out)}</b></div>`:''}</div>
 <h1 class="center">${esc(s.title)}</h1>
 <div class="timer">${s.duration?clock(s.duration):'—'}</div><progress max="${s.duration||1}" value="0"></progress>
 <h2 class="center accent" id="cue" role="status">${s.duration?'Bereit zum Start':'In Ruhe, ohne Uhr'}</h2>
 <div id="act" class="stack"></div>${a.preview?'<div id="speed"></div>':''}
 ${g.how.length?`<h3>Handgriff für Handgriff</h3><ol class="hands">${g.how.map(([p,x],i)=>`<li>${pic(p)}<span><b>${i+1}</b>${esc(x)}</span></li>`).join('')}</ol>`:''}
 ${s.action?'<p><b>Rhythmus:</b> '+esc(movement(s))+'</p>':''}
 ${next?`<div class="ready b-${ng.bath||'none'}"><small>Währenddessen bereitstellen</small><b>${esc(ng.ready)}</b><span>für ${esc(next.title)}</span></div>`:''}
 <details><summary>Kappe, Deckel, Öffnung: Was ist was?</summary>${parts()}</details>
 ${tip(esc(g.why||s.tip||'Folge deinem Rezept.'),'Warum?')}
 ${g.oops.length?`<details><summary>Etwas ist schiefgegangen</summary>${g.oops.map(([q,x])=>`<p><b>${esc(q)}</b><br>${esc(x)}</p>`).join('')}</details>`:''}
 ${btn('abort',a.preview?'Probelauf beenden':'Entwicklung abbrechen','danger')}</div></div>`)
 tick();controls(Math.floor(passed(a,Date.now())));speeds(passed(a,Date.now()))
}
let lastAct=''
// Practice only: run the clock faster or jump to the bath change.
function speeds(elapsed){
 const a=data.run,box=$('#speed'),s=a.r.steps[a.i]
 if(!box)return
 const can=s.duration-elapsed>lead+10,v=a.speed||1
 const html=!s.duration||s.duration<=lead+10?'':!a.started?'<small class="center">Nach dem Start kannst du hier die Zeit vorlaufen lassen.</small>'
  :can?`<small>Nur beim Üben: Zeit vorlaufen lassen</small><div class="speeds">${[[1,'Normal'],[5,'5 ×'],[20,'20 ×']].map(([n,t])=>btn('speed:'+n,t,v===n?'on':'outline')).join('')}</div>${btn('skip','Direkt zum Badwechsel'+icon('arrow'),'muted')}`
  :'<small class="center">Der Badwechsel läuft in echter Zeit. Genau den üben wir.</small>'
 if(box.dataset.html!==html){box.dataset.html=html;box.innerHTML=html}
}
const poured=(r,s)=>{const b=course.guide(r,s).bath;return b==='W'?'Warmes Wasser':b?course.cups[b][0]+' · '+b:s.title}
// Big button only when its moment has come, so a wet thumb cannot skip a bath.
function controls(elapsed=0){
 const a=data.run,s=a.r.steps[a.i],next=a.r.steps[a.i+1],left=s.duration-elapsed
 const state=!s.duration?'manual':!a.started?'ready':left<=10?'end':elapsed<20?'early':'run'
 if(state===lastAct)return
 lastAct=state
 const quick=course.handover(a.r,a.i),g=course.guide(a.r,s)
 $('#bath').dataset.state=state
 $('#act').innerHTML={
  manual:btn('done',next?'Erledigt · weiter zu '+esc(next.title):'Erledigt · Film aufhängen','primary'),
  ready:btn('start','Ich gieße ein · Uhr starten','primary'),
  early:btn('restart','Fehlstart? Uhr jetzt neu starten'),
  run:btn('done','Bad vorzeitig beenden','muted'),
  end:(g.out?`<div class="out b-${g.bath||'none'}">${pic(g.outPic,'pic side')}<small>Ausgießen</small><b>${esc(g.out)}</b></div>`:'')+btn('done',quick?esc(poured(a.r,next))+' eingegossen · Uhr starten':next?'Dose ist leer · weiter':'Fertig · Film aufhängen','primary')
 }[state]
 // The one button that matters now must be on screen, wherever the user was reading.
 if(state==='end')$('#act').scrollIntoView({block:'nearest'})
}
function tick(){
 const a=data.run
 if(!a?.started||a.at!=='bath'||!$('#cue'))return
 const s=a.r.steps[a.i]
 if(a.preview&&a.speed>1&&passed(a,Date.now())>=s.duration-lead){pace(a,1,Date.now(),s.duration-lead);save()}
 const elapsed=Math.floor(passed(a,Date.now()))
 if(lastTick===elapsed)return
 const prev=lastTick;lastTick=elapsed
 const status=cue(s,elapsed),remaining=s.duration-elapsed,g=course.guide(a.r,s),next=a.r.steps[a.i+1]
 $('.timer').textContent=(remaining<0?'+':'')+clock(Math.abs(remaining))
 $('.timer').classList.toggle('hot',!!status.phase&&!(status.phase==='over'&&s.slack))
 $('progress').value=elapsed
 $('#cue').textContent=status.text+(!s.drain&&remaining>0&&remaining<=10?' · Badwechsel vorbereiten':'')
 controls(elapsed);speeds(elapsed)
 // A slow device may skip a second. Look back briefly so that no cue gets lost.
 let hit=null
 for(let t=Math.max(prev+1,elapsed-2*(a.preview&&a.speed||1));t<=elapsed;t++){const q=cue(s,t);if(q.signal)hit=q}
 if(remaining<=0&&prev<s.duration)signal(course.handover(a.r,a.i)?'Zeit um. Jetzt '+next.title+' eingießen':'Zeit um',true)
 else if(hit)signal(hit.phase==='drain'?'Jetzt ausgießen. '+g.out:hit.text,hit.phase==='drain')
 else if(remaining===10&&s.duration>10&&!s.drain)signal('Noch zehn Sekunden')
 else if(remaining===25&&s.duration>60&&next)signal('Gleich Badwechsel. '+course.guide(a.r,next).ready)
}
setInterval(tick,200)
function finishStep(){
 const a=data.run,s=a.r.steps[a.i]
 const t=Math.floor(passed(a,Date.now()))
 if(t<s.duration-10&&!confirm('Die Zeit läuft noch. Dieses Bad wirklich vorzeitig beenden?'))return
 const quick=course.handover(a.r,a.i)
 a.actual.push(t);a.speed=1;a.started=quick?Date.now():0;a.i++
 if(a.i<a.r.steps.length){save();return timer()}
 a.at='dry'
 if(!a.preview){
  if(a.stock&&!a.tank){
   const f=data.films.find(f=>f.id===a.stock)
   if(f)f.qty-=a.rolls
   data.films=data.films.filter(f=>f.qty>0)
  }
  data.tanks=data.tanks.filter(t=>t.id!==a.tank)
  const {checks,sub,log,at,error,...rest}=a
  a.record=uid()
  data.archive.unshift({...rest,date:Date.now(),id:a.record,notes:''})
 }
 save();lock?.release();station()
}
function finish(){
 const a=data.run
 if(open_().length)return nextStation()
 if(!a.preview){data.run=null;save();return record(a.record)}
 data.practiced[a.id]=Date.now();data.run=null;save()
 const dev=a.r.steps.findIndex(s=>s.developer),late=dev<0?0:a.actual[dev]-a.r.steps[dev].duration
 page(`<div class="narrow">${banner(a)}${stack(`<h1>Probelauf geschafft</h1>
 ${dev<0?'':tip(late>5?`Dein Wechsel nach dem Entwickler kam ${late} Sekunden zu spät. Übe diesen Griff noch ein- bis zweimal: ausgießen ab 10 Sekunden vor Schluss, der Wasserkrug steht schon offen daneben.`:late<-5?`Du hast den Entwickler ${-late} Sekunden zu früh beendet. Warte auf das Signal zum Ausgießen.`:'Der Wechsel nach dem Entwickler saß auf wenige Sekunden genau. Das ist der wichtigste Moment des ganzen Prozesses.','Der entscheidende Badwechsel')}
 <ul class="result">${a.r.steps.map((s,i)=>`<li><span>${esc(s.title)}</span><b>${s.duration?clock(a.actual[i])+' / '+clock(s.duration):'ohne Uhr'}</b></li>`).join('')}</ul>
 <p>Frag dich ehrlich: War ein Griff hektisch? Hast du etwas gesucht? Dann ändere es jetzt am Aufbau und übe noch einmal.</p>
 ${stop('Erst alle Gefäße leeren und trocknen. Für den echten Durchgang prüfst du jede Station neu, nur die Utensilien bleiben abgehakt.','Vor dem echten Film')}
 ${btn('begin:again','Noch einmal üben')}${btn('begin:after','Jetzt den Film entwickeln'+icon('arrow'),'primary')}${btn('detail','Zum Rezept','muted')}`)}</div>`)
 config=selection(a)
 last=a
}
let last
const session=['abort','start','restart','skip','speed','done','nextStation','prevStation','pause','quit','choose','mixed','unmix','missing','finish','test','loadFirst','darkNext','tankDone']
function action(k,v,w){
 if(!data.run&&k!=='test'&&session.includes(k))return
 if(data.run&&k!=='close'&&!session.includes(k))return
 switch(k){
 case 'info':return info()
 case 'close':return dialog.close()
 case 'book':{const kinds=new Set(data.tanks.map(t=>t.process));filter=kinds.size===1?kinds.has('SW')?1:2:0;return home()}
 case 'home':return overview()
 case 'tanks':return tanksPage()
 case 'addTank':return tankForm()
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
 case 'begin':{
  if(data.paused&&!confirm('Ein unterbrochener Durchgang ist gespeichert. Verwerfen und neu beginnen?'))return
  delete data.paused
  if(v==='again')return begin('practice',{loaded:last.loaded,fresh:last.fresh,checks:{}})
  if(v==='after')return begin('real',{loaded:last.loaded,fresh:last.fresh,checks:Object.fromEntries(Object.entries(last.checks).filter(([id])=>id.startsWith('g-')))})
  return begin(v)}
 case 'tankGo':{const t=data.tanks.find(t=>t.id===v),r=find(advised(t).id)
  if(w==='open')return openRecipe(r.id,t)
  config=forTank(r,t);return action('begin',w)}
 case 'load':if(data.paused?.kind==='load')delete data.paused;return beginLoad(v==='practice')
 case 'loadFirst':{const process=data.run.r.process;data.paused=data.run;data.run=null;return beginLoad(false,{process})}
 case 'darkNext':{const a=data.run,list=course.dark(ctx());a.sub=(a.sub+1)%list.length;save();const y=scrollY;station();window.scrollTo(0,y);return say(list[a.sub].join('. '))}
 case 'tankDone':return tankDone()
 case 'tank':{const t=data.tanks.find(t=>t.id===v);return modal('Geladene Dose',`<p>${esc(course.label(t.names))} · ${t.rolls===1?'ein Film':t.rolls+' Filme'}. Deckel bleibt zu, bis entwickelt ist.</p>${btn('tankNext:'+v,'Weiter zur Entwicklung'+icon('arrow'),'primary')}${btn('delTank:'+v,'Eintrag entfernen','danger')}`)}
 case 'tankNext':dialog.close();return action('book')
 case 'delTank':if(confirm('Ist diese Dose wirklich leer? Der Hinweis „geladen“ verschwindet.')){data.tanks=data.tanks.filter(t=>t.id!==v);save();dialog.close();tanksPage()}return
 case 'resume':data.run=data.paused;delete data.paused;if(data.run.kind!=='load'&&!refresh())data.run.at='start';save();unlock();return station()
 case 'pause':data.paused=data.run;data.run=null;save();overview();return toast('Gespeichert. Du findest den Durchgang auf der Startseite.')
 case 'quit':if(!confirm('Diesen Durchgang verwerfen?'))return;if(data.run.preview&&data.run.kind!=='load')return exitPreview();data.run=null;lock?.release();save();return overview()
 case 'choose':{const a=data.run
  if(v==='tank'){const t=data.tanks.find(t=>t.id===w);a.loaded='yes';a.tank=t?.id||'';if(t)a.rolls=t.rolls}
  else a[v]=v==='rolls'?+w:w
  a.sub=0
  for(const id in a.checks)if(!id.startsWith('g-'))delete a.checks[id]
  if(a.kind!=='load')refresh();save();const y=scrollY;station();return window.scrollTo(0,y)}
 case 'nextStation':return nextStation()
 case 'prevStation':{const a=data.run;a.at=course.route(a)[course.route(a).indexOf(a.at)-1];save();return station()}
 case 'mixed':data.run.sub++;save();return station()
 case 'unmix':data.run.sub--;save();return station()
 case 'missing':return missing()
 case 'finish':return finish()
 case 'restart':data.run.speed=1;data.run.started=Date.now();save();return timer()
 case 'skip':{const a=data.run,end=a.r.steps[a.i].duration-lead;if(a.preview&&passed(a,Date.now())<end){pace(a,1,Date.now(),end);save();timer()}return}
 case 'speed':pace(data.run,+v,Date.now());save();return speeds(passed(data.run,Date.now()))
 case 'test':unlock();return signal('Signaltest')
 case 'start':{
  const a=data.run
  if(a.started)return
  unlock();a.started=Date.now()
  if(!a.preview&&a.r.batch&&a.r.steps[a.i].developer)data.lab.used+=a.rolls
  save()
  return timer()}
 case 'done':return finishStep()
 case 'abort':if(data.run.preview)return exitPreview();if(confirm('Timer abbrechen? Die Chemie wirkt weiter. Film lichtdicht lassen und nach Anleitung fertigstellen. Bereits gestartete Farbentwicklung bleibt gezählt.')){data.run=null;lock?.release();save();overview()}return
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
if(data.run)station();else overview()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>toast('Offline-Modus nicht verfügbar'))
