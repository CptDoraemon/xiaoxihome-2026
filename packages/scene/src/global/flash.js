import {shooterFinish} from './shot-finish.js'
// One quad per firing barrel. Project its forward axis into the eye plane so
// the same flash reads as a crown from behind and a jet from the side.
export function flashMaterial(T){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:`
      varying vec2 xy;
      varying vec3 pulse;
      varying float side;
      void main(){
        mat4 mv=modelViewMatrix*instanceMatrix;
        vec3 dir=-normalize(mv[2].xyz);
        side=length(dir.xy);
        vec2 forward=side>.0001?dir.xy/side:vec2(1.,0.);
        vec2 local=position.xy*2.;
        xy=vec2(dot(local,forward),dot(local,vec2(-forward.y,forward.x)));
        pulse=instanceColor;
        vec4 centre=mv[3];
        centre.xy+=position.xy*length(mv[0].xyz);
        gl_Position=projectionMatrix*centre;
      }`,
    fragmentShader:`
      varying vec2 xy;
      varying vec3 pulse;
      varying float side;
      void main(){
        float t=pulse.x,seed=pulse.y;
        vec2 p=xy/(.91+.08*sin(seed)-.45*t*t);
        float reach=side*max(0.,p.x);
        float a=atan(p.y,p.x+.00001)+seed+.37*t;
        float r=length(p);
        float ports=pulse.z;
        float crown=pow(.5+.5*cos(ports*a+.42*sin(3.*a)),6.);
        float tip=pow(.5+.5*cos((ports*2.-1.)*a+seed),18.);
        float spokes=.16+crown*(.44+.13*cos(11.*a))+tip*.24;
        float star=r/spokes;
        float flow=length(vec2(p.x-.78*reach,p.y*(1.08+.46*sin(19.*reach+seed))));
        float flame=min(star,flow*(4.+t));
        float flare=exp(-5.2*r)*(1.-t);
        float opacity=1.-smoothstep(.23,1.07,flame);
        float spark=pow(.5+.5*cos(13.*a+seed),90.)*
          (1.-smoothstep(.0,.095,abs(r-.32-.53*t-.093*sin(7.*a))));
        float heat=1.-smoothstep(.08,.86,flame+.26*t);
        vec3 color=mix(vec3(1.,.102,.008),vec3(1.,.68,.057),heat);
        color=mix(color,vec3(1.,1.,.87),smoothstep(.63,1.,heat));
        float alpha=max(max(opacity,spark),flare*.91)*(1.-smoothstep(.3,1.,t));
        if(ports<.5){
          // A short gas pulse behind the suppressor cap, with no radial jets.
          alpha=.55*exp(-9.*r)*(1.-smoothstep(.03,.58,t));
          color=mix(vec3(1.,.29,.06),vec3(1.,.78,.43),flare);
        }
        gl_FragColor=vec4(color,alpha*(1.-smoothstep(.83,1.,r)));
        #include <colorspace_fragment>
      }`
  })
}

// Continuous drift keeps the plume moving across the last shot and vent.
export function barrelSteam(p,x,y,z,t,amount,scale=1){
  if(amount<=.005)return
  for(let j=0;j<5;j++){
    const u=(t*1.12+j*.2)%1
    const dx=.063*Math.sin(6*u+t*2.1)*u
    p.puff(x+dx*scale,y+(.036+.18*u)*scale,z+(.036+.33*u)*scale,(.042+.18*u)*scale,
      amount*.24*Math.sin(u*Math.PI),(.083+.32*u)*scale,0xc2ccc7)
  }
}

// Heat belongs to the selected gun, even after its operator changes.
// The last shot still belongs to the actor who fired it.
export function mountedFlash(p,x,y,z,size,age,source,name){
  const vent=p.cooling
  if(vent&&vent.actor===source&&vent.weapon===name)
    barrelSteam(p,x,y,z,vent.time,vent.amount,size*1.55)
  if(source?.firedWeapon===name)flash(p,x,y,z,size,age,source)
}

export function flash(p,x,y,z,size,age,source){
  if(!(age>=0&&age<.083))return
  const t=age/.083,k=1-t,{ports,scale}=shooterFinish(source)
  const w=size*scale
  // The transform also anchors the tracer. Changing the petals must not
  // move that point or drop the shot from the muzzle map.
  p.flame(x,y+size*.042,z,w,w,w,{t,phase:11*Math.sin(source.fired*279.4),ports,source})
  if(ports)p.glow(x,y+size*.112,z,.44*w*k,.85*w*k,.44*w*k,0xff7622)
}
