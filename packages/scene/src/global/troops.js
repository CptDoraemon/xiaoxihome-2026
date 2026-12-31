import {flash} from './flash.js'
import {launcherPhase} from './config.js'

export const teams=[0xff5c42,0x328efe]
const boot=0x202c30,rifle=0x29343c,strap=0x393e35,cloth=[0xbca073,0x54798b],armor=[0x716444,0x384f59]
export function soldier(p,a,time,near,x=0,y=0,z=0,seated=false){
  const {box,oval,hull,tube}=p
  const uniform=cloth[a.team],vest=armor[a.team],stripe=teams[a.team]
  if(!seated&&(a.prone||a.down||a.swim)){
    const h=a.swim?.03:.27
    oval(0,0,h,.56,1.42,.38,uniform)
    hull(0,-.18,h+.14,.52,.77,.29,vest)
    oval(0,.56,h+.17,.37,.43,.42,vest)
    for(const s of [-1,1]){
      box(s*.156,-.6,h-.03,.235,.72,.25,vest)
      box(s*.31,.36,h,.15,.59,.19,uniform,.27*s)
    }
    if(!a.down)box(.25,.76,h+.03,.11,.96,.13,rifle)
    return
  }
  const moving=!seated&&(a.input?.f||a.input?.r)
  const phase=time*(a.input?.run?13:9)+a.i
  const stride=moving?Math.sin(phase):0
  const low=seated?.36:a.low?.39:0
  const h=z-low+Math.abs(stride)*.044
  if(!seated)for(const s of [-1,1]){
    // Use the same knee for both sections so the stride cannot separate them.
    const lift=moving?Math.max(0,s*Math.cos(phase))*.151:0,xLeg=s*.134
    const foot=s*stride*(a.low?.19:.32),ankle=z+.11+lift
    const knee=foot*.49+lift*.81+low*.7+.038,kneeZ=z+.459-low*.18+lift*.36
    const hip=h+.875
    box(xLeg,knee*.5,(hip+kneeZ)/2,.22,.25,Math.hypot(knee,hip-kneeZ)+.06,uniform,0,Math.atan2(knee,hip-kneeZ))
    box(xLeg,(knee+foot)/2,(kneeZ+ankle)/2,.19,.226,Math.hypot(foot-knee,kneeZ-ankle)+.06,vest,0,Math.atan2(foot-knee,kneeZ-ankle))
    if(near){
      box(xLeg,foot+.059,ankle-.01,.212,.349,.19,boot)
      hull(xLeg,knee+.111,kneeZ,.2,.13,.2,strap)
    }
  }
  hull(x,y,h+1.15,.59,.4,.65,uniform)
  box(x,y,h+1.2,.498,.414,.486,vest)
  box(x,y-.257,h+1.17,.445,.228,.537,vest)
  box(x,y-.376,h+1.24,.27,.023,.078,stripe)
  oval(x,y+.034,h+1.578,.331,.345,.386,a.i%3?0xb98055:0x915e42)
  oval(x,y+.006,h+1.727,.423,.473,.294,vest)
  for(const s of [-1,1]){
    box(x+s*.286,y+.051,h+1.259,.183,.25,.312,uniform,0,.37)
    box(x+s*.291,y+.05,h+1.27,.195,.25,.081,stripe,0,.37)
    if(!seated&&s<0)box(x-.073,y+.34,h+1.184,.155,.57,.17,vest,.73,.32)
    else box(x+s*.239,y+.247,h+1.19,.15,.39,.164,vest,-s*.32,.29)
  }
  if(near){
    box(x,y,h+.914,.531,.447,.097,strap)
    box(x,y+.185,h+1.59,.352,.066,.116,boot)
    box(x,y+.223,h+1.61,.286,.012,.036,0x86afb0)
    box(x,y+.177,h+1.493,.236,.071,.098,vest)
    box(x,y+.159,h+1.717,.32,.143,.04,vest)
    box(x,y-.381,h+1.073,.37,.047,.138,strap)
    for(const s of [-1,1]){
      box(x+s*.168,y-.367,h+1.213,.046,.058,.399,strap)
      box(x+s*.19,y-.379,h+1.15,.051,.075,.071,0xa29b73)
      box(x+s*.192,y,h+1.575,.075,.147,.206,boot)
      box(x+s*.156,y+.215,h+1.269,.067,.076,.366,strap)
      box(x+s*.117,y+.246,h+1.059,.199,.12,.209,vest)
      if(!seated&&s<0)oval(x+.127,y+.55,h+1.258,.167,.201,.169,boot)
      else oval(x+s*.169,y+.415,h+1.253,.144,.21,.159,boot)
    }
    if(a.role===0){
      box(x,y-.406,h+1.078,.112,.016,.034,0xffefdc)
      box(x,y-.406,h+1.078,.034,.016,.11,0xffefdc)
    }
    if(a.role===1)tube(x-.19,y-.25,h+1.3,.028,.028,.99,boot)
    if(a.role===2)box(x+.223,y-.27,h+1.03,.131,.201,.236,0x777954)
  }
  if(seated)return
  if(a.slot>=3){
    if(a.slot===3)oval(.13,.529,h+1.296,.145,.142,.186,0x69734f)
    else if(a.slot===6)box(.132,.592,h+1.339,.053,.271,.028,0xcfdbda,0,.49)
    else if(a.slot===5&&a.role===3){
      for(const s of [-1,1])tube(s*.096,.37,h+1.616,.14,.14,.29,boot,0,Math.PI/2)
    }else box(.06,.52,h+1.294,.41,.213,.229,vest)
    return
  }
  if(a.slot===2&&a.role===1){
    const angle=(a.pitch||0)-.61*Math.sin(Math.PI*(launcherPhase(a,time)??0))
    tube(.218,.264,h+1.453,.163,.163,1.19,0x606945,0,angle+Math.PI/2)
    for(const d of [-.52,.51]){
      tube(.218,.264+d*Math.cos(angle),h+1.453+d*Math.sin(angle),.194,.194,.076,boot,0,angle+Math.PI/2)
    }
    flash(p,.218,.264+.61*Math.cos(angle),h+1.453+.61*Math.sin(angle),1.52,time-a.fired,a)
    return
  }
  const length=a.role===3?1.22:.96
  box(.15,.49,h+1.307,.113,length*.67,.149,rifle)
  if(near){
    tube(.15,.3,h+1.423,.08,.08,.207,boot,0,Math.PI/2)
    box(.15,.52,h+1.175,.089,.127,.226,boot,0,.2)
  }
  tube(.15,.46+length*.46,h+1.32,.057,.057,length*.42,boot,0,Math.PI/2)
  if(a.slot===2)tube(.15,.697,h+1.224,.104,.104,.413,boot,0,Math.PI/2)
  flash(p,.15,a.slot===2?.923:.46+length*.67,h+(a.slot===2?1.224:1.32),.82,time-a.fired,a)
}
