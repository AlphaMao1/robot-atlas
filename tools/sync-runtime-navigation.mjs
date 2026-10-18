import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { groups } from '../src/topics.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const load = name => JSON.parse(fs.readFileSync(path.join(root,name),'utf8').replace(/^\uFEFF/,''));
const navPath = 'content/data/runtime_navigation.json';
const nav = load(navPath);
const originalText = fs.readFileSync(path.join(root,'data.js'),'utf8');
const atlas = JSON.parse(originalText.replace(/^\uFEFF?window\.ATLAS=/,'').replace(/^window\.ATLAS=/,'').trim().replace(/;$/,''));
const network = load('content/data/company-network.json');
const humanoids = new Set(network.humanoidCompanyIds);
const originalProfiles = new Map(atlas.companies.map(c=>[c.id,JSON.stringify(c.profile)]));
const originalFlows = JSON.stringify(atlas.flows);
const originalTopicIds = nav.topics.map(t=>t.id);
const purpose = {
  system:'探索人形与轮式双臂整机产品',body:'用同一上身探索双足、轮式、轮足与固定支撑',
  actuation:'观察旋转和直线驱动怎样带动关节',hand:'比较腱绳、连杆、齿轮与夹持机构',
  perception:'连接视觉深度、触觉力觉与身体状态',intelligence:'观察运行闭环，并探索训练、仿真与开发',
  compute:'观察机载计算、通信、数据通路与散热',energy:'观察电池、能源管理、配电与补能',
};
const entryFor = id => groups.find(g=>g.topics.includes(id))?.id;
const updates = {
 'body.biped':{name:'双足人形',model_location:'同一上身、髋膝关节与双足',connection:'身体姿态和足底接触反馈进入全身控制，腿部执行器完成落脚。'},
 'body.wheeled':{name:'轮式人形',model_location:'同一上身、腰与轮式底座',input:'目标位置、障碍物与双臂操作目标',process:['轮式底座滚动到工作位置','腰和双臂调整可达范围','手部完成取放与接触操作'],output:'底座移动与双臂操作',connection:'车轮负责平整地面移动，环境感知、动作策略和双臂控制共同完成作业。'},
 'body.wheel_leg':{name:'轮足人形',model_location:'同一上身、腿部与足端车轮',process:['足端车轮滚动前进','腿部调整身体高度与支撑姿态','协调轮速、腿部运动和身体重心'],connection:'轮速、关节和身体姿态共同进入运动控制，形成轮腿协调。'},
 'body.fixed':{name:'固定双臂人形',model_location:'固定底座、头部、躯干与双臂',input:'工作目标、物体位置与身体状态',process:['固定底座支撑同一人形上身','躯干和双臂调整操作姿态','手部根据视觉与接触反馈完成作业'],output:'固定工作位置上的双臂协同操作',connection:'保留头、躯干与双臂，以稳定支撑连接视觉、动作策略和接触控制。',characteristic:'固定底座承载人形上身，操作范围由躯干、双臂与手部共同形成。'},
 'body.integration':{name:'人形整机与系统',model_location:'整台人形机器人',input:'任务目标与各子系统状态',process:['组合移动支撑、关节、手和感知系统','组织机载计算、能源与控制','让各系统形成连续的观察、行动和反馈'],output:'能够移动或操作的完整人形系统',connection:'同一机器人连接身体装配、运行闭环与公司能力。'},
 'perception.environment':{name:'视觉、深度与环境感知',model_location:'头部、胸前与操作视野',input:'场景图像、深度测量与激光回波',process:['相机、深度与测距器件采集环境信号','形成图像、距离、点云与空间结构','定位物体与障碍并反馈给导航和操作'],output:'物体位置、距离与场景几何',connection:'环境信息进入任务理解、动作策略、避障和轨迹规划。',characteristic:'视觉提供外观信息，深度和测距提供空间距离，多视角补充操作区域。'},
 'perception.contact':{name:'触觉、力与接触感知',model_location:'手指、手掌、腕部与足底',input:'接触压力、剪切、形变与外力矩',process:['接触使触觉阵列、弹性结构或力传感器产生响应','将响应转为接触位置、力和力矩信息','手部与全身控制根据受力调整动作'],output:'接触位置、受力、滑动与支撑信息',connection:'手指触觉帮助稳定抓握，腕部力觉辅助操作，足底接触帮助维持支撑。',characteristic:'视触觉、多维触觉和六维力测量通过不同结构表达接触状态。'},
 'perception.proprioception':{name:'本体状态与反馈',model_location:'关节编码器、躯干 IMU 与身体传感器',input:'关节位置、转速、身体角速度与加速度',process:['编码器测量关节运动','惯性器件与状态估计形成身体姿态','控制器比较目标与实际状态并持续修正'],output:'关节运动、姿态与身体状态',connection:'关节与惯性反馈闭合动作控制和物理执行之间的回路。'},
 'decision.task':{name:'任务理解与行动规划',model_location:'运行闭环 · 任务层'},
 'decision.policy':{name:'感知到动作的策略',model_location:'运行闭环 · 动作策略'},
 'decision.prediction':{name:'世界模型与结果预测',model_location:'运行与训练 · 预测、环境生成和评估',input:'场景观察、历史状态以及动作条件',process:['建立环境表示或生成可交互空间','按动作条件预测后续观察与结果','把预测和环境用于规划、策略评估或训练'],output:'未来观察、状态预测或生成的三维环境',connection:'动作结果预测连接策略选择，环境生成连接训练和仿真，各公司的用途在能力标签中呈现。',characteristic:'世界模型可以服务行动前的推演，也可以生成训练与评估所需的环境。'},
 'control.generation':{name:'轨迹规划与动作生成',model_location:'运行闭环 · 轨迹与动作'},
 'control.coordination':{name:'全身协调与平衡',model_location:'运行闭环 · 躯干、手臂与腿'},
 'control.execution':{name:'实时控制与驱动反馈',model_location:'运行闭环 · 控制器、通信与驱动器'},
 'compute.edge':{name:'机载计算与通信',model_location:'胸腔计算板、通信接口与散热器',input:'传感数据、模型、控制程序与电力',process:['计算板接收传感与身体状态','处理感知、推理和控制数据','经通信接口传递结果并将热量导出'],output:'感知和推理结果、控制数据与散热',connection:'数据通路连接感知和控制，电源和散热支持计算持续运行。'},
 'compute.external':{name:'训练与仿真计算',model_location:'训练开发 · 外部计算',connection:'外部计算支撑模型训练、仿真评估和数据生成，再将模型交给机器人端部署。'},
 'power.supply':{name:'电池、配电与能源管理',model_location:'电池、BMS、配电与充电接口',process:['电池提供储存的电能','BMS 监测状态并管理电池','电源转换和配电向计算、传感与执行器供能'],connection:'能源系统同时支撑运动、感知和计算，并通过充电或换电恢复运行能力。'},
 'learning.data':{name:'示范与经验数据',model_location:'训练开发 · 数据采集与整理'},
 'learning.methods':{name:'模型与机器人技能学习',model_location:'训练开发 · 模型和策略训练'},
 'learning.validation':{name:'仿真与真机评估',model_location:'训练开发 · 仿真和真机测试'},
 'learning.deployment':{name:'实际作业与经验反馈',model_location:'训练开发 · 应用、评估与反馈',input:'部署的机器人、具体任务与作业环境',process:['在实际场景完成工作任务','记录运行表现与任务结果','将作业反馈用于评估和后续改进'],output:'作业结果、运行记录与改进线索',connection:'应用方提供真实任务和运行环境，反馈连接评估、数据整理与系统改进。',characteristic:'具体任务中的效率、成功率和持续运行表现帮助确定下一步改进方向。'},
};
const entries = groups.map(g=>({id:g.id,name:g.name,purpose:purpose[g.id]}));
const topics = nav.topics.map(t=>({...t,...updates[t.id],entry_id:entryFor(t.id)}));
const companyGroups = [{id:'system',name:'整机厂商',company_ids:network.humanoidCompanyIds,supporting_company_ids:[]}];
const linkIndex = new Map(atlas.links.map(l=>[`${l.company_id}:${l.topic_id}`,l]));
atlas.entries=entries;
atlas.topics=topics;
atlas.links=network.topicLinks.map(l=>linkIndex.get(`${l.companyId}:${l.topicId}`) || {
 company_id:l.companyId,topic_id:l.topicId,association:'capability',
 explanation:network.companies.find(c=>c.id===l.companyId).capabilityLabels.join('；'),
});
atlas.company_groups=companyGroups;
for (const company of atlas.companies) {
 company.topics=network.companies.find(c=>c.id===company.id).topics;
 company.entries=[...new Set(company.topics.map(entryFor))];
 // The system entry is a curated humanoid-product index. Ecosystem integration remains in topics.
 company.entries=company.entries.filter(id=>id!=='system' || humanoids.has(company.id));
 if(humanoids.has(company.id) && !company.entries.includes('system'))company.entries.unshift('system');
}
nav.entries=entries; nav.topics=topics; nav.company_groups=companyGroups;
assert.deepEqual(topics.map(t=>t.id),originalTopicIds);
assert.equal(topics.length,27); assert.equal(atlas.links.length,339);
assert.equal(JSON.stringify(atlas.flows),originalFlows);
for(const c of atlas.companies)assert.equal(JSON.stringify(c.profile),originalProfiles.get(c.id));
assert.ok(atlas.companies.every(c=>c.entries.every(id=>entries.some(e=>e.id===id))));
function savePreservingFormat(file,text) {
 const previous=fs.readFileSync(path.join(root,file),'utf8');
 const newline=previous.includes('\r\n')?'\r\n':'\n';
 const bom=previous.startsWith('\uFEFF')?'\uFEFF':'';
 const trailing=/\r?\n$/.test(previous)?newline:'';
 fs.writeFileSync(path.join(root,file),bom+text.replace(/\r?\n/g,newline).replace(/(?:\r?\n)+$/,'')+trailing,'utf8');
}
savePreservingFormat(navPath,JSON.stringify(nav,null,2));
savePreservingFormat('data.js','window.ATLAS='+JSON.stringify(atlas)+';');
console.log(JSON.stringify({entries:entries.length,topics:topics.length,companies:atlas.companies.length,links:atlas.links.length,humanoid:companyGroups[0].company_ids.length,profiles:'unchanged',flows:'unchanged'}));
