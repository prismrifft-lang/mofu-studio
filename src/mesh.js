import {simplify} from './detail.js';
import relief from './relief.json';
import * as T from 'three';
import accents from './accents.json';
const {sin,cos,PI,max,min}=Math;
export const V=(...a)=>new T.Vector3(...a);
export const unit=.25;
export class Builder {
 constructor(tier='Studio'){this.tier=tier;
   this.root=new T.Group();this.bones=[];this.parts=[];this.maps=[null];this.joints={};this.roles=['Base'];this.role=null;
   this.bone('Root',null,[0,0,0])
 }
 bone(name,parent,where){
   let b=new T.Bone();b.name=name;b.index=this.bones.length;b.origin=V(...where);
   (parent??this.root).add(b);b.position.copy(b.origin).sub(parent?.origin||V()).multiplyScalar(unit);
   b.rest=b.position.clone();this.bones.push(b);this.joints[name]=b;return b
 }
 // Evaluate a parametric patch, weld its normals across the texture seam,
 // and skip triangles collapsed at the poles.
 grid(nx,ny,fn,bone,color,ink=1,map=null,wrap=true){
   if(this.tier==='Mobile'&&this.role==='Bloom_shell')return;
   if(!this.maps.includes(map))this.maps.push(map);
   let pos=[],uv=[],indices=[],skin=[],weights=[],cols=[],width=[],flux=[],mat=this.maps.indexOf(map);
   let c=new T.Color(typeof color==='function'?'#ffffff':color);
   for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
     let u=i/nx,v=j/ny,{point,tex=[u,v],weight,shade=1,light=0}=fn(u,v);
     flux.push(light);
     let b=weight?.[0]||bone,other=weight?.[1]||b,f=weight?.[2]||0;
     pos.push(point.x*unit,point.y*unit,point.z*unit);
     uv.push(...tex);skin.push(f<1?b.index:0,f>0?other.index:0,0,0);weights.push(1-f,f,0,0);
     let rgb=typeof color==='function'?color(u,v,point):c;
     cols.push(rgb.r*shade,rgb.g*shade,rgb.b*shade);
     width.push(this.role&&ink===0?-1:ink);
     if(i&&j){
       let k=j*(nx+1)+i,a=k-nx-2,b=k-nx-1,d=k-1;
       if(!same(a,b))indices.push(a,b,d);
       if(!same(k,d))indices.push(b,k,d)
     }
   }
   function same(a,b){return Math.abs(pos[a*3]-pos[b*3])+Math.abs(pos[a*3+1]-pos[b*3+1])+Math.abs(pos[a*3+2]-pos[b*3+2])<1e-7}
   let g=new T.BufferGeometry();g.setIndex(indices);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
   let n=g.attributes.normal;
   if(wrap)for(let j=0;j<=ny;j++){
     let start=j*(nx+1),end=start+nx;
     let collapsed=same(start,start+1),normal=V();
     for(let k=start;k<=end;k+=collapsed?1:nx)normal.add(V().fromBufferAttribute(n,k));
     normal.normalize();
     for(let k=start;k<=end;k+=collapsed?1:nx)n.setXYZ(k,normal.x,normal.y,normal.z)
   }
   this.parts.push(simplify({pos,uv,skin,weights,cols,width,flux,indices,normals:n.array,mat,role:this.role},nx,ny,this.tier,wrap));g.dispose()
 }
 // Place one of the closed meshes authored in forge/forge.py in the local
 // tangent frame. Patina contains relief, edge highlight and root-to-tip dye.
 accent(name,bone,from,to,out,w,d,c0,c1,bright,ink=.47,flip=1){
   const src=relief[this.tier]?.[name]||accents[name],base=V(...from),z=V(...to).sub(base),len=z.length();z.normalize();
   const x=V(...out).cross(z).normalize();
   if(x.lengthSq()<.1||len<.001)return;
   const y=z.clone().cross(x).normalize(),c=new T.Color();
   const pos=[],cols=[],uv=[],skin=[],weights=[],width=[],flux=[];
   src.verts.forEach(([a,b,t],i)=>{
      const [lum,edge,f]=src.mask[i];
      const q=base.clone().addScaledVector(x,w*(a+(flip-1)*(name==='Flame'?1.11:.64)*f*f)).addScaledVector(y,d*b).addScaledVector(z,len*t);
      pos.push(q.x*unit,q.y*unit,q.z*unit);
      c.copy(c0).lerp(c1,.045+.88*f*f).multiplyScalar((.26+.89*lum)*(.57+.5*f)).lerp(bright,edge*(.17+.40*f));
      const ring=src.ring||18,theta=2*PI*(i%ring)/ring,rad=.086+f*.402;
      cols.push(c.r,c.g,c.b);uv.push(.5+cos(theta)*rad,.5+sin(theta)*rad);skin.push(bone.index,0,0,0);weights.push(1,0,0,0);width.push(ink);flux.push(0)
   });
   const g=new T.BufferGeometry();g.setIndex(src.faces);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
   this.parts.push({pos,uv,skin,weights,cols,width,flux,indices:src.faces,normals:g.attributes.normal.array,mat:0,role:null});g.dispose()
 }
 blob(bone,col,center,size,ink=1,rotate=[0,0,0],segments=20,mod=null){
   const origin=V(...center),r=V(...size),rot=new T.Euler(...rotate);
   this.grid(segments,Math.ceil(segments*.65),(u,v)=>{
     let a=2*PI*(u-.5),b=PI*(v-.5),point=V(sin(a)*cos(b),sin(b),cos(a)*cos(b)).multiply(r).applyEuler(rot).add(origin);
     return {point,...mod?.(point,u,v)}
   },bone,col,ink)
 }
 // A tapered sweep with a parallel transported frame. Coordinates are
 // center x,y,z and radius. The optional vector sets the first cross-axis.
 sweep(bone,col,rows,ink=1,ratio=1,map=null,seg=16,ref=[0,0,1],mod=null,steps=0){
   let n=steps||max(9,(rows.length-1)*4);
   const curve=new T.CatmullRomCurve3(rows.map(r=>V(...r.slice(0,3))),false,'catmullrom',.47);
   const radii=new T.CatmullRomCurve3(rows.map((r,i)=>V(i,r[3],0)),false,'catmullrom',.47);
   let h=V(...ref),frames=[];
   for(let i=0;i<=n;i++){
     let v=i/n,t=curve.getTangent(v);
     if(Math.abs(t.dot(h))>.999)h=Math.abs(t.x)<.91?V(1,0,0):V(0,0,1);
     let w=V().crossVectors(t,h).normalize();h=V().crossVectors(w,t).normalize();
     frames.push({w,h,r:max(0,radii.getPoint(v).y),p:curve.getPoint(v)})
   }
   this.grid(seg,n,(u,v)=>{
     const {w,h,r,p}=frames[Math.round(v*n)],a=2*PI*(u-.5);
     let point=p.clone().addScaledVector(w,sin(a)*r).addScaledVector(h,cos(a)*r*ratio);
     return {point,...mod?.(point,u,v)}
   },bone,col,ink,map)
 }
 finish(){
   let g=new T.BufferGeometry(),all={position:[],normal:[],color:[],uv:[],skinIndex:[],skinWeight:[],edge:[],flux:[]},idx=[];
   {
     while(this.roles.length<this.maps.length)this.roles.push(null);
     for(const part of this.parts){
       if(!part.role)continue;
       if(!this.roles.includes(part.role)){this.roles.push(part.role);this.maps.push(null)}
       part.mat=this.roles.indexOf(part.role)
     }
   }
   for(let m=0;m<this.maps.length;m++){
     let start=idx.length;
     if(!this.solidCount&&['Orbit','Current','Sparks','Embers','Bloom_shell'].includes(this.roles[m]))this.solidCount=all.position.length/3;
     for(let piece of this.parts.filter(x=>x.mat===m)){
       let off=all.position.length/3;
       for(let k of piece.indices)idx.push(k+off);
       for(let [k,f] of Object.entries({position:'pos',normal:'normals',color:'cols',uv:'uv',skinIndex:'skin',skinWeight:'weights',edge:'width',flux:'flux'})){
          for(let x of piece[f])all[k].push(x);
       }
     }
     g.addGroup(start,idx.length-start,m)
   }
   g.setIndex(idx);
   for(let [k,ar] of Object.entries(all)){
     const C=k==='skinIndex'?T.Uint16BufferAttribute:T.Float32BufferAttribute;
     g.setAttribute(k,new C(ar,k==='uv'?2:['edge','flux'].includes(k)?1:k.startsWith('skin')?4:3))
   }
   this.parts=[];
   let mats=this.maps.map((map,i)=>{
     let m=new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:map?.userData.cut?.42:0});
     m.name=map?.name||this.roles[i]||'Fur_and_details';
     if(m.name==='Bloom_shell'){
       m.transparent=true;m.opacity=.13;m.depthWrite=false;m.blending=T.AdditiveBlending
     }
     return m
   });
   let body=new T.SkinnedMesh(g,mats);body.name='Animal';body.frustumCulled=false;
   this.root.add(body);this.root.updateMatrixWorld(true);body.bind(new T.Skeleton(this.bones));
   this.body=body;this.ink=new T.SkinnedMesh(g,outline());this.ink.frustumCulled=false;
   this.root.add(this.ink);this.ink.bind(body.skeleton,body.bindMatrix);this.ink.renderOrder=1;
   this.shade={value:0};this.liner={value:1};
   mats.forEach(m=>{if(m.map?.userData.cut||m.name==='Bloom_shell')return;
     m.customProgramCacheKey=()=>this.p?.crown?'myth':'soft';
     m.onBeforeCompile=s=>{
       s.uniforms.finishMode=this.shade;
       s.vertexShader='varying vec3 vFaceNormal;\n'+s.vertexShader.replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\nvFaceNormal=normalize(transformedNormal);');
       s.fragmentShader='uniform float finishMode; varying vec3 vFaceNormal;\n'+s.fragmentShader.replace('#include <opaque_fragment>',lighting+'\n#include <opaque_fragment>');
       if(this.p?.crown){
         s.vertexShader='attribute float flux; varying float vGlow;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vGlow=flux;');
         s.fragmentShader='varying float vGlow;\n'+s.fragmentShader.replace(lighting,mythLight)
       }
     }
   });
   return this
 }
 setStyle(p){this.shade.value=['Cel','Soft','Flat'].indexOf(p.shading);this.ink.material.uniforms.strength.value=p.ink/50;this.ink.visible=p.ink>0}
 dispose(){this.body.geometry.dispose();this.body.material.forEach(m=>m.dispose());this.body.skeleton.dispose();this.maps.forEach(m=>m?.dispose());this.ink.material.dispose()}
}
const lighting=`
vec3 N=normalize(vFaceNormal);
float l=dot(N,normalize(vec3(-.43,.69,.61)));
float lit=0.19+0.81*smoothstep(-.145,-.11,l);
float high=smoothstep(.54,.59,l);
if(finishMode>.5){lit=smoothstep(-.64,.47,l);high=smoothstep(.25,.96,l);}
vec3 tint=mix(vec3(.64,.46,.58),vec3(1.,.93,.94),lit)+vec3(.045,.078,.072)*high;
float rim=(1.-smoothstep(.07,.29,N.z))*smoothstep(-.6,.52,N.y)*.35;
if(finishMode<1.5) outgoingLight=outgoingLight*tint+rim*(.025+outgoingLight*vec3(.44,.35,.21));
`;
function outline(){
 let m=new T.MeshBasicMaterial({color:'#482632',side:T.BackSide});
 m.uniforms={strength:{value:1}};
 m.onBeforeCompile=s=>{
  s.uniforms.strength=m.uniforms.strength;
  s.vertexShader='attribute float edge; uniform float strength;\n'+s.vertexShader.replace('#include <skinning_vertex>','#include <skinning_vertex>\nif(edge<0.){transformed=vec3(0.);}else{transformed += normalize(objectNormal)*edge*strength*.0039;}')
 };
 return m
}

const mythLight=`
vec3 n=normalize(vFaceNormal);
vec3 key=normalize(vec3(-.46,.72,.54));
float k=dot(n,key);
float l=finishMode>.5?smoothstep(-.62,.66,k):.27*smoothstep(-.38,-.325,k)+.50*smoothstep(.09,.16,k)+.23*smoothstep(.635,.69,k);
vec3 clr=outgoingLight;
float rim=pow(1.-clamp(n.z,0.,1.),3.5);
float glint=pow(max(0.,dot(n,normalize(vec3(-.29,.50,.835)))),22.);
float streak=smoothstep(.68,.72,glint);
vec3 shade=vec3(.115,.088,.22)+vec3(1.11,1.10,1.057)*l;
vec3 fresnel=mix(vec3(.98,.312,.19),vec3(.146,.8,1.),smoothstep(-.85,.55,n.x));
vec3 finish=clr*shade+rim*(fresnel*.41+clr*.81)+(.216*glint+.164*streak)*(.073+clr);
if(finishMode>1.5)finish=clr;
outgoingLight=mix(finish,clr,clamp(vGlow,0.,1.))+clr*vGlow*1.66;
`;
