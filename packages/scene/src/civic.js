import {cream,steel,gold,white} from './palette.js';
const {cos,sin,PI}=Math;

// Keep the south curb near the seats while opening the City Hall forecourt.
export const rinkZ=21.75,halfIce=3.5;

// Nathan Phillips Square and the skating rink in front of City Hall.
export function civic({T,scene,tracks,box,cyl,rock,rod,block,lanterns,part,water,floor}){
  // Flowering cherries frame the two sides of the terrace.
  for(const side of [-1,1]){
    const x=-16+side*10.45,z=14.2;
    block(x,z,.4,.4);
    cyl(0x865132,x,1.18,z,.18,2.36,.18);
    for(let j=0;j<7;j++){
      const a=j*2.4,r=j===6?0:1.14;
      const u=x+r*cos(a),v=z+r*sin(a),y=j===6?4.19:3.14+.32*sin(j*3.9);
      rod(0x7b493b,[x,1.42,z],[u,y,v],.097);
      rock(0xdf5288,u,y-.24,v,1.07,.86,1.05);
      for(let k=0;k<10;k++){
        const b=k*2.4,dy=k*.117;
        const radius=.86-.53*dy;
        const px=u+radius*cos(b),pz=v+radius*sin(b);
        rock([0xff8cab,0xffb4bb,0xffced4][k%3],px,y+dy-.36,pz,.49,.41,.48);
        rock(0xffe4d8,px+.31*cos(b),y+dy-.12,pz+.31*sin(b),.145,.13,.16);
      }
    }
    for(let j=0;j<2;j++){
      const bx=-16+side*(2.45+j*3.42);
      box(cream,bx,.42,26.96,2.88,.18,.61);
      for(const k of [-1,1])box(0xb48f78,bx+k*1.08,.19,26.96,.25,.38,.53);
      block(bx,26.96,2.82,.55,1);
    }
  }

  // Freestanding illuminated letters, readable from either side.
  const letters=['!#ff4245','!#ff8e23','!#ffd646','!#72d452','!#35ead9','!#499aff','!#ad69fa'];
  box(steel,-19.32,.1,17.05,7.58,.2,.6);
  block(-19.32,17.05,7.4,.49);
  for(const [i,ch] of [...'TORONTO'].entries()){
    const x=-22.47+1.05*i,c=letters[i],z=17.05;
    const stroke=(dx,y,w,h)=>box(c,x+dx,y,z,w,h,.24);
    if(ch==='O'){
      part('letter',c,x,.77,z,.356,.45,.54);
    }else if(ch==='T'){
      stroke(0,1.22,.92,.19);
      stroke(0,.72,.2,1.02);
    }else{
      stroke(-.33,.76,.18,1.1);
      if(ch==='N'){
        stroke(.33,.76,.18,1.1);
        stroke(0,.76,.18,1.2).rotation.z=.596;
      }else{
        stroke(0,1.22,.68,.18);
        stroke(0,.76,.68,.18);
        stroke(.28,1,.18,.48);
        stroke(.12,.49,.19,.69).rotation.z=.69;
      }
    }
  }

  floor(-16,rinkZ,14,2*halfIce,.065);
  for(const k of [-1,1]){
    box(cream,-16+k*7.12,.075,rinkZ,.24,.15,2*halfIce+.36);
    box(cream,-16,.075,rinkZ+k*(halfIce+.09),14,.15,.18);
    for(let i=0;i<3;i++){
      const x=-14+i*2,z=rinkZ+k*(halfIce+.52);
      box(white,x,.14,z,.63,.28,.58);
      block(x,z,.44,.42);
      lanterns.push(x,.35,z);
    }
  }
  for(let i=0;i<3;i++)for(let j=0;j<28;j++){
    const point=(n,offset)=>[-14+i*2+offset,3.7*sin(PI*n/28),rinkZ-(halfIce+.5)*cos(PI*n/28)];
    rod(cream,point(j,0),point(j+1,0),.149);
    rod(gold,point(j,.14),point(j+1,.14),.042);
  }
  const ice=new T.Mesh(new T.PlaneGeometry(14,2*halfIce),new T.ShaderMaterial({
    uniforms:{...water,tracks:{value:tracks},reflectionMap:{value:null},reflectionAmount:{value:0}},
    vertexShader:`
      varying vec2 st;
      varying vec4 clipPoint;
      void main(){st=uv;clipPoint=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=clipPoint;}
    `,
    fragmentShader:`
      varying vec2 st;
      varying vec4 clipPoint;
      uniform float sunlight;
      uniform vec2 tracks[6];
      uniform sampler2D reflectionMap;
      uniform float reflectionAmount;
      void main(){
        vec2 p=st*vec2(14.,8.);
        float grain=fract(sin(dot(floor(p*32.),vec2(97.7,45.1)))*4711.);
        float scratch=sin(p.x*13.+sin(p.y*5.))+cos(p.y*32.-p.x*11.);
        vec3 c=mix(vec3(.058,.146,.45),vec3(.45,.81,1.),st.y*.62+.24);
        c*=.47+sunlight*.64+.046*scratch+.09*grain;
        float x=p.x+.038*scratch+.07*grain;
        float posts=abs(fract(x)-.5);
        c+=vec3(1.,.58,.18)*exp(-posts*12.)*pow(st.y,3.)*(.45+grain);
        for(int i=0;i<3;i++){
          float d=abs(x-9.-float(i)*2.);
          c+=vec3(1.,.68,.33)*exp(-d*5.)*(.32+.7*grain);
        }
        c+=vec3(.36,.23,.41)*exp(-abs(p.y-6.9)*2.);
        for(int i=0;i<6;i++){
          vec2 d=(p-tracks[i])*vec2(1.6,2.8);
          c*=1.-.51*exp(-dot(d,d));
        }
        if(reflectionAmount>0.){
          vec2 uv=.5+vec2(.5,-.5)*clipPoint.xy/clipPoint.w;
          uv.y+=.002*scratch;
          vec4 image=texture2D(reflectionMap,uv);
          float remaining=clamp(1.-image.a,0.,1.);
          float gloss=.28+.21*st.y+.058*grain;
          c=mix(c,image.rgb+remaining*c,gloss*reflectionAmount);
        }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  ice.position.set(-16,.065,rinkZ);
  ice.rotation.x=-PI/2;
  scene.add(ice);
  return ice;
}
