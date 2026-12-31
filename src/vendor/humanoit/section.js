// Adapted from Humanoit 1.7.0 src/portrait/anime-surface.js.
// Copyright (c) 2026 Avetis Zakharyan and Humanoit contributors. MIT.
// Use animal profiles and a shared parametric surface for the moving eyelids.
const latitude=y=>Math.acos(Math.max(-1,Math.min(1,1-2*y)));
export function surface(rows) {
 const profiles=rows.map(([y,w,f,b])=>[latitude(y),w,(f+b)/2,(f-b)/2]);
 return function section(y){
  const t=latitude(y);
  let i=0;
  while(i<profiles.length-2&&t>profiles[i+1][0])i++;
  const a=profiles[i-1],b=profiles[i],c=profiles[i+1],d=profiles[i+2];
  const span=c[0]-b[0],u=(t-b[0])/span,v=1-u;
  function interpolate(k){
    const m=a?span*(c[k]-a[k])/(c[0]-a[0]):k===2?0:c[k]-b[k];
    const n=d?span*(d[k]-b[k])/(d[0]-b[0]):k===2?0:c[k]-b[k];
    return b[k]*v*v*(1+2*u)+c[k]*u*u*(1+2*v)+u*v*(v*m-u*n)
  }
  return {width:interpolate(1),center:interpolate(2),radius:interpolate(3)}
 }
}

