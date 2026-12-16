// The exhibition and batting practice share a clock, so pausing stops a pitch
// and a resumed frame can't skip the contact window.
export function baseball({T,scene,group,box,rock,rod,animate},park){
  const [x,z]=park.home, [,rubber]=park.mound;
  const blue=0x1344aa,white=0xfff6dc,navy=0x11234a,red=0xcd293a;
  const team=group(x,.09,z);
  const shadows=new T.InstancedMesh(new T.CircleGeometry(1,12),
    new T.MeshBasicMaterial({color:0x321926,opacity:.24,transparent:true,depthWrite:false}),9);
  team.add(shadows);
  let count=0;
  const players=[];
  function athlete(g,jersey,skin,pitcher=false,batter=false){
    players.push(g.position);
    const shade=new T.Object3D();
    shade.rotation.x=-Math.PI/2;
    shade.position.copy(g.position);
    shade.position.y=pitcher?.036:batter?.011:-.013;
    shade.scale.set(.17,.092,1);
    shade.updateMatrix();
    shadows.setMatrixAt(count++,shade.matrix);
    const cap=jersey===white?blue:red;
    rock(jersey,0,.31,0,.11,.145,.081,g);
    box(navy,0,.224,0,.15,.035,.12,g);
    rock(skin,0,.49,0,.093,.104,.091,g);
    rock(cap,0,.548,0,.109,.075,.105,g);
    box(cap,0,.539,.092,.15,.018,.11,g);
    for(const k of [-1,1]){
      box(navy,k*.034,.497,.084,.015,.024,.013,g);
      box(white,k*.064,.137,0,.083,.2,.094,g).rotation.z=k*.2;
      box(cap,k*.082,.074,0,.083,.064,.095,g);
      box(navy,k*.082,.029,.022,.088,.054,.148,g);
      if(k===-1&&pitcher)continue;
      const hand=batter?[.06,.34,.145]:[k*.116,.252,.088];
      rod(jersey,[k*.083,.386,0],hand,.039,g);
      rock(k===1&&!batter?0x9f4a21:skin,...hand,.055,.053,.054,g);
    }
  }
  for(const [i,[dx,dz]] of [[-2,1.94],[2,1.94],[-.86,3.18],[.86,3.18],[-2.3,4.59],[0,5.47],[2.3,4.59]].entries()){
    const g=group(dx,0,-dz,team);
    g.rotation.y=Math.atan2(-dx,dz);
    athlete(g,red,[0x995131,0xeaa36e,0xc47847][i%3]);
  }
  const pitcher=group(0,.055,rubber-z,team),batter=group(-.31,0,.02,team);
  athlete(pitcher,red,0xc88759,true);
  athlete(batter,white,0xb16a42,false,true);
  batter.rotation.y=1.72;
  const arm=group(-.09,.38,0,pitcher);
  box(red,0,.067,0,.066,.15,.071,arm);
  rock(0xc88759,0,.157,0,.044,.054,.048,arm);
  const bat=group(-.18,.34,-.06,team);
  rod(0x8b5028,[-.06,0,0],[.18,0,0],.013,bat);
  rod(0xffc66c,[.14,0,0],[.385,0,0],.024,bat);
  const ball=group(0,0,0,team);
  rock('!#ffffdf',0,0,0,.041,.041,.041,ball);
  let active=false,pitches=0,hits=0,time=0,contact=0,swing=Infinity,result='',previous=0;
  const limit=5;
  function pitch(){
    swing=Infinity;
    result='';
    time=0;
    contact=1.62+[.16,-.08,.04,.23,-.14][pitches%limit];
  }
  function reset(){
    active=false;
    pitches=hits=0;
    pitch();
    park.score(0,0);
  }
  pitch();
  const smooth=T.MathUtils.smoothstep;
  function update(t){
    const dt=Math.max(0,t-previous);
    previous=t;
    if(!team.visible)return;
    time+=dt;
    if(!active&&time>=contact-.03)swing=contact-(pitches%3===1?.26:.03);
    const diff=time-contact,offset=swing-contact;
    if(diff>=.18&&!result){
      pitches++;
      if(Math.abs(offset)<=.18){
        hits++;
        result=Math.abs(offset)<.067?'Home run!':'Hit!';
      }else result=swing===Infinity?'Strike':offset<0?'Too early':'Too late';
      park.score(hits,pitches);
    }
    if(diff>1.85&&(!active||pitches<limit)){
      if(!active&&pitches===3)pitches=hits=0;
      pitch();
      return;
    }
    const flight=Math.max(0,Math.min(1,(time-.72)/(contact-.72)));
    arm.rotation.x=-1.6+3.1*smooth(time,.41,.72)+1.3*smooth(time,.72,.93);
    pitcher.rotation.x=.29*Math.sin(Math.PI*smooth(time,.5,1.2));
    batter.rotation.y=1.72+.49*smooth(time-swing,0,.22)*(1-smooth(time-swing,.5,.86));
    bat.rotation.order='YXZ';
    bat.rotation.y=-1.95+4*smooth(time-swing,-.02,.21);
    bat.rotation.z=1.04*(1-smooth(time-swing,0,.09))+.59*smooth(time-swing,.11,.23);
    ball.visible=time>.71&&diff<1.54;
    ball.position.set(-.09*(1-flight),.57-.23*flight+.061*Math.sin(flight*Math.PI),(rubber-z+.16)*(1-flight));
    if(diff>0){
      const hit=Math.abs(offset)<=.18;
      const u=Math.min(1,diff/1.54),power=Math.abs(offset)<.067?1:.56;
      if(hit)ball.position.set(offset*13*u,.34+power*(8.8*u*(1-u)+2.6*u),-6.25*u*power);
      else{
        ball.visible=diff<.42;
        ball.position.set(0,.34-1.45*diff*diff,1.42*diff);
      }
    }
  }
  animate.push(update);
  return {
    reset,
    occupied(u,v){
      return Math.abs(u-x)<3&&Math.abs(v-z)<6&&players.some(p=>Math.hypot(u-x-p.x,v-z-p.z)<.31);
    },
    start(){reset();active=true},
    swing(){if(active&&!result&&swing===Infinity)swing=time},
    get active(){return active},
    get done(){return pitches===limit&&time>contact+1.65},
    get progress(){return Math.min(1,Math.max(0,.75+(time-contact)/1.2))},
    get label(){
      if(this.done)return 'Final · '+hits+' of '+limit+' hits';
      return (result|| (time<.72?'Get ready':'Swing on green'))+' · '+hits+' hits · Pitch '+(result?pitches:pitches+1)+'/'+limit;
    }
  };
}
