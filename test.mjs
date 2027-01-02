import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cue,plan,clock,blank,passed,pace} from './docs/engine.js'
import {pic,has,itemPics,darkPics,basicPics,all} from './docs/pictures.js'
import * as course from './docs/course.js'
import * as shoot from './docs/shoot.js'
const [dd,id,sol,c30,c38]=JSON.parse(readFileSync('docs/recipes.json'))
test('HP5 EI and developer, immutable recipe',()=>{
 for(const [r,ei,sec] of [[dd,400,540],[dd,1600,780],[dd,3200,1200],[id,800,990],[sol,200,300]]){
  assert.equal(plan(r,ei).r.steps[0].duration,sec)
 }
 assert.ok(plan(id,1600).error)
 assert.equal(id.steps[0].duration,780)
 assert.equal(clock(990),'16:30')
})
test('C-TEC 1000 ml, both temperatures, film count boundaries',()=>{
 for(const [r,cd,bx] of [[c30,[480,540,600,660],[360,480,720,1200]],[c38,[195,210,225,240],[240,360,600,900]]]){
  for(let used=0;used<16;used++){
   const {r:p,error}=plan(r,400,used,1,300)
   assert.equal(error,'')
   assert.equal(p.steps[1].duration,cd[used>>2])
   assert.equal(p.steps[3].duration,bx[used>>2])
   assert.equal(!!plan(r,200,used,2,600).error,used%4===3)
  }
  assert.ok(plan(r,200,16,1,300).error)
  assert.ok(plan(r,200,0,2,1200).error)
 }
})
test('C-41 and HP5 agitation and end signal',()=>{
 const s=c38.steps[1]
 const signals=s=>Array.from({length:s.duration+1},(_,i)=>i).filter(i=>cue(s,i).signal)
 assert.deepEqual(signals(s),[0,45,60,75,90,105,120,135,150,165,180,185,195])
 assert.equal(cue(s,185).phase,'drain')
 assert.match(cue(c38.steps[3],250).text,/unkritisch/)
 assert.doesNotMatch(cue(c38.steps[3],361).text,/unkritisch/)
 assert.doesNotMatch(cue(s,200).text,/unkritisch/)
 assert.deepEqual(signals(dd.steps[0]),[0,60,120,180,240,300,360,420,480,540])
})
test('user recipes keep fixed values',()=>{
 const r=blank();r.steps[0].duration=113
 assert.equal(plan(r,400,16,2,600).r.steps[0].duration,113)
})
const ctx=(r,o={})=>({r,vol:600,rolls:2,loaded:true,fresh:true,preview:false,used:0,...o})
test('ADOX mixing: every part once, in order, one litre per bath, water at most 45 °C',()=>{
 for(const r of [c30,c38]){
  const names=course.mixing(ctx(r)).map(s=>s.name), all=names.join('|')
  const at=['400 ml Wasser','„CD Part 1“','„CD Part 2“','„CD Part 3“','600 ml Wasser','„BX Part 1“','„BX Part 2“','800 ml','„STAB“'].map(n=>names.findIndex(x=>x.includes(n)))
  assert.ok(at.every((v,i)=>v>(at[i-1]??0)),at.join())
  for(const [,t] of all.matchAll(/mit (\d+) °C/g))assert.ok(+t<=45)
 }
 assert.doesNotMatch(course.mixing(ctx(c30,{preview:true})).map(s=>s.name).join('|'),/Fläschchen „/)
 // Every bath ends at exactly one litre, each part adds 200 ml, and practice has the same steps.
 for(const preview of [true,false])for(const b of course.baths){
  const l=[...new Set(course.mixing(ctx(c30,{preview})).filter(s=>s.bath===b.id).map(s=>s.level).filter(Boolean))]
  assert.equal(l.at(-1),1000)
  assert.ok(l.every((v,i)=>!i||v-l[i-1]===200))
  assert.ok(b.sum.startsWith(l[0]+' ml'))
 }
 assert.equal(course.mixing(ctx(c30)).length,course.mixing(ctx(c30,{preview:true})).length+1)
})
test('a loaded tank is never used for practice and never opened to check',()=>{
 const ids=o=>course.film(ctx(c30,o)).map(i=>i.id)
 assert.ok(ids({preview:true}).includes('f-away'))
 assert.ok(ids({}).includes('f-tube'))
 const gear=o=>course.gear(ctx(c30,o)).flatMap(g=>g[1]).map(i=>i.id)
 assert.ok(gear({preview:true}).includes('g-practice'))
 assert.ok(!gear({preview:true}).includes('g-tank'))
 for(const id of ['g-towel','g-clips','g-gloves','g-kit'])assert.ok(gear({}).includes(id),id)
})
test('temperature is ticked with the allowed range spelled out',()=>{
 const n=r=>course.probes(ctx(r)).map(i=>i.name.match(/hat (.*)/)[1])
 assert.deepEqual(n(c30),['29 bis 31 °C','28 bis 32 °C'])
 assert.deepEqual(n(c38),['37 bis 39 °C','36 bis 40 °C'])
 assert.deepEqual(n(dd),['19,5 bis 20,5 °C'])
})
test('one-tap handover after developer, every bundled step has guidance and unique check ids',()=>{
 assert.deepEqual(c30.steps.map((_,i)=>course.handover(c30,i)),[false,true,true,false,false,false])
 assert.deepEqual(dd.steps.map((_,i)=>course.handover(dd,i)),[true,true,false,false,false])
 for(const r of [dd,id,sol,c30,c38]){
  for(const s of r.steps)assert.ok(course.guide(r,s).why,s.title)
  for(const preview of [true,false])for(const loaded of [true,false]){
   const c=ctx(r,{preview,loaded})
   const ids=[...course.gear(c).flatMap(g=>g[1]),...['place','film','temperature','probes','portion','go','dry','clean'].flatMap(k=>course[k](c))].map(i=>i.id)
   assert.equal(new Set(ids).size,ids.length)
  }
 }
 assert.equal(course.guide(blank(),{title:'Eigenes',mix:''}).ready,'Eigenes')
})
test('loading course: own route, both films, light only after the lid is locked',()=>{
 assert.equal(course.route({kind:'load'}),course.loading)
 assert.equal(course.route({}),course.stations)
 for(const rolls of [1,2])for(const bag of [true,false])for(const preview of [true,false]){
  const c={rolls,bag,preview,names:['Gold 200','Portra 400'].slice(0,rolls)}
  const titles=course.dark(c).map(s=>s[0])
  assert.ok(titles.length<=9&&titles.every(t=>t.length<40))
 assert.equal(course.dark(c)[course.perFilm][0],'Spiralen auf das Achsrohr')
  assert.ok(titles.findIndex(t=>t.includes('Achsrohr'))<titles.findIndex(t=>t.includes('einrastet')))
  assert.equal(titles.at(-1),'Tasten, dann erst öffnen')
  const list=['lgear','ldry','lbag','llabel'].flatMap(k=>course[k](c)),ids=list.map(i=>i.id)
  assert.equal(new Set(ids).size,ids.length)
  assert.ok(ids.includes('l-watch')&&ids.includes('l-tube'))
  assert.equal(ids.includes('b-zip'),bag)
  assert.equal(ids.includes('l-films'),!preview)
 }
})
test('filters: cast direction, published ratings, no double correction with TTL',()=>{
 const f=n=>shoot.stock.find(x=>x.name.includes(n)),a=shoot.advise
 assert.equal(a(f('800T'),'day','hand').camera,500)
 assert.equal(a(f('500T'),'day','hand').camera,320)
 assert.equal(a(f('800T'),'day','ttl').camera,800)
 assert.equal(a(f('800T'),'day','ttl').cast,'blau')
 assert.match(a(f('800T'),'day','ttl').filter,/85/)
 assert.equal(a(f('Gold'),'warm','hand').camera,50)
 assert.match(a(f('Gold'),'warm','hand').cast,/gelb/)
 for(const [n,l] of [['Gold','day'],['800T','warm'],['800T','mixed'],['HP5','warm']])assert.equal(a(f(n),l,'hand').filter,'')
})
test('cine film is flagged, CineStill is not',()=>{
 for(const n of ['Kodak Vision3 500T','vision 3 250D','ECN-2'])assert.ok(shoot.cine(n),n)
 for(const n of ['CineStill 800T','CineStill 50D','Kodak Gold 200'])assert.ok(!shoot.cine(n),n)
})
test('offline cache contains every module',()=>{
 const sw=readFileSync('docs/sw.js','utf8')
 for(const f of ['app','engine','course','shoot','art','pictures'])assert.ok(sw.includes(`./${f}.js'`),f)
})
test('a loaded tank leads to a matching recipe',()=>{
 const t=(process,...names)=>({process,names})
 const two=t('C-41','Kodak Gold 200','Kodak Gold 200')
 assert.equal(course.label(two.names),'2 × Kodak Gold 200')
 assert.equal(course.label(['A','B']),'A + B')
 assert.equal(course.recommend(two).id,'c30')
 assert.ok(course.fits(two,c38)&&!course.fits(two,dd))
 assert.equal(course.recommend(t('SW','HP5')).id,'dd')
 assert.equal(course.recommend(t('SW','Ilford HP5 Plus','Kodak Tri-X 400')),null)
 assert.ok(!course.fits(t('SW','Ilford HP5 Plus'),c30))
})

test('every checklist item, mixing step and hand movement has a picture that exists',()=>{
 const ok=(k,who)=>{assert.ok(k&&has(k),`${who}: ${k}`);assert.doesNotMatch(pic(k),/NaN|undefined/,k)}
 for(const r of [dd,id,sol,c30,c38])for(const preview of [true,false])for(const loaded of [true,false])for(const fresh of [true,false]){
  const c=ctx(r,{preview,loaded,fresh,tank:{names:['Kodak Gold 200'],tube:true}})
  for(const i of [...course.gear(c).flatMap(g=>g[1]),...['place','film','temperature','probes','portion','go','dry','clean'].flatMap(k=>course[k](c))])ok(itemPics[i.id],i.id)
  for(const m of course.mixing(c))ok(m.pic,m.name)
  for(const s of r.steps){const g=course.guide(r,s);ok(g.in,s.title);ok(g.outPic,s.title);assert.ok(g.out,s.title);assert.ok(g.how.length);for(const [p,t] of g.how){ok(p,s.title);assert.ok(t)}}
 }
 for(const bag of [true,false])for(const preview of [true,false]){
  const c={rolls:2,bag,preview,names:['A','B']}
  for(const k of ['lgear','ldry','lbag','llabel'])for(const i of course[k](c))ok(itemPics[i.id],i.id)
  assert.equal(course.dark(c).length,darkPics.length)
 }
 assert.equal(shoot.basics.length,basicPics.length)
 for(const k of [...darkPics,...basicPics])ok(k,k)
 assert.ok(all.length>80)
})
test('each bath is measured before the clock starts and goes back into its own bottle',()=>{
 const c=ctx(c30),text=JSON.stringify([course.place(c),course.portion(c)])
 assert.match(text,/600 g Wasser/)
 assert.deepEqual(course.portion(c).slice(0,3).map(i=>i.name.match(/Flasche (\d).*Becher (\d)/).slice(1).join()),['1,1','2,2','3,3'])
 assert.deepEqual(course.portion(ctx(dd)),[])
 for(const [t,out,p] of [['Farbentwicklung','Zurück in Flasche 1 · CD','back:CD'],['Bleichfixieren','Zurück in Flasche 2 · BX','back:BX'],['Stabilisieren','Zurück in Flasche 3 · STAB','back:STAB']]){
  const g=course.guide(c30,{title:t});assert.equal(g.out,out);assert.equal(g.outPic,p)
 }
 assert.match(course.guide(c30,{title:'Zwischenwäsche'}).out,/Abfall/)
})
test('practice time can run faster without jumps, a real run never can',()=>{
 const a={preview:true,started:1000}
 assert.equal(passed(a,11000),10)
 pace(a,20,11000);assert.equal(passed(a,11000),10);assert.equal(passed(a,12000),30)
 pace(a,1,12000);assert.equal(passed(a,13000),31)
 const real={preview:false,started:1000,speed:20}
 pace(real,20,11000);assert.equal(real.started,1000);assert.equal(passed(real,11000),10)
})
test('film lists cover every known film under its own process, without duplicates',()=>{
 for(const f of shoot.stock)assert.ok(shoot.rolls[f.process].includes(f.name),f.name)
 const all=Object.values(shoot.rolls).flat()
 assert.equal(new Set(all).size,all.length)
 assert.ok(shoot.rolls['C-41'].includes('Ilford XP2 Super'))
 assert.ok(course.recommend({process:'SW',names:['Ilford HP5 Plus']}))
 const p=shoot.processOf
 assert.deepEqual(['Kodak Gold 200','Ilford XP2 Super','Ilford HP5 Plus','Lomo'].map(n=>p(n)),['C-41','C-41','SW',''])
 assert.equal(p('Lomo',[{name:'Lomo',process:'C-41'}]),'C-41')
 assert.equal(shoot.shared(['C-41','C-41']),'C-41')
 assert.equal(shoot.shared(['C-41','SW']),'mix')
 for(const l of [[],[''],['C-41','']])assert.equal(shoot.shared(l),'')
})
