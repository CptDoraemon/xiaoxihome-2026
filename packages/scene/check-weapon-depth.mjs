import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {start} from './src/global/training.js'
import {geometry} from './src/global/geometry.js'
import {weaponModel} from './src/global/weapon-model.js'
import {fieldProfile,fieldWeapon} from './src/global/field-weapons.js'

const T=await import(pathToFileURL(process.argv[2]).href)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(72,16/9,.055,100)
const tile=new T.DataTexture(),geo=geometry(T,scene,{tile,time:{value:0}})
const model=weaponModel(T,camera,geo,false,tile),mount=camera.children[0]
const W=960,H=540,count=W*H
const depth=new Float64Array(count),front=new Int32Array(count),ties=new Int32Array(count)
const local=new T.Matrix4(),pt=new T.Vector3(),color=new T.Color()
const cases=new Map()
let total=0
// Project opaque, front-facing triangles into a software depth buffer. Only
// count overlaps still visible after drawing the whole assembly. Ignore
// shared edges and steeply intersecting faces, which have no common area.
function scan(group,tag){
  total++
  group.updateMatrixWorld(true)
  depth.fill(0);ties.fill(0)
  const tris=[null]
  const focal=.5*H/Math.tan(camera.fov*Math.PI/360)
  for(const mesh of group.children){
    if(!mesh.visible||mesh.material.transparent)continue
    const g=mesh.geometry,pos=g.attributes.position,idx=g.index
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      // The final normal comparison needs each instance's own vertices.
      const points=Array.from({length:pos.count},()=>({}))
      if(mesh.isInstancedMesh){mesh.getMatrixAt(i,local);mesh.getColorAt(i,color)}
      else local.identity()
      const loc=local.clone()
      local.premultiply(mesh.matrixWorld)
      for(let j=0;j<pos.count;j++){
        pt.fromBufferAttribute(pos,j).applyMatrix4(local)
        const p=points[j]
        p.x=pt.x;p.y=pt.y;p.z=pt.z
        p.d=-1/pt.z
        p.u=W/2+pt.x*focal*p.d;p.v=H/2+pt.y*focal*p.d
      }
      for(let t=0;t<(idx?.count??pos.count);t+=3){
        const k=idx?idx.getX(t):t
        const a=points[k],b=points[idx?idx.getX(t+1):t+1],c=points[idx?idx.getX(t+2):t+2]
        if(Math.max(a.z,b.z,c.z)>=-.02)continue
        const x=b.u-a.u,y=b.v-a.v,s=c.u-a.u,h=c.v-a.v,area=x*h-y*s
        if(area<.25)continue
        const l=Math.max(0,Math.floor(Math.min(a.u,b.u,c.u))),r=Math.min(W-1,Math.ceil(Math.max(a.u,b.u,c.u)))
        const lo=Math.max(0,Math.floor(Math.min(a.v,b.v,c.v))),hi=Math.min(H-1,Math.ceil(Math.max(a.v,b.v,c.v)))
        if(l>r||lo>hi)continue
        const id=tris.length
        tris.push({a,b,c,mesh,loc,k,tint:mesh.isInstancedMesh?color.getHex():color.fromBufferAttribute(g.attributes.color,k).getHex()})
        for(let v=lo;v<=hi;v++)for(let u=l;u<=r;u++){
          const du=u+.5-a.u,dv=v+.5-a.v
          const m=du*h-dv*s,n=x*dv-y*du
          if(m<1e-6||n<1e-6||m+n>area-1e-6)continue
          const d=a.d+((b.d-a.d)*m+(c.d-a.d)*n)/area
          if(d>1/camera.near)continue
          const ix=v*W+u,diff=d-depth[ix]
          if(diff>2e-6){depth[ix]=d;front[ix]=id;ties[ix]=0}
          else if(diff>=-2e-6&&tris[front[ix]]?.tint!==tris[id].tint)ties[ix]=id
        }
      }
    }
  }
  function normal(t){
    if(!t.n)t.n=new T.Vector3().subVectors(t.b,t.a).cross(new T.Vector3().subVectors(t.c,t.a)).normalize()
    return t.n
  }
  const cover=new Map()
  for(let i=0;i<count;i++)if(ties[i]){
    const a=tris[front[i]],b=tris[ties[i]]
    if(normal(a).dot(normal(b))<.9999999)continue
    const key=[a.tint,b.tint].sort().join('/')
    const pair=cover.get(key)
    if(pair)pair.pixels++
    else cover.set(key,{a,b,pixels:1})
  }
  function desc(t){
    const p=pt.fromBufferAttribute(t.mesh.geometry.attributes.position,t.k).applyMatrix4(t.loc)
    return t.mesh.name+' #'+t.tint.toString(16)+' '+[p.x,-p.z,p.y].map(n=>Math.round(n*1000)).join(',')
  }
  for(const [k,{a,b,pixels}] of cover)if(pixels>=2){
    const key=tag.split('/')[0]+'/'+k
    if((cases.get(key)?.pixels??0)<pixels)cases.set(key,{tag,pixels,pair:desc(a)+' vs '+desc(b)})
  }
}
const kits=[[1,2],[1,2,1],[1,2,0,true],[1,2,1,true],[0,2],[0,2,1],[0,3],[3,3],
  [0,4],[2,4],[1,4],[3,4],[0,5],[1,5],[2,5],[3,5],[0,6]]
const guns=Array.from({length:12},(_,i)=>[i>=10?3:i>=8?0:i>>1,Number(i>=8),i%2])
const group=new T.Group(),parts=geo.batch(group,{box:96,tube:60,hull:10,oval:48},true)
for(const [role,slot,team=0,aa=false] of [...guns,...kits]){
  const m=start({station:'foot',role,team,aa}),a=m.me
  a.slot=slot
  const w=a.ammo[slot]
  const poses=w.gun?[0,.11,.33,.59,.77,.925]:[0,.045,.18,.43,.69]
  for(const u of poses){
    m.t=2+u
    a.reload=u&&w.gun?m.t+(1-u)*w.gun[7]:0
    a.gesture=u?{time:2,slot}:null
    a.fired=u?2:-10
    w.ready=u&&slot===2&&role===1?3:0
    for(const zoom of !u&&slot<=2?[0,.41,1]:[0]){
      camera.fov=72-29*zoom;camera.updateProjectionMatrix()
      geo.begin()
      model.draw(a,m.t,zoom,false,1,null,m.field)
      geo.end()
      if(mount.visible)scan(mount,w.name+'/'+u+'/'+zoom)
      if(zoom===0&&(!u||u===.59||u===.43)){
        for(const side of [-1,1]){
          mount.rotation.set(side*.39,side*1.11,-side*.24,'YXZ')
          mount.position.set(0,0,-.46).add(new T.Vector3(0,-.025,.092).applyEuler(mount.rotation))
          scan(mount,w.name+'/angled '+u+' '+side)
        }
      }
    }
  }
  const spec=fieldProfile(w.name)
  if(spec){
    camera.fov=54
    geo.begin();parts.pose({x:0,y:0,z:0,yaw:0})
    fieldWeapon(parts,spec,2);geo.end()
    for(const side of [-1,1]){
      group.rotation.set(.27,side*1.25,0,'YXZ')
      group.position.set(0,0,-1.09).add(new T.Vector3(0,0,spec.center).applyEuler(group.rotation))
      scan(group,w.name+'/side '+side)
    }
  }
}
for(const item of [...cases.values()].sort((a,b)=>b.pixels-a.pixels))console.log(item.tag,item.pixels,item.pair)
console.log(total,'poses,',cases.size,'conflicting surface pairs')
model.dispose();geo.dispose();tile.dispose()
assert.ok(total>=339,'missing weapon views')
assert.equal(cases.size,0,'visible coplanar faces')
