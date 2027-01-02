import {landscapeAt} from './landscapes.js'
import {dist,deck,launcherPhase} from './config.js'
import {eye,act} from './combat.js'
import {feedback} from './feedback.js'
import {geometry} from './geometry.js'
import {pacific} from './pacific.js'
import {floorBelow,walk} from './terrain.js'
import {teamStyle} from './factions.js'
import {infantry,fallen,ragdoll} from './troops.js'
import {renderDetail} from './render-quality.js'
import {vehicle,distantVehicle} from './fleet-models.js'
import {weaponModel} from './weapon-model.js'
import {muzzleLight} from './muzzle-light.js'
import {airborne,cockpit} from './air-art.js'
import {terrainHeight,ground,groundPitch,surface,altitude} from './elevation.js'
import {seatPosition,trails} from './ballistics.js'
import {mountCooling} from './vehicles.js'
import {stationModel} from './stations.js'
import {zoomLens,handheld} from './optics.js'
import {battlefield,wash} from './battle-art.js'
import {daylight} from './shadows.js'
import {presentation} from './presentation.js'
import {placed,prop} from './equipment.js'
import {rearView} from './jeep.js'
import {airstream} from './airstream.js'
import {drawFlares} from './flares.js'
import {flotation} from './flotation.js'
import {casualtyPose,rescueHand} from './casualty.js'

const steel=0x667e84,gold=0xffbd41
function groundAt(o){
  if(deck(o))return surface(o)+.191
  if(landscapeAt(o.x)?.runway?.(o.x,o.y,3))return surface(o)+.239
  return surface(o)+.058
}
// Prime the first local shot in the discarded insertion pass. Only read
// the map's static geometry. Never call live damage, audio or scoring hooks.
function readyWeapon(m){
  const {clip,slide,support,headroom}=m.field
  const input={f:1,fire:true}
  const a={...m.me,input,z:0,vz:0,ammo:m.me.ammo.map(w=>({...w}))}
  const sandbox={me:a,units:[a],vehicles:[],shots:[],items:[],traces:[],t:m.t,
    field:{clip,slide,support,headroom},fx:feedback(),random:()=>.5}
  if(slide)walk(a,input,1/60,sandbox.field)
  act(sandbox,a,input,1/60)
  return {...a,fired:m.t-.04}
}
export function world({T,renderer,reduced,antialias,touch,settings},terrain){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(72,1,.055,3900)
  scene.add(camera)
  scene.fog=new T.FogExp2(0xccebf4,.00105)
  const sun=new T.DirectionalLight(0xffebc5,2.36)
  sun.position.set(...(terrain.sun??[-620,690,370]))
  const ambient=new T.HemisphereLight(0xfff9f1,0x96b5c9,1.76)
  scene.add(sun,ambient)
  const day=daylight(T,renderer,scene,sun,terrain.finish)
  const sea=pacific(T,scene,day,terrain),geo=geometry(T,scene,sea,day)
  let output,profile
  function setAntialias(value){
    const current=[value,settings?.quality,settings?.dynamic].join('/')
    if(profile===current)return
    profile=current
    output?.dispose()
    antialias=value
    output=presentation(T,renderer,antialias,touch,{sea,day,settings})
    sea.volumeSky.value=!!output?.high
  }
  setAntialias(antialias)
  geo.fixed(terrain.build)
  const environment=terrain.setup?.(T,scene,ambient,sun,reduced,{day,sea,fixed:geo.fixed})
  const flashLight=environment?.flash??muzzleLight(T,scene,null,reduced)
  const culling=terrain.visibility?.(T,scene)
  const detailView=renderDetail()
  const marks=terrain.residue?.(T,scene,sea.tile)
  const vapor=airstream(T,scene,sea.tile)
  const sky=terrain.weather?.(T,scene,sun,ambient,sea.climate)
  const parts=geo.batch(scene,{box:9344,tube:2048,oval:1500,hull:640,fabric:768,armour:66,cabin:18,glazing:16,cone:110,wing:6,glow:600,streak:760,flame:72,shade:256,puff:580,plume:100,sparks:100,ripple:64,sweep:16,...terrain.batches},true)
  // Keep the same skeleton, sockets and pose for sub-pixel garment detail.
  // Reuse the box and hull batches without creating extra draw calls.
  const coarse={...parts,fabric:parts.box,oval:parts.hull}
  const drawInfantry=infantry(parts)
  const {box,tube,oval}=parts
  const weapon=weaponModel(T,camera,geo,reduced?.matches,sea.tile)
  const instruments=cockpit(T,camera,geo)
  const station=stationModel(T,camera,geo,reduced?.matches)
  const hand=rescueHand(T,camera,geo)
  const mirrors=rearView(T,renderer,scene,camera,station.root)
  const boatArm=terrain.boatArm??(()=>13)
  const lens=zoomLens(reduced?.matches)
  let zoom=0,sprint=0,vehiclesReady=false
  const frustum=new T.Frustum(),projection=new T.Matrix4(),sphere=new T.Sphere()
  function visible(o,r){
    sphere.center.set(o.x,altitude(o)+1,-o.y);sphere.radius=r
    return frustum.intersectsSphere(sphere)||mirrors.includes(sphere)
  }
  let warmed=false
  function draw(m,chase,held,dt=1,observer,preflight=false){
    // Compile the player's first-person materials before a cinematic opening.
    // The overview overwrites this pass in the same frame, without a simulation tick.
    if(!warmed&&(observer?.intro||terrain.preflight)){
      warmed=true
      draw(m,false,false,dt,null,terrain.preflight||m.vehicles.some(v=>v.air))
    }
    const me=observer?{...observer,down:1,ammo:[],slot:0}:m.me,v=me.v,t=m.t
    const cycling=handheld(me)&&(me.reload>t||launcherPhase(me,t)!==null)
    const view=observer?{third:true,zoom:0,fov:observer.fov}:lens.update(me,chase,held,dt,cycling,settings?.fov)
    const {third}=view
    zoom=view.zoom
    camera.aspect=renderer.domElement.width/renderer.domElement.height
    sprint=observer||reduced?.matches||v?0:sprint+(Number(!!me.burst)-sprint)*(1-Math.exp(-12*dt))
    camera.fov=view.fov+4*sprint*(1-zoom)
    if(observer?.minHorizontalFov){
      const width=Math.tan(observer.minHorizontalFov*Math.PI/360)
      camera.fov=Math.max(camera.fov,Math.min(105,Math.atan(width/camera.aspect)*360/Math.PI))
    }
    // A chase camera at altitude can reserve far more precision for terrain.
    camera.near=third&&v?.air?Math.min(1,.055+v.z*.006):third&&(observer||v?.type==='tank')?(terrain.chaseNear??.055):.055
    camera.updateProjectionMatrix()
    const bank=v?.air&&!me.seat?(third?v.chaseRoll:v.roll):0
    camera.rotation.set(me.pitch,-me.yaw,-bank,'YXZ')
    const origin=seatPosition(me)
    const pose=!observer&&casualtyPose(me,t,reduced?.matches)
    camera.position.set(origin.x,eye(me),-origin.y)
    if(observer){
      camera.position.set(observer.x,observer.z,-observer.y)
      camera.rotation.z=observer.roll
    }else if(pose){
      const base=m.field?.support?.(me.x,me.y,altitude(me))??floorBelow(me)
      camera.position.y+=(base+.405-camera.position.y)*pose.weight
      camera.rotation.x+=pose.pitch
      camera.rotation.z+=pose.roll
    }else if(me.drop&&third){
      camera.rotation.x=Math.max(-1.21,Math.min(.15,me.pitch))
      camera.translateZ(11+3*me.drop.inflation)
      camera.position.y+=1.29+me.drop.inflation*1.6
      camera.rotation.x-=.037
    }else if(v?.air&&!me.seat&&third){
      camera.translateZ(21)
      camera.translateY(5.2)
      camera.rotateX(-.15+.095*zoom)
      camera.position.y=Math.max(.85,camera.position.y)
    }else if(v&&chase&&handheld(me)){
      // Move a passenger above the crew, then lower to the seat as the
      // weapon comes up. The saved camera choice survives aiming.
      const length=v.type==='boat'?boatArm(origin):13
      const pull=Math.max(0,1-view.seatZoom/.78)
      camera.translateZ(length*pull*pull)
      camera.position.y+=(2.7+length*.085)*pull
      camera.rotation.x-=Math.atan2(2.24,length)*pull
    }else if(v?.type==='boat'&&third){
      // Maps may limit the chase arm near obstacles.
      const back=boatArm(origin)
      camera.translateZ(back)
      camera.position.y+=2.7+back*.085
      camera.rotation.x-=Math.atan2(2.24,back)*(1-zoom)+.035*zoom
    }else if(v&&third){
      camera.translateZ(v.air?20:13)
      camera.position.y=Math.max(1,camera.position.y+(v.air?5:3.8))
      camera.rotation.x-=.15-.116*zoom
    }else if(v?.type==='boat'&&!me.seat){
      // Look over a full crew from the raised helm. Keep all firing seats
      // on their original optical axes, including during zoom transitions.
      const motion=flotation(v,t,reduced?.matches)
      camera.position.x-=.282*Math.sin(v.yaw)
      camera.position.z+=.282*Math.cos(v.yaw)
      camera.position.y+=.364+motion.heave-2.29*motion.pitch
      camera.rotation.x+=motion.pitch-.264*(1-zoom)
      camera.rotation.z-=motion.bank*.61
    }
    if(me.lean&&!reduced?.matches)camera.rotateZ(-.135*me.lean)
    if(!observer&&!reduced?.matches&&m.fx){
      const force=m.fx.shake({x:me.x,y:me.y,z:eye(me)},t)*(1-.8*zoom)
      camera.translateX(Math.sin(t*79)*force*.108)
      camera.position.y+=Math.cos(t*64)*force*.125+(v?.ride?.heave||0)*(third?.78:.54)
      camera.rotateZ(Math.sin(t*53)*force*.019+(v?.ride?.bank||0)*(third?.3:.17))
    }
    camera.position.y=Math.max(camera.position.y,(v?.type==='boat'||me.swim?terrainHeight:ground)(camera.position.x,-camera.position.z)+.36)
    camera.updateMatrixWorld()
    mirrors.prepare(me,third,t)
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    sky?.update(camera,t,reduced?.matches)
    sea.update(camera,reduced?.matches?0:t,m.vehicles)
    detailView.update(camera,renderer.domElement.height,settings?.quality,zoom)
    culling?.update(camera,frustum,detailView)
    environment?.update?.(camera,frustum,m)
    geo.cull(camera,settings?.quality)
    parts.tankSurface=environment?.tankSurface
    parts.viewerTeam=m.team
    coarse.viewerTeam=m.team
    const pixels=terrain.infantryPixels?.[settings?.quality]??0
    const distantRange=pixels?1.8*detailView.focal/pixels:Infinity
    geo.begin()
    if(preflight){
      // A map can reserve one tuft to warm the wind shader even if its
      // opening view cannot see the grass. The near plane clips the sample.
      parts.tuft?.(camera.position.x,-camera.position.z,camera.position.y,.001,.001,.001,0xffffff)
      // Underground starts can see only distant silhouettes. Warm the
      // near uniform too, before the first soldier enters the passage.
      if(pixels)parts.fabric(camera.position.x,-camera.position.z,camera.position.y,.001,.001,.001,0xffffff)
      // Exercise the missile and flare batches in the discarded pass only.
      parts.flame(me.x,me.y+5,me.z-1,.2,.2,.2,{t,phase:0})
      for(const key of ['glow','streak','puff','ripple','shade'])parts[key](me.x,me.y+5,me.z-1,.2,.2,.2,0xffffff)
    }
    geo.structures(parts,m,reduced?.matches,camera)
    if(terrain.breakables&&!observer?.replay)geo.breakables(parts,m,reduced?.matches)
    if(!observer?.replay)marks?.update(m)
    vapor.update(m,camera,reduced?.matches,preflight)
    terrain.draw?.(parts,m,camera,culling,visible,reduced?.matches?0:t)
    if(!terrain.customFlags)for(const p of m.flags){
      const color=teamStyle(p.owner,m.team).paint
      const z=surface(p),size=terrain.flagScale??1
      tube(p.x,p.y,z+6*size,.17,.17,12*size,steel)
      oval(p.x,p.y,z+12*size,.29,.29,.29,gold)
      for(let j=0;j<10;j++){
        const phase=j*.73-(reduced?.matches?0:t*3)
        box(p.x+(.25+j*.494)*size,p.y+.34*size*Math.sin(phase),z+(10.52+.071*Math.cos(phase))*size,.63*size,.09,2.66*size,color,-.45*Math.cos(phase))
      }
      if(dist(me,p)>480)continue
      if(p.width&&p.length){
        for(const a of [0,Math.PI/2])for(const s of [-1,1]){
          const length=a?p.length:p.width,n=Math.ceil(length/2),d=length/n
          for(let j=0;j<n;j++){
            const offset=(j+.5)*d-length/2
            const x=p.x+(a?s*p.width/2:offset),y=p.y+(a?offset:s*p.length/2)
            box(x,y,ground(x,y)+.034,d+.02,.14,.024,color,a,groundPitch(x,y,a,.14),groundPitch(x,y,a+Math.PI/2,d))
          }
        }
        continue
      }
      for(let i=0;i<48;i++){
        const angle=i*Math.PI/24
        const x=p.x+p.r*Math.sin(angle),y=p.y+p.r*Math.cos(angle)
        const runway=landscapeAt(x)?.runway?.(x,y)
        box(x,y,ground(x,y)+(runway?.137:.027),1.81,.214,.029,color,angle,
          groundPitch(x,y,angle,.214),groundPitch(x,y,angle+Math.PI/2,1.81))
      }
    }
    const cooling=v&&!reduced?.matches&&mountCooling(me,t)
    if(cooling)cooling.amount=Math.min(1,cooling.remaining*1.6)*(1-.93*zoom)
    parts.cooling=cooling
    const detail=detailView.range
    const beyond=Math.max(890,2.1/scene.fog.density)
    for(const b of m.vehicles){
      if(b.decoy)drawFlares(parts,b,t,camera.position,reduced?.matches,settings?.quality==='Performance')
      if(!b.hp||b===v&&!third&&b.type!=='boat')continue
      const d=dist(b,me)
      const onScreen=visible(b,b.type==='boat'?24:12)
      if(!onScreen&&(!day||d>(b.air?115+b.z*1.1:70)))continue
      const range3D=Math.hypot(d,camera.position.y-altitude(b))
      if(range3D>beyond&&b!==v)continue
      if(detailView.farVehicle(b,range3D,onScreen&&b!==v)){
        distantVehicle(parts,b,t,reduced?.matches)
        continue
      }
      const fine=b.type==='tank'||b.type==='ifv'||b.type==='gunship'||b.type==='lift'
      vehicle(parts,b,t,onScreen&&d<detail*(fine?1:1.7),groundAt(b),third?null:me,reduced?.matches)
      if(onScreen&&d<166)wash(parts,b,t,reduced?.matches,terrain.rotorDeck)
    }
    for(const a of m.units){
      if(a.drop){
        if(a!==me||third)airborne(parts,a,t)
        continue
      }
      if(a===me||a===observer?.subject||a.v)continue
      if(culling&&(!visible(a,2.5)||culling.hidden(a,altitude(a))))continue
      const body=!reduced?.matches&&m.fx?.bodies?.get(a)
      const d=dist(a,me)
      const far=d>distantRange
      if(body&&d<185){
        ragdoll(far?coarse:parts,a,body,t,!far&&d<54,detailView.weaponLevel(body.nodes[15]))
        continue
      }
      if(a.dead&&!fallen(a,t))continue
      if(d>(terrain.actorRange??600)||!culling&&(!day||d>53)&&!visible(a,2.5))continue
      const foot=a.z?(m.field?.support?.(a.x,a.y,altitude(a))??floorBelow(a))+.04:groundAt(a)
      if(d<detail*1.6&&!a.swim){
        const flat=a.down||a.dead||a.prone,yaw=flat?a.yaw:1.075
        parts.shade(a.x+(flat?0:.24),a.y+(flat?0:.13),foot,flat?1.31:.92,flat?2.66:1.65,1,0,yaw,
          groundPitch(a.x,a.y,yaw,2),groundPitch(a.x,a.y,yaw+Math.PI/2,1))
      }
      const level=detailView.weaponLevel(a,foot+1)
      drawInfantry(a,t,!far&&(culling?detailView.detailed(a,foot):d<detail*.63),reduced?.matches,foot,level,far?coarse:parts)
    }
    for(const p of m.shots){
      const yaw=Math.atan2(p.vx,p.vy)
      const pitch=Math.atan2(p.vz,Math.hypot(p.vx,p.vy))
      const age=t-p.start
      if(p.thrown){
        if(dist(me,p)<55){
          parts.pose({x:p.x,y:p.y,z:p.z+.075,yaw},p.vz?age*13:0,age*4)
          prop(parts,p.kind,false);parts.pose(null)
        }else oval(p.x,p.y,p.z,.152,.152,.207,0x566242)
        continue
      }
      const bomb=p.kind==='Bomb',shell=p.kind==='Cannon'||p.kind==='gl'
      const size=bomb?2.13:shell?p.kind==='gl'?.15:.51:1.22
      parts.pose({x:p.x,y:p.y,z:p.z,yaw},pitch)
      const r=size*(shell?.33:.172)
      tube(0,0,0,r,r,size*.75,bomb?0x536142:shell?gold:0xd4d6cc,0,Math.PI/2)
      parts.cone(0,size*.47,0,r,r,size*.24,shell?0xd79e39:0x444e52,0,-Math.PI/2)
      if(!shell){
        for(const a of [0,Math.PI/2])box(0,-size*.34,0,r*2.33,size*.237,r*.142,steel,0,0,a)
        tube(0,size*.28,0,r*1.031,r*1.031,size*.046,gold,0,Math.PI/2)
        if(!bomb){
          parts.glow(0,-.81,0,.48,1.72,.48,0xff8b32)
          parts.streak(0,-.65,0,.117,.48,.117,0xfff1a2)
          for(let j=1;j<=6;j++)parts.puff(0,-.7-j*.6,0,.24+j*.081,.51-j*.067,.28+j*.08,0xc3c3b9)
        }
      }
      parts.pose(null)
    }
    for(const p of m.items){
      if(m.fx&&p.kind==='flash')continue
      if(culling&&!culling.visible(p.x,p.y,p.z,p.kind==='smoke'?p.r*2:1.5))continue
      if(p.kind==='smoke'&&terrain.smokeScreen){
        terrain.smokeScreen(parts,p,t,reduced?.matches,detailView)
        continue
      }
      if(m.fx&&p.kind==='smoke'){
        const fade=Math.min(1,(p.end-t)*1.9)
        for(let i=0;i<16;i++){
          const a=i*2.4+t*.079,r=p.r*(i%4)*.174
          parts.puff(p.x+Math.sin(a)*r,p.y+Math.cos(a)*r,p.z+p.r*(.25+.063*(i%8)),
            p.r*1.59,.91*fade,p.r*1.5,i%2?0x9eadae:0xc3cccc)
        }
        continue
      }
      if(p.kind==='flash'||p.kind==='smoke'){
        const flash=p.kind==='flash'
        const r=flash?p.r*(1-(p.end-t)*2.3):p.r
        if(flash)parts.glow(p.x,p.y,p.z+r*.33,r*3.3,r*3.3,r*3,0xff8132)
        for(let i=0;i<7;i++){
          const angle=i*2.4
          oval(p.x+Math.sin(angle)*r*.35,p.y+Math.cos(angle)*r*.35,p.z+r*(.16+i*.072),
            r*1.11,r*1.13,r*(.79+i*.072),flash?i%2?gold:0xed7139:i%2?0xa3b4b7:0xc4cdcc)
        }
      }else placed(parts,p,dist(me,p)<56)
    }
    if(m.fx||m.lossFx)battlefield(parts,m,culling,reduced?.matches)
    // Compile the local firing pose, including casing and smoke, only on the
    // discarded preflight pass. No change to the player's real shot state.
    const weaponActor=preflight&&!me.v&&me.slot===0&&me.ammo[0]?.gun?readyWeapon(m):me
    weapon.draw(weaponActor,t,zoom,third,dt,pose,m.field,m.fx?.heat?.(me.ammo?.[me.slot],t)??0,m.items)
    hand(pose,me,t)
    instruments(v,third,me.seat,renderer.domElement)
    station(me,t,third,cooling,weapon.shimmer)
    trails(parts,m,geo.muzzles,camera.position)
    flashLight(geo.muzzles,t,detailView.viewer,m.field)
    // Only use spare slots after the real instances. The near plane clips
    // the tiny solid meshes, but Three still links their instanced programs.
    // A crew camera can expose distant aircraft on its first frame.
    if(!vehiclesReady&&m.vehicles.length){
      const {x,y,z}=camera.position
      const cold={time:0,seed:0,kind:0}
      parts.puff(x,-z,y,.01,0,.01,0xc2ccc7)
      parts.plume(x,-z,y,.01,.01,0,cold)
      parts.sparks(x,-z,y,1,1,0,cold)
      parts.ripple(x,-z,y,.01,.01,0,0xffffff)
      parts.streak(x,-z,y,.001,.001,.001,0xffffff)
      // A skipped insertion or an indoor camera can hide the entire
      // flight. Link the reflective glass on the first render anyway.
      if(m.vehicles.some(b=>b.air))parts.glazing(x,-z,y,.001,.001,.001,0xffffff)
      if(m.vehicles.some(b=>b.type==='jet'))parts.wing(x,-z,y,.0001,.0001,.0001,0xffffff)
      vehiclesReady=true
    }
    geo.end()
    day?.render(camera,m,settings?.quality)
    mirrors.render()
    if(output)output.draw(scene,camera,dt,{time:t,shimmer:weapon.shimmer,cut:observer?.replay?'replay':observer?'photo':third?'chase':v||me,freeze:!!observer&&!observer.replay&&!observer.loss})
    else renderer.render(scene,camera)
    return view
  }
  return {draw,camera,setAntialias,shadowStats:day?.stats,get samples(){return output?.samples||0},
    get graphics(){return {scale:output?.scale??1,temporal:!!output?.temporal,high:!!output?.high}},
    get zoom(){return zoom},resetZoom(){lens.reset();zoom=0;output?.invalidate?.()},dispose(){
    weapon.dispose()
    environment?.dispose?.()
    mirrors.dispose();vapor.dispose();sky?.dispose();marks?.dispose()
    output?.dispose();day?.dispose();geo.dispose();sea.dispose();renderer.renderLists.dispose()
  }}
}
