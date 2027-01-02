import {liftStops,indicator} from './first-light-trunk.js'
import {fragment} from './material-effects.js'
import {pilothouse} from './first-light-bridge.js'

const dark=0x192732,steel=0x5e7384,pale=0xb7c7cc,amber=0xffb82d,red=0xb53d2c,cyan=0x57d7ca
const half=Math.PI/2

// Small fittings are batched with the interior on the same deck.
export function fittings(g,X,below){
  const box=(x,...v)=>g.box(X+x,...v)
  const tube=(x,...v)=>g.tube(X+x,...v)
  if(!below){
    pilothouse(g,X)
    return
  }
  for(const side of [-1,1]){
    // Overhead maintenance crane and warning pennants.
    box(side*11,51,15.08,.49,52,.51,steel)
    for(const y of [35,63]){
      box(side*5.6,y,14.81,11.3,.95,.74,amber)
      for(let i=0;i<7;i++)box(side*(.6+i*1.57),y-.49,14.82,.27,.07,.77,dark,0,0,-.48)
      if(side===(y===35?1:-1))box(side*8.2,y-.46,14.34,3.72,.16,1.54,steel)
      if(side===(y===35?1:-1))for(const dx of [-1.55,1.55])box(side*8.2+dx,y-.59,15.15,.11,.09,.68,pale)
      box(side*11,y,14.78,1.33,2.68,.63,dark)
      for(const d of [-1,1])tube(side*10.36,y+d*.86,14.77,.52,.52,.2,steel,0,0,half)
    }
    // Hose stations sit against the bulkhead, outside the side gallery.
    for(const y of [42,56,70]){
      box(side*25.42,y,10.6,.42,1.52,1.78,red)
      box(side*25.39,y,11.58,.55,1.76,.14,pale)
      tube(side*25.48,y+1.12,12.33,.18,.18,6.42,red)
    }
    for(const z of [12.82,13.29])tube(side*25.33,49.5,z,.25,.25,54.7,z>13?red:steel,0,half)
    for(const y of [31,45,59,73]){
      box(side*25.46,y,13.11,.77,.18,1.22,steel)
      box(side*25.17,y,13.81,.83,3,.27,steel)
      box(side*24.73,y,13.79,.1,2.72,.15,pale)
    }
    // Segregate the tug lane from the parked aircraft and mark the
    // narrow floor channels beside the machinery skids.
    for(const [x,y,z,d] of [[12.46,49.5,9,54.8],[8.73,119,3,49]]){
      box(side*x,y,z+.032,.18,d,.022,amber)
      box(side*(x+.53),y,z+.033,.46,d,.024,dark)
      for(let i=0;i<d-1;i+=1.5)box(side*(x+.53),y-d/2+.65+i,z+.052,.46,.084,.025,steel)
    }
    for(const y of [29,47,65]){
      for(const x of [14,22])box(side*x,y,9.035,3,.12,.032,pale)
      for(let i=0;i<8;i++)box(side*17.98,y+i*.6,9.048,.14,.32,.026,amber)
    }
    for(let y=25;y<76;y+=4)box(side*1.84,y,9.035,.115,2.04,.025,pale)
    for(let y=95;y<148;y+=3)box(side*2.55,y,3.04,.125,1.83,.026,amber)
    box(side*8.28,148.48,4.48,1.51,.16,1.8,red)
    // Steam returns, mounting collars and outboard instrument cabinets.
    for(const z of [4.44,6.57,7.04]){
      const c=z>7?red:z<5?amber:pale
      tube(side*10.42,119,z,.27,.27,25.9,c,0,half)
      for(let y=107;y<132;y+=4)tube(side*10.42,y,z,.39,.39,.18,steel,0,half)
    }
    for(const y of [113,122,128]){
      box(side*10.3,y,5.17,.66,2.41,1.78,steel)
      box(side*9.95,y,5.17,.029,2.23,1.64,dark)
      if(y!==122)for(let j=0;j<7;j++)box(side*9.89,y,4.56+j*.19,.12,1.94,.086,steel)
      for(const s of [-1,1])tube(side*10.17,y+s*.8,3.64,.11,.11,1.26,steel)
    }
    for(let y=107;y<132;y+=3){
      box(side*13,y,3.87,5.95,.32,1.5,steel)
      for(const z of [5.1,6.08,7.23])box(side*10.04,y,z,.17,.26,.26,pale)
    }
    // Overhead cable trays clear the upper gallery's standing envelope.
    for(const y of [101,111,121,131,141]){
      box(side*5,y,9.08,10,.48,.45,steel)
      for(const dx of [2,8])box(side*dx,y,8.76,.35,.51,.53,amber)
    }
    for(let i=0;i<3;i++)tube(side*(3.17+i*.53),121,8.7,.31,.31,54,i===1?red:steel,0,half)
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
  for(const [x,y] of [[-7.5,35],[7,63]]){
    box(x,y,14.37,2.9,1.56,.56,dark)
    for(const s of [-1,1])box(x+s*.83,y-.81,14.36,.36,.13,.23,pale)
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
    if(gone&&(kind==='jet'||kind==='tractor'||kind==='hoist')){
      // Scatter only low fragments. The cleared lane is fully traversable.
      const age=t-o.brokenAt,jet=kind==='jet',rig=kind==='hoist'
      g.oval(x,y,z+.066,o.w*1.12,o.d,.049,0x302f30)
      for(let i=0;i<(jet?15:8);i++){
        const a=2.4*i,k=.16+.37*(i%5)/4
        fragment(g,o,t,o.brokenAt,o.w*k*Math.sin(a),o.d*k*Math.cos(a),
          rig?1+i%4:1+i%2,jet?1.7:.71,.21+i%3*.21,.08+i%2*.052,i%3?dark:rig?amber:steel,a)
      }
      if(!rig)for(const s of [-1,1]){
        g.tube(x+s*o.w*.32,y+s*.74,z+.16,.69,.69,.19,dark)
        g.tube(x+s*o.w*.32,y+s*.74,z+.26,.4,.4,.07,steel)
      }
      if(age<7&&!rig)for(let i=0;i<7;i++){
        const u=(age*.42+i/7)%1
        g.puff(x+Math.sin(i*8)*u,y+u,z+.36+4.3*u,.93+u,.57*(1-u)*(1-age/7),1+u,0x35393e)
      }
      continue
    }
    if(locked&&kind!=='glass')continue
    if(kind==='glass'){
      if(!gone){
        g.window(x,y,z+1.45,.055,1.98,2.9,0x6fa9bc)
        box(x,y,z+2.81,.16,1.98,.11,0x75aabd)
      }else if(t>=o.brokenAt){
        const u=t-o.brokenAt,inside=Math.sign(X+24-x)
        if(u<.52)for(let i=0;i<9;i++)
          box(x+Math.cos(i)*u,y+Math.sin(i),z+1.2+Math.sin(i*7)-7*u*u,.09,.16,.05,pale,i,u*12)
        // The window opening remains clear. Fragments collect on the sill.
        for(let i=0;i<4;i++){
          const k=Math.sin(y*4.3+i*8)
          box(x+.17*inside,y-.81+i*.5,z+.07,.053,.17,.21+.1*k,0x9bc7d7,0,.67*k)
          if(u>.52)box(x+inside*(.92+.48*k),y+.74*Math.cos(i+y),26.037,.075,.154,.024,0xa5c7cb,k*2)
        }
      }
    }else if(kind==='lamp'){
      const level=power(x,y)
      if(y<0){
        const port=x<X+24
        if(gone||level<.56){
          const edge=X+(port?13.47:34.53)
          for(const offset of [-2,2]){
            box(edge,y+offset,26.37,.1,1.52,.15,dark)
            box(edge+(port?.054:-.054),y+offset,26.38,.049,1.29,.068,amber)
            g.glow(edge+(port?.14:-.14),y+offset,26.38,.31,.86,.33,0xff8c30)
          }
          if(gone)box(x,y,z+.12,o.w,.46,.15,dark)
        }
      }
      if(y>93&&level<.15){
        const edge=X+Math.sign(x-X)*8.75
        box(edge,y,3.21,.24,2.1,.084,dark)
        box(edge,y,3.26,.17,1.93,.04,red)
        g.glow(edge,y,3.33,.31,1.6,.27,0xff371c)
      }
      if(gone)continue
      const emergency=level<(y<0?.56:.7)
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
      if(o.deck==='flight'){
        const mode=indicator(m.flags,o),locked=mode==='off'||mode==='blocked'
        const age=o.arrivedAt==null?Infinity:t-o.arrivedAt
        for(const [x0,y0,z0] of liftStops){
          const atStop=h===z0&&!o.motion
          const color=locked?red:atStop?cyan:amber
          for(const s of [-1,1]){
            box(X+x0,y0+s*.253,z0+1.21,.19,.037,.14,color)
            g.glow(X+x0,y0+s*.28,z0+1.21,.22,.1,.15,color)
          }
          // An illuminated edge is also visible to a squad riding the platform.
          if(!locked&&atStop&&age>=0&&age<1.6){
            const k=1-age/1.6
            for(const s of [-1,1])g.glow(x-3.7,y+s*3.45,h+.11,.8*k,.32,.39,cyan)
          }
        }
        box(x,y,h-.13,o.w,o.d,.26,steel)
        for(const s of [-1,1]){
          box(x+3.83*s,y,h+.038,.16,7.8,.06,amber)
          box(x,y+3.83*s,h+.038,7.8,.16,.06,amber)
          for(const k of [-1,1])if(h>9.1)g.tube(x+3*s,y+3*k,(9+h)/2,.42,.42,h-9,steel)
        }
        for(let j=-3;j<=3;j++)box(x+j,y,h+.02,.05,7.6,.03,dark)
        continue
      }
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
