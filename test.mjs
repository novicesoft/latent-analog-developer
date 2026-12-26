import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cue,plan,clock,blank} from './docs/engine.js'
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
 assert.deepEqual(signals(s),[0,45,60,75,90,105,120,135,150,165,180,195])
 assert.deepEqual(signals(dd.steps[0]),[0,60,120,180,240,300,360,420,480,540])
})
test('user recipes keep fixed values',()=>{
 const r=blank();r.steps[0].duration=113
 assert.equal(plan(r,400,16,2,600).r.steps[0].duration,113)
})
