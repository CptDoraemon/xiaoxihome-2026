export function label(kit,parent,str,x,y,z,width,bg='#1752a5',fg='#fff5d3',height=130){
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=height;
  const c=canvas.getContext('2d');
  c.fillStyle=bg;c.fillRect(0,0,512,height);
  c.fillStyle=fg;c.fillRect(6,6,500,height-12);
  c.fillStyle=bg;c.fillRect(9,9,494,height-18);
  const lines=str.split('|'),h=height/lines.length;
  c.fillStyle=fg;c.font='bold '+Math.min(h*.69,450/Math.max(...lines.map(s=>s.length)))+'px KaiTi,serif';
  c.textAlign='center';
  lines.forEach((s,i)=>c.fillText(s,256,h*(i+.72),464));
  return kit.placard(canvas,x,y,z,width,parent);
}
