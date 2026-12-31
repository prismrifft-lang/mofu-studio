import * as T from 'three';
import {V} from './mesh.js';
const {sin,cos,PI}=Math,TAU=PI*2;
export const slots={
 crestItem:['None','Sunburst','Crescent'],
 charmItem:['None','Pendant','Lantern'],
 cuffItem:['None','Guard','Lotus'],
 sashItem:['None','Silk','Pennants'],
 armorItem:['None','Lamellar','Plume','Crystal']
};
export const wardrobe={armorItem:'None',crestItem:'None',charmItem:'None',cuffItem:'None',sashItem:'None',metal:'#ffa936',silk:'#b21e52',crystal:'#52f5ff',ornamentSize:50,gemLight:78};
export const looks={
 'Imperial':{armorItem:'Lamellar',crestItem:'Sunburst',charmItem:'Pendant',cuffItem:'Guard',sashItem:'Pennants',metal:'#ffc253',crystal:'#81f7ff',silk:'#c92943'},
 'Moonlit':{armorItem:'Crystal',crestItem:'Crescent',charmItem:'Lantern',cuffItem:'Lotus',sashItem:'Silk',metal:'#c0c4ff',silk:'#593bb7',crystal:'#ff65da'}
};
export function swing(m,a,clip){
 const fast=['Dash','Trot','Flight','Dive','Shake'].includes(clip),v=fast?1.54:1;
 if(m.pendant)m.pendant.rotation.set((.058)*v*sin(2*a+.31),.107*cos(a),.117*v*cos(a-.87));
 m.ties.forEach((t,j)=>t.forEach((b,i)=>{
   let f=2*a-i*.732+j*.65;
   b.rotation.set((.059)*v*sin(f),(.059)*cos(f*.5),.134*cos(f))
 }))
}

