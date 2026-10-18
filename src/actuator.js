import * as T from './vendor/three.module.js';
import {TAU,transmission,clamp} from './mechanism-math.mjs';

const materials={
  shell:new T.MeshStandardMaterial({color:0x5c625a,roughness:.88,metalness:.15}),
  paper:new T.MeshStandardMaterial({color:0xe4e6dc,roughness:.75,metalness:.12}),
  steel:new T.MeshStandardMaterial({color:0xb2b8b0,roughness:.48,metalness:.35}),
  dark:new T.MeshStandardMaterial({color:0x40483f,roughness:.7,metalness:.12}),
  copper:new T.MeshStandardMaterial({color:0xb78962,roughness:.66,metalness:.27}),
  input:new T.MeshStandardMaterial({color:0xb66547,roughness:.72,metalness:.15}),
  output:new T.MeshStandardMaterial({color:0x819f91,roughness:.65,metalness:.22}),
  pcb:new T.MeshStandardMaterial({color:0x83917b,roughness:.9,metalness:0}),
};
export const outlineMaterial=new T.ShaderMaterial({side:T.BackSide,uniforms:{height:{value:800},thickness:{value:.48},ink:{value:new T.Color(0x40463c)}},vertexShader:`uniform float height;uniform float thickness;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vec2 dir=(projectionMatrix*vec4(n,0.)).xy;float len=length(dir);if(len>.001)p.xy+=dir/len*2.*thickness/height*p.w;gl_Position=p;}`,fragmentShader:`uniform vec3 ink;void main(){gl_FragColor=vec4(ink,1.);}`});
function mesh(parent,g,kind='paper',outline=true){const m=new T.Mesh(g,materials[kind].clone());m.material.side=T.DoubleSide;parent.add(m);if(outline){const o=new T.Mesh(g,outlineMaterial.clone());o.userData.isOutline=true;parent.add(o);}return m;}
function circle(r){const p=new T.Path();p.absarc(0,0,r,0,TAU,true);return p;}
function plate(r,depth,z,hole=0,holes=[]){const s=new T.Shape();s.absarc(0,0,r,0,TAU,false);if(hole)s.holes.push(circle(hole));for(const h of holes){const p=new T.Path();p.absarc(h.x,h.y,h.r,0,TAU,true);s.holes.push(p);}const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:.24,bevelSize:.24,bevelSegments:2,curveSegments:64,steps:1});g.translate(0,0,z);return g;}
const holes=(count,r,size,phase=0)=>Array.from({length:count},(_,i)=>({x:r*Math.cos(i*TAU/count+phase),y:r*Math.sin(i*TAU/count+phase),r:size}));
function ring(parent,ri,ro,z,h,kind='steel'){return mesh(parent,plate(ro,h,z,ri),kind);}
function disc(parent,r,z,h,kind='paper'){return mesh(parent,plate(r,h,z),kind);}
function instanced(parent,g,kind,transforms){const obj=new T.InstancedMesh(g,materials[kind].clone(),transforms.length);const dummy=new T.Object3D();transforms.forEach((fn,i)=>{dummy.position.set(0,0,0);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);fn(dummy,i);dummy.updateMatrix();obj.setMatrixAt(i,dummy.matrix);});obj.instanceMatrix.needsUpdate=true;parent.add(obj);return obj;}
function bolts(parent,count,r,z,phase=0){const g=new T.CylinderGeometry(2.1,2.1,2.1,6);g.rotateX(Math.PI/2);instanced(parent,g,'dark',Array.from({length:count},(_,i)=>o=>{const a=i*TAU/count+phase;o.position.set(r*Math.cos(a),r*Math.sin(a),z);}));const socket=new T.CylinderGeometry(.9,.9,.08,6);socket.rotateX(Math.PI/2);instanced(parent,socket,'steel',Array.from({length:count},(_,i)=>o=>{const a=i*TAU/count+phase;o.position.set(r*Math.cos(a),r*Math.sin(a),z+1.1);}));}
function stripes(parent,r,z,count,depth=1){const g=new T.BoxGeometry(.7,3.3,depth);instanced(parent,g,'dark',Array.from({length:count},(_,i)=>o=>{const a=i*TAU/count;o.position.set(r*Math.cos(a),r*Math.sin(a),z);o.rotation.z=a-Math.PI/2;}));}
function spoke(parent,from,to,width,z,h,kind='steel'){const mid=new T.Vector2().addVectors(from,to).multiplyScalar(.5),d=to.clone().sub(from);const g=new T.BoxGeometry(d.length(),width,h);g.rotateZ(Math.atan2(d.y,d.x));g.translate(mid.x,mid.y,z);return mesh(parent,g,kind);}

// 20° involute flanks for the external demonstration gears. Dimensions are illustrative.
export function externalGearPoints(n,r){const m=2*r/n,root=r-1.25*m,base=r*Math.cos(Math.PI/9),tip=r+m,half=Math.PI/(2*n),involute=x=>{const a=Math.acos(Math.min(1,base/x));return Math.tan(a)-a;},invPitch=involute(r);const pts=[];for(let i=0;i<n;i++){const c=i*TAU/n;pts.push(new T.Vector2(root*Math.cos(c-Math.PI/n),root*Math.sin(c-Math.PI/n)));for(let j=0;j<=6;j++){const rr=Math.max(root,base)+(tip-Math.max(root,base))*j/6,ang=c-half-invPitch+involute(rr);pts.push(new T.Vector2(rr*Math.cos(ang),rr*Math.sin(ang)));}for(let j=6;j>=0;j--){const rr=Math.max(root,base)+(tip-Math.max(root,base))*j/6,ang=c+half+invPitch-involute(rr);pts.push(new T.Vector2(rr*Math.cos(ang),rr*Math.sin(ang)));}pts.push(new T.Vector2(root*Math.cos(c+Math.PI/n),root*Math.sin(c+Math.PI/n)));}return pts;}
function externalGear(n,r,depth,z,hole){const s=new T.Shape(externalGearPoints(n,r));if(hole)s.holes.push(circle(hole));const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,steps:1,curveSegments:24});g.translate(0,0,z);return g;}
function internalGear(n,r,outer,depth,z,boltCount=0){const m=2*r/n,s=new T.Shape();s.absarc(0,0,outer,0,TAU,false);const p=[];for(let i=0;i<n;i++)for(const [q,rr] of [[-.5,r+1.1*m],[-.3,r+1.1*m],[-.18,r-m],[.18,r-m],[.3,r+1.1*m],[.5,r+1.1*m]]){const a=(i+q)*TAU/n;p.push(new T.Vector2(rr*Math.cos(a),rr*Math.sin(a)));}s.holes.push(new T.Path(p.reverse()));if(boltCount)for(const h of holes(boltCount,(outer+r+1.1*m)/2,2)){const p=new T.Path();p.absarc(h.x,h.y,h.r,0,TAU,true);s.holes.push(p);}const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:64,steps:1});g.translate(0,0,z);return g;}
function bearing(parent,ri,ro,z,depth,count=22,crossed=false){ring(parent,ri,ri+2,z,depth,'steel');ring(parent,ro-2,ro,z,depth,'steel');const r=(ri+ro)/2,b=(ro-ri-4)/2;const g=crossed?new T.CylinderGeometry(b*.82,b*.82,b*1.9,12):new T.SphereGeometry(b,12,8);instanced(parent,g,'steel',Array.from({length:count},(_,i)=>o=>{const a=i*TAU/count;o.position.set(r*Math.cos(a),r*Math.sin(a),z+depth/2);if(crossed){o.rotation.set(Math.PI/2,0,a);o.rotateX(i%2?Math.PI/4:-Math.PI/4);}}));}
function coilGeometry(){const pts=[];const y=0;for(const p of [[-4,-y,-22],[4,-y,-22],[5,-y,-20],[5,-y,20],[4,-y,22],[-4,-y,22],[-5,-y,20],[-5,-y,-20]])pts.push(new T.Vector3(...p));const c=new T.CatmullRomCurve3(pts,true,'catmullrom',.2);return new T.TubeGeometry(c,56,.63,5,true);}

export function createActuator(route){const root=new T.Group(),parts=[],labels=[];const callbacks=[];const part=(id,name,offset,role='detail')=>{const g=new T.Group();g.name=id;g.userData={name,offset,role};root.add(g);parts.push(g);return g;};
 const encoder=part('encoder','编码器',-145,'motor');ring(encoder,8,29,-63,3,'pcb');stripes(encoder,24,-59.7,48,.5);disc(encoder,6,-60,1,'dark');bolts(encoder,4,18,-58.5,Math.PI/4);
 const housing=part('housing','电机壳体',-110,'shell');ring(housing,48,53,-58,49,'shell');ring(housing,31,54,-60,3,'shell');ring(housing,33,54,-12,3,'shell');bolts(housing,8,45,-8,Math.PI/8);
 for(let z=-54;z<-14;z+=4)ring(housing,52.5,55,z,1.3,'shell');
 const stator=part('stator','定子与绕组',-70,'motor');ring(stator,44.5,47.8,-53,39,'steel');
 const tooth=new T.BoxGeometry(10,3.2,37);instanced(stator,tooth,'steel',Array.from({length:18},(_,i)=>o=>{const a=i*TAU/18;o.position.set(39.5*Math.cos(a),39.5*Math.sin(a),-33);o.rotation.z=a;}));
 const coils=coilGeometry();for(let j=0;j<4;j++)instanced(stator,coils,'copper',Array.from({length:18},(_,i)=>o=>{const a=i*TAU/18;o.position.set(39.5*Math.cos(a),39.5*Math.sin(a),-33);o.rotation.z=a;o.translateY(j*1.25-1.9);}));
 for(let z=-52;z<-14;z+=3)ring(stator,47.65,48,z,.28,'dark');
 const rotor=part('rotor','转子与输入轴',-38,'motor');ring(rotor,7.2,30.3,-50,36,'steel');
 const magnet=new T.BoxGeometry(3.4,9.4,32);instanced(rotor,magnet,'dark',Array.from({length:16},(_,i)=>o=>{const a=i*TAU/16;o.position.set(30.8*Math.cos(a),30.8*Math.sin(a),-32);o.rotation.z=a;}));disc(rotor,7,-64,80,'input');
 const support=part('bearing','输入轴承',-18,'motor');bearing(support,10,31,-7,7,20);
 const output=part('output','输出法兰',135,'cover');mesh(output,plate(43,7,46,8,holes(10,34,2.1)),'output');ring(output,8,14,53,7,'steel');bolts(output,6,23,54);
 const gearcase=part('gearcase','减速器外壳',195,'shell');ring(gearcase,50,53,16,30,'paper');ring(gearcase,48.8,54,44,2,'steel');bolts(gearcase,8,51.2,47,Math.PI/8);
 const roll=part('rollers','交叉滚子轴承',93,'bearing');bearing(roll,33,49,33,10,32,true);
 let wave,flex,rigid,carrier,sun,planets;
 if(route==='harmonic'){
  wave=part('wave','波发生器',16,'core');const s=new T.Shape();s.absellipse(0,0,31.9,30.2,0,TAU,false,0);s.holes.push(circle(7));const g=new T.ExtrudeGeometry(s,{depth:8,bevelEnabled:true,bevelSize:.45,bevelThickness:.45,bevelSegments:2,steps:1,curveSegments:96});g.translate(0,0,5);mesh(wave,g,'input');
  const track=new T.Shape();track.absellipse(0,0,34.25,32.55,0,TAU,false,0);const inner=new T.Path();inner.absellipse(0,0,33.95,32.25,0,TAU,true,0);track.holes.push(inner);const tg=new T.ExtrudeGeometry(track,{depth:8,bevelEnabled:false,curveSegments:96});tg.translate(0,0,5);mesh(wave,tg,'steel');
  const ballGeometry=new T.SphereGeometry(1.05,10,8);instanced(wave,ballGeometry,'steel',Array.from({length:44},(_,i)=>o=>{const a=i*TAU/44;o.position.set(33*Math.cos(a),31.3*Math.sin(a),9);}));
  const marker=new T.BoxGeometry(15,1.8,1);marker.translate(18,0,4);mesh(wave,marker,'dark',false);
  flex=part('flex','柔轮 · 100 齿',50,'core');
  const prof=[[43,8],[43,30.5],[39,31.1],[32,31.8],[24,32.8],[16,33.8],[4,34.7],[4,33.4],[16,32.5],[24,31.5],[32,30.5],[39,29.8],[40,8],[43,8]];
  const cup=new T.LatheGeometry(prof.map(([z,r])=>new T.Vector2(r,z)),160);cup.rotateX(Math.PI/2); // Lathe's Y becomes Z.
  // rotateX(+pi/2) maps positive Y to positive Z.
  const cupMesh=mesh(flex,cup,'output');
  const toothGeo=externalGear(100,35.5,9,4,33.4);const toothMesh=mesh(flex,toothGeo,'output');
  const outputMarker=mesh(flex,new T.BoxGeometry(1.1,2.2,.7),'output',false);
  const deform=(geom,input,outputAngle)=>{const pos=geom.attributes.position;if(!geom.userData.base)geom.userData.base=pos.array.slice();const base=geom.userData.base;for(let i=0;i<pos.count;i++){const k=i*3,x=base[k],y=base[k+1],z=base[k+2],a=Math.atan2(y,x)+outputAngle,r=Math.hypot(x,y),weight=clamp((43-z)/30),rr=r+(.85*Math.cos(2*(a-input)))*weight*weight;pos.setXYZ(i,rr*Math.cos(a),rr*Math.sin(a),z);}pos.needsUpdate=true;geom.computeVertexNormals();};
  callbacks.push((input,out)=>{wave.rotation.z=input;const mr=35.7+.85*Math.cos(2*(out-input));outputMarker.position.set(mr*Math.cos(out),mr*Math.sin(out),3.5);outputMarker.rotation.z=out;deform(cupMesh.geometry,input,out);deform(toothMesh.geometry,input,out);});
  rigid=part('rigid','刚轮 · 102 齿',76,'core');mesh(rigid,internalGear(102,36.21,52,12,2,12),'paper');bolts(rigid,12,46.7,15.3);
  labels.push({part:wave,text:'波发生器 · 输入',p:[0,28,7]},{part:flex,text:'柔轮 · 输出',p:[0,39,28]},{part:rigid,text:'刚轮 · 固定',p:[0,-48,8]});
 }else{
  const r=12.6;
  sun=part('sun','太阳轮 · 18 齿',18,'core');mesh(sun,externalGear(18,r,15,2,5),'input');ring(sun,5,8,-2,4,'steel');
  planets=part('planets','行星轮 · 3 × 18 齿',49,'core');const planetGroups=[];for(let i=0;i<3;i++){const g=new T.Group();mesh(g,externalGear(18,r,15,2,3),'steel');ring(g,3,5.2,17,1,'dark');planets.add(g);planetGroups.push(g);}
  rigid=part('rigid','内齿圈 · 54 齿',76,'core');mesh(rigid,internalGear(54,r*3,52,19,0,12),'paper');bolts(rigid,12,46.8,20.4);
  carrier=part('carrier','行星架 · 输出',91,'core');ring(carrier,8,13,24,6,'output');const pins=[];for(let i=0;i<3;i++){const a=i*TAU/3,pt=new T.Vector2(25.2*Math.cos(a),25.2*Math.sin(a));spoke(carrier,new T.Vector2(9*Math.cos(a),9*Math.sin(a)),pt,7,27,6,'output');const g=new T.CylinderGeometry(3,3,23,24);g.rotateX(Math.PI/2);g.translate(pt.x,pt.y,15.5);mesh(carrier,g,'steel');pins.push(pt);}
  callbacks.push((input,out)=>{sun.rotation.z=input;carrier.rotation.z=out;const state=transmission('planetary',input);state.planets.forEach(({orbit,spin},i)=>{planetGroups[i].position.set(25.2*Math.cos(orbit),25.2*Math.sin(orbit),0);planetGroups[i].rotation.z=spin;});});
  labels.push({part:sun,text:'太阳轮 · 输入',p:[0,0,-2]},{part:planets,text:'行星轮 · 自转与公转',p:[0,32,15]},{part:rigid,text:'内齿圈 · 固定',p:[0,-48,8]},{part:carrier,text:'行星架 · 输出',p:[0,26,30]});
 }
 const axisGeom=new T.BufferGeometry().setFromPoints([new T.Vector3(0,0,-245),new T.Vector3(0,0,245)]);const axis=new T.Line(axisGeom,new T.LineDashedMaterial({color:0xa9afa0,dashSize:4,gapSize:4,transparent:true,opacity:.5}));axis.computeLineDistances();root.add(axis);
 const allMaterials=[];root.traverse(o=>{if(o.material&&!allMaterials.includes(o.material))allMaterials.push(o.material);});
 function alpha(part,a){part.traverse(o=>{if(!o.material)return;if(o.userData.isOutline){o.visible=a>.85;return;}const m=o.material,transparent=a<.995;if(m.transparent!==transparent){m.transparent=transparent;m.needsUpdate=true;}m.opacity=a;m.depthWrite=a>.6;});}
 let previousInput=null;
 function update(input,explode,working,opacity=1){const state=transmission(route,input);rotor.rotation.z=input;output.rotation.z=state.output;if(previousInput!==input){callbacks.forEach(fn=>fn(input,state.output));previousInput=input;}
  for(const p of parts){p.position.z=p.userData.offset*explode;let a=1;const role=p.userData.role;if(role==='shell')a=1-working;else if(role==='motor')a=1-working;else if(role==='cover'||role==='bearing')a=1-working;
   alpha(p,a*opacity);p.visible=a*opacity>.012;
  }axis.visible=explode>.04&&opacity>.5;root.visible=opacity>.005;return state;}
 update(0,0,0);
 return {root,parts,labels,update,materials:allMaterials,route};
}
