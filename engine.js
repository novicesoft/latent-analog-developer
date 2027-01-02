// Timed stages use seconds. Concentrations are parts of stock to parts of water.
export const clock = s => [Math.floor(s/60),s%60].map(v=>String(v).padStart(2,'0')).join(':')
export const blank = () => ({name:'', film:'', process:'SW', iso:400, ei:400, temp:20,
  chemistry:'', note:'', steps:[stage()]})
export const stage = () => ({title:'',duration:0,initial:0,every:0,action:'',tip:'',mix:'',ratio:0})
export function plan(recipe, ei, used, rolls, volume) {
  const r=structuredClone(recipe)
  r.ei=ei
  let error=''
  const index=r.steps.findIndex(s=>s.developer)
  if(r.table){
    const sec=r.table[ei]
    if(!sec) error='Für diesen EI fehlt ein Herstellerwert. Wähle ein passendes Rezept oder erstelle eine eigene Variante.'
    else r.steps[index].duration=sec
  }
  if(r.batch){
    const i=Math.floor(used/r.batch.size)
    if(used+rolls>r.batch.capacity) error='Kapazität überschritten. Prüfe deinen Ansatz im Labor.'
    else if(i!==Math.floor((used+rolls-1)/r.batch.size)) error='Die Filme fallen in zwei Zeitstufen. Bitte einzeln entwickeln.'
    else if(volume>r.batch.ml) error='Die Dose benötigt mehr als den Literansatz.'
    else {
      r.steps[index].duration=r.batch.cd[i]
      r.steps.find(s=>s.bx).duration=r.batch.bx[i]
    }
  }
  return {r,error}
}
// drain: seconds already included in the bath time for emptying. slack: tolerated overrun as a fraction.
export function cue(step,t){
  const end=step.duration
  if(t>=end){
    const limit=Math.floor(end*(1+(step.slack||0)))
    const text=step.slack&&t<=limit?'Mindestzeit erreicht · bis '+clock(limit)+' unkritisch':step.developer?'Zeit um · Sofort Bad wechseln':'Zeit um · Bad wechseln'
    return {text,signal:t===end,phase:'over'}
  }
  if(step.drain&&t>=end-step.drain) return {text:'Jetzt ausgießen',signal:t===end-step.drain,phase:'drain'}
  if(!step.action) return {text:'Bad läuft',signal:false}
  if(t<step.initial) return {text:step.action+' · '+(step.initial-t)+' s',signal:t===0}
  if(!step.every) return {text:'Ruhen lassen',signal:false}
  const elapsed=t%step.every
  const active=t-elapsed>step.initial && elapsed<(step.repeat||3)
  const next=step.every-elapsed
  return {text:active?(step.again||step.action):t+next<end-(step.drain||0)?(step.verb||'Kippen')+' in '+clock(next):'Letztes Intervall',signal:active&&elapsed===0}
}
// Practice may run faster. "started" is shifted on every change, so elapsed time never jumps.
export const passed=(a,now)=>a.started?Math.max(0,(now-a.started)/1000*(a.preview&&a.speed||1)):0
export function pace(a,speed,now,at=passed(a,now)){
 if(!a.preview||!a.started)return
 a.speed=speed;a.started=now-at/speed*1000
}
// The last seconds always run in real time: the bath change is what practice is for.
export const lead=25
