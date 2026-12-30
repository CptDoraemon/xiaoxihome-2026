import {starts,blocks,props,ray,trace,clear,move,floor} from './yard.js';

export const respawnSeconds=3;

// Prefer falling backwards, but turn away from crates and catwalk edges.
function fallTurn(b){
  const y=floor(b.x,b.z,b.y);
  for(const angle of [0,.68,-.68,1.36,-1.36,2.04,-2.04,PI]){
    let free=true;
    for(const d of [.55,1.12,1.72]){
      const x=b.x+sin(b.yaw+angle)*d,z=b.z+cos(b.yaw+angle)*d;
      if(Math.abs(floor(x,z,y)-y)>.2||!clear(x,z,y,.32,.62)){free=false;break}
    }
    if(free)return angle;
  }
  return 0;
}

export const weapons=[
  ['手枪',0,12,28,.21,1.25,.011],
  ['微冲',1300,30,20,.076,1.75,.021],
  ['AK',2700,30,36,.104,2.15,.011],
  ['M4',3100,30,31,.091,1.92,.008],
  ['AWP',4750,5,130,1.26,2.9,.003],
  ['霰弹枪',1800,8,17,.81,2.31,.087],
  ['匕首',0,1,68,.41,0,0],
  ['手雷',300,1,120,.8,0,0],
  ['重型手枪',700,7,52,.36,1.56,.009],
  ['消音手枪',600,15,24,.174,1.37,.007],
  ['轻狙',2350,10,76,.73,2.1,.004],
  ['烟雾弹',250,1,0,.8,0,0],
  ['闪光弹',200,1,0,.8,0,0],
  ['防弹衣',450,0,0,0,0,0],
  ['头盔',350,0,0,0,0,0]
].map(([name,cost,mag,damage,interval,reload,spread],id)=>({name,cost,mag,damage,interval,reload,spread,id}));
export const throwable=id=>id===7||id===11||id===12;
export const scoped=id=>id===4||id===10;
export const pistol=id=>id===0||id===8||id===9;
export const firearm=id=>id<6||id>=8&&id<=10;
const kick=[.028,.016,.038,.022,.087,.072,0,0,.055,.018,.061];
const recovery=[.23,.18,.19,.21,.16,.19,0,0,.19,.21,.18];
const {sin,cos,hypot,atan2,abs,PI}=Math;
const names=['我','网管加两块','隔壁机子','江城小虾','蓝调','我是来练枪的','热干面不加葱','东湖夜猫','武汉第一狙','QQ糖'];
const height=a=>a.crouch?1.06:1.61;
const range=(a,b)=>hypot(a.x-b.x,a.z-b.z);
export function visible(a,b){
  const dy=b.y+height(b)-a.y-height(a),dx=b.x-a.x,dz=b.z-a.z;
  return trace(a.x,a.y+height(a),a.z,dx,dy,dz,1)>=.999;
}
// One shared walkable grid, with routes refreshed only on bot decisions.
function routes(){
  const nodes=new Map();
  for(let x=-47;x<=47;x++)for(let z=-33;z<=33;z++){
    if(!clear(x,z,0,.48)||blocks.some(b=>b.kind==='stair'&&abs(x-b.x)<2&&z>=b.n-.5&&z<b.s+.5))continue;
    nodes.set(x*100+z,{x,z,edges:[]});
  }
  for(const [k,a] of nodes)for(const offset of [1,-1,100,-100]){
    const b=nodes.get(k+offset);
    if(b&&clear((a.x+b.x)/2,(a.z+b.z)/2,0,.41))a.edges.push(b);
  }
  function closest(a){
    if(a.y>3.4&&Math.abs(a.z+14)<1.6)return deck[Math.min(36,Math.max(0,Math.round(a.x)+18))];
    const exact=nodes.get(Math.round(a.x)*100+Math.round(a.z));
    if(exact)return exact;
    let best=Infinity,found;
    for(const p of nodes.values()){
      const d=(a.x-p.x)**2+(a.z-p.z)**2;
      if(d<best){best=d;found=p}
    }
    return found;
  }
  // Link each foot of the staircase to the catwalk, keeping the deck
  // and the floor underneath it as distinct navigable surfaces.
  const deck=[];
  for(let x=-18;x<=18;x++){
    const next={x,z:-14,edges:[],upper:true};
    if(deck.length){next.edges.push(deck.at(-1));deck.at(-1).edges.push(next)}
    deck.push(next);
  }
  for(const end of [deck[0],deck.at(-1)]){
    let prev=end;
    for(let z=-13;z<=-4;z++){
      const next=z===-4?nodes.get(end.x*100+z):{x:end.x,z,edges:[],upper:true};
      prev.edges.push(next);next.edges.push(prev);
      prev=next;
    }
  }
  let tag=0;
  return (a,b,cover=false)=>{
    const start=closest(a),goal=cover?null:b.upper?deck[18]:closest(b),q=[start];
    start.prev=null;start.tag=++tag;
    for(let i=0;i<q.length;i++){
      const v=q[i];
      // Limit cover searches to a short, reachable retreat on this floor.
      if(cover&&i>95)break;
      if(cover?(v!==start&&!v.upper&&range(a,v)<5.5&&!visible(b,{x:v.x,z:v.z,y:0})):v===goal){
        const path=[];
        for(let n=v;n.prev;n=n.prev)path.push(n);
        return path;
      }
      for(const n of v.edges)if(n.tag!==tag){n.tag=tag;n.prev=v;q.push(n)}
    }
    return [];
  };
}
export function match({team=0,difficulty=1,random=Math.random,emit=()=>{},duration=300,nickname}={}){
  const route=routes(),score=[0,0],bombs=[],feed=[],smoke=[],broken=new Set();
  const players=names.map((name,id)=>({id,name:!id&&nickname?nickname:name,team:id<5?team:1-team,kills:0,deaths:0,
    shots:0,hits:0,heads:0,streak:0,best:0,sidearm:0,utility:7,money:3200,primary:id?[1,2,10,5,3][id%5]:null,grenades:id?0:1,dead:0}));
  const me=players[0];
  let remaining=duration,hit=0,hurt=0,income=20,ended=false;
  function spawn(a,first=false){
    const candidates=[];
    for(let i=0;i<(first?1:3);i++){
      const [u,v]=starts[a.team*3+i];
      for(const [dx,dz] of [[0,0],[0,2],[0,-2],[1.55,1.55],[1.55,-1.55],[-1,1],[-1,-1]]){
        const p={x:u+(a.team?-dx:dx),y:0,z:v+dz};
        if(!clear(p.x,p.z))continue;
        let value=first&&!a.id?-Math.abs(dx)-Math.abs(dz):random()*2;
        for(const b of players)if(b!==a&&b.hp>0){
          const d=range(p,b);
          if(d<1.1)value-=1000;
          if(b.team!==a.team){
            value+=Math.min(21,d);
            if(visible(b,p))value-=100;
          }
        }
        candidates.push({...p,value});
      }
    }
    const best=candidates.sort((a,b)=>b.value-a.value)[0];
    Object.assign(a,{x:best.x,z:best.z,y:0,vy:0,hp:100,armor:a.vestNext?150:75,helmet:!!a.helmetNext,vestNext:false,helmetNext:false,blind:0,noise:0,cover:null,settle:0,landing:0,streak:0,draw:0,dead:0,turn:0,shield:1.8,grounded:true,
      yaw:a.team?PI/2:-PI/2,pitch:0,crouch:false,moving:false,gun:a.primary??0,ammo:weapons.map(w=>w.mag),
      reserve:weapons.map(w=>3*w.mag),reload:0,cool:0,kick:0,zoom:false,flash:0,think:random()*.29,
      lastSeen:null,route:[],target:null,wait:.47,refresh:0,lane:[0,-24,0,14,28][a.id%5],age:0});
    if(!a.id){hurt=hit=0;emit('spawn')}
  }
  players.forEach(a=>spawn(a,true));
  function equip(id){
    if(!weapons[id])return;
    if(me.dead||ended||!(id===me.sidearm||id===6||id===me.utility&&me.grenades||id===me.primary))return;
    me.gun=id;me.draw=.21;me.kick=0;me.zoom=false;me.cool=Math.max(.21,me.cool);
  }
  function owned(id){
    return id===me.primary||id===me.sidearm||id===me.utility&&!!me.grenades||
      id===13&&(me.dead?me.vestNext:me.armor>=150)||id===14&&(me.dead?me.helmetNext:me.helmet);
  }
  function buy(id){
    const w=weapons[id];
    if(!w||ended||me.age>12&&!me.dead||!w.cost||me.money<w.cost||owned(id))return false;
    me.money-=w.cost;
    if(id===13){
      if(me.dead)me.vestNext=true;
      else me.armor=150;
      return true;
    }
    if(id===14){
      if(me.dead)me.helmetNext=true;
      else me.helmet=true;
      return true;
    }
    if(throwable(id)){me.grenades=1;me.utility=id}
    else if(pistol(id))me.sidearm=id;
    else me.primary=id;
    equip(id);
    return true;
  }
  function damage(a,b,power,head=false,impact=null){
    if(a.team===b.team||b.hp<=0||b.shield>0)return;
    if(head&&b.helmet){power=Math.ceil(power*.38);b.helmet=false}
    const absorb=Math.min(b.armor,Math.round(power*.22));
    b.armor-=absorb;
    b.hp=Math.max(0,b.hp-power+absorb);
    if(b.id)emit('blood',impact??{x:b.x,y:b.y+1.2,z:b.z});
    if(!a.id){hit=.16;me.marker=head?'head':'body'}
    if(!b.id){hurt=.31;me.source=atan2(b.x-a.x,b.z-a.z)}
    if(b.hp)return;
    a.streak++;a.best=Math.max(a.best,a.streak);
    if(head)a.heads++;
    b.killer={name:a.name,hp:a.hp,weapon:weapons[impact?a.gun:7].name};
    b.turn=fallTurn(b);b.dead=respawnSeconds;b.deaths++;b.zoom=false;
    b.money+=300;a.kills++;a.money+=600;score[a.team]++;
    feed.unshift({from:a.name,to:b.name,team:a.team,head,ttl:4});
    feed.length=Math.min(3,feed.length);
    if(!a.id){me.marker='kill';emit('kill',{head,streak:a.streak})}
    if(!b.id)emit('dead');
  }
  function reload(a=me){
    const w=weapons[a.gun];
    if(firearm(a.gun)&&!a.dead&&!a.reload&&a.ammo[a.gun]<w.mag&&a.reserve[a.gun]){
      a.reload=w.reload;a.coverSearched=false;a.zoom=false;
      if(!a.id)emit('reload');
    }
  }
  function fire(a){
    if(a.cool>0||a.reload||a.dead)return;
    const id=a.gun,w=weapons[id];
    if(firearm(id)&&!a.ammo[id]){
      if(a.reserve[id])reload(a);
      else a.gun=pistol(id)?6:a.sidearm;
      return;
    }
    a.cool=w.interval;a.shield=0;
    const x=a.x,y=a.y+height(a),z=a.z;
    if(throwable(id)){
      const h=a.pitch+.29;
      bombs.push({a,id,x,y,z,vx:-sin(a.yaw)*cos(h)*19,vy:sin(h)*19,vz:-cos(a.yaw)*cos(h)*19,t:1.65});
      a.grenades--;equip(a.primary??a.sidearm);emit('throw');return;
    }
    let connected=false;
    if(id!==6){a.shots++;a.ammo[id]--;a.flash=.058}
    a.noise=id===9?.08:.45;
    if(range(a,me)<42)emit('shot',a);
    const spread=w.spread*(a.crouch?.68:1)+(a.moving?(a.crouch?.007:id===1?.012:pistol(id)?.016:scoped(id)?.045:.024):0)+(a.grounded?0:.063)+a.kick*.3+(scoped(id)&&!a.zoom&&!a.id?.063:0)+(a.id?.044/difficulty:0);
    for(let i=0;i<(id===5?9:1);i++){
      const yaw=a.yaw+(random()-.5)*spread*2,pitch=a.pitch+(random()-.5)*spread*2+a.kick;
      const dx=-sin(yaw)*cos(pitch),dy=sin(pitch),dz=-cos(yaw)*cos(pitch);
      let best=trace(x,y,z,dx,dy,dz,id===6?2.18:120),target,head;
      for(const b of players){
        if(b===a||b.hp<=0||b.team===a.team)continue;
        const d=ray(x,y,z,1/(dx||1e-9),1/(dy||1e-9),1/(dz||1e-9),b.x-.37,b.x+.37,b.y,b.y+height(b)+.25,b.z-.37,b.z+.37);
        if(d<best){best=d;target=b;head=y+dy*d>b.y+height(b)-.21}
      }
      let prop;
      for(const p of props){
        if(broken.has(p))continue;
        const d=ray(x,y,z,1/(dx||1e-9),1/(dy||1e-9),1/(dz||1e-9),
          p.x-p.w/2,p.x+p.w/2,p.y-p.h/2,p.y+p.h/2,p.z-p.d/2,p.z+p.d/2);
        if(d<best){best=d;target=null;prop=p}
      }
      if(prop){broken.add(prop);emit('break',prop)}
      if(target&&!target.shield)connected=true;
      if(target)damage(a,target,w.damage*(head&&id!==6?4:1),head,{x:x+dx*best,y:y+dy*best,z:z+dz*best});
      if(!prop&&!target&&!i&&id!==6&&best<120&&!a.id){
        const p={x:x+dx*best,y:y+dy*best,z:z+dz*best};
        const surface=blocks.find(b=>p.x>=b.l-.01&&p.x<=b.r+.01&&p.z>=b.n-.01&&p.z<=b.s+.01&&p.y<=b.top+.01&&p.y>=b.base-.01);
        emit('impact',{...p,kind:surface?.kind});
      }
      if(!i&&id!==6)emit('trail',{a,x,y,z,dx,dy,dz,d:best});
    }
    if(id!==6){
      if(connected)a.hits++;
      a.kick=Math.min(.105,a.kick+kick[id]*(a.crouch?.73:1));
    }
  }
  // Smoke occludes sight and aim assist, but shots can still pass through it.
  function canSee(a,b){
    for(const p of smoke){
      const dx=b.x-a.x,dz=b.z-a.z;
      const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
      if(hypot(p.x-a.x-t*dx,p.z-a.z-t*dz,p.y-a.y-t*(b.y-a.y))<3.4)return false;
    }
    return visible(a,b);
  }
  function follow(a,dt,speed){
    while(a.route.length&&range(a,a.route.at(-1))<.29)a.route.pop();
    const next=a.route.at(-1);
    if(!next)return;
    const dx=next.x-a.x,dz=next.z-a.z;
    const step=Math.min(1,dt*speed/hypot(dx,dz));
    if(!a.cover){a.pitch=0;a.yaw=atan2(-dx,-dz)}
    move(a,dx*step,dz*step);
  }
  function assignment(a,report){
    // The two flankers approach a reported position from opposite lanes.
    const role=a.id%5;
    if((role!==1&&role!==4)||report.y>1||range(a,report)<7)return report;
    const z=report.z+(role===1?-7:7);
    const x=report.x+(a.team?-1:1)*2;
    return clear(x,z,0,.5)?{x,z}:report;
  }
  function bot(a,dt){
    if(a.blind>.12){a.target=null;a.think=0;return}
    const role=a.id%5;
    if(a.cover){
      if(a.reload){
        follow(a,dt,4.8);
        return;
      }
      a.cover=null;a.refresh=0;a.think=0;
    }
    if(a.lastSeen&&(a.lastSeen.ttl-=dt)<=0)a.lastSeen=null;
    a.think-=dt;a.refresh-=dt;
    if(a.think<=0){
      a.think=(.17+random()*.12)/difficulty;
      let target,nearest=role===2?50:39;
      for(const b of players){
        if(!b.hp||b.team===a.team)continue;
        const d=range(a,b),heard=b.noise>0&&d<(b.gun===9?6:20);
        if(heard&&!a.target){a.lastSeen={x:b.x,z:b.z,y:b.y,ttl:1.4};a.refresh=0}
        if(d>=nearest||d>4&&!heard&&cos(atan2(a.x-b.x,a.z-b.z)-a.yaw)<.26||!canSee(a,b))continue;
        target=b;nearest=d;
      }
      if(target){
        a.lastSeen={x:target.x,z:target.z,y:target.y,ttl:1.6*difficulty+.8};
        for(const ally of players)if(ally.id&&ally!==a&&ally.team===a.team&&!ally.target&&!ally.cover&&range(a,ally)<12*difficulty){
          if(!ally.lastSeen||range(ally.lastSeen,a.lastSeen)>3)ally.refresh=0;
          ally.lastSeen={...a.lastSeen};
        }
      }else if(a.target)a.refresh=0;
      if(target!==a.target)a.wait=(.24+random()*.35)/difficulty;
      a.target=target;
      if(!target&&(a.refresh<=0||!a.route.length)){
        const flank=role===4||role===1;
        const patrol={x:(a.team?-1:1)*(flank?31:role===3?10:24),z:a.lane};
        const dest=role===2&&a.age<13?{upper:true}:a.lastSeen?assignment(a,a.lastSeen):
          (a.age<6?{x:0,z:a.lane}:range(a,patrol)<4?{x:0,z:random()*54-27}:patrol);
        a.route=route(a,dest);a.refresh=dest.upper?14:a.lastSeen?1.2:2.8+random();
      }
    }
    const b=a.target;
    if(b?.hp&&canSee(a,b)){
      const angle=atan2(a.x-b.x,a.z-b.z),delta=atan2(sin(angle-a.yaw),cos(angle-a.yaw));
      const turn=dt*(3.2+2.6*difficulty);
      a.yaw+=Math.max(-turn,Math.min(turn,delta));
      a.pitch=atan2(b.y+height(b)-.27-a.y-height(a),range(a,b));
      a.wait-=dt;
      if(a.wait<=0&&abs(delta)<.06)fire(a);
      if(a.reload&&a.y<.2&&!a.coverSearched){
        a.coverSearched=true;
        const path=route(a,b,true);
        if(path.length){
          a.cover=path[0];a.route=path;
          return;
        }
      }
      const shift=dt*(a.reload?1.8:sin(2*a.age+a.id)*(role===2?.55:1.85));
      if(a.y<.2&&(a.reload||role===0&&range(a,b)>9)){
        const advance=dt*(a.reload?-2.7:2.5);
        move(a,-sin(a.yaw)*advance,-cos(a.yaw)*advance);
      }
      if(a.y<.2)move(a,cos(a.yaw)*shift,-sin(a.yaw)*shift);
    }else{
      if(!a.reload&&a.ammo[a.gun]<weapons[a.gun].mag*.3)reload(a);
      follow(a,dt,4.6);
    }
  }
  function step(dt,input={}){
    if(ended||dt<=0)return;
    remaining=Math.max(0,remaining-dt);
    if(!remaining){ended=true;emit('over');return}
    hurt=Math.max(0,hurt-dt);hit=Math.max(0,hit-dt);
    if((income-=dt)<=0){income+=20;me.money+=400}
    for(const m of feed)m.ttl-=dt;
    for(const a of players){
      if(a.dead){
        a.dead=Math.max(0,a.dead-dt);
        if(!a.dead)spawn(a);
        continue;
      }
      a.age+=dt;
      for(const k of ['flash','shield','cool','blind','draw','noise'])a[k]=Math.max(0,a[k]-dt);
      a.kick=Math.max(0,a.kick-dt*(recovery[a.gun]||.2));
      if(a.reload){
        a.reload=Math.max(0,a.reload-dt);
        if(!a.reload){
          const id=a.gun,q=Math.min(weapons[id].mag-a.ammo[id],a.reserve[id]);
          a.ammo[id]+=q;a.reserve[id]-=q;
        }
      }
      const ox=a.x,oz=a.z;
      if(a.id){
        bot(a,dt);
        for(const b of players){
          if(!b.hp||a===b||Math.abs(a.y-b.y)>1)continue;
          const d=range(a,b);
          if(d<.73&&d>.001){
            const force=(.73-d)*Math.min(dt*6,1)/d;
            move(a,(a.x-b.x)*force,(a.z-b.z)*force);
          }
        }
      }
      else{
        a.crouch=!!input.crouch;
        const f=input.f||0,r=input.r||0,k=dt*(a.crouch?2.6:input.slow?3.1:a.gun===6?7:5.8)/Math.max(1,hypot(f,r));
        if(input.jump&&a.grounded){a.vy=6.6;a.grounded=false}
        move(a,(cos(a.yaw)*r-sin(a.yaw)*f)*k,(-sin(a.yaw)*r-cos(a.yaw)*f)*k);
      }
      const speed=hypot(ox-a.x,oz-a.z)/dt;
      a.moving=speed>.12;
      if(!a.id){
        // One small shift into the running pose, independent of stride phase.
        const running=a.grounded?Math.min(1,speed/5.8):0;
        a.settle+=(running-a.settle)*(1-Math.exp(-dt*15));
        a.landing=Math.max(0,a.landing-dt);
        if(input.fire)fire(a);
      }
      a.vy-=18*dt;a.y+=a.vy*dt;
      const y=floor(a.x,a.z,a.y);
      if(!a.grounded&&a.y<=y&&a.vy< -3)a.landing=.24;
      a.grounded=a.y<=y;
      if(a.grounded){a.vy=0;a.y=y}
    }
    for(let i=smoke.length-1;i>=0;i--)if((smoke[i].life-=dt)<=0)smoke.splice(i,1);
    for(let i=bombs.length-1;i>=0;i--){
      const b=bombs[i];
      b.vy-=14*dt;
      const speed=hypot(b.vx,b.vy,b.vz);
      if(speed>0&&trace(b.x,b.y,b.z,b.vx/speed,b.vy/speed,b.vz/speed,speed*dt+.105)<=speed*dt+.09){
        b.vx=b.vz=0;b.vy=abs(b.vy)*.35;
      }else{b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt}
      if((b.t-=dt)<=0){
        bombs.splice(i,1);
        if(b.id===11){smoke.push({x:b.x,y:b.y,z:b.z,life:7});continue}
        if(b.id===12){
          for(const a of players)if(a.hp&&range(a,b)<14&&visible({...b,y:b.y-1.5},a)){
            const facing=cos(atan2(a.x-b.x,a.z-b.z)-a.yaw);
            a.blind=Math.max(a.blind,(1-range(a,b)/14)*(facing>0?2.6:.43));
          }
          emit('flash');continue;
        }
        emit('boom',b);
        for(const a of players)if(range(a,b)<7&&visible({...b,y:b.y-1.5},a))damage(b.a,a,Math.ceil(170*(1-range(a,b)/7)));
      }
    }
  }
  // Keep the HUD and input layer independent of the local simulation.
  function snapshot(){
    return {remaining,score:[...score],players:players.map(({id,team,x,y,z,yaw,pitch,gun,hp,armor,kills,deaths,dead})=>
      ({id,team,x,y,z,yaw,pitch,gun,hp,armor,kills,deaths,dead}))};
  }
  return {players,me,score,feed,bombs,smoke,broken,owned,canSee,step,buy,equip,reload,snapshot,
    get view(){
      if(me.dead>0&&me.dead<2.1)return players.find(p=>p.id&&p.team===me.team&&p.hp)||me;
      return me;
    },
    get hit(){return hit},get hurt(){return hurt},get ended(){return ended},get remaining(){return remaining}};
}
