import {woods} from './regions.js';

// Adapted from the standard scene's five-piece puppy.
export function puppyModel(THREE,pup,{cat=false,fur=0xd9a15a}={}){
  function put(mesh,x,y,z,parent){
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  const C = { fur, cream: 0xf3e3c6, ear: 0x8a5a30, black: 0x1b1b1e, tongue: 0xe8707a };
  const part = (geo, c, mx) => { const g = geo.index ? geo.toNonIndexed() : geo; if (mx) g.applyMatrix4(mx); const n = g.attributes.position.count, col = new Float32Array(n * 3), cc = new THREE.Color(c);
    for (let i = 0; i < n; i++) col.set([cc.r, cc.g, cc.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'color') g.deleteAttribute(k); return g; };
  const join = parts => { let n = 0; for (const g of parts) n += g.attributes.position.count; const P = new Float32Array(n * 3), Cc = new Float32Array(n * 3); let o = 0;
    for (const g of parts) { P.set(g.attributes.position.array, o * 3); Cc.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(Cc, 3)); g.computeVertexNormals(); return g; };
  const T = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9, emissive: 0x2a1e12, emissiveIntensity: 1 });
  const mk = (parts, parent, x, y, z) => { const o = put(new THREE.Mesh(join(parts), m), x, y, z, parent); o.userData.noCast = true; return o; };
  // body: a chunky gem of a torso with a cream chest, pivoting about its middle; nose toward +z
  const body = put(new THREE.Group(), 0, 0.25, 0, pup);
  mk([part(new THREE.DodecahedronGeometry(0.15, 0), C.fur, T(0, 0, -0.01, 0, 0, 0, 0.85, 0.8, 1.3)),
      part(new THREE.IcosahedronGeometry(0.085, 0), C.cream, T(0, -0.035, 0.1, 0, 0, 0, 0.9, 0.9, 0.9))], body, 0, 0, 0);
  const head = put(new THREE.Group(), 0, 0.08, 0.15, body);   // the neck: the head turns, tilts and dips about here
  const features=cat?[
    ...[-1,1].flatMap(s=>[
      part(new THREE.ConeGeometry(.058,.117,4),fur,T(s*.067,.167,.049,0,0,-s*.19,1,1,.67)),
      part(new THREE.ConeGeometry(.034,.073,4),0xe59491,T(s*.067,.165,.064,0,0,-s*.19,1,1,.67)),
      part(new THREE.BoxGeometry(.025,.034,.019),C.black,T(s*.045,.093,.139)),
      part(new THREE.IcosahedronGeometry(.036),C.cream,T(s*.023,.05,.146)),
      part(new THREE.BoxGeometry(.102,.006,.006),C.cream,T(s*.076,.047,.161,0,0,s*.12))
    ]),
    part(new THREE.BoxGeometry(.023,.016,.015),C.tongue,T(0,.063,.181))
  ]:[
    part(new THREE.BoxGeometry(0.1, 0.075, 0.1), C.cream, T(0, 0.035, 0.155)),
    part(new THREE.BoxGeometry(0.045, 0.035, 0.03), C.black, T(0, 0.06, 0.205)),
    part(new THREE.BoxGeometry(0.04, 0.012, 0.05), C.tongue, T(0, 0.0, 0.17, 0.3)),
    ...[-1,1].map(s=>part(new THREE.BoxGeometry(.025,.035,.015),C.black,T(s*.048,.1,.135))),
    ...[-1,1].map(s=>part(new THREE.TetrahedronGeometry(.06),C.ear,T(s*.085,.12,.01,.3,0,s*.9,.7,1.4,.6)))
  ];
  mk([part(new THREE.DodecahedronGeometry(0.115, 0), C.fur, T(0, 0.07, 0.05, 0, 0, 0, 1, 0.92, 0.95)),
      ...features], head, 0, 0, 0);
  const legs = (z) => { const g = put(new THREE.Group(), 0, -0.07, z, body);   // a pair of legs, hinged at the shoulder or hip
    mk([-1, 1].flatMap(sd => [part(new THREE.BoxGeometry(0.05, 0.15, 0.055), C.fur, T(sd * 0.065, -0.075, 0)), part(new THREE.BoxGeometry(0.058, 0.035, 0.07), C.cream, T(sd * 0.065, -0.16, 0.01))]), g, 0, 0, 0); return g; };
  const front = legs(0.11), back = legs(-0.12);
  const tail = put(new THREE.Group(), 0, 0.06, -0.18, body);
  if(cat)mk([
    part(new THREE.CylinderGeometry(.025,.031,.145,6),fur,T(0,.046,-.05,-.82)),
    part(new THREE.CylinderGeometry(.022,.026,.163,6),fur,T(0,.17,-.108,-.07)),
    part(new THREE.CylinderGeometry(.021,.023,.076,6),C.cream,T(0,.276,-.095,.49))
  ],tail,0,0,0);
  else mk([part(new THREE.ConeGeometry(0.03, 0.14, 4), C.fur, T(0, 0.06, -0.02, -0.5)), part(new THREE.ConeGeometry(0.026, 0.05, 4), C.cream, T(0, 0.14, -0.065, -0.5))], tail, 0, 0, 0);
  // Fold the two black eye boxes into closed lids without another draw.
  const face=head.children[0],{position,color}=face.geometry.attributes;
  const lids=position.clone();
  for(let i=0;i<position.count;i++){
    if(color.getX(i)<.03&&position.getY(i)>.08)
      lids.setY(i,.092+(position.getY(i)-.1)*.14);
  }
  face.geometry.morphAttributes.position=[lids];
  face.updateMorphTargets();
  return {body,head,front,back,tail};
}

// Yard, porch, doorway and rug in island coordinates. Repeated stops
// leave time to turn and settle before setting off again.
const route=[
  [0,11.65,-65.38,'sit'],[2,11.65,-65.38],
  [4,12.04,-68.39,'eat'],[7,12.04,-68.39],
  [10,11.62,-64.73,'bow'],[12,11.62,-64.73],
  [13.6,11.48,-63,'greet'],[15,11.48,-63],
  [17,8.28,-63],[18.6,6.84,-63.36,'sit'],[21,6.84,-63.36],
  [22,7.19,-62.91,'nap'],[35,7.19,-62.91],
  [37,9.05,-63],[38.8,11.58,-63,'greet'],[42,11.58,-63],
  [44,11.62,-61.2,'sit'],[48,11.62,-61.2],
  [51,11.65,-65.38,'sit']
];

export function cabinPuppy({T,group,animate}){
  const dog=group(0,0,0);
  dog.name='Cabin puppy';
  const {body,head,front,back,tail}=puppyModel(T,dog);
  const smooth=T.MathUtils.smoothstep;
  const pose={pitch:0,lift:0,fl:0,bl:0,hp:0,ht:0,hy:0,sleep:0};
  let last=0,phase=0;
  function step(t,p){
    const dt=Math.min(.1,Math.max(0,t-last));
    last=t;
    // Alternate a longer nap with a short visit to the rug.
    const clock=t%92,visit=clock>=51,local=visit?clock-51:clock;
    const time=visit&&local>=24?local+10:local;
    const i=route.findIndex(([at])=>at>time);
    const [start,x,z,action]=route[i-1],[end,u,v]=route[i];
    const f=(time-start)/(end-start),blend=f*f*(3-2*f);
    const speed=6*f*(1-f)*Math.hypot(u-x,v-z)/(end-start);
    const hereX=x+(u-x)*blend,hereZ=z+(v-z)*blend;
    const dx=p?.x-woods.dx-hereX,dz=p?.z-woods.dz-hereZ;
    const greet=x>11&&action&&action!=='eat'&&Math.hypot(dx,dz)<3&&Math.abs(p.y)<1;
    const mode=greet?'greet':action;
    const yaw=greet?Math.atan2(dx,dz):action==='eat'?Math.PI:action==='nap'?-.38:
      action?Math.PI/2:Math.atan2(u-x,v-z);
    const delta=yaw-dog.rotation.y;
    dog.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*10));

    // Standard bounding gait and resting poses, plus a tucked sleeping pose.
    const run=speed>.15,sit=mode==='sit',nap=mode==='nap';
    const bow=mode==='bow'||mode==='greet'&&t%4<1.6;
    if(run)phase+=dt*(6+speed*3.2);
    const g=Math.sin(phase),hop=run?Math.abs(g)*.05*Math.min(1,speed/1.5):0;
    const goal={
      pitch:run?g*.12:sit?-.5:bow?.42:0,
      lift:nap?-.13+.006*Math.sin(t*2.3):sit?-.05:bow?-.06:0,
      fl:run?g*.9:nap?-1.42:bow?-1.1:sit?.45:0,
      bl:run?-g*.9:nap?-.94:sit?-1.3:0,
      hp:nap?.88:mode==='eat'?.9:sit?.35:mode==='greet'?.25:run?-.1:0,
      ht:nap?-.23:sit||mode==='greet'?.3*Math.sin(t*1.3):0,
      hy:nap?-.48:sit?.5*Math.sin(t*.7):0,sleep:Number(nap)
    };
    const k=1-Math.exp(-dt*(nap?3:run?18:8));
    for(const key in goal)pose[key]+=(goal[key]-pose[key])*k;
    const deck=.025+.165*smooth(hereZ,-66.54,-66.29);
    const rug=.044*(1-smooth(Math.hypot(hereX-7,hereZ+63),.18,.95));
    dog.position.set(hereX,deck+rug+hop,hereZ);
    body.rotation.x=pose.pitch;
    body.position.y=.25+pose.lift;
    front.rotation.x=pose.fl-pose.pitch;
    back.rotation.x=pose.bl-pose.pitch;
    head.rotation.set(pose.hp-pose.pitch*.6,pose.hy,pose.ht);
    head.children[0].morphTargetInfluences[0]=pose.sleep;
    const wag=run?10:mode==='eat'?5:16;
    tail.rotation.set(run?-.4:-pose.sleep,0,Math.sin(t*wag)*(run?.35:.7)*(1-pose.sleep));
  }
  step(0);
  animate.push(step);
}
