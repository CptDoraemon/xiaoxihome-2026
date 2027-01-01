import {X} from './lemon-data.js'
import {parcels} from './lemon-layout.js'

const cream=0xfff6e5,blue=0x205490,ink=0x263755,wood=0x75412a,brass=0xe9ac53
const mill={x:X-37,y:48,z:29.59,heading:.963}
const sides=[-1,1]

// These are the existing closed terrace roofs behind the chapel, as seen
// from the stair. The upper rooms stay on their own supporting footprints.
export function hilltop(p,doorway){
  const {box,tube}=p
  const studios=[[-37,48,9,5.47,0xf8a37e],[-27,48,8.8,4.4,cream],[-55,49,5.7,5.32,0xa4ceda],
    [-33,62,6,3.55,cream],[-43,62,8.7,4.47,0xffdba3],[-62,53,6,3.23,cream],
    [-71,50,8.3,3.74,0xefaa92],[-81,50,6.5,3.12,cream],[-91,50,5,2.72,0x9bbace],
    [-111,48,6.2,4.44,cream],[-101,48,8.47,3.33,0xffcc94]]
  for(const [k,[u,y,w,h,c]] of studios.entries()){
    const x=X+u,b=parcels.find(o=>o.x===x&&o.y===y&&o.kind==='house')
    const top=k===0?mill.z-.12:b.top+h-.24
    const depth=Math.min(b.d-.38,4.83),north=y+depth/2
    p.boxGroup=1+Math.floor((u+165)/42)+9*Math.floor((y+100)/50)
    box(x,y,top-h/2,w,depth,h,c)
    box(x,y,top,w+.29,depth+.29,.24,cream)
    for(const s of sides){
      doorway(p,x+s*w*.279,north,top-2.1,0,false,k%2?0x307b80:blue,true)
      doorway(p,x+s*w*.289,y-depth/2,top-2.12,Math.PI,false,blue,false)
    }
    doorway(p,x+w/2,y,top-2.16,Math.PI/2,false,k%3?blue:0x39899c,true)
    // A shallow gallery with carved supports and painted iron railings.
    const z=top-2.34
    box(x,north+.498,z,w*.84,1.04,.131,cream)
    for(const s of sides){
      box(x+s*w*.352,north+.34,z-.344,.14,.95,.132,wood,0,.72)
      box(x+s*w*.414,north+.52,z+.839,.084,1.022,.084,ink)
    }
    box(x,north+.983,z+.839,w*.84,.064,.071,ink)
    box(x,north+.983,z+.204,w*.84,.042,.044,ink)
    const n=Math.ceil(w*2.6)
    for(let i=0;i<=n;i++)box(x+.829*w*(i/n-.5),north+.983,z+.46,.045,.048,.828,ink)
    for(const s of sides){
      box(x+s*w*.22,north+.657,z+.214,1.027,.465,.307,0xc56045)
      for(let j=0;j<9;j++)p.oval(x+s*w*.22+(j-4)*.104,north+.691+.087*Math.sin(j),z+.392+.068*Math.cos(j),
        .266,.35,.241,j%3?0xaa2556:0x54814c)
    }
    if(!k)continue
    if(k%3===1){
      // Gently vaulted rooftop rooms, with an ochre chimney on the side.
      const a=x-.62
      box(a,y,top+1.135,3.06,depth-.29,2.28,cream)
      tube(a,y,top+2.201,3.06,2.24,depth-.292,cream,0,Math.PI/2)
      doorway(p,a,north-.134,top+.29,0,true,blue,true)
      tube(x+w*.41,y-.82,top+.714,.472,.472,1.23,wood)
      tube(x+w*.41,y-.82,top+1.364,.596,.596,.154,cream)
    }else{
      box(x-.32,y,top+1.12,w*.63,depth-.32,2.24,cream)
      box(x-.32,y,top+2.22,w*.63+.19,depth-.12,.151,0xffedda)
      for(const s of sides)doorway(p,x-.32+s*w*.158,north-.155,top+.448,0,false,blue,true)
      if(k===2){
        box(x-.64,y,top+3.53,w*.58,3.45,2.66,0xffbd86)
        doorway(p,x+1.02,y,top+2.87,Math.PI/2,false,blue,true)
        box(x-.64,y,top+4.84,w*.58+.16,3.63,.157,cream)
      }
    }
  }
  p.boxGroup=0
  const {x,y,z,heading:a}=mill
  for(const s of sides){
    const f=a+s*Math.PI*.51
    doorway(p,x+1.532*Math.sin(f),y+1.532*Math.cos(f),z+.077,f,true,blue,true)
  }
  doorway(p,x+1.458*Math.sin(a),y+1.458*Math.cos(a),z+2.34,a,false,blue,true)
  for(const t of [0,.13])tube(x,y,z+t,3.51-t,3.51-t,.19,cream)
  tube(x,y,z+6.96,.083,.083,.59,wood)
  p.oval(x,y,z+7.206,.182,.182,.188,brass)
}

// The sailcloth bows between each timber spar and its outer stay. One
// indexed mesh turns around the horizontal shaft, independent of the tower.
function wheel(T){
  const vertices=[],colors=[],faces=[],c=new T.Color()
  const angle=Math.PI/5
  for(let i=0;i<10;i++){
    const a=i*angle,s=Math.sin(a),b=Math.cos(a)
    function point(x,y,z,color){
      vertices.push(x*b-y*s,x*s+y*b,z)
      c.setHex(color);colors.push(c.r,c.g,c.b)
    }
    function span(x,y,u,v,w,z,color){
      const n=vertices.length/3,r=w*.5/Math.hypot(u-x,v-y),dx=(v-y)*r,dy=(x-u)*r
      for(const k of [-1,1])for(const [p,q] of [[x,y],[u,v]])point(p+dx*k,q+dy*k,z,color)
      faces.push(n,n+1,n+2,n+2,n+1,n+3)
    }
    span(.08,0,4.22,0,.077,0,wood)
    span(4.09,0,4.09*Math.cos(angle),4.09*Math.sin(angle),.024,.016,ink)
    span(3.93,1.102,4.08*Math.cos(angle),4.08*Math.sin(angle),.021,.025,wood)
    span(.6,0,3.93,1.102,.032,.025,wood)
    for(let j=0;j<=10;j++){
      const t=j/10,n=vertices.length/3
      for(let k=0;k<=6;k++){
        const f=k/6,q=Math.sin(f*Math.PI)*t
        point(.62+(3.39-.086*f)*t,t*f*1.09+.026,.018+q*.192,
          k===6?0xf1d09b:j%3===0?0xffe9be:cream)
        if(j<10&&k<6)faces.push(n+k,n+k+7,n+k+1,n+k+1,n+k+7,n+k+8)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(faces);g.computeVertexNormals()
  return g
}

export function windmill(T,group,{day,sea}){
  const tower=new T.Group(),parts=[]
  tower.position.set(mill.x,mill.z,-mill.y)
  tower.rotation.y=Math.PI-mill.heading
  group.add(tower)
  function part(g,params){
    const m=new T.MeshLambertMaterial(params)
    if(day)m.onBeforeCompile=shader=>day.receive(shader,sea)
    const mesh=new T.Mesh(g,m)
    mesh.layers.enable(1);tower.add(mesh);parts.push(mesh)
    return mesh
  }
  const turn=profile=>new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),48)
  part(turn([[1.661,0],[1.408,4.81],[1.546,4.852],[1.559,5.14],[1.379,5.312]]),{color:cream})
  part(turn([[1.384,5.106],[1.746,5.21],[1.761,5.38],[1.37,5.804],[.87,6.25],[.31,6.772],[.001,6.927]]),{color:0xa94f32})
  const hub=part(new T.CylinderGeometry(.193,.236,1.481,16),{color:wood})
  hub.rotation.x=Math.PI/2;hub.position.set(0,4.994,1.79)
  const rotor=part(wheel(T),{vertexColors:true,side:T.DoubleSide})
  rotor.name='Lemon Bay sails'
  rotor.position.set(0,4.994,2.292)
  return {
    update(){rotor.rotation.z=.09+sea.time.value*.109},
    dispose(){for(const {geometry,material} of parts){geometry.dispose();material.dispose()}}
  }
}
