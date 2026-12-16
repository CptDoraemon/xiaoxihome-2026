// Measure wall time independently of the simulation's capped delta.
export function quality(resolution,shadows){
  const r=['Low','Med','High'].indexOf(resolution),s=['Off','Low','Med','High'].indexOf(shadows);
  const levels=r<0&&s<0?[[0,0],[0,1],[1,1],[1,2],[2,2],[2,3]]:
    r<0?[0,1,2].map(i=>[i,s]):s<0?[0,1,2,3].map(i=>[r,i]):[[r,s]];
  const blocked=[],penalty=[];
  let level=s<0?1:0,frames=0,elapsed=0,time=0,cooldown=0,stable=0;
  return {
    get current(){return levels[level]},
    sample(delta){
      if(levels.length===1)return false;
      if(delta>.25||delta<=0){elapsed=frames=0;return false}
      time+=delta;
      if(time<cooldown)return false;
      elapsed+=delta;
      frames++;
      if(elapsed<1)return false;
      const fps=frames/elapsed;
      if(time-stable>=30)penalty[level]=8;
      if(fps>=38&&elapsed<2)return false;
      elapsed=frames=0;
      const next=level+(fps<38?-1:fps>=52?1:0);
      if(!levels[next]||next===level||next>level&&blocked[next]>time)return false;
      if(next<level){
        blocked[level]=time+(penalty[level]||8);
        penalty[level]=Math.min(60,(penalty[level]||8)*2);
      }
      cooldown=time+((levels[next][1]===0)!==(levels[level][1]===0)?1.5:1);
      stable=time;
      level=next;
      return true;
    }
  };
}
