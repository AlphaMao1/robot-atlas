export const groups=[
 {id:'system',name:'整机厂商',color:'#6e7e69',anchor:[-200,0,1310],topics:['body.integration']},
 {id:'body',name:'移动与支撑',color:'#9b886a',anchor:[0,0,420],topics:['body.biped','body.wheeled','body.wheel_leg','body.fixed']},
 {id:'actuation',name:'关节驱动',color:'#b27754',anchor:[150,0,1030],topics:['actuation.rotary','actuation.linear']},
 {id:'hand',name:'手与操作',color:'#a75f4e',anchor:[228,400,1110],topics:['hand.tendon','hand.linkage','hand.geared','hand.gripper']},
 {id:'perception',name:'感知系统',color:'#69927e',anchor:[0,90,1620],topics:['perception.environment','perception.contact','perception.proprioception']},
 {id:'intelligence',name:'大脑与控制',color:'#71899b',anchor:[0,0,1810],topics:['decision.task','decision.policy','decision.prediction','control.generation','control.coordination','control.execution','learning.data','learning.methods','learning.validation','compute.external','learning.deployment']},
 {id:'compute',name:'计算硬件',color:'#8b86a0',anchor:[-80,40,1330],topics:['compute.edge']},
 {id:'energy',name:'能源系统',color:'#a89552',anchor:[0,30,1170],topics:['power.supply']},
];
export const robotGroups=groups.filter(g=>g.id!=='system');
export const trainingTopics=new Set(['learning.data','learning.methods','learning.validation','compute.external','learning.deployment']);
export function presentationFor(id){
 if(id==='body.integration')return 'system';
 if(id?.startsWith('body.'))return 'mobility';
 if(id?.startsWith('hand.')||id?.startsWith('actuation.'))return 'mechanical';
 if(id?.startsWith('perception.'))return 'sensing';
 if(id==='compute.edge')return 'computing';
 if(id==='power.supply')return 'energy';
 return trainingTopics.has(id)?'training':'control';
}
export const physical=new Set(['hand.tendon','hand.linkage','hand.geared','hand.gripper','actuation.rotary','actuation.linear','perception.environment','perception.contact','perception.proprioception','compute.edge','control.execution','power.supply']);
export const labels={
 'hand.tendon':['前臂电机收放腱绳','导向轮传递张力','腱绳拉动指节'],
 'hand.linkage':['驱动器产生推拉','连杆经铰点传递位移','指节协同弯曲'],
 'hand.geared':['指节内置驱动','齿轮减速传动','输出轴带动下一指节'],
 'hand.gripper':['旋转驱动','转换为两侧夹指位移','形成包络接触'],
 'actuation.rotary':['输入轴转动','减速机构啮合','输出端带动关节'],
 'actuation.linear':['电机旋转','螺旋副转换运动','螺母与推杆直线移动'],
 'perception.environment':['双目光学组件','同一物点的两个像','由视差估计深度'],
 'perception.contact':['弹性接触层','照明与内部相机','接触形变变成图像'],
 'perception.proprioception':['输入/输出编码器','关节转矩感测','自身状态反馈'],
 'compute.edge':['计算板与散热','传感与通信接口','推理结果送往控制'],
 'control.execution':['控制器与驱动板','三相功率输出','电流与编码器反馈'],
 'power.supply':['电芯与电池管理','保护与电压转换','给计算和关节供能'],
};
export const short={'body.integration':'整机与系统','body.biped':'双足','body.wheeled':'轮式','body.wheel_leg':'轮足','body.fixed':'固定双臂人形','hand.tendon':'腱绳','hand.linkage':'连杆','hand.geared':'齿轮驱动','hand.gripper':'自适应夹爪','actuation.rotary':'旋转执行','actuation.linear':'直线执行','perception.environment':'环境感知','perception.contact':'触觉','perception.proprioception':'自身状态','decision.task':'任务规划','decision.policy':'动作策略','decision.prediction':'世界模型','control.generation':'运动规划','control.coordination':'全身协调','control.execution':'实时驱动','compute.edge':'机载计算','compute.external':'外部计算','power.supply':'供电','learning.data':'数据采集','learning.methods':'技能学习','learning.validation':'仿真验证','learning.deployment':'实际作业'};
export const locationFor=id=>groups.find(g=>g.topics.includes(id))?.anchor||[0,0,1400];
