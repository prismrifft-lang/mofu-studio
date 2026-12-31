// Downsample the original parametric patch, keeping seam vertices, poles,
// baked normals, every influence, and separate boundaries between materials.
export function simplify(part,nx,ny,tier,wrap){
 if(!tier||tier==='Studio')return part;
 const small=tier==='Mobile',fx=part.role&&part.role!=='Spirit_eyes',tex=part.mat>0;
 const sx=Math.max(wrap?3:2,Math.min(nx,Math.round(nx*(small?.239:.41))));
 const sy=Math.max(2,Math.min(ny,Math.round(ny*(small?.294:.465))));
 let w=tex?Math.max(5,sx):sx,h=tex?Math.max(4,sy):sy;
 if(fx){w=Math.min(nx,small?3:4);h=Math.min(ny,Math.max(2,Math.round(ny*(small?.265:.48))))}
 if(nx===36&&ny===152){w=small?10:16;h=small?54:85}
 if(nx===20&&ny===17){w=small?6:10;h=small?5:8}
 // The shell has fourteen alternating crack tips. Keep each peak and valley.
 if(nx===112&&[24,10,2].includes(ny))w=small?28:56;
 if(!wrap){w=Math.max(w,Math.round(nx*.6));h=Math.max(h,Math.round(ny*.6))}
 w=Math.min(w,nx);h=Math.min(h,ny);
 const out={indices:[],mat:part.mat,role:part.role};
 const attrs={pos:3,normals:3,cols:3,uv:2,flux:1,width:1,skin:4,weights:4};
 for(let f in attrs)out[f]=[];
 function face(i,j,k){
   const p=out.pos;
   let a=i*3,b=j*3,c=k*3;
   for(let q=0;q<3;q++){
    if(p[a]===p[b]&&p[a+1]===p[b+1]&&p[a+2]===p[b+2])return;
    [a,b,c]=[b,c,a]
   }
   out.indices.push(i,j,k)
 }
 for(let y=0;y<=h;y++)for(let x=0;x<=w;x++){
   const idx=Math.round(ny*y/h)*(nx+1)+Math.round(nx*x/w);
   for(let f in attrs){
     let n=attrs[f],off=idx*n;for(let c=0;c<n;c++)out[f].push(part[f][off+c])
   }
   if(y&&x){let k=y*(w+1)+x;face(k-w-2,k-w-1,k-1);face(k-w-1,k,k-1)}
 }
 return out
}

