import {gaitCycle,footTarget} from './locomotion.js';
const {sin,cos,PI}=Math;
const ink=0x282334,hair=0x30202b,skin=0xffae6c,coat=0xffb317;
const tomato=0xe33319,scarf=0xb8201b,pants=0x20394a,boot=0xb76021;
const leaf=0xffc433,strap=0x334635,pack=0x38613e;

// Keep the root at the soles. Vehicle and ladder targets are in world
// units, so scale the skeleton, never the movement or collision coordinates.
export const explorerScale=.68;
export function explorer({T,group,box,ball,cyl,rock,cone,rod}){
  const body=group(),rig=group(0,0,0,body),torso=group(0,.704,0,rig);
  body.name='Island explorer';
  rig.scale.setScalar(explorerScale);
  const legs=[],arms=[];
  for(const s of [-1,1]){
    const hip=group(.119*s,.701,0,rig),knee=group(0,-.269,0,hip);
    const ankle=group(0,-.264,0,knee);
    legs.push({hip,knee,ankle,s});
    cyl(pants,0,-.128,0,.116,.295,.119,hip);
    rock(pants,0,-.258,.01,.123,.116,.134,hip);
    cyl(pants,0,-.105,0,.104,.221,.11,knee);
    cyl(0x365062,0,-.194,0,.113,.061,.116,knee);
    cyl(boot,0,-.004,0,.108,.145,.122,ankle);
    box(boot,0,-.077,.046,.219,.116,.329,ankle);
    ball(0xca7029,0,-.073,.171,.11,.067,.084,ankle);
    box(0x442e2a,0,-.143,.063,.227,.05,.373,ankle);
    for(let j=0;j<3;j++)box(0xffdda2,0,.023-.022*j,.118+j*.023,.134,.015,.018,ankle);
    const arm=group(.243*s,.369,0,torso),elbow=group(0,-.207,0,arm);
    arms.push({arm,elbow,s});
    arm.rotation.z=s*.175;
    cyl(coat,0,-.114,0,.086,.242,.095,arm);
    rock(coat,0,-.207,0,.099,.097,.099,arm);
    cyl(coat,0,-.094,0,.083,.2,.087,elbow);
    cyl(0xe2890b,0,-.181,0,.092,.052,.093,elbow);
    ball(skin,0,-.267,0,.071,.103,.084,elbow);
    ball(skin,-s*.036,-.254,.064,.034,.059,.037,elbow);
  }
  const jacket=new T.Mesh(new T.CylinderGeometry(.208,.257,.46,12),
    new T.MeshStandardMaterial({color:coat,flatShading:true}));
  jacket.position.y=.186;
  jacket.scale.z=.84;
  torso.add(jacket);
  box(0xe98916,0,.161,.194,.024,.417,.036,torso);
  for(const s of [-1,1]){
    box(0xed950d,s*.143,.081,.166,.132,.13,.041,torso).rotation.y=s*.43;
    box(0xffc540,s*.143,.121,.179,.141,.051,.044,torso).rotation.y=s*.43;
    rod(strap,[s*.163,.411,.104],[s*.192,.155,.143],.033,torso);
    box(leaf,s*.185,.229,.154,.078,.053,.027,torso);
  }
  // Satchel, flap, stitching, leather fastening and brass keeper.
  const bag=group(0,0,0,torso);
  box(strap,0,.222,-.238,.396,.404,.207,bag);
  box(pack,0,.203,-.295,.374,.332,.144,bag);
  box(0x4b7442,0,.313,-.331,.384,.157,.1,bag).rotation.x=.12;
  box(0x84451d,0,.218,-.389,.059,.304,.025,bag);
  box(leaf,0,.203,-.404,.101,.091,.016,bag);
  box(0x6d3e17,0,.208,-.416,.062,.048,.013,bag);
  cyl(scarf,0,.461,0,.272,.128,.225,torso);
  cyl(tomato,0,.49,0,.275,.072,.233,torso);
  ball(leaf,0,.424,.24,.061,.061,.036,torso);
  const tails=[];
  for(const s of [-1,1]){
    const tail=group(s*.171,.451,-.082,torso);
    tails.push(tail);
    tail.rotation.order='ZXY';
    tail.rotation.z=s*.43;
    box(scarf,0,-.17,0,.176,.37,.045,tail);
    for(const k of [-1,1])cone(tomato,k*.042,-.376,0,.072,.166,.031,tail).rotation.z=PI+k*.27;
  }

  const head=group(0,.8,.01,torso);
  rock(ink,0,.014,-.069,.378,.361,.354,head);
  ball(skin,0,-.044,.066,.321,.299,.298,head);
  for(const s of [-1,1]){
    ball(skin,s*.304,-.077,.067,.072,.089,.066,head);
    for(let j=0;j<3;j++){
      const tuft=cone(j===1?hair:ink,s*(.328-.019*j),.037-.115*j,-.072-.038*j,.112,.351,.127,head);
      tuft.rotation.set(-.35,0,-s*(1.79+.25*j));
    }
    rock(hair,s*.25,.108,.238,.103,.174,.074,head).rotation.z=s*.43;
    ball(ink,s*.135,-.041,.335,.029,.055,.025,head);
    ball('!#fff7dc',s*.135-.006,-.024,.357,.009,.014,.007,head);
    box(hair,s*.133,.04,.33,.082,.016,.021,head).rotation.z=-s*.17;
    for(let j=0;j<3;j++)rock(0xc36639,s*(.178+.018*j),-.098+.012*(j%2),.295-j*.014,.01,.009,.009,head);
    rod(0x7c3429,[0,-.148,.344],[s*.051,-.132,.34],.008,head);
  }
  for(let i=-2;i<=2;i++)rock(ink,i*.111,-.176,-.29+.027*i*i,.101,.141,.098,head).rotation.z=i*.34;
  rock(hair,-.079,.136,.309,.208,.084,.07,head).rotation.z=.42;
  const hat=group(0,.157,-.028,head);
  hat.rotation.set(-.16,0,-.076);
  ball(tomato,0,.039,0,.393,.304,.384,hat);
  cyl(0xc62a19,0,.047,0,.405,.131,.39,hat);
  for(let j=0;j<22;j++){
    const a=j*PI/11;
    box(tomato,.401*sin(a),.049,.385*cos(a),.084,.118,.012,hat).rotation.y=a;
  }
  for(const a of [-1.11,-.51,0,.51,1.11])
    rock(leaf,.2+.041*sin(a),.066+.045*cos(a),.351,.023,.063,.015,hat).rotation.z=-a;
  const shadow=new T.Mesh(new T.CircleGeometry(.225,18),
    new T.MeshBasicMaterial({color:0x341b23,transparent:true,opacity:.21,depthWrite:false}));
  shadow.rotation.x=-PI/2;
  body.add(shadow);
  const cycle=gaitCycle();
  // Solve in the sagittal plane. Knees bend forward and elbows backward.
  function aim(root,joint,a,b,down,forward,sign){
    const bend=sign*Math.acos(Math.max(-1,Math.min(1,(down*down+forward*forward-a*a-b*b)/(2*a*b))));
    root.rotation.x=-Math.atan2(forward,down)-Math.atan2(b*sin(bend),a+b*cos(bend));
    joint.rotation.x=bend;
  }
  // Jump keys: push-off (u=1), tuck at the apex (u=0) and reaching for the
  // ground (u=-1), as [hip, knee, ankle] for the lead and trailing legs and
  // [swing, spread, elbow] for the arms. Vertical speed picks the blend.
  const leap={
    lead:[[-.55,.5,.1],[-1.2,1.95,.35],[-1.25,1.12,.22]],
    trail:[[-.12,.58,.14],[-.78,1.9,.45],[.46,.32,.78]],
    arm:[[-.95,1.02,-.5],[-1.65,.55,-.82],[-2.75,.14,-.3]]
  };
  const key=(k,u)=>u<0?k[1].map((v,i)=>v+(k[0][i]-v)*-u):k[1].map((v,i)=>v+(k[2][i]-v)*u);
  let lift=0,rise=0,air=0,lead=1;
  function pose(distance,sit=false,height=0,reduced=false,climb=null,dt=1/60,flinch=0){
    const gait=cycle.advance(distance,dt,height>0,!!(sit||climb));
    const {weight,jog,run,wave,turn,push,landing}=gait;
    if(height>0&&!lift)lead=turn<.5?1:-1;
    if(height>0&&dt>0)rise=Math.max(-1,Math.min(1,(height-lift)/dt/5.15));
    lift=height;
    air=height>0?air+(1-air)*(1-Math.exp(-dt*30)):0;
    const follow=1-Math.exp(-dt*(reduced?9:20));
    const u=rise,apex=1-Math.abs(u),up=Math.max(0,u),down=Math.max(0,-u);
    const stride=weight*(.5+.32*jog+.18*run);
    const accent=reduced?0:stride;
    const phase=turn*2*PI;
    const lean=weight*(.043+.068*jog+.109*run);
    const sway=accent*sin(phase+.54);
    rig.position.y=sit?-.393:-weight*gait.drop-(reduced?.013:.075)*landing;
    if(!reduced&&!sit)rig.position.y+=.115*flinch;
    // Stretch along the push-off, settle back to round at the apex.
    const stretch=reduced?0:.07*air*up*up;
    rig.scale.set(explorerScale*(1-stretch*.45),explorerScale*(1+stretch),explorerScale*(1-stretch*.45));
    torso.rotation.x=lean+.014*accent*cos(phase*2)+.11*landing+air*(.17*apex+.07*down-.05*up);
    torso.rotation.y=-.115*sway;
    torso.rotation.z=-.034*accent*wave;
    head.rotation.x=-torso.rotation.x*.8;
    head.rotation.y=-torso.rotation.y*.68;
    head.rotation.z=-torso.rotation.z*.8;
    head.position.y=.8-.011*accent*push;
    bag.position.y=accent*.017*sin(phase*2-.65);
    bag.rotation.x=accent*.036*cos(phase*2-.5);
    // Reverse the same cycle on descent. A planted limb counters the
    // root's rise exactly, then clears the bar on its way up two rungs.
    function target(side){
      const {rise,spacing}=climb;
      const f=(rise/spacing+(side>0?1:0))%2;
      const t=Math.max(0,f-1);
      return [spacing*(1.5-f+2*t*t*(3-2*t)),Math.sin(PI*t)];
    }
    for(const {hip,knee,ankle,s} of legs){
      hip.position.z=-s*.02*stride*cos(phase+.82);
      if(climb){
        const [y,lift]=target(s);
        aim(hip,knee,.269,.264,.533-(y+.0185)/explorerScale,
          (climb.reach-.15-.073*lift)/explorerScale,1);
        ankle.rotation.x=-hip.rotation.x-knee.rotation.x;
      }else if((weight>0||landing>.001)&&!height){
        const foot=footTarget(gait,s,explorerScale);
        const pitch=weight*foot.pitch;
        const pivot=pitch<0?-.123:.249;
        const sole=a=>.168*cos(a)+pivot*sin(a);
        const ankleY=sole(pitch)+weight*(foot.y-sole(foot.pitch));
        const down=.701+rig.position.y/explorerScale-ankleY;
        // Ease into full reach so the knee never snaps straight in flight.
        let z=weight*foot.z-hip.position.z;
        const limit=Math.sqrt(Math.max(0,.529**2-down**2));
        const span=.025,excess=Math.abs(z)-limit+span;
        if(excess>0)z=Math.sign(z)*(excess>=2*span?limit:Math.abs(z)-excess**2/(4*span));
        aim(hip,knee,.269,.264,down,z,1);
        ankle.rotation.x=pitch-hip.rotation.x-knee.rotation.x;
      }else if(height){
        const [h,k,a]=key(s===lead?leap.lead:leap.trail,u);
        hip.rotation.x+=(h-hip.rotation.x)*follow;
        knee.rotation.x+=(k-knee.rotation.x)*follow;
        ankle.rotation.x+=(a-h-k-ankle.rotation.x)*follow;
      }else{
        hip.rotation.x=sit?-PI/2:0;
        knee.rotation.x=sit?PI/2:0;
        ankle.rotation.x=0;
      }
    }
    for(const {arm,elbow,s} of arms){
      arm.position.z=climb?.08/explorerScale:0;
      if(!height||climb)arm.rotation.z=climb?0:s*.175;
      if(climb){
        const [y,lift]=target(-s);
        aim(arm,elbow,.207,.267,1.073-(y+3*climb.spacing)/explorerScale,
          (climb.reach-.08-.09*lift)/explorerScale,-1);
        continue;
      }
      if(height&&!sit){
        // The arm opposite the lead knee drives higher on the way up.
        const [x,z,e]=key(leap.arm,u),reach=s===lead?.72:1;
        arm.rotation.x+=(x*(up>0?reach+(1-reach)*(1-up):1)-arm.rotation.x)*follow;
        arm.rotation.z+=(s*(.175+z)-arm.rotation.z)*follow;
        elbow.rotation.x+=(e-elbow.rotation.x)*follow;
        continue;
      }
      arm.rotation.x=sit?-.71:-s*stride*(.49+.02*s+.24*run)*cos(phase-.41)+.12*stride;
      elbow.rotation.x=-.16-stride*(.83+.42*run+s*.16*cos(phase-.61));
    }
    tails.forEach((tail,i)=>tail.rotation.x=.45+stride*.73+accent*.13*sin(phase*2+i-.8)+air*(.35+.75*down-.2*up));
    shadow.visible=!sit&&!climb&&rig.visible;
    shadow.position.y=.047-height;
    shadow.material.opacity=.21/(1+height*3);
  }
  pose(0);
  // Visual-only offset in body space, for walking through the travel
  // gateway without moving the body that physics and the camera follow.
  function shift(x=0,z=0,turn=0,visible=true){
    rig.position.x=shadow.position.x=x;
    rig.position.z=shadow.position.z=z;
    rig.rotation.y=turn;
    rig.visible=visible;
  }
  return {body,pose,shift,legs,arms,reset(){cycle.advance(0,0,false,true);shift();pose(0)}};
}
