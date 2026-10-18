import * as T from './vendor/three.module.js';
import {staticModel,loadSampled,mesh,box,cylinder,tube,palette,dispose} from './geometry.js';
import * as RB from '../robot.mjs';

export const defaultConfiguration=()=>({mobility:'body.biped',hand:'hand.tendon',route:'harmonic'});
const legs=['thighR','thighL','shinR','shinL','footR','footL'];
export function applyJoint(group,M){const r=M.R,t=M.t;group.matrixAutoUpdate=false;group.matrix.set(r[0],r[1],r[2],t[0],r[3],r[4],r[5],t[1],r[6],r[7],r[8],t[2],0,0,0,1);}
function wheel(radius,width){const root=new T.Group();mesh(root,cylinder(radius,width,[0,0,0],'x'),'dark');
 for(const side of [-1,1]){const face=side*(width/2+1);mesh(root,cylinder(radius*.68,3,[face,0,0],'x'),'steel');mesh(root,cylinder(radius*.18,7,[face+side*3,0,0],'x'),'dark');for(let i=0;i<6;i++){const a=i*Math.PI/3,g=box(5,radius*.7,8,[face+side*3,0,radius*.47]);g.rotateX(a);mesh(root,g,'paper');}}
 for(let i=0;i<24;i++){const a=i*Math.PI/12,g=box(width*.86,4,2,[0,0,radius+1]);g.rotateX(a);mesh(root,g,'steel');}root.userData.radius=radius;return root;}
export function createAssembly(data,configuration){const root=new T.Group(),segments={};
 for(const [id,ds] of Object.entries(data.segments)){const g=staticModel(ds);g.name=id;segments[id]=g;root.add(g);}
 // The collar and shoulder saddle close the physical interfaces of the existing shell.
 const saddle=new T.Group();root.add(saddle);mesh(saddle,cylinder(53,22,[0,0,1480]),'steel');mesh(saddle,cylinder(39,38,[0,0,1504]),'dark');
 for(const sx of [-1,1]){saddle.add(tube([[sx*44,-8,1472],[sx*115,-5,1452],[sx*184,0,1422]],24,palette.paper));mesh(saddle,cylinder(40,28,[sx*190,0,1420],'x'),'dark');}
 const wheels=[wheel(110,58),wheel(110,58)],legWheels=[wheel(92,64),wheel(92,64)];for(const g of [...wheels,...legWheels])root.add(g);
 const chassis=new T.Group();root.add(chassis);mesh(chassis,box(390,320,72,[0,0,123]),'paper',true);mesh(chassis,box(330,270,28,[0,0,74]),'dark');mesh(chassis,cylinder(65,740,[0,-24,565]),'steel');mesh(chassis,cylinder(87,42,[0,-24,955]),'dark');for(const y of [-133,133])mesh(chassis,cylinder(30,24,[0,y,30],'x'),'dark');
 const workstation=new T.Group();root.add(workstation);mesh(workstation,box(740,260,20,[0,410,975]),'steel',true);for(const x of [-335,335])for(const y of [310,510])mesh(workstation,box(20,20,960,[x,y,480]),'dark');for(const x of [-228,228])mesh(workstation,box(55,55,65,[x,430,1017]),'output',true);
 const ground=new T.Group(),lines=[];root.add(ground);mesh(ground,box(1100,1600,5,[0,100,-8]),'paper');for(let i=0;i<12;i++){const g=mesh(ground,box(1050,1.4,1,[0,0,-4]),'steel');lines.push(g);}for(const x of [-450,450])mesh(ground,box(2,1600,1,[x,100,-4]),'steel');
 let hand=null,handId=null,handSerial=0,lastHandPhase=-1;
 const api={root,segments,configuration,wheels,legWheels,ground,joints:RB.jointsOf(RB.restPose()),async setHand(id){if(id===handId)return;const token=++handSerial,a=await loadSampled(id);if(token!==handSerial){dispose(a.root);return;}if(hand)dispose(hand.root);hand=a;handId=id;lastHandPhase=-1;root.add(a.root);configuration.hand=id;},update(phase,{joint,installed=false,interior=false}={}){
  const mobility=configuration.mobility,q=RB.restPose(),stride=phase*1.45,moving=mobility!=='body.fixed';
  if(mobility==='body.biped'){for(const [side,offset] of [['R',0],['L',Math.PI]]){const a=stride+offset,dy=-105*Math.cos(a),lift=Math.max(0,Math.sin(a))*68,[hip,knee]=RB.legIK(dy,892-lift);q['hip'+side+'.f']=hip;q['kn'+side]=knee;q['an'+side+'.p']=-hip-knee;}q['root.z']=-16;q['shL.f']=.12*Math.sin(stride);q['shR.f']=-.08*Math.sin(stride);}
  if(mobility==='body.wheel_leg'){const bend=.22+.035*Math.sin(phase);q['hipR.f']=q['hipL.f']=bend;q.knR=q.knL=-bend*2;q['root.z']=RB.LEG[0]*Math.cos(bend)+RB.LEG[1]*Math.cos(bend)-908;}
  if(mobility==='body.fixed'){q['spine.y']=.08*Math.sin(phase);q['elL']=1.35+.1*Math.sin(phase);q['shL.f']=.12; q['wrR.p']=.1*Math.sin(phase);}
  if(installed&&joint){if(joint==='elR')q.elR=.26*Math.sin(phase);else if(joint==='knR')q.knR=-.3+.25*Math.sin(phase);else q['hipR.f']=.2*Math.sin(phase);}
  const J=RB.jointsOf(q);api.joints=J;
  const opening=Math.max(0,Math.min(1,Number(interior)||0));
  for(const [name,g] of Object.entries(segments)){g.visible=!['wheelR','wheelL','base','pedestal','worktable'].includes(name);if(legs.includes(name)&&['body.wheeled','body.fixed'].includes(mobility))g.visible=false;if(name.startsWith('foot')&&mobility==='body.wheel_leg')g.visible=false;if(hand&&(RB.HAND_SEGS.includes(name)||name==='gripR'))g.visible=false;if(name==='pedestal')g.visible=mobility==='body.fixed';applyJoint(g,RB.segXF(J,name,{},false));g.traverse(o=>{if(o.material)o.userData.sectionOpacity=['torso','chestPanel'].includes(name)?1-opening*.81:1;});}
  applyJoint(saddle,J.spine);chassis.visible=mobility==='body.wheeled';workstation.visible=mobility==='body.fixed';
  const distance=phase*150;
  wheels.forEach((g,i)=>{g.visible=mobility==='body.wheeled';g.position.set(i?-228:228,0,110);g.rotation.x=-distance/110;});
  legWheels.forEach((g,i)=>{g.visible=mobility==='body.wheel_leg';const p=RB.xfPoint(J[i?'knL':'knR'],[i?-96:96,0,92]);g.position.fromArray(p);g.rotation.x=-distance/92;});
  lines.forEach((g,i)=>{g.position.y=-650+((i*140+(moving?-distance:0))%1680+1680)%1680;});
  if(hand){const p=.5-.5*Math.cos(phase);if(Math.abs(lastHandPhase-p)>.004){hand.update(p,0,0);lastHandPhase=p;}applyJoint(hand.root,J.wrR);}
  api.distance=distance;api.wheelAngle=mobility==='body.wheel_leg'?-distance/92:-distance/110;
 },point(point,segment){return RB.xfPoint(api.joints[segment]||api.joints.root,point);}};
 api.update(0);return api;
}
