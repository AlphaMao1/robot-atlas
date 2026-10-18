import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url))),scratch=path.join(root,'.build/capture');
fs.mkdirSync(path.join(scratch,'kit'),{recursive:true});fs.mkdirSync(path.join(root,'assets/3d'),{recursive:true});
let kit=fs.readFileSync(path.join(root,'kit/iso-kit.mjs'),'utf8').replace(/\r\n/g,'\n');
kit=kit.replace('return [origin[0] + (x * sinA - y * cosA) * k, origin[1] + ((x * cosA + y * sinA) * sinE - z * cosE) * k];','const p=[origin[0] + (x * sinA - y * cosA) * k, origin[1] + ((x * cosA + y * sinA) * sinE - z * cosE) * k];p.world3=[x,y,z];return p;');
kit=kit.replace('const eps = globalThis.__isoEps; if (eps) points = decimate(points, eps);','const sourcePoints=points.map(p=>p.world3);const eps = globalThis.__isoEps; if (eps) points = decimate(points, eps);');
kit=kit.replace('return s + (closed ? "Z" : "");','const d=s+(closed?"Z":"");if(sourcePoints.every(Boolean))globalThis.paths3?.set(d,{points:sourcePoints,closed});return d;');
kit=kit.replace('        fill,\n        outline:',"        meshDescriptor:{kind:'prismOf',args:[{o:[0,0,z],a:[0,0,1],u:[1,0,0],v:[0,1,0]},ring,0,height]},\n        fill,\n        outline:");
fs.writeFileSync(path.join(scratch,'kit/iso-kit.mjs'),kit);fs.copyFileSync(path.join(root,'kit/lathe.mjs'),path.join(scratch,'kit/lathe.mjs'));
let src=fs.readFileSync(path.join(root,'robot.mjs'),'utf8');
src=src.replace('// translation-only adapters',`for(const name of ['solidOf','lathe','disc','ringBand','prismOf','sphereOf','bandOfProfile']){const fn=G[name];G[name]=(...args)=>{const result=fn(...args);result.meshDescriptor={kind:name,args:structuredClone(args)};return result;};}
function captureLine(d,o={}){for(const part of d.split(/(?=M)/)){const p=globalThis.paths3?.get(part);if(p)globalThis.captured?.push({kind:'line',points:p.points,closed:p.closed,style:o,segment:globalThis.segment3});}}
// translation-only adapters`);
src=src.replace('const S = (p, o) => k.solidSvg(p, o), L = (d, o) => k.lineSvg(d, o), Dt = (pts, o) => k.dotsSvg(pts, o);',`const S=(p,o)=>{if(p.meshDescriptor)globalThis.captured?.push({...p.meshDescriptor,style:o||{},segment:globalThis.segment3});return k.solidSvg(p,o);},L=(d,o)=>{captureLine(d,o);return k.lineSvg(d,o);},Dt=(pts,o={})=>{for(const p of pts)if(p.world3)globalThis.captured?.push({kind:'dot',center:p.world3,radius:(o.size||1.5)/1.8,style:o,segment:globalThis.segment3});return k.dotsSvg(pts,o);};`);
src=src.replace('const q = tp(p); ITEMS.push', 'const q = tp(p); for(const d of globalThis.captured.slice(globalThis.captureCursor||0)){d.group=g;d.part=globalThis.capturePart||0;}globalThis.captureCursor=globalThis.captured.length;globalThis.capturePart=(globalThis.capturePart||0)+1; ITEMS.push');
src=src.replace('const gap = 13 + 4 * t;', 'const gap = globalThis.assembled3 ? 4 : 13;');
src=src.replace('e = .4 + t', 'e = globalThis.assembled3 ? .3 : 1');
src=src.replace('34 + 10 * t', 'globalThis.assembled3 ? 13 : 40');
fs.writeFileSync(path.join(scratch,'robot.mjs'),src);
const R=await import(new URL('../.build/capture/robot.mjs',import.meta.url));
const {profileCurve}=await import(new URL('../kit/lathe.mjs',import.meta.url));
const capture=fn=>{globalThis.captured=[];globalThis.captureCursor=0;globalThis.capturePart=0;globalThis.paths3=new Map();fn();const ds=globalThis.captured;for(const d of ds){if(d.kind==='solidOf'&&d.args[0].every((p,i,a)=>!i||p[0]>a[i-1][0])){const pr=d.args[0],c=profileCurve(pr),p=[];for(let i=0;i<pr.length-1;i++)for(let j=0;j<3;j++){const s=pr[i][0]+(pr[i+1][0]-pr[i][0])*j/3;p.push([s,c.radius(s)]);}p.push(pr.at(-1).slice(0,2));d.args[0]=p;}delete d.style.inner;}
return ds;};
const clean=data=>JSON.stringify(data,(k,v)=>typeof v==='number'?Math.round(v*1e4)/1e4:v);
const write=(name,data)=>{const file=path.join(root,'assets/3d',name+'.json');fs.writeFileSync(file,clean(data));console.log(name,data.frames?.length||1,'frames',Math.round(fs.statSync(file).size/1024)+'KB');};
const segments=['pelvis','torso','head','uarmR','uarmL','farmR','farmL','handL','thighR','thighL','shinR','shinL','footR','footL','chestPanel',...R.HAND_SEGS,'wheelR','wheelL','base','pedestal','worktable'];
const body={};for(const s of segments){globalThis.segment3=s;body[s]=capture(()=>R.__seg(s));}write('body',{segments:body});
const configs=[];
for(const id of ['hand.tendon','hand.linkage','hand.geared','hand.gripper'])configs.push({id,count:17,fn:t=>{R.handItemsAt(t,id);R.forearmInner(id,t);}});
for(const id of ['body.biped','body.wheeled','body.wheel_leg','body.fixed'])configs.push({id,count:25,fn:t=>R.formItems(id,t)});
for(const id of ['perception.environment','perception.contact','perception.proprioception'])configs.push({id,count:17,fn:t=>{if(id==='perception.environment')R.headInner(id,t);else R.sensorInner(id,t);}});
for(const id of ['compute.edge','control.execution','power.supply'])configs.push({id,count:1,fn:()=>R.chestInner(id)});
for(const {id,count,fn} of configs){const frames=[];globalThis.segment3=id;for(let i=0;i<count;i++)frames.push(capture(()=>fn(count===1?0:i/(count-1))));let assembledFrames;if(id.startsWith('perception.')){globalThis.assembled3=true;assembledFrames=[];for(let i=0;i<count;i++)assembledFrames.push(capture(()=>fn(i/(count-1))));globalThis.assembled3=false;}write(id,{frames,assembledFrames});}
write('capture-manifest',{source:'robot.mjs',bodySegments:segments,routes:configs.map(x=>x.id),generatedAt:'2026-10-18',note:'Captured three-dimensional parameters before projection; source company data unchanged.'});
