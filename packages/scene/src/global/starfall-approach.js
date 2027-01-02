import {tents,wagons,campTents,campWagons} from './starfall-siege.js'

// Southern siege works. All dimensions are in the same drafting units as
// the Starfall plan. Keep the equipment behind the deployment boundary.
const tar=0x303d3b,brass=0xc08b4b,oak=0x523627,pine=0xa47246,canvas=0xead6a8
const stone=[0xd0bea2,0xb4a184,0xcdb18a,0xbba987]

export function stores(g,X){
  g.boxGroup='camp';g.region='camp';g.detail=108
  const box=(x,...rest)=>g.box(X+x,...rest)
  const drum=(x,...rest)=>g.tube(X+x,...rest)
  // The siege battery feeds the existing attacking salvo. Keep the
  // silhouette at a distance and batch the fittings with the nearby camp.
  g.detail=0
  box(-46,-64,3,13,13,6,0xa99a83)
  box(-46,-64,5.78,13.25,13.25,.42,canvas)
  drum(-46,-64,6.2,8.5,8.5,.43,oak)
  drum(-46,-64,6.61,6.9,6.9,.45,tar)
  box(-46,-64,7.4,3.6,4.8,1.24,0x50655e)
  g.detail=108
  for(const s of [-1,1]){
    box(-46+s*1.24,-64,8.13,.69,3.72,1.3,0x365451)
    drum(-46+s*1.61,-64,8.16,.81,.81,.2,brass,0,0,Math.PI/2)
    for(let i=0;i<4;i++){
      box(-46+s*5.81,-68.9+i*3.12,6.36,1.46,2.88,.74,stone[i])
      box(-46+s*5.8,-68.9+i*3.12,6.83,1.61,2.98,.2,canvas)
    }
    for(let j=0;j<4;j++){
      box(-46+s*6.51,-64,4.24+j*.4,.08,13,.055,0x75624e)
      box(-46,-64+s*6.51,4.24+j*.4,13,.08,.055,0x75624e)
    }
  }
  // Spare gun carriages with open spoked wheels, a painted limber chest,
  // a folded tarpaulin and leather straps. The two are parked at an angle.
  for(const [i,[x,y,a]] of wagons.entries()){
    g.structure={id:campWagons[i],stage:0}
    const local=(u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),y-u*Math.sin(a)+v*Math.cos(a)]
    const beam=(u,v,z,w,d,h,c,r=0)=>box(...local(u,v),z,w,d,h,c,a,r)
    g.shade(X+x,y,4.04,7,8,1,0,a)
    beam(0,0,5.25,5.53,.35,.31,tar)
    beam(0,0,5.6,4.36,3.28,.36,oak)
    beam(0,-.24,6.17,4,2.58,.91,0x346563)
    beam(0,-.24,6.69,4.14,2.72,.16,0x54847a)
    for(const t of [-1,1]){
      beam(0,-.24+t*1.32,6.2,.41,.12,.42,brass)
      beam(0,-.24+t*1.33,6.27,.12,.14,.18,tar)
    }
    for(const s of [-1,1]){
      const u=s*2.44
      for(let i=0;i<14;i++){
        const b=i*Math.PI/7,r=1.19
        beam(u,r*Math.cos(b),5.25+r*Math.sin(b),.28,.58,.17,oak,b+Math.PI/2)
        if(i%2)beam(u,.6*Math.cos(b),5.25+.6*Math.sin(b),.13,1.19,.12,pine,b)
      }
      drum(...local(u,0),5.25,.55,.55,.53,brass,a,0,Math.PI/2)
      beam(s*1.56,3.22,4.82,.16,4.59,.24,pine,-.33)
      beam(s*1.44,-.24,6.28,.17,2.78,1.07,tar)
    }
    drum(...local(0,.28),7.04,.79,.79,3.46,canvas,a,0,Math.PI/2)
    for(const t of [-1,1])drum(...local(t*1.28,.28),7.04,.84,.84,.16,oak,a,0,Math.PI/2)
    g.structure={id:campWagons[i],stage:1}
    beam(0,0,4.41,4.1,2.3,.61,0x35312e)
    for(let j=0;j<6;j++)beam(j*.62-1.5,.4*Math.sin(j),4.76,.44,3.2,.22,j%2?pine:oak,.15*Math.sin(j*2))
    drum(...local(2.29,.54),4.29,2.2,2.2,.41,oak)
    g.structure=null
  }
  for(const s of [-1,1]){
    for(const [i,[u,y]] of tents.entries()){
      const x=s*u,id=campTents[Number(s>0)][i]
      g.structure={id,stage:0}
      box(x,y,4.86,7.6,8,1.72,0xbba377)
      g.shade(X+x,y,4.046,13,13,1,0)
      for(const t of [-1,1]){
        box(x+2*t,y,7.04,4.92,8.56,.17,t===s?0xe3c697:0xeee0b9,0,0,-t*.59)
        box(x+t*3.68,y+4.05,5.04,.18,.18,2.16,oak)
        box(x+t*1.82,y+4.04,5.68,3.62,.16,.24,0x316166)
        box(x+t*2,y+4.31,6.98,4.99,.12,.18,0x346563,0,0,-t*.59)
        for(const side of [-1,1]){
          box(x+t*4.87,y+side*3.74,5.02,2.74,.052,.052,0xb88d5f,0,0,-t*.59)
          box(x+t*6,y+side*3.74,4.2,.16,.17,.47,oak)
        }
      }
      for(let j=0;j<8;j++)box(x,y+3.93,5.84+j*.32,7.54-j*.94,.19,.34,0xd8bb90)
      box(x,y+4.13,5.32,2.16,.1,2.64,0x382e2b)
      box(x,y+4.18,6.48,.17,.17,5.2,oak)
      box(x,y,8.4,.2,8.98,.2,oak)
      box(x+s*.97,y+4.19,8.74,1.9,.07,.78,0x286570)
      box(x+s*.49,y+4.19,8.74,.26,.085,.79,canvas)
      for(const t of [-1,1])box(x+t*1.31,y+4.22,5.3,.8,.12,2.82,canvas,0,0,t*.28)
      box(x+2.64,y+4.3,5.12,.42,.35,.69,0xffb751)
      for(const z of [4.73,5.51])box(x+2.64,y+4.3,z,.58,.45,.1,tar)
      g.glow(X+x+2.64,y+4.52,5.12,1.16,1.16,1.31,0xff962d)
      g.structure={id,stage:1}
      for(const t of [-1,1]){
        box(x+t*2,y,4.56,4.18,8.04,.22,t===s?0x755441:0x98805f,t*.13,0,-t*.18)
        box(x+t*3.6,y,4.46,.2,8,.23,oak,t*.17)
      }
      box(x,y+4,4.79,.21,.24,2.45,0x49382e,0,0,.69)
      g.structure=null
    }
    for(const [u,y] of [[6,-65],[28,-59],[25,-65],[30,-60]]){
      const x=s*u
      drum(x,y,4.88,1.63,1.63,1.78,pine)
      for(const h of [.22,1.32,1.64])drum(x,y,4+h,1.72,1.72,.12,tar)
      drum(x,y,5.77,1.44,1.44,.06,0xcc9c66)
      box(x+.42,y,5.82,.18,.19,.08,oak)
    }
    box(s*7.77,-36,6.72,.19,.22,3.7,oak)
    box(s*7.77,-36,8.23,.55,.57,.73,0xffc261)
    for(const t of [-1,1]){
      box(s*7.77,-36,8.23+t*.43,.76,.76,.15,tar)
      box(s*7.77+t*.245,-36,8.23,.07,.63,.77,tar)
    }
    g.glow(X+s*7.77,-36,8.23,1.34,1.38,1.25,0xff922b)
  }
  // The wheel ruts run down to a timber landing with a loading hoist.
  box(0,-83.5,3.64,7.23,23,.63,oak)
  for(let i=0;i<23;i++)box(0,-72.5-i,3.99,7.35,.96,.16,i%3?0xa67a52:0x916441)
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const y=-74-i*5
    box(s*3.56,y,2.52,.58,.58,5.47,oak)
    box(s*3.56,y,5.2,.61,.61,.24,canvas)
  }
  box(3,-85,8,.61,.62,8,oak)
  box(.36,-85,11.48,7.18,.45,.44,pine)
  box(1.46,-85,10.16,4.05,.37,.37,oak,0,0,-.71)
  drum(-2.47,-85,11.07,.78,.78,.48,brass,0,Math.PI/2)
  box(-2.47,-85,9.53,.084,.1,3.42,tar)
  box(-2.47,-85,7.81,.21,.2,.45,brass)
  for(let i=0;i<6;i++)box(3.25+i*.48,-85+.16*Math.sin(i),12.18,.5,.09,1.09-i*.12,i===1?canvas:0x286570)
  for(const [x,y,z] of [[-2,-78,4.86],[-2,-80,4.86],[-2,-79,6.47],[2,-88,4.86]]){
    box(x,y,z,2,1.92,1.59,pine)
    for(const t of [-1,1])box(x+t*.71,y,z,.17,1.97,1.63,tar)
  }
  g.boxGroup=0;g.region=null;g.detail=0
}

// Join the stepped nose to the two flanks without crossing the firing
// slots (56–60), side entrances (60–64) or rear drawbridge (68–72).
export function ravelinFaces(g,X){
  const box=(x,...rest)=>g.box(X+x,...rest)
  const slope=2.65/4,len=Math.hypot(1,slope)
  g.boxGroup='ravelin'
  for(const s of [-1,1]){
    const yaw=-s*Math.atan2(1,slope)
    function course(a,b,z,h,d,c,grade=0){
      const y=(a+b)/2
      box(s*(.84+(y-48)*slope),y,z,(b-a)*Math.hypot(len,grade),d,h,c,yaw,0,s*Math.atan(grade/len))
    }
    course(48.28,67.68,9.1,2.2,1.21,stone[1])
    course(48.32,67.64,10.31,1.98,1.23,stone[0],.09)
    course(48.21,67.72,10.89,.21,1.36,0x8b7459,.09)
    course(48.16,67.76,11.34,.34,1.55,canvas,.09)
    course(48.24,67.7,8.18,.37,1.5,0x967859)
    course(48.48,55.52,6,4,1.14,stone[0])
    course(55.5,59.53,4.49,.98,1.14,stone[1])
    course(55.5,59.53,7.03,1.94,1.14,stone[0])
    course(64.49,67.52,6,4,1.14,stone[0])
    g.detail=85
    for(const [a,b] of [[48.45,55.52],[64.5,67.55]]){
      course(a,b,4.42,.84,1.32,0x796854)
      course(a,b,4.91,.18,1.43,stone[0])
    }
    course(55.48,59.56,4.95,.14,1.46,canvas)
    course(55.48,59.56,6.23,.32,1.56,0x70472e)
    // Keystones, capstones, and a drip course below the parapet.
    for(let i=0;i<12;i++){
      const a=48.34+i*1.61
      course(a,a+1.55,9.99+(a-48.34)*.09,.48,1.38,stone[i%4],.09)
    }
    for(const y of [55.18,64.76,67.11]){
      for(let j=0;j<5;j++)course(y-.29,y+.29,4.41+j*.8,.78,1.53,stone[j%4])
    }
    for(const y of [55,65,67]){
      const u=s*(.34+(y-49)*1.325/2)
      box(u,y,4.37,2.43,2.1,.74,0x827459)
      box(u,y,7.56,2.56,2.13,.34,canvas)
    }
    g.detail=0
  }
  box(0,47.99,10.19,3.33,.42,.33,canvas)
  box(0,47.98,9.93,3.12,.33,.19,0x977655)
  // Hide the stair-step seams on the soffit with inset wooden vaulting.
  g.detail=85
  for(let j=0;j<14;j++){
    const y=54.5+j
    box(0,y,7.951,7.88+Math.floor(j/2)*2.65,.981,.15,j%3?0x70503b:0x66452e)
  }
  for(const y of [56,60,66]){
    for(const s of [-1,1]){
      box(s*.29,y,6.8,.055,.2,.64,tar)
      box(0,y,6.8+s*.34,.8,.77,.1,tar)
      box(0,y,6.8+s*.22,.69,.66,.06,brass)
    }
    g.shade(X,y,4.048,11,7,1,0)
  }
  g.boxGroup=0;g.detail=0
}
