# 当前交接 · 2026-10-17

## Current Objective
保持v8.2已定视觉与功能，转入机器人图谱小红书内容制作。当前已整理约50秒路线、大纲和录屏准备，下一步写完整脚本。其他Agent也可按用户后续指令修产品。

## Working Surface
本GitHub仓库根目录就是可运行页面；content/保存可携带的研究与内容工作区。无需访问原本机路径或Drive下载才能运行。

## Source Of Truth
confirmed：根目录产品、AUTOPLAY_UPDATE.md、content/content_plan.md和脚本规范；计划中的标题和50秒结构是策划建议，尚未成为用户确认稿。

## Current State
153家公司、27技术主题、350公司技术关联、9导航入口；整机集合58家加3家配套公司。内容有大纲与R01–R07录屏准备，没有正式脚本、配音、录屏和成片。

## Locked Decisions
保留浅色Anatomy风格；自动动画、可暂停；无拖关节、无整机爆炸；整机厂商独立；以技术路线为核心，型号非重点；主界面不反复强调依据边界。内容为非商单个人作品。

## Pending Inputs And Open Questions
公开在线访问入口尚未确定；本仓库私有，云端Agent需现有GitHub权限。无真机性能验收。完整脚本完成后交Alain确认。

## Important Paths
产品：index.html/app.js/robot.mjs/draw.js/data.js；当前计划：content/content_plan.md；录屏：content/recording_plan.md；资料：content/data/；规范：content/workflow/xhs-content-forge/references/video-script-standard.md。

## Skills And Tools To Load
仓库内规范是可携带副本；本机可用xhs-content-forge/writing-style-engine/screen-tutorial-video，但云端不得假设已安装。普通静态服务器与Node即可运行现有检查。

## Verification State
原产品检查记录在docs/verification/。本次GitHub迁移保持运行文件字节不变；迁移后的语法和几何检查结果见迁移回执。尚无成片检查。

## Next Safe Step
内容Agent：打开页面走手部→腱绳/连杆→公司卡→档案，按计划写50秒3x4脚本与十二列分镜。产品Agent：依用户新反馈修改必要文件并复测。

## Stop Conditions
不恢复拖动/爆炸，不重做已定视觉，不把153家写成全部整机厂，不擅自公开/部署/发布，不删除他人工作。没有用户新指令时不扩大到补全全部研究空缺。

## Startup Prompt
见docs/AGENT_PROMPT.md。返回任务分支、commit/PR或patch，附改动和验证，不仅返回ZIP。私有仓库无法读取时报告具体权限问题，不能凭旧聊天猜新版本。
