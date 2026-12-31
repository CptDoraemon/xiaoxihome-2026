import {sea,halfRoad} from './ring.js';

// The ring already owns the road and both sidewalks. Keep the stays
// and pylon feet outside them, including the sockets at ankle height.
export function secondBridge({group,box,rod,scene},deck,length,width){
  deck.name='Second Yangtze span';
  const ivory=0xe6decf,steel=0x546479,edge=width/2;
  const foot=sea-deck.position.y;
  const towers=group(0,0,0,deck),stays=group(0,0,0,deck);
  towers.name='Second Bridge pylons';
  stays.name='Second Bridge stays';
  box(0xa6b2bb,0,-.19,-length/2,width,.49,length,deck);
  box(steel,0,-.56,-length/2,width-1.27,.33,length,deck);
  for(let i=0;i<36;i++)box(0x8794a4,0,-.55,-length*(i+.5)/36,width-.18,.3,.115,deck);

  for(const z of [-length/4,-3*length/4]){
    box(ivory,0,11.84,z,6.52,1.12,1.05,towers);
    box(0xeac18a,0,11.24,z,5.91,.09,.83,towers);
    box(0xabb4ba,0,-.87,z,8.02,.85,1.77,deck);
    for(const side of [-1,1]){
      const x=side*(edge+.45),top=side*3.16;
      box(0x9aabad,x,foot+.24,z,2.41,1.52,3.05,deck);
      box(ivory,x,foot+1,z,2.5,.22,3.13,deck);
      box(ivory,x,(foot+1)/2,z,1.55,-foot-.8,1.79,towers);
      box(ivory,(x+top)/2,6.42,z,1.03,13.99,1.27,towers).rotation.z=Math.atan2(x-top,14);
      box('!#ff5242',top,13.48,z,.135,.155,.135,deck);
      for(const dir of [-1,1]){
        for(let i=0;i<10;i++){
          const y=6.37+i*.65,d=2.56+i*1.25,end=z+dir*d;
          const anchor=side*(edge+.078);
          rod(0xfff3d8,[x+(top-x)*y/13.4,y,z+dir*.51],[anchor,.13,end],.044,stays);
          box(steel,anchor,.08,end,.21,.48,.28,deck);
        }
      }
    }
  }

  for(const side of [-1,1]){
    const x=side*(edge-.082);
    // At the park end the inside lane has already turned off the deck.
    const rail=side>0?length-2.7:length;
    box(ivory,x,-.038,-rail/2,.22,.37,rail,deck);
    box('!#ffcf81',side*(edge+.039),-.046,-rail/2,.033,.063,rail,deck);
    box(ivory,side*halfRoad,.151,-rail/2,.068,.07,rail,deck);
    for(const y of [.33,.59,.94])box(y===.94?ivory:steel,x,y,-rail/2,.09,.067,rail,deck);
    for(let i=0;i<=64;i++)box(steel,x,.52,-rail*i/64,.079,.85,.074,deck);
    for(let i=0;i<10;i++){
      const z=-length*(i+.5)/10;
      if(i===2||i===7)continue;
      rod(steel,[x,.14,z],[x,3.44,z],.045,deck);
      rod(steel,[x,3.42,z],[x*.81,3.7,z],.041,deck);
      box(steel,x*.77,3.71,z,.51,.106,.185,deck);
      box('!#ffdc88',x*.77,3.633,z,.46,.073,.17,deck);
      const {x:u,y:h,z:v}=deck.position,a=deck.rotation.y;
      scene.userData.lanterns.push(u+x*.77*Math.cos(a)+z*Math.sin(a),h+3.6,v-x*.77*Math.sin(a)+z*Math.cos(a));
    }
  }
}

// Give each batch its own warm wash without adding lights to the whole city.
export function secondLights(scene){
  const batches=[];
  for(const [name,strength] of [['pylons',.47],['stays',1.42]]){
    const group=scene.getObjectByName('Second Bridge '+name);
    for(const mesh of group.children){
      const material=mesh.material.clone();
      material.emissive.setHex(0xffbb76);
      material.emissiveIntensity=0;
      mesh.material=material;
      batches.push({material,strength});
    }
  }
  return power=>{
    for(const {material,strength} of batches)material.emissiveIntensity=power*strength;
  };
}
