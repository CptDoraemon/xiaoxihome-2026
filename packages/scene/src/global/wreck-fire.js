import {rupture} from './wreck-motion.js'

// One instance per vent, not per ember. The clock comes from the wreck,
// so pausing and seeking the killcam never re-roll the spray.
export function sparkQuads(T){
  const points=[],indices=[]
  for(let i=0;i<80;i++){
    const k=i*4
    points.push(-1,0,i, 1,0,i, 1,1,i, -1,1,i)
    indices.push(k,k+1,k+2,k,k+2,k+3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setIndex(indices)
  return g
}

export function fireMaterials(T,tile){
  const common={transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true}
  // A ribbon stays aligned to its nozzle in 3D but turns its face
  // towards the viewer. Noise moves downstream, tearing the edges apart.
  const plume=new T.ShaderMaterial({...common,uniforms:{tile:{value:tile}},
    vertexShader:`
      varying vec2 q;
      varying vec4 state;
      void main(){
        mat4 mv=modelViewMatrix*instanceMatrix;
        vec3 axis=-mv[2].xyz;
        // The attachment rolls with the wreck. Buoyant flames stay upright.
        if(instanceColor.z>1.5)axis=length(axis)*mat3(viewMatrix)*vec3(.12*sin(instanceColor.y),1.,.15*cos(instanceColor.y));
        vec3 across=cross(axis,-mv[3].xyz);
        across=dot(across,across)<.00001?vec3(1.,0.,0.):normalize(across);
        vec3 pos=mv[3].xyz+axis*uv.y+across*position.x*length(mv[0].xyz);
        q=vec2(uv.x*2.-1.,uv.y);
        state=vec4(instanceColor,length(mv[1].xyz));
        gl_Position=projectionMatrix*vec4(pos,1.);
      }`,
    fragmentShader:`
      uniform sampler2D tile;
      varying vec2 q;
      varying vec4 state;
      float n(vec2 p){return texture2D(tile,p/256.).r-.5;}
      void main(){
        float t=state.x,seed=state.y,jet=1.-min(1.,state.z),y=q.y;
        float flow=t*mix(5.6,16.,jet);
        vec2 p=vec2(q.x*3.8+seed*29.,y*3.7-flow);
        float curl=n(p*.65)+.54*n(p*1.38+vec2(t,seed));
        p.x+=curl*1.9;
        float turbulence=.57*n(p)+.28*n(p*2.13-vec2(0.,flow*.34))+.15*n(p*4.6);
        float x=abs(q.x+curl*y*mix(.56,.29,jet));
        float width=mix(.56-.19*y,.12+.39*y,jet);
        float fuel=1.-y+(.56+y*1.6)*turbulence;
        float d=x/max(.045,width+.33*turbulence);
        float temp=fuel-.54*d+.20*jet;
        float mask=smoothstep(-.09,.38,temp)*smoothstep(0.,.052,y)*(1.-smoothstep(.63,1.,y));
        float fringe=exp(-d*d*1.9)*(1.-y)*.52;
        float a=(mask*.68+fringe)*state.w*(1.-smoothstep(.75,1.,abs(q.x)));
        vec3 c=mix(vec3(1.,.095,.002),vec3(1.35,.31,.003),smoothstep(.09,.47,temp));
        c=mix(c,vec3(2.4,1.33,.25),smoothstep(.42,.74,temp));
        c=mix(c,vec3(2.2,1.66,.75),smoothstep(.7,.99,temp));
        gl_FragColor=vec4(c,clamp(a,0.,1.));
        #include <colorspace_fragment>
      }`
  })
  // Position.z is the stable particle index. Compute a drag-limited
  // ballistic path and stretch a tapered quad along the projected velocity.
  const sparks=new T.ShaderMaterial({...common,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 q;
      varying float heat;
      varying float alpha;
      vec3 rand(float i){
        vec3 p=fract(vec3(i)*vec3(.1031,.11369,.13787));
        p+=dot(p,p.yzx+19.19);
        return fract((p.xxy+p.yzz)*p.zyx);
      }
      void main(){
        float id=position.z+instanceColor.y*89.;
        vec3 a=rand(id),b=rand(id+31.71),c=rand(id+9.85);
        float time=instanceColor.x,kind=instanceColor.z;
        float speed=length(instanceMatrix[0].xyz),cone=length(instanceMatrix[2].xyz);
        float power=length(instanceMatrix[1].xyz);
        float life=.26+.65*a.z;
        float age=time-b.z*.14;
        if(kind<.5){
          float period=.23+.24*c.z;
          age=mod(time+a.x*period,period);
          if(time-age<0.||time-age>${rupture})power=0.;
          life=period;
        }else if(kind>1.5){
          life=.78+.91*c.y;
          age=mod(time+a.z*life,life);
          if(age>time)power=0.;
        }
        if(age<0.||age>life||power<.001){gl_Position=vec4(2.,2.,2.,1.);return;}
        vec3 axis=normalize(-instanceMatrix[2].xyz);
        vec3 right=normalize(instanceMatrix[0].xyz),up=normalize(instanceMatrix[1].xyz);
        if(kind>2.5){axis=vec3(0.,1.,0.);right=vec3(1.,0.,0.);up=vec3(0.,0.,1.);}
        float turn=b.x*6.2831853;
        vec3 radial=right*cos(turn)+up*sin(turn);
        vec3 v=normalize(axis+radial*cone*sqrt(b.y))*speed*(.29+.71*a.y);
        float drag=1.75+c.z*1.55,decay=exp(-age*drag);
        vec3 gravity=vec3(0.,kind>1.5?-1.85:-9.81,0.);
        vec3 pos=instanceMatrix[3].xyz+radial*.13*c.y+v*((1.-decay)/drag)+gravity*(age*age*.5);
        vec3 velocity=v*decay+gravity*age;
        vec4 eye=modelViewMatrix*vec4(pos,1.);
        vec3 V=mat3(modelViewMatrix)*velocity;
        vec2 dir=V.xy-eye.xy*V.z/min(-.01,eye.z);
        float r=length(dir);
        vec2 forward=r>.0001?dir/r:vec2(0.,1.);
        float u=age/life;
        float width=(.036+.071*c.x*c.x)*(1.-.48*u);
        float trail=width*2.+min(1.78,r*(.025+.063*c.y));
        eye.xy+=vec2(-forward.y,forward.x)*position.x*width-forward*(position.y-.09)*trail;
        gl_Position=projectionMatrix*eye;
        q=position.xy;
        heat=(1.-u)*(.67+.33*b.z);
        alpha=power*(1.-smoothstep(.44,1.,u))*(.96+.16*sin(id*6.+time*32.));
      }`,
    fragmentShader:`
      varying vec2 q;
      varying float heat;
      varying float alpha;
      void main(){
        float d=abs(q.x)/max(.1,1.-.69*q.y);
        float core=1.-smoothstep(.04,.48,d);
        float halo=1.-smoothstep(.12,1.,d);
        float a=(.85*halo+1.4*core)*alpha*smoothstep(.0,.1,q.y)*(1.-q.y);
        vec3 color=mix(vec3(1.,.036,.001),vec3(1.85,.43,.008),heat);
        color+=vec3(.9,.84,.5)*core*smoothstep(.57,.97,heat);
        gl_FragColor=vec4(color,a);
        #include <colorspace_fragment>
      }`
  })
  return {plume,sparks}
}
