import {wuhanGroups,locationIcon,locationLabel,lanParty} from './location-list.js';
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
    if(click)on(b,'click',click);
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
  const heading=options.title!==false&&add(info,'h'+([1,2,3,4,5,6].includes(options.title?.level)?options.title.level:2),'sr','XiaoxiHome - Toronto');
  const stats=add(info,'output'),hint=add(root,'div','hint');
  stats.setAttribute('aria-live','off');
  hint.setAttribute('aria-live','polite');
  const left=add(root,'div','district strip'),right=add(root,'div','corner strip');
  if(hero)button(left,'Exit',()=>hero.querySelector('[data-show-intro]').click(),'exit','exit');
  else button(left,'Hiking Island',()=>commands.view('Hiking Island'),'home','house');
  const picker=button(left,'Camera views',()=>openPlaces(),'picker','map-pin');
  const where=add(picker,'span','where');
  picker.append(glyph('chevron-down'));
  const pause=button(right,'Pause animation',commands.pause,'pause','pause');
  if(options.previewLabels&&options.onTogglePreview){
    const {enter,exit}=options.previewLabels;
    button(right,options.preview?exit:enter,options.onTogglePreview,
      options.preview?'preview active':'preview','flask');
  }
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
  const {updateMap,setMap}=instruments(root,radar,commands);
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
      const items=[...(!panel.hidden?panel:locations).querySelectorAll('button,select,a[href]')].filter(el=>el.offsetWidth&&!el.disabled&&el.tabIndex>=0);
      if(e.target===items[e.shiftKey?0:items.length-1]){
        e.preventDefault();
        items[e.shiftKey?items.length-1:0].focus();
      }
    }
  });
  const defaults={time:'Dusk',res:'Auto',shadows:'Auto',stats:options.stats===true?'On':'Off',aa:'On',fsr:'On'};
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
    ['stats','Performance',['On','Off']],['aa','Anti-aliasing',['On','Off']],['fsr','Upscaling',['On','Off']]
  ]){
    if(key==='time'||key==='res')add(panel,'h3','',key==='time'?'Environment':'Graphics');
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
  add(panel,'h3','','Controls');
  add(panel,'p','','Drag to look around. Wheel or pinch to zoom. G enters Walk. Use WASD or hold Move to run. Hold Space or Jump to keep jumping, E to interact, T to travel. Board at either streetcar door when open. E to exit at a stop. Walk into the pink beacon on the Centre Island runway and interact to join the city tour. Interact again to leave. C switches the flight camera. '+(options.loadWuhan?'':'At Gate 1, E boards a parked jet. ')+'In Niagara follow the Lumi trail to the helipad. Use Interact to board, Cockpit or Chase to switch views, and Leave to return early. When driving, W accelerates, S reverses and Space brakes.');
  let lastClick=0,count=0;
  const credit=add(panel,'a','','xiaoxihome.com');
  credit.href='https://xiaoxihome.com/';
  button(panel,options.credit??'Crafted by Xiaoxi Yu, Claude and ChatGPT',()=>{
    const now=performance.now();
    count=now-lastClick<600?count+1:1;
    lastClick=now;
    if(count===5){count=0;commands.free()}
  });

  // Keep one selection path for keyboard, menu choices and review fixtures.
  const data=add(root,'div');
  data.hidden=true;
  const toronto=Object.keys(places);
  const torontoStops=options.loadWuhan?[...toronto,'Wuhan']:toronto;
  let landmarks=toronto;
  const display=v=>options.loadWuhan&&v==='Airport'?'Pearson Airport':locationLabel(v);
  const views=select(data,'',['Overview','Lake skyline','Spin','TTC loop',...landmarks],v=>commands.view(v));
  add(views,'option','','Custom').disabled=true;
  views.setAttribute('aria-label','Camera views');
  // The hidden selector also supports precise stops in walkthrough tests.
  const names=[...torontoStops,...Object.keys(landings),...Object.keys(yorkLandings),...towerTravel,...Object.keys(commands.stops)];
  const dest=select(data,'',['Travel',...new Set(names)],v=>{
    if(v!=='Travel')commands.travel(v);
    dest.value='Travel';
  });
  dest.setAttribute('aria-label','Teleport');
  const originalViews=[...views.options],originalStops=[...dest.options];
  for(const option of [...originalViews,...originalStops]){
    option.value=option.textContent;
    option.textContent=display(option.value);
  }
  const host=root.closest('.hero__scene');
  const originalLabel=host?.getAttribute('aria-label');
  function region(city){
    close();
    setMap(city);
    const points=city?.places;
    where.lang=city?'zh':'en';
    if(heading)heading.textContent=points?'XiaoxiHome - Wuhan':'XiaoxiHome - Toronto';
    if(originalLabel)host.setAttribute('aria-label',points?'Interactive 3D model of Wuhan':originalLabel);
    landmarks=points?Object.keys(points):toronto;
    views.replaceChildren(...(points?['Overview',...landmarks,'Custom'].map(v=>new Option(display(v),v)):originalViews));
    views.lastElementChild.disabled=true;
    dest.replaceChildren(...(points?['Travel',...landmarks].map(v=>new Option(display(v),v)):originalStops));
    dest.value='Travel';
    list.replaceChildren();
  }
  const tabs=[];
  if(options.loadWuhan){
    locations.classList.add('cities');
    const head=locations.querySelector('.panelHead');
    const row=add(locations,'div','cityTabs');
    head.before(row);
    row.setAttribute('role','tablist');
    row.setAttribute('aria-label','Destinations');
    for(const name of ['Toronto','Wuhan','Mini Game']){
      const index=tabs.length;
      const tab=button(row,name,()=>showCity(index),'cityTab');
      tab.id='isles-city-'+index;
      tab.setAttribute('role','tab');
      tab.setAttribute('aria-controls','isles-places');
      on(tab,'keydown',e=>{
        const n=tabs.length;
        const next={ArrowRight:(index+1)%n,ArrowLeft:(index+n-1)%n,Home:0,End:n-1}[e.key];
        if(next===undefined)return;
        e.preventDefault();
        showCity(next);
      });
      tabs.push(tab);
    }
  }
  const list=add(locations,'div','placeList');
  if(tabs.length){
    list.id='isles-places';
    list.setAttribute('role','tabpanel');
  }
  on(list,'click',e=>{
    const value=e.target.closest('button')?.dataset.place;
    if(!value)return;
    const selected=tabs.findIndex(tab=>tab.getAttribute('aria-selected')==='true');
    close();
    canvas.focus({preventScroll:true});
    if(selected===2)commands.switchCity(value,{walkInWuhan:true});
    else if(tabs.length&&selected!==(landmarks===toronto?0:1))commands.switchCity(value);
    else if(current==='walk')commands.travel(value);
    else commands.view(value);
  });
  function showCity(index){
    const travel=current==='walk',local=index===(landmarks===toronto?0:1);
    tabs.forEach((tab,i)=>{
      tab.tabIndex=i===index?0:-1;
      tab.setAttribute('aria-selected',String(i===index));
    });
    if(tabs.length){
      list.setAttribute('aria-labelledby',tabs[index].id);
      tabs[index].focus({preventScroll:true});
    }
    list.replaceChildren();
    const title=travel||index===2?'Travel to':'Camera views';
    locations.setAttribute('aria-label',title);
    locations.querySelector('strong').textContent=title;
    locations.scrollTop=list.scrollTop=0;
    if(index===2){
      const item=button(list,lanParty.label,null,'choice wideChoice','monitor');
      item.dataset.place=lanParty.place;
      add(item,'span','',lanParty.label);
      return;
    }
    const groups=index?[...wuhanGroups]:[['Landmarks',toronto]];
    if(!travel)groups.unshift(index?['镜头',['Overview']]:['Camera',['Overview','Lake skyline','Spin','TTC loop']]);
    for(const [title,choices] of groups){
      add(list,'h3','',title);
      for(const value of choices){
        const name=display(value);
        const item=button(list,name,null,'choice',locationIcon(value));
        if(choices.length===1)item.classList.add('wideChoice');
        item.dataset.place=value;
        add(item,'span','',name);
        if(local&&!travel&&views.value===value)item.setAttribute('aria-current','true');
      }
    }
  }
  function openPlaces(){
    if(!locations.hidden){close(true);return}
    const travel=current==='walk';
    if(current==='fly'||travel&&dest.disabled)return;
    show(locations,picker);
    showCity(landmarks===toronto?0:1);
  }
  const bar=add(root,'div','bar strip');
  bar.setAttribute('role','group');
  bar.setAttribute('aria-label','Explore mode');
  const modes={};
  for(const [id,label,icon] of [['orbit','Orbit','orbit'],['walk','Walk','footprints']]){
    const el=button(bar,label,()=>{
      if(el.getAttribute('aria-pressed')==='true'&&id!=='orbit'){
        canvas.focus({preventScroll:true});
        return;
      }
      if(id==='orbit')commands.view('Overview');
      else commands.mode(id,true,true);
    },id,icon);
    el.setAttribute('aria-label',label);
    add(el,'span','',label);
    modes[id]=el;
  }
  const interact=button(root,'Interact',commands.interact,'offer','hand');
  const caption=add(interact,'span');
  function action(text){
    if(caption.textContent===text)return;
    caption.textContent=text;
    if(text==='Interact')interact.removeAttribute('title');
    else interact.title=text;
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
  function holdPad(button,press){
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
      held.set(button,{pointerId:e.pointerId,release});
      button.classList.add('held');
      press(true);
    });
    for(const name of ['pointerup','pointercancel','lostpointercapture'])on(button,name,release);
  }
  function releasePads(){
    for(const {release} of held.values())release();
  }
  holdPad(move,commands.move);
  holdPad(jump,commands.jumpPad);
  holdPad(reverse,commands.reverse);

  let active;
  function frame(camera,p,aboard,blocked){
    const selected=aboard?'tram':current;
    if(selected!==active){
      active=selected;
      for(const id in modes)modes[id].setAttribute('aria-pressed',String(id===active));
    }
    if(current==='orbit'&&where.textContent!==display(views.value))where.textContent=display(views.value);
    const locked=current==='walk'&&dest.disabled;
    if(picker.disabled!==locked)picker.disabled=locked;
    if(locked&&!locations.hidden)close();
    updateMap(camera,p,current==='walk'&&!blocked&&!locked&&!aboard);
    if(current!=='walk'&&hint.dataset.power)delete hint.dataset.power;
    const redundant=!interact.hidden&&hint.textContent==='E · '+caption.textContent;
    hint.classList.toggle('sr',redundant);
  }
  function setPaused(value){
    close();
    root.classList.toggle('paused',value);
    toggleIcon(pause,value?'Play animation':'Pause animation',value?'play':'pause');
    for(const el of [bar,picker,canvas,radar,interact,jump,move,reverse,cockpit,leave])el.inert=value;
  }
  return {display,region,releasePads,where,notify,setPanel,openPlaces,setFullscreen,setPaused,frame,action,pad,timing,marker,leave,settings,views,panel,stats,hint,interact,dest,reverse,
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
