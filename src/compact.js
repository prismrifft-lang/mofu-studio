import * as T from 'three';
// Prune unbranched helper joints only for the Mobile preset. Interpolate skin
// weights between retained neighbors and preserve their original bind matrices.
export function compactSkin(a){
 const old=a.body.skeleton,names=a.joints,replace=new Map();
 const swap=(b,left,right=left,v=0)=>{
   if(b&&!b.children.length&&left&&right)replace.set(b,[[left,1-v],[right,v]])
 };
 for(const b of old.bones){
   const name=b.name,k=Number(name.split('_').pop());
   if(name.startsWith('Coil_')&&k%2&&k!==5){
     const coil=n=>names['Coil_'+String(n).padStart(2,'0')];
     swap(b,coil(k-1),coil(k+1),.5)
   }else if(name.startsWith('FX_Wake_')){
     const joint=n=>names[name.slice(0,-1)+n];
     if(k===1||k===3)swap(b,joint(k-1),joint(k+1),.5);
     if(k===5||k===6)swap(b,joint(4),joint(7),(k-4)/3)
   }else if(name.startsWith('FX_Flow_')&&k%2){
     swap(b,names[name.slice(0,-1)+(k-1)],names[name.slice(0,-1)+(k+1)],.5)
   }else if(name.startsWith('FX_Sparks_')){
     const other=a.sky?k%3===0?null:k-k%3:k%2?k-1:null;
     if(other!==null)swap(b,names['FX_Sparks_'+other])
   }else if((name.startsWith('Tail_')&&a.tails?.length>2&&k===3)||name.startsWith('Ribbon_')&&k===4)swap(b,b.parent)
 }
 if(!replace.size)return;
 const keep=old.bones.filter(b=>!replace.has(b)),id=new Map(keep.map((b,i)=>[b,i]));
 const {skinIndex:idx,skinWeight:wt}=a.body.geometry.attributes;
 for(let i=0;i<idx.count;i++){
   const parts=new Map();
   for(let j=0;j<4;j++){
     const n=i*4+j,w=wt.array[n];
     if(!w)continue;
     const b=old.bones[idx.array[n]],sub=replace.get(b)||[[b,1]];
     for(let [next,g] of sub)if(g){
       if(!id.has(next))throw Error('Missing active parent for '+b.name);
       parts.set(next,(parts.get(next)||0)+w*g)
     }
   }
   let j=i*4;
   for(let [b,w] of parts){idx.array[j]=id.get(b);wt.array[j++]=w}
   while(j<(i+1)*4){idx.array[j]=0;wt.array[j++]=0}
 }
 for(const b of replace.keys())b.removeFromParent();
 const skeleton=new T.Skeleton(keep,keep.map(b=>old.boneInverses[b.index]));
 a.body.skeleton=skeleton;
 old.dispose()
}

