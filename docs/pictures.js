// One visual language for every step: same tank, same bottles, same colours. Orange arrows show the movement.
// pic('pour:CD') draws scene "pour" with argument "CD". Canvas 160 x 110, things stand on y = 102.
const ink='#e9e9e3',dark='#151615',go='#ff713d',bad='#ff5f4a',good='#5fce8d',film='#a86f3c'
export const colors={W:'#5aa9e6',CD:'#ff9a3d',BX:'#b58bff',STAB:'#5fce8d',DEV:'#ff9a3d',STOP:'#f0d45c',FIX:'#b58bff',WET:'#5fce8d'}
const mark={CD:'1',BX:'2',STAB:'3',DEV:'E',STOP:'S',FIX:'F',WET:'N',W:''}
const at=(x,y,s,more='')=>`<g transform="translate(${x} ${y}) ${more}">${s}</g>`
const path=(d,fill='none',stroke=ink,w=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const box=(x,y,w,h,fill='none',r=3,stroke=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`
const ring=(x,y,r,fill='none',stroke=ink,w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const text=(x,y,t,size=11,fill=ink)=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="700" text-anchor="middle">${t}</text>`
const arrow=(x1,y1,x2,y2,c=go)=>{const a=Math.atan2(y2-y1,x2-x1),p=d=>`${(x2-9*Math.cos(a+d)).toFixed(1)} ${(y2-9*Math.sin(a+d)).toFixed(1)}`;return path(`M${x1} ${y1}L${x2} ${y2}M${p(.6)}L${x2} ${y2}L${p(-.6)}`,'none',c,4)}
// Arc around (x,y) from angle a to b in degrees, with a head at b.
const turn=(x,y,r,a,b,c=go)=>{const q=d=>[x+r*Math.cos(d*Math.PI/180),y+r*Math.sin(d*Math.PI/180)],[sx,sy]=q(a),[ex,ey]=q(b),s=b>a?1:-1,t=(b+s*90)*Math.PI/180,p=d=>`${(ex-9*Math.cos(t+d)).toFixed(1)} ${(ey-9*Math.sin(t+d)).toFixed(1)}`
 return path(`M${sx.toFixed(1)} ${sy.toFixed(1)}A${r} ${r} 0 ${Math.abs(b-a)>180?1:0} ${s>0?1:0} ${ex.toFixed(1)} ${ey.toFixed(1)}M${p(.6)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${p(-.6)}`,'none',c,4)}
const no=(x,y,r=13)=>ring(x,y,r,dark,bad,3)+path(`M${x-r*.45} ${y-r*.45}l${r*.9} ${r*.9}m0-${r*.9}l-${r*.9} ${r*.9}`,'none',bad,4)
const yes=(x,y,r=13)=>ring(x,y,r,dark,good,3)+path(`M${x-r*.5} ${y}l${r*.35} ${r*.4} ${r*.65}-${r*.8}`,'none',good,4)
const stream=(x1,y1,x2,y2,c)=>path(`M${x1} ${y1}Q${x2} ${y1} ${x2} ${y2}`,'none',c,6)
const drop=(x,y,c=colors.W,k=1)=>at(x,y,path('M0-11Q9 1 9 6a9 9 0 0 1-18 0Q-9 1 0-11z',c,c),`scale(${k})`)
// --- Tank: body, light-tight lid with filling hole, white watertight cap ---
const lidShape=(d=0)=>at(0,d,path('M-26-46h52v-8l-7-7h-38l-7 7z','#6a6e68')+path('M-13-61l7 9h12l7-9z',dark))
const capShape=(d=0)=>at(0,d,path('M-21-61v-7q0-4 4-4h34q4 0 4 4v7z','#f2f2ec'))
const reel=(y,c='#d9dad3')=>path(`M-16 ${y}h32M-16 ${y-15}h32`,'none',c,3)+path(`M-12 ${y-3}v-9M-4 ${y-3}v-9M4 ${y-3}v-9M12 ${y-3}v-9`,'none',film,3)
const tank=({lid=1,cap=0,level=0,color=colors.W,reels=0,tube=0,label='',tape=0}={})=>
 box(-22,-46,44,46,'#343735')+(level?`<rect x="-19" y="${-3-40*level}" width="38" height="${40*level}" fill="${color}" opacity=".85"/>`:'')
 +(reels>0?reel(-5):'')+(reels>1?reel(-24):'')+(tube?path('M0-4v-46M-12-4h24','none',go,5):'')
 +(lid?lidShape():'')+(cap?capShape():'')+(label?box(-20,-32,40,16,'#f0e3b2',1,dark)+text(0,-20,label,9,'#222'):'')+(tape?path('M-15-66v24M15-66v24','none','#f0e3b2',5):'')
const bottle=(b,{closed=0,level=1,k=1,t}={})=>{const c=colors[b]
 return at(0,0,path('M-15 0v-35q0-6 9-10v-8h12v8q9 4 9 10V0z','#262827')+`<path d="M-13-2v-${(33*level).toFixed(0)}h26v${(33*level).toFixed(0)}z" fill="${c}" opacity=".75"/>`+(closed?box(-8,-60,16,8,c,2):'')+((t??mark[b])?ring(0,-15,10,dark,c)+text(0,-10.5,t??mark[b],13):''),`scale(${k})`)}
const jug=(level=0,c=colors.W,b='',line=0)=>(level?`<path d="M-${15+3*level} ${-44*level}L-15-2h30l${3*level} ${-44*level+2}z" fill="${c}" opacity=".85"/>`:'')+path('M-19-48l4 48h30l4-48M18-38q14 0 12 14t-14 12')+(line?path(`M-24-${line}h46`,'none',go,3):'')+(mark[b]?ring(0,-15,9,dark,c)+text(0,-11,mark[b],12):'')
const funnel=(b,k=1)=>at(0,0,path('M-16-20h32l-12 12v10h-8v-10z',colors[b]||ink)+(mark[b]?text(0,-9,mark[b],11,dark):''),`scale(${k})`)
const thermo=(t='30°')=>path('M0 0v-44','none',ink,5)+box(-16,-66,32,22,dark)+text(0,-50,t,13,go)
const tub=(inside,w=130)=>path(`M${80-w/2} 50l5 52h${w-10}l5-52`)+inside+`<path d="M${80-w/2+1.5} 64h${w-3}l-4 36h-${w-11}z" fill="${colors.W}" opacity=".38"/>`
const gloves=path('M-14 0v-22q-8-4-8-14 0-5 4-4l6 9v-22q0-4 3.500-4t3.500 4v-4q0-4 3.500-4t3.500 4v4q0-4 3.500-4t3.500 4v6q0-3 3-3t3 3v25q0 8-4 11v15z','#4a7fb0')
const clockFace=(r=22,t='')=>ring(0,0,r,dark)+path(`M0-${r*.65}V0l${r*.45} ${r*.3}`,'none',go,3)+t
const roller=()=>path('M-16-34v28q16 9 32 0v-28','#eeeee8')+`<ellipse cx="0" cy="-34" rx="16" ry="7" fill="#fff" stroke="${ink}"/><ellipse cx="0" cy="-34" rx="5" ry="2.500" fill="#8b7355"/>`+path('M16-12h16v10H8','#eeeee8')
const cart=(t='',c='#ffbf1b')=>box(-14,-38,28,38,c)+path('M-4-38v-7h8v7',ink)+box(-16,-40,32,5,'#333')+box(-16,-3,32,5,'#333')+text(0,-16,t,9,'#222')
const strip=(h=62)=>box(-8,0,16,h,film,1)+Array.from({length:Math.floor(h/15)},(_,i)=>`<rect x="-5" y="${4+i*15}" width="10" height="10" fill="${dark}" opacity=".55"/>`).join('')
const clip=(w=0)=>box(-7,-6,14,9,ink,2)+(w?box(-9,3,18,9,'#777'):'')
const spiral=(r=26)=>ring(0,0,r,'#2b2d2c')+ring(0,0,r*.72)+ring(0,0,r*.46)+ring(0,0,r*.2,dark)
const bag=(t='')=>path('M-44 0q-8-52 44-54 52 2 44 54z','#2b2b33')+path('M-44-8l-16 8v8l18-4M44-8l16 8v8l-18-4','#2b2b33')+path('M-24-40h48','none','#d4b25c',4)+text(0,-16,t,12)
const scissors=path('M-4 0L14-34M6 0L-12-34')+ring(-8,7,7)+ring(10,7,7)
const phone=box(-15,-52,30,52,dark,5)+text(0,-22,'05:00',9,go)
const sunny=(x,y,c='#ffd24a')=>ring(x,y,9,c,c)+Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return path(`M${(x+13*Math.cos(a)).toFixed(1)} ${(y+13*Math.sin(a)).toFixed(1)}L${(x+18*Math.cos(a)).toFixed(1)} ${(y+18*Math.sin(a)).toFixed(1)}`,'none',c,2.5)}).join('')
const camera=(t='')=>box(-36,-44,72,44,'#343735',5)+box(-14,-52,28,9,'#6a6e68')+ring(0,-21,16,dark)+ring(0,-21,8,'#31506b')+text(24,-32,t,9)
const can=(c='#777')=>box(-20,-42,40,42,'#3c403d',4)+box(6,-51,12,9,c)+path('M-14-46h14','none',ink,4)
const tap=path('M-26-4h26q10 0 10 10v6M-14-4v-9m-8 0h16','none',ink,5)
const eye=path('M-22 0q22 18 44 0M-14 8l-4 7M0 10v8M14 8l4 7','none',ink,3)
const three=(o={})=>['CD','BX','STAB'].map((b,i)=>at(38+i*42,102,bottle(b,o))).join('')

const P={
 // tank and its parts
 tank:()=>at(80,102,tank({cap:1}),'scale(1.2)'),
 practice:()=>at(62,102,tank({cap:1,label:'LEER'}),'scale(1.2)')+drop(122,60,colors.W,1.5)+text(122,90,'Wasser',11),
 loaded:()=>at(80,102,tank({label:'VOLL',tape:1}),'scale(1.25)'),
 stow:()=>at(50,102,tank({label:'VOLL',tape:1}),'scale(1.1)')+drop(118,50,colors.W,1.5)+no(118,54,22),
 apart:()=>at(34,102,tank({lid:0}))+at(80,76,reel(0)+reel(20))+path('M80 20v34M68 54h24','none',go,5)+at(128,142,lidShape())+at(128,110,capShape()),
 inside:()=>at(56,102,tank({lid:0,tube:1,reels:2}),'scale(1.25)')+arrow(122,70,92,70)+text(132,62,'Achs-',11)+text(132,90,'rohr',11),
 caps:()=>at(50,110,tank({cap:0}),'scale(.95)')+at(50,90,capShape(),'scale(.95)')+arrow(86,42,86,14,good)+yes(112,24,11)+path('M80 60h16','none',bad,3)+no(112,60,11)+text(138,28,'Kappe',9)+text(140,64,'Deckel',9),
 lock:()=>at(80,106,tank(),'scale(1.2)')+turn(80,26,32,200,340),
 note:()=>at(60,102,tank({label:'Gold',tape:1}),'scale(1.25)')+at(128,80,path('M-6 20L8-20l8 3L2 23l-9 5z',go)),
 volume:()=>at(80,102,tank({lid:0,level:.95,reels:2}),'scale(1.25)')+arrow(128,98,128,52)+text(138,48,'ml',12),
 pour:b=>at(104,102,tank())+at(38,42,jug(.6,colors[b],b),'rotate(62) scale(.9)')+stream(72,30,104,42,colors[b]),
 cap:()=>at(80,108,tank({level:0}),'scale(1.1)')+at(80,86,capShape(),'scale(1.1)')+arrow(122,14,122,42),
 tapdown:()=>at(80,90,tank({cap:1}))+path('M26 102h108','none',ink,4)+arrow(34,48,34,88)+arrow(126,48,126,88)+path('M52 96l-8-5M108 96l8-5','none',ink,3),
 invert:()=>at(44,98,tank({cap:1}),'scale(.9)')+at(118,26,tank({cap:1}),'scale(.9) rotate(180)')+turn(82,58,26,200,330)+turn(82,62,26,20,150),
 rest:()=>tub(at(80,98,tank({cap:1}),'scale(.95)'))+text(132,44,'30–38°',10,go).replace('30–38°','warm'),
 vent:()=>at(70,106,tank())+at(74,92,capShape(),'rotate(14)')+path('M104 36q8-6 2-12t4-12M118 40q8-6 2-12t4-12','none',ink,3)+arrow(40,40,40,20),
 back:b=>at(34,26,tank({cap:0}),'rotate(118) scale(.8)')+stream(79,46,114,60,colors[b])+at(114,75,funnel(b,.85))+at(114,107,bottle(b,{level:.6,k:.62})),
 sink:()=>at(34,26,tank({cap:0}),'rotate(118) scale(.8)')+stream(79,46,112,78,colors.W)+path('M78 80h68l-8 22H86z',dark),
 waste:()=>at(34,26,tank({cap:0}),'rotate(118) scale(.8)')+stream(79,46,122,60,colors.W)+at(112,106,can(go),'scale(.85)')+text(112,93,'Abfall',9),
 open:()=>at(60,106,tank({lid:0,reels:2,level:.9}),'scale(1.1)')+at(122,112,lidShape())+arrow(76,30,104,24)+yes(140,20,11),
 running:()=>at(100,106,tank({lid:0,reels:2,level:.95}),'scale(1.1)')+at(74,22,tap,'scale(1.2)')+stream(86,36,92,54,colors.W),
 dip:b=>at(66,106,box(-26,-46,52,46,'#343735')+`<rect x="-23" y="-38" width="46" height="35" fill="${colors[b]||colors.STAB}" opacity=".8"/>`)+at(66,84,reel(0)+path('M0 0v-46','none',ink,4))+arrow(116,80,116,42)+arrow(136,42,136,80),
 norinse:()=>at(44,104,strip(70),'translate(0 -72)')+at(108,40,tap)+drop(118,76)+no(112,56,24),
 start:()=>at(80,58,clockFace(38))+arrow(134,58,122,58),
 // bottles, mixing
 bottles:()=>three({closed:1}),
 order:()=>three({closed:1})+arrow(24,18,136,18),
 labels:()=>three({closed:1})+path('M25 62h26M67 62h26M109 62h26','none','#f0e3b2',5),
 sw:()=>['DEV','STOP','FIX'].map((b,i)=>at(38+i*42,102,bottle(b,{closed:1}))).join(''),
 kit:()=>[['CD',1],['CD',2],['CD',3],['BX',1],['BX',2],['STAB','S']].map(([b,t],i)=>at([18,42,66,96,120,146][i],96,bottle(b,{closed:1,k:.72,t}))).join('')+path('M8 104h68M88 104h40M138 104h16','none',go,3),
 mix:(level=0,b='W',t='')=>{const l=level/1000,c=b==='W'?colors.W:b
  return at(104,104,jug(l,c),'scale(1.45)')+[200,400,600,800,1000].map(v=>path(`M${82-4*v/1000} ${104-64*v/1000}h9`,'none',ink,1.5)+text(104,107.500-64*v/1000,v,8,+level===v?'#fff':'#c9cac4')).join('')+(t?at(26,40,bottle(t[0]==='B'?'BX':t[0]==='S'?'STAB':'CD',{k:.8,level:.6,t:t.slice(-1)}),'rotate(78)')+stream(74,31,92,42,colors[t[0]==='B'?'BX':t[0]==='S'?'STAB':'CD']):drop(104,18,colors.W,.9))},
 fill:(b='CD')=>at(44,52,jug(.7,colors[b]),'rotate(66) scale(.8)')+stream(74,36,114,38,colors[b]).replace('stroke-width="6"','stroke-width="5"')+at(114,54,funnel(b))+at(114,108,bottle(b,{level:.6})),
 // Weighing water once gives a line that is right for every bath, whatever the bath weighs.
 scale:(g='600')=>at(80,82,jug(.72,colors.W,'',34),'scale(1.15)')+path('M34 84h92l6 18H28z','#343735')+box(58,87,44,13,dark,2)+text(80,97.500,g+' g',10,go)+text(134,46,'Strich',10,go),
 cups:()=>['CD','BX','STAB'].map((b,i)=>at(30+i*48,102,jug(0,colors[b],b,34))).join(''),
 portion:b=>at(108,104,jug(.72,colors[b],b,34),'scale(1.15)')+at(30,50,bottle(b,{level:.7}),'rotate(75)')+stream(84,35,106,64,colors[b]),
 cupbath:()=>at(-20,0,tub(['CD','BX','STAB'].map((b,i)=>at(46+i*33,99,jug(.72,colors[b],b),'scale(.8)')).join(''),116))+at(144,102,bottle('CD',{k:.7,level:.4})),
 cover:()=>at(66,102,tank({lid:0,level:.98,reels:2}),'scale(1.25)')+arrow(128,16,98,48)+yes(132,78,14),
 bottle:b=>at(80,104,bottle(b,{closed:1}),'scale(1.5)'),
 rinse:()=>at(74,104,jug(.3))+at(60,22,tap,'scale(1.2)')+stream(72,36,76,54,colors.W)+at(128,104,path('M0 0v-56','none',ink,5)),
 stir:()=>at(74,104,jug(.6),'scale(1.2)')+path('M70 92L96 18','none',ink,5)+turn(72,34,20,200,340),
 funnels:()=>['CD','BX','STAB'].map((b,i)=>at(36+i*44,84,funnel(b),'scale(1.3)')).join(''),
 jug:()=>at(74,102,jug(.7),'scale(1.5)'),
 jugs:()=>at(46,102,jug(.8),'scale(1.2)')+at(108,102,jug(.8),'scale(1.2)')+text(46,24,'warm',11,go)+text(108,24,'warm',11,go),
 demin:()=>at(80,104,bottle('W',{closed:1,t:''}),'scale(1.6)')+text(80,80,'demin.',11),
 can:()=>at(80,104,can(go),'scale(1.6)')+text(80,78,'ABFALL',12),
 empty:()=>at(46,50,jug(.5),'rotate(110) scale(.9)')+stream(82,62,94,84,colors.W)+path('M70 86h64l-8 18H78z',dark),
 closed:()=>three({closed:1})+arrow(38,14,38,34)+arrow(80,14,80,34)+arrow(122,14,122,34),
 count:(n='2')=>at(66,104,bottle('CD',{closed:1}),'scale(1.5)')+box(100,46,48,30,'#f0e3b2')+text(124,66,n+(n==='1'?' Film':' Filme'),11,'#222'),
 // temperature
 thermo:()=>at(80,104,thermo('30,0°'),'scale(1.5)'),
 measure:(b='CD',t='30°')=>at(62,104,bottle(b),'scale(1.3)')+at(62,80,thermo(t))+yes(116,50,16),
 heat:(t='30')=>tub('')+box(112,20,16,70,'#555',4)+text(120,40,t,10,go)+turn(66,80,16,180,0)+turn(66,82,16,0,180),
 bath:()=>tub(at(36,98,bottle('CD',{closed:1,k:.85}))+at(66,98,bottle('BX',{closed:1,k:.85}))+at(96,98,bottle('STAB',{closed:1,k:.85})))+box(120,24,13,68,'#555',4),
 soak:()=>at(-16,0,tub(at(50,98,bottle('CD',{closed:1,k:.85}))+at(80,98,bottle('BX',{closed:1,k:.85}))+at(110,98,bottle('STAB',{closed:1,k:.85})),108))+at(140,102,tank({cap:1}),'scale(.62)'),
 swirl:()=>at(52,102,bottle('CD',{closed:1}))+at(116,40,bottle('CD',{closed:1}),'rotate(180)')+turn(84,62,24,190,350),
 jugbath:()=>tub(at(52,98,jug(.8))+at(104,98,jug(.8))),
 wipe:()=>at(46,106,thermo('30°'))+at(40,18,tap).replace(/5aa9e6/g,'5aa9e6')+drop(54,46,colors.W,.7)+at(114,98,roller(),'scale(1.3)'),
 // protection and workplace
 gloves:()=>at(54,104,gloves,'scale(1.3)')+at(112,104,gloves,'scale(-1.3 1.3)'),
 safe:()=>at(44,104,gloves,'scale(1.2)')+at(112,60,path('M-32-10h64v14q-4 12-18 12-10 0-14-10-4 10-14 10-14 0-18-12z','#31506b')),
 glasses:()=>at(80,60,path('M-46-16h92v20q-6 18-26 18-14 0-20-14-6 14-20 14-20 0-26-18z','#31506b')),
 window:()=>box(44,18,72,76,'#31506b')+path('M80 18v76M44 56h72')+arrow(104,40,140,30)+arrow(104,74,140,64),
 towel:()=>at(66,92,roller(),'scale(1.7)')+yes(138,30,12),
 sheets:()=>[0,1,2].map(i=>at(40+i*18,40+i*14,path('M0 0h50v34H0z','#eeeee8',dark))).join(''),
 tape:()=>ring(54,66,26,'#f0e3b2')+ring(54,66,12,dark)+at(116,70,path('M-8 26L8-26l10 4L2 30l-11 6z',go)),
 phone:()=>at(70,102,phone,'scale(1.4)')+path('M104 44q8 10 0 22M114 36q14 18 0 38','none',go,4)+path('M70 104h44','none',go,3),
 clock:()=>at(80,58,clockFace(36)),
 zones:()=>path('M80 14v88','none',go,3)+at(42,80,cart('FILM'))+at(104,98,bottle('CD',{k:.9}))+drop(138,70)+text(40,26,'trocken',11)+text(120,26,'nass',11),
 calm:()=>at(80,64,path('M-22 18q6-6 6-22 0-16 16-16t16 16q0 16 6 22zM-5 22q5 7 10 0','#6a6e68'))+no(112,34,15),
 sequence:()=>['W','CD','W','BX','W','STAB'].map((b,i)=>ring(16+i*25.600,56,11,colors[b],ink)+text(16+i*25.600,60.500,mark[b]||'~',12,dark)).join('')+arrow(20,86,142,86),
 // film, reels, bag
 cart:(t='C-41')=>at(80,98,cart(t),'scale(1.8)'),
 two:()=>at(50,98,cart('200'),'scale(1.4)')+at(112,98,cart('400','#8fc4ea'),'scale(1.4)')+text(81,66,'=',24,go),
 cine:()=>at(60,98,cart('ECN-2','#777'),'scale(1.6)')+no(122,50,18),
 dummy:()=>at(60,98,cart('ÜBEN','#ddd'),'scale(1.7)')+turn(118,56,18,-60,200),
 away:()=>at(44,86,cart(''))+box(20,52,50,46,'none')+arrow(82,70,138,70),
 reel:()=>at(80,58,spiral(42)),
 reelclean:()=>at(70,70,spiral(32))+at(48,18,tap,'scale(1.1)')+stream(59,32,62,44,colors.W)+drop(122,56)+drop(138,80,colors.W,.7),
 reeldry:()=>at(56,62,spiral(34))+at(122,58,clockFace(22)),
 entry:()=>at(70,62,spiral(38))+path('M62 24l8 9 8-9','#ffd24a',dark)+arrow(138,20,90,24),
 feed:()=>path('M78 18h62v12H78z',film)+at(62,64,spiral(36))+arrow(146,24,112,24)+turn(62,64,46,120,175)+turn(62,64,46,60,5),
 tube:()=>at(80,102,path('M-6-80h12v74h-12zM-26-6h52v6h-52z',go),'scale(1)'),
 lid:()=>at(80,160,lidShape(),'scale(1.9)')+arrow(80,8,80,42),
 cut:()=>path('M14 46h74v24H14z',film)+at(108,64,scissors,'rotate(-90)'),
 tongue:()=>at(40,98,cart('200'),'scale(1.4)')+path('M62 46h34v22H62zM96 46h24v11H96z',film)+at(138,64,scissors,'rotate(-70) scale(.7)'),
 scissors:()=>at(78,76,scissors,'scale(1.6)'),
 opener:()=>at(56,104,cart(''),'scale(1.4)')+at(108,38,path('M-34 6q-10-16 4-18 10 0 10 8L36 0v10z','#8c8f89'))+arrow(92,64,92,36),
 emptytank:()=>at(66,104,tank({lid:0}),'scale(1.4)')+arrow(66,12,66,48)+text(126,70,'leer?',13),
 stack:()=>at(74,104,path('M0-4v-74M-16-4h32','none',go,6)+reel(-10)+reel(-30),'scale(1.1)')+arrow(118,24,118,72),
 intank:()=>at(80,106,tank({lid:0}),'scale(1.05)')+at(80,58,path('M0 0v-46','none',go,4)+reel(-4)+reel(-22))+arrow(126,20,126,56),
 bag:()=>at(80,90,bag()),
 bagcheck:()=>at(80,90,bag())+arrow(18,38,40,54)+yes(138,24,13),
 bagbox:()=>at(80,90,bag())+path('M54 62v18h52V62','none',go,3),
 bagin:()=>at(80,96,bag())+at(80,90,cart(''),'scale(.55)')+at(56,90,spiral(9))+at(104,90,tank({lid:0}),'scale(.4)')+arrow(80,8,80,34),
 bagsort:()=>at(80,96,bag())+at(56,90,cart(''),'scale(.6)')+at(88,80,spiral(9))+at(110,90,tank({lid:0}),'scale(.4)')+path('M72 50v40','none',go,2),
 bagzip:()=>at(80,90,bag())+arrow(54,38,106,38),
 bagphone:()=>at(56,92,bag(),'scale(.75)')+at(132,98,phone),
 baghands:()=>at(80,90,bag())+at(14,104,gloves,'rotate(60) scale(.7)').replace(/4a7fb0/g,'d9a27c')+at(146,104,gloves,'rotate(-60) scale(-.7 .7)').replace(/4a7fb0/g,'d9a27c'),
 bagopen:()=>at(80,98,bag())+at(80,94,tank({cap:0}),'scale(.55)')+arrow(106,30,54,30)+yes(138,30,13),
 shade:()=>at(70,98,bag(),'scale(.9)')+sunny(132,26)+no(132,26,20),
 darkroom:()=>box(30,14,100,88,'#050505')+at(80,46,eye),
 hands:()=>at(54,104,gloves,'scale(1.3)').replace(/4a7fb0/g,'d9a27c')+drop(112,58,colors.W,1.3)+no(112,62,22),
 watch:()=>box(66,12,28,86,'#555')+box(56,34,48,42,dark,8)+text(80,60,'12:30',11,go)+no(130,30,16),
 blind:()=>at(44,48,eye)+at(114,62,spiral(28)),
 good:()=>at(64,58,spiral(40))+yes(130,58,18),
 shelf:()=>path('M16 98h128','none',ink,4)+at(62,96,tank({label:'VOLL',tape:1}))+text(122,60,'kühl',13,colors.W),
 // drying
 hang:()=>path('M10 12h140','none',ink,4)+[52,108].map(x=>at(x,18,strip(64))+at(x,16,clip())+at(x,86,clip(1))).join(''),
 clips:()=>at(54,44,clip(),'scale(2.2)')+at(110,44,clip(1),'scale(2.2)')+text(54,92,'oben',11)+text(110,92,'unten',11),
 height:()=>path('M20 12h70','none',ink,4)+at(54,18,strip(76))+at(54,16,clip())+arrow(118,60,118,14)+arrow(118,56,118,100)+text(140,62,'2 m',12),
 nowipe:()=>at(50,16,strip(80))+at(50,14,clip())+at(106,64,roller())+no(108,50,28),
 unwind:()=>at(46,60,spiral(26))+at(112,60,spiral(26))+path('M70 54h18v14H70z',film)+arrow(40,20,14,20)+arrow(118,20,144,20),
 night:()=>at(44,16,strip(80))+at(44,14,clip())+path('M118 26a24 24 0 1 0 22 36 20 20 0 0 1-22-36z','#ffd24a','#ffd24a'),
 dust:()=>at(50,16,strip(80))+at(50,14,clip())+[[96,30],[120,50],[104,76],[134,84],[138,26]].map(([x,y])=>ring(x,y,3,ink)).join('')+no(117,55,26),
 sleeves:()=>box(28,22,104,70,'#31506b')+[0,1,2].map(i=>box(36,29+i*20,88,13,film,1)).join(''),
 // camera
 load:()=>at(70,98,camera())+turn(40,40,14,200,520)+text(126,56,'dreht?',12),
 iso:()=>at(80,64,ring(0,0,38,'#343735')+text(0,6,'200',18,go)+text(0,-20,'ISO',10))+path('M80 14v10','none',go,4),
 more:()=>at(56,98,camera())+sunny(124,40)+text(124,86,'+1',18,go),
 backlight:()=>sunny(118,32)+ring(66,50,11,'#222')+path('M46 98q0-32 20-32t20 32z','#222')+arrow(122,84,92,84),
 push:()=>at(50,98,cart('200'),'scale(1.4)')+arrow(80,62,106,62)+box(110,44,42,34,'#f0e3b2')+text(131,66,'Push',12,'#222'),
 old:()=>at(50,98,cart('1998'),'scale(1.4)')+sunny(118,42)+text(118,86,'+ Licht',12,go),
 flight:()=>at(80,56,path('M-46 6l30-8-14-26h10l26 20 30-8q12-2 12 6-2 6-12 8L2 12l-22 26h-10l8-24-20 2z',ink))+text(124,98,'Hand',11,go),
 rewind:()=>at(64,98,camera())+turn(34,38,14,340,20)+path('M118 34v50h26V34z')+no(131,58,14),
}
// Which picture belongs to which checklist item.
export const itemPics={
 'g-practice':'practice','g-tank':'loaded','g-thermo':'thermo','g-heat':'heat','g-tub':'bath','g-kit':'kit','g-stock':'bottles','g-chem':'sw','g-bottles':'bottles','g-jug':'jug','g-scale':'scale','g-cups':'cups','g-funnel':'funnels','g-stir':'stir','g-water':'jugs','g-demin':'demin','g-waste':'can','g-gloves':'gloves','g-glasses':'glasses','g-air':'window','g-towel':'towel','g-label':'tape','g-phone':'phone','g-clock':'clock','g-clips':'clips','g-line':'height','g-room':'dust','g-sleeves':'sleeves',
 'p-line':'hang','p-zones':'zones','p-label':'labels','p-order':'order','p-mark':'scale','p-bath':'heat','p-towel':'sheets','p-calm':'calm',
 'f-away':'stow','f-keep':'away','f-parts':'apart','f-caps':'caps','f-cover':'cover','f-name':'note','f-type':'cart','f-cine':'cine','f-tube':'inside','f-lid':'lock','f-same':'two',
 't-in':'soak','t-wait':'swirl','t-wash':'jugbath','t-clean':'wipe','t-dev':'measure:CD','t-bx':'measure:BX','q-dev':'portion:CD','q-bx':'portion:BX','q-stab':'portion:STAB','q-bath':'cupbath',
 'z-lid':'caps','z-order':'sequence','z-back':'back:CD','z-safe':'safe','z-phone':'phone','z-vol':'volume',
 'd-hands':'gloves','d-out':'unwind','d-hang':'hang','d-wipe':'nowipe','d-leave':'night',
 'c-close':'closed','c-count':'count','c-reels':'reelclean','c-dry':'reeldry','c-wipe':'towel','c-waste':'can','c-switch':'empty',
 'l-dummy':'dummy','l-films':'cart','l-away':'away','l-tank':'emptytank','l-tube':'tube','l-lid':'lid','l-reels':'reel','l-scissors':'scissors','l-opener':'opener','l-bag':'bagcheck','l-box':'bagbox','l-hands':'hands','l-watch':'watch',
 'y-parts':'apart','y-side':'entry','y-walk':'feed','y-blind':'blind','y-leader':'tongue',
 'b-room':'shade','b-count':'bagin','b-sort':'bagsort','b-phone':'bagphone','b-zip':'bagzip','b-check':'baghands',
 'e-lid':'lock','e-tape':'loaded','e-note':'note','e-look':'good','e-store':'shelf'}
export const darkPics=['opener','cut','entry','feed','cut','stack','intank','lock','bagopen']
export const basicPics=['load','iso','more','backlight','push','old','flight','rewind']
export const has=key=>!!P[String(key).split(':')[0]]
export const pic=(key,cls='pic')=>{const [name,...args]=String(key).split(':');return P[name]?`<svg class="${cls}" viewBox="0 0 160 110" aria-hidden="true" font-family="Helvetica,Arial,sans-serif">${P[name](...args)}</svg>`:''}
export const all=Object.keys(P)
// Names every part once, so that "lid", "cap" and "filling hole" cannot be confused later.
export const parts=()=>`<svg class="parts" viewBox="0 0 320 300" role="img" aria-label="Teile der Dose von oben nach unten: wasserdichte Kappe, Lichtschutzdeckel mit Einfüllöffnung, Spiralen, Achsrohr, Dose" font-family="Helvetica,Arial,sans-serif">
 ${at(90,142,capShape(),'scale(1.6)')}${at(90,182,lidShape(),'scale(1.6)')}${at(90,262,path('M0 0v-98M-20 0h40','none',go,7)+reel(-54)+reel(-76),'scale(1)')}${at(90,296,box(-36,-50,72,50,'#343735'))}
 ${[[34,126,'Kappe, wasserdicht','Nur zum Kippen aufsetzen.'],[86,113,'Einfüllöffnung','Hier gießt du ein und aus.'],[106,134,'Lichtschutzdeckel','Bleibt zu bis zum Wässern.'],[188,110,'Spiralen mit Film',''],[222,96,'Achsrohr','macht die Dose erst lichtdicht.'],[272,128,'Dose','']].map(([y,x,a,b],i)=>{const ty=[30,72,114,172,212,268][i];return path(`M${x} ${y}L148 ${ty}`,'none','#8a8b85',1.5)+`<text x="154" y="${ty+4}" fill="${ink}" font-size="13" font-weight="700">${a}</text><text x="154" y="${ty+19}" fill="#adaea8" font-size="10.500">${b}</text>`}).join('')}</svg>`
