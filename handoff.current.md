# 当前交接 · 2026-10-18

## 当前目标与完成状态
用户授权在现有3D副本完成产业图谱与整机结构重分，目标读者为关注股票、希望看懂公司业务和技术差异的非技术读者。产业图谱已获用户认可；随后用户确认以 Mechanical Watch 为视觉参考 B，调整界面、卡片和配色。视频提纲已按用户指定主干整理为 content/talking_outline_v5.md，待用户确认；用户自行录屏讲解。

## 工作副本
`robot-atlas-3d`，分支 `codex/full-3d-atlas`，基线 `83eac685ae271ce8e280d4fac1efe1994769ba15`。本地 http://127.0.0.1:8803/ 。原本地 `robot-atlas` 未改；3D 版交接入口为 [https://github.com/AlphaMao1/robot-atlas/tree/codex/full-3d-atlas](https://github.com/AlphaMao1/robot-atlas/tree/codex/full-3d-atlas)。用户已明确授权提交和推送到现有私有仓库的新分支，保留原 main。

## 本轮视觉方向
参考 B：https://ciechanow.ski/mechanical-watch/ 。用户后续明确整体呈现正常，要求只精修边框、组件样式与字体，保留布局和整体配色。当前 detail-polish-2 统一轻边框与 5–7px 控件圆角、搜索框与工具组、播放主按钮、选中技术标签、Logo 容器与标题字重。机器人几何、公司业务数据、三栏结构不变；精修前备份在忽略目录 .build/detail-refinement-before/。

## 当前实现
- 三栏联动：机器人、公司网络、公司资料。公司全景/机器人两个专注视图。
- 8技术入口、27主题、153家公司、339技术关联、20官方来源公司关系。
- 网络另有“应用与制造”聚类，区分整机、技术供给和应用客户。整机入口29家；帕西尼可同时连接手/触觉/整机。
- 公司名、Logo、一句话业务、上市主体/代码、能力入口直接在主画面；支持名称/代码/技术搜索、56家上市相关筛选、最多3家公司业务比较。
- 111家公司关联本地真实Logo/官方图标；其余42家保留名称与首字。
- 同一整机保留移动形态、右手路线与减速器路线。轮式、轮足滚动与地面相对位移一致；固定式是头胸双臂作业体。
- 结构展开、内部观察与时间播放独立；内部和展开平滑过渡；控件高度从三维取景区域扣除，轮子完整可见。
- 大脑与控制分“运行控制”“训练与开发”；世界模型、规划、协调、驱动、训练各有对应演示；感知覆盖环境、触觉/受力、本体。

## 关键模块
`src/app-ui.js` / `src/atlas.css` / `index.html`：主界面、搜索、资料和比较。
`src/network-view.js`：SVG网络、关系、筛选局部图、键盘/拖动/缩放。
`src/topics.js`：8组27主题及各类展示方式。
`src/scene.js` / `src/assembly.js` / `src/flow.js`：镜头、保留配置的整机、控制及感知流程。
`content/data/company-network.json` / `src/company-network-data.js`：网络运行数据。
`tools/build-company-network.mjs`、`tools/sync-runtime-navigation.mjs`：网络和导航的可复现同步。
`docs/3d/company-network-audit.md`、`company-network-provenance.json`、`logo-audit.md`：后台来源与原始关系审计。

## 验证
浏览器实际点开27主题，检查公司节点与身体联动、股票代码搜索、上市筛选、双公司比较、资料来源；当前浏览器无error/warn。截图见screenshots/industry-linked.png与industry-network.png。
`node tools/verify-network.mjs`通过；本轮几何回归与新装配/平滑状态/轮转关系定向检查通过。细节见docs/3d/verification.md顶部本轮记录。

## 保持的约定
前台使用正向业务和原理说明；数据口径、审计和模型精度留在后台文档。原始公司研究profiles保持不变；本轮关系做了定点官方核验，上市字段大部分继承研究快照，未进行行情更新。模型为程序化原理动画，不冒充厂商CAD或动力学仿真。
不要将产品做成视频单线叙事。后续按用户看效果后的反馈局部修改。本轮提交/推送已有明确授权；后续新任务按新授权范围执行。
