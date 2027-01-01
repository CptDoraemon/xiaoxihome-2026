import {parcels} from './lemon-layout.js'

// Hand-glazed panels on the large drum. On the belfry four real arched
// openings pass through a smaller shell, including its inner blue reveal.
function shell(T,big){
  const around=192,rows=32,pos=[],colors=[],faces=[]
  const layers=big?1:2
  for(let layer=0;layer<layers;layer++){
    for(let i=0;i<=around;i++){
      const a=i/around*Math.PI*2,cut=2*((i%48)/48)-1
      const opening=big?0:.69*Math.sqrt(Math.max(0,1-(cut/.68)**2))
      const joint=Math.cos(12*a)**24
      const depth=layer?.898:1+.009*joint
      for(let j=0;j<=rows;j++){
        const v=j/rows,t=v*Math.acos(opening),r=Math.sin(t)*depth
        pos.push(Math.sin(a)*r,Math.cos(t)*depth,Math.cos(a)*r)
        const glaze=(1-.22*v+.07*joint+.025*Math.cos(6*a)*v)*(layer?.51:1)
        colors.push(.008*glaze,(.319-.147*v+.066*joint*v)*glaze,glaze)
        if(i<around&&j<rows){
          const k=pos.length/3-1,l=k+rows+1
          if(layer)faces.push(k,l,k+1,k+1,l,l+1)
          else faces.push(k,k+1,l,k+1,l+1,l)
        }
      }
    }
  }
  if(!big){
    const offset=(around+1)*(rows+1)
    for(let i=0;i<around;i++){
      const a=i*(rows+1)+rows,b=a+rows+1
      faces.push(a,a+offset,b,b,a+offset,b+offset)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(faces);g.computeVertexNormals()
  return g
}
export function cupolas(T,group){
  const glaze=new T.MeshPhongMaterial({vertexColors:true,shininess:24,specular:0x906984})
  const cobalt=new T.MeshPhongMaterial({color:0x185bae,shininess:30})
  const plaster=new T.MeshLambertMaterial({color:0xfff7e7})
  const brass=new T.MeshPhongMaterial({color:0xf3bb66,shininess:36})
  const materials=[glaze,cobalt,plaster,brass],pieces=[]
  for(const b of parcels)if(b.kind==='chapel'||b.kind==='bell'){
    const big=b.kind==='chapel',r=big?3.19:1.71,z=b.top+(big?1.46:.14)
    function add(g,mat){
      pieces.push(g)
      const mesh=new T.Mesh(g,mat)
      mesh.position.set(b.x,z,-b.y)
      mesh.layers.enable(1)
      group.add(mesh)
      return mesh
    }
    add(shell(T,big),glaze).scale.set(r,big?2.86:1.53,r)
    function rim(profile,mat){
      add(new T.LatheGeometry(profile.map(([x,h])=>new T.Vector2(r+x,h)),80),mat)
    }
    rim([[-.23,-.33],[.043,-.281],[.171,-.213],[.162,-.147],[.084,-.115],[.067,-.045]],plaster)
    rim([[-.12,-.139],[.115,-.108],[.116,.021],[.042,.066],[-.21,.068]],cobalt)
    rim([[.117,-.08],[.121,-.041],[.11,-.038]],brass)
  }
  return ()=>{for(const piece of pieces)piece.dispose();for(const mat of materials)mat.dispose()}
}
