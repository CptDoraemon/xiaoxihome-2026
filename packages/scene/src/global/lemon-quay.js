import {X} from './lemon-data.js'
import {moored} from './flotation.js'

const white=0xfff4e0,ivory=0xe8d9c4,blue=0x174889,navy=0x18345a,glass=0x173049,
  orange=0xf06b26,brass=0xfab84a,teak=0x915135,ink=0x262836,half=Math.PI/2
const sides=[-1,1]

// All dimensions in metres relative to the waterline amidships.
// Bow points east. Keep the promenade open behind the handrails.
function ferry({box,tube,oval}){
  box(0,0,2.082,22.54,7.34,.203,ivory)
  box(0,0,2.231,22.49,7.28,.113,teak)
  box(.93,0,3.5,16.46,5.58,2.46,white)
  box(.93,0,2.494,16.5,5.66,.346,blue)
  box(.96,0,4.67,16.96,6.35,.161,navy)
  box(.96,0,4.836,17.18,6.482,.207,white)
  box(.96,0,4.973,16.9,6.21,.084,0x906457)
  for(const s of sides){
    for(const [length,h,y,dx] of [[22.312,2.29,3.54,0],[16.78,5.01,3.071,.96]]){
      const n=Math.round(length/1.088)
      for(let i=0;i<=n;i++)tube(dx+length*(i/n-.5),s*y,h+.478,.061,.061,1.016,white)
      for(const k of [.423,.915])box(dx,s*y,h+k,length+.067,.061,.068,k>.8?teak:white)
      for(const end of sides)box(dx+end*length*.5,0,h+.91,.06,y*2,.065,teak)
    }
    for(let j=-5;j<=5;j++){
      const x=.99+j*1.391
      box(x,s*2.806,3.743,1.207,.093,1.091,blue)
      box(x,s*2.857,3.753,1.104,.056,.977,j===2||j===-4?0xe89550:glass)
      box(x,s*2.892,4.041,1.102,.023,.331,j===2||j===-4?0xffcf85:0x426784)
      box(x,s*2.932,3.227,1.265,.219,.086,ivory)
      box(x+.644,s*3.06,3.455,.077,.091,2.287,white)
    }
    for(let i=-5;i<=5;i++){
      if(Math.abs(i)<2)continue
      const x=i*1.727
      tube(x,s*3.936,1.223,.54,.54,.206,brass,0,half)
      tube(x,s*4.049,1.223,.406,.406,.062,glass,0,half)
    }
    for(const i of [-9.89,-6.55,6.55,9.89]){
      tube(i,s*3.724,2.756,.067,.067,1.21,teak,0,-s*.264)
      oval(i,s*3.966,1.902,.557,.582,1.385,ink,0,s*.284)
      tube(i,s*3.942,1.946,.588,.588,.193,ivory,0,s*.284)
    }
    // Rescue launch suspended from paired davits at the stern.
    const x=-4.664,y=s*2.69
    oval(x,y,5.957,4.863,1.321,1.232,orange)
    oval(x,y,6.163,4.975,1.395,.281,white)
    oval(x,y,6.276,4.632,1.24,.181,navy)
    for(const k of sides){
      box(x+k*1.36,y,6.381,.316,1,.086,teak)
      box(x+k*1.673,y-s*.58,6.127,.134,.132,2.34,white)
      box(x+k*1.673,y-s*.037,7.183,.135,1.36,.134,white,0,.087*s)
      tube(x+k*1.673,y,6.677,.052,.052,1.05,navy)
      for(let j=0;j<2;j++)tube(x+k*1.673,y+s*(.34+j*.123),7.095,.159,.159,.141,brass,0,0,half)
    }
    // Pilothouse wings, slanted bridge glass and signal lights.
    box(5.732,s*2.528,5.36,5.053,.974,.159,white)
    box(5.48,s*2.205,6.482,4.644,.539,1.359,navy)
    for(let j=0;j<5;j++){
      const u=3.671+j*.907
      box(u,s*2.493,6.477,.812,.092,1.167,0x344f69,0,s*.068)
      box(u,s*2.522,6.83,.801,.118,.266,0x50839a,0,s*.068)
    }
    box(7.516,s*2.683,7.541,.412,.322,.218,s<0?0x36c188:0xf5512b)
    // Small boarding gates and stowed life rings.
    for(const x of [-8.883,8.929]){
      box(x,s*3.577,2.841,1.287,.08,.089,navy)
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6
        box(x+.389*Math.cos(a),s*3.678,2.825+.389*Math.sin(a),
          .16,.144,.244,j%3?orange:white,0,0,a)
      }
    }
  }
  box(5.411,0,6.056,4.93,4.38,2.094,white)
  box(7.911,0,6.518,.438,4.522,1.21,navy)
  for(let j=-2;j<=2;j++)box(8.168,j*.884,6.54,.091,.789,1.062,0x426681,0,0,-.121)
  box(5.61,0,7.201,5.62,5.437,.255,white)
  box(5.61,0,7.369,5.48,5.23,.107,blue)
  // Canted funnel, louvers, mast and radar.
  box(-.663,0,5.57,3.336,3.256,1.111,white)
  for(const s of sides)for(let i=0;i<4;i++)box(-.68,s*1.645,5.345+i*.179,2.41,.137,.108,navy)
  for(const [z,h,r,color] of [[6.89,2.3,1.93,orange],[7.692,.388,1.96,white],
    [8.028,.31,1.96,blue],[8.576,.825,2.01,ink],[9.014,.126,2.141,navy]])
    tube(-1-(z-6)*.224,0,z,r,r,h,color,0,0,.22)
  tube(4.982,0,9.42,.146,.146,4.036,white)
  for(const s of sides)tube(4.982,s*.682,8.694,.09,.09,2.89,white,0,s*.493)
  for(const z of [8.68,10.006])box(4.982,0,z,.109,3.763,.119,ivory)
  tube(4.982,0,11.427,.245,.245,.28,orange)
  box(4.982,0,10.649,1.953,.456,.236,white)
  for(const x of [2.93,7.49])tube(x,0,8.34,.045,.045,2.12,ink)
  box(-9.92,0,2.464,1.348,3.76,.416,navy)
  for(const s of sides)tube(-9.92,s*1.2,2.768,.568,.568,.42,brass)
}

export function fishingBoat(p,x,v,a){
  const milk=white,chalk=ivory,shade=ink,wood=teak,indigo=navy,trim=white
  p.box(x,v,.84,2.43,5.42,.25,blue,a)
  p.box(x,v,1.54,1.84,2.2,1.42,chalk,a)
  p.box(x,v,1.87,1.91,2.24,.45,indigo,a)
  p.box(x,v,2.34,2.09,2.6,.21,blue,a)
  for(const s of sides){
    p.box(x+s*.97*Math.cos(a),v-s*.97*Math.sin(a),1.21,.115,3.83,.22,wood,a)
    p.oval(x+s*1.275*Math.cos(a),v-s*1.275*Math.sin(a),.734,.31,.37,.67,0xe56234)
  }
  for(const s of sides){
    const sn=Math.sin(a),cs=Math.cos(a)
    for(let i=-2;i<=2;i++){
      p.box(x+s*.93*cs+i*.41*sn,v-s*.93*sn+i*.41*cs,1.856,.043,.063,.53,milk,a)
      p.box(x+s*1.144*cs+i*.908*sn,v-s*1.144*sn+i*.908*cs,1.293,.052,.052,.576,trim,a)
    }
    p.box(x+s*1.144*cs,v-s*1.144*sn,1.573,.067,3.69,.065,trim,a)
    p.tube(x+s*1.48*sn,v+s*1.48*cs,3.632,.049,.049,Math.hypot(2.96,5.156),shade,a,s*.521)
    p.oval(x+s*1.053*cs+.534*sn,v-s*1.053*sn+.534*cs,.805,.295,.48,.526,brass,a)
  }
  p.box(x,v,4.536,2.45,.082,.092,wood,a)
  p.box(x+.376,v,5.88,.783,.041,.45,blue)
  p.box(x+.376,v,5.88,.78,.048,.118,milk)
  p.tube(x,v,4.2,.078,.078,5.15,wood)
}


// A band of signwriting sits between the portholes on both sides.
function nameboard(T,root){
  if(typeof document==='undefined')return
  const c=document.createElement('canvas')
  c.width=512;c.height=128
  const ctx=c.getContext('2d')
  ctx.textAlign='center';ctx.fillStyle='#fff1ce';ctx.font='bold 67px Georgia,serif'
  ctx.fillText('Α Υ Ρ Α   Ι Ι',256,76,326)
  ctx.fillStyle='#ffc870';ctx.font='bold 23px Arial'
  ctx.fillText('L E M O N   B A Y',256,110)
  for(const x of [18,426])for(let j=0;j<3;j++)ctx.fillRect(x,38+j*13,68,5)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const g=new T.PlaneGeometry(4.83,1.04)
  const mat=new T.MeshBasicMaterial({map,alphaTest:.42})
  for(const s of sides){
    const face=new T.Mesh(g,mat)
    face.position.set(0,1.045,s*4.056);face.rotation.y=s<0?Math.PI:0
    root.add(face)
  }
  return ()=>{g.dispose();map.dispose();mat.dispose()}
}

export function docked(T,parent,context,berths){
  const crafts=berths.map(([x,y,yaw],i)=>{
    const large=i===2,root=new T.Group()
    root.position.set(X+x,0,-y);root.name=large?'Island ferry':'Fishing launch'
    parent.add(root)
    context.fixed?.(large?ferry:p=>fishingBoat(p,0,0,yaw),root)
    const dispose=large?nameboard(T,root):null
    const move=moored(root,yaw,large?25:7.6,large?8.1:2.68,1.87*i+.4)
    return {root,move,dispose}
  })
  // Four slack hawsers interpolate between fixed bollards and moving cleats.
  const ropes=[],points=[],end=new T.Vector3()
  for(const [i,side] of sides.entries())for(const k of [-1,1]){
    const a=10+side*12-side*1.48,b=k<0?-93:-88
    const eye=new T.Vector3(side*.987+k*.31,1.283,-k*1.5+side*.203)
    ropes.push({i,a,b,eye})
  }
  for(const rope of ropes)for(let j=0;j<=16;j++)points.push(0,0,0,0,0,0)
  const g=new T.BufferGeometry(),v=new T.Float32BufferAttribute(points,3),ix=[]
  g.setAttribute('position',v)
  for(let i=0;i<4;i++)for(let j=0;j<16;j++){
    const k=i*34+j*2
    ix.push(k,k+1,k+2,k+1,k+3,k+2)
  }
  g.setIndex(ix)
  const mat=new T.MeshBasicMaterial({side:T.DoubleSide,color:0xc7874d})
  const ropesMesh=new T.Mesh(g,mat)
  ropesMesh.position.x=X;parent.add(ropesMesh)
  function update(){
    for(const craft of crafts)craft.move(context.sea.time.value)
    let index=0
    for(const {i,a,b,eye} of ropes){
      const {root}=crafts[i]
      end.copy(eye).applyQuaternion(root.quaternion).add(root.position)
      for(let j=0;j<=16;j++){
        const t=j/16,x=a+t*(end.x-X-a),y=b-t*(end.z+b)
        const h=1.966+(end.y-1.966)*t-1.82*t*(1-t)
        for(const side of sides)v.setXYZ(index++,x,h+side*.038,-y+side*.022)
      }
    }
    v.needsUpdate=true
  }
  update()
  return {crafts,update,dispose(){
    for(const craft of crafts)craft.dispose?.()
    g.dispose();mat.dispose()
  }}
}

export function jetties({box,tube,oval}){
  for(const s of sides){
    const x=X+10+12*s
    box(x,-87,1.34,3.4,15,.46,teak)
    for(let i=0;i<44;i++)box(x,-94.33+i*15/44,1.618,3.421,.326,.116,[0xb87849,0xa46236,0x98522e,0xb26a3f][i%4])
    for(const y of [-83,-88,-93])for(const t of sides){
      const u=x+1.48*t
      tube(u,y,.87,.3,.3,2.64,teak)
      for(const h of [.41,1.951,2.183])tube(u,y,h,.325,.325,.122,h<1?ink:brass)
      tube(u,y,1.826,.347,.347,.142,navy)
      for(let j=0;j<16;j++){
        const a=j*Math.PI/8
        box(u+.264*t,y+.37*Math.cos(a),1.07+.37*Math.sin(a),.193,.174,.214,ink,0,-a)
      }
    }
    // A cork float line and two layers of crossed netting on the outer face.
    for(let i=0;i<=24;i++){
      const y=-93+i*5/24,h=2.043-.418*Math.sin(i*Math.PI/24)
      oval(x+s*1.525,y,h,.182,.189,.212,i%3?orange:ivory)
      if(i===24)continue
      for(let j=0;j<5;j++)for(const t of sides)
        box(x+s*1.492,y+.104,h-.09-j*.18,.024,.022,.292,0x264e50,0,t*.86)
    }
  }
}
