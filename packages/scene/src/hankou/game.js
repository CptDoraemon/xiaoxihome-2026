import css from './game.css?raw';
import {match,weapons,firearm,scoped,pistol} from './match.js';
import {blocks,zone} from './yard.js';
import {arena} from './render.js';

const {abs,hypot,atan2,sin,cos,min,max}=Math;
const clamp=(x,a,b)=>min(b,max(a,x));
const pad=n=>String(n).padStart(2,'0');
const rooms=[['01','新手练习',.68],['02','网吧混战',1],['03','高手专房',1.42]];
const controls='WASD 移动 · 鼠标瞄准 · 左键射击 · 右键开镜 · R 换弹 · 1–4 换武器 · B 购买 · Shift 静步 · Ctrl 蹲下 · 空格跳跃 · Tab 战绩 · Esc 暂停';
export function openGame(api){
  const {shadow,T,renderer,quit}=api;
  const life=new AbortController();
  const on=(el,type,fn,opts={})=>el.addEventListener(type,fn,{...opts,signal:life.signal});
  const touch=api.touch??(matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1);
  shadow.innerHTML=`<style>${css}</style><main class="${touch?'touch':''}">
    <div id="play" tabindex="0" aria-label="汉口行动"></div>
    <div id="hud" hidden>
      <div id="scope" hidden></div><div id="shade"></div><div id="blind"></div><div id="bearing" hidden></div><div id="radio"></div>
      <div id="radar"><canvas width="200" height="200"></canvas><span></span></div>
      <div class="card" id="score"><b></b><time></time><strong class="red"></strong></div>
      <div class="card" id="health"></div><div class="card" id="ammo"></div>
      <div id="cross"></div><div id="feed"></div><div id="weapons"></div>
      <div class="card" id="notice"></div><div class="card" id="board" hidden></div>
      <button id="buy">购买 B</button><button id="pause">暂停</button>
      <div id="touch"><div id="stick"><i></i></div>
      ${[['fire','射击'],['jump','跳'],['crouch','蹲'],['reload','换弹'],['cycle','切枪'],['scope','开镜']].map(([key,text])=>'<button data-k="'+key+'">'+text+'</button>').join('')}</div>
    </div><aside><article></article></aside>
  </main>`;
  const $=q=>shadow.querySelector(q),play=$('#play'),panel=$('aside'),card=$('article'),hud=$('#hud');
  const world=arena(api);
  const profileKey='xh.hankou.v1';
  let profile={};
  try{profile=JSON.parse(localStorage.getItem(profileKey))||{}}catch{}
  const clean=name=>String(name||'').replace(/[^\p{L}\p{N}_ ·-]/gu,'').trim().slice(0,10)||'我';
  let nickname=clean(profile.name),sensitivity=clamp(Number(profile.speed)||100,40,180);
  let games=Number(profile.games)||0,best=Number(profile.best)||0;
  function saveProfile(){
    try{localStorage.setItem(profileKey,JSON.stringify({name:nickname,speed:sensitivity,games,best}))}catch{}
  }
  function settings(){
    page('settings','<small>唐人网吧　/　个人设置</small><h3>玩家档案</h3><label>昵称<input maxlength="10" id="nick"></label><label>瞄准灵敏度 <output></output><input type="range" min="40" max="180" id="speed"></label><p>本机完成 '+games+' 局 · 最高 '+best+' 连杀</p>'+btn('save','保存并返回','primary'));
    $('#nick').value=nickname;
    $('#speed').value=sensitivity;
    const show=()=>{$('output').textContent=$('#speed').value+'%'};
    $('#speed').oninput=show;show();
  }
  let m,room=1,side=0,state='menu',hint='',ttl=0,audio=null,disposed=false,locked=false,elapsed=0;
  const key=new Set(),input={},drag=new Map(),radar=$('#radar canvas').getContext('2d');
  function sound(hz,duration,gain,type='triangle'){
    if(!audio||audio.state!=='running')return;
    const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
    o.type=type;o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(hz*.2,t+duration);
    g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    o.connect(g).connect(audio.destination);o.start();o.stop(t+duration);
  }
  function emit(type,b){
    if(type==='shot'){
      const hz=[240,196,127,161,83,110,405,0,136,290,103][b.gun];
      sound(hz,scoped(b.gun)?.23:.12,(b.id?.015:.075)*(b.gun===9?.25:1),'sawtooth');
      if(!b.id)sound(hz*4,.032,.034,'square');
    }
    if(type==='break')sound(b.kind==='glass'?2240:155,.15,.034,'square');
    if(type==='flash')sound(1340,.32,.034);
    if(type==='impact')sound(b.kind==='crate'?166:740,.054,.015);
    if(type==='boom')sound(76,.4,.118,'square');
    if(type==='kill'){
      sound(b.head?1320:970,.19,.065);
      message((b.head?'爆头！':'击杀！')+(b.streak>1?' · '+b.streak+' 连杀':'')+'  +¥600');
    }
    if(type==='reload')sound(622,.124,.036,'square');
    world.effect(type,b);
  }
  function clear(){
    key.clear();drag.clear();
    Object.assign(input,{fire:false,tap:false,f:0,r:0,jump:false,crouch:false});
    $('#stick i').style.transform='';
    $('#board').hidden=true;
  }
  function unlock(){
    if(document.pointerLockElement===play||shadow.pointerLockElement===play)document.exitPointerLock();
    locked=false;
  }
  function lock(){
    if(!touch&&play.requestPointerLock&&!locked&&!input.fallback){
      try{play.requestPointerLock()?.catch(()=>{input.fallback=true})}catch{input.fallback=true}
    }
  }
  function message(text){hint=text;ttl=2}
  function page(name,html){
    state=name;clear();unlock();
    panel.hidden=false;hud.hidden=true;
    card.innerHTML=html;panel.scrollTop=0;
    card.querySelector(name==='shop'?'[data-id=resume]':'button:not(:disabled)')?.focus({preventScroll:true});
  }
  const btn=(id,label,c='')=>'<button class="'+c+'" data-id="'+id+'">'+label+'</button>';
  const instructions=touch?'左边移动 · 右侧滑动瞄准 · 按住射击可拖动 · 点选武器 · 狙击枪可开镜':controls;
  function menu(){
    page('menu',`<small>HANKOU   /   LAN   2006</small><h2>汉口行动</h2>
      <p>江城货场　 /　 5 对 5　 /　 团队死斗</p>
      <div class="stack">${btn('rooms','搜索局域网房间　 →','primary')}${btn('settings','玩家档案　·　'+nickname)}${btn('help','操作与规则')}${btn('quit','退出到桌面','back')}</div>`);
  }
  function roomsList(){
    page('rooms','<small>唐人网吧　 /　 LAN</small><h3>选择房间</h3><p>本地模拟局域网 · 每场 9 名电脑玩家</p><div class="stack">'+rooms.map(([n,text],i)=>btn('room'+i,n+'　'+text+'<span>江城货场　9/10 · '+[8,12,16][i]+' ms</span>')).join('')+btn('menu','返回','back')+'</div>');
  }
  function teams(){
    page('teams','<small>江城货场　 /　 '+rooms[room][1]+'</small><h3>选择阵营</h3><p>五分钟内，击杀数高的一方获胜。阵亡后 3 秒复活。</p><div class="grid">'+btn('blue','<b>蓝队</b> · 西站车场')+btn('red','<strong class="red">红队</strong> · 东装卸区')+btn('rooms','返回','back')+'</div>');
  }
  function help(){
    page('help','<h3>如何游玩</h3><p>'+instructions+'</p><hr><p>开局 ¥3200，击杀 +600，阵亡 +300，每 20 秒 +400。复活后 12 秒内或等待复活时可购买，主武器本局保留。出生保护 1.8 秒，射击后解除。</p><p>移动时精度降低，停步、蹲下后射击更稳。队友头顶有青色标记。</p>'+btn(m?'pause':'menu','返回'));
  }
  function table(){
    return '<table><tr><th>玩家</th><th>击杀</th><th>阵亡</th></tr>'+m.players.slice().sort((a,b)=>a.team-b.team||b.kills-a.kills).map(a=>'<tr class="'+(a.team?'red':'blue')+'"><td>'+a.name+'</td><td>'+a.kills+'</td><td>'+a.deaths+'</td></tr>').join('')+'</table>';
  }
  function pause(){
    if(state!=='play')return;
    page('pause','<h3>暂停</h3><p>'+instructions+'</p><div class="grid">'+btn('resume','继续游戏','primary')+btn('buy','购买装备')+btn('board','查看战绩')+btn('restart','重新开始')+btn('menu','离开房间')+btn('quit','退出到桌面','back')+'</div>');
  }
  function shop(){
    const a=m.me;
    if(!a.dead&&a.age>12){
      if(state==='play')message('下次复活时可购买');
      else page('later','<h3>购买时间已过</h3><p>下次复活时可购买。</p>'+btn('resume','继续游戏'));
      return;
    }
    page('shop','<div class="top"><h3>购买装备</h3><strong class="gold">¥ '+a.money+'</strong></div><p>主副武器各一把，本局保留。投掷物只能带一枚，购买会替换。防具每次复活重置。散布越小越准。</p><div class="grid">'+weapons.filter(w=>w.cost).map(w=>{
      const owned=m.owned(w.id);
      const info=firearm(w.id)?(pistol(w.id)?'副':'主')+'  伤害'+w.damage+(w.id===5?'×9':'')+'  '+Math.round(60/w.interval)+'发/分  散布'+Math.round(w.spread*1000):
        ({7:'范围伤害',11:'遮挡视线 7 秒',12:'短暂致盲',13:'护甲补至 150',14:'抵挡一次爆头'})[w.id];
      return '<button data-id="gun'+w.id+'" '+(owned||a.money<w.cost?'disabled':'')+'>'+w.name+'<span>'+(owned?'已装备':'¥'+w.cost)+'</span><small>'+info+'</small></button>';
    }).join('')+'</div><hr>'+btn('resume',a.age||a.dead?'返回战场':'进入战场','primary'));
    for(const button of card.querySelectorAll('[data-id^=gun]')){
      const id=Number(button.dataset.id.slice(3));
      if(id<13)button.prepend(world.preview(id));
    }
    dirty=true;
  }
  function start(team){
    side=team;
    dirty=true;m=match({team,emit,nickname,difficulty:rooms[room][2]});
    ttl=elapsed=0;shop();
  }
  function resume(){
    clear();state='play';hud.hidden=false;panel.hidden=true;renderHud();
    play.focus({preventScroll:true});
    if(!audio&&window.AudioContext)try{audio=new AudioContext()}catch{}
    audio?.resume().catch(()=>{});
    lock();
  }
  function over(){
    const [a,b]=m.score,p=m.me;
    const mvp=[...m.players].sort((a,b)=>b.kills-a.kills||a.deaths-b.deaths)[0];
    games++;best=max(best,p.best);saveProfile();
    const stats='<p>MVP　'+mvp.name+'　·　'+mvp.kills+' 击杀<br>命中 '+Math.round(100*p.hits/(p.shots||1))+'%　爆头 '+Math.round(100*p.heads/(p.kills||1))+'%　最高 '+p.best+' 连杀</p>';
    page('over','<small>江城货场　 /　 终场</small><h3>'+(a===b?'平局':m.score[side]>m.score[1-side]?'胜利':'惜败')+'　<b>'+a+'</b> ∶ <span class="red">'+b+'</span></h3>'+stats+table()+'<hr><div class="grid">'+btn('restart','再来一局','primary')+btn('menu','离开房间')+'</div>');
  }
  on(card,'click',e=>{
    const id=e.target.closest('button')?.dataset.id;
    if(!id)return;
    if(/^room[0-2]$/.test(id)){room=+id.at(-1);teams();return}
    if(id.startsWith('gun')){m.buy(Number(id.slice(3)));shop();return}
    const actions={settings,save(){nickname=clean($('#nick').value);sensitivity=Number($('#speed').value);saveProfile();menu()},rooms:roomsList,menu(){m=null;dirty=true;menu()},help,quit,blue:()=>start(0),red:()=>start(1),restart:()=>start(side),resume,buy:shop,
      board:()=>page('board',table()+btn('pause','返回')),pause(){state='play';pause()}};
    actions[id]?.();
  });
  on($('#pause'),'click',pause);on($('#buy'),'click',shop);
  function cycle(step=1){
    const a=m.me,list=[a.primary,a.sidearm,6,a.grenades?a.utility:null].filter(x=>x!==null);
    m.equip(list[(list.indexOf(a.gun)+step+list.length)%list.length]);
  }
  function scope(){if(scoped(m.me.gun)&&!m.me.dead&&!m.me.reload)m.me.zoom=!m.me.zoom}
  function look(dx,dy){
    if(m.me.dead)return;
    const a=m.me,k=(a.zoom?.0013:.0031)*(touch?1.55:1)*sensitivity/100;
    a.yaw-=dx*k;a.pitch=clamp(a.pitch-dy*k,-1.4,1.4);
  }
  // Locked motion is unbounded. Without lock, track mouse hover inside the arena.
  on(play,'mousedown',e=>{if(e.button===1)e.preventDefault()});
  on(document,'pointerlockchange',()=>{
    const now=document.pointerLockElement===play||shadow.pointerLockElement===play;
    if(locked&&!now&&state==='play')pause();
    if(now&&state!=='play'){unlock();return}
    locked=now;
  });
  on(document,'pointerlockerror',()=>{input.fallback=true});
  on(document,'mousemove',e=>{if(locked&&state==='play')look(e.movementX,e.movementY)});
  on(window,'blur',pause);
  on(document,'visibilitychange',()=>{if(document.hidden)pause()});
  on(play,'contextmenu',e=>e.preventDefault());
  on(play,'wheel',e=>{if(state==='play'){e.preventDefault();cycle(e.deltaY>0?1:-1)}},{passive:false});
  on(window,'keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey&&!['ControlLeft','KeyW','KeyA','KeyS','KeyD','Space'].includes(e.code))return;
    if(e.code==='Escape'){
      e.preventDefault();
      if(!e.repeat){if(state==='play')pause();else if(state==='shop'||state==='pause')resume();else if(state==='menu')quit();else{m=null;menu()}}
      return;
    }
    if(state!=='play'||e.code==='F5'||e.code==='F12')return;
    e.preventDefault();
    if(e.repeat)return;
    key.add(e.code);
    if(e.code==='KeyB')shop();
    if(e.code==='KeyR')m.reload();
    if(e.code==='Space')input.jump=true;
    if(e.code==='Tab'){$('#board').innerHTML=table();$('#board').hidden=false}
    if(e.code.startsWith('Digit'))m.equip([null,m.me.primary??m.me.sidearm,m.me.sidearm,6,m.me.utility][Number(e.code.at(-1))]);
  });
  on(window,'keyup',e=>{key.delete(e.code);if(e.code==='Tab')$('#board').hidden=true});
  on($('#weapons'),'click',e=>{
    const id=e.target.closest('[data-gun]')?.dataset.gun;
    if(id!==undefined&&state==='play')m.equip(Number(id));
  });
  on(shadow,'pointerdown',e=>{
    if(state!=='play')return;
    const el=e.target.closest('[data-k],#stick,#play');
    if(!el)return;
    const k=el.dataset.k||el.id;
    e.preventDefault();
    if(e.pointerType==='mouse'&&e.button===2){scope();return}
    if(k==='play'&&e.pointerType==='mouse')lock();
    if(!locked)try{el.setPointerCapture(e.pointerId)}catch{}
    drag.set(e.pointerId,{k,x:e.clientX,y:e.clientY});
    if(k==='fire'||k==='play'&&e.pointerType==='mouse'&&e.button===0)input.tap=input.fire=true;
    if(k==='cycle')cycle();
    if(k==='scope')scope();
    if(k==='reload')m.reload();
    if(k==='jump')input.jump=true;
    if(k==='crouch')input.crouch=!input.crouch;
  });
  on(shadow,'pointermove',e=>{
    const d=drag.get(e.pointerId);
    if(locked||state!=='play')return;
    if(e.pointerType==='mouse'&&d?.k!=='stick'){
      if(e.target===play)look(e.movementX,e.movementY);
      return;
    }
    if(!d)return;
    if(d.k==='stick'){
      const x=e.clientX-d.x,y=e.clientY-d.y;
      const length=hypot(x,y),scale=clamp((length-4)/32,0,1)/max(1,length);
      input.r=x*scale;input.f=-y*scale;
      $('#stick i').style.transform='translate('+input.r*32+'px,'+-input.f*32+'px)';
    }else if(d.k==='play'||d.k==='fire'){
      look(e.clientX-d.x,e.clientY-d.y);d.x=e.clientX;d.y=e.clientY;
    }
  });
  function up(e){
    const d=drag.get(e.pointerId);
    if(d?.k==='stick'){input.f=input.r=0;$('#stick i').style.transform=''}
    if(d?.k==='fire'||e.pointerType==='mouse'&&e.button===0)input.fire=false;
    drag.delete(e.pointerId);
  }
  on(shadow,'lostpointercapture',e=>{if(e.pointerType!=='mouse')up(e)});
  on(window,'pointerup',up);on(window,'pointercancel',up);
  function assist(dt){
    const a=m.me;
    if(!touch||a.blind>.12||!(input.fire||input.tap)||a.dead)return;
    let best=.139,dx=0,dy=0;
    for(const b of m.players){
      if(!b.hp||b.team===a.team)continue;
      const x=a.x-b.x,z=a.z-b.z,r=hypot(x,z),offset=atan2(x,z)-a.yaw;
      const h=atan2(sin(offset),cos(offset)),v=atan2(b.y-a.y-.21,r)-a.pitch;
      const error=hypot(h,v);
      if(error<best&&m.canSee(a,b)){dx=h;dy=v;best=error}
    }
    a.yaw+=dx*min(1,dt*6);a.pitch+=dy*min(1,dt*6);
  }
  function map(){
    const a=m.view,c=radar;
    c.fillStyle='#071829eb';c.fillRect(0,0,200,200);c.save();
    c.translate(100,100);c.scale(3.15,3.15);c.translate(-a.x,-a.z);
    for(const b of blocks){
      c.fillStyle=b.kind==='deck'?'#ffd2586e':b.kind==='hall'||b.kind==='wall'?'#cddfec':'#66859a';
      c.fillRect(b.l,b.n,b.w,b.d);
    }
    for(const b of m.players)if(b.team===a.team&&b.hp&&b!==a){
      c.fillStyle='#64eaff';c.beginPath();c.arc(b.x,b.z,1.2,0,Math.PI*2);c.fill();
    }
    c.translate(a.x,a.z);c.rotate(-a.yaw);c.fillStyle='#ffdf62';c.beginPath();
    c.moveTo(0,-3.3);c.lineTo(2,2);c.lineTo(0,1);c.lineTo(-2,2);c.fill();c.restore();
    $('#radar span').textContent=zone(a.x,a.z);
  }
  function renderHud(){
    const a=m.me,w=weapons[a.gun],s=Math.ceil(m.remaining);
    $('#score b').textContent=pad(m.score[0]);$('#score strong').textContent=pad(m.score[1]);
    $('time').textContent=pad(Math.floor(s/60))+':'+pad(s%60);
    $('#health').innerHTML='<b>✚ '+a.hp+'</b><span>⬟ '+a.armor+(a.helmet?' ⛑':'')+'</span><span class="gold">¥ '+a.money+'</span>';
    $('#ammo').hidden=!!a.dead;
    $('#ammo').innerHTML=(firearm(a.gun)?a.ammo[a.gun]+' / '+a.reserve[a.gun]:'')+' <b>'+w.name+'</b>';
    $('#feed').innerHTML=m.feed.filter(f=>f.ttl>0).map(f=>'<div><span class="'+(f.team?'red':'blue')+'">'+f.from+'</span> '+(f.head?'◎':'›')+' '+f.to+'</div>').join('');
    $('#notice').textContent=a.dead?(m.view!==a?'观战 '+m.view.name:a.killer.name+' · '+a.killer.weapon+' · 剩余 '+a.killer.hp+' HP')+'　'+Math.ceil(a.dead)+'s':a.reload?'换弹中…':ttl>0?hint:a.shield?'出生保护':'';
    $('[data-k=crouch]').setAttribute('aria-pressed',String(!!input.crouch));
    const loadout=[a.primary,a.sidearm,6,a.grenades?a.utility:null];
    const slots=$('#weapons'),stamp=loadout.join(',')+'/'+a.gun;
    if(slots.dataset.loadout!==stamp){
      slots.dataset.loadout=stamp;
      slots.innerHTML=loadout.map((id,i)=>id===null?'':'<button data-gun="'+id+'" class="'+(id===a.gun?'gold':'')+'">'+(touch?'':(i+1)+'　')+weapons[id].name+'</button>').join('');
    }
    $('#buy').hidden=!a.dead&&a.age>12;
    $('[data-k=scope]').hidden=!scoped(a.gun);
    const call=m.players.find(p=>p.team===a.team&&p.id&&p.hp&&p.target?.hp);
    const round=300-m.remaining;
    $('#radio').textContent=round<5?'[局域网] '+nickname+' 加入了'+(side?'红队':'蓝队'):
      round%19<3&&call?'[队伍] '+call.name+'：'+zone(call.x,call.z)+'有人！':
      round%47>44?'[网吧] 网管加两块：老板，来瓶汽水！':'';
    $('#scope').hidden=!a.zoom;
    map();
  }
  const backdrop={me:{x:-15,y:.72,z:-1.4,yaw:-.937,pitch:.045,kick:0,dead:1},players:[],bombs:[]};
  let dirty=true,width=0,height=0;
  function tick(delta){
    const canvas=renderer.domElement;
    if(width!==canvas.width||height!==canvas.height){dirty=true;width=canvas.width;height=canvas.height}
    if(state!=='play'){
      if(dirty){world.draw(m||backdrop,0);dirty=false}
      return;
    }
    const down=k=>Number(key.has(k));
    let dt=min(.25,delta);
    ttl-=dt;elapsed+=dt;
    assist(dt);
    const frame={f:input.f+down('KeyW')-down('KeyS'),r:input.r+down('KeyD')-down('KeyA'),
      slow:key.has('ShiftLeft'),jump:input.jump,crouch:input.crouch||key.has('ControlLeft')||key.has('KeyC'),fire:input.fire||input.tap};
    while(dt>1e-8){
      const h=min(dt,1/60);
      m.step(h,frame);dt-=h;frame.jump=false;
    }
    input.jump=input.tap=false;
    if(m.ended){over();return}
    world.draw(m,delta);
    $('#shade').style.opacity=max(m.hurt*2.6,m.me.dead?.48:0);
    $('#blind').style.opacity=min(api.reduced.matches?.4:.93,m.view.blind);
    $('#bearing').hidden=!m.hurt||!!m.me.dead;
    if(m.hurt)$('#bearing').style.rotate=(m.me.yaw-m.me.source)+'rad';
    $('#cross').dataset.marker=m.hit?m.me.marker:'';
    $('#cross').hidden=!!m.me.dead;
    $('#cross').classList.toggle('hit',!!m.hit);
    if(elapsed>=.09||dirty){renderHud();elapsed=0;dirty=false}
  }
  menu();
  return {tick,pause,dispose(){
    if(disposed)return;
    disposed=true;life.abort();unlock();clear();audio?.close().catch(()=>{});world.dispose();
  }};
}
