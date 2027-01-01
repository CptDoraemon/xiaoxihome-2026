// First-person surfaces only. Right, forward and up use thousandths of a
// view-model unit. Fixed fittings share one indexed mesh, even the markings.
import {weapons} from './config.js'

export const rubber=0,polymer=1,metal=2,polished=3,glass=4
const stampRows=20
export function casting(T){
  const positions=[],colors=[],faces=[],surface=[],tex=[],paint=new T.Color()
  function panel(points,finish,wear=0,uv){
    const start=positions.length/3
    for(let i=0;i<points.length;i++){
      const [x,y,z]=points[i]
      positions.push(x*.001,z*.001,-y*.001)
      colors.push(paint.r,paint.g,paint.b)
      surface.push(finish,wear)
      if(uv)tex.push(...uv[i])
      else tex.push(-1,-1)
      if(i>1)faces.push(start,start+i-1,start+i)
    }
  }
  // Rings run counterclockwise when seen from the stock. The last rings
  // can double back into a recess, for example the bore or the scope bell.
  function skin(rings,color,finish,bevel=false,open=false){
    paint.set(color)
    if(!open)panel(rings[0],finish)
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b=rings[j]
      for(let i=0;i<a.length;i++){
        const k=(i+1)%a.length
        const edge=bevel&&(i%2||j===1||j===rings.length-1)
        panel([a[i],b[i],b[k],a[k]],finish,edge?1:0)
      }
    }
    if(!open)panel(rings.at(-1).slice().reverse(),finish)
  }
  // Vary the width, cheek height and underside independently along a stock.
  function profile(rows,color,finish=polymer,x=0,edge=false){
    const rings=rows.map(([y,w,lo,hi,cut])=>{
      const r=w*.5,d=cut??Math.min(w,hi-lo)*.2
      return [[-r+d,lo],[r-d,lo],[r,lo+d],[r,hi-d],[r-d,hi],[-r+d,hi],[-r,hi-d],[-r,lo+d]]
        .map(([a,b])=>[a+x,y,b])
    })
    skin(rings,color,finish,edge)
  }
  function block(x,y,z,w,l,h,color,finish=metal,cut=0){
    const a=y-l*.5,b=y+l*.5,c=z-h*.5,d=z+h*.5
    if(cut){
      const k=Math.min(cut,.21*Math.min(w,l,h))
      profile([[a,w-k,c+k*.5,d-k*.5,k*.7],[a+k,w,c,d,k],[b-k,w,c,d,k],[b,w-k,c+k*.5,d-k*.5,k*.7]],color,finish,x,true)
    }else skin([a,b].map(f=>[[x-w/2,f,c],[x+w/2,f,c],[x+w/2,f,d],[x-w/2,f,d]]),color,finish)
  }
  function turn(x,z,rows,color,finish=metal,n=14,open=false){
    const rings=rows.map(([y,r])=>Array.from({length:n},(_,j)=>{
      const a=2*Math.PI*(j+.5)/n
      return [x+r*Math.cos(a),y,z+r*Math.sin(a)]
    }))
    skin(rings,color,finish,false,open)
  }
  // Centre the opening on the camera ray. Profiles run around the full
  // wall thickness, including the inside edge, without a cap over the dot.
  function aperture(z,outline,rows,color,finish=metal){
    const rings=rows.map(([y,k])=>outline.map(([x,h])=>[x*k,y,z+h*k]))
    skin(rings,color,finish,false,true)
  }
  function pin(x,y,z,r=8){
    const sign=Math.sign(x)
    const loop=(s,d)=>Array.from({length:8},(_,i)=>{
      const u=(i+.5)*Math.PI/4
      return [x+sign*s,y-Math.cos(u)*d*sign,z+Math.sin(u)*d]
    })
    skin([loop(-4,r),loop(1,r),loop(2,r*.75),loop(2,r*.43),loop(1,r*.41)],0x839097,metal)
    block(x+2*sign,y,z,1,r*.96,r*.22,0x10171b,rubber)
  }
  function stamp(row,points){
    paint.set(0xffffff)
    const top=1-row/stampRows,bottom=top-1/stampRows
    panel(points,polymer,0,[[0,bottom],[1,bottom],[1,top],[0,top]])
  }
  function build(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setAttribute('stockFinish',new T.Float32BufferAttribute(surface,2))
    g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
    g.setIndex(faces)
    g.computeVertexNormals()
    g.computeBoundingSphere()
    return g
  }
  return {profile,block,turn,aperture,pin,stamp,build}
}

function engravings(T){
  if(typeof document==='undefined')return
  const c=document.createElement('canvas')
  c.width=320;c.height=stampRows*40
  const ctx=c.getContext('2d')
  ctx.fillStyle='#fff'
  ctx.textBaseline='middle'
  ctx.font='bold 28px monospace'
  for(const [i,text] of [...weapons.map(([name],j)=>name.toUpperCase()+'   /   '+(84016+j*197)),
    'S    1    A','30   /   5.56','L     •     R','UP   +   1/4','7.62    MATCH','50    /    5.8',
    'SRAW    /   AT','PF-98   /   AT','FIM-92  /   AA','QW-2    /   AA'].entries())
    ctx.fillText(text,10,20+i*40)
  const map=new T.CanvasTexture(c)
  map.anisotropy=4
  return map
}

// Use the map's ordinary lights and existing noise tile. Grain is locked to
// the part and filtered by its pixel footprint as the firearm moves.
export function gunFinish(T,tile){
  const labels=engravings(T)
  const finish=new T.MeshPhongMaterial({vertexColors:true,specular:0x737f89,shininess:44})
  finish.onBeforeCompile=shader=>{
    shader.uniforms.grainTile={value:tile}
    shader.uniforms.stamps={value:labels}
    const fields=`varying vec2 surfaceType;
      varying vec3 gunPosition;
      varying vec2 engraving;\n`
    shader.vertexShader=fields+'attribute vec2 stockFinish;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      surfaceType=stockFinish;
      gunPosition=position;
      engraving=uv;
    `)
    shader.fragmentShader=fields+'uniform sampler2D grainTile,stamps;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float alloy=step(1.5,surfaceType.x),lens=step(3.5,surfaceType.x);
        vec2 grain=vec2(gunPosition.z+.61*gunPosition.x,gunPosition.y-.33*gunPosition.x);
        float grit=texture2D(grainTile,grain*2.35).r-.5;
        float scratch=texture2D(grainTile,grain*vec2(.18,2.8)).r;
        float wear=surfaceType.y*(.48+.39*grit)+alloy*.26*smoothstep(.79,.98,scratch);
        diffuseColor.rgb*=1.+grit*mix(.45,.19,alloy);
        diffuseColor.rgb+=mix(vec3(.014),vec3(.10,.115,.12),alloy)*wear;
        if(engraving.x>=0.){
          float ink=texture2D(stamps,engraving).a;
          diffuseColor.rgb=mix(vec3(.014,.022,.031),vec3(.52,.57,.56),ink);
        }
      `)
      .replace('#include <lights_phong_fragment>',`
        #include <lights_phong_fragment>
        material.specularStrength*=mix(.045+.13*surfaceType.x,.87+wear,alloy);
        material.specularShininess=mix(13.,surfaceType.x>2.5?78.:32.,alloy);
      `)
      .replace('#include <opaque_fragment>',`
        vec3 eyeDir=normalize(vViewPosition);
        float rim=pow(1.-clamp(dot(normal,eyeDir),0.,1.),3.);
        outgoingLight+=vec3(.055,.074,.09)*rim*(.19+alloy);
        if(lens>.5){
          vec2 q=gunPosition.z<-.05?(gunPosition.xy-vec2(-.068,.132))/.034:(gunPosition.xy-vec2(0.,.12))/.041;
          vec3 reflection=inverseTransformDirection(reflect(-eyeDir,normal),viewMatrix);
          float horizon=q.y+.37*q.x+.42*reflection.y+.14*reflection.x;
          float band=1.-smoothstep(.025,.23,abs(horizon-.34));
          vec3 coating=mix(vec3(.009,.036,.052),vec3(.074,.18,.215),smoothstep(-.15,.49,horizon));
          coating+=vec3(.15,.28,.27)*band+vec3(.14,.05,.095)*smoothstep(.55,1.1,horizon);
          vec2 glint=(q-vec2(-.34,.49)+reflection.xy*.2)*vec2(2.,5.);
          outgoingLight=outgoingLight*.25+coating*(1.-.79*smoothstep(.52,1.,length(q)))+
            vec3(.58,.74,.79)*(1.-smoothstep(.35,.85,length(glint)));
        }
        #include <opaque_fragment>
      `)
  }
  finish.addEventListener('dispose',()=>labels?.dispose())
  return finish
}
