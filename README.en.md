# Robot Atlas

[简体中文](README.md) | **English**

**Live Interactive Atlas**: <https://alphamao1.github.io/robot-atlas/>

An interactive 2D technical-route and company lineage map for robotics and embodied AI — covering **153 companies and organizations**, **27 technology themes**, and **350 company-to-technology links** with zero frontend build dependencies.

![Robot Atlas Overview](content/assets/v8.2-system.png)

## Run Locally

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/`. No Node build step required.

## Verification

```bash
node --check app.js
node --check draw.js
node --check robot.mjs
node geometry-regression.mjs
```

## Repository Structure

- `index.html`, `style.css`, `app.js`, `draw.js`, `data.js`, `robot.mjs`, `logos.js` — Standalone interactive web application
- `kit/` & `logos/` — Rendering primitives and organization badges
- `content/data/` — Structured company cards, dossiers, and technology link tables
- `content/assets/` — System preview assets

## Credits & License

Visual inspiration draws from [Robot Overflow](https://xiaotong.me/RobotOverflow/) and [wheresryan22/anatomy](https://github.com/wheresryan22/anatomy). Source citations remain attached to each company dossier; technical links do not imply confirmed commercial supply relationships.

Companion interactive exhibit to **[AlphaMao-technology-mapping](https://github.com/AlphaMao1/AlphaMao-technology-mapping/blob/main/README.en.md)** · More systems at [github.com/AlphaMao1](https://github.com/AlphaMao1) · Released under the [MIT License](LICENSE).
