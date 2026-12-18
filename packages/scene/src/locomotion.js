// Run is the only commanded speed. Slower samples keep the feet in sync
// during acceleration, braking and wall slides.
// A stride is one full left-right cycle. Contact is the distance covered
// from heel strike to toe-off, in metres. The foot pivots over the sole.
export const gaits={
  Walk:{speed:1.9,steps:120,contact:.49},
  Jog:{speed:3.4,steps:164,contact:.46},
  Run:{speed:4.8,steps:200,contact:.34}
};
const clamp=t=>Math.min(1,Math.max(0,t));
const mix=(a,b,t)=>a+(b-a)*t;
function ease(t){
  const u=clamp(t);
  return u*u*(3-2*u);
}

// Integrate a small velocity lag analytically. Starting and stopping over
// the same interval preserves overall travel distance at different rates.
export function footMotion(){
  let vx=0,vz=0;
  const tau=.055;
  return {
    stop(){vx=vz=0},
    step(dt,x,z){
      const gain=1-Math.exp(-dt/tau);
      const nextX=vx+(x-vx)*gain,nextZ=vz+(z-vz)*gain;
      const result=[x*dt+(vx-nextX)*tau,z*dt+(vz-nextZ)*tau];
      vx=Math.abs(nextX)<.001?0:nextX;
      vz=Math.abs(nextZ)<.001?0:nextZ;
      return result;
    }
  };
}

// Cubic Hermite pose track. Values and endpoint slopes are in normalized
// swing time. Matching the ground velocity on both ends softens toe-off
// and touchdown, even on the short legs of the explorer.
function curve(t,a,b,va=0,vb=0){
  return mix(a,b,t*t*(3-2*t))+t*(1-t)*((1-t)*va-t*vb);
}

export function gaitCycle(){
  let turn=0,weight=0,pace=0,landing=0,airborne=false;
  const state={};
  function advance(distance,dt,air,reset){
    const speed=dt>0?Math.min(gaits.Run.speed,distance/dt):0;
    if(reset){
      turn=weight=pace=landing=0;
      airborne=false;
    }
    if(airborne&&!air&&!reset)landing=1;
    airborne=air;
    const moving=!air&&!reset&&speed>.05;
    weight=mix(weight,moving?1:0,1-Math.exp(-dt*(moving?24:18)));
    if(weight<.001&&!moving)weight=turn=0;
    if(moving)pace=mix(pace||speed,speed,1-Math.exp(-dt*18));
    if(!weight)pace=0;
    const jog=ease((pace-gaits.Walk.speed)/(gaits.Jog.speed-gaits.Walk.speed));
    const run=ease((pace-gaits.Jog.speed)/(gaits.Run.speed-gaits.Jog.speed));
    const blend=(a,b,c)=>a+(b-a)*jog+(c-b)*run;
    const cadence=blend(gaits.Walk.steps,gaits.Jog.steps,gaits.Run.steps);
    const stride=Math.max(gaits.Walk.speed,pace)*120/cadence;
    if(moving)turn=(turn+distance/stride)%1;
    const contact=blend(gaits.Walk.contact,gaits.Jog.contact,gaits.Run.contact);
    const stance=contact/stride;
    const beat=(turn%.5)*2;
    const wave=Math.cos(2*Math.PI*(turn-stance*.5));
    // Weight transfer goes through the supporting leg, then rises as
    // the rear heel leaves the ground. Keep the hat comparatively level.
    const push=Math.sin(Math.PI*beat)**2;
    const spring=blend(.013,.019,.046)*push;
    const drop=.03-spring+.018*landing;
    landing*=Math.exp(-dt*14);
    Object.assign(state,{turn,weight,jog,run,stance,stride,contact,wave,drop,push,landing});
    return state;
  }
  return {advance};
}

export function footTarget(state,side,scale){
  const {turn,jog,run,stance,stride,contact}=state;
  const f=(turn+(side>0?.5:0))%1;
  const strike=.184-.011*jog-.003*run;
  const end=strike-contact;
  const heel=-.24+.07*jog+.03*run;
  const toe=.59-.025*jog+.092*run;
  let z,pitch,lift=0;
  if(f<stance){
    const t=f/stance;
    z=strike-t*contact;
    pitch=heel*(1-ease(t/.27))+toe*ease((t-.49)/.51);
  }else{
    const t=(f-stance)/(1-stance);
    const back=.14,front=.91;
    const velocity=contact-stride;
    // Heel folds behind the hip. Bring the boot through low, reach
    // forward and start sweeping back just before the next footfall.
    // A run tucks the heel up under the seat instead of trailing it.
    const trailing=-.325-.001*jog+.06*run;
    const reaching=.187-.018*jog+.02*run;
    if(t<back)z=curve(t/back,end,trailing,velocity*back,0);
    else if(t<front)z=curve((t-back)/(front-back),trailing,reaching);
    else z=curve((t-front)/(1-front),reaching,strike,0,velocity*(1-front));
    const fold=.52+.228*jog+.122*run;
    pitch=t<.18?curve(t/.18,toe,fold):t<.62?curve((t-.18)/.44,fold,0):curve(ease((t-.62)/.24),0,heel);
    const clearance=.018+.017*jog+.009*run;
    lift=t<.29?curve(t/.29,0,clearance):curve((t-.29)/.71,clearance,0);
    // Running heel kick, then a knee drive that holds the boot up as it
    // swings through, dropping only just before the next footfall.
    const kick=t<.34?curve(t/.34,0,1):t<.7?curve((t-.34)/.36,1,.55):curve((t-.7)/.3,.55,0);
    lift+=run*.085*kick;
  }
  // The ankle rotates around the point of contact, not the boot centre.
  const pivot=pitch<0?-.123:.249;
  const c=Math.cos(pitch),s=Math.sin(pitch);
  return {z:z/scale+pivot*(1-c)+.168*s,
    y:.168*c+pivot*s+lift/scale,pitch};
}
