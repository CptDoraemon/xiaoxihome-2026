import {metal,polymer,polished,rubber,glass} from './armory.js'
import {ramp} from './reload-motion.js'

const black=0x142029,iron=0x3d505d,edge=0x82939a,grip=0x263039
const half=Math.PI/2
// A removable tube and a fixed control group. Positions match the existing
// hand path, the axis of the scope and the projectile flash in weapon-model.
const racks=[
  {name:'SRAW',shell:0x626f4d,band:0xeaa943,r:79},
  {name:'PF-98',shell:0x877556,band:0xdca95b,r:87},
  {name:'FIM-92',shell:0x536973,band:0x65c5cf,r:71},
  {name:'QW-2',shell:0x566e56,band:0x9abace,r:74}
].map((spec,id)=>({...spec,id:id+12,launcher:true,aa:id>1,east:!!(id%2)}))
export const rackFor=a=>racks[(a.aa?2:0)+a.team]

export function launcherBody(p,spec){
  const {east,aa,shell,band}=spec
  p.profile([[103,108,-97,-73],[152,149,-111,-70],[418,152,-96,-68],[474,105,-89,-61]],iron,metal,32,true)
  p.block(68,187,-151,83,105,153,grip,rubber,9)
  for(let i=0;i<5;i++)p.block(68,187,-131-i*18,87,108,9,black,rubber,2)
  p.block(64,268,-148,27,72,13,black)
  p.block(64,300,-117,27,15,69,black)
  for(const y of [163,307]){
    p.block(103,y,19,40,49,204,iron,metal,5)
    p.block(11,y,103,207,49,26,iron,metal,4)
    p.pin(123,y,79)
  }
  p.block(-71,214,80,81,226,64,shell,polymer,7)
  p.block(-79,202,37,44,168,39,black,metal,6)
  p.turn(-68,132,[[76,42],[114,42],[122,36],[249,37],[271,49],[348,49],[354,40]],iron)
  p.turn(-68,132,[[91,40],[85,47],[62,48],[56,43],[56,35],[73,33]],black,rubber,20)
  for(let i=0;i<5;i++)p.turn(-68,132,[[91+i*7,45],[94+i*7,45]],grip,rubber,16)
  p.turn(-68,132,[[65,34],[76,34]],0x276274,glass,20)
  p.turn(-68,132,[[61,35],[61,33],[66,33]],edge,polished,20,true)
  p.block(-68,183,175,52,44,19,black,metal,3)
  for(let j=0;j<7;j++)p.block(-89+7*j,183,186,4,43,6,edge)
  p.block(-114,195,99,12,146,41,grip,rubber,2)
  for(let j=0;j<4;j++)p.pin(-121,145+j*34,99,10)
  p.block(-79,101,73,68,8,19,black,rubber)
  if(aa){
    p.turn(128,27,[[72,33],[85,44],[155,43],[173,37],[579,37],[614,26]],iron)
    p.turn(128,27,[[69,29],[74,29]],0x37859a,polished)
    for(let i=0;i<5;i++)p.turn(128,27,[[96+10*i,46],[101+10*i,46]],black)
    p.block(100,192,146,35,70,102,shell,polymer,6)
    p.block(100,153,166,29,16,27,black,rubber,3)
    if(east){
      p.block(119,193,184,17,52,72,grip,polymer,3)
      for(let i=0;i<4;i++)p.block(119,165,168+12*i,14,6,4,edge)
    }else p.turn(100,194,[[128,15],[223,15]],black)
  }else{
    p.block(67,236,128,east?82:68,188,47,shell,polymer,6)
    for(let i=0;i<6;i++)p.block(67,172+22*i,152,61,12,9,black)
    if(east)p.turn(74,144,[[127,27],[139,32],[270,31]],iron)
    else p.block(65,132,124,46,19,18,grip)
  }
  p.block(-125,286,92,6,38,15,band)
}

export function launchTube(p,spec){
  const {shell,band,aa,east,r}=spec
  p.turn(0,0,[[-177,r-8],[-151,r],[451,r],[514,r-4],[732,r-4],[755,r-10],[755,r-20],[699,r-21]],shell,polymer,20)
  p.turn(0,0,[[-135,r],[-164,r+13],[-188,r+12],[-195,r+5],[-195,r-12],[-172,r-17]],black,rubber,20)
  p.turn(0,0,[[-182,r-13],[-182,r-21],[-177,r-21]],iron,metal,20,true)
  for(const y of [-36,13,aa?529:554,689]){
    p.turn(0,0,[[y,r+1],[y+4,r+9],[y+28,r+9],[y+32,r+1]],grip,rubber,16)
    p.block(0,y+16,r+7,37,28,14,iron,metal,3)
  }
  for(const y of [56,603,627])p.turn(0,0,[[y,r+2],[y+12,r+2]],band)
  if(east){
    for(let j=0;j<7;j++)p.turn(0,0,[[353+22*j,r+4],[363+22*j,r+4]],iron,metal,12)
    p.block(0,593,r+18,34,47,51,grip,polymer,4)
  }else{
    p.block(0,435,r,44,224,19,iron,metal,3)
    for(let j=0;j<8;j++)p.block(0,351+18*j,r+12,48,11,8,black)
  }
  for(const s of [-1,1]){
    p.block(s*r,204,0,18,265,43,iron,metal,4)
    for(const y of [84,293])p.pin(s*(r+10),y,0)
  }
  p.block(-r-10,192,0,3,161,32,black)
  const x=-r-12
  p.stamp(16+spec.id-12,[[x,266,-11],[x,118,-11],[x,118,11],[x,266,11]])
  p.block(0,-84,r,73,68,8,black)
  for(let i=0;i<5;i++)p.block(-24+12*i,-85,r+5,6,48-i*4,3,i===4?band:0xe7e5cb)
}

export function tubeStatus(p,a,spec,offset,phase,seat,trigger){
  const empty=!a.ammo[2].left||phase>0&&phase<.48
  p.pose(offset)
  if(!empty){
    p.tube(0,-.198,0,(spec.r-15)*.002,(spec.r-15)*.002,.011,spec.shell,0,half)
    p.box(0,-.206,0,.073,.009,.013,edge)
    for(const s of [-1,1])p.tube(s*.041,-.205,0,.012,.012,.01,black,0,half)
  }
  p.pose(null)
  for(let i=0;i<3;i++)p.box(-.099+.02*i,.095,.073,.013,.005,.008,
    empty||phase>.01&&phase<.84?0xc66c31:spec.aa&&!a.tracking?0x65badf:0x97ee89)
  p.box(-.085,.21+.076*seat,-.053,.032,.104,.044,edge)
  p.box(.064,.263-.017*trigger,-.122,.012,.018,.041,edge,0,-.23+trigger*.45)
}

// The one-second underbarrel cooldown already starts on fire. The moving
// breech, spent case, fresh round and supporting hand read that same clock.
export function breech(age,loaded,reduced){
  const t=Math.max(0,age)
  const open=ramp(t,.06,.26)-ramp(t,.74,.94)
  const feed=ramp(t,.37,.72)
  const reach=ramp(t,.21,.43)-ramp(t,.74,.96)
  return {open,reach,loaded,age:t,feed,travel:(1-feed)*(reduced?.23:1)}
}
export function underbarrel(p,a,q){
  const {tube,box}=p,{open,age,travel,loaded}=q
  const slide=.139*open
  const color=a.team?0x596656:0x394d59
  box(0,.292,-.053,.112,.088,.084,black)
  tube(0,.269,-.076,.074,.074,.108,iron,0,half)
  for(const s of [-1,1])box(.05*s,.412,-.046,.013,.276,.033,edge)
  tube(0,.488+slide,-.074,.093,.093,.317,color,0,half)
  for(let j=0;j<9;j++)tube(0,.36+.022*j+slide,-.075,.114,.114,.012,black,0,half)
  for(const y of [.589,.646])tube(0,y+slide,-.071,.119,.119,.023,iron,0,half)
  box(-.084,.281,.093,.014,.035,.207,iron)
  for(let i=0;i<5;i++)box(-.081,.262,.046+i*.03,.052,.007,.005,0xecc776)
  if(age>.17&&age<.45){
    const u=age-.17
    tube(-.42*u,.363,-.079-3*u*u,.052,.052,.067,0xb99354,0,half+u*5,u*7)
  }
  if(loaded&&age>.37&&age<.91){
    const x=-.105*travel,y=.385-.079*travel,z=-.074-.329*travel
    tube(x,y,z,.055,.055,.087,0xd6a349,0,half)
    tube(x,y-.043,z,.059,.059,.009,0xffd27c,0,half)
    p.oval(x,y+.046,z,.05,.077,.05,0x7b894f)
  }
}
