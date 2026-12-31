import * as T from 'three';
import {V,unit} from './mesh.js';
const {sin,cos,PI,abs}=Math,tau=2*PI;
export const skyFilter={Storm:'none',Eclipse:'hue-rotate(91deg) saturate(0.85) brightness(.8)',Ember:'hue-rotate(175deg) brightness(.8)',Glade:'hue-rotate(-37deg) brightness(.91)'};
export const plates={Slate:'#1a2331',Pearl:'#e4dee0'};
function texture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 let ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'#ffffff');g.addColorStop(.18,'#ffffff90');g.addColorStop(.52,'#ffffff27');g.addColorStop(1,'#ffffff00');
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(canvas)
}
export function aura(m){
 const group=new T.Group(),tex=texture(),power=m.p.energy/100;
 const color=new T.Color(m.p.inner);
 const basic={transparent:true,blending:T.AdditiveBlending,depthWrite:false};
 const mats=[],spans=[];
 for(let {b,q,col,r} of m.fx){
   let mat=new T.SpriteMaterial({...basic,map:tex,color:col,opacity:power*.84});
   const light=new T.Sprite(mat);
   group.add(light);light.scale.setScalar(r*unit*1.32);
   spans.push([light,b,V(...q).sub(b.origin).multiplyScalar(unit),r]);mats.push(mat)
 }
 function draw(time,back){
   let Tm=time;
   spans.forEach(([o,b,q,r],i)=>{
     o.position.copy(q).applyMatrix4(b.matrixWorld);o.position.z+=.018;
     o.material.opacity=(r<.74?.74:.61)*power*(.91+.09*sin(Tm*4+i));
   });
 }
 function dispose(){group.children.forEach(o=>{if(!o.isSprite)o.geometry?.dispose()});mats.forEach(x=>x.dispose());tex.dispose()}
 return {group,draw,dispose}
}

