import {secondLights} from './second-bridge.js';
import {sea} from './ring.js';
import {crossings} from './layout.js';

// Use the bridge's local frame. The light pattern follows the actual
// six pairs of fixtures rather than adding twelve shadow-casting lights.
export function lightBridge(T,scene,water){
  const deck=scene.getObjectByName('Yangtze main span');
  const length=crossings[0].length;
  const wash=secondLights(scene);
  const power={value:0};
  const pitch=length/6;
  const materials=new Map();
  for(const part of deck.children){
    if(!part.isInstancedMesh||!part.material.isMeshStandardMaterial)continue;
    const original=part.material;
    if(!materials.has(original)){
      const material=original.clone();
      material.onBeforeCompile=shader=>{
        shader.uniforms.bridgePower=power;
        shader.uniforms.bridgeLength={value:length};
        shader.vertexShader='varying vec3 bridgeP;\n'+shader.vertexShader.replace('#include <project_vertex>',
          'bridgeP=(instanceMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
        shader.fragmentShader='varying vec3 bridgeP; uniform float bridgePower, bridgeLength;\n'+
          shader.fragmentShader.replace('#include <opaque_fragment>',`
          float lateral=abs(bridgeP.x);
          float station=min(-bridgeP.z,bridgeLength+bridgeP.z);
          float pier=abs(fract(9.*station/bridgeLength+.5)-.5);
          vec3 lightTint=vec3(1.,.53,.18);
          float tower=smoothstep(3.02,3.45,lateral)*(1.-smoothstep(2.55,3.,station));
          float stone=.12+.54*exp(-abs(bridgeP.y-1.9)*.83);
          float glazing=step(diffuseColor.r,.042)*step(.02,diffuseColor.b)*step(-2.4,bridgeP.y)*step(bridgeP.y,3.08);
          float accent=tower*(stone+glazing*.85);
          float truss=1.-smoothstep(.15,.24,abs(bridgeP.y+3.05));
          float fascia=1.-smoothstep(.09,.19,abs(bridgeP.y+.12));
          float edge=smoothstep(2.7,2.96,lateral);
          float column=(1.-smoothstep(.075,.12,pier))*step(3.,station)*step(bridgeP.y,-3.43);
          float wash=column*exp((bridgeP.y+3.43)*.53);
          outgoingLight+=bridgePower*(lightTint*(accent+edge*(.32*truss+.85*fascia)+wash*.61)
            +vec3(.05,.13,.2)*edge*step(-3.,bridgeP.y)*step(bridgeP.y,-.2));
          #include <opaque_fragment>`);
      };
      materials.set(original,material);
    }
    part.material=materials.get(original);
  }
  // One instanced draw for the light thrown onto the deck.
  const shared={
    uniforms:{power,clock:water.clock},transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,side:T.DoubleSide
  };
  function batch(name,points,vertexShader,fragmentShader){
    const material=new T.ShaderMaterial({...shared,vertexShader,fragmentShader});
    material.forceSinglePass=true;
    const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),material,points.length);
    mesh.name=name;
    mesh.frustumCulled=false;
    points.forEach(([x,y,z],i)=>mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y,z)));
    deck.add(mesh);
    return mesh;
  }
  const pools=[];
  for(const side of [-1,1]){
    for(let i=0;i<6;i++){
      const z=-(i+.5)*pitch;
      pools.push([side*2.38,.146,z]);
    }
  }
  const street=batch('Bridge lamp pools',pools,`
    varying vec2 st;
    void main(){
      st=uv*2.-1.;
      vec3 p=instanceMatrix[3].xyz;
      p.xz+=st*vec2(2.55,4.65);
      p.x=clamp(p.x,-3.29,3.29);
      st.x=(p.x-instanceMatrix[3].x)/2.55;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,`
    uniform float power;
    varying vec2 st;
    void main(){
      float cone=max(0.,1.-dot(st,st));
      gl_FragColor=vec4(1.,.68,.34,cone*cone*power*.37);
    }`);
  // Trace the horizontal viewing ray back to the nearer fascia. Intersecting
  // it with the row of lamps gives the source station on the bridge. Shade
  // the actual river fragments, so even grazing angles cannot z-fight.
  const river=scene.children.find(o=>o.userData.horizon&&o.material.uniforms===water).material;
  river.uniforms.bridgePower=power;
  river.uniforms.bridgeOrigin={value:new T.Vector2(deck.position.x,deck.position.z)};
  river.uniforms.bridgeAxis={value:new T.Vector2(Math.cos(deck.rotation.y),-Math.sin(deck.rotation.y))};
  river.uniforms.bridgeLength={value:length};
  river.fragmentShader=`
    uniform vec2 bridgeOrigin,bridgeAxis;
    uniform float bridgeLength,bridgePower;
    vec3 riverLights(vec3 p,float time){
      if(bridgePower<=0.||p.y>${(sea+.1).toFixed(2)})return vec3(0.);
      vec2 axis=vec2(bridgeAxis.y,-bridgeAxis.x);
      float x=dot(p.xz-bridgeOrigin,bridgeAxis);
      float eye=dot(cameraPosition.xz-bridgeOrigin,bridgeAxis)*sign(x);
      float run=abs(x)-3.42;
      float reach=eye-abs(x);
      if(run<0.||reach<.1||run>65.)return vec3(0.);
      float along=dot(p.xz-bridgeOrigin,axis);
      float rate=dot(p.xz-cameraPosition.xz,axis)/reach;
      float source=along+rate*run;
      if(source<0.||source>bridgeLength)return vec3(0.);
      float height=(cameraPosition.y-p.y)*run/reach;
      float da=abs(fract(source*6./bridgeLength)-.5)*bridgeLength/6.;
      float dp=abs(fract(source*9./bridgeLength+.5)-.5)*bridgeLength/9.;
      float jitter=.12*sin(3.*along+time)+.15*cos(run*6.-time)+.045*sin(12.*along+3.*run);
      float ripples=sin(run*9.-time*1.4+2.*sin(along*2.+time))+.7*sin(run*18.+along+time)+.34*cos(17.*along+2.*time);
      float flash=smoothstep(-.4,1.28,ripples);
      float width=(.19+.58*flash+.018*run)*(1.+abs(rate)*.25);
      float lamp=(1.-smoothstep(.0,width*1.55,abs(da+jitter)))*smoothstep(0.,1.4,run);
      float pier=(1.-smoothstep(.0,width,abs(dp-jitter)))*.78;
      float glow=(lamp*(1.-smoothstep(9.,21.,height))+pier*(1.-smoothstep(2.,9.,height)));
      glow*=smoothstep(0.,2.6,min(source,bridgeLength-source))*(1.-smoothstep(21.,60.,run));
      return vec3(1.,.48,.11)*bridgePower*(.045+flash*.83)*glow;
    }
  `+river.fragmentShader.replace('vec3 haze=hazeColor','c+=riverLights(point,clock);\nvec3 haze=hazeColor');
  return ()=>{
    power.value=T.MathUtils.smoothstep(1-water.sunlight.value,.005,.43);
    wash(power.value);
    street.visible=power.value>0;
  };
}
