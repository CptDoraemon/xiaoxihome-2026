import {clamp} from './config.js'
import {landscapeAt} from './landscapes.js'
import {interiors} from './terrain.js'

// A ten-minute cycle driven by match time. No wall clock or match RNG.
// A single soft flash per strike. Reduce motion disables flashes and rain streaks.
function ramp(t,a,b){
  const f=clamp((t-a)/(b-a),0,1)
  return f*f*(3-2*f)
}
export function weatherAt(t,reduced=false){
  const phase=t%600
  const cloud=ramp(phase,76,174)*(1-ramp(phase,292,400))
  const rain=ramp(phase,171,217)*(1-ramp(phase,265,310))
  const dusk=ramp(phase,336,412)*(1-ramp(phase,495,584))
  const age=(phase-201+19*32)%19
  const flash=reduced||rain<.68?0:ramp(age,0,.11)*(1-ramp(age,.11,.66))
  return {cloud,rain,dusk,flash,age}
}
export function indoors(x,y,z){
  if(landscapeAt(x))return false
  return interiors.some(o=>Math.abs(x-o.x)<o.shell.w&&Math.abs(y-o.y)<o.shell.l&&z<o.top&&z>=o.shell.base-.35)
}

export function weather(T,scene,sun,ambient,sky){
  const dots=1500,g=new T.BufferGeometry(),xyz=[],corners=[]
  for(let i=0;i<dots;i++){
    for(const j of [0,1,2]){
      xyz.push((i*.6180339%1-.5)*26,(i*.343137%1)*15,(i*.75487766%1-.5)*26)
      corners.push(j===0?-1:j===1?1:0,j===2?1:0)
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(corners,2))
  const uniforms={time:{value:0},amount:{value:0}}
  const mat=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      uniform float time;
      varying float opacity;
      void main(){
        vec3 root=position+vec3(time*3.7,-time*21.,time*1.7);
        vec3 rel=mod(root-cameraPosition+vec3(13.,7.5,13.),vec3(26.,15.,26.))-vec3(13.,7.5,13.);
        opacity=(1.-smoothstep(6.,13.,length(rel)))*smoothstep(.76,2.6,length(rel));
        vec4 eye=viewMatrix*vec4(cameraPosition+rel+vec3(.078,-.446,.036)*uv.y,1.);
        eye.x+=uv.x*.009;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      uniform float amount;
      varying float opacity;
      void main(){
        gl_FragColor=vec4(.64,.78,.94,amount*opacity*.44);
        #include <colorspace_fragment>
      }`
  })
  const rain=new T.Mesh(g,mat)
  rain.frustumCulled=false;rain.name='rain';rain.renderOrder=4
  scene.add(rain)
  const clear=new T.Color(0xabe4fc)
  const storm=new T.Color(0x708595),sunset=new T.Color(0xf7af79)
  const warm=new T.Color(0xff9654),cool=new T.Color(0xa9c0dc)
  const direct=new T.Color(0xffedc2),hemi=new T.Color(0xd1eeff)
  ambient.groundColor.setHex(0x8fc6ba)
  function update(camera,time,reduced){
    const {cloud,rain:amount,dusk,flash}=weatherAt(time,reduced)
    const pos=camera.position
    rain.visible=!reduced&&amount>.01&&!indoors(pos.x,-pos.z,pos.y)
    uniforms.time.value=time
    uniforms.amount.value=amount
    scene.fog.color.copy(clear).lerp(storm,.49*cloud+.51*amount).lerp(sunset,dusk).multiplyScalar(1+.24*flash)
    const sunny=(1-cloud)*(1-dusk)
    scene.fog.density=.00105-.00034*sunny+.00027*cloud+.00063*amount
    sun.color.copy(direct).lerp(cool,cloud).lerp(warm,dusk)
    ambient.color.copy(hemi).lerp(cool,.71*cloud+.32*dusk)
    sun.intensity=2.36+.96*sunny-1.27*cloud-.62*amount-.43*dusk+flash*.52
    ambient.intensity=1.76-.29*sunny-.14*cloud-.35*amount-.59*dusk+flash*.55
    sky.set(cloud,amount,dusk,flash)
  }
  return {update,dispose(){g.dispose();mat.dispose()}}
}
