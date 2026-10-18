import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = name => JSON.parse(fs.readFileSync(path.join(root, 'content/data', name), 'utf8'));
const dossiers = read('full_company_dossiers.json');
const cards = read('company_cards.json');
const rawLinks = read('company_topic_links.json');
const asOf = '2026-10-18';
// Entries identify the security's actual issuer. Brands/departments use listed-parent.
const listings = {
  nvidia:['NVDA','NASDAQ'], 'google-deepmind':['GOOGL','NASDAQ','Alphabet'], 'tesla-optimus':['TSLA','NASDAQ','Tesla'],
  catl:['300750','SZSE'], qualcomm:['QCOM','NASDAQ'], 'abb-robotics':['ABBN','SIX','ABB'], midea:['000333','SZSE'],
  'xiaomi-robotics':['01810','HKEX','小米集团'], unitree:['688836','SSE'], 'lg-electronics':['066570','KRX'],
  sanhua:['002050','SZSE'], 'kawasaki-robotics':['7012','TSE','川崎重工业'], tuopu:['601689','SSE'],
  'horizon-robotics':['09660','HKEX'], leaderdrive:['688017','SSE'], 'xpeng-iron':['XPEV','NYSE','XPeng'],
  schaeffler:['SHA0','XETRA'], 'rainbow-robotics':['277810','KOSDAQ'], orbbec:['688322','SSE'], ubtech:['09880','HKEX'],
  'harmonic-drive-systems':['6324','TSE'], nabtesco:['6268','TSE'], ouster:['OUST','NYSE'], siasun:['300024','SZSE'],
  hesai:['HSAI','NASDAQ'], robosense:['02498','HKEX'], 'universal-robots':['TER','NASDAQ','Teradyne'],
  'ati-industrial-automation':['NOVT','NASDAQ','Novanta'], gxo:['GXO','NYSE'], 'mercado-libre':['MELI','NASDAQ'], rivian:['RIVN','NASDAQ'],
  sanmina:['SANM','NASDAQ'], sfa:['056190','KOSDAQ'], toyota:['7203','TSE'], 'coco-healthcare':['301009','SZSE'],
  'mercedes-benz':['MBG','XETRA'], bmw:['BMW','XETRA'], foxconn:['2317','TWSE'], hitachi:['6501','TSE'], byd:['002594','SZSE'],
  hyundai:['005380','KRX'], fedex:['FDX','NYSE'], 'amazon-robotics':['AMZN','NASDAQ','Amazon'],
  intrinsic:['GOOGL','NASDAQ','Alphabet'], 'br-industrial-automation':['ABBN','SIX','ABB'], siemens:['SIE','XETRA'],
  kollmorgen:['RRX','NYSE','Regal Rexnord'], 'yaskawa-electric':['6506','TSE'], moog:['MOG.A','NYSE'],
  'novanta-celera-motion':['NOVT','NASDAQ','Novanta'], inovance:['300124','SZSE'], leadshine:['002979','SZSE'],
  'googol-technology':['301510','SZSE'], estun:['002747','SZSE'], hcfa:['688320','SSE'], 'delta-electronics':['2308','TWSE'],
};
const capabilityOverrides = {
  paxini:['多维触觉与力学传感','DexH13 触觉灵巧手','TORA 人形机器人'],
  'world-labs':['生成三维空间与可交互环境','机器人仿真场景生成'],
  'one-x':['动作条件下的未来视觉预测','机器人策略评估'],
  nvidia:['机载推理与训练计算','Cosmos 世界模型与合成数据','Isaac 仿真与机器人模型'],
  'google-deepmind':['视觉语言动作模型','具身空间推理','Genie 交互环境生成'],
  'physical-intelligence':['视觉语言动作策略'],
  'general-intuition':['从带动作的视频学习空间与行动'],
  wayve:['GAIA 驾驶场景生成与评估','自动驾驶模型'],
  waabi:['Waabi World 神经仿真与驾驶验证'],
  decart:['交互式世界与实时视频生成'],
  'giga-ai':['GigaWorld 世界模型','GigaBrain 任务与动作策略'],
  'unbounded-dynamics':['世界模型与操作智能','真实机器人数据管线'],
  'xyz-eai':['ω-EVA 环境预测与行动决策','RoboBrain Pro 与端侧执行'],
};
const extraTopics = {
  paxini:['body.integration'], nvidia:['decision.prediction'], 'google-deepmind':['decision.prediction'],
};
// Curated product index: human-shaped dual-arm mobile platforms, including wheeled humanoids.
// Industrial arms, contract manufacturers and application customers stay in the company index.
const humanoidCompanyIds = [
  'tesla-optimus','figure-ai','unitree','lg-electronics','xpeng-iron','rainbow-robotics',
  'agibot','neura-robotics','apptronik','ubtech','galbot','ai2-robotics','galaxea-ai',
  'agility-robotics','limx-dynamics','astribot','pudu-robotics','paxini','engineai','robotera',
  'humanoid','fourier-intelligence','boston-dynamics','one-x','enchanted-tools',
  'sunday-robotics','noetix-robotics','magiclab','sanctuary-ai',
];
const primaryGroups = [
  {id:'system',name:'整机厂商'},{id:'body',name:'移动与支撑'},
  {id:'actuation',name:'关节驱动'},{id:'hand',name:'手与操作'},
  {id:'perception',name:'感知系统'},{id:'intelligence',name:'大脑与控制'},
  {id:'compute',name:'计算硬件'},{id:'energy',name:'能源系统'},
  {id:'ecosystem',name:'应用与制造'},
];
// Primary clusters express the company role, independently of the order of capability links.
// All topics remain available for cross-system exploration.
const primaryRoleOverrides = {
  catl:'energy', paxini:'hand', sharpa:'hand', psyonic:'hand', 'wuji-robotics':'hand', brainco:'hand',
  'ati-industrial-automation':'perception', inovance:'actuation', leadshine:'actuation', hcfa:'actuation',
};
function primaryGroupFor(card) {
  if(primaryRoleOverrides[card.id])return primaryRoleOverrides[card.id];
  if(humanoidCompanyIds.includes(card.id))return 'system';
  if(/应用|制造|集成/.test(card.role) || card.primary_entry_id==='body')return 'ecosystem';
  if(card.primary_entry_id==='hand')return 'hand';
  if(card.primary_entry_id==='perception')return 'perception';
  if(card.primary_entry_id==='actuation')return 'actuation';
  if(card.primary_entry_id==='compute_power')return 'compute';
  return 'intelligence';
}
const topicLinks = rawLinks.filter(l => l.topic_id !== 'body.fixed').map(l => ({companyId:l.company_id, topicId:l.topic_id}));
for (const [companyId, topics] of Object.entries(extraTopics)) for (const topicId of topics) {
  if (!topicLinks.some(l => l.companyId === companyId && l.topicId === topicId)) topicLinks.push({companyId,topicId});
}
const companies = cards.map(card => {
  const topics = topicLinks.filter(l => l.companyId === card.id).map(l => l.topicId);
  const listing = listings[card.id];
  return {
    id:card.id, name:card.name, aliases:card.aliases || [], listed:!!listing && !listing[2],
    listingType:listing ? listing[2] ? 'listed-parent' : 'listed' : 'private',
    ...(listing ? {ticker:listing[0], exchange:listing[1], ...(listing[2] ? {listedParent:listing[2]} : {}),
      listingLabel:listing[2] ? `母公司 ${listing[2]} · ${listing[1]} ${listing[0]}` : `${listing[1]} ${listing[0]}`} : {}),
    topics, primaryGroup:primaryGroupFor(card),
    capabilityLabels:capabilityOverrides[card.id] || [card.one_liner],
  };
});
const relations = [];
const add = (source,target,type,label,detail,url,date) => relations.push({
  id:`${source}--${type}--${target}`, source,target,type,label,detail,sourceUrls:[url], ...(date ? {asOf:date} : {}),
});
const nv = 'https://nvidianews.nvidia.com/news/foundation-model-isaac-robotics-platform';
for (const target of ['one-x','agility-robotics','apptronik','boston-dynamics','figure-ai','unitree','xpeng-iron']) {
  add('nvidia',target,'ecosystem','平台合作','NVIDIA 在 Project GR00T 公告中将该公司列入人形机器人 AI 平台合作生态。',nv,'2024-03-18');
}
const dm = 'https://deepmind.google/blog/gemini-robotics-brings-ai-into-the-physical-world/';
add('google-deepmind','apptronik','cooperation','模型研发合作','双方合作，将 Gemini 模型用于下一代人形机器人。',dm,'2025-03-12');
for (const target of ['agile-robots','agility-robotics','boston-dynamics','enchanted-tools']) {
  add('google-deepmind',target,'model-testing','模型测试','Gemini Robotics-ER 官方公告将该公司列为模型测试合作方。',dm,'2025-03-12');
}
add('figure-ai','bmw','application','生产测试','Figure 02 在宝马 Spartanburg 工厂完成钣金件放置测试。','https://www.bmwgroup.com/en/news/general/2024/humanoid-robots.html','2024-09-11');
add('agility-robotics','gxo','deployment','商业部署','多年 RaaS 协议将 Digit 与 Agility Arc 部署到 GXO 的 SPANX 仓储作业。','https://investors.gxo.com/news-releases/news-release-details/gxo-signs-industry-first-multi-year-agreement-agility-robotics/','2024-06-27');
add('orbbec','linkerhand','cooperation','视觉与灵巧手合作','双方围绕视觉模组与眼手协同开展产品、解决方案及数据反馈共研。','https://www.orbbec.com.cn/index/News/info.html?cate=31&id=379','2026-08-18');
add('inspire-robots','unitree','integration','遥操作接入','宇树官方 xr_teleoperate 仓库提供 G1 配 Inspire DFX 灵巧手的遥操作部署路径。','https://github.com/unitreerobotics/xr_teleoperate');
add('covariant','amazon-robotics','model-license','模型许可','Amazon 与 Covariant 达成机器人基础模型非独占许可协议。','https://www.aboutamazon.com/news/company-news/amazon-covariant-ai-robots','2024-08-30');
add('dh-robotics','universal-robots','marketplace','产品上架','Universal Robots Marketplace 列有大寰 AG-95 夹爪及安装套件。','https://www.universal-robots.com/marketplace/products/01tP40000071NMyIAM/');
add('schaeffler','agility-robotics','investment','战略投资与采购协议','舍弗勒对 Agility 进行少数股权投资，双方签署面向舍弗勒工厂网络的人形机器人采购协议。','https://www.agilityrobotics.com/content/agility-robotics-announces-strategic-investment-and-agreement-with-motion-technology-company-schaeffler-group','2024-11-13');
add('schaeffler','neura-robotics','development-supply','部件开发与供应合作','双方建立人形机器人关键部件共同开发与供应合作，并签署人形机器人采购协议、共同利用工厂生产数据。','https://www.schaeffler.com/en/investor-relations/events-publications/ir-releases/ir_releases_detail.jsp?id=88136515','2025-11-04');

const network = {schemaVersion:1, asOf, companies, relations, topicLinks, humanoidCompanyIds, primaryGroups,
  relationTypes:{ecosystem:'平台合作',cooperation:'合作', 'model-testing':'模型测试',application:'应用',deployment:'部署','integration':'产品接入','model-license':'模型许可',marketplace:'产品上架',investment:'投资','development-supply':'部件开发与供应','shared-topic':'共同技术环节'}};
const ids = new Set(companies.map(c=>c.id));
if (companies.length !== 153 || ids.size !== 153) throw new Error('Company index must retain 153 unique entries');
if (humanoidCompanyIds.some(id=>!ids.has(id))) throw new Error('Unknown humanoid company');
if (companies.some(c=>!primaryGroups.some(g=>g.id===c.primaryGroup) || (c.primaryGroup==='system' && !humanoidCompanyIds.includes(c.id)))) throw new Error('Invalid primary company role');
for (const r of relations) if (!ids.has(r.source) || !ids.has(r.target) || !r.sourceUrls.length) throw new Error(`Invalid relation ${r.id}`);
if (topicLinks.some(l=>!ids.has(l.companyId) || l.topicId === 'body.fixed')) throw new Error('Invalid topic link');
fs.writeFileSync(path.join(root,'content/data/company-network.json'), JSON.stringify(network,null,2)+'\n');
fs.writeFileSync(path.join(root,'src/company-network-data.js'),
  '// Generated by tools/build-company-network.mjs.\nexport const companyNetwork = '+JSON.stringify(network)+';\n'+
  'export const companyNetworkById = new Map(companyNetwork.companies.map(company => [company.id, company]));\n'+
  'export const humanoidCompanyIds = new Set(companyNetwork.humanoidCompanyIds);\n'+
  'export default companyNetwork;\n');
// The audit is intentionally separate from browser-facing data.
const pendingRelations = dossiers.flatMap(d => (d.original_profile.relationships || []).map(r => ({companyId:d.id,...r,
  sourceUrls:(d.original_profile.sources || []).filter(s=>(r.source_ids || []).includes(s.id)).map(s=>s.url)})));
const listingProvenance = dossiers.filter(d=>listings[d.id]).map(d=>({companyId:d.id,
  status:d.original_profile.basic_info?.listing || d.original_source_excerpt?.business_and_financing?.split('\n').filter(l=>/上市|部门|子公司/.test(l)).join(' / ') || 'issuer/brand mapping',
  sourcePool:[...(d.original_profile.sources || []).map(s=>s.url), ...(d.original_source_excerpt?.source_links || [])],
  evidenceMode:d.original_profile.basic_info?.listing ? 'explicit-basic-info-listing' :
    (d.original_source_excerpt?.source_links || []).some(u=>/ycharts.com\/companies\/|stockanalysis.com\/(?:quote|stocks)\//.test(u)) ? 'snapshot-status-and-quote-url' : 'issuer-code-curation',
  mapping:listings[d.id]}));
const primaryGroupAssignments = companies.map(c=>({companyId:c.id,primaryGroup:c.primaryGroup,
  originalRole:cards.find(card=>card.id===c.id).role,originalPrimaryEntry:cards.find(card=>card.id===c.id).primary_entry_id,
  assignmentBasis:primaryRoleOverrides[c.id] ? 'curated-core-product-role' : humanoidCompanyIds.includes(c.id) ? 'curated-humanoid-product-index' : /应用|制造|集成/.test(cards.find(card=>card.id===c.id).role) || cards.find(card=>card.id===c.id).primary_entry_id==='body' ? 'application-manufacturing-or-industrial-robot-role' : 'original-business-role'}));
const audit = {asOf, originalRelationshipArchive:pendingRelations, listingProvenance, primaryGroupAssignments, omittedTopicLinks:rawLinks.filter(l=>l.topic_id==='body.fixed'),
  liveListingEvidence:{unitree:['https://www.sse.com.cn/star/market/stocklist/info/overview/index.shtml?COMPANY_CODE=688836','https://big5.sse.com.cn/site/cht/www.sse.com.cn/disclosure/announcement/listing/ipo/c/c_20260818_10829204.shtml'],
    'universal-robots':'https://investors.teradyne.com/sec-filings/all-sec-filings/content/0000950170-25-023784/ter-ex21_1.htm',
    'ati-industrial-automation':'https://ati.novanta.com/about/', gxo:'https://investors.gxo.com/news-releases/news-release-details/gxo-signs-industry-first-multi-year-agreement-agility-robotics/'},
  topicEnrichmentSources:{paxini:['https://www.paxini.com/cn/'],nvidia:['https://www.nvidia.com/en-us/ai/cosmos/'],
    'google-deepmind':['https://deepmind.google/models/genie/'], 'one-x':['https://www.1x.tech/discover/redwood-ai-world-model'],
    'world-labs':['https://www.worldlabs.ai/labs/showcase']}};
fs.writeFileSync(path.join(root,'content/data/company-network-provenance.json'), JSON.stringify(audit,null,2)+'\n');
const nameFor = id => companies.find(c=>c.id===id)?.name || id;
const md = `# 公司关系数据审计 · ${asOf}

## 运行合同

- 浏览器静态模块：\`src/company-network-data.js\`，导出 \`companyNetwork\`、\`companyNetworkById\` (Map)、\`humanoidCompanyIds\` (Set) 和 default。
- 同值 JSON：\`content/data/company-network.json\`；构建：\`node tools/build-company-network.mjs\`。
- 运行导航同步：\`node tools/sync-runtime-navigation.mjs\` 按 \`src/topics.js\` 八组写入 \`runtime_navigation.json\` 和 \`data.js\`；保留27主题ID、公司原profile与flows，只更新导航和公司主题关联。美的与LG电子按公司主体归为独立上市，代码分别为000333和066570。
- 保留全部 ${companies.length} 公司；直接上市 ${companies.filter(c=>c.listed).length}，上市母公司关联 ${companies.filter(c=>c.listingType==='listed-parent').length}；技术主题关联 ${topicLinks.length}。
- \`listed\` 只表示该主体独立上市。\`listingType === 'listed-parent'\` 的 ticker 属于 \`listedParent\`，显示名含“母公司”；筛选两类证券关联时用 \`listingType !== 'private'\`。
- \`relations\` 是有方向的公司事实边，\`type\` 区分平台生态、模型测试、合作、应用、部署、许可、上架、投资和部件研发供应；方向按事实角色：投资方→被投资方，产品/平台方→接入方/应用方。
- \`topicLinks\` 是公司→技术节点，前端可导出 \`shared-topic\` 共同环节边，不能变成供货边。其依据为现有研究能力关联，不代表实际装机。
- 全部 ${humanoidCompanyIds.length} 个明确人形/轮式双臂整机见 \`humanoidCompanyIds\`。系统整机入口使用此名单；ABB、新松、SFA、Sanmina、日立不在名单。工业技术生态仍保留公司索引。

## 公司主分类

主分类按主营产品与公司角色确定，不再由第一个技术关联决定。\`primaryGroups\` 提供九组图谱聚类元数据，\`ecosystem\` 为“应用与制造”；运行导航仍为八组。公司全部技术关联保持不变，可从多个机器人节点找到同一家公司。

明确人形整机名单的公司以整机为主聚类，帕西尼按触觉与灵巧手核心产品归手与操作。工业机械臂、制造集成和应用企业归应用与制造；运动控制平台与模型、数据平台按实际控制/学习业务归大脑与控制。宁德时代归能源；Sharpa、PSYONIC、舞肌与强脑归手；汇川、雷赛、禾川归伺服驱动。\`primaryGroupAssignments\` 逐项保留原角色与采用依据。

| 公司主分类 | ID | 公司数 |
|---|---|---:|
${primaryGroups.map(g=>`| ${g.name} | ${g.id} | ${companies.filter(c=>c.primaryGroup===g.id).length} |`).join('\n')}

移动与支撑是整机共享技术环节，当前没有以独立移动底座为主营的单列公司，因此主聚类为0；相关整机仍通过 body.* 技术关联出现。

## 关系取舍与核验

原始资料共有 ${pendingRelations.length} 条关系。所有原文、source_ids 和原来源归档于 \`company-network-provenance.json.originalRelationshipArchive\`。本次没有自动发布“原站列为…具体项目待核”关系，也没有把技术路线、共同模型或零件能力推成采购/供应。原快照中 Hugging Face、World Labs 的交易描述没有进入本轮关系图。

本次定点读取或检索官方正文后，选取 ${relations.length} 条事实边。保留公告时点，平台生态只写生态、模型测试只写测试、产品上架只写上架、开发与供应协议只写协议；不扩大成全机供货。Unitree 官方仓库、UR Marketplace 两条以现有定向研究为基础，已复读官方部署说明和产品页。没有对原研究的所有来源作本轮刷新。

| 起点 | 终点 | 类型 | 事实时点 | 原始来源 |
|---|---|---|---|---|
${relations.map(r=>`| ${nameFor(r.source)} | ${nameFor(r.target)} | ${r.label} | ${r.asOf || '持续文档'} | [官方来源](${r.sourceUrls[0]}) |`).join('\n')}

## 主题与整机审查

原 \`body.fixed\` 的 ${audit.omittedTopicLinks.length} 条关联全部排除，没有将工业单臂自动改成人形双臂。原关联留在后台 \`omittedTopicLinks\`。帕西尼按官网补充整机能力，保留原触觉/连杆关联，\`capabilityLabels\` 区分多维触觉、DexH13 与 TORA。不新增其与其他厂商的供货关系。

[PaXini 官方产品目录](https://www.paxini.com/cn/)明确列出全身力学套件、多维触觉灵巧手 DexH13、多维触觉人形 TORA-DOUBLE ONE 与 TORA-ONE。世界模型标签区分 1X 的动作结果视觉预测、World Labs 的空间/环境生成、NVIDIA 的合成数据与仿真，以及驾驶模型和动作策略。

## 上市信息来源与审计口径

优先使用 \`basic_info.listing\`；原快照已有上市状态和 quote/source_links 的读取对应代码；其余使用发行人与业务品牌映射。\`listingProvenance\` 逐项保存原状态、来源池、采用的代码与提取方式。来源池不是逐页读取声明；没有在本轮逐一刷新全部证券的上市状态、多地挂牌或证券类别，仅保留一个清晰的主代码。

宇树本轮通过[上交所公司概况](https://www.sse.com.cn/star/market/stocklist/info/overview/index.shtml?COMPANY_CODE=688836)及[上市交易公告](https://big5.sse.com.cn/site/cht/www.sse.com.cn/disclosure/announcement/listing/ipo/c/c_20260818_10829204.shtml)复核 688836（2026-08-19 上市）；Teradyne 的子公司文件与 ATI 自述复核 UR/ATI 的母公司归属。原快照“SPAC 上市中”不当成完成上市，因此 Agility 不给已上市代码。ABB 归属沿用原快照主体；已检索 ABB 转让公告，公告仍写交易需交割，没有自动换为 SoftBank。

| 索引主体 | 分类 | 证券发行人 | 交易所 | 代码 | 采用依据 |
|---|---|---|---|---|---|
${listingProvenance.map(p=>{const c=companies.find(c=>c.id===p.companyId);return `| ${c.name} | ${c.listingType} | ${c.listedParent || c.name} | ${c.exchange} | ${c.ticker} | ${p.evidenceMode} |`;}).join('\n')}

## 本次验证

生成脚本检查153个唯一公司ID、所有事实边端点、每条边的来源URL、主题端点、固定式关联排除与整机ID合法性。另对生成 JSON 与模块对象逐值比较，并检查关系ID唯一、公司主题数组与 topicLinks 对应、非前台说明文本不混入事实描述。此次验证不构成所有历史来源的新一轮实地核验。
`;
fs.writeFileSync(path.join(root,'docs/3d/company-network-audit.md'),md);
console.log(JSON.stringify({companies:companies.length,listed:companies.filter(c=>c.listed).length,listedParent:companies.filter(c=>c.listingType==='listed-parent').length,relations:relations.length,topicLinks:topicLinks.length,omittedFixed:audit.omittedTopicLinks.length,primaryGroupCounts:Object.fromEntries(primaryGroups.map(g=>[g.id,companies.filter(c=>c.primaryGroup===g.id).length]))}));
