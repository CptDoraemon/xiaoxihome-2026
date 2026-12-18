import {gaits} from './locomotion.js';
import {towerTravel} from './cn-tower.js';
import {yorkLandings} from './york.js';
import {landings} from './city-hall.js';
import {places} from './world.js';
import {glyph} from './hud-icons.js';
import {instruments} from './hud-map.js';
import css from './hud.css?raw';

export function controls(root,options,on,commands){
  const canvas=root.querySelector('canvas');
  const hero=root.closest('.hero');
  function add(parent,tag,cls='',value=''){
    const el=document.createElement(tag);
    el.textContent=value;
    el.className=cls;
    parent.append(el);
    return el;
  }
  add(root,'style','',css);
  if(hero)add(root,'div','intro-veil');
  function button(parent,label,click,cls='',icon){
    const b=add(parent,'button',cls,icon?'':label);
    b.type='button';
    if(icon){
      b.append(glyph(icon));
      b.title=label;
      b.setAttribute('aria-label',label);
    }
    on(b,'click',click);
    return b;
  }
  function toggleIcon(b,label,name){
    b.title=label;
    b.setAttribute('aria-label',label);
    b.replaceChildren(glyph(name));
  }
  const touch=matchMedia('(any-pointer: coarse)');
  // Leave native menus, select controls, links and the surrounding page alone.
  for(const name of ['contextmenu','dragstart'])on(root,name,e=>{
    if(e.target.closest('.panel')||!e.target.closest('button,canvas'))return;
    if(name==='dragstart'||e.pointerType==='touch'||(!e.pointerType&&touch.matches))e.preventDefault();
  });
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
  if(options.title!==false)add(info,'h'+([1,2,3,4,5,6].includes(options.title?.level)?options.title.level:2),'sr','XiaoxiHome - Toronto');
  const stats=add(info,'output'),hint=add(root,'div','hint');
  stats.setAttribute('aria-live','off');
  hint.setAttribute('aria-live','polite');
  const left=add(root,'div','district strip'),right=add(root,'div','corner strip');
  button(left,hero?'Back to intro':'Hiking Island',()=>{
    commands.view('Hiking Island');
    hero?.querySelector('[data-show-intro]')?.click();
  },'home','house');
  const picker=button(left,'Camera views',()=>openPlaces(),'picker','map-pin');
  const where=add(picker,'span','where');
  picker.append(glyph('chevron-down'));
  const pause=button(right,'Pause animation',commands.pause,'pause','pause');
  const gear=button(right,'Settings',()=>setPanel(panel.hidden),'settings','settings');
  const fullscreen=button(right,'Full screen',commands.full,'fullscreen','maximize');
  function setFullscreen(active){
    toggleIcon(fullscreen,active?'Exit full screen':'Full screen',active?'minimize':'maximize');
    fullscreen.setAttribute('aria-pressed',String(active));
  }
  setFullscreen(false);
  const panel=add(root,'div','panel'),locations=add(root,'div','panel locations');
  const radar=button(root,'',()=>openPlaces(),'radar');
  radar.setAttribute('aria-label','Choose destination');
  radar.title='Choose destination';
  const updateMap=instruments(root,radar,commands);
  let current='orbit',opener;
  for(const [box,trigger] of [[panel,gear],[locations,picker]]){
    box.hidden=true;
    box.setAttribute('role','dialog');
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.setAttribute('aria-expanded','false');
    const head=add(box,'div','panelHead');
    add(head,'strong','',trigger.title);
    button(head,'Close',()=>close(true),'close','x');
  }
  panel.setAttribute('aria-label','Settings');
  function close(restore=false){
    if(!opener)return;
    panel.hidden=locations.hidden=true;
    gear.setAttribute('aria-expanded','false');
    picker.setAttribute('aria-expanded','false');
    if(restore)opener.focus({preventScroll:true});
    opener=null;
  }
  function show(box,trigger){
    close();
    commands.clear();
    opener=trigger;
    trigger.setAttribute('aria-expanded','true');
    box.hidden=false;
    box.scrollTop=0;
    box.querySelector('button').focus({preventScroll:true});
  }
  function setPanel(open,restore=false){
    if(open)show(panel,gear);
    else close(restore);
  }
  on(document,'pointerdown',e=>{
    if(opener&&![panel,locations,gear,picker,radar].some(el=>el.contains(e.target)))close();
  });
  on(root,'keydown',e=>{
    if(!opener)return;
    e.stopPropagation();
    if(e.key==='Escape'||e.code==='Escape'){e.preventDefault();close(true)}
    if(e.key==='Tab'){
      const items=[...(!panel.hidden?panel:locations).querySelectorAll('button,select,a[href]')].filter(el=>el.offsetWidth&&!el.disabled);
      if(e.target===items[e.shiftKey?0:items.length-1]){
        e.preventDefault();
        items[e.shiftKey?items.length-1:0].focus();
      }
    }
  });
  const defaults={pace:'Jog',time:'Dusk',res:'Auto',shadows:'Auto',stats:options.stats===true?'On':'Off',aa:'On',fsr:'On'};
  const settings={},inputs={};
  function select(parent,label,values,change){
    const row=add(parent,'label','',label);
    const input=add(row,'select');
    for(const value of values)add(input,'option','',value);
    on(input,'change',()=>change(input.value));
    return input;
  }
  for(const [key,name,values] of [
    ['time','Time',['Night','Dusk','Day','Auto']],
    ['res','Resolution',['Auto','Low','Med','High']],
    ['shadows','Shadows',['Auto','Off','Low','Med','High']],
    ['stats','Performance',['On','Off']],['aa','Anti-aliasing',['On','Off']],['fsr','Upscaling',['On','Off']],
    ['pace','Pace',Object.keys(gaits)]
  ]){
    if(key==='time'||key==='res')add(panel,'h3','',key==='time'?'Environment':'Graphics');
    if(key==='pace')add(panel,'h3','','Controls');
    let value;
    try{value=localStorage.getItem('tor3d.'+key)}catch{}
    settings[key]=values.includes(value)?value:defaults[key];
    inputs[key]=select(panel,name,values,v=>{
      settings[key]=v;
      try{localStorage.setItem('tor3d.'+key,v)}catch{}
      if(key!=='pace')commands.configure();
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
  add(panel,'p','','Drag to look around. Wheel or pinch to zoom. G to walk, WASD to move. Hold Shift or slide Move up to run. Hold Space or Jump to keep jumping, E to interact, T to travel. Board at either streetcar door when open. E to exit at a stop. F for the Centre Island tour, C for cockpit. At Gate 1, E boards a parked jet. When driving, W accelerates, S reverses and Space brakes.');
  let lastClick=0,count=0;
  const credit=add(panel,'a','','xiaoxihome.com');
  credit.href='https://xiaoxihome.com/';
  button(panel,'Crafted by Xiaoxi Yu and Claude',()=>{
    const now=performance.now();
    count=now-lastClick<600?count+1:1;
    lastClick=now;
    if(count===5){count=0;commands.free()}
  });

  // Keep one selection path for keyboard, menu choices and review fixtures.
  const data=add(root,'div');
  data.hidden=true;
  const views=select(data,'',['Overview','Spin','TTC loop',...Object.keys(places)],v=>commands.view(v));
  add(views,'option','','Custom').disabled=true;
  views.setAttribute('aria-label','Camera views');
  const names=[...Object.keys(places),...Object.keys(landings),...Object.keys(yorkLandings),...towerTravel,...Object.keys(commands.stops)];
  const dest=select(data,'',['Travel',...new Set(names)],v=>{
    if(v!=='Travel')commands.travel(v);
    dest.value='Travel';
  });
  dest.setAttribute('aria-label','Teleport');
  const list=add(locations,'div');
  const viewGroups={Overview:'Camera','City Hall':'Landmarks'};
  const travelGroups={
    'City Hall':'Landmarks',[Object.keys(landings)[0]]:'City Hall',
    [Object.keys(yorkLandings)[0]]:'York University',[towerTravel[0]]:'CN Tower',
    'Hot dog stand':'Activities','Lumi entrance':'Niagara','Home plate':'Waterfront',
    'TTC · City Hall':'Transit','Departure lounge':'Airport and ferry','Pine ridge':'Hiking Island'
  };
  function openPlaces(){
    if(!locations.hidden){close(true);return}
    const travel=current==='walk',select=travel?dest:views;
    if(travel&&dest.disabled)return;
    const name=travel?'Travel to':'Camera views';
    locations.setAttribute('aria-label',name);
    locations.querySelector('strong').textContent=name;
    list.replaceChildren();
    for(const choice of select.options){
      if(choice.disabled||choice.value==='Travel')continue;
      const v=choice.value;
      const group=(travel?travelGroups:viewGroups)[v];
      if(group)add(list,'h3','',group);
      const item=button(list,v,()=>{
        close();
        canvas.focus({preventScroll:true});
        select.value=v;
        select.dispatchEvent(new Event('change'));
      },'choice',travel?'map-pin':'camera');
      add(item,'span','',v);
      if(!travel&&choice.selected)item.setAttribute('aria-current','true');
    }
    show(locations,picker);
  }
  const bar=add(root,'div','bar strip');
  bar.setAttribute('role','group');
  bar.setAttribute('aria-label','Explore mode');
  const modes={};
  for(const [id,label,icon] of [['orbit','Orbit','orbit'],['walk','Walk','footprints'],['fly','Fly','plane'],['tram','Streetcar','tram-front']]){
    const el=button(bar,label,()=>{
      if(el.getAttribute('aria-pressed')==='true'&&id!=='orbit'){
        if(hero&&!hero.classList.contains('is-exploring'))hero.querySelector('[data-explore-city]')?.click();
        canvas.focus({preventScroll:true});
        return;
      }
      if(id==='orbit')commands.view('Overview');
      else if(id==='tram')commands.tram();
      else commands.mode(id,true,true);
    },id,icon);
    add(el,'span','',id==='tram'?'TTC':label);
    modes[id]=el;
  }
  const interact=button(root,'Interact',commands.interact,'offer','hand');
  const caption=add(interact,'span');
  function action(text){
    if(caption.textContent===text)return;
    caption.textContent=text;
    interact.title=text;
    interact.setAttribute('aria-label',text);
  }
  const timing=add(root,'div','timing'),marker=add(timing,'i');
  const leave=button(root,'Leave',commands.leave,'leave','exit');
  add(leave,'span','','Leave');
  timing.hidden=leave.hidden=true;
  const cockpit=button(root,'Cockpit',commands.cockpit,'cockpit','view');
  const move=button(root,'Move',()=>{},'pad move','chevrons-up');
  const jump=button(root,'Jump',e=>{if(e.detail===0)commands.jump()},'pad jump','arrow-up-from-line');
  const reverse=button(root,'Reverse',()=>{},'pad reverse','reverse');
  function pad(text){
    if(jump.title===text)return;
    jump.hidden=current!=='walk'||!['Jump','Brake'].includes(text);
    toggleIcon(jump,text,text==='Brake'?'brake':'arrow-up-from-line');
  }
  // Each pad owns one finger. Other fingers remain free to use the
  // camera and other pads, even when dragged across the first button.
  const held=new Map();
  function holdPad(button,press,drag){
    function release(e){
      const start=held.get(button);
      if(!start||e&&e.pointerId!==start.pointerId)return;
      held.delete(button);
      button.classList.remove('held');
      press(false);
    }
    on(button,'pointerdown',e=>{
      if(e.button!==0)return;
      e.preventDefault();
      if(held.has(button))return;
      button.setPointerCapture(e.pointerId);
      held.set(button,{pointerId:e.pointerId,y:e.clientY,release});
      button.classList.add('held');
      press(true);
    });
    if(drag)on(button,'pointermove',e=>{
      const start=held.get(button);
      if(start?.pointerId===e.pointerId)drag(start.y-e.clientY);
    });
    for(const name of ['pointerup','pointercancel','lostpointercapture'])on(button,name,release);
  }
  function releasePads(){
    for(const {release} of held.values())release();
  }
  function sprint(active){
    move.classList.toggle('sprint',active);
    commands.sprint(active);
  }
  holdPad(move,down=>{
    if(!down)sprint(false);
    commands.move(down);
  },dy=>sprint(dy>28&&reverse.hidden));
  holdPad(jump,commands.jumpPad);
  holdPad(reverse,commands.reverse);

  let active;
  function frame(camera,p,aboard,blocked){
    const selected=aboard?'tram':current;
    if(selected!==active){
      active=selected;
      for(const id in modes)modes[id].setAttribute('aria-pressed',String(id===active));
    }
    if(current==='orbit'&&where.textContent!==views.value)where.textContent=views.value;
    const locked=current==='walk'&&dest.disabled;
    if(picker.disabled!==locked)picker.disabled=locked;
    if(locked&&!locations.hidden)close();
    updateMap(camera,p,current==='walk'&&!blocked&&!locked&&!aboard);
    const redundant=!interact.hidden&&hint.textContent==='E · '+caption.textContent;
    hint.classList.toggle('sr',redundant);
  }
  function setPaused(value){
    close();
    root.classList.toggle('paused',value);
    toggleIcon(pause,value?'Play animation':'Pause animation',value?'play':'pause');
    for(const el of [bar,picker,canvas,radar,interact,jump,move,reverse,cockpit,leave])el.inert=value;
  }
  return {releasePads,where,notify,setPanel,openPlaces,setFullscreen,setPaused,frame,action,pad,timing,marker,leave,settings,views,panel,stats,hint,interact,dest,reverse,
    cockpit(active){toggleIcon(cockpit,active?'Chase':'Cockpit','view')},
    update(mode){
      close();
      current=mode;
      reverse.hidden=true;
      dest.disabled=false;
      hint.setAttribute('aria-live','polite');
      where.textContent=mode==='fly'?'Centre Island tour':'';
      views.hidden=mode!=='orbit';
      views.value='Overview';
      dest.hidden=move.hidden=jump.hidden=mode!=='walk';
      picker.title=mode==='walk'?'Travel to':'Camera views';
      picker.setAttribute('aria-label',picker.title);
      cockpit.hidden=mode!=='fly';
      interact.hidden=true;
    }
  };
}
