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
