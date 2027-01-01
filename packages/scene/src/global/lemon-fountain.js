import {parcels} from './lemon-layout.js'

const cream=0xfff0dc,ochre=0xe4a741,cobalt=0x1c4e83,aqua=0x359dba
const jets=14

export function basin(p,{kind,x,y,w,h,z,top}){
  const ring=(height,width,size,c)=>p.tube(x,y,top+height,width,width,size,c)
  p.tube(x,y,z+h*.5,w+.22,w+.22,h,cream)
  if(kind==='fountain'){
    ring(-.643,4.04,.186,0xbcae9a)
    ring(-.531,3.924,.062,cobalt)
    ring(-.23,3.923,.344,aqua)
    ring(-.056,4.025,.096,cream)
    ring(.026,3.56,.061,0x3698ae)
    ring(.217,1.597,.352,cream)
    ring(.388,1.623,.081,cobalt)
    ring(.467,1.414,.089,ochre)
    // Set relief panels on the flat faces of the ten-sided stone bowl.
    for(let i=0;i<10;i++){
      const a=(i+.5)*Math.PI/5,s=Math.sin(a),c=Math.cos(a)
      for(let j=-2;j<=2;j++){
        const u=x+s*1.874+c*j*.228,v=y+c*1.874-s*j*.228
        p.box(u,v,top-.283,.145,.034,.145,cream,a,0,.7854)
        p.box(u+s*.018,v+c*.018,top-.283,.086,.034,.086,j%2?cobalt:ochre,a,0,.7854)
      }
    }
  }else{
    ring(-.274,1.526,.162,cobalt)
    ring(-.16,1.756,.125,ochre)
    ring(0,2,.24,cream)
    ring(.124,1.86,.037,aqua)
    ring(.19,.55,.085,cobalt)
    p.oval(x,y,top+.501,.61,.612,.773,ochre,0,0,.54)
    p.oval(x+.131,y,top+.838,.136,.136,.173,ochre)
    for(const s of [-1,1])p.oval(x+s*.268,y,top+.802,.557,.235,.087,0x438667,s*.5,0,s*.42)
    for(let i=0;i<jets;i++){
      const a=i*Math.PI*2/jets
      p.tube(x+.941*Math.sin(a),y+.941*Math.cos(a),top+.076,.107,.107,.19,ochre,a,Math.PI/2)
    }
  }
}

// One mesh for the falling streams. UVs follow flight time. The shared
// environment clock freezes the highlights with reduced motion enabled.
export function spring(T,group,sea){
  const {x,y,top}=parcels.find(o=>o.kind==='spring')
  const vertices=[],uv=[],faces=[],sides=6
  for(let i=0;i<jets;i++){
    const a=i*Math.PI*2/jets,s=Math.sin(a),c=Math.cos(a)
    for(let j=0;j<=22;j++){
      const t=j/22,r=1+.681*t,z=.075+.427*t-1.967*t*t
      const theta=Math.atan2(.427-3.934*t,.681)
      for(let k=0;k<sides;k++){
        const angle=k*Math.PI*2/sides,w=.035-.014*t
        const along=r-Math.sin(theta)*w*Math.sin(angle),across=w*Math.cos(angle)
        const n=vertices.length/3,m=k+1===sides?n-sides+1:n+1
        vertices.push(s*along+c*across,z+w*Math.cos(theta)*Math.sin(angle),-c*along+s*across)
        uv.push(.5,t*1.7+i*.418)
        if(j<22)faces.push(n,m,n+sides,n+sides,m,m+sides)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(faces);g.computeVertexNormals()
  const pixels=new Uint8Array(64*4)
  for(let i=0;i<64;i++){
    const k=.5+.31*Math.sin(i*Math.PI/8)+.19*Math.cos(i*Math.PI*7/32)
    pixels.set([76+k*178,166+k*89,210+k*45,255],4*i)
  }
  const map=new T.DataTexture(pixels,1,64)
  map.magFilter=map.minFilter=T.LinearFilter;map.wrapT=T.RepeatWrapping;map.needsUpdate=true
  const material=new T.MeshPhongMaterial({map,side:T.DoubleSide,specular:0xffeeee,shininess:23})
  const mesh=new T.Mesh(g,material)
  mesh.position.set(x,top,-y)
  group.add(mesh)
  // Reflections and concentric ripples from the closest spout on the
  // ten-sided pool. Bound the shader to the water surface itself.
  const pool=new T.CircleGeometry(1.777,10,Math.PI/2)
  const surface=new T.ShaderMaterial({
    uniforms:{clock:sea.time,tile:{value:sea.tile}},
    vertexShader:`
      varying vec2 site;
      void main(){
        site=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float clock;
      uniform sampler2D tile;
      varying vec2 site;
      void main(){
        const float stepAngle=${(Math.PI*2/jets).toFixed(8)};
        float a=stepAngle*floor(atan(site.x,site.y)/stepAngle+.5);
        float d=length(site-1.681*vec2(sin(a),cos(a)));
        float phase=clock*2.23;
        vec2 wave=texture2D(tile,(site*11.+phase)/256.).gb-.5;
        float ripple=.5+.5*sin(67.*d-3.7*phase+wave.x*2.);
        float foam=exp(-d*3.6)*(.17+.86*ripple*ripple);
        vec3 pool=mix(vec3(.009,.159,.223),vec3(.042,.427,.519),.5+wave.x);
        pool*=smoothstep(.61,.99,length(site));
        pool+=vec3(.56,.81,1.)*(foam+.72*smoothstep(.28,.46,wave.y));
        gl_FragColor=vec4(pool,1.);
        #include <colorspace_fragment>
      }`
  })
  const water=new T.Mesh(pool,surface)
  water.rotation.x=-Math.PI/2
  water.position.set(x,parcels.find(o=>o.kind==='fountain').top+.062,-y)
  group.add(water)
  return {
    update(){map.offset.y=-sea.time.value*2.92},
    dispose(){g.dispose();material.dispose();map.dispose();pool.dispose();surface.dispose()}
  }
}
