// Procedural scenery for the cover. No downloads or image permissions needed.
export function landscape(canvas,color){
  const w=1600,h=560,c=canvas.getContext('2d')
  canvas.width=w;canvas.height=h
  let seed=987
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const grad=(a,b,start=0)=>{
    let g=c.createLinearGradient(0,start,0,h)
    g.addColorStop(0,a);g.addColorStop(1,b);return g
  }
  c.fillStyle=grad(color?'#9c7359':'#858783',color?'#ffe9b9':'#ffffef')
  c.fillRect(0,0,w,h)
  c.fillStyle=color?'#fff5d5':'#fffef1'
  c.beginPath();c.arc(909,148,55,0,Math.PI*2);c.fill()
  for(let i=0;i<6;i++){
    const tones=color?['#c29169','#a5674b','#80523c','#473e32','#2d2c24','#131513']:['#a5a6a1','#898b86','#686c68','#444846','#292d2b','#131514']
    c.fillStyle=grad(tones[i],i<4?(color?'#f4c597':'#d6d6d3'):tones[i],120+i*60)
    let noise=0
    for(let x=0;x<w;x++){
      noise=noise*.982+(rand()-.5)*8
      let y=171+i*58+Math.sin(x*.006+i*2)*77+Math.sin(x*.014+i*4)*30+Math.sin(x*.027+i)*10+noise
      c.fillRect(x,y,1,h)
      if(i>=3&&rand()<.42){
        let size=(i-2)**2*(2+rand()*8)
        for(let l=0;l<size;l+=2){
          let b=l*(.035+rand()*.12)
          c.fillRect(x-b,y-size*.82+l,b*2+1,2.4)
        }
      }
    }
  }
  const pixels=c.getImageData(0,0,w,h),d=pixels.data
  for(let i=0;i<d.length;i+=4){
    let n=(rand()+rand()-1)*40
    for(let j=0;j<3;j++) d[i+j]+=n
  }
  c.putImageData(pixels,0,0)
}
let serial=0
export function roll(r){
 const id='r'+serial++, sw=r.process==='SW',gold=r.film.includes('Gold'),base=sw?'#e7e6dc':gold?'#ffbf1b':'#f3c75e'
 const hp=r.film==='Ilford HP5 Plus'
 const name=hp?'HP5':gold?'GOLD':sw?'B&W':'C–41'
 const stripe=sw?'#188256':'#af2e22'
 return `<svg viewBox="0 0 240 300" class="roll" aria-hidden="true">
 <defs>
 <linearGradient id="${id}a">
 ${['#060606','#292a28','#565755','#252623','#101110','#030303','#262625','#070807'].map((col,i)=>`<stop offset="${[0,9,24,42,63,88,96,100][i]}%" stop-color="${col}"/>`).join('')}
 </linearGradient>
 <linearGradient id="${id}b">
 ${['#000b','#0002','#fff4','#fff0','#0001','#0007','#000b','#fff1','#0006'].map((col,i)=>`<stop offset="${[0,9,25,40,55,75,92,98,100][i]}%" stop-color="${col}"/>`).join('')}
 </linearGradient>
 </defs>
 <g transform="rotate(13 120 150)" fill="url(#${id}a)">
 <rect x="86" y="8" width="68" height="51" rx="6"/><ellipse cx="120" cy="10" rx="33" ry="5" fill="#151514" stroke="#555"/>
 <ellipse cx="120" cy="44" rx="82" ry="12" stroke="#777"/>
 <rect x="38" y="43" width="164" height="232" rx="7"/><rect x="40" y="54" width="160" height="209" fill="${base}"/>
 <g fill="#141514"><path d="M40 60q80 16 160 0v41q-80 17-160 0Z"/>
 <path fill="${stripe}" d="M40 173q80 18 160 0v21q-80 18-160 0Z"/>
 <g font-family="Helvetica,Arial" text-anchor="middle" font-weight="1000">
 <text x="116" y="99" fill="white" font-size="33" textLength="129" lengthAdjust="spacingAndGlyphs">${hp?'ILFORD':gold?'KODAK':'LATENT'}</text>
 <text x="114" y="174" font-size="84" letter-spacing="-5" textLength="140" lengthAdjust="spacingAndGlyphs">${name}</text>
 <text x="118" y="199" fill="#fff" letter-spacing="3" font-size="16">${hp?'PLUS':r.iso}</text>
 <text x="117" y="221" font-size="15">ISO ${r.iso} / 36</text>
 <text x="119" y="234" font-size="9">${sw?'BLACK &amp; WHITE':'COLOR NEGATIVE'} FILM</text></g>
 ${Array.from({length:42},(_,i)=>`<rect x="${53+i*3}" y="239" height="17" width="${i%3===0?2.7:i%2?1.7:1}"/>`).join('')}</g>
 <rect x="39" y="53" width="162" height="213" fill="url(#${id}b)"/>
 <path d="M38 259q80 14 164 0v16q-80 22-164 0Z" stroke="#222"/>
 <path d="M39 52q80 16 163 0M38 269q80 16 164 0" fill="none" stroke="#ffffff55" stroke-width="2"/>
 </g></svg>`
}
