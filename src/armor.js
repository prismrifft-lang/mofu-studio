import * as T from 'three';
import {V,unit} from './mesh.js';
import extra from './regalia.json';
import shapes from './plates.json';
// Transform the Blender profiles into an oriented segment. The normal transform
// is the inverse transpose of the anisotropic local frame.
export function armorer(m){
 return function mount(b,kind,from,to,normal,w,d,base,edge,outline=.48){
   const pr=shapes[m.tier][kind]||extra[m.tier][kind],o=V(...from),z=V(...to).sub(o),len=z.length();if(len<.0001)return;
   z.normalize();let x=V(...normal).cross(z);
   if(x.lengthSq()<.0001)x=V(0,0,1).cross(z);
   if(x.lengthSq()<.0001)x=V(1,0,0).cross(z);
   x.normalize();const y=z.clone().cross(x).normalize();
   const red=['Helm','Sickle','Chitin','Ripple','Ruff','Petal','Quill'].includes(kind),white=new T.Color(red?'#ffd991':'#b6ffdd');
   const mesh={pos:[],normals:[],cols:[],indices:pr.faces,uv:[],skin:[],weights:[],width:[],flux:[],mat:0,role:null};
   for(const [a,h,t,i,j,k] of pr.points){
     const p=o.clone().addScaledVector(x,w*a).addScaledVector(y,d*h).addScaledVector(z,t*len);
     const n=x.clone().multiplyScalar(i/w).addScaledVector(y,j/d).addScaledVector(z,k/len).normalize();
     const rim=Math.pow(Math.abs(a),7);
     const sun=Math.max(0,n.y*.76+n.z*.461-n.x*.451);
     const glow=red?Math.pow(sun,39)*.677+Math.pow(Math.max(0,h-.175),10)*.055:Math.max(0,sun-.824)*.34;
     const lum=red?.29+.54*Math.max(0,h)+.295*t:.44+.25*h+.283*t+.105*Math.cos(6*a+2*h);
     const c=new T.Color(base).lerp(edge,Math.min(.963,(red?.19:.31)*Math.max(0,h)+t**3*.594+rim*.181)).multiplyScalar(Math.max(.101,lum)).lerp(white,Math.min(.72,glow));
     mesh.pos.push(p.x*unit,p.y*unit,p.z*unit);mesh.normals.push(...n.toArray());mesh.uv.push(.5+.38*a,t);
     mesh.cols.push(...c.toArray());mesh.skin.push(b.index,0,0,0);mesh.weights.push(1,0,0,0);mesh.width.push(outline);mesh.flux.push(0)
   }
   m.parts.push(mesh)
 }
}
