import {clamp} from './config.js'

// Both exterior steering knuckles and the driver's gloves follow this servo.
const steering=new WeakMap()
export function steer(v,t){
  const goal=clamp(v.seats[0]?.input?.r||0,-1,1)
  let q=steering.get(v)
  if(!q||q.t>t||t-q.t>.5){
    q={t,turn:goal}
    steering.set(v,q)
  }
  q.turn+=(goal-q.turn)*(1-Math.exp(-13*(t-q.t)))
  q.t=t
  return q.turn
}

const metal=0x515e5f,black=0x12191d,pad=0x222d2f,edge=0x879292,olive=0x63684d,
  light=0x92f6d5,amber=0xffb34d,sides=[-1,1],half=Math.PI/2
export function jeepCabin(p,v,t,w,reduced){
  const {box,tube}=p,trim=v.model?0x495f52:0x847554
  const turn=steer(v,t),aspect=Math.max(1.12,w)
  const bounce=reduced?0:clamp(v.ride?.heave||0,-.07,.07)*.15
  // Calibrated in the same normalized viewport as the other crew stations.
  box(0,1.16,-.917,2.73,.22,.788,pad)
  box(0,1.074,-.482,2.45,.093,.121,black)
  box(0,1.057,-.422,2.38,.108,.056,trim)
  box(0,1.009,-.455,2.28,.046,.042,metal)
  box(0,1.12,1.083,2.67,.184,.391,trim)
  box(0,1.083,.884,2.46,.116,.073,pad)
  for(const s of sides){
    // Reinforced windshield, folded sun visors and resting wipers.
    box(.807*s,1.03,.21,.121,.154,1.53,trim,0,0,s*.123)
    box(.751*s,1.003,.21,.044,.131,1.54,black,0,0,s*.123)
    box(.737*s,1.003,.21,.009,.136,1.53,metal,0,0,s*.123)
    box(.49*s,1.018,.881,.548,.113,.141,olive,0,.116)
    box(.497*s,.95,.867,.31,.016,.055,metal)
    for(let k=0;k<5;k++)tube(s*(.85-k*.031),.942,-.298+k*.249,.029/aspect,.029,.019,edge,0,half)
    box(.48*s,1.016,-.335,.408,.019,.018,black,0,0,-s*.148)
    box(.333*s,1.006,-.326,.231,.014,.009,metal,0,0,s*.42)
    tube(.232*s,.999,-.382,.047/aspect,.047,.032,black,0,half)
    // Side mirror glass is supplied by the shared rear camera below.
    box(.76*s,.971,-.277,.163,.052,.065,metal,0,0,-s*.7)
    box(.731*s,.94,-.096,.261,.057,.321,black)
    box(.731*s,.904,-.096,.244,.029,.304,edge)
    box(.731*s,.892,-.096,.234,.018,.292,black)
    box(.78*s,.91,-.542,.415,.137,.076,trim,0,0,s*.155)
    for(let j=-3;j<=3;j++)box(s*(.62+.022*j),.979,-.631,.012,.052,.128,black)
  }
  // A recessed instrument cluster, radio, vents and guarded toggle bank.
  box(-.006,1.012,-.652,.44,.114,.342,black)
  box(-.006,.956,-.628,.394,.064,.297,metal)
  box(-.006,.912,-.619,.365,.051,.266,black)
  const dialScale=Math.min(1,aspect/1.78)
  for(const u of [-.065,.085]){
    tube(u*.871,.871,-.604,.222*dialScale/aspect,.222*dialScale,.045,edge,0,half)
    tube(u*.836,.836,-.579,.201*dialScale/aspect,.201*dialScale,.043,black,0,half)
  }
  box(.336,.935,-.656,.403,.087,.327,trim)
  box(.329,.884,-.595,.341,.054,.138,black)
  box(.307,.848,-.566,.222,.027,.089,0x103531)
  for(let j=0;j<6;j++){
    const x=.188+j*.052
    box(x,.87,-.726,.036,.05,.105,black)
    box(x,.836,-.719,.018,.052,.06,j===3?amber:edge,0,.36)
    box(x,.831,-.679,.015,.023,.012,j<3?light:amber)
  }
  for(const x of [.181,.46])tube(x,.851,-.564,.067/aspect,.067,.069,metal,0,half)
  box(.169,.741,-.833,.082,.124,.347,black,0,0,.126)
  tube(.143,.739,-.686,.106/aspect,.106,.122,metal,0,0,.12)
  // Wheel, spokes, horn, index stripe and leather gloves share the pivot.
  const cx=-.187,cy=.51,cz=-.407+bounce
  const angle=turn*1.036
  tube(cx,.689,-.463,.128/aspect,.128,.388,black,0,1.31)
  const xAt=a=>cx+.171*Math.sin(a)/aspect
  const zAt=a=>cz+.171*Math.cos(a)
  for(let j=0;j<32;j++){
    const a=j*Math.PI/16+angle
    const u=xAt(a),h=zAt(a)
    const dx=Math.cos(a)/aspect,dz=-Math.sin(a)
    box(u,cy,h,.035*Math.hypot(dx,dz)+.008,.037,.024,j?black:amber,0,0,Math.atan2(dz,dx))
  }
  for(const a of [angle-1.31,angle+1.31,angle+Math.PI]){
    const dx=Math.sin(a)/aspect,dz=Math.cos(a)
    box(cx+.092*dx,cy+.005,cz+.092*dz,.033,.028,.149*Math.hypot(dx,dz),metal,0,0,-Math.atan2(dx,dz))
  }
  tube(cx,cy,cz,.123/aspect,.123,.062,pad,0,half)
  tube(cx,cy-.034,cz,.082/aspect,.082,.015,metal,0,half)
  for(const s of sides){
    const a=angle+s*1.25,x=xAt(a),h=zAt(a)
    box(x,cy-.02,h,.089/aspect,.061,.082,olive,0,0,-a)
    for(let j=-1;j<=2;j++)box(xAt(a+j*.068),cy-.042,zAt(a+j*.068),.035/aspect,.031,.027,pad,0,0,-a)
    box(x-s*.024/aspect,cy-.047,h+.006,.021,.027,.061,black,0,0,s*.51)
    box(x+.027*s,cy-.048,h-.134,.096/aspect,.087,.248,trim,0,-.31,s*.147)
  }
}

// One low-resolution, reversed view supplies both side mirrors. No target
// exists until the player first enters the driver's seat in first person.
export function rearView(T,renderer,scene,camera,root){
  const rear=new T.PerspectiveCamera(42,3.5,.34,3900),planes=[]
  rear.name='jeep mirrors'
  const frustum=new T.Frustum(),projection=new T.Matrix4()
  let target,mat,active=false,due=false,last=-1,vehicle
  function create(){
    target=new T.WebGLRenderTarget(420,120,{depthBuffer:true})
    mat=new T.MeshBasicMaterial({map:target.texture,color:0xdeedf3,fog:false,toneMapped:false})
    for(const s of sides){
      const plane=new T.PlaneGeometry(.221,.267)
      const uv=plane.attributes.uv
      for(let i=0;i<uv.count;i++)uv.setX(i,.5-s*.225+(.5-uv.getX(i))*.391)
      const screen=new T.Mesh(plane,mat)
      screen.name='rear glass'
      screen.position.set(.728*s,-.095,-.872)
      planes.push(screen);root.add(screen)
    }
  }
  function prepare(a,third,t){
    active=!third&&a.v?.type==='jeep'&&!a.seat
    if(active&&!target)create()
    for(const plane of planes)plane.visible=active
    due=active&&(vehicle!==a.v||t<last||t-last>=1/12-.00001)
    vehicle=active?a.v:null
    if(!due)return
    last=t
    rear.position.copy(camera.position)
    rear.rotation.set(-.096,-vehicle.yaw+Math.PI,0,'YXZ')
    rear.updateMatrixWorld()
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(rear.projectionMatrix,rear.matrixWorldInverse))
  }
  function render(){
    if(!due)return
    const prior=renderer.getRenderTarget(),visible=camera.visible
    try{
      camera.visible=false
      renderer.setRenderTarget(target)
      renderer.render(scene,rear)
    }finally{
      camera.visible=visible
      renderer.setRenderTarget(prior)
    }
  }
  return {prepare,render,includes:sphere=>due&&frustum.intersectsSphere(sphere),
    dispose(){
      for(const plane of planes){root.remove(plane);plane.geometry.dispose()}
      mat?.dispose();target?.dispose()
    }}
}
