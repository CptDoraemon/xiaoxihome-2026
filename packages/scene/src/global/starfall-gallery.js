// Below the eastern gatehouse. Portal lamps, drainage rails and timber
// frames stay in the static batches. Only the breach follows the match.
const iron=0x2f3838,coal=0x322627,bronze=0xb98850,wood=0x765033,oak=0x4a3227
const limestone=[0xad9d86,0xb29d7c,0x928369,0x938975,0xc2a982]
const boards=[0x744528,0x855635,0x966345,0x7d533b,0x936447]

export function gallery(g,X,floor){
  const box=(x,...rest)=>g.box(X+x,...rest)
  const level=y=>floor(X+25,y)
  g.detail=85;g.boxGroup=3;g.region='gallery'
  function lamp(x,y,z,r){
    g.streak(X+x,y,z,.44*r,.4*r,.54*r,0xffc35c)
    box(x,y,z,.54*r,.49*r,.054*r,iron)
    for(const s of [-1,1]){
      box(x,y,z+s*.32*r,.68*r,.63*r,.11*r,bronze)
      for(const t of [-1,1])box(x+s*.24*r,y+t*.22*r,z,.086*r,.092*r,.56*r,iron)
    }
    g.glow(X+x,y,z,1.46*r,1.46*r,1.42*r,0xc56319)
  }
  // Split every run at the actual foot and crest of the stairs, even
  // when these fall between support frames.
  for(const [a,b] of [[101,111],[111,135],[135,155]]){
    const rise=level(b)-level(a),length=Math.hypot(b-a,rise),pitch=Math.atan2(rise,b-a)
    const y=(a+b)/2,z=level(y)
    for(const s of [-1,1]){
      box(25+s*2.32,y,z+.115,.27,length,.19,oak,0,pitch)
      box(25+s*2.32,y,z+.228,.16,length,.058,0x926543,0,pitch)
    }
    if(rise)for(let v=a+.25;v<b;v+=.5)
      box(25,v,level(v)+.019,5.86,.47,.061,boards[Math.floor(2*v)%5])
  }
  // Cover the joints between the massive vault blocks, leaving both
  // open-air ends uncovered. Pitch the last section with the ramp.
  for(let j=0;j<10;j++){
    const x=22.3+j*.6
    box(x,122,3.88,.592,26,.2,boards[j%5])
    box(x,142,7.38,.592,Math.hypot(14,7),.2,boards[j%5],0,Math.atan(.5))
  }
  for(let y=110;y<151;y+=3){
    const z=level(y),timber=y<127?wood:0x625345
    box(25,y,z+3.19,6,.36,.29,timber)
    for(const s of [-1,1]){
      const x=25+s*2.82
      box(x,y,z+1.77,.3,.37,3.9,timber)
      box(25+s*2.36,y,z+2.69,1.38,.28,.23,timber,0,0,-s*.78)
      for(const h of [.38,2.44,3.16])box(x,y,z+h,.36,.425,.19,iron)
      box(x-s*.19,y,z+2.44,.064,.12,.12,bronze)
      box(25+s*2.32,y,z+.244,.37,.24,.08,iron)
      if(y%2===0){
        box(x-s*.19,y,z+2.02,.52,.15,.11,iron)
        lamp(x-s*.45,y,z+2.06,.84)
      }
    }
    if(y>110&&y<=146){
      const v=y-1.5
      // A loosely hung cable at the east wall, consistently above eye level.
      for(const sign of [-1,1]){
        const end=v+sign*1.5,low=level(v)+2.32,high=level(end)+2.58
        const dy=high-low
        box(27.68,v+sign*.75,(high+low)/2,.082,Math.hypot(1.5,dy),.082,coal,0,Math.atan2(sign*dy,1.5))
      }
    }
  }
  // The two existing solid rock outcrops form the doglegs in the tunnel.
  for(const [x,y] of [[23.1,119],[26.9,134]]){
    for(let i=0;i<6;i++){
      const a=y*.27+i*2.17
      g.rock(X+x+.14*Math.sin(a),y+.09*Math.cos(a),.39+i*.61,
        2.62,2.47,1.71,[0x635344,0x776450,0x615248][i%3],a)
    }
  }
  // Reinforce both ends in the same bronze and iron as the outworks.
  g.detail=0
  for(const y of [101,155]){
    const z=level(y),front=y===101?-1:1
    box(25,y,z+3.6,6.45,.58,.86,wood)
    box(25,y,z+4.21,6.75,.69,.36,iron)
    box(25,y,z+4.46,7.25,.85,.16,bronze)
    box(25,y+front*.38,z+3.94,1.92,.16,1.66,oak)
    for(const s of [-1,1]){
      const x=25+s*2.9
      box(x,y,z+1.93,.38,.55,4.16,wood)
      box(25+s*2.37,y,z+2.77,1.62,.42,.31,wood,0,0,-s*.77)
      for(const h of [.49,3.53])box(x,y,z+h,.48,.65,.28,iron)
      g.detail=85
      for(const h of [.49,1.14,2.34,3.53]){
        box(x,y,z+h,.49,.68,.19,iron)
        box(x,y+front*.36,z+h,.129,.09,.127,bronze)
      }
      box(x-s*.79,y+front*.47,z+3.88,.15,.81,.13,iron)
      lamp(x-s*.79,y+front*.77,z+3.47,1.19)
      for(let j=0;j<5;j++)box(x+s*.57,y+front*.39,z+.36+j*.72,.64,.77,.7,limestone[j])
      box(x+s*.57,y+front*.39,z+3.67,.81,.86,.22,0xe0d0b3)
      g.detail=0
    }
  }
  g.region=null;g.boxGroup=0
}

export function breach(g,plug,m){
  const {x,y}=plug,live=m.field?.passage
  const open=live?.plug.gone??m.passage?.open,sealed=live?.seals??m.passage?.seals
  if(open){
    // Leave the centerline, the two interaction points and the threshold
    // clear. The scorched fragments vanish on a reseal or a round reset.
    for(const s of [-1,1]){
      g.box(x+s*2.87,y+s*.06,1.86,.22,.86,3.72,coal)
      g.box(x+s*2.54,y+s*.12,3.53,1.24,.38,.29,oak,0,0,s*.56)
      g.box(x+s*2.52,y-s*.28,.49,.24,.3,1.19,wood,0,0,-s*.51)
      for(let i=0;i<12;i++){
        const u=x+s*(1.68+.86*Math.sin(2.18*i)**2),v=y+1.59*Math.cos(4.3*i+s)
        if(i%3)g.oval(u,v,.11,.43+.28*Math.cos(i),.52,.31,limestone[i%5],i)
        else g.box(u,v,.16,.23,.91,.18,i%2?coal:wood,i,.24)
      }
    }
    return
  }
  // Stagger the joints of the replacement masonry. Both sets of courses
  // match the exact width and height of the gameplay plug.
  for(let j=0;j<8;j++){
    let edge=-3
    const shift=(j%2?1:-1)*(sealed?.5:.125)
    for(let i=0;i<5;i++){
      const width=1.2+(i===0?shift:i===4?-shift:0)
      const tone=(sealed?limestone:boards)[(j*2+i*3+Math.floor(j/3))%5]
      g.box(x+edge+width/2,y,.25+j*.5,width-.013,.973,.49,tone)
      edge+=width
    }
  }
  for(const side of [-1,1]){
    const v=y+side*.52
    g.box(x,v,1.86,5.98,.104,.37,sealed?iron:0xf4ae42)
    if(sealed)for(const h of [.54,3.25])g.box(x,v,h,5.95,.126,.18,iron)
    for(const s of [-1,1]){
      if(sealed)g.box(x+s*1.89,v,1.95,.32,.17,3.92,iron)
      else{
        g.box(x+s*1.91,v,1.95,.32,.157,4.14,oak,0,0,s*.39)
        for(let i=0;i<4;i++)g.box(x+s*(1.29+i*.48),v+side*.064,1.86,.18,.055,.41,coal,0,0,-.46)
      }
      for(const h of [.54,3.25]){
        const u=x+s*(1.91-(sealed?0:(h-1.95)*.41))
        g.box(u,v+side*.088,h,.17,.087,.16,bronze)
      }
    }
  }
}
