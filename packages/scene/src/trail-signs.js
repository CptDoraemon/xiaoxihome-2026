const cream='#fff2cf',pine='#183f35',ochre='#edb35d';
function panel(width,height){
  const canvas=document.createElement('canvas');
  canvas.width=width;
  canvas.height=height;
  return [canvas,canvas.getContext('2d')];
}
function polygon(ctx,color,points){
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for(const p of points.slice(1))ctx.lineTo(...p);
  ctx.fill();
}
function fir(ctx,x,y,size,color){
  for(let i=0;i<3;i++){
    const w=size*(.18+i*.065),h=y-size*(1-i*.27);
    polygon(ctx,color,[[x,h],[x-w,h+size*.46],[x+w,h+size*.46]]);
  }
}

// A dark cedar board with a painted spruce blaze. Keep the back solid
// wood so the lettering never shows through backwards from the trail.
export function trailSign({box,placard},parent,label,x,y,z,yaw,width,hanging=false){
  const h=hanging?.43:.35;
  const [canvas,c]=panel(Math.round(128*width/h),128);
  const w=canvas.width;
  c.fillStyle='#663921';
  c.fillRect(0,0,w,128);
  for(let i=0;i<13;i++){
    c.fillStyle=i%2?'#704229':'#59311f';
    c.fillRect((i*113)%w,i*10,80+i*6,2);
  }
  c.fillStyle=pine;
  c.fillRect(0,0,100,128);
  c.fillStyle=ochre;
  c.fillRect(99,0,5,128);
  fir(c,50,108,91,cream);
  c.fillStyle=cream;
  c.font='bold 69px sans-serif';
  c.textAlign='center';
  c.fillText(label,(w+104)/2,89,w-136);
  const dx=Math.sin(yaw),dz=Math.cos(yaw);
  if(hanging){
    for(const k of [-1,1])box(0x423735,x,y+1.12,z+k*width*.35,.045,2.2,.045,parent);
  }else{
    box(0x69402a,x-dx*.12,y-.78,z-dz*.12,.115,1.97,.115,parent).rotation.y=yaw;
  }
  box(0x865334,x,y,z,width+.05,h+.052,.14,parent).rotation.y=yaw;
  placard(canvas,x+dx*.076,y,z+dz*.076,width,parent).rotation.y=yaw;
}

// The illustrated plaque faces west, to the right of the cave entrance
// when seen from the telescope terrace.
export function parkSign({box,placard},parent){
  const [canvas,c]=panel(1024,408);
  c.fillStyle=pine;
  c.fillRect(0,0,1024,408);
  c.fillStyle=cream;
  c.fillRect(14,14,996,380);
  c.fillStyle=pine;
  c.fillRect(19,19,986,370);
  // Carved mountain and waterfall emblem.
  polygon(c,'#7aa58c',[[48,228],[155,71],[206,141],[245,110],[315,228]]);
  polygon(c,cream,[[115,130],[155,71],[202,136],[158,115],[144,130],[137,119]]);
  polygon(c,'#417565',[[48,181],[150,222],[275,167],[314,203],[314,343],[48,343]]);
  polygon(c,'#99d3c9',[[126,208],[263,208],[245,230],[275,343],[88,343],[141,230]]);
  for(let i=0;i<7;i++){
    const x=143+i*16;
    polygon(c,cream,[[x,220],[x+10,220],[x+5+(i-3)*7,305-i%3*13]]);
  }
  for(const [x,h] of [[76,157],[115,112],[270,129],[296,179]])fir(c,x,343,h,pine);
  c.fillStyle=cream;
  c.font='bold 83px sans-serif';
  c.fillText('Niagara Falls',351,194,616);
  c.font='bold 60px sans-serif';
  c.fillText('Chutes du Niagara',353,270,613);
  c.fillStyle=ochre;
  c.fillRect(354,97,516,5);
  c.font='bold 31px sans-serif';
  c.fillText('GORGE TRAIL   /   SENTIER DE LA GORGE',355,343,609);
  const half=[[10,26],[19,21],[14,52],[27,38],[30,45],[49,41],
    [44,58],[52,61],[26,83],[29,92],[2,88],[3,119]];
  const points=[[0,7],...half,...half.slice().reverse().map(([x,y])=>[-x,y])];
  polygon(c,'#ff604d',points.map(([x,y])=>[924+x*.76,43+y*.76]));
  const y=-5.22,z=-10.83;
  for(const k of [-1,1])box(0x4b3023,-159.1,y,z+k*1.42,.46,1.86,.21,parent);
  box(0x74412b,-159.37,y,z,.18,1.75,4.22,parent);
  box(0xb57b48,-159.42,y+.92,z,.4,.13,4.45,parent);
  placard(canvas,-159.472,y,z,4.05,parent).rotation.y=-Math.PI/2;
}
