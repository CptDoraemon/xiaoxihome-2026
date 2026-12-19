const {PI}=Math,red=0xd93626;

// Bake the glow and dotted LED rim once, including both sides of blade signs.
export function led(kit,parent,lines,width,height,rim,depth=0){
  const canvas=document.createElement('canvas');
  const w=canvas.width=640,h=canvas.height=Math.round(w*height/width);
  const c=canvas.getContext('2d');
  c.fillStyle='#100f22';
  c.fillRect(0,0,w,h);
  c.shadowColor=c.fillStyle=rim;
  c.shadowBlur=9;
  for(let i=10;i<w-6;i+=16)for(const y of [6,h-12])c.fillRect(i,y,7,7);
  for(let i=22;i<h-18;i+=16)for(const x of [10,w-14])c.fillRect(x,i,7,7);
  const row=(h-24)/lines.length;
  // Sample one low-resolution glyph mask per line. The full-size texture
  // keeps the lamp gaps up close and mipmaps blend them at street distance.
  const mask=document.createElement('canvas');
  const pitch=Math.max(3,Math.min(row*.81/18,(w-54)/(18*Math.max(...lines.map(([text])=>text.length)))));
  const cols=mask.width=Math.floor((w-44)/pitch),rows=mask.height=Math.floor(row/pitch);
  const glyph=mask.getContext('2d',{willReadFrequently:true});
  glyph.textAlign='center';
  glyph.textBaseline='middle';
  glyph.font='bold 18px "Microsoft YaHei",sans-serif';
  for(const [i,[text,color]] of lines.entries()){
    glyph.clearRect(0,0,cols,rows);
    glyph.fillText(text,cols/2,rows/2,cols-1);
    const pixels=glyph.getImageData(0,0,cols,rows).data;
    c.shadowColor=c.fillStyle=color;
    c.shadowBlur=pitch*.65;
    c.beginPath();
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const alpha=pixels[(y*cols+x)*4+3];
      if(alpha<72)continue;
      const u=w/2+(x+.5-cols/2)*pitch,v=12+(i+.5)*row+(y+.5-rows/2)*pitch;
      const radius=pitch*(.29+.125*alpha/255);
      c.moveTo(u+radius,v);
      c.arc(u,v,radius,0,2*PI);
    }
    c.fill();
  }
  const front=kit.placard(canvas,0,0,depth,width,parent);
  // Only the clock changes per frame. Both faces share one texture and shader.
  const shape={value:new kit.T.Vector3(h,lines.length,kit.ledCount++*.37)};
  front.material.onBeforeCompile=shader=>{
    shader.uniforms.ledTime=kit.ledTime;
    shader.uniforms.ledShape=shape;
    shader.fragmentShader='uniform float ledTime; uniform vec3 ledShape;\n'+shader.fragmentShader.replace(
      '#include <map_fragment>',`#include <map_fragment>
      vec2 sizePx=vec2(640.,ledShape.x);
      vec2 p=vec2(vMapUv.x,1.-vMapUv.y)*sizePx;
      vec2 edge=min(p,sizePx-p);
      float t=ledTime+ledShape.z;
      // Continuous clockwise chase around the four edges.
      float along=edge.y<edge.x
        ? (p.y<sizePx.y*.5?p.x:1280.+sizePx.y-p.x)
        : (p.x<320.?1280.+2.*sizePx.y-p.y:640.+p.y);
      float phase=fract(along/(1280.+2.*sizePx.y)*6.-t*1.35);
      float chase=pow(phase,3.);
      float rim=1.-smoothstep(12.,17.,min(edge.x,edge.y));
      // Hard switches like a shop LED controller. Hold both rows for reading.
      float phaseSec=mod(t,2.4);
      float row=step(.5,p.y/sizePx.y);
      float single=1.-step(.96,mod(t,1.2));
      float paired=phaseSec<.6 ? 1.-row : (phaseSec<1.2 ? row : 1.);
      float lit=ledTime<=0. ? 1. : (ledShape.y>1. ? paired : single);
      vec3 ink=diffuseColor.rgb;
      float mask=smoothstep(.025,.34,max(max(ink.r,ink.g),ink.b));
      vec3 letters=ink*mix(.025,1.28,lit);
      vec3 bulbs=ink*(.32+3.*chase)+mask*chase*vec3(.8,.85,1.);
      diffuseColor.rgb=mix(letters,bulbs,rim);
      `);
  };
  if(depth){
    const back=front.clone();
    back.position.z=-depth;
    back.rotation.y=PI;
    parent.add(back);
  }
}

export function stool({box,rod},p,x,z){
  box(red,x,.411,z,.41,.078,.413,p);
  for(const s of [-1,1])for(const t of [-1,1])
    rod(red,[x+s*.192,0,z+t*.189],[x+s*.142,.392,z+t*.146],.032,p);
}
