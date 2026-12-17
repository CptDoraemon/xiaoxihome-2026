import { towerTravel } from './cn-tower.js';
import { yorkLandings } from './york.js';
import { landings } from './city-hall.js';
import {places} from './world.js';

export function controls(root,options,on,commands){
  const style=document.createElement('style');
  style.textContent=`
  .isles{position:absolute;inset:0;overflow:hidden;color:#fff;font:500 13px/1.35 "DM Sans",sans-serif}
  .isles.scope .hint{top:12px;bottom:auto;width:max-content;max-width:80%}
  @media(max-width:1050px){.isles.scope .hint{top:auto;bottom:86px}}
  @media(max-width:680px){.isles.scope .hint{bottom:130px}}

  .isles.travelling canvas{pointer-events:none}
  .isles.scope .where{display:none}
  .isles.travelling .pad,.isles.travelling .timing,.isles.travelling .leave{visibility:hidden}
  .isles.travelling::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:var(--light,0);background:radial-gradient(ellipse at center,#fffdf1 0%,#ffedc7 30%,#adf4ff 72%,#77c1ec 100%)}
  .isles.travelling::after{content:"";position:absolute;inset:0;pointer-events:none;
    background:radial-gradient(ellipse at center,transparent var(--wave),#caffff88 calc(var(--wave) + 1%),#fff3be44 calc(var(--wave) + 3%),transparent calc(var(--wave) + 12%))}
  .isles.scope::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at center,transparent min(40vw,40vh),#252a2c min(40.4vw,40.4vh),#090d12 min(41vw,41vh));pointer-events:none}
  .isles canvas{display:block;touch-action:none;width:100%;height:100%}
  .isles.full{position:fixed;z-index:9999;background:#18426a}
  .isles :is(button,select,summary){background:#142c43e8;border:1px solid #ffffff45;border-radius:18px;padding:8px 13px;color:white;font:inherit;cursor:pointer;touch-action:none}
  .isles button:hover,.isles button[aria-pressed=true]{background:#156578}
  .isles :focus-visible{outline:3px solid #ffcf71}
  .isles canvas:focus-visible{outline:none;border-radius:0}
  .isles:has(canvas:focus-visible) .where{text-decoration:underline 2px;text-underline-offset:3px}
  .isles .bar,.isles .corner,.isles .info{position:absolute;display:flex;gap:5px;align-items:center}
  .isles .bar{bottom:26px;left:50%;transform:translateX(-50%);white-space:nowrap}
  .isles .corner{top:14px;left:14px;align-items:flex-start}
  .isles .info{top:14px;right:60px;flex-direction:column;align-items:flex-end;text-shadow:0 1px 4px #16253b}
  .isles:has(.hero__preview) .info{right:112px}
  .isles button.fullscreen{position:absolute;top:8px;right:8px;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;padding:0}
  .isles .fullscreen .exit,.isles .fullscreen[aria-pressed=true] .enter{display:none}
  .isles .fullscreen[aria-pressed=true] .exit{display:block}
  @media(max-width:680px){.isles .info,.isles:has(.hero__preview) .info{right:14px}.isles .corner{max-width:calc(100% - 126px)}.isles .corner label{min-width:0}.isles .corner select{min-width:0;max-width:100%}}
  .isles .info output{font-family:monospace;max-width:min(85vw,340px);text-align:right}
  .isles .info>*{font-size:12px;margin:0}
  .isles .panel{padding:12px;background:#122b42f5;border-radius:15px;position:absolute;left:14px;top:60px;width:236px;max-height:calc(100% - 140px);overflow:auto;z-index:1}
  .isles label{display:flex;align-items:center;justify-content:space-between;margin-bottom:7px}
  .isles .hint{position:absolute;left:50%;transform:translateX(-50%);bottom:84px;text-align:center;background:#132e43de;border-radius:16px;padding:7px 12px;pointer-events:none}
  .isles .timing{position:absolute;bottom:132px;left:50%;transform:translateX(-50%);width:min(240px,60%);height:10px;border:2px solid white;border-radius:6px;background:linear-gradient(90deg,#183554 60%,#32be89 60% 90%,#183554 90%)}
  .isles .timing i{position:absolute;width:4px;height:18px;top:-6px;background:white;box-shadow:0 1px 4px #111;border-radius:3px}
  .isles .hint:empty,.isles [hidden],.isles .pad{display:none}

  @media(max-width:680px){.isles :is(button,select){padding:7px 9px}}

  @media(max-width: 680px) and (orientation:portrait){
    .hero:not(.is-exploring) .isles .bar:has(select[hidden]){bottom:30px}
  }
  .isles .where{background:#142c43e8;border-radius:18px;padding:8px 12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
  .isles .where:empty{display:none}
  @media(max-width:520px){.isles .where{font-size:11px;padding:8px}}
  @media(prefers-reduced-motion:no-preference){
    .isles .offer{animation:isles-prompt 2.2s ease-in-out infinite}
    @keyframes isles-prompt{50%{box-shadow:0 0 0 4px #8ff3ff55}}
  }
  .isles .notice{position:absolute;top:18%;left:50%;transform:translateX(-50%);background:#122b42ef;border-radius:14px;padding:9px 16px;text-align:center;pointer-events:none}
  .isles .notice:empty{display:none}
  .isles .panel a{color:#aff0ff}
  .isles .bar label{min-width:0}
  .isles .bar select{min-width:0;max-width:100%;text-overflow:ellipsis}
  .isles .bar button{white-space:nowrap}
  .isles .bar:has(select:not([hidden])){width:max-content;max-width:96%}
  .isles .bar:has(select:not([hidden])) select{width:10em}
  .isles .pad{--diameter:clamp(72px,24vw,96px);position:absolute;bottom:92px;width:var(--diameter);height:var(--diameter);border-radius:50%;background:#162f49e8;user-select:none;-webkit-user-select:none}
  .isles.touch .pad:not([hidden]){display:block}
  .isles .pad:active{background:#156578}
  .isles .reverse{left:calc(20px + var(--diameter))}
  .isles .pad{padding:0}
  .isles .hint{width:max-content;max-width:60%}
  .isles.touch .hint{max-width:min(60%,calc(100% - 450px))}
  @media(max-width:790px){
    .isles .info,.isles:has(.hero__preview) .info{top:58px;right:14px}
    .isles .bar{bottom:84px}
    .isles .hint,.isles.touch .hint,.isles.scope .hint{bottom:134px;max-width:88%}
    .isles .pad{bottom:190px}
    .isles .timing{bottom:200px;width:36%}
    .isles .bar :is(button,select){padding-inline:8px;min-height:40px}
    .isles .bar:has(.leave:not([hidden])) select{width:6em}
  }
  @media(max-height:540px) and (min-width:480px){
    .isles .bar{bottom:20px}.isles .bar:has(.leave:not([hidden])) select{width:6.5em}
    .isles .bar:has(select:not([hidden])) select{width:7em}
    .isles .pad{bottom:86px;--diameter:76px}
    .isles .reverse{bottom:168px;left:16px}
    .isles .hint,.isles.touch .hint,.isles.scope .hint{top:auto;left:50%;transform:translateX(-50%);bottom:68px;max-width:48%}
    .isles .timing{bottom:145px;width:40%}
    .isles .info output{max-width:46vw}
    .isles.scope .info output{max-width:22vw;font-size:10px}
    .isles.scope .hint{left:8px;top:56px;bottom:auto;transform:none;max-width:22vw;padding:5px;font-size:11px}
    .isles.scope .pad:not([hidden]){display:none}
    .isles .panel{max-height:calc(100% - 150px);z-index:2}
  }
  @media(max-height:540px) and (max-width:479px){
    .isles .pad{bottom:116px;--diameter:68px}
    .isles .hint,.isles.touch .hint,.isles.scope .hint{top:auto;bottom:190px;left:50%;transform:translateX(-50%);max-width:86%}
    .isles .timing{bottom:244px}
  }
  `;
  root.append(style);
  function add(parent,tag,cls='',value=''){
    const el=document.createElement(tag);
    el.textContent=value;
    el.className=cls;
    parent.append(el);
    return el;
  }
  function button(parent,label,click,cls=''){
    const b=add(parent,'button',cls,label);
    b.type='button';
    on(b,'click',click);
    return b;
  }
  const touch=matchMedia('(any-pointer: coarse)');
  const layout=()=>root.classList.toggle('touch',touch.matches);
  layout();
  on(touch,'change',layout);
  const notice=add(root,'div','notice');
  notice.setAttribute('role','status');
  let timer;
  function notify(text,duration=1600){
    clearTimeout(timer);
    notice.textContent=text;
    timer=setTimeout(()=>notice.textContent='',duration);
  }
  const info=add(root,'div','info');
  if(options.title!==false) add(info,'h'+([1,2,3,4,5,6].includes(options.title?.level)?options.title.level:2),'','XiaoxiHome - Toronto');
  const stats=add(info,'output'),hint=add(root,'div','hint');
  stats.setAttribute('aria-live','off');
  hint.setAttribute('aria-live','polite');
  const corner=add(root,'div','corner'),bar=add(root,'div','bar');
  const panel=add(root,'div','panel');
  panel.hidden=true;
  const gear=button(corner,'Settings',()=>setPanel(panel.hidden));
  function setPanel(open,restore=false){
    panel.hidden=!open;
    gear.setAttribute('aria-expanded',String(open));
    if(open)panel.querySelector('select').focus({preventScroll:true});
    else if(restore)gear.focus({preventScroll:true});
  }
  setPanel(false);
  on(document,'pointerdown',e=>{
    if(!panel.hidden&&!panel.contains(e.target)&&!gear.contains(e.target))setPanel(false);
  });
  on(panel,'keydown',e=>{
    if(e.code==='Escape'){e.stopPropagation();setPanel(false,true)}
  });
  const fullscreen=button(root,'',commands.full,'fullscreen');
  fullscreen.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="enter" d="M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5"/><path class="exit" d="M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5"/></svg>';
  function setFullscreen(active){
    fullscreen.title=active?'Exit full screen':'Full screen';
    fullscreen.setAttribute('aria-label',fullscreen.title);
    fullscreen.setAttribute('aria-pressed',String(active));
  }
  setFullscreen(false);
  const defaults={time:'Dusk',res:'Auto',shadows:'Auto',stats:options.stats===false?'Off':'On',aa:'On',fsr:'On'};
  const settings={},inputs={};
  function select(parent,label,values,change){
    const row=add(parent,'label','',label);
    const input=add(row,'select');
    for(const value of values) add(input,'option','',value);
    on(input,'change',()=>change(input.value));
    return input;
  }
  for(const [key,name,values] of [
    ['time','Time',['Night','Dusk','Day','Auto']],
    ['res','Resolution',['Auto','Low','Med','High']],
    ['shadows','Shadows',['Auto','Off','Low','Med','High']],
    ['stats','Performance',['On','Off']],['aa','Anti-aliasing',['On','Off']],['fsr','Upscaling',['On','Off']]
  ]){
    let value;
    try{value=localStorage.getItem('tor3d.'+key)}catch{}
    settings[key]=values.includes(value)?value:defaults[key];
    inputs[key]=select(panel,name,values,v=>{
      settings[key]=v;
      try{localStorage.setItem('tor3d.'+key,v)}catch{}
      commands.configure();
    });
    inputs[key].value=settings[key];
  }
  button(panel,'Reset',()=>{
    for(const key in defaults){
      inputs[key].value=settings[key]=defaults[key];
      try{localStorage.removeItem('tor3d.'+key)}catch{}
    }
    commands.configure();
    notify('Settings reset',1500);
  });
  add(panel,'p','','Drag to look around. Wheel or pinch to zoom. G to walk, WASD to move, hold Space or Jump to keep jumping, E to interact, T to travel. Board at either streetcar door when open. E to exit at a stop. F for the Centre Island tour, C for cockpit. At Gate 1, E boards a parked jet. When driving, W accelerates, S reverses and Space brakes.');
  let lastClick=0,count=0;
  const home=add(panel,'a','','xiaoxihome.com');
  home.href='https://xiaoxihome.com/';
  button(panel,'Crafted by Xiaoxi Yu and Claude',()=>{
    const now=performance.now();
    count=now-lastClick<600?count+1:1;
    lastClick=now;
    if(count===5){count=0;commands.free()}
  });
  const views=select(corner,'',['Overview','Spin','TTC loop',...Object.keys(places)],v=>{
    commands.view(v);
    views.value=v;
  });
  add(views,'option','','Custom').disabled=true;
  views.setAttribute('aria-label','Camera views');
  const where=add(corner,'div','where');
  const walk=button(bar,'Walk',()=>commands.mode('walk'));
  const fly=button(bar,'Fly',()=>commands.mode('fly'));
  const tram=button(bar,'Streetcar',commands.tram);
  const dest=select(bar,'',['Travel',...Object.keys(places),...Object.keys(landings),...Object.keys(yorkLandings),...towerTravel,...Object.keys(commands.stops)],v=>{
    if(places[v]||landings[v]||yorkLandings[v]||towerTravel.includes(v)||commands.stops[v])commands.travel(v);
    dest.value='Travel';
  });
  dest.setAttribute('aria-label','Teleport');
  const interact=button(bar,'Interact',commands.interact,'offer');
  const timing=add(root,'div','timing'),marker=add(timing,'i');
  const leave=button(bar,'Leave',commands.leave,'leave');
  timing.hidden=leave.hidden=true;
  const cockpit=button(bar,'Cockpit',commands.cockpit);
  const move=button(root,'Move',()=>{},'pad'),jump=button(root,'Jump',e=>{if(e.detail===0)commands.jump()},'pad');
  const reverse=button(root,'Reverse',()=>{},'pad');
  reverse.hidden=true;
  reverse.classList.add('reverse');
  move.style.left=jump.style.right='16px';
  on(reverse,'pointerdown',e=>{reverse.setPointerCapture(e.pointerId);commands.reverse(true)});
  on(reverse,'lostpointercapture',()=>commands.reverse(false));
  on(move,'pointerdown',e=>{move.setPointerCapture(e.pointerId);commands.move(true)});
  on(move,'lostpointercapture',()=>commands.move(false));
  let jumpPointer=null;
  on(jump,'pointerdown',e=>{
    if(jumpPointer!==null||e.button!==0)return;
    e.preventDefault();
    jumpPointer=e.pointerId;
    jump.setPointerCapture(jumpPointer);
    commands.jumpPad(true);
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])on(jump,name,e=>{
    if(e.pointerId!==jumpPointer)return;
    jumpPointer=null;
    commands.jumpPad(false);
  });
  return {where,notify,setPanel,setFullscreen,cockpit,timing,marker,leave,settings,views,panel,stats,hint,interact,dest,jump,reverse,update(mode){
    reverse.hidden=true;
    info.querySelector('h1,h2,h3,h4,h5,h6')?.toggleAttribute('hidden',mode!=='orbit');
    dest.disabled=false;
    hint.setAttribute('aria-live','polite');
    where.textContent=mode==='fly'?'Centre Island tour':'';
    views.hidden=mode!=='orbit';
    views.value='Overview';
    tram.hidden=mode!=='orbit';
    fly.hidden=mode==='walk';
    walk.hidden=mode==='fly';
    walk.textContent=mode==='walk'?'Exit':'Walk';
    fly.textContent=mode==='fly'?'Exit':'Fly';
    dest.hidden=move.hidden=jump.hidden=mode!=='walk';
    cockpit.hidden=mode!=='fly';
    interact.hidden=true;
  }};
}
