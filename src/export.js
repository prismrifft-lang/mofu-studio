import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {zipSync,strToU8} from 'three/addons/libs/fflate.module.js';
import {motions,recipe,clipsFor} from './data.js';
import {animal,pose} from './animal.js';

function take(a,name,fps){
 const tracks=[],seconds=motions[name],count=Math.ceil(seconds*fps);
 const joints=a.body.skeleton.bones;
 const times=[],data=joints.map(()=>({position:[],quaternion:[],scale:[]}));
 for(let i=0;i<=count;i++){
   const time=seconds*i/count;times.push(time);pose(a,name,i===count?0:time);
   joints.forEach((b,k)=>{
     for(let ch of Object.keys(data[k]))data[k][ch].push(...b[ch].toArray())
   })
 }
 joints.forEach((b,k)=>{
   for(let [ch,values] of Object.entries(data[k])){
     let ref=ch==='position'?b.rest.toArray():ch==='scale'?[1,1,1]:[0,0,0,1];
     if(values.every((x,i)=>Math.abs(x-ref[i%ref.length])<1e-6))continue;
     const Type=ch==='quaternion'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;
     tracks.push(new Type(b.name+'.'+ch,times,values))
   }
 });
 return new T.AnimationClip(name,seconds,tracks)
}
// Keep the soft color separation in engines without the preview shader.
function bake(a){
 const g=a.body.geometry,n=g.attributes.normal,c=g.attributes.color;
 const start=g.groups.find(gr=>a.body.material[gr.materialIndex].map?.userData.cut);
 const end=start?g.index.getX(start.start):n.count;
 const light=new T.Vector3(-.38,.77,.61).normalize(),v=new T.Vector3();
 if(a.p.shading!=='Flat')for(let i=0;i<end;i++){
   let d=v.fromBufferAttribute(n,i).dot(light);
   let l=a.p.shading==='Soft'?T.MathUtils.smoothstep(d,-.65,.72):T.MathUtils.smoothstep(d,-.24,-.05);
   if(a.p.crown){
     const f=g.attributes.flux.getX(i),h=.36+.72*l+.42*Math.max(d,0)**5+f;
     c.setXYZ(i,c.getX(i)*h,c.getY(i)*h,c.getZ(i)*(h+.095))
   }else c.setXYZ(i,c.getX(i)*(.77+.23*l),c.getY(i)*(.63+.37*l),c.getZ(i)*(.74+.26*l))
 }
 // glTF COLOR_0 must stay normalized, even with a bright aura.
 for(let i=0;i<c.array.length;i++)c.array[i]=T.MathUtils.clamp(c.array[i],0,1)
 g.deleteAttribute('edge');g.deleteAttribute('flux');
}
// Pack per-part light into a tiny nearest-filtered emissive palette. The
// original materials can have independent hues and HDR intensities.
function lightMaterials(a,tier){
 const p=a.p,matched=[];
 const settings={
   Spirit_eyes:[p.eyeColor,6.4], Gilt:[p.tips,1.65], Markings:[p.inner,3.7],
   Tail_fire:[p.inner,2.6], Orbit:[p.inner,2.1], Current:[p.inner,5.4],
   Sparks:[p.inner,4.5], Embers:[p.tips,3.7], Bloom_shell:[p.inner,1.15],
   Jewels:[p.crystal,p.gemLight*.047*(p.crown?1/.74:1)]
 };
 const tiered=tier!=='Studio';
 const body=a.body,g=body.geometry;
 body.material=body.material.map((prev,i)=>{
   const name=a.roles[i],spec=settings[name];
   if(!spec)return prev;
   const shell=name==='Bloom_shell',power=(p.crown?p.energy:100)*spec[1]/100;
   const color=new T.Color(spec[0]),raw=color.clone().multiplyScalar(power);
   if(tiered&&!shell)matched.push({i,raw,name});
   const next=new T.MeshStandardMaterial({name,roughness:.89,metalness:0,
     vertexColors:true,color:shell?0x151515:0x777777,
     emissive:color.multiplyScalar(Math.min(1,power)),
     emissiveIntensity:Math.max(1,power),transparent:shell,opacity:shell?.105:1,depthWrite:!shell
   });
   prev.dispose();return next
 });
 if(!tiered)return;
 for(const mat of body.material){
   const src=mat.map?.image,limit=tier==='Mobile'?256:512;
   if(!src||Math.max(src.width,src.height)<=limit)continue;
   const scale=limit/Math.max(src.width,src.height),cv=document.createElement('canvas');
   cv.width=Math.round(src.width*scale);cv.height=Math.round(src.height*scale);
   cv.getContext('2d').drawImage(src,0,0,cv.width,cv.height);
   mat.map.image=cv;mat.map.needsUpdate=true
 }
 if(matched.length<2)return;
 const gain=Math.max(1,...matched.map(e=>Math.max(...e.raw.toArray())));
 const cv=document.createElement('canvas');cv.width=16;cv.height=2;
 const ctx=cv.getContext('2d'),uv=g.attributes.uv;
 const idToSlot=new Map(matched.map(({i},k)=>[i,k]));
 matched.forEach(({raw},k)=>{
   ctx.fillStyle='#'+raw.clone().multiplyScalar(1/gain).getHexString();
   ctx.fillRect(k,0,1,2)
 });
 const map=new T.CanvasTexture(cv);
 map.name='Mofu_light_palette';map.colorSpace=T.SRGBColorSpace;
 map.minFilter=map.magFilter=T.NearestFilter;map.generateMipmaps=false;map.flipY=false;
 const glow=new T.MeshStandardMaterial({name:'Spirit_light',vertexColors:true,color:0x777777,roughness:.89,
     emissive:0xffffff,emissiveMap:map,emissiveIntensity:gain});
 glow.userData={channels:matched.map(x=>x.name)};
 a.maps.push(map);
 let list=[],indices=[],lit=[],groups=[];
 for(const group of g.groups){
   const k=group.materialIndex,slot=idToSlot.get(k),mat=body.material[k];
   if(slot===undefined){groups.push([indices.length,group.count,list.length]);list.push(mat)}
   else mat.dispose();
   for(let i=group.start;i<group.start+group.count;i++){
     let v=g.index.getX(i);
     if(slot===undefined)indices.push(v);
     else{uv.setXY(v,(slot+.5)/16,.5);lit.push(v)}
   }
 }
 groups.push([indices.length,lit.length,list.length]);list.push(glow);
 g.clearGroups();g.setIndex(indices.concat(lit));
 for(const group of groups)g.addGroup(...group);
 body.material=list
}
export const fpsFor={Studio:30,Game:20,Mobile:15};
export function counts(a,tier){
 const lights=a.roles.filter(n=>['Spirit_eyes','Gilt','Markings','Tail_fire','Orbit','Current','Sparks','Embers','Jewels'].includes(n)).length;
 return {tris:a.body.geometry.index.count/3,mats:a.body.material.length-(tier!=='Studio'?Math.max(0,lights-1):0),bones:a.body.skeleton.bones.length}
}

export async function glb(p,clips=clipsFor(p),tier='Studio'){
 if(!clips.length||clips.some(c=>!clipsFor(p).includes(c)))throw Error('Select a compatible clip.');
 let a=animal(p,tier);try{
   let animations=clips.map(name=>take(a,name,fpsFor[tier]));
   for(let b of a.bones){b.position.copy(b.rest);b.quaternion.identity();b.scale.setScalar(1)}
   // Place the unplayed skin on the same sockets as a posed model. The
   // inverse bind matrices stay in their original construction frame.
   a.fitPose?.();
   bake(a);
   lightMaterials(a,tier);
   const set=new T.Scene();set.name='Mofu';set.userData={...recipe(p),quality:tier,clips};set.add(a.joints.Root,a.body);set.updateMatrixWorld(true);
   let result=await new GLTFExporter().parseAsync(set,{binary:true,trs:true,animations,onlyVisible:true});
   return new Uint8Array(result)
 }finally{a.dispose()}
}
export function filename(p){
 const file=p.name.replace(/[^a-zA-Z0-9_]+/g,'_').replace(/^_+|_+$/g,'').slice(0,24)||'Animal';
 return 'Mofu_'+file
}
const json=x=>JSON.stringify(x,null,2);
export function readGLB(bytes){
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==bytes.byteLength)throw Error('Invalid GLB');
 return JSON.parse(new TextDecoder().decode(bytes.slice(20,20+v.getUint32(12,true))))
}
export async function bundle(p,png,clips=clipsFor(p),tier='Studio'){
 const name=filename(p),path='Cast/'+name+'/',file=await glb(p,clips,tier),doc=readGLB(file);
 const parts=doc.meshes[0].primitives;
 const report={...recipe(p),quality:tier,name,head:p.species+' · '+(p.pattern||p.crown),outfit:[p.neck,p.hat,p.mantle,p.wing,p.crestItem,p.charmItem,p.cuffItem,p.sashItem].filter(x=>x&&x!=='None').join(' + '),weapon:'',vertices:doc.accessors[parts[0].attributes.POSITION].count,triangles:parts.reduce((n,g)=>n+doc.accessors[g.indices].count/3,0),sources:['Mofu Studio'],bones:doc.skins[0].joints.length,clips:doc.animations.length,effectBones:doc.nodes.filter(n=>n.name?.startsWith('FX_')).length,emissiveMaterials:doc.materials.filter(x=>x.emissiveFactor).map(x=>x.name),targets:[],installed:false,rig:p.form==='Serpent'?'Mofu sky serpent':'Mofu quadruped',motions:doc.animations.map(x=>x.name)};
 const notes='Open recipe.json in Mofu Studio to edit this animal. The GLB contains an embedded recipe as well.\n\nUse a separate directory or merge only the new, uniquely named subfolder. Back up existing work first. No installer runs. The rig uses its own actions. Human outfit IDs, humanoid retargeting and native .npc files are not included.\n\nImport the GLB as a generic rig. Units are meters, up is +Y, forward is +Z. The clips are in place. Enable vertex colors, unlit shading and skinning. Luminous parts use glTF emission with KHR_materials_emissive_strength. FX_ joints animate the energy in each clip when enabled. For soft halos turn on HDR bloom in the target renderer. Studio ink outlines, scenery and lens halos are preview effects. Use the PNG for a matching illustration.';
 return zipSync({[path+name+'.glb']:file,[path+'recipe.json']:strToU8(json(report)),[path+'Portrait.png']:new Uint8Array(await png.arrayBuffer()),'Readme.txt':strToU8(notes)},{level:4})
}
export function download(name,content,type){
 let url=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type}));
 let a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}

