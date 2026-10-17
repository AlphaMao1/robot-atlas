# 转发给 Opus 或其他 Agent

## Requirement
请接手这个项目：https://github.com/AlphaMao1/robot-atlas 。先读README.md、AGENTS.md和handoff.current.md，再按我这次给你的具体任务工作。默认待办是按content/content_plan.md写小红书完整脚本；如果我另有产品修改要求，只修改对应范围。

## Background
机器人图谱已经做到v8.2自动演示版，153家公司、27技术主题，视觉已确定。根目录可用python3 -m http.server 8000运行。不要恢复旧版拖关节或整机爆炸，不重新设计画风。

小红书主线是公司很多→用身体部位理解技术路线→找到对应公司，以手部作例子。内容计划、研究、录屏准备和新脚本规范都在content/。规范中的机器人示例含过时功能，事实以本仓库v8.2为准。

你不能访问用户本机D盘、localhost或未提供的工具。请通过已授权GitHub连接读取私有仓库并克隆/下载；本仓库已包含必需素材，不必依赖Drive枚举。

## Expected feedback format
从当前main开始任务分支，返回分支名、commit或PR链接，说明改了什么、怎样验证、还有哪些需用户复测。没有写权限时返回明确基线commit与patch。不要只交一个无法定位版本的ZIP。

写脚本时按六章Doc/十二列分镜要求交付，仓库保留脚本与当前计划链接；状态为草稿/待审，Alain确认后才录制/剪辑。产品修改时保留画风，交实际检查记录。
