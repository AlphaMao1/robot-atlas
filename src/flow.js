import * as T from './vendor/three.module.js';
import {mesh,box,cylinder,tube,palette} from './geometry.js';

const routes={
 'decision.task':['任务目标','环境与身体状态','动作目标','运动控制','执行与反馈'],
 'decision.policy':['观察与指令','动作策略','动作序列','全身控制','执行与反馈'],
 'decision.prediction':['当前场景','候选动作','预测动作后果','评估与选择','执行与新观察'],
 'control.generation':['目标位置','约束与障碍','可行轨迹','全身控制','执行与反馈'],
 'control.coordination':['身体状态','支撑与平衡','手脚协同','关节目标','接触反馈'],
 'control.execution':['关节目标','控制周期','电流与力矩','执行机构','编码器反馈'],
 'learning.data':['示教与真机经验','整理与标注','数据集','策略训练','验证与回流'],
 'learning.methods':['任务与数据','策略训练','动作能力','仿真评估','部署更新'],
 'learning.validation':['场景与任务','并行仿真','真机评估','能力比较','经验回流'],
 'learning.deployment':['任务场景','部署策略','机器人作业','效果与反馈','数据回流'],
 'compute.external':['训练数据','外部计算集群','模型与策略','评估','部署到机载计算'],
};
function curve(root,points,color=palette.output,r=2){root.add(tube(points,r,color));return new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));}
function pulse(root,path,color=palette.accent){const dot=new T.Mesh(new T.SphereGeometry(8,12,8),new T.MeshStandardMaterial({color}));root.add(dot);return {dot,path};}
function arrow(root,path){const tip=new T.Mesh(new T.ConeGeometry(7,20,10),new T.MeshStandardMaterial({color:palette.output}));tip.position.copy(path.getPointAt(.82));tip.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),path.getTangentAt(.82));root.add(tip);}
function ring(root,p,r=32,color=palette.accent){const m=new T.Mesh(new T.TorusGeometry(r,2.5,6,48),new T.MeshBasicMaterial({color}));m.position.fromArray(p);m.rotation.x=Math.PI/2;root.add(m);return m;}
function glyph(root,p,kind){const g=new T.Group();g.position.fromArray(p);root.add(g);
 if(kind==='data'){for(let i=0;i<3;i++){mesh(g,box(95,7,72,[i*8,-i*10,i*7]),'paper',true);for(let j=0;j<3;j++)mesh(g,box(63,3,4,[i*8,-i*10-5,22-j*17+i*7]),j?'steel':'accent');}}
 else if(kind==='compute'){for(let i=0;i<3;i++){mesh(g,box(34,45,110,[(i-1)*42,0,0]),'dark',true);for(let j=0;j<6;j++)mesh(g,box(26,3,8,[(i-1)*42,-24,-41+j*16]),j%2?'pcb':'steel');}}
 else if(kind==='robot'){mesh(g,cylinder(16,25,[0,0,63]),'paper');mesh(g,box(52,28,54,[0,0,16]),'paper',true);for(const s of [-1,1]){mesh(g,cylinder(7,51,[s*18,0,-37]),'steel');mesh(g,cylinder(7,46,[s*35,0,7]),'steel');}mesh(g,box(70,40,5,[0,0,-66]),'output');}
 else if(kind==='simulation'){for(let i=0;i<3;i++){mesh(g,box(42,50,4,[(i-1)*53,0,-40]),'paper',true);mesh(g,box(13,13,25,[(i-1)*53,8,-25]),i%2?'accent':'output');mesh(g,cylinder(6,35,[(i-1)*53,-8,-21]),'steel');}}
 else if(kind==='target'){ring(g,[0,0,0],42,palette.output);ring(g,[0,0,0],20);mesh(g,new T.SphereGeometry(7,12,8),'accent');}
 else {const pts=[];for(let i=0;i<=35;i++){const x=-65+i*130/35;pts.push([x,0,25*Math.sin(i/35*Math.PI*2)]);}curve(g,pts,palette.output,2.5);for(let i=0;i<4;i++)mesh(g,new T.SphereGeometry(6,12,8).translate(-60+i*40,0,25*Math.sin(i*2)),'accent');}return g;
}
export function createFlow(topic){if(topic.id.startsWith('perception.'))return createPerception(topic);
 const root=new T.Group(),labels=[],dots=[],nodes=[];const training=topic.id.startsWith('learning.')||topic.id==='compute.external',titles=routes[topic.id]||routes['decision.task'];
 const positions=training?[[-360,0,1450],[0,0,1450],[360,0,1450],[250,0,1110],[-250,0,1110]]:[[-440,0,1660],[430,0,1660],[470,0,1260],[400,0,770],[-420,0,900]];
 const kinds=training?(topic.id==='learning.data'?['robot','data','data','compute','simulation']:topic.id==='learning.validation'?['data','simulation','robot','target','data']:['data','compute','robot','simulation','data']):topic.id==='decision.prediction'?['target','path','simulation','target','robot']:['target','data','path','robot','data'];
 titles.forEach((title,i)=>{nodes.push(glyph(root,positions[i],kinds[i]));labels.push({text:title,point:[positions[i][0],positions[i][1],positions[i][2]+100]});});
 for(let i=0;i<positions.length;i++){const a=positions[i],b=positions[(i+1)%positions.length],mid=[(a[0]+b[0])/2,-100,(a[2]+b[2])/2],path=curve(root,[a,mid,b]);dots.push(pulse(root,path));arrow(root,path);}
 if(!training){for(const [a,b] of [[[0,90,1640],positions[0]],[[228,375,1110],positions[4]],[[96,0,120],positions[3]]])curve(root,[a,[(a[0]+b[0])/2,-20,(a[2]+b[2])/2],b],palette.steel,1.2);
  if(topic.id!=='decision.prediction'){const p=[0,0,1960];glyph(root,p,'simulation');labels.push({text:'世界模型 · 预测与评估',point:[0,0,2050]});curve(root,[p,[220,-120,1830],positions[1]],palette.steel,1.2);}
 }else {labels.push({text:'经验回流 · 更新能力',point:[0,0,900]});curve(root,[positions[4],[0,-70,940],positions[0]],palette.steel,1.3);}
 if(['decision.prediction','control.generation','decision.policy'].includes(topic.id)){const hand=[228,400,1110],target=[-180,400,1150];mesh(root,box(60,60,90,[-15,400,1115]),'dark',true);mesh(root,box(55,55,55,target),'output',true);for(let i=0;i<(topic.id==='decision.prediction'?3:1);i++){const path=curve(root,[hand,[110,400+i*70,1280+i*48],[-70,400+i*70,1280+i*48],target],i?palette.steel:palette.accent,2);dots.push(pulse(root,path));}labels.push({text:topic.id==='decision.prediction'?'候选动作 → 预测接触结果':topic.id==='control.generation'?'绕开障碍 → 到达目标':'动作序列 → 完成抓取',point:[0,430,1370]});}
 if(topic.id==='control.coordination'){const support=[[-170,-80,12],[170,-80,12],[170,180,12],[-170,180,12],[-170,-80,12]];curve(root,support,palette.output,3);dots.push(pulse(root,curve(root,[[0,0,1130],[0,0,560],[0,50,14]],palette.accent,2)));labels.push({text:'重心投影与支撑区域',point:[-350,0,220]});}
 if(topic.id==='control.execution'){const points=[];for(let i=0;i<=70;i++)points.push([250+i*3,70,1100+28*Math.sin(i*.4)]);curve(root,points,palette.accent,2);labels.push({text:'力矩指令 / 编码反馈',point:[400,70,1190]});}
 const bounds=new T.Box3(new T.Vector3(training?-550:-650,-150,training?850:0),new T.Vector3(training?550:650,600,training?1630:2130));
 return {root,bounds,labels,conceptual:true,withBody:!training,training,update(phase){dots.forEach(({dot,path},i)=>dot.position.copy(path.getPointAt(((phase*.16-i*.16)%1+1)%1)));nodes.forEach((g,i)=>{g.rotation.z=.015*Math.sin(phase-i);});}};
}
export function createPerception(topic){const root=new T.Group(),labels=[],dots=[],rings=[],sensors=[];
 const all=[{id:'perception.environment',name:'视觉 / 深度 · 环境距离',p:[0,90,1650],j:'neck'},{id:'perception.contact',name:'指掌触觉 · 接触分布',p:[228,410,1110],j:'wrR'},{id:'perception.contact',name:'腕部力觉 · 受力方向',p:[228,294,1110],j:'wrR'},{id:'perception.contact',name:'足底接触 · 支撑状态',p:[-96,60,24],j:'anL'},{id:'perception.proprioception',name:'躯干 IMU · 姿态变化',p:[0,94,1320],j:'spine'},{id:'perception.proprioception',name:'关节编码器 · 身体位置',p:[150,0,1030],j:'root'}];
 for(const s of all){const active=s.id===topic.id,m=ring(root,s.p,active?40:22,active?palette.accent:palette.output);rings.push({m,s});if(active){labels.push({text:s.name,point:[s.p[0],s.p[1],s.p[2]+65]});sensors.push(s);}else {m.material.transparent=true;m.material.opacity=.45;m.userData.baseOpacity=.45;}}
 const target=[0,520,1470];mesh(root,box(105,50,125,target),'output',true);
 if(topic.id==='perception.environment'){const eye=all[0].p;for(const dx of [-1,1])for(const dz of [-1,1])curve(root,[eye,[target[0]+dx*100,target[1],target[2]+dz*130]],palette.output,1.3);dots.push(pulse(root,curve(root,[target,[0,280,1540],eye],palette.accent,2)));labels.push({text:'物体进入视野 → 更新空间位置',point:[0,530,1640]});}
 if(topic.id==='perception.contact'){for(const p of [[228,440,1110],[-96,60,30]]){const force=curve(root,[[p[0],p[1],p[2]+90],p],palette.accent,3);dots.push(pulse(root,force));}labels.push({text:'接触 / 受力 → 调整抓取与支撑',point:[-410,0,850]});}
 if(topic.id==='perception.proprioception'){const m=ring(root,[0,0,1290],150,palette.output);rings.push({m});labels.push({text:'角度 / 姿态 → 更新身体状态',point:[-410,0,1500]});}
 for(const s of sensors){const brain=[0,0,1400];dots.push(pulse(root,curve(root,[s.p,[(s.p[0]+brain[0])/2,-95,(s.p[2]+brain[2])/2],brain],palette.steel,1.6)));}labels.push({text:'状态估计 → 控制反应 → 新测量',point:[400,0,1760]});
 return {root,labels,bounds:new T.Box3(new T.Vector3(-570,-180,0),new T.Vector3(570,650,1900)),conceptual:true,withBody:true,perception:true,update(phase,explode,working,assembly){rings.forEach(({m,s},i)=>{m.scale.setScalar(1+.08*Math.sin(phase*2-i));if(s&&assembly)m.position.fromArray(assembly.point(s.p,s.j));});dots.forEach(({dot,path},i)=>dot.position.copy(path.getPointAt(((phase*.3+i*.23)%1+1)%1)));}};
}
