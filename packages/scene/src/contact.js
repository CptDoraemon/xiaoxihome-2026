const {sin,cos,PI,hypot}=Math;

// Pick the smallest change of direction on first contact. Keep the
// chosen side through corners while it remains open. A change of input
// or a stretch of unobstructed travel releases that preference.
export function deflect(yaw,preferred,tryStep,locked=false){
  for(let i=0;i<20;i++){
    const opposite=locked?i>=10:i%2===1;
    const side=opposite?-preferred:preferred;
    const turn=(1+(locked?i%10:Math.floor(i/2)))*PI/12;
    const heading=yaw+side*turn;
    if(tryStep(sin(heading),cos(heading),turn,side))return side;
  }
  return 0;
}

export function walker(p,surface){
  let side=1,remaining=0,heading=0;
  return {
    reset(){side=1;remaining=0},
    move(dx,dz,height){
      const length=hypot(dx,dz);
      if(!length){
        remaining=0;
        const h=surface(p.x,p.z);
        if(h!==null)p.y=h+height;
        return;
      }
      const count=Math.ceil(length/.09),step=length/count;
      const yaw=Math.atan2(dx,dz);
      if(cos(yaw-heading)<.94)remaining=0;
      heading=yaw;
      function advance(x,z){
        const h=surface(x,z);
        if(h===null)return false;
        p.x=x;p.z=z;p.y=h+height;
        return true;
      }
      function slide(x,z,angle){
        // Keep glancing movement fast. A square impact becomes a sidestep.
        const distance=step*Math.max(.52,cos(angle));
        if(surface(p.x+x*.14,p.z+z*.14)===null)return false;
        if(!advance(p.x+x*distance,p.z+z*distance))return false;
        remaining=.36;
        return true;
      }
      for(let i=0;i<count;i++){
        if(advance(p.x+dx/count,p.z+dz/count)){
          remaining-=step;
          continue;
        }
        // Hold the side through inside corners instead of flipping back
        // toward the blockage on every other frame.
        const next=deflect(yaw,side,slide,remaining>0);
        if(!next)break;
        side=next;
      }
    }
  };
}
