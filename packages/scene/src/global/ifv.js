// Tracked infantry carrier. Local dimensions in metres, nose along +Y.
export function carrierModel(p,v,paint,stripe,near){
  const steel=0x343f46,rubber=0x222831,glass=0x25495a
  p.box(0,0,1.14,2.94,6.32,1.27,paint)
  p.box(0,2.84,1.28,2.9,1.12,.92,paint,0,-.42)
  p.box(0,-.3,1.81,2.62,5.45,.28,paint)
  for(const s of [-1,1]){
    p.box(s*1.31,0,.52,.59,6.5,.99,rubber)
    p.box(s*1.51,0,1.17,.22,6.67,.43,steel)
    p.box(s*1.52,-.73,1.55,.13,1.06,.28,stripe)
    p.box(s*.64,-3.19,1.09,1.18,.1,1.36,steel)
    p.box(s*.64,-3.26,1.09,1.09,.08,1.25,paint)
    p.box(s*1.21,3.31,1.21,.29,.12,.17,0xffe79e)
    if(near){
      for(let j=-3;j<=3;j++){
        p.tube(s*1.61,j*.89,.51,.78,.78,.09,steel,0,0,Math.PI/2)
        p.tube(s*1.68,j*.89,.51,.48,.48,.08,paint,0,0,Math.PI/2)
        const t=v.travel*2.45
        p.box(s*1.74,j*.89,.51,.04,.07,.38,steel,0,t)
        p.box(s*1.56,j*.86,1.25,.13,.78,.45,paint)
      }
      for(let j=0;j<4;j++)p.box(s*1.25,-2.19+j*.69,1.974,.18,.54,.13,glass)
      p.box(s*.7,-3.32,1.49,.65,.12,.19,glass)
      p.box(s*.97,2,1.99,.46,.38,.18,glass)
      p.tube(s*1.02,-2.46,2.68,.035,.035,1.65,steel)
    }
  }
  const gunner=v.seats[1]
  p.joint(0,.08,2.1,(gunner?.yaw??v.yaw)-v.yaw,0,0,()=>{
    p.tube(0,0,0,1.82,1.82,.41,steel)
    p.box(0,0,.31,1.62,1.65,.58,paint)
    p.box(0,-.85,.32,1.44,.1,.16,stripe)
    p.box(.5,-.21,.73,.39,.45,.3,glass)
    p.joint(0,0,.39,0,gunner?.pitch||0,0,()=>{
      p.box(0,.91,0,.48,.7,.45,steel)
      p.tube(0,2,0,.16,.16,2.62,steel,0,Math.PI/2)
      p.tube(0,3.36,0,.22,.22,.38,rubber,0,Math.PI/2)
    })
  })
}
