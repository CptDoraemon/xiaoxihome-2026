import {clamp,rules} from './config.js'

export const skipDuration=.6
export const fatalDuration=.62
export const braceDuration=.36
export const riseDuration=.78
const ease=t=>{const x=clamp(t,0,1);return x*x*(3-2*x)}
const fall=t=>ease(t/.49)
export function advanceSkip(held,pressed,dt){
  if(!pressed)return 0
  return held+dt+1e-8>=skipDuration?skipDuration:held+dt
}

// Match time drives both camera and model. These offsets never move the
// hit volume, change aim or add a lockout to a successful revive.
export function casualtyPose(a,t,reduced){
  if(a.v||a.drop)return
  const down=a.down||a.dead
  const recovery=a.recovery
  if(!down&&(!recovery||t>=recovery.at+riseDuration||a.fired>=recovery.at||a.input?.zoom))return
  const age=down?t-(a.fellAt??(a.down-rules.down)):t-recovery.at
  const start=down?0:fall(recovery.at-recovery.fellAt)
  const weight=down?fall(age):start*(1-ease(age/riseDuration))
  const impact=down?Math.sin(Math.PI*ease((age-.32)/.33)):0
  const brace=down?ease((age-.14)/.24):start*(1-ease(age/.48))
  return {
    weight:reduced?Number(!!down):weight,
    roll:reduced?0:(a.fallSide||1)*(.24*weight+.056*impact),
    pitch:reduced?0:down?-.14*Math.sin(Math.PI*weight)+.046*weight-.048*impact:
      .046*weight-.116*Math.sin(Math.PI*ease(age/riseDuration)),
    brace:reduced?0:brace,
    lower:reduced?0:down?ease(age/.24):start*(1-ease((age-.28)/.5))
  }
}

// A camera-local glove braces the fall and signals for help. Allocate
// its small instance batches only on the first visible downed frame.
export function rescueHand(T,camera,geo){
  let mount,p
  return (pose,a,t)=>{
    if(!pose?.brace||a.dead){
      if(mount)mount.visible=false
      return
    }
    if(!mount){
      mount=new T.Group();camera.add(mount)
      p=geo.batch(mount,{box:30,oval:6,fabric:4},true)
      p.pose({x:0,y:0,z:0,yaw:0})
    }
    mount.visible=true
    const age=t-(a.fellAt??0),reach=a.down?Math.max(0,Math.sin(age*1.92-.61))**3:0
    const k=pose.brace,glove=0x344438,guard=0x18282a
    mount.position.set(-.162+.03*reach,-.183-.35*(1-k)+.057*reach,-.37-.04*k)
    mount.rotation.set(.28+.78*reach,-.32,-.18-.2*reach,'YXZ')
    p.fabric(0,-.201,0,.11,.112,.308,0x405448,0,Math.PI/2)
    p.box(0,-.091,0,.114,.057,.092,guard)
    p.box(0,-.09,.049,.052,.046,.011,0x587071)
    p.box(0,-.09,.056,.042,.032,.007,0x0a161c)
    p.oval(0,-.005,0,.111,.149,.068,glove)
    p.box(0,.022,.027,.084,.041,.017,guard)
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.024,length=[.059,.078,.088,.077][j],curl=.52-.38*reach+j*.034
      p.joint(x,.042,0,(j-1.5)*.09,curl,0,()=>{
        p.box(0,length*.31,0,.021,length*.62,.026,glove)
        p.box(0,length*.62,.007,.023,.019,.021,guard)
        p.box(0,length*.8,-.007,.02,length*.46,.022,glove,0,-.48)
      })
    }
    p.oval(.057,.011,-.006,.037,.076,.038,glove,.71)
  }
}

// A single clockwise path starts at twelve o'clock. Key release resets
// the same timer that controls the actual skip.
export function skipFrame(c,x,y,w,h,held){
  const k=clamp(held/skipDuration,0,1)
  c.save()
  c.strokeStyle='#adc6cb80';c.lineWidth=1.5;c.strokeRect(x,y,w,h)
  if(k>0){
    c.strokeStyle='#ffcf6e';c.lineWidth=3;c.lineJoin='round'
    const perimeter=2*(w+h)
    c.setLineDash([k*perimeter,perimeter])
    c.beginPath();c.moveTo(x+w/2,y)
    c.lineTo(x+w,y);c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.lineTo(x,y);c.closePath()
    c.stroke()
  }
  c.restore()
}
