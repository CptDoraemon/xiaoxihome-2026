import {cabinPuppy} from './puppy.js';
import {cream,steel,wood} from './palette.js';

export function cabinYard({T,box,cyl,block,group,animate}){
  // Roof bracket and tilted flat-panel Starlink terminal.
  const mount=group(8.62,5.55,-63.12);
  mount.name='Starlink';
  cyl(steel,0,.22,0,.065,.82,.065,mount);
  const dish=group(0,.65,0,mount);
  dish.rotation.set(-.22,.35,-.45);
  box(steel,0,0,0,.72,.087,1.06,dish);
  box(0xf8fcff,0,.063,0,.78,.057,1.12,dish);
  // The kennel opens east, beside the boardwalk.
  const house=group(11.12,.025,-68.82);
  house.name='Doghouse';
  block(11.12,-68.82,1.18,1.18);
  box(wood,0,.06,0,1.27,.12,1.16,house);
  box(0x297778,-.54,.5,0,.1,.86,1.14,house);
  box(0x28303a,-.47,.36,0,.03,.62,.62,house);
  for(const s of [-1,1]){
    box(0x56b5af,0,.46,s*.525,1.15,.8,.1,house);
    box(0x66c4bc,.54,.46,s*.417,.1,.8,.3,house);
    box(cream,.604,.4,s*.28,.05,.61,.05,house);
    box(0x30334b,0,1.03,s*.32,1.5,.095,.86,house).rotation.x=s*.65;
  }
  for(let i=0;i<6;i++)box(0x66c4bc,.54,.787+i*.085,0,.109,.09,1.12-i*.182,house);
  box(cream,.608,.716,0,.05,.055,.61,house);
  cyl(0xd83935,.92,.08,0,.175,.15,.175,house);
  cyl(0x80492f,.92,.158,0,.143,.018,.143,house);

  cabinPuppy({T,group,animate});
}
