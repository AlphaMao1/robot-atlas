# Robot Atlas · 完整 3D 版

浅色机械插画风格的三维机器人图谱。以机器人与公司网络双向探索产业，现有 **153 家公司、27 个技术主题、339 条技术关联、20 条公司关系**。111 家公司已关联真实 Logo 或官方图标。

3D 版分支：[codex/full-3d-atlas](https://github.com/AlphaMao1/robot-atlas/tree/codex/full-3d-atlas)。基线 `83eac685ae271ce8e280d4fac1efe1994769ba15`；原二维版保留在 `main`。仓库沿用私有权限。

![当前 3D 图谱界面](screenshots/detail-polish-overview.png)

界面参考 Bartosz Ciechanowski 的机械插画：统一浅灰底、平面操作控件、文字导航和公司注释列表。机器人与技术动画保留原有结构。

## 运行

```powershell
python -m http.server 8803 --bind 127.0.0.1
```

打开 http://127.0.0.1:8803/ 。无依赖安装步骤，Three.js 与模型均保存在本仓库。需支持 WebGL 的浏览器。

## 使用

- 拖动旋转视角、滚轮缩放。首页热点和顶部技术入口均可进入部位。
- 看内部、展开与播放互相独立；计算和能源展示硬件与通路，软件展示控制和训练过程。整机厂商保持完整机器人。
- 旋转执行支持谐波/行星两类机构及髋、膝、肘位置；可输入一整圈核对输出角度。
- 四类手部、四类移动/作业形态、感知和胸腔模块接回原有几何及动作。
- 软件主题展示信息流与任务示意，并不对应可拆卸实体硬件。
- 自动演示可暂停、变速；打开公司档案会暂停，关闭后恢复此前播放状态。
- 点公司 Logo 看业务和合作关系，同时高亮机器人上的关联部位。点部位查看对应公司。
- 支持公司名/股票代码/技术搜索、上市相关筛选、最多3家公司业务比较；公司全景可缩放和拖动。
- 同一整机保留选中的移动形态与右手路线；轮式与轮足通过轮转及地面移动表达运动。

模型是通用原理可视化，采用原项目程序化三维参数及结构参考，不是某家公司产品的制造 CAD。公司档案沿用原研究快照、时点和来源，未更新行情或重新核验全部公司。

## 代码与资料

| 路径 | 用途 |
|---|---|
| `src/network-view.js` | 公司网络与技术关系交互 |
| `src/assembly.js` | 保留配置的整机、轮式/轮足/固定形态 |
| `src/scene.js` | 场景、镜头、切换、装机与播放状态 |
| `src/geometry.js` | 原始实体恢复、姿态插值、分层装配 |
| `src/actuator.js` / `src/linear.js` | 旋转与直线执行机构 |
| `src/flow.js` | 智能、控制、学习的信息流 |
| `src/app-ui.js` / `src/atlas.css` | 导航、资料弹窗与响应式界面 |
| `src/topics.js` | 27 主题与 8 入口对应关系 |
| `robot.mjs` / `kit/` | 原项目程序化几何源与关节变换 |
| `tools/build-3d.mjs` | 在 SVG 投影前提取三维实体，重新生成资源 |
| `assets/3d/` | 本地三维参数与姿态采样，不是渲染图片 |
| `data.js` / `logos.js` / `content/data/` | 原公司数据、标志和完整研究档案 |
| `docs/3d/verification.md` | 本版实际检查结果与取舍 |
| `docs/history/` | 历史二维版说明 |

## 验证与重建

```powershell
node tools/verify-network.mjs
node tools/verify-scene-transition.mjs
node tools/verify-3d.mjs
node geometry-regression.mjs
# 仅修改原始程序化几何后需要重建资源：
node tools/build-3d.mjs
```

接手先读 `handoff.current.md`。视频使用 [v5 操作提词卡](content/talking_outline_v5.md)，沿用公司→手→移动形态→大脑与控制/感知的主干，由用户边操作边讲，待用户确认后录制。

## 参考与第三方资源

原项目参考 [Robot Overflow](https://xiaotong.me/RobotOverflow/) 与 [Anatomy](https://github.com/wheresryan22/anatomy)。本版界面参考 [Mechanical Watch](https://ciechanow.ski/mechanical-watch/) 的浅色机械插画和图旁控件，自行实现界面代码。Three.js 许可证保存在 `src/vendor/LICENSE-three.txt`；公司 Logo 来源见 `docs/3d/logo-audit.md`。
