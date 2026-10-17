# Robot Atlas · 机器人技术与公司图谱

当前产品：**v8.2 自动演示版**。浅色 Anatomy 风格的二维交互图谱，按部位、技术路线、公司卡与完整档案逐层阅读。收录153家公司与主体、27项技术主题、350条公司技术关联。

## 立即运行

下载或克隆本仓库后，在根目录运行：

```bash
python3 -m http.server 8000 --bind 127.0.0.1
# Windows 也可使用 python -m http.server 8000 --bind 127.0.0.1
```

打开 http://127.0.0.1:8000/ 。无前端依赖安装步骤；首次加载等待预热结束。自动动画可暂停/继续，不支持拖动关节。整机厂商是独立静态整机入口；移动与作业形态含双足、轮式、轮足和固定机械臂。

![当前整机厂商入口](content/assets/v8.2-system.png)

## 接手入口

- **产品继续修改**：先读 [当前交接](handoff.current.md)、[Agent约定](AGENTS.md)、[v8.2行为说明](AUTOPLAY_UPDATE.md)。视觉已由用户确定，修交互或数据时保留画风。
- **小红书内容**：读 [当前内容计划](content/content_plan.md)、[录屏准备](content/recording_plan.md)、[脚本规范](content/workflow/xhs-content-forge/references/video-script-standard.md)。目前完成路线与大纲，尚未形成已确认脚本。
- **公司与研究**：[当前导航](content/data/runtime_navigation.json)、[153家公司卡](content/data/company_cards.json)、[公司详细内容](content/data/company_details.json)、[完整资料](content/data/full_company_dossiers.json)、[公司技术关联](content/data/company_topic_links.json)。
- **可直接转发给 Opus / 其他 Agent**：[接手提示词](docs/AGENT_PROMPT.md)。

## 如何把修改交回来

GitHub 是本次迁移后的项目交接入口。Agent 在有访问权限的仓库连接或 checkout 中读取文件，在任务分支修改，返回分支/commit或PR链接，以及变更说明、实际检查和待复测项。无写权限时返回基于明确commit的patch；不要只回另一个不明确版本的ZIP。

这是一份私有仓库；接手Agent需要通过用户已有GitHub连接获得该仓库访问权限。私有链接本身不授予权限。未启用GitHub Pages，仓库链接不是公开在线演示地址。

## 目录

| 目录/文件 | 作用 |
|---|---|
| 根目录JS、CSS、HTML，kit/、logos/ | 可直接运行的完整产品 |
| content/ | 当前内容计划、录屏准备、资料与规范模板 |
| docs/verification/ | 已完成的产品检查记录；按日期/版本阅读 |
| docs/history/ | v8.1旧交付说明，拖动/爆炸图等已被v8.2替代 |
| handoff.current.md | 当前任务、锁定决定、后续工作 |

## 验证

```bash
node --check app.js
node --check draw.js
node --check robot.mjs
node geometry-regression.mjs
```

浏览器运行页面后，在开发控制台执行：

```js
import('./autoplay-regression.mjs').then(m => m.runAutoplayChecks())
```

本次迁移保持产品代码字节不变，源文件SHA256见docs/verification/runtime-source-sha256.json。历史桌面浏览器测试不等于实际手机性能测量。

## 来源与版本

内容最早参考 [Robot Overflow](https://xiaotong.me/RobotOverflow/)，视觉参考 [wheresryan22/anatomy](https://github.com/wheresryan22/anatomy)。公司资料的来源保留在档案；技术关联不自动代表供应关系。素材与第三方代码原有权利不因保存到仓库而改变。

原 [Drive内容工作区](https://drive.google.com/drive/folders/1aWlEzBlxYVUY7I3XYwwdK0O-JUV5Uzw8) 与规范原Doc保留，当前项目内容以本仓库文件为接续基线。
