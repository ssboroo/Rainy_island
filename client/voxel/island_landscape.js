// Shared, deterministic scenery. Each box is [centre xyz, size xyz, colour, yaw?].
// Keep all structures clear of the 60 doorways, the street grid and the river.
import { TUUL_CROSSINGS, TUUL_END, bridgeHeight, riverSection } from "../../src/ub_streets.ts";
import { clampPointToIsland, getIslandInlandMargin as inland } from "./island_surface.js";

export const LANDMARKS = [[136,-46,10],[132,21,5],[144,29,5],[130,38,5]];
const peaks=[[-113,-121,31,19,14],[-74,-132,42,25,24],[-34,-120,37,22,13],
  [6,-134,37,21,18],[42,-131,43,26,28],[85,-124,38,22,19],[116,-117,26,17,10]];
function peakHeight(x,z){
  let height=0;
  for(const [px,pz,w,d,h] of peaks){
    const u=(x-px)/w,v=(z-pz)/d;
    const r=Math.hypot(u,v+.16*Math.sin(u*4+px));
    height=Math.max(height,h*Math.max(0,1-r**1.35));
  }
  return Math.floor(Math.max(0,Math.min(height*(.97+.11*Math.sin(x*.45+z*.26)),(inland(x,z)-3)*1.12))*.65)*1.53;
}
export function ridgeHeight(x,z){
  return z<-98?peakHeight(4*Math.round(x/4),4*Math.round(z/4)):0;
}
export function createLandscape(){
  let seed=5149;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const choose=a=>a[Math.floor(rand()*a.length)];
  const solid=[],lights=[],water=[],halos=[],ripples=[],shade=[];
  const add=(...cell)=>solid.push(cell);
  const light=(...cell)=>lights.push(cell);
  function lamp(x,z,y=0,h=2.6){
    add(x,y+h/2,z,.19,h,.19,"#333547");
    add(x,y+.15,z,.44,.3,.44,"#43404c");
    light(x,y+h,z,.53,.72,.53,"#ffda82");
    add(x,y+h+.43,z,.68,.15,.68,"#714935");
    halos.push([x,y+h,z,4.5]);
    shade.push([x,y+.21,z,5.6,5.6,true]);
  }
  function tree(x,z,h,family,base=0){
    const pine=family===0;
    const palettes=[["#133e39","#1a5949","#328156"],["#405c25","#6e9a34","#a9c640"],["#9b4f36","#e48c23","#ffc43b"],["#9b405c","#ef829f","#ffbfca"],["#235444","#478850","#7db745"]];
    const [lo,mid,hi]=palettes[family];
    shade.push([x-.32,base+.14,z+.3,h*.99,h*.88,false]);
    add(x,base+h*.215,z,h*.092,h*.43,h*.092,"#684934");
    if(pine){
      for(let k=0;k<4;k++)add(x,base+h*(.38+.18*k),z,h*(.61-.15*k),h*.235,h*(.62-.15*k),k===0?lo:k===3?hi:mid);
    }else{
      add(x,base+h*.57,z,h*.66,h*.46,h*.64,lo);
      add(x-.04*h,base+h*.75,z,h*.62,h*.32,h*.59,mid);
      add(x+.07*h,base+h*.93,z,h*.41,h*.17,h*.42,hi);
      for(let k=0;k<4;k++)add(x+Math.cos(k*1.57)*h*.31,base+h*(.56+rand()*.23),z+Math.sin(k*1.57)*h*.3,h*.27,h*.26,h*.26,k%2?mid:hi);
    }
  }
  // Snow caps follow three-dimensional contours, including the rear slope.
  for(let x=-144;x<=144;x+=4)for(let z=-168;z<=-100;z+=4){
    const h=ridgeHeight(x,z);
    if(!h)continue;
    const limit=h+rand()*5;
    const color=limit>20?"#77879d":limit>15?"#697982":choose(["#536943","#526d43","#758341","#49603b"]);
    add(x,h/2-.08,z,4.005,h+.16,4.005,color);
    if(limit>20 || (limit>17&&rand()<.2)){
      add(x,h+.34,z,4.04,.72,4.04,choose(["#e3efff","#ffffff","#d2e3f6"]));
      if(rand()<.39)add(x+.35,h+1.1,z-.2,2.45,.92,2.6,"#f5fcff");
    }else if(limit<16&&rand()<.36)tree(x+rand()-.5,z+rand()-.5,3+rand()*5,0,h);
  }
  // A footpath hugs the irregular plateau contour, well inside the waterline.
  const rim=(i,m)=>clampPointToIsland(260*Math.cos(i*Math.PI/180),260*Math.sin(i*Math.PI/180),m);
  for(let i=0;i<360;i++){
    const [x,z]=rim(i,4.7),[u,v]=rim(i+1,4.7);
    const a=-Math.atan2(v-z,u-x),d=Math.hypot(v-z,u-x);
    if(z>-100 || ridgeHeight(x,z)<.1){
      add((x+u)/2,.06,(z+v)/2,d+.2,.14,2.65,"#c6b89f",a);
      if(i%5===0)lamp(x,z,.12,2.3);
    }
    if(i%7===0||i%17===0){
      const [sx,sz]=rim(i,-2.3);
      for(let j=0;j<6;j++){
        const w=1.5+rand()*3.4,h=.55+rand()*3;
        add(sx+rand()*7-3.5,h*.5-1,sz+rand()*6-3,w,h+.75,w*.8,choose(["#777a82","#979189","#505969","#adaca3"]),rand()*.7);
      }
    }
    if(i%3===0){
      const [tx,tz]=rim(i,9+rand()*6);
      if((Math.abs(tx)>123||tz>133||tz<-99)&&inland(tx,tz)>5&&
         !LANDMARKS.some(([x,z,r])=>Math.hypot(x-tx,z-tz)<r+2)&&
         !((Math.abs(Math.abs(tx)-55)<6||Math.abs(tx-37)<11||Math.abs(tx-78)<5)&&tz>112))
        tree(tx,tz,3+rand()*4.3,choose([4,1,0,0,3,2]),ridgeHeight(tx,tz));
    }
  }
  // Green belts, orchard, and boulevard between the districts.
  for(let i=0;i<255;i++){
    const x=(i%2?1:-1)*(122+rand()*39),z=-102+rand()*205;
    if(inland(x,z)<12||LANDMARKS.some(([a,b,r])=>Math.hypot(x-a,z-b)<r+3))continue;
    tree(x,z,3.3+rand()*5,choose([0,0,1,4,3,2]));
  }
  for(let x=-112;x<=112;x+=5){
    if(Math.abs(x%20)>=12&&Math.abs(x%20)<=18||Math.abs(x)<19)continue;
    for(const side of [-1,1]) {
      const z=side*9;
      tree(x,z,3.3+rand()*2.4,choose([1,1,3,4,2]));
      add(x,.18,z,3.6,.34,3.6,"#859956");
    }
  }
  for(let x=-105;x<=105;x+=10){
    if(Math.abs(x)<22)continue;
    for(const z of [-90,-44,-4,44,90])lamp(x+2,z,.10,2.22);
  }
  // The small gardens occupy otherwise empty blocks along the centre line.
  for(const z of [-80,-54,80]){
    add(0,.055,z,23,.11,18,"#89a867");
    for(const side of [-1,1]){
      add(0,.126,z+side*6,20,.09,1.8,"#d4c296");
      add(side*9,.126,z,1.8,.09,11,"#d4c296");
      for(const sign of [-1,1]){
        tree(side*6,z+sign*3,5.4,sign>0?3:4);
        lamp(side*10,z+sign*6,.2);
      }
    }
    add(0,.19,z,6,.26,6,"#ede1be");
    add(0,.35,z,5.3,.13,5.3,"#4fa8b9");
  }
  for(let x=-96;x<=96;x+=6) {
    if(Math.abs(Math.abs(x)-55)<7 || Math.abs(x-78)<7)continue;
    const z=135+rand()*9;
    if(inland(x,z)>7)tree(x,z,4+rand()*3,choose([1,4,3,2,4]));
  }
  // Embankments are sampled on the same profile as the walk and drive barriers.
  for(let i=-TUUL_END;i<TUUL_END;i++){
    const x=i+.5;
    const {north,south,middle}=riverSection(x);
    water.push([x,.044,middle,1.003,.1,south-north,"#237895"]);
    for(const side of [-1,1]){
      const bank=side<0?north:south;
      if(TUUL_CROSSINGS.some(b=>Math.abs(b.x-x)<b.half+.5))continue;
      add(x,.24,bank,1.02,.46,.78,"#8b887f");
      add(x,.51,bank,1.025,.10,.91,"#eed6b2");
      add(x,.081,bank+1.48*side,1.025,.16,2.55,"#c9bda0");
      if(i%12===0){
        lamp(x,bank+side*.8,.19);
        ripples.push([x,bank-side*.52,-side,5]);
      }
      if((i+3)%7===0&&Math.abs(i)<117&& (side>0||Math.abs(Math.abs(i)-66)>17)){
        const tz=bank+side*3.75;
        if(inland(x,tz)>3&&Math.hypot(x-37,tz-140)>11)tree(x,tz,3.5+rand()*3.25,choose([1,3,4,4,3,2]));
      }
    }
    if(i%2===0)for(let k=0;k<3;k++)add(x,.101,north+(south-north)*rand(),.4+rand()*1.5,.009,.13,"#59abbd");
  }
  for(const {x,half,foot} of TUUL_CROSSINGS){
    const center=riverSection(x).middle;
    for(let j=-13;j<=13;j++){
      const z=center+j, y=bridgeHeight(x,z);
      add(x,y-.22,z,half*2,.44,1.02,foot?"#cc7530":"#41475a");
      if(!foot && j%3===0)add(x,y+.014,z,.16,.02,1.25,"#eac586");
      for(const s of [-1,1]){
        const xx=x+s*(half-.14);
        add(xx,y+.16,z,.4,.42,1.02,foot?"#de922d":"#a7a6a1");
        if(j%2===0)add(xx,y+.58,z,.23,1.14,.24,foot?"#d35c20":"#747574");
        light(xx,y+1.04,z,.22,.17,1.1,foot?"#ffb639":"#ffe3a5");
        if(j%6===0){
          if(!foot)lamp(xx,z,y+.23,2.4);
          else halos.push([xx,y+1,z,3.6]);
          add(xx,(y-.5)*.5,z,.45,Math.max(.3,y+.12),.68,"#675342");
        }
      }
    }
  }
  // Wooden marina at the southern inlet, with two small white launches.
  for(let i=0;i<=22;i++){
    add(78,.28,134+i,3.7,.22,.93,i%2?"#ac6941":"#ba7848");
    if(!(i%4))for(const s of [-1,1])add(78+s*1.68,-.09,134+i,.34,2.06,.42,"#603821");
    if(i===4||i===16) lamp(79.45,134+i,.38,2);
  }
  for(let i=0;i<17;i++)add(77-i,.29,150,.94,.24,3.35,i%2?"#9a613a":"#b37249");
  for(const x of [62,69,75]){add(x,-.26,151,.53,2.4,.53,"#4c3640");lamp(x,149,.39,1.85)}
  for(const x of [83,88]){
    for(let j=0;j<9;j++){
      const w=j<6?2.84:2.84-(j-5)*.78;
      add(x,-.28,145+j,w,.83,1.03,"#f3e8d6");
      add(x,.123,145+j,w*.73,.1,1.01,j<6?"#355374":"#ffffff");
    }
    add(x,.73,148,2,1.11,3.45,"#284260");add(x,1.33,148,2.28,.22,3.73,"#f6fafc");
    light(x,.44,150,.58,.27,.28,"#ffcf83");
  }
  // Golden eaves of the temple, and white gers in the east park.
  const [temple,...gers]=LANDMARKS;
  const [cx,cz]=temple;
  add(cx,.26,cz,21,.53,19,"#d2c3a2");
  for(let f=0;f<3;f++){
    const w=16-3*f,y=.5+f*4.45;
    add(cx,y+1.47,cz,w-3,3,w-4,"#973f2d");
    for(let j=-2;j<=2;j++){
      const x=cx+j*(w-4)/5;
      add(x,y+1.55,cz+w/2-1.68,.44,3.1,.52,"#c34430");
      light(x+.51,y+1.55,cz+w/2-1.95,.54,1.34,.22,"#ffd587");
    }
    for(let k=0;k<4;k++)add(cx,y+3.12+k*.43,cz,w-k*1.86,.46,w-1-k*1.86,k?"#146358":"#dca048");
    for(const side of [-1,1])for(const sign of [-1,1])add(cx+side*(w/2-.36),y+3.57,cz+sign*(w/2-.83),1.05,.6,1,"#f2b347");
  }
  add(cx,14.8,cz,.68,2.5,.68,"#dda239");
  for(const [x,z] of gers){
    for(let j=0;j<11;j++){
      const w=2*Math.sqrt(5.6**2-(j-5)**2);
      add(x,1.53,z+j-5,w,3.06,1.01,"#f8ecd8");
      add(x,2.36,z+j-5,w+.14,.24,1.06,"#345b9a");
      add(x,.44,z+j-5,w+.14,.24,1.06,"#ac5740");
    }
    for(let j=0;j<5;j++)add(x,3.24+j*.34,z,9-j*1.42,.38,9-j*1.42,j===4?"#ab542b":"#f3eee7");
    add(x,1.43,z+5.6,2.34,2.88,.38,"#d27831");
  }
  // Northern garden. Leave the centre walk open between the avenue and square.
  add(0,.044,-27.5,3.8,.08,18.4,"#dacdb4");
  add(0,.042,-28,20,.076,2.8,"#e1d7c2");
  for (const side of [-1,1]) {
    for (const z of [-33,-23]) {
      add(side*6.5,.12,z,6.8,.22,6.1,"#b8c596");
      add(side*6.5,.25,z,6.2,.12,5.5,"#719552");
      tree(side*7.8,z,4.9,1,.3);
      tree(side*5.2,z+.8,3.8,4,.3);
      lamp(side*2.4,z,0);
    }
  }
  return {solid,lights,water,halos,ripples,shade};
}
