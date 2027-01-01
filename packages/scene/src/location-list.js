// Text only. The Wuhan world, coordinates and textures stay behind loadWuhan.
export const lanParty={label:'Lan Party',place:'唐人网吧'};
export const wuhanGroups=[
  ['桥梁与交通',['长江大桥','江汉一桥','晴川桥','长江二桥','汉阳转盘','天河机场','机场联络桥']],
  ['汉口',[
    'H01 金融西街','H02 西北湖公园','H03 金融东街','H04 武汉广场购物中心','H05 中山公园',
    'H06 中学','H07 老汉口','H08 小学','H09 电脑城与网吧','唐人网吧','H10 粒粒香与水塔','H11 江汉路步行街',
    'H12 早点街','H13 公寓','H14 六渡桥与小巷','H15 民众乐园','H16 武胜路','H17 家乐福超市',
    'H19 江汉关与码头','H20 汉口江滩'
  ]],
  ['汉阳',['龟山电视塔','铁门关','南岸嘴']],
  ['武昌',['W01 黄鹤楼','W02 阅马场','W03 老街与小吃','W04 中华路码头','W05 螃蟹岬','W05A 公寓','W06 桥头公园','W07 二桥南口']],
  ['东湖与磨山',['磨山索道','磨山瀑布','W08 东湖驿站','W09 东湖栈道','W10 磨山西岭','W11 磨山观景亭','W12 东岭森林']]
];

const categories={
  camera:['Overview','Lake skyline','Spin'],
  school:['York University','H06','H08'],
  'tram-front':['磨山索道','GO Station','TTC loop','H16','W02','W05'],
  stadium:['Rogers Centre'],
  landmark:['龟山电视塔','铁门关','City Hall','CN Tower','Aquarium','H07','H15','W01','W11'],
  bridge:['Equinox','长江大桥','江汉一桥','晴川桥','长江二桥','机场联络桥','W07'],
  house:['Cabin','H13','W05A'],
  plane:['Airport','天河机场'],
  ferry:['Marina','H19','W04'],
  park:['磨山瀑布','南岸嘴','Hiking Island','Centre Island','Niagara','H02','H05','H20','W06','W08','W09','W10','W12'],
  shop:['唐人网吧','H04','H09','H11','H17'],
  food:['H10','H12','W03'],
  parking:['Car park'],
  'map-pin':['汉阳转盘','H01','H03','H14']
};
const icons=new Map(Object.entries(categories).flatMap(([icon,keys])=>keys.map(key=>[key,icon])));
export function locationIcon(value){
  return icons.get(value.match(/^([HW]\d{2}A?) /)?.[1]??value)??'map-pin';
}

export function locationLabel(value){
  return value.replace(/^[HW]\d{2}A? /,'');
}
