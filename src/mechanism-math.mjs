export const TAU=Math.PI*2;
export const harmonic={flex:100,rigid:102,ratio:50};
export const planetary={sun:18,planet:18,ring:54,ratio:4,count:3};
export function transmission(route,input){
  if(route==='harmonic')return {input,output:-input*(harmonic.rigid-harmonic.flex)/harmonic.flex};
  const carrier=input/(1+planetary.ring/planetary.sun);
  return {input,output:carrier,planets:Array.from({length:planetary.count},(_,i)=>{
    const orbit=carrier+i*TAU/planetary.count;
    return {orbit,spin:(1+planetary.sun/planetary.planet)*orbit-input*planetary.sun/planetary.planet+Math.PI-Math.PI/planetary.planet};
  })};
}
export const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
