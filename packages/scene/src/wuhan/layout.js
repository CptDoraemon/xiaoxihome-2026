// 06C survey. Coordinates follow the north-up 1402 x 1122 sheet.
// Convert footprint coordinates once. Building heights and street widths are world units.
export const unit=.14; // A1 compact trial, one fifth of B per axis.
// A4.7 moves the entire Wuchang bank along the Yangtze bridge axis.
// The separating line lies in open water on the original 06C sheet.
export const bankShift=[27.2,27.2*77/400];
export const across=([x,z])=>[x+bankShift[0],z+bankShift[1]];
export function point([u,v]){
  const p=[(u-701)*unit,(v-561)*unit];
  return v+.6*u>1070?across(p):p;
}
export function line(s){
  return s.split(' ').map(pair=>point(pair.split(',').map(Number)));
}
export const surveyIslands=[
  ['汉口','65,711 54,629 56,513 80,405 119,311 177,260 320,228 369,208 389,150 462,101 512,89 586,105 700,99 805,99 929,50 1068,44 1154,51 1187,87 1132,137 1102,197 1111,269 1063,321 1022,382 953,451 871,487 770,533 690,561 591,609 544,666 489,688 410,750 302,773 250,784 144,738 103,732',[
    '610,167 632,145 679,133 720,142 744,163 727,187 688,199 641,195 617,182',
    '770,159 804,132 849,136 888,151 894,172 876,191 819,201 784,185']],
  ['汉阳','14,895 15,826 40,767 88,759 125,772 157,815 166,857 162,906 127,922 41,920 16,909',[]],
  ['武昌','534,1000 537,932 555,889 599,832 675,769 733,731 852,660 954,604 1041,558 1104,514 1189,448 1242,411 1285,390 1327,402 1362,467 1342,554 1364,632 1380,742 1373,863 1337,952 1262,1020 1178,1068 1040,1096 909,1101 744,1078 618,1043 552,1022',[
    '884,848 903,793 942,745 1010,719 1085,683 1132,676 1164,699 1142,735 1163,765 1112,817 1067,844 1003,850 966,841 913,868']],
  ['天河机场','92,218 102,168 142,130 219,97 298,43 340,43 378,72 373,107 312,191 247,239 155,252 114,244',[]]
].map(([name,rim,holes])=>({name,rim:line(rim),holes:holes.map(line)}));

// Extend the airport link outward along its original bearing.
const extension=1.2;
const airportOffset=[-63*unit*extension,-69*unit*extension];
export const atAirport=([x,z])=>[x+airportOffset[0],z+airportOffset[1]];
export const southShift=14;
const hanyangRim=[
  [-100.35,60.76],[-99.4,52.5],[-96.5,45],[-92,42],[-88,41.3],[-79,42],[-71,40],
  [-62,40.3],[-55,38.4],[-51,38.8],[-50,40.8],[-52,44.8],[-53,49],[-54,54],[-58.5,57],[-58.75,64],[-59.65,69.2],[-63.4,73.25],[-69,74.25],[-85.5,75],[-92.8,74.2],[-98,70.6],[-100.15,65]
];
// The bay shares East Lake's level. Its two eastern vertices are the spillway.
export const bay=line('1149,748 1174,755 1195,751 1215,743 1236,741 1264,750 1281,762 1300,767 1315,772 1326,782 1345,787 1361,789 1377,786 1377,807 1358,804 1343,808 1326,816 1312,824 1292,825 1272,820 1259,811 1243,803 1227,803 1209,805 1186,794 1168,786 1147,783 1136,774');
// Both slopes share the same cross section. From the lake mouth to
// the falls, each side of the survey runs monotonically east.
const banks=[bay.slice(0,13),bay.slice(13).reverse()];
export function baySection(x){
  if(x<bay[0][0]||x>bay[12][0])return;
  return banks.map(path=>{
    let i=1;
    while(path[i][0]<x)i++;
    const [a,b]=path[i-1],[c,d]=path[i];
    return b+(d-b)*(x-a)/(c-a);
  });
}
const lake=surveyIslands[2].holes[0];
const eastLake=[...lake.slice(0,8),...bay,...lake.slice(9)];
export const islands=surveyIslands.map((island,i)=>i===0
  ?{...island,rim:[[-89.04,22.4],...island.rim.slice(1)]}:i===1?{...island,rim:hanyangRim}:i===2?{...island,holes:[eastLake]}:i===3
  ?{...island,rim:island.rim.map(atAirport)}:island);

// Lowland woods fill the clearings between the trails and the outer lake.
export const moshanWoods=[
  '698,877 776,888 808,922 789,948 744,931',
  '848,917 923,886 983,875 1105,865 1055,941 957,939',
  '635,1041 729,1002 813,1058 813,1102 641,1068',
  '862,1110 945,1060 982,979 1083,1008 1179,1079 1088,1116'
].map(line);
// Order is stable for the travel menu. A bridge heading always points towards its second bank.
export const surveyCrossings=[
  ['长江大桥','149,889 549,966',6.8],
  ['江汉一桥','94,721 69,774',6.8],
  ['长江二桥','1093,254 1278,421',6.8],
  ['机场联络桥','277,195 340,264',5.4]
].map(([name,path,width])=>{
  const ends=line(path);
  if(name==='长江二桥'){
    // Extend both abutments far enough inland for both sidewalks.
    const a=point([1075,238]),b=point([1322,460]);
    for(const [i,t] of [10/247,209/247].entries())ends[i]=a.map((n,j)=>n+(b[j]-n)*t);
  }
  const [[x,z],[u,v]]=ends,dx=u-x,dz=v-z;
  return {name,x,z,width,length:Math.hypot(dx,dz),yaw:Math.atan2(-dx,-dz)};
});

export const crossings=surveyCrossings.map((bridge,i)=>{
  if(i<2){
    const dz=-bridge.length*Math.cos(bridge.yaw)+(i===0?-southShift:southShift);
    const dx=-bridge.length*Math.sin(bridge.yaw);
    return {...bridge,z:bridge.z+(i===0?southShift:0),length:Math.hypot(dx,dz),yaw:Math.atan2(-dx,-dz)};
  }
  if(i!==3)return bridge;
  const [x,z]=atAirport([bridge.x,bridge.z]);
  return {...bridge,x,z,length:bridge.length*(1+extension)};
});

// The last Han crossing connects the end of the street to Nan'anzui.
const qx=-50.54,qz=25.3;
crossings.push({name:'晴川桥',x:qx,z:qz,width:6.4,length:Math.hypot(10.46,16.7),yaw:Math.atan2(10.46,-16.7)});

export function contains(loop,x,z){
  let inside=false;
  for(let i=0,j=loop.length-1;i<loop.length;j=i++){
    const [a,b]=loop[i],[c,d]=loop[j];
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside;
  }
  return inside;
}

// Block, use, outline, public entrance (position and inward facing), overhead marker.
const headings={N:0,S:Math.PI,E:-Math.PI/2,W:Math.PI/2,SE:-3*Math.PI/4,NE:-Math.PI/4,NW:Math.PI/4,SW:3*Math.PI/4};
const blocks=[
  ['H01','金融西街','office','389,211 409,154 471,116 515,105 593,120 585,214',[480,219,'N'],[492,164]],
  ['H02','西北湖公园','park','603,117 813,112 897,88 897,215 603,215',[757,220,'N'],[753,164]],
  ['H03','金融东街','office','909,85 982,65 1139,69 1109,129 1080,213 912,214',[983,218,'N'],[998,145]],
  ['H04','武汉广场购物中心','shop','169,352 205,315 260,294 325,283 325,352',[329,322,'W'],[250,322]],
  ['H05','中山公园','park','355,281 407,263 552,263 552,352 355,352',[349,312,'E'],[453,302]],
  ['H06','中学','school','582,263 766,263 766,352 582,352',[669,359,'N'],[674,303]],
  ['H07','老汉口','lane','910,263 1051,263 1067,283 978,374 910,416',[906,387,'NE'],[961,312]],
  ['H08','小学','school','160,382 325,382 325,482 134,482',[167,485,'N'],[222,430]],
  ['H09','电脑城与网吧','shop','355,382 552,382 552,482 355,482',[455,485,'N'],[450,432]],
  ['H10','粒粒香与水塔','lane','582,382 766,382 766,474 719,480 582,482',[669,377,'S'],[675,431]],
  ['H11','江汉路步行街','shop','794,263 880,263 880,434 794,476',[789,414,'E'],[836,339]],
  ['H12','早点街','lane','130,512 210,512 210,603 132,603',[167,609,'N'],[169,553]],
  ['H13','公寓','home','236,512 325,512 325,603 236,603',[231,557,'E'],[277,555]],
  ['H14','六渡桥与小巷','lane','355,512 552,512 552,570 573,575 558,637 516,658 481,684 432,706 355,730',[455,505,'S'],[445,596]],
  ['H15','民众乐园','shop','582,512 681,512 667,559 639,571 582,571',[575,529,'E'],[622,524]],
  ['H16','武胜路','hub','132,633 210,633 210,746 123,719',[167,694,'N'],[164,679]],
  ['H17','家乐福超市','shop','237,633 325,633 325,725 275,748 237,746',[232,683,'E'],[276,678]],
  ['H19','江汉关与码头','hub','683,523 719,493 755,488 776,508 747,533 693,550',[724,516,'S'],[736,537]],
  ['H20','汉口江滩','park','787,491 897,439 1005,373 1082,287 1089,292 1011,381 941,439 857,477 790,507',[892,456,'NE'],[925,441]],
  ['W01','黄鹤楼','landmark','618,1003 611,943 642,910 694,943 670,992 637,1019',[646,992,'N'],[654,957]],
  ['W02','阅马场','hub','648,899 741,801 777,859 720,907 650,943',[696,875,'NE'],[700,878]],
  ['W03','老街与小吃','lane','754,799 882,717 880,754 831,838 793,851',[804,777,'SE'],[821,809]],
  ['W04','中华路码头','hub','615,823 672,775 696,758 699,764 622,828',[682,777,'NW'],[651,796]],
  ['W05','螃蟹岬','hub','903,701 1062,618 1062,650 915,739',[972,674,'SE'],[978,681]],
  ['W06','桥头公园','park','1085,600 1163,538 1147,602 1085,637',[1116,623,'N'],[1118,589]],
  ['W07','二桥南口','park','1169,554 1212,507 1257,495 1254,552 1171,576',[1240,559,'N'],[1220,537]],
  ['W08','东湖驿站','park','773,901 858,850 892,880 857,920 805,929',[824,898,'NE'],[831,895]],
  ['W09','东湖栈道','park','892,880 919,875 965,854 1002,865 1075,858 1119,831 1128,839 1085,870 998,879 965,869 910,893',[933,876,'E'],[996,867]],
  ['W10','磨山西岭','ridge','671,978 756,939 852,940 912,969 946,1072 761,1050',[842,937,'SW'],[815,990]],
  ['W11','磨山观景亭','ridge','1078,914 1153,809 1229,751 1303,817 1225,925 1142,944',[1185,867,'NW'],[1198,831]],
  ['W12','东岭森林','ridge','1186,702 1185,612 1289,537 1327,506 1364,740 1358,861 1253,984 958,1069 936,972 1024,957 1197,961 1337,864 1292,751',[1296,704,'SW'],[1280,655]]
];
export const surveyParcels=blocks.map(([id,name,use,outline,[u,v,heading],center])=>({
  id,name,use,outline:line(outline),entry:[...point([u,v]),headings[heading]],center:point(center)
}));

export const parcels=surveyParcels.map(p=>p.id==='W11'?{...p,
  outline:line('1078,914 1153,809 1229,817 1303,837 1225,925 1142,944')}:p);
