import {clamp} from './config.js'

// The map tags static instances with a structure index and a visual layer.
// Collision remains authoritative. Sampling absolute time also works when
// replay seeks backwards, or a new round uses the same renderer.
export function structuralDamage(T){
  const sites=new Map(),matrix=new T.Matrix4()
  const dirty=new Set()
  const props=new Map()
  function register({id,layer,face,stage,fixture},mesh,index){
    if(stage!=null){
      if(!props.has(id))props.set(id,{last:-1,parts:[]})
      const y=mesh.instanceMatrix.array[16*index+13]
      props.get(id).parts.push({stage,mesh,index,y})
      return
    }
    if(!sites.has(id))sites.set(id,{parts:[],last:null})
    const original=new T.Matrix4()
    mesh.getMatrixAt(index,original)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    sites.get(id).parts.push({mesh,index,original,layer,face,fixture,fixed:['debris','damage','facing'].includes(layer),sway:null,hidden:false})
  }
  function draw(p,m,reduced,camera){
    const viewer=camera?.position
    for(const [id,prop] of props){
      const stage=m.field.props[id].stage
      if(stage===prop.last)continue
      for(const part of prop.parts){
        const {mesh,index,y}=part
        mesh.instanceMatrix.array[16*index+13]=stage===part.stage?y:-200
        dirty.add(mesh)
      }
      prop.last=stage
    }
    for(const [id,site] of sites){
      const o=m.field.structures[id]
      const age=o.gone?m.t-o.brokenAt:Infinity
      const fall=reduced?1:clamp(age/.79,0,1)
      const phase=o.gone?fall:o.crackedAt!=null?-1:-2
      if(phase!==site.last||site.skin!==o.skin){
        site.skin=o.skin
        const continuing=site.last!==null&&site.last>=0&&phase>=0
        site.last=phase
        for(const part of site.parts){
          const {original,layer,mesh,index}=part
          // Only the intact body moves during a fall, even on replay seeks.
          if(continuing&&part.fixed)continue
          let hidden=layer==='debris'?!o.gone:
            layer==='facing'?o.crackedAt!=null||o.gone:
            layer==='damage'?o.crackedAt==null||o.gone:false
          if(o.skin){
            if(layer==='core')hidden=true
            else if(part.face!=null){
              const a=original.elements,fixture=part.fixture
              const u=fixture?.u??(part.face>=2?-a[14]-o.y:a[12]-o.x)
              const z=fixture?.z??a[13],w=fixture?.w??.38,h=fixture?.h??.32
              if(o.skin.cuts.some(c=>c.face===part.face&&Math.abs(c.u-u)<c.r*1.09+w*.5&&Math.abs(c.h-z)<c.r+h*.5))hidden=true
            }
          }
          if(hidden&&part.hidden)continue
          matrix.copy(original)
          if(o.gone&&layer!=='debris'){
            if(fall>=1)hidden=true
            if(!hidden){
              const a=original.elements
              const sway=part.sway??=Math.sin((a[12]-o.x)*1.127+(a[14]+o.y)*1.796+a[13]*.72)
              const t=Math.min(1,fall*(1.17+.16*sway))
              // Each bay gives way under gravity. Pull it inward so the
              // falling wall never sweeps over the footpath next to it.
              // Rotate just the two affected basis rows. Translation is set below.
              const theta=.34*sway*t*t,c=Math.cos(theta),s=Math.sin(theta)
              for(let i=0;i<12;i+=4){
                matrix.elements[i]=c*a[i]-s*a[i+1]
                matrix.elements[i+1]=s*a[i]+c*a[i+1]
              }
              matrix.setPosition(a[12]+(o.x-a[12])*.32*t,a[13]-((o.fallHeight??o.h)+1.85)*t*t,
                a[14]-(o.y+a[14])*.32*t)
              if(t===1)hidden=true
            }
          }
          if(hidden&&part.hidden)continue
          part.hidden=hidden
          if(hidden)matrix.elements[13]=-200
          mesh.setMatrixAt(index,matrix)
          dirty.add(mesh)
        }
      }
      if(reduced||age<0||age>2.25||Math.hypot(o.x-(viewer?.x??m.me.x),o.y+(viewer?.z??-m.me.y))>145)continue
      const size=Math.min(o.w,o.d)
      for(let j=0;j<10;j++){
        const t=(age-(j%4)*.096)/1.92
        if(t<0||t>=1)continue
        const a=j*2.4,d=.29+.39*t,k=size*(.36+.65*t)
        p.puff(o.x+Math.sin(a)*o.w*d,o.y+Math.cos(a)*o.d*d,
          o.top-o.h*.51+(1.42*t-.57)*size*.48,k,.63*(1-t),k*.861,0xbfa88c)
      }
      for(let j=0;j<16;j++){
        const a=j*2.4,d=.23+.27*age,z=o.top-(j%3)*.35+age*(j%5)-10*age*age
        const x=o.x+Math.sin(a)*o.w*d,y=o.y+Math.cos(a)*o.d*d
        if(z>m.field.floor(x,y))p.box(x,y,z,.19+.07*(j%4),.127,.186,j%3?0xe8d7be:0xa54d32,a,age*8,a+age*6)
      }
    }
    for(const mesh of dirty)mesh.instanceMatrix.needsUpdate=true
    dirty.clear()
  }
  return {register,draw}
}
