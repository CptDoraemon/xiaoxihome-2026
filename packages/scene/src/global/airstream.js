import {clamp} from './config.js'
import {altitude,ground} from './elevation.js'
import {flarePoint} from './flares.js'

// Wake uses a compressed flight envelope with a 95 m/s speed limit.
// These thresholds drive presentation only, never the flight solver.
export const fastPass=90
const sat=x=>clamp(x,0,1)
export function jetPower(v){
  return sat((v.speed-62)/30)*(.62+.38*sat(v.throttle||0))
}

export function burner(p,v,t,near,reduced){
  const power=jetPower(v)
  if(!power)return
  const pulse=reduced?1:1+.066*Math.sin(t*39)+.035*Math.cos(t*51)
  const len=(.45+3.68*power)*pulse
  const y=-6.994,z=1.46
  p.cone(0,y-len*.47,z,.864,.864,len*.941,0xfff0b5,0,Math.PI/2)
  p.glow(0,y-.31,z,2.26,1.96,2.26,0xff7f29)
  p.glow(0,y-len*.51,z,1.93,len*1.49,1.93,0x727fff)
  if(!near)return
  for(let j=0;j<4;j++){
    const u=(j+.49)*.25,r=(1-u*.62)*power
    p.glow(0,y-len*u,z,r*1.36,len*.417,r*1.36,j%2?0x6aadff:0xffc065)
  }
  // A short vapour collar appears as the aircraft crosses the high-speed band.
  const wave=v.z>10?sat(1-Math.abs(v.speed-fastPass)/3.3):0
  if(wave>.02&&!reduced)for(let i=0;i<3;i++)for(let j=0;j<14;j++){
    const a=(j+i*.5)*Math.PI/7,r=(1.67+i*1.74)*(1-.18*Math.cos(a*2))
    const noise=.19*Math.sin(5*a+13*t+i)
    p.puff(Math.sin(a)*r,.96-r*1.17+noise,z+Math.cos(a)*r*.69,
      2.54+i*.96,wave*(.32-.064*i),2.38+i*.78,0xd2eef4)
  }
}

// Historical tip positions keep vortices curved when the pilot banks. Store
// at most 54 samples per aircraft at 25 Hz in one map-local ribbon mesh.
export function airstream(T,scene,tile){
  const history=new WeakMap(),step=.04,limit=54
  const capacity=(4*limit*3+8*8*24)*2,indices=new T.BufferAttribute(new Uint16Array(capacity*3),1).setUsage(T.DynamicDrawUsage)
  const pos=new T.BufferAttribute(new Float32Array(capacity*3),3).setUsage(T.DynamicDrawUsage)
  const uv=new T.BufferAttribute(new Float32Array(capacity*3),3).setUsage(T.DynamicDrawUsage)
  const g=new T.BufferGeometry()
  g.setAttribute('position',pos);g.setAttribute('vapor',uv);g.setIndex(indices)
  const mat=new T.ShaderMaterial({
    uniforms:{grain:{value:tile}},transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      attribute vec3 vapor;
      varying vec3 ribbon;
      void main(){
        ribbon=vapor;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 ribbon;
      uniform sampler2D grain;
      void main(){
        float feather=1.-smoothstep(.04,1.,abs(ribbon.x));
        float grainAlpha=.62+.57*texture2D(grain,vec2(ribbon.y,ribbon.x*.033)).r;
        gl_FragColor=vec4(.84,.922,1.,ribbon.z*feather*grainAlpha);
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(g,mat)
  mesh.name='air trails';mesh.frustumCulled=false
  scene.add(mesh)
  const q=new T.Quaternion(),angles=new T.Euler(),dir=new T.Vector3(),edge=new T.Vector3(),towards=new T.Vector3()
  function sample(v,t,old){
    const point=old||{left:new T.Vector3(),right:new T.Vector3(),engine:new T.Vector3()}
    const z=altitude(v)+1.55
    q.setFromEuler(angles.set(v.pitch,-v.yaw,-v.roll,'YXZ'))
    function locate(out,x,h,d){
      out.set(x,h,d).applyQuaternion(q)
      out.x+=v.x;out.y+=z;out.z-=v.y
    }
    locate(point.left,-5.79,.09,3.84)
    locate(point.right,5.79,.09,3.84)
    locate(point.engine,0,-.09,8.78)
    point.t=t
    point.lift=sat((v.speed-43)/38)*(.31+.69*sat(1.43*Math.abs(v.roll)+Math.abs(v.pitch)))
    point.vapor=jetPower(v)*sat((v.z-56)/132)
    return point
  }
  let count=0,used=0
  function strip(list,key,eye,t,n=list.length){
    const hot=key==='engine',smoke=key==='smoke',life=hot?2.02:smoke?1.24:1.04
    const start=count
    for(let i=0;i<n;i++){
      const sample=list[i],a=sample[key],age=(t-sample.t)/life
      if(age>1||count>capacity-2)break
      const b=list[Math.min(i+1,n-1)][key]
      dir.subVectors(b,list[Math.max(0,i-1)][key])
      towards.subVectors(eye,a)
      const width=smoke?.16+age*1.56:(hot?.408:.076)+age*(hot?2.48:.881)
      edge.crossVectors(dir,towards).normalize().multiplyScalar(width)
      const alpha=smoke?.91*(1-age)**.85*sat((n-1-i)*.34)*sat((towards.length()-1.5)/8):
        (hot?sample.vapor*.457:sample.lift*.641)*(1-age)**1.58
      if(count>start){
        for(const d of [-2,-1,0,0,-1,1])indices.setX(used++,count+d)
      }
      for(const s of [-1,1]){
        pos.setXYZ(count,a.x+age*age*2.1+s*edge.x,a.y+age*.54+s*edge.y,a.z+s*edge.z)
        uv.setXYZ(count++,s,sample.t*.136,alpha)
      }
    }
  }
  // Reuse the contrail batch and a fixed scratch strip for every dispenser.
  const plume=Array.from({length:24},()=>({smoke:new T.Vector3(),t:0})),at={}
  function smokeTrails(e,t,eye){
    const age=t-e.t
    if(age<0||age>3.32||Math.hypot(e.x-eye.x,e.y+eye.z,e.z-eye.y)>660)return
    for(const side of [-1,1])for(let k=0;k<4;k++){
      const u=age-.115*k
      if(u<=0)continue
      const first=Math.max(0,u-1.96),span=Math.min(1.24,u)-first
      if(span<=0)continue
      const n=Math.min(24,Math.ceil(span*22)+1)
      for(let j=0;j<n;j++){
        const life=first+span*j/(n-1)
        flarePoint(e,side,k,age-life,at)
        const h=ground(at.x,at.y)
        plume[j].smoke.set(at.x,Math.max(h,at.z)+life*life*.57,-at.y)
        plume[j].t=t-life
      }
      strip(plume,'smoke',eye,t,n)
    }
  }
  function update(m,camera,reduced,preflight=false){
    count=used=0
    const t=m.t
    for(const v of m.vehicles){
      if(v.decoy&&!reduced)smokeTrails(v.decoy,t,camera.position)
      if(v.type!=='jet')continue
      if(reduced||!v.hp||v.z<3||v.speed<43){history.delete(v);continue}
      let list=history.get(v)
      if(!list||t<list[0].t||t-list[0].t>.32||Math.hypot(v.x-list[0].engine.x,v.y+list[0].engine.z)>49){
        list=[sample(v,t)]
        history.set(v,list)
      }else if(list.length===1||t-list[1].t>=step){
        list.unshift(sample(v,t,list.length>=limit?list.pop():null))
      }else sample(v,t,list[0])
      if(list.length<3||Math.hypot(camera.position.x-v.x,camera.position.z+v.y)>1240)continue
      strip(list,'left',camera.position,t);strip(list,'right',camera.position,t)
      if(v.z>52)strip(list,'engine',camera.position,t)
    }
    if(preflight&&!used&&!reduced){
      // Compile the smoke ribbon in the discarded opening pass.
      for(let i=0;i<2;i++){
        plume[i].smoke.copy(camera.position)
        plume[i].smoke.x+=i
        plume[i].smoke.z-=5
        plume[i].t=t-i*.1
      }
      strip(plume,'smoke',camera.position,t,2)
    }
    mesh.visible=used>0
    g.setDrawRange(0,used)
    if(!count)return
    for(const attr of [pos,uv]){
      attr.clearUpdateRanges();attr.addUpdateRange(0,count*3);attr.needsUpdate=true
    }
    indices.clearUpdateRanges();indices.addUpdateRange(0,used);indices.needsUpdate=true
  }
  return {update,dispose(){g.dispose();mat.dispose()}}
}
