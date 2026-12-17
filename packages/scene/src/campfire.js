import {tau} from './palette.js';
const {sin,cos}=Math;

// A small stone firepit on the shoulder of the ridge, clear of the scope.
export function campfire({T,group,cyl,rock,block,lanterns,animate},ridge){
  const x=-4.72,z=-65.93,y=ridge(x,z);
  const pit=group(x,y,z);
  pit.name='Summit campfire';
  block(x,z,1.19,1.19);
  cyl(0x543a30,0,-.056,0,.59,.15,.59,pit);
  for(let i=0;i<14;i++){
    const a=tau*i/14;
    rock([0x968174,0x72625b,0xb2a28d][i%3],.55*cos(a),.065,.55*sin(a),
      .162,.123+.029*sin(3*a),.134,pit).rotation.y=-a;
  }
  for(let i=0;i<3;i++){
    const log=group(0,.127+i*.054,0,pit);
    log.rotation.set(.12,i*2.09,Math.PI/2,'YXZ');
    cyl(0x522d24,0,0,0,.091,.89,.091,log);
    for(const side of [-1,1])cyl(0xe6a660,0,side*.45,0,.072,.014,.072,log);
  }
  lanterns.push(x,y+.54,z);
  // Each tongue bends independently, with its base anchored among the logs.
  const geo=new T.ConeGeometry(1,1,8,7);
  geo.translate(0,.5,0);
  geo.computeBoundingSphere();
  geo.boundingSphere.radius=2;
  const time={value:0};
  const flames=new T.InstancedMesh(geo,new T.ShaderMaterial({
    uniforms:{time},
    vertexShader:`
      uniform float time;
      varying float heat;
      void main(){
        vec3 p=position;
        float seed=instanceMatrix[3].x*14.+instanceMatrix[3].z*9.;
        float a=seed+time*5.;
        float h=p.y;
        p.xz*=.85+.27*sin(h*7.-a);
        p.xz+=h*h*vec2(.62*sin(a-h*4.)+.29*cos(time*8.),.47*cos(a-h*6.));
        p.y*=.88+.17*sin(a)+.12*sin(1.7*a);
        heat=h;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying float heat;
      void main(){
        vec3 flame=mix(vec3(1.,.95,.43),vec3(1.,.38,.018),smoothstep(.14,.59,heat));
        gl_FragColor=vec4(mix(flame,vec3(1.,.052,.006),smoothstep(.55,1.,heat)),1.);
        #include <colorspace_fragment>
      }`
  }),8);
  flames.name='Campfire flames';
  for(let i=0;i<8;i++){
    const a=tau*i/7,r=i===7?0:.205;
    const m=new T.Matrix4().makeScale(.15,i===7?.94:.43+.21*sin(i*5)**2,.15);
    flames.setMatrixAt(i,m.setPosition(r*cos(a),.216,r*sin(a)));
  }
  pit.add(flames);
  const sparks=new T.InstancedMesh(new T.OctahedronGeometry(),new T.MeshBasicMaterial({color:0xffc34b}),16);
  sparks.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.6);
  sparks.instanceMatrix.setUsage(T.DynamicDrawUsage);
  pit.add(sparks);
  const m=new T.Matrix4();
  animate.push(t=>{
    time.value=t%3600;
    if(!pit.visible)return;
    for(let i=0;i<sparks.count;i++){
      const h=(i*.618+t*(.43+.018*i))%1,r=.022*(1-h);
      m.makeScale(r,2*r,r).setPosition(.25*cos(2*i+h*5)+.28*h*h,.38+1.41*h,.25*sin(i*7+h*4));
      sparks.setMatrixAt(i,m);
    }
    sparks.instanceMatrix.needsUpdate=true;
  });
  return pit;
}
