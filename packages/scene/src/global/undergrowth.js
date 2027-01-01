import {clearOfWorks,bearing,coast,dist,points,road} from './config.js'
import {ground} from './elevation.js'
import {buildings} from './terrain.js'

// A small, asymmetric clump. Color and movement both start at the roots.
export function tuft(T){
  const pos=[],color=[]
  for(let i=0;i<13;i++){
    const a=i*2.4,x=Math.cos(a),z=Math.sin(a),r=.41*Math.sqrt(i/13)
    const h=.63+.35*Math.cos(i*4.42),w=.034+.014*Math.sin(i*2)
    const point=(l,y,k,c)=>{
      pos.push(x*l-z*k,y,z*l+x*k)
      color.push(c,c*.96+.04,c*.69+.31)
    }
    point(r,-.08,-w,.29);point(r,-.08,w,.29)
    point(r+.16,h,0,1.25)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.computeVertexNormals()
  return g
}
export function wind(material,time,grass){
  material.customProgramCacheKey=()=>grass?'island-grass':'island-frond'
  material.onBeforeCompile=shader=>{
    shader.uniforms.windTime=time
    shader.vertexShader='uniform float windTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 root=instanceMatrix[3].xyz;
      float phase=windTime*1.84+dot(root.xz,vec2(.53,.27));
      float breeze=sin(phase)+.37*sin(phase*1.79+root.z);
      ${grass?`
        float fade=1.-smoothstep(31.,57.,length(root-cameraPosition));
        transformed.x+=.117*breeze*position.y*position.y;
        transformed.y=position.y*fade-.096*(1.-fade);
      `:`
        transformed.x+=.095*breeze*position.z*position.z;
        transformed.y+=.061*breeze*position.z*position.z;
      `}
    `)
  }
}

// Separate random stream so the existing trees and match RNG never change.
export function undergrowth(p){
  let seed=237
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function clear(x,y,pad){
    if(!clearOfWorks(x,y,pad))return false
    if(buildings.some(o=>Math.abs(o.x-x)<o.r+2+pad&&Math.abs(o.y-y)<o.r+1+pad))return false
    return coast({x,y})>5.4+pad
  }
  function tree(x,y,broadleaf=false){
    const z=ground(x,y),h=4.7+random()*5.1,a=6.28*random()
    const coconut=random()<.29&&!broadleaf
    p.tube(x,y,z+.213,.49,.49,.551,0x775139)
    p.fragile={kind:'tree',x,y,z:z+.35}
    p.tube(x,y,z+h*.42,.45,.45,h*.94,0x745138)
    if(coconut){
      // Derive the crown from the trunk so later placements keep their seed.
      for(let j=0;j<9;j++){
        const upper=j%3===0
        p.leaf(x,y,z+h*.87,1.12,h*(upper?.34:.43),2.25,
          [0x91c848,0x207353,0x429939][j%3],a+j*2*Math.PI/9,upper?.62:.13*Math.sin(a+j))
      }
    }else{
      for(let j=0;j<5;j++){
        const u=a+j*2.4,dx=Math.sin(u),dy=Math.cos(u),w=h*(.34+random()*.22)
        const r=j?h*.224:0
        if(j)p.tube(x+r*dx*.5,y+r*dy*.5,z+h*.559,.21,.21,h*.332,0x7c5437,u,-.789)
        p.rock(x+r*dx,y+r*dy,z+h*(j?.742:.899),w*1.12,w,w*.79,
          [0x80b941,0x26764a,0x509938,0x186449,0x428d52][j],u)
      }
    }
    p.fragile=null
  }
  // Shade the village entrance beside the breakaway fence.
  tree(142,604,true)
  for(let i=1;i<road.length;i++){
    const a=road[i-1],b=road[i],yaw=bearing(a,b),s=Math.sin(yaw),c=Math.cos(yaw)
    const length=dist(a,b)
    for(let j=0;j<length;j+=2.1){
      const x=a.x+s*j,y=a.y+c*j
      for(const side of [-1,1]){
        const off=side*(5.71+random()**2*49),u=x+c*off,v=y-s*off
        if(!clear(u,v,0))continue
        const height=.215+random()*.253
        const tint=[0x65ab44,0x9cc854,0x428d40,0xb5c966,0x399358][Math.floor(random()*5)]
        p.detail=59
        for(let k=0;k<6;k++){
          const angle=random()*6.28,l=random()*1.45
          const px=u+Math.sin(angle)*l,py=v+Math.cos(angle)*l
          p.tuft(px,py,ground(px,py)-.012,.59+random()*.51,.82,height*(.52+random()*.75),tint,angle)
        }
        p.detail=0
        if(Math.abs(off)>16&&clear(u,v,3)&&!points.some(q=>dist(q,{x:u,y:v})<22)){
          if(random()<.107)tree(u,v)
          else if(random()<.19){
            for(let k=0;k<4;k++){
              const px=u+random()*2,py=v+random()*1.5
              p.rock(px,py,ground(px,py)+.26,1.07+random(),1.21+random(),.79+random()*.77,
                [0x398637,0x216c48,0x75ac38,0x56a85a][k],random()*6.28)
            }
          }
        }
        if(random()<.087){
          const beach=side*(77.4+random()*4.1),px=x+c*beach,py=y-s*beach
          if(!clearOfWorks(px,py,3)||coast({x:px,y:py})<76)continue
          for(let j=0;j<4;j++){
            const scale=.44+random()**2*2.56
            p.rock(px+j*.96,py+.46*Math.sin(j*2),-.09,scale*1.64,scale,scale*.64,j%2?0x776956:0x9b8c6d,yaw+j)
          }
        }
      }
    }
  }
}
