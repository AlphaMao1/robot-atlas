# Robot Atlas · 机器人技术与公司图谱

[English](README.md) | **简体中文**

**在线交互浏览**：<https://alphamao1.github.io/robot-atlas/>

浅色 Anatomy 风格的二维交互式机器人产业图谱，按机械部位、技术路线、公司卡与完整档案逐层展开。收录 **153 家公司与机构**、**27 项技术主题**与 **350 条公司-技术关联**，零前端构建依赖。

![机器人技术与公司图谱预览](content/assets/v8.2-system.png)

## 本地运行

```bash
python -m http.server 8000 --bind 127.0.0.1
```

打开 `http://127.0.0.1:8000/` 即可浏览，无需前端打包编译。

## 回归检查

```bash
node --check app.js
node --check draw.js
node --check robot.mjs
node geometry-regression.mjs
```

## 目录说明

- 根目录 `index.html`、`app.js`、`draw.js`、`data.js`、`robot.mjs`、`kit/`、`logos/` — 可直接运行的完整交互网页应用
- `content/data/` — 153 家公司卡片、详细档案与技术主题关联数据
- `content/assets/` — 展示预览图

## 来源与开源协议

内容灵感参考 [Robot Overflow](https://xiaotong.me/RobotOverflow/)，视觉参考 [wheresryan22/anatomy](https://github.com/wheresryan22/anatomy)。公司资料来源保留在档案数据中；技术关联不自动代表商业供应关系。

配套开源技术图谱方法论引擎见 **[AlphaMao-technology-mapping](https://github.com/AlphaMao1/AlphaMao-technology-mapping/blob/main/README.zh-CN.md)** · 更多项目见 [github.com/AlphaMao1](https://github.com/AlphaMao1) · [MIT License](LICENSE)。
