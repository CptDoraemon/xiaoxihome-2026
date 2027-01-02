import {pilothouse} from './first-light-bridge.js'
import {roofs} from './first-light-island.js'

const dark=0x192732,steel=0x5e7384,pale=0xb7c7cc,amber=0xffb82d,red=0xb53d2c,cyan=0x57d7ca
const half=Math.PI/2

// Small fittings are batched with the interior on the same deck.
export function fittings(g,X,below){
  const box=(x,...v)=>g.box(X+x,...v)
  const tube=(x,...v)=>g.tube(X+x,...v)
  if(!below){
    // Overhead work lamps and handrails in each internal stairwell.
    for(const x of [17,24,31]){
      for(const y of [-50,-47,-43,-40.5,-11,-8,-5,-2,1]){
        const z=y< -12?Math.min(26,66+y):14-y
        const drop=roofs.find(([lo,hi])=>y>=lo&&y<hi)[2]-z-3.55
        for(const s of [-1,1])box(x+s*1.24,y,z+3.55+drop/2,.09,.09,drop,steel)
        box(x,y,z+3.55,3.3,.52,.18,dark)
        box(x,y,z+3.43,2.9,.31,.06,0xffedbf)
      }
      for(const s of [-1,1]){
        box(x+s*2.94,-45,22.1,.091,14.17,.091,amber,0,Math.PI/4)
        box(x+s*2.94,-3.5,18.6,.091,24.07,.091,amber,0,-Math.PI/4)
        for(let i=0;i<=16;i+=2){
          if(i<=10)box(x+s*2.94,-50+i,16.5+i,.075,.075,1.24,steel)
          box(x+s*2.94,-12+i,26.5-i,.075,.075,1.24,steel)
        }
      }
    }
    pilothouse(g,X)
    return
  }
  for(const side of [-1,1]){
    // Overhead maintenance crane and warning pennants.
    box(side*11,51,15.08,.49,52,.51,steel)
    for(const y of [35,63]){
      box(side*5.6,y,14.81,11.3,.95,.74,amber)
      for(let i=0;i<7;i++)box(side*(.6+i*1.57),y-.49,14.82,.27,.07,.77,dark,0,0,-.48)
    }
    for(let i=0;i<7;i++){
      const y=99+6*i
      box(side*20.7,y,5.8,.55,.48,5.66,steel)
      for(const z of [5.2,6.1,7.1])tube(side*20.19,y,z,.42,.42,6.1,z===5.2?red:pale,0,half)
    }
    for(const y of [101,116,135]){
      tube(side*9.65,y,5.99,.44,.44,5.94,steel)
      for(const z of [3.38,4.1,5.6,8.28])tube(side*9.65,y,z,.7,.7,.16,amber)
    }
  }
  for(const [x,y] of [[-6,35],[7,63]]){
    box(x,y,14.37,2.9,1.56,.56,dark)
    for(const s of [-1,1])tube(x+s*.3,y,13.52,.068,.068,1.67,pale)
    box(x,y,12.62,1,.59,.48,amber)
    tube(x,y,12.14,.22,.22,.57,steel)
  }
  for(const [x,y] of [[-13,39],[13,69]]){
    box(x,y,9.26,1.34,1.42,.47,amber)
    for(const s of [-1,1])tube(x+s*.65,y,9.29,.52,.52,.16,dark,0,0,half)
  }
}

export function mechanisms(g,X,m,t,state){
  const locked=m.flags[0].owner!==0
  const {power,spray,end}=state
  // Windows are seen from the open deck before the first capture.
  const box=(x,...v)=>g.box(x,...v)
  const blink=.5+.5*Math.sin(4*t)
  if(!locked){
    // Bridge monitor faces go dark with the radar. Battery guide strips
    // mark the exits independently of the two hangar lighting circuits.
    for(const s of [-1,1]){
      for(const [cx,y,z,w] of [[24,-39,26,10],[24,-13,26,10],[0,23,9,24],[0,74,9,24],[0,96,3,20],[0,143,3,20]]){
        const x=X+cx+s*w
        box(x,y,z+2.7,.43,.43,1.2,dark)
        box(x,y,z+2.7,.48,.48,.62,blink>.4?0xff6435:red)
        g.glow(x,y,z+2.8,.75+blink*.68,.86,.8,0xff3816)
      }
      for(let y=26;y<145;y+=5){
        const x=X+s*(y<75?22:y<92?6:9),z=m.field?.floor?.(x,y)??(y<77?9:3)
        box(x,y,z+.09,.12,2.7,.07,0xff9323)
      }
      if(end>0)for(let j=0;j<12;j++){
        const k=(end*3+j/12)%1
        g.puff(X+s*(10-k*9),108+2*Math.cos(j),4.8+3*k,2+3*k,.6*(1-k),1+k,0xbdd4d3)
      }
    }
  }
  for(const o of m.field?.panels??[]){
    const {x,y,z,kind,gone}=o
    if(locked&&kind!=='glass')continue
    if(kind==='glass'){
      if(!gone){
        g.window(x,y,z+1.45,.055,1.98,2.9,0x6fa9bc)
        box(x,y,z+2.81,.16,1.98,.11,0x75aabd)
      }else if(t>=o.brokenAt&&t-o.brokenAt<.52){
        const u=t-o.brokenAt
        for(let i=0;i<9;i++)box(x+Math.cos(i)*u,y+Math.sin(i),z+1.2+Math.sin(i*7)-7*u*u,.09,.16,.05,pale,i,u*12)
      }
    }else if(kind==='lamp'){
      if(gone)continue
      const level=power(x,y)
      const emergency=level<.7
      const color=level<.3?dark:emergency?(blink>.45?0xff5c38:0x952918):0xffedbe
      box(x,y,o.top-.12,o.w,.46,.15,color)
      if(level>=.3)g.glow(x,y,z-.08,emergency?.56:.92,.56,.4,color)
    }else if(kind==='valve'){
      if(!gone){
        g.tube(x,y-.35,z+.5,.96,.96,.17,red,0,half)
        box(x,y-.46,z+.5,.7,.09,.09,pale)
      }else if(m.t-o.brokenAt<14)for(let i=0;i<8;i++){
        const u=(t*1.26+i/8)%1
        g.puff(x-Math.sign(x-X)*u*4,y+.22*Math.sin(8*u),z+.5+u*u*1.87,.34+u*1.8,.65*(1-u),.46+u,0xe4f8ff)
      }
    }else if(kind==='fuel'){
      if(gone){
        const age=m.t-o.brokenAt
        const burn=y<77?5:14
        box(x,y,z+.07,1.15,.96,.14,dark,.42)
        if(age<burn+5)for(let i=0;i<10;i++){
          const u=(t*.6+i*.1)%1
          const hot=age<burn&&u<.33
          const r=1.1+u*2
          g.puff(x+.42*Math.sin(i),y-u,z+.6+4.6*u,r,(1-u)*.84*(hot?1:.7),r,hot?0xfa6c26:0x323a42)
          if(hot)g.glow(x,y,z+.55+3*u,.83,.91,1.4,0xff862e)
        }
        continue
      }
      g.tube(x,y,z+.69,.96,.96,1.38,red)
      for(const h of [.12,.67,1.3])g.tube(x,y,z+h,1,1,.087,h===.67?amber:dark)
    }else if(kind==='platform'){
      const h=o.top
      box(x,y,h-.13,o.w,o.d,.26,steel)
      for(const s of [-1,1]){
        box(x+s*4.05,y,h+.013,.2,6,.04,amber)
        box(x,y+s*2.85,h+.013,8.4,.2,.04,amber)
        if(h>9.27)g.tube(x+s*2,y,(9+h)/2,.6,.6,h-9,dark)
      }
      for(let j=-2;j<=2;j++)box(x+j*1.5,y,h+.013,1.08,.36,.035,pale)
    }
  }
  if(spray)for(const side of [-1,1])for(const y of [35,49,63]){
    const x=X+side*11
    for(let i=0;i<15;i++){
      const u=(t*1.08+i*.371)%1,r=u*(3+i%3),a=i*2.4
      g.streak(x+Math.cos(a)*r,y+Math.sin(a)*r,14.5-u*u*5,.037,.48,.05,0xa1daff,a,-1.22)
      if(i%4===0)g.puff(x+Math.cos(a)*r,y+Math.sin(a)*r,9.42,3,.21,1.33,0xe3f5ff)
    }
  }
}
