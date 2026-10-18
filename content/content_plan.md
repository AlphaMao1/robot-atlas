# 机器人图谱｜当前内容计划

更新：2026-10-18，Asia/Shanghai。状态：3D产品已接受；视频提纲 v5 待用户确认。

本仓库是当前内容计划与提纲的交接位置。保留[原 Drive v4](https://docs.google.com/document/d/1oY0gtgcOegYgQkSiX40ykXeOL-Pz7Ra6m3483yczork/edit)；本次在 v4 主干上调整操作提示，不把提纲当成定稿。此前本地计划保留在 [2026-10-18 历史备份](../docs/history/2026-10-18_content-before-v5/content_plan.md)。

## 内容目标

面向关注机器人、希望看懂公司业务和技术差异的人。开场先回答“这些公司在机器人上具体做什么”，再通过手的技术路线、对应公司和移动形态，把公司名字与实际能力连起来。个人作品分享，非商单，可实名。

当前成品为完整3D图谱：身体、公司网络和公司资料联动。153家是收录的产业相关公司与主体，覆盖整机、零部件、软件、数据和应用；数量可作一句背景，讲解重点放在业务和路线。

## 本轮已明确的表达与顺序

用户自己边操作边讲，只需一页操作提词卡；详见 [talking_outline_v5.md](talking_outline_v5.md)。保留 v4 主干：公司做什么 → 手部路线切换，穿插公司卡 → 脚与移动的四种形态 → 快速带过大脑与控制、感知 → 回到图谱的阅读用法。

手部是主要演示，按动画讲传力方式；公司卡挑一两个业务细节展开，因时机器人、帕西尼二选一或自然接续。移动形态演示双足、轮式、轮足、固定双臂人形；逐际动力用于双足/轮足与运动控制的公司例子。大脑与控制、感知用功能和反馈关系收尾。

提纲不设硬时长，不逐字写旁白，不追加关节主例子，不制作视频。公司资料讲“一句话做什么、怎么做、连接哪项能力”，成立年份与融资留给有兴趣的观众自己查阅。

## 当前资产与事实依据

- 根目录运行当前3D版本；技术入口与名称以 data.js、src/topics.js 为准，公司信息以 data.js 和 content/data/company-network.json 为准。
- 因时机器人：微型直线驱动器与连杆式灵巧手；帕西尼：多连杆灵巧手与多维触觉；逐际动力：双足、轮足等平台及运动控制。
- 模型演示帮助理解技术原理，公司卡帮助理解业务；公司跨多个能力入口时，沿现有资料讲清其能力连接。
- 旧 recording_plan.md 保留历史参考，顶部已标注本次由 v5 提纲接续。当前没有新录屏、配音或成片。

## 版本与交接

current_outline_path：content/talking_outline_v5.md。current_outline_version：v5。outline_status：操作提纲，待用户确认。current_script_url：[原 Drive v4](https://docs.google.com/document/d/1oY0gtgcOegYgQkSiX40ykXeOL-Pz7Ra6m3483yczork/edit)。current_script_version：v4（原稿保留）。recording_status：本轮未录制。publish_status：本轮未发布视频。

用户已授权将整个项目发布到 GitHub，内容稿随仓库交接；仓库发布由项目主任务执行。本次内容更新仅写当前计划、v5提词卡、旧录屏清单顶部提示和对应备份；没有代替用户将提纲标记为已确认录制稿。
