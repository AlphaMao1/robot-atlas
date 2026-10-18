# 公司关系数据审计 · 2026-10-18

## 运行合同

- 浏览器静态模块：`src/company-network-data.js`，导出 `companyNetwork`、`companyNetworkById` (Map)、`humanoidCompanyIds` (Set) 和 default。
- 同值 JSON：`content/data/company-network.json`；构建：`node tools/build-company-network.mjs`。
- 运行导航同步：`node tools/sync-runtime-navigation.mjs` 按 `src/topics.js` 八组写入 `runtime_navigation.json` 和 `data.js`；保留27主题ID、公司原profile与flows，只更新导航和公司主题关联。美的与LG电子按公司主体归为独立上市，代码分别为000333和066570。
- 保留全部 153 公司；直接上市 43，上市母公司关联 13；技术主题关联 339。
- `listed` 只表示该主体独立上市。`listingType === 'listed-parent'` 的 ticker 属于 `listedParent`，显示名含“母公司”；筛选两类证券关联时用 `listingType !== 'private'`。
- `relations` 是有方向的公司事实边，`type` 区分平台生态、模型测试、合作、应用、部署、许可、上架、投资和部件研发供应；方向按事实角色：投资方→被投资方，产品/平台方→接入方/应用方。
- `topicLinks` 是公司→技术节点，前端可导出 `shared-topic` 共同环节边，不能变成供货边。其依据为现有研究能力关联，不代表实际装机。
- 全部 29 个明确人形/轮式双臂整机见 `humanoidCompanyIds`。系统整机入口使用此名单；ABB、新松、SFA、Sanmina、日立不在名单。工业技术生态仍保留公司索引。

## 公司主分类

主分类按主营产品与公司角色确定，不再由第一个技术关联决定。`primaryGroups` 提供九组图谱聚类元数据，`ecosystem` 为“应用与制造”；运行导航仍为八组。公司全部技术关联保持不变，可从多个机器人节点找到同一家公司。

明确人形整机名单的公司以整机为主聚类，帕西尼按触觉与灵巧手核心产品归手与操作。工业机械臂、制造集成和应用企业归应用与制造；运动控制平台与模型、数据平台按实际控制/学习业务归大脑与控制。宁德时代归能源；Sharpa、PSYONIC、舞肌与强脑归手；汇川、雷赛、禾川归伺服驱动。`primaryGroupAssignments` 逐项保留原角色与采用依据。

| 公司主分类 | ID | 公司数 |
|---|---|---:|
| 整机厂商 | system | 28 |
| 移动与支撑 | body | 0 |
| 关节驱动 | actuation | 13 |
| 手与操作 | hand | 13 |
| 感知系统 | perception | 9 |
| 大脑与控制 | intelligence | 56 |
| 计算硬件 | compute | 3 |
| 能源系统 | energy | 1 |
| 应用与制造 | ecosystem | 30 |

移动与支撑是整机共享技术环节，当前没有以独立移动底座为主营的单列公司，因此主聚类为0；相关整机仍通过 body.* 技术关联出现。

## 关系取舍与核验

原始资料共有 218 条关系。所有原文、source_ids 和原来源归档于 `company-network-provenance.json.originalRelationshipArchive`。本次没有自动发布“原站列为…具体项目待核”关系，也没有把技术路线、共同模型或零件能力推成采购/供应。原快照中 Hugging Face、World Labs 的交易描述没有进入本轮关系图。

本次定点读取或检索官方正文后，选取 20 条事实边。保留公告时点，平台生态只写生态、模型测试只写测试、产品上架只写上架、开发与供应协议只写协议；不扩大成全机供货。Unitree 官方仓库、UR Marketplace 两条以现有定向研究为基础，已复读官方部署说明和产品页。没有对原研究的所有来源作本轮刷新。

| 起点 | 终点 | 类型 | 事实时点 | 原始来源 |
|---|---|---|---|---|
| 英伟达 | 1X | 平台合作 | 2024-03-18 | [官方来源](https://nvidianews.nvidia.com/news/foundation-model-isaac-robotics-platform) |
| 英伟达 | Agility Robotics | 平台合作 | 2024-03-18 | [官方来源](https://nvidianews.nvidia.com/news/foundation-model-isaac-robotics-platform) |
| 英伟达 | Apptronik | 平台合作 | 2024-03-18 | [官方来源](https://nvidianews.nvidia.com/news/foundation-model-isaac-robotics-platform) |
| 英伟达 | 波士顿动力 | 平台合作 | 2024-03-18 | [官方来源](https://nvidianews.nvidia.com/news/foundation-model-isaac-robotics-platform) |
| 英伟达 | Figure AI | 平台合作 | 2024-03-18 | [官方来源](https://nvidianews.nvidia.com/news/foundation-model-isaac-robotics-platform) |
| 英伟达 | 宇树科技 | 平台合作 | 2024-03-18 | [官方来源](https://nvidianews.nvidia.com/news/foundation-model-isaac-robotics-platform) |
| 英伟达 | 小鹏 IRON | 平台合作 | 2024-03-18 | [官方来源](https://nvidianews.nvidia.com/news/foundation-model-isaac-robotics-platform) |
| 谷歌 DeepMind | Apptronik | 模型研发合作 | 2025-03-12 | [官方来源](https://deepmind.google/blog/gemini-robotics-brings-ai-into-the-physical-world/) |
| 谷歌 DeepMind | 思灵机器人 | 模型测试 | 2025-03-12 | [官方来源](https://deepmind.google/blog/gemini-robotics-brings-ai-into-the-physical-world/) |
| 谷歌 DeepMind | Agility Robotics | 模型测试 | 2025-03-12 | [官方来源](https://deepmind.google/blog/gemini-robotics-brings-ai-into-the-physical-world/) |
| 谷歌 DeepMind | 波士顿动力 | 模型测试 | 2025-03-12 | [官方来源](https://deepmind.google/blog/gemini-robotics-brings-ai-into-the-physical-world/) |
| 谷歌 DeepMind | Enchanted Tools | 模型测试 | 2025-03-12 | [官方来源](https://deepmind.google/blog/gemini-robotics-brings-ai-into-the-physical-world/) |
| Figure AI | 宝马 | 生产测试 | 2024-09-11 | [官方来源](https://www.bmwgroup.com/en/news/general/2024/humanoid-robots.html) |
| Agility Robotics | GXO | 商业部署 | 2024-06-27 | [官方来源](https://investors.gxo.com/news-releases/news-release-details/gxo-signs-industry-first-multi-year-agreement-agility-robotics/) |
| 奥比中光 | 灵心巧手 | 视觉与灵巧手合作 | 2026-08-18 | [官方来源](https://www.orbbec.com.cn/index/News/info.html?cate=31&id=379) |
| 因时机器人 | 宇树科技 | 遥操作接入 | 持续文档 | [官方来源](https://github.com/unitreerobotics/xr_teleoperate) |
| Covariant | Amazon Robotics | 模型许可 | 2024-08-30 | [官方来源](https://www.aboutamazon.com/news/company-news/amazon-covariant-ai-robots) |
| 大寰机器人 | 优傲机器人 | 产品上架 | 持续文档 | [官方来源](https://www.universal-robots.com/marketplace/products/01tP40000071NMyIAM/) |
| 舍弗勒 | Agility Robotics | 战略投资与采购协议 | 2024-11-13 | [官方来源](https://www.agilityrobotics.com/content/agility-robotics-announces-strategic-investment-and-agreement-with-motion-technology-company-schaeffler-group) |
| 舍弗勒 | NEURA Robotics | 部件开发与供应合作 | 2025-11-04 | [官方来源](https://www.schaeffler.com/en/investor-relations/events-publications/ir-releases/ir_releases_detail.jsp?id=88136515) |

## 主题与整机审查

原 `body.fixed` 的 14 条关联全部排除，没有将工业单臂自动改成人形双臂。原关联留在后台 `omittedTopicLinks`。帕西尼按官网补充整机能力，保留原触觉/连杆关联，`capabilityLabels` 区分多维触觉、DexH13 与 TORA。不新增其与其他厂商的供货关系。

[PaXini 官方产品目录](https://www.paxini.com/cn/)明确列出全身力学套件、多维触觉灵巧手 DexH13、多维触觉人形 TORA-DOUBLE ONE 与 TORA-ONE。世界模型标签区分 1X 的动作结果视觉预测、World Labs 的空间/环境生成、NVIDIA 的合成数据与仿真，以及驾驶模型和动作策略。

## 上市信息来源与审计口径

优先使用 `basic_info.listing`；原快照已有上市状态和 quote/source_links 的读取对应代码；其余使用发行人与业务品牌映射。`listingProvenance` 逐项保存原状态、来源池、采用的代码与提取方式。来源池不是逐页读取声明；没有在本轮逐一刷新全部证券的上市状态、多地挂牌或证券类别，仅保留一个清晰的主代码。

宇树本轮通过[上交所公司概况](https://www.sse.com.cn/star/market/stocklist/info/overview/index.shtml?COMPANY_CODE=688836)及[上市交易公告](https://big5.sse.com.cn/site/cht/www.sse.com.cn/disclosure/announcement/listing/ipo/c/c_20260818_10829204.shtml)复核 688836（2026-08-19 上市）；Teradyne 的子公司文件与 ATI 自述复核 UR/ATI 的母公司归属。原快照“SPAC 上市中”不当成完成上市，因此 Agility 不给已上市代码。ABB 归属沿用原快照主体；已检索 ABB 转让公告，公告仍写交易需交割，没有自动换为 SoftBank。

| 索引主体 | 分类 | 证券发行人 | 交易所 | 代码 | 采用依据 |
|---|---|---|---|---|---|
| 英伟达 | listed | 英伟达 | NASDAQ | NVDA | snapshot-status-and-quote-url |
| 谷歌 DeepMind | listed-parent | Alphabet | NASDAQ | GOOGL | snapshot-status-and-quote-url |
| 特斯拉 Optimus | listed-parent | Tesla | NASDAQ | TSLA | snapshot-status-and-quote-url |
| 宁德时代 | listed | 宁德时代 | SZSE | 300750 | snapshot-status-and-quote-url |
| 高通 | listed | 高通 | NASDAQ | QCOM | snapshot-status-and-quote-url |
| ABB 机器人 | listed-parent | ABB | SIX | ABBN | snapshot-status-and-quote-url |
| 美的 | listed | 美的 | SZSE | 000333 | issuer-code-curation |
| 小米 | listed-parent | 小米集团 | HKEX | 01810 | issuer-code-curation |
| 宇树科技 | listed | 宇树科技 | SSE | 688836 | snapshot-status-and-quote-url |
| LG 电子 | listed | LG 电子 | KRX | 066570 | issuer-code-curation |
| 三花智控 | listed | 三花智控 | SZSE | 002050 | snapshot-status-and-quote-url |
| 川崎机器人 | listed-parent | 川崎重工业 | TSE | 7012 | issuer-code-curation |
| 拓普集团 | listed | 拓普集团 | SSE | 601689 | snapshot-status-and-quote-url |
| 地平线 | listed | 地平线 | HKEX | 09660 | snapshot-status-and-quote-url |
| 绿的谐波 | listed | 绿的谐波 | SSE | 688017 | snapshot-status-and-quote-url |
| 小鹏 IRON | listed-parent | XPeng | NYSE | XPEV | snapshot-status-and-quote-url |
| 舍弗勒 | listed | 舍弗勒 | XETRA | SHA0 | snapshot-status-and-quote-url |
| Rainbow Robotics | listed | Rainbow Robotics | KOSDAQ | 277810 | issuer-code-curation |
| 奥比中光 | listed | 奥比中光 | SSE | 688322 | snapshot-status-and-quote-url |
| 优必选 | listed | 优必选 | HKEX | 09880 | issuer-code-curation |
| 哈默纳科 | listed | 哈默纳科 | TSE | 6324 | snapshot-status-and-quote-url |
| 纳博特斯克 | listed | 纳博特斯克 | TSE | 6268 | snapshot-status-and-quote-url |
| Ouster | listed | Ouster | NYSE | OUST | snapshot-status-and-quote-url |
| 新松机器人 | listed | 新松机器人 | SZSE | 300024 | snapshot-status-and-quote-url |
| 禾赛科技 | listed | 禾赛科技 | NASDAQ | HSAI | issuer-code-curation |
| 速腾聚创 | listed | 速腾聚创 | HKEX | 02498 | snapshot-status-and-quote-url |
| 优傲机器人 | listed-parent | Teradyne | NASDAQ | TER | issuer-code-curation |
| ATI | listed-parent | Novanta | NASDAQ | NOVT | issuer-code-curation |
| GXO | listed | GXO | NYSE | GXO | issuer-code-curation |
| Mercado Libre | listed | Mercado Libre | NASDAQ | MELI | issuer-code-curation |
| Rivian | listed | Rivian | NASDAQ | RIVN | issuer-code-curation |
| Sanmina | listed | Sanmina | NASDAQ | SANM | issuer-code-curation |
| SFA | listed | SFA | KOSDAQ | 056190 | issuer-code-curation |
| 丰田 | listed | 丰田 | TSE | 7203 | issuer-code-curation |
| 可靠股份 | listed | 可靠股份 | SZSE | 301009 | issuer-code-curation |
| 奔驰 | listed | 奔驰 | XETRA | MBG | issuer-code-curation |
| 宝马 | listed | 宝马 | XETRA | BMW | issuer-code-curation |
| 富士康 | listed | 富士康 | TWSE | 2317 | issuer-code-curation |
| 日立 | listed | 日立 | TSE | 6501 | issuer-code-curation |
| 比亚迪 | listed | 比亚迪 | SZSE | 002594 | issuer-code-curation |
| 现代汽车 | listed | 现代汽车 | KRX | 005380 | issuer-code-curation |
| 联邦快递 | listed | 联邦快递 | NYSE | FDX | issuer-code-curation |
| Intrinsic | listed-parent | Alphabet | NASDAQ | GOOGL | issuer-code-curation |
| Amazon Robotics | listed-parent | Amazon | NASDAQ | AMZN | issuer-code-curation |
| B&R 工业自动化 | listed-parent | ABB | SIX | ABBN | issuer-code-curation |
| 西门子 Siemens | listed | 西门子 Siemens | XETRA | SIE | explicit-basic-info-listing |
| 科尔摩根 Kollmorgen | listed-parent | Regal Rexnord | NYSE | RRX | issuer-code-curation |
| 安川电机 | listed | 安川电机 | TSE | 6506 | explicit-basic-info-listing |
| 穆格 Moog | listed | 穆格 Moog | NYSE | MOG.A | explicit-basic-info-listing |
| Novanta / Celera Motion | listed-parent | Novanta | NASDAQ | NOVT | explicit-basic-info-listing |
| 汇川技术 | listed | 汇川技术 | SZSE | 300124 | explicit-basic-info-listing |
| 雷赛智能 | listed | 雷赛智能 | SZSE | 002979 | explicit-basic-info-listing |
| 固高科技 | listed | 固高科技 | SZSE | 301510 | explicit-basic-info-listing |
| 埃斯顿 | listed | 埃斯顿 | SZSE | 002747 | explicit-basic-info-listing |
| 禾川科技 | listed | 禾川科技 | SSE | 688320 | explicit-basic-info-listing |
| 台达电子 | listed | 台达电子 | TWSE | 2308 | explicit-basic-info-listing |

## 本次验证

生成脚本检查153个唯一公司ID、所有事实边端点、每条边的来源URL、主题端点、固定式关联排除与整机ID合法性。另对生成 JSON 与模块对象逐值比较，并检查关系ID唯一、公司主题数组与 topicLinks 对应、非前台说明文本不混入事实描述。此次验证不构成所有历史来源的新一轮实地核验。
