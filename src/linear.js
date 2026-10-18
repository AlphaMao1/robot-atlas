import * as T from './vendor/three.module.js';
import {mesh,box,cylinder,tube,palette,setOpacity} from './geometry.js';
export const LEAD=8,STROKE=72;
export function linearState(t){const stroke=STROKE*(.5-.5*Math.cos(t));return {stroke,angle:stroke/LEAD*Math.PI*2};}
export function createLinear(){const root=new T.Group(),shell=new T.Group(),motor=new T.Group(),rotor=new T.Group(),screw=new T.Group(),nut=new T.Group(),rollers=new T.Group(),output=new T.Group(),support=new T.Group();root.add(shell,motor,rotor,screw,nut,rollers,output,support);
 const ring=(parent,ri,ro,start,length,kind)=>{const s=new T.Shape();s.absarc(0,0,ro,0,Math.PI*2);const hole=new T.Path();hole.absarc(0,0,ri,0,Math.PI*2,true);s.holes.push(hole);const g=new T.ExtrudeGeometry(s,{depth:length,bevelEnabled:false,curveSegments:48});g.rotateY(Math.PI/2);g.translate(start,0,0);return mesh(parent,g,kind);};
 ring(shell,24,28,-85,205,'paper');for(let x=-80;x<-30;x+=4)ring(shell,27,30,x,1.4,'dark');
 ring(motor,11,22,-77,43,'steel');for(let i=0;i<12;i++){const a=i*Math.PI/6;mesh(motor,cylinder(2.7,39,[-55,17*Math.cos(a),17*Math.sin(a)],'x'),'copper');}mesh(rotor,cylinder(9,47,[-54,0,0],'x'),'dark');mesh(rotor,cylinder(5,25,[-25,0,0],'x'),'accent');
 mesh(screw,cylinder(6,150,[57,0,0],'x'),'steel');
 const helix=[];for(let i=0;i<=1500;i++){const x=-18+i*.1,a=x/LEAD*Math.PI*2;helix.push([x,6.5*Math.cos(a),6.5*Math.sin(a)]);}screw.add(tube(helix,.85,palette.steel));
 ring(nut,10.7,21,-14,30,'output');ring(nut,11,24,-16,3,'steel');ring(nut,11,24,15,3,'steel');
 for(let i=0;i<6;i++){const a=i*Math.PI/3,cy=10*Math.cos(a),cz=10*Math.sin(a);mesh(rollers,cylinder(2.5,26,[0,cy,cz],'x'),'steel');for(let x=-11;x<=11;x+=2){const g=new T.TorusGeometry(2.65,.45,4,12);g.rotateY(Math.PI/2);g.translate(x,cy,cz);mesh(rollers,g,'steel');}}
 for(const x of [-25,126]){ring(support,7,24,x,5,'steel');for(let i=0;i<12;i++){const a=i*Math.PI/6;mesh(support,new T.SphereGeometry(2.3,8,6).translate(x+2.5,16*Math.cos(a),16*Math.sin(a)),'steel');}}
 ring(output,7.9,10.6,18,127,'steel');mesh(output,cylinder(16,10,[151,0,0],'z'),'paper');ring(output,5,11,146,10,'output');
 for(const y of [-19,19])mesh(support,cylinder(2.8,150,[57,y,0],'x'),'steel');
 const bounds=new T.Box3(new T.Vector3(-90,-35,-35),new T.Vector3(240,35,35));
 return {root,bounds,labels:[{text:'电机与联轴器',point:[-55,0,27]},{text:'丝杠 · 转动',point:[58,0,14]},{text:'滚柱螺母 · 推移',point:[0,0,25]},{text:'输出推杆',point:[185,0,15]}],update(phase,explode,working){const {stroke,angle}=linearState(phase);screw.rotation.x=angle;rotor.rotation.x=angle;nut.position.x=stroke;rollers.position.x=stroke;rollers.rotation.x=angle*.33;output.position.x=stroke;shell.traverse(o=>{o.userData.sectionOpacity=Math.max(.04,1-working*.97-explode*.8);});nut.traverse(o=>{o.userData.sectionOpacity=1-working*.88;});output.traverse(o=>{o.userData.sectionOpacity=1-working*.78;});shell.position.z=explode*70;motor.position.x=-explode*25;rotor.position.x=-explode*25;support.position.y=-explode*38;return {stroke,angle};}};
}
