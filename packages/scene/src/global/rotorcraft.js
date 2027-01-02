import {barrelHeat,hotSteel,hotTube} from './barrel-heat.js'
import {flash,mountedFlash} from './flash.js'

const black=0x182227,graphite=0x303c42,iron=0x4d5a5e,alloy=0x869492
const glass=0x163849,coating=0x326378,shine=0x79b8c1,amber=0xffac38,red=0xed5127
const half=Math.PI/2,sides=[-1,1]

// A strut between two hard points in the airframe's right/forward/up axes.
function strut(p,x,y,z,u,v,h,r,color){
  const dx=u-x,dy=v-y,dz=h-z
  p.tube((x+u)/2,(y+v)/2,(z+h)/2,r,r,Math.hypot(dx,dy,dz),color,
    Math.atan2(dx,dy),-Math.atan2(Math.hypot(dx,dy),dz))
}
// Visual inertia only. Integrate a linear speed ramp so that the blade
// phase survives changing seats, stopping, and rendering at a different Hz.
const drives=new WeakMap()
export function rotorDrive(v,t){
  const turning=!!v.seats[0]||v.z>0
  let state=drives.get(v)
  if(!state||t<state.time){
    state={time:t,speed:v.z>0?1:0,angle:.4}
    drives.set(v,state)
  }
  const dt=t-state.time
  const slope=turning?1/.85:-1/2.8
  const ramp=Math.min(dt,((turning?1:0)-state.speed)/slope)
  const speed=Math.min(1,Math.max(0,state.speed+slope*ramp))
  state.angle+=16*(speed*dt+(state.speed-speed)*ramp*.5)
  state.time=t
  state.speed=speed
  return state
}
// A single translucent sweep per rotor follows the blade count and phase.
// Fade in with RPM so parked blades keep their hard silhouette.
export function rotorMaterial(T){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      varying vec2 site;
      varying vec2 drive;
      void main(){
        site=uv*2.-1.;
        drive=instanceColor.xy;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 site;
      varying vec2 drive;
      void main(){
        float r=length(site);
        if(r>1.||r<.108)discard;
        float phase=fract(-atan(site.x,site.y)*drive.y/6.2831853+.005);
        float blur=1.-smoothstep(.005,.51*drive.x,phase);
        float tip=smoothstep(.944,.966,r);
        float alpha=smoothstep(.21,.94,drive.x)*(.048+.24*blur)*smoothstep(.13,.26,r)*(1.-smoothstep(.99,1.,r));
        gl_FragColor=vec4(mix(vec3(.026,.046,.053),vec3(.89,.451,.066),tip),alpha);
        #include <colorspace_fragment>
      }`
  })
}
function rotor(p,v,t,near,attack,reduced){
  const {box,tube}=p,span=attack?7.92:8.77
  const state=rotorDrive(v,t),blades=attack||!v.model?4:6
  const angle=reduced?.4:state.angle,speed=state.speed
  if(near&&speed>.21&&!reduced){
    p.sweep(0,0,4.251+.083*speed,2*span,2*span,1,{speed,blades},angle)
    p.joint(.577,-8.41,3.33,0,angle*2.4,0,()=>p.sweep(0,0,0,3.02,3.02,1,{speed,blades:4},0,0,half))
  }
  tube(0,0,3.812,.269,.269,1.029,alloy)
  tube(0,0,3.634,1.024,1.024,.191,graphite)
  tube(0,0,4.18,.857,.857,.196,iron)
  tube(0,0,4.36,.504,.504,.228,black)
  for(let j=0;j<blades;j++){
    const phase=angle+j*2*Math.PI/blades
    p.joint(0,0,4.249,phase,-.028+.047*speed,0,()=>{
      box(0,.718,0,.204,1.172,.146,iron)
      box(0,span*.5+.31,0,.391,span-1.29,.058,graphite,0,0,.062)
      box(.039,span-.156,0,.381,.39,.06,amber,.21)
      if(!near)return
      box(-.15,span*.5+.32,.029,.057,span-1.36,.036,alloy)
      box(0,1.355,0,.426,.265,.077,black)
      tube(0,.741,0,.206,.206,.268,alloy)
      strut(p,.067,.362,-.63,.128,.812,.013,.055,iron)
    })
  }
  tube(.157,-8.41,3.33,.329,.329,.863,iron,0,0,half)
  for(let j=0;j<4;j++){
    const phase=angle*2.4+j*half
    // Local forward maps to -Z. Rotate the blade centre and tip with
    // the same sign as the pitch of the vertical blade.
    const s=-Math.sin(phase),c=Math.cos(phase)
    box(.573,-8.41+.747*s,3.33+.747*c,.068,.181,1.41,black,0,phase)
    box(.573,-8.41+1.414*s,3.33+1.414*c,.072,.189,.21,amber,0,phase)
  }
  tube(.615,-8.41,3.33,.211,.211,.125,alloy,0,0,half)
}

function tail(p,v,t,near,paint,trim,stripe,attack){
  const {box,tube}=p,w=attack?1.4:1.96
  // The narrow end of the cone meets the gearbox below the tail fin.
  p.cone(0,-5.417,2.229,w,w,6.323,paint,0,half+.161)
  box(0,-8.371,3.278,.265,1.092,2.73,trim,0,-.341)
  box(0,-8.732,4.385,.303,1.184,.262,stripe,0,-.341)
  box(0,-7.393,2.612,4.058,.854,.148,paint)
  box(0,-8.99,4.586,.115,.281,.126,red)
  if(!near)return
  if(t%1<.13)p.glow(0,-8.99,4.62,.624,.624,.624,red)
  strut(p,0,-7.895,2.56,0,-9.548,1.117,.087,graphite)
  strut(p,0,-8.23,2.16,0,-9.444,1.181,.062,alloy)
  strut(p,0,-3.24,2.661,0,-7.81,2.946,.114,trim)
  for(const s of sides){
    box(1.985*s,-7.393,2.609,.121,.875,.191,stripe)
    box(s*.149,-8.604,3.76,.073,.476,.346,paint,0,-.312)
    box(s*.151,-8.536,3.813,.077,.303,.082,alloy,0,-.312)
  }
  for(let j=0;j<3;j++){
    const d=w*(.707-j*.031)
    tube(0,-5.307-j*.306,2.21+j*.05,d,d,.167,j===1?stripe:trim,0,half+.161)
  }
}

function engines(p,attack,near,paint,trim){
  const {tube,box}=p
  p.hull(0,-.806,3.111,1.464,3.451,.877,trim)
  for(const s of sides){
    const x=s*(attack?.884:1.116)
    tube(x,-1.332,2.984,1.038,1.048,3.443,paint,0,half)
    tube(x,.415,2.987,.941,.941,.116,graphite,0,half)
    tube(x,.498,2.987,.791,.791,.084,black,0,half)
    tube(x,-3.276,3.043,.795,.795,.863,iron,.22*s,half-.129)
    tube(x-.103*s,-3.722,3.102,.674,.674,.072,black,.22*s,half-.129)
    if(!near)continue
    for(const y of [-2.807,-.837,.216])tube(x,y,2.98,1.067,1.051,.079,trim,0,half)
    for(let i=-2;i<=2;i++){
      box(x+i*.126,.55,2.987,.046,.062,.692-.049*i*i,iron)
      box(x+s*.524,-1.752+i*.216,2.994,.074,.108,.35,graphite,0,.322)
    }
    tube(x-.127*s,-3.763,3.11,.379,.379,.087,graphite,.22*s,half-.129)
    for(let i=0;i<4;i++)box(x-.131*s,-3.764,3.106,.04,.035,.577,iron,0,0,i*.785)
  }
  if(near)for(let i=0;i<6;i++)box(0,-1.826+i*.171,3.563,.848,.071,.062,black)
}

function gunship(p,v,t,near,paint,trim,stripe){
  const {tube,box,oval}=p
  const pilot=v.seats[0]??v.automatic,gunner=v.seats[1]??v.coverGunner
  p.cabin(0,-.132,1.838,2.014,7.134,2.51,paint)
  p.armour(0,2.749,1.413,1.883,4.728,1.486,trim)
  p.glazing(0,1.194,2.795,1.847,3.721,1.548,glass)
  p.glazing(0,3.231,2.204,1.674,3.011,1.339,coating)
  box(0,2.157,2.75,1.494,.123,1.07,trim,0,.18)
  box(0,1.124,3.552,1.351,1.368,.117,paint)
  box(0,3.054,2.857,1.119,.938,.098,trim)
  strut(p,0,3.48,2.889,0,4.283,2.757,.081,graphite)
  strut(p,0,4.283,2.757,0,4.793,2.049,.081,graphite)
  for(const s of sides){
    // Stepped tandem canopy frames, glazed access doors and wing pylons.
    strut(p,.658*s,3.533,2.85,.864*s,3.69,1.975,.094,trim)
    strut(p,.658*s,3.533,2.85,.588*s,4.193,2.784,.068,trim)
    strut(p,.588*s,4.193,2.784,.569*s,4.602,2.008,.062,iron)
    strut(p,.657*s,1.821,3.566,.885*s,2.477,2.192,.111,trim)
    strut(p,.696*s,.42,3.521,.967*s,.188,2.163,.101,trim)
    strut(p,.696*s,.42,3.521,.762*s,1.893,3.534,.086,trim)
    box(.931*s,1.235,2.159,.105,2.349,.106,graphite)
    box(.811*s,3.181,1.922,.124,1.573,.115,trim,0,-.112)
    p.hull(.972*s,-.642,1.818,.281,2.935,1.16,trim)
    box(1.106*s,-1.027,2.016,.072,.791,.131,stripe)
    p.armour(2.05*s,-.339,1.576,3.16,1.581,.386,paint,0,0,-s*.074)
    box(s*2.454,-.217,1.33,.241,1.203,.383,graphite)
    tube(s*2.454,.016,.953,.832,.832,2.621,trim,0,half)
    tube(s*2.454,1.343,.953,.787,.787,.136,graphite,0,half)
    tube(s*2.454,-1.301,.953,.715,.715,.13,black,0,half)
    box(s*3.412,-.24,1.217,.169,1.124,.539,iron)
    tube(s*3.412,.174,.986,.226,.225,2.593,graphite,0,half)
    p.cone(s*3.412,1.566,.986,.217,.217,.353,alloy,0,-half)
    if(!near)continue
    for(const d of sides){
      tube(s*2.454,d*.964,.953,.868,.868,.102,iron,0,half)
      box(s*3.412+d*.116,-.781,.986,.264,.425,.051,trim,0,-.151)
    }
    for(let i=-1;i<6;i++){
      const x=s*2.454+(i<0?0:.228*Math.cos(i*Math.PI/3))
      const z=.953+(i<0?0:.228*Math.sin(i*Math.PI/3))
      tube(x,1.445,z,.19,.19,.077,iron,0,half)
      const loaded=v.ammo.Rockets>2*(i+1)+(s>0?1:0)
      tube(x,1.488,z,.133,.133,.031,loaded?alloy:black,0,half)
    }
    box(s*3.544,-.29,1.482,.115,.58,.142,s<0?red:0x49d1a7)
    box(s*.984,1.149,1.988,.082,.551,.074,black)
    for(let j=0;j<4;j++)box(.995*s,.872+j*.187,1.431,.071,.094,.347,iron,0,.216)
    strut(p,1.003*s,2.082,1.32,1.293*s,2.082,1.034,.063,iron)
    strut(p,1.003*s,.907,1.32,1.293*s,.907,1.034,.063,iron)
    box(s*1.294,1.491,1.034,.1,1.243,.079,alloy)
  }
  oval(0,4.824,1.657,.977,.903,.988,iron)
  box(0,5.173,1.681,.621,.231,.417,black)
  for(const s of sides)tube(s*.145,5.304,1.673,.218,.218,.087,s>0?shine:glass,0,half)
  p.joint(0,3.973,.985,(gunner?.yaw??v.yaw)-v.yaw,(gunner?.pitch??v.pitch)-v.pitch,0,()=>{
    oval(0,0,0,.663,.804,.602,graphite)
    box(0,.329,0,.321,.752,.253,iron)
    for(const x of [-.057,.057])hotTube(p,x,1.198,0,.097,1.422,black,barrelHeat(v,1,t))
    for(const y of [.852,1.789])tube(0,y,0,.236,.236,.099,graphite,0,half)
    mountedFlash(p,0,1.937,0,1.76,t-gunner?.fired,gunner,'Autocannon')
  })
  if(pilot?.firedWeapon==='Rockets')flash(p,v.ammo.Rockets%2?2.454:-2.454,1.538,.953,2.34,t-pilot.fired,pilot)
}

function transport(p,v,t,near,paint,trim,stripe){
  const {box,tube,oval}=p
  p.cabin(0,.021,1.704,2.913,8.46,2.69,paint)
  p.glazing(0,2.846,2.273,2.842,4.495,1.979,glass)
  p.cabin(0,3.834,1.398,2.501,2.822,1.283,trim)
  box(0,2.639,3.235,2.134,1.903,.167,paint,0,-.079)
  strut(p,0,3.546,3.247,0,4.398,3.087,.097,graphite)
  strut(p,0,4.398,3.087,0,5.146,2.062,.113,graphite)
  oval(0,5.042,1.486,.807,.486,.513,graphite)
  for(const s of sides){
    strut(p,1.143*s,3.581,3.24,1.395*s,3.835,1.909,.108,trim)
    strut(p,1.129*s,3.629,3.214,.972*s,4.357,3.078,.092,trim)
    strut(p,.972*s,4.357,3.078,1.25*s,4.437,1.981,.091,trim)
    strut(p,1.12*s,2.077,3.279,1.444*s,2.213,1.728,.136,trim)
    box(1.405*s,2.952,1.817,.181,1.769,.347,paint)
    box(1.456*s,.01,2.003,.146,3.925,2.165,graphite)
    box(1.539*s,.424,1.958,.056,2.454,1.906,black)
    for(const h of [1.02,2.934])box(1.549*s,.04,h,.209,4.667,.141,trim)
    box(1.543*s,-1.823,1.979,.201,1.985,1.969,paint)
    box(1.654*s,-1.654,2.292,.053,1.316,.936,graphite)
    box(1.692*s,-1.654,2.292,.052,1.156,.796,coating)
    box(1.676*s,-1.807,1.463,.061,1.859,.221,stripe)
    for(const k of sides){
      strut(p,1.066*s,k*1.617,.988,1.65*s,k*1.617,.262,.149,graphite)
      tube(1.664*s,k*1.697,.296,.617,.617,.28,black,0,0,half)
      tube(1.799*s,k*1.697,.296,.341,.341,.095,iron,0,0,half)
    }
    // A fast-rope team needs the full width of the door and a free
    // rope path. The crew-operated gun station is fitted on other lifts.
    if(v.ropeAt!=null){
      box(1.79*s,0,.939,.61,3.25,.122,iron)
      if(near){
        box(2.082*s,0,.949,.04,3.21,.087,amber)
        box(1.543*s,0,2.624,.081,3.36,.072,alloy)
        for(const y of [-1.46,-.46,.54,1.54]){
          box(1.63*s,y,1.96,.066,.078,1.34,alloy)
          box(1.63*s,y,2.15,.075,.09,.47,amber)
        }
      }
      continue
    }
    if(!near)continue
    box(1.828*s,.243,.866,.418,2.334,.093,iron)
    for(const k of sides)box(1.622*s,k*.818+.354,1.986,.126,.081,1.591,alloy)
    box(1.772*s,.568,1.766,.121,1.929,.073,iron)
    box(1.682*s,-1.013,1.771,.106,.357,.076,black)
    for(const y of [-.271,.894]){
      box(1.607*s,y,1.519,.232,.575,.179,trim)
      box(1.611*s,y,1.877,.216,.068,.726,alloy)
    }
    const gunner=v.seats[s<0?1:2]
    if(gunner){
      p.hull(s*1.777,.592,1.942,.533,.603,.733,trim)
      oval(s*1.808,.592,2.447,.49,.464,.483,graphite)
      box(s*2.031,.592,2.457,.095,.335,.128,coating)
    }
    tube(s*1.988,.632,1.598,.124,.124,1.183,iron)
    p.joint(s*1.991,.632,2.081,gunner?gunner.yaw-v.yaw:s*half,gunner?.pitch||0,0,()=>{
      box(0,.244,0,.432,.668,.392,graphite)
      const heat=barrelHeat(v,s<0?1:2,t)
      hotTube(p,0,.893,0,.197,1.173,black,heat)
      tube(0,1.321,0,.247,.247,.222,hotSteel(iron,heat*.65),0,half)
      mountedFlash(p,0,1.51,0,1.52,t-gunner?.fired,gunner,'Minigun')
    })
  }
}

export function helicopter(p,v,t,stripe,near,reduced){
  const attack=v.type==='gunship'
  const paint=v.model?0x778b90:attack?0x646f5f:0x657479
  const trim=v.model?0x566976:attack?0x465349:0x3f5155
  tail(p,v,t,near,paint,trim,stripe,attack)
  if(attack)gunship(p,v,t,near,paint,trim,stripe)
  else transport(p,v,t,near,paint,trim,stripe)
  engines(p,attack,near,paint,trim)
  rotor(p,v,t,near,attack,reduced)
  if(attack)for(const s of sides){
    p.tube(1.225*s,.22,.173,.145,.145,5.212,graphite,0,half)
    strut(p,1.225*s,2.804,.17,1.225*s,3.356,.49,.145,graphite)
    for(const j of sides)strut(p,.731*s,1.486*j,1.17,1.225*s,1.615*j,.18,.158,iron)
  }
}
