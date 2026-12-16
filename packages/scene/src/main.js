import { circulation } from './circulation.js';
import { landings } from './city-hall.js';
import { lighting } from './lighting.js';
import { world, places } from './world.js';
import { controls } from './ui.js';

let active;
export function init(target,options={}){
  if(active) return active;
  const host=typeof target==='string'?document.getElementById(target):target;
  if(!host) return Promise.reject(new Error('Missing scene container'));
  const root=document.createElement('div');
  root.className='isles';
  root.style.cssText='position:absolute;inset:0;overflow:hidden';
  if(options.font) root.style.fontFamily=options.font;
  host.append(root);
  const loader=document.createElement('div');
  loader.style.cssText='position:absolute;inset:0;z-index:3;display:grid;justify-items:center;align-content:end;gap:9px;padding-bottom:6vh;color:white;font:600 14px "DM Sans",sans-serif;text-shadow:0 1px 5px #142342;pointer-events:none';
  const picture=options.loader?.[host.clientWidth>host.clientHeight?'wide':'tall'];
  if(picture)loader.style.background='linear-gradient(transparent 70%,#10163888),center / cover url('+JSON.stringify(picture)+')';
  const status=document.createElement('span'),bar=document.createElement('progress');
  status.setAttribute('role','status');
  bar.setAttribute('aria-label','Loading Toronto');
  bar.style.cssText='width:min(256px,60%);height:7px;accent-color:#ffd383';
  loader.append(status,bar);
  root.append(loader);
  function stage(label,value){
    status.textContent=label;
    bar.value=value;
  }
  stage('Loading the 3D engine…',.1);
  active=import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js')
    .then(async T=>{
      stage('Building the city…',.35);
      await new Promise(requestAnimationFrame);
      const handle=await start(T,root,options,stage);
      stage('Ready',1);
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)loader.remove();
      else loader.animate([{opacity:1},{opacity:0}],{duration:650,fill:'forwards'}).onfinish=()=>loader.remove();
      return handle;
    }).catch(error=>{
      root.remove();
      active=null;
      throw error;
    });
  return active;
}

async function start(T,root,options,stage){
  const {sin,cos,hypot,PI}=Math;
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const abort=new AbortController();
  const on=(el,type,fn,opts={})=>el.addEventListener(type,fn,{...opts,signal:abort.signal});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(47,1,.055,380);
  const sun=new T.DirectionalLight(0xffd19b,2.2),sky=new T.HemisphereLight(0xfff4f1,0xffcabb,1.5);
  sun.position.set(-42,65,32);
  Object.assign(sun.shadow.camera,{left:-46,right:46,top:46,bottom:-46,far:170});
  sun.shadow.camera.updateProjectionMatrix();
  scene.add(sky,sun);
  scene.background=new T.Color();
  scene.fog=new T.Fog(0xffcba2,120,310);
  const map=world(T,scene),player=map.player.body,p=player.position;
  const city=circulation(map.city,p);
  // Isolate the closed cabin while it passes through the podium floor.
  // The world stays live and the passenger follows its actual elevation.
  map.city.cabin.traverse(o=>o.layers.set(1));
  sky.layers.enable(1);
  sun.layers.enable(1);
  const fill=new T.PointLight(0xffda9c,0,10,1.5);
  fill.layers.enable(1);
  scene.add(fill);
  stage('Preparing textures…',.58);
  await new Promise(requestAnimationFrame);
  const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
  const canvas=renderer.domElement;
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label','Toronto islands. Drag to orbit, G to walk, F to fly.');
  root.append(canvas);
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const target=new T.WebGLRenderTarget(1,1);
  const pass=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,1);
  // Contrast-limited sharpening after the hardware bilinear upscale.
  const resolve=new T.ShaderMaterial({
    uniforms:{source:{value:target.texture},pixel:{value:new T.Vector2()},strength:{value:0}},
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 st;
      uniform sampler2D source;
      uniform vec2 pixel;
      uniform float strength;
      void main(){
        vec3 c=texture2D(source,st).rgb;
        vec3 a=texture2D(source,st+vec2(pixel.x,0.)).rgb;
        vec3 b=texture2D(source,st-vec2(pixel.x,0.)).rgb;
        vec3 d=texture2D(source,st+vec2(0.,pixel.y)).rgb;
        vec3 e=texture2D(source,st-vec2(0.,pixel.y)).rgb;
        vec3 lo=min(c,min(min(a,b),min(d,e))),hi=max(c,max(max(a,b),max(d,e)));
        gl_FragColor=vec4(clamp(c+(4.*c-a-b-d-e)*strength,lo,hi),1.);
        #include <colorspace_fragment>
      }`
  });
  pass.add(new T.Mesh(new T.PlaneGeometry(2,2),resolve));
  const atmosphere=lighting(T,scene,sun,sky,map.water);
  let mode='orbit',yaw=0,pitch=.57,distance=97,spin=false,cockpit=false;
  let clock=0,last=0,frame,paused=false,disposed=false,step=0,height=0,velocity=0;
  let action=null,riding=null,room=null,hover=false,clicked=false,full=false;
  let level=1,frames=0,elapsed=0,res,shadow,levels;
  let speed=0,steering=0,cooldown=0,stable=0;
  const blocked=[],penalty=[];
  function landing(){
    if(Math.abs(speed)>.9)return null;
    for(let i=0;i<16;i++){
      const a=i*PI/8+riding.v.rotation.y+PI/2;
      const x=p.x+sin(a)*2.1,z=p.z+cos(a)*2.1,h=map.ground(x,z);
      if(h!==null&&Math.abs(h-p.y)<2)return [x,h,z];
    }
    return null;
  }
  const hero=root.closest(".hero");
  const focus=new T.Vector3(),keys=new Set(),pointers=new Map();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let free=false,arrival=-1,firstPerson=false;
  const beam=new T.Mesh(new T.CylinderGeometry(.73,.73,9,16),
    new T.MeshBasicMaterial({color:0xffe8a1,transparent:true,depthWrite:false}));
  scene.add(beam);
  const ui=controls(root,options,on,{
    mode:changeMode,view,travel,interact,configure,jump,
    free:()=>{
      if(free) view('Overview');
      else{if(mode!=='walk')changeMode('walk');travel('City Hall');free=true}
      ui.panel.hidden=true;
    },
    tram:()=>{
      changeMode('walk');
      riding=map.actions.find(a=>a.label==='Streetcar');
      yaw=0;pitch=.07;
    },
    brake:down=>down&&riding?.drive?keys.add('KeyS'):keys.delete('KeyS'),
    move:down=>down?keys.add('KeyW'):keys.delete('KeyW'),
    cockpit:()=>{cockpit=!cockpit;yaw=0},
    full:async ()=>{
      if(full){leaveFull();return}
      try{await root.requestFullscreen()}catch{
        root.style.position='fixed';
        root.classList.add('full');
        reportFull(true);
      }
    }
  });
  function reportFull(v){
    if(full!==v){full=v;options.onFullscreenChange?.(v)}
  }
  on(document,'fullscreenchange',()=>reportFull(document.fullscreenElement===root));
  function leaveFull(){
    if(document.fullscreenElement===root) document.exitFullscreen().catch(()=>{});
    root.classList.remove('full');
    root.style.position='absolute';
    reportFull(false);
  }
  function resize(){
    const w=root.clientWidth||1,h=root.clientHeight||1;
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    const native=Math.min(devicePixelRatio,2),ratio=native*[.77,.9,1][res];
    const output=ui.settings.fsr==='On'?native:ratio;
    renderer.setSize(Math.floor(w*output),Math.floor(h*output),false);
    target.setSize(Math.max(1,Math.floor(w*ratio)),Math.max(1,Math.floor(h*ratio)));
    resolve.uniforms.pixel.value.set(1/target.width,1/target.height);
    resolve.uniforms.strength.value=output>ratio?.14:0;
    renderer.shadowMap.needsUpdate=true;
    if(paused&&!disposed) draw();
  }
  function configure(reset=true){
    const {time,shadows,res:resolution,aa,stats}=ui.settings;
    const r=['Low','Med','High'].indexOf(resolution),s=['Off','Low','Med','High'].indexOf(shadows);
    levels=r<0&&s<0?[[0,0],[0,1],[1,1],[1,2],[2,2],[2,3]]:
      r<0?[0,1,2].map(i=>[i,s]):s<0?[0,1,2,3].map(i=>[r,i]):[[r,s]];
    if(reset){level=s<0?1:0;blocked.length=penalty.length=0}
    [res,shadow]=levels[level];
    ui.stats.hidden=stats==='Off';
    sun.castShadow=renderer.shadowMap.enabled=shadow>0;
    sun.shadow.normalBias=.049;
    sun.shadow.bias=-.00016;
    sun.shadow.mapSize.setScalar(512*2**Math.max(0,shadow-1));
    sun.shadow.map?.dispose();
    sun.shadow.map=null;
    target.samples=aa==='On'?4:0;
    target.dispose();
    resize();
  }
  function changeMode(next,focusCanvas=true){
    city.clear();
    free=firstPerson=false;
    room=map.inside(null);
    mode=mode===next?'orbit':next;
    keys.clear();
    spin=cockpit=false;
    riding=action=null;
    yaw=0;pitch=mode==='orbit'?.62:.28;
    distance=mode==='orbit'?119:mode==='walk'?5:10;
    focus.set(0,2,0);
    ui.hint.textContent='';
    ui.update(mode);
    if(mode==='walk') travel('City Hall');
    if(focusCanvas)canvas.focus({preventScroll:true});
  }
  function view(name){
    changeMode('orbit');
    ui.views.value=name;
    spin=name==='Spin';
    if(places[name]){
      const [x,z]=places[name];
      focus.set(x,4,z-3);
      distance=32;
      if(name==='City Hall'){yaw=.32;pitch=.54;focus.set(-16,3.45,17.8);distance=38}
      if(name==='Equinox'){yaw=-.43;pitch=.84;focus.set(0,2,0);distance=26}
      if(name==='Niagara'){yaw=-1.8;focus.set(-120,1,0);distance=41}
      if(name==='CN Tower'){focus.set(16,16,-16);distance=55}
    }
  }
  function travel(name){
    city.clear();
    free=firstPerson=false;
    room=map.inside(null);
    const [x,z]=places[name]||[0,0];
    riding=action=null;
    height=velocity=0;
    p.set(x,map.ground(x,z)??0,z);
    const cityYaw=landings[name]?city.teleport(name):null;
    arrival=reduced.matches||city.active?-1:clock;
    beam.position.set(p.x,p.y+4.5,p.z);
    yaw=cityYaw??(name==='Niagara'?PI/2:0);
    pitch=city.active?.085:.24;
    player.rotation.y=yaw+PI;
    distance=5;
    canvas.focus({preventScroll:true});
  }
  function jump(){
    if(mode==='walk'&&!riding&&!room&&!city.active&&height===0) velocity=5.95;
  }
  function interact(){
    if(mode!=='walk')return;
    if(free||city.moving)return;
    if(riding?.drive){
      const stop=landing();
      if(!stop)return;
      p.set(...stop);
      riding=null;
    }else if(riding){
      const stop=riding.points.find(([x,z])=>hypot(x-p.x,z-p.z)<2);
      if(!stop)return;
      p.set(...(riding.returnTo||[stop[0],0,stop[1]]));
      riding=null;
      pitch=.24;
      yaw=0;
    }else if(action?.run) action.run();
    else if(action){
      riding=action;
      speed=steering=height=velocity=0;
      if(action.drive)yaw=action.v.rotation.y+PI;
      else{yaw=0;pitch=.07}
    }
  }
  const lookouts={
    patio:[16,24,-13.6],
    sky:[16,32,-15],summit:[-119,14,-13],seat:[21,2.55,20]
  };
  function enter(id){
    if(id==='flight'){changeMode('fly');return}
    const previous=room;
    room=map.inside(map.rooms[id]||null);
    action=null;
    height=velocity=yaw=0;
    pitch=.15;distance=5;
    if(room){
      p.set(0,0,7);
      player.rotation.y=PI;
    }else if(lookouts[id]){
      const [x,y,z]=lookouts[id];
      const v=new T.Group();
      v.position.set(x,y-2,z);
      riding={v,points:[[x,z]],label:id,elevated:true,
        returnTo:previous?[previous.x,0,previous.z]:[21,0,19]};
      yaw=id==='seat'?0:id==='summit'?PI/2:PI;
      pitch=.39;
      distance=2;
    }else{
      p.set(previous.x,0,previous.z);
      yaw=PI;
    }
  }
  for(const id of ['york','aquarium','tower','cave','lounge']){
    const {x,z,name}=map.rooms[id];
    map.actions.push({points:[[x,z]],label:'Enter '+name,run:()=>enter(id)});
  }
  map.actions.push({points:[[21,19]],label:'Stadium seat',run:()=>enter('seat')});
  function surface(x,z){
    if(city.active)return city.surface(x,z);
    if(!room)return map.ground(x,z);
    if(Math.abs(x)>8.45||Math.abs(z)>9.23)return null;
    return room.walls.some(([a,b,w,d])=>Math.abs(a-x)<w&&Math.abs(b-z)<d)?null:0;
  }
  function walk(dt){
    const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
    if(!riding?.drive)yaw+=axis('ArrowLeft','ArrowRight')*2*dt;
    let dx=axis('KeyD','KeyA'),dz=axis('KeyS','KeyW')+axis('ArrowDown','ArrowUp');
    const stride=dt*(city.active?3.05:7)/Math.max(1,hypot(dx,dz));
    const x=(dx*cos(yaw)+dz*sin(yaw))*stride,z=(dz*cos(yaw)-dx*sin(yaw))*stride;
    if(free){
      const amount=keys.has('ShiftLeft')||keys.has('ShiftRight')?6:2;
      p.x+=x*amount;p.z+=z*amount;
      p.y+=amount*stride*(dz*sin(pitch)+Number(keys.has('Space')));
      player.visible=false;
      focus.copy(p);
      ui.hint.textContent='Free flight · Esc to exit';
      return;
    }else if(city.moving){
      [yaw,pitch]=city.advance(dt,reduced.matches);
      height=velocity=0;
    }else if(riding?.drive){
      const {v,boat}=riding;
      const turn=clamp(-dx+axis('ArrowLeft','ArrowRight')+steering,-1,1)*2*dt*clamp(speed/3,-1,1);
      yaw+=turn;
      v.rotation.y+=turn;
      speed=clamp(speed-dz*dt*8,-5,13)*Math.exp(-dt*(keys.has('Space')?12:dz?.35:2));
      const u=v.position.x+sin(v.rotation.y)*speed*dt,b=v.position.z+cos(v.rotation.y)*speed*dt;
      const h=map.ground(u,b);
      const valid=boat?(h===null||h>1||h<-.9||Math.abs(Math.max(Math.abs(u),Math.abs(b))-35)<2)
        &&Math.abs(u)<104&&Math.abs(b)<95:h!==null&&Math.abs(h-v.position.y)<.6;
      if(valid)v.position.set(u,boat?-.5:h,b);
      else speed=0;
      p.copy(v.position);
      p.y+=boat?.57:.74;
      player.visible=!!boat;
      player.rotation.y=v.rotation.y;
    }else if(riding){
      p.copy(riding.v.position);
      p.y+=riding.elevated?2:.46;
    }else{
      for(const [a,b] of [[x,0],[0,z]]){
        const h=surface(p.x+a,p.z+b);
        if(h!==null){p.x+=a;p.z+=b;p.y=h}
      }
      height=Math.max(0,height+(velocity-=16*dt)*dt);
      if(!height)velocity=0;
      p.y+=height;
      if(x||z)player.rotation.y=Math.atan2(x,z);
    }
    step+=hypot(x,z)*3.6;
    map.player.pose(x||z?.63*sin(step):0,!!riding);
    const near=({points})=>points.some(([x,z])=>hypot(p.x-x,p.z-z)<2);
    if(room){
      const door=room.doors.find(d=>hypot(d.x-p.x,d.z-p.z)<2.45);
      action=door&&{label:door.label,run:()=>enter(door.to)};
    }else if(!riding&&city.active)action=city.prompt();
    else action=(!riding&&city.prompt())||map.actions.find(a=>a.drive?a.v.position.distanceTo(p)<3:near(a)&&(a.run||a.v.position.distanceTo(p)<3));
    const available=riding?.drive?!!landing():riding?near(riding):!!action;
    ui.interact.hidden=!available;
    ui.jump.textContent=riding?.drive?'Brake':'Jump';
    ui.interact.textContent=riding?'Exit':'Interact';
    const hint=riding?(available?'E · Exit':riding.label):action?'E · '+action.label:room?.name||city.label;
    if(ui.hint.textContent!==hint)ui.hint.textContent=hint;
    focus.copy(p);focus.y+=1.3;
  }
  function draw(){
    const composite=target.samples||target.width!==canvas.width;
    renderer.setRenderTarget(composite?target:null);
    renderer.render(scene,camera);
    const calls=renderer.info.render.calls;
    if(composite){
      renderer.setRenderTarget(null);
      renderer.render(pass,screen);
    }
    return calls;
  }
  function tick(now){
    const delta=last?(now-last)/1000:0,dt=Math.min(.05,delta);
    last=now;clock+=dt;
    atmosphere(ui.settings.time,dt,reduced.matches,!!room);
    map.update(clock,mode==='walk'?p:{x:Infinity,z:Infinity});
    player.visible=mode==='walk';
    beam.visible=player.visible&&!room&&clock-arrival<.55;
    if(beam.visible)beam.material.opacity=.7*(1-(clock-arrival)/.55);
    if(mode==='walk') walk(dt);
    if(spin)yaw+=dt*.09;
    let angle=yaw,d=distance;
    if(riding&&!riding.elevated&&!riding.drive){
      player.visible=false;
      const direction=riding.label==='GO train'?(sin(clock*.14)>0?1:-1):
        riding.label==='Ferry'?(sin(clock*.2)>0?-1:1):-1;
      angle+=riding.v.rotation.y+direction*PI/2;
      focus.y-=.21;
      d=.1;
    }else if(room||city.active||riding?.elevated||free){
      player.visible=false;
      d=.085;
      focus.y+=.22;
    }else if(mode==='walk'&&!riding){
      // Probe the same collision surface used for movement, leaving space over open water.
      for(let sample=.25;sample<d;sample+=.2){
        const x=p.x+sin(yaw)*sample,z=p.z+cos(yaw)*sample;
        if(map.obstructed(x,z)){d=Math.max(.1,sample-.25);break}
      }
      firstPerson=d<(firstPerson?1.6:1.15);
      if(firstPerson){player.visible=false;d=.1}
    }
    if(mode==='fly'){
      focus.copy(map.plane.position);
      angle+=map.plane.rotation.y+PI;
      if(cockpit){focus.y+=1.1;d=.1}
    }
    const framing=mode==='orbit'?Math.min(2.25,Math.max(1,.86/camera.aspect)):1;
    scene.fog.near=103*framing;
    scene.fog.far=337*framing;
    if(mode==='orbit'){
      d*=framing;
      if(distance>85)focus.x=0;
    }
    const portrait=mode==='orbit'&&camera.aspect<.86&&distance>85;
    // A longer lens keeps the tower upright and the near and far islands similar in size.
    const wide=mode==='orbit'?T.MathUtils.smoothstep(distance,50,119):0;
    const inLift=map.city.cabin.visible;
    camera.layers.set(inLift?1:0);
    const inCouncil=city.level==='Terrace'&&hypot(p.x+16,p.z-10.75)<3.6;
    fill.intensity=inLift?2.2:city.level==='Lobby'?4.6:inCouncil?3.6:0;
    if(inLift)fill.position.set(p.x,p.y+1.94,p.z-.32);
    else fill.position.set(-16,inCouncil?5.56:2.44,inCouncil?10.78:10.15);
    camera.fov=inLift?84:city.active?80:47-20*wide;
    d*=1+1.01*wide;
    camera.far=380+d;
    camera.near=mode==='orbit'?Math.max(.08,d*.006):.055;
    camera.updateProjectionMatrix();
    scene.fog.near+=d*.62*wide;
    scene.fog.far+=d*.62*wide;
    camera.projectionMatrix.elements[8] = hero && !hero.classList.contains("is-exploring") ? -wide*clamp((camera.aspect-.96)*.82,0,.32) : 0;
    camera.projectionMatrix.elements[9]=portrait?.29:-wide*.067;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.position.set(sin(angle)*cos(pitch),sin(pitch),cos(angle)*cos(pitch)).multiplyScalar(d).add(focus);
    camera.lookAt(focus);
    if(mode==='fly'&&cockpit)camera.position.copy(focus);
    const calls=draw();
    if(clock>=cooldown){elapsed+=delta;frames++}
    if(delta>.25){elapsed=frames=0}
    if(elapsed>=1){
      const fps=frames/elapsed;
      ui.stats.textContent=Math.round(fps)+' fps  '+(1000/fps).toFixed(1)+' ms · '+calls+' draws · '+
        ['low','med','high'][res]+' res · shadows '+['off','low','med','high'][shadow];
      if(clock-stable>=30)penalty[level]=8;
      if(fps<38||elapsed>=2){
        const next=clamp(level+(fps<38?-1:fps>=52?1:0),0,levels.length-1);
        if(next!==level&&(next<level||!(blocked[next]>clock))){
          if(next<level){
            blocked[level]=clock+(penalty[level]||8);
            penalty[level]=Math.min(60,(penalty[level]||8)*2);
          }
          cooldown=clock+((levels[next][1]===0)!==(shadow===0)?1.5:1);
          stable=clock;level=next;configure(false);
        }
        frames=elapsed=0;
      }
    }
    frame=requestAnimationFrame(tick);
  }

  function clear(){keys.clear();pointers.clear();hover=clicked=false;steering=0}
  on(window,'blur',clear);
  on(window,'keydown',e=>{
    if(paused||e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='SELECT')return;
    if(options.keyboard!=='global'&&!hover&&!root.contains(document.activeElement))return;
    if(e.code==='Space'&&e.target.tagName==='BUTTON'&&!riding?.drive)return;
    if(riding?.drive&&e.code==='Space'){keys.add('Space');e.preventDefault();return}
    const shortcuts={
      KeyG:()=>changeMode('walk'),KeyF:()=>changeMode('fly'),KeyE:interact,
      KeyT:()=>{if(mode==='walk'){ui.dest.focus();ui.dest.showPicker?.()}},
      KeyC:()=>{cockpit=!cockpit;yaw=0},Space:jump,
      Escape:()=>{if(!ui.panel.hidden)ui.panel.hidden=true;else if(mode!=='orbit')view('Overview');else leaveFull()}
    };
    if(shortcuts[e.code]){
      e.preventDefault();
      if(!e.repeat)shortcuts[e.code]();
    }else if(mode==='walk'&&/^(Key[WASD]|Arrow|Shift)/.test(e.code)){
      e.preventDefault();keys.add(e.code);
    }
  });
  on(window,'keyup',e=>keys.delete(e.code));
  on(canvas,'pointerenter',()=>hover=true);
  on(canvas,'pointerleave',()=>{hover=clicked=false});
  on(canvas,'pointerdown',e=>{
    clicked=true;
    canvas.focus({preventScroll:true});
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,e);
  });
  on(canvas,'lostpointercapture',e=>{pointers.delete(e.pointerId);steering=0});
  on(canvas,'dblclick',()=>{if(mode==='fly')yaw=0});
  function zoom(scale){if(mode==='orbit')ui.views.value='Custom';distance=clamp(distance*scale,mode==='walk'?2:5,mode==='walk'?14:145)}
  on(canvas,'pointermove',e=>{
    const prev=pointers.get(e.pointerId);
    if(!prev)return;
    const other=[...pointers.values()].find(v=>v.pointerId!==e.pointerId);
    if(other){
      const gap=v=>Math.max(1,hypot(v.clientX-other.clientX,v.clientY-other.clientY));
      zoom(gap(prev)/gap(e));
    }else{
      spin=false;
      if(mode==='orbit')ui.views.value='Custom';
      if(riding?.drive&&e.pointerType==='touch') steering=clamp(steering-(e.clientX-prev.clientX)/70,-1,1);
      else yaw-=(e.clientX-prev.clientX)*.006;
      pitch=clamp(pitch+(e.clientY-prev.clientY)*.005,mode==='orbit'?.06:-.15,1.48);
    }
    pointers.set(e.pointerId,e);
  });
  on(canvas,'wheel',e=>{
    if(paused||mode==='fly'||(options.wheel==='modifier'&&!e.ctrlKey&&!e.metaKey)||(options.wheel==='after-click'&&!clicked))return;
    e.preventDefault();
    zoom(Math.exp(e.deltaY*.001));
  },{passive:false});
  const observer=new ResizeObserver(resize);
  observer.observe(root);
  stage('Preparing shaders…',.8);
  await new Promise(requestAnimationFrame);
  configure();
  changeMode('orbit',false);
  tick(performance.now());
  return {
    get paused(){return paused},
    pause(){
      if(paused||disposed)return;
      paused=root.inert=true;
      clear();
      cancelAnimationFrame(frame);
    },
    resume(){
      if(!paused||disposed)return;
      paused=root.inert=false;last=0;
      frame=requestAnimationFrame(tick);
    },
    dispose(){
      if(disposed)return;
      disposed=true;
      cancelAnimationFrame(frame);
      leaveFull();abort.abort();observer.disconnect();
      const resources=new Set();
      for(const tree of [scene,pass])tree.traverse(obj=>{
        if(obj.isInstancedMesh)resources.add(obj);
        if(obj.geometry)resources.add(obj.geometry);
        if(obj.material){resources.add(obj.material);if(obj.material.map)resources.add(obj.material.map);if(obj.material.emissiveMap)resources.add(obj.material.emissiveMap)}
      });
      for(const item of resources)item.dispose();
      sun.shadow.dispose();target.dispose();renderer.dispose();renderer.forceContextLoss();
      root.remove();active=null;
    }
  };
}
