const ivory=0xfff1d6,graphite=0x23384a,chrome=0xb7c9cc,brass=0xe1ac58;

// A continuous grid across the sales floor, with shorter rows on the
// landings. Leave the full stair opening and the yellow step edges clear.
export function tileFloor({box},room,lip,start,end){
  function patch(left,right,back,front,cols,rows,landing){
    const w=(right-left)/cols,d=(front-back)/rows;
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const x=left+(i+.5)*w,z=back+(j+.5)*d;
      const border=landing?j===0:j===0||j===rows-1||i===0||i===cols-1;
      const color=border?0x788e9a:(i+j)%2?0xe7decb:0xf3ebda;
      box(color,x,.006,z,w-.012,.012,d-.012,room);
    }
  }
  patch(-4.8,4.8,lip,5.18,16,14,false);
  patch(-4.8,start,-5.18,lip,3,3,true);
  patch(end,4.8,-5.18,lip,3,3,true);
}

export function cooker({group,box,cyl,ball},parent,x,i){
  const pot=group(x,.773,-.33,parent);
  pot.rotation.y=Math.PI+(i-1)*.12;
  const enamel=[0xb43c36,0x337c80,0xe39442][i];
  cyl(graphite,0,.023,0,.155,.046,.155,pot);
  cyl(ivory,0,.183,0,.172,.284,.172,pot);
  cyl(enamel,0,.087,0,.175,.036,.175,pot);
  cyl(chrome,0,.326,0,.18,.028,.18,pot);
  ball(enamel,0,.342,0,.177,.058,.177,pot);
  for(const s of [-1,1]){
    box(graphite,s*.177,.266,0,.046,.043,.117,pot);
    box(graphite,s*.062,.405,0,.023,.054,.045,pot);
  }
  box(graphite,0,.434,0,.148,.025,.046,pot);
  cyl(chrome,.099,.388,-.055,.023,.018,.023,pot);
  box(enamel,0,.205,.169,.162,.137,.033,pot);
  box(graphite,0,.23,.188,.117,.048,.011,pot);
  for(const s of [-1,1])ball(s<0?'!#ff9750':'!#94ecbe',s*.031,.23,.196,.01,.01,.006,pot);
  box(ivory,0,.169,.2,.067,.033,.034,pot);
}

export function deskFan({group,box,ball,cyl,rod,part},parent,x,i){
  const fan=group(x,.773,-.33,parent);
  fan.rotation.y=Math.PI+(i-1)*.24;
  const color=[0x409c9a,0x477da7,0xe28758][i];
  ball(ivory,0,.038,0,.178,.045,.15,fan);
  for(let k=-1;k<=1;k++)box(k===-1?color:graphite,k*.042,.079,.071,.03,.017,.032,fan);
  cyl(color,0,.173,-.038,.036,.239,.048,fan);
  cyl(chrome,0,.339,-.038,.022,.165,.022,fan);
  const head=group(0,.442,0,fan);
  head.rotation.x=-.12;
  cyl(color,0,0,-.078,.082,.131,.082,head).rotation.x=Math.PI/2;
  for(let k=0;k<3;k++){
    const blade=group(0,0,0,head);
    blade.rotation.z=k*2*Math.PI/3+i*.62;
    ball(color,.013,.096,0,.054,.085,.014,blade).rotation.z=-.37;
  }
  for(const s of [-1,1]){
    part('ring',graphite,0,0,s*.039,.192,.192,.192,head);
    part('ring',chrome,0,0,s*.059,.123,.123,.095,head);
    for(let k=0;k<12;k++){
      const a=k*Math.PI/6,u=Math.cos(a),v=Math.sin(a);
      rod(chrome,[.192*u,.192*v,s*.039],[.029*u,.029*v,s*.071],.0037,head);
      if(s>0&&k%3===0)rod(graphite,[.192*u,.192*v,-.039],[.192*u,.192*v,.039],.008,head);
    }
    cyl(graphite,0,0,s*.063,.051,.027,.051,head).rotation.x=Math.PI/2;
    ball(brass,0,0,s*.079,.034,.034,.012,head);
  }
}

export function television({group,box,ball,cyl},parent,z,i){
  const tv=group(-4.47,.74,z,parent);
  tv.rotation.y=Math.PI/2;
  const casing=[0x354555,0x734732,0x41505b][i];
  for(const s of [-1,1])box(graphite,s*.467,.047,0,.133,.094,.35,tv);
  box(casing,0,.569,0,1.46,.974,.398,tv);
  box(graphite,-.097,.57,.207,1.181,.868,.044,tv);
  // Small illuminated landscape with a skyline reflected in the river.
  box(['!#f2a46b','!#81c5df','!#9988cc'][i],-.097,.57,.232,1.103,.796,.019,tv);
  ball('!#ffeda2',-.386+i*.23,.782,.243,.086,.086,.006,tv);
  box('!#327497',-.097,.302,.246,1.104,.263,.012,tv);
  for(let k=0;k<10;k++){
    const h=.053+((k*7+i*3)%11)*.021;
    box(0x233b56,-.59+k*.109,.431+h/2,.249,.102,h,.014,tv);
    if(k%2===0)box('!#96d6d4',-.58+k*.109,.213+h*.69,.256,.126,.012,.01,tv);
  }
  for(let j=0;j<2;j++){
    cyl(chrome,.603,.869-j*.176,.229,.065,.051,.065,tv).rotation.x=Math.PI/2;
    box(graphite,.603,.869-j*.176,.264,.016,.089,.009,tv).rotation.z=.5-j;
  }
  for(let j=0;j<7;j++)box(graphite,.603,.295+j*.04,.204,.158,.017,.016,tv);
  ball('!#99efad',.603,.196,.21,.017,.017,.012,tv);
}
