# ⛵ 大航海时代：沧海传奇 (Uncharted Waters: Legend of the Seven Seas)

> 一款纯 HTML5 / Canvas / 原生 JavaScript 打造的经典大航海时代风格策略航海 RPG 游戏。零依赖、零构建、浏览器打开即玩！

🎮 **[立即在线游玩 / Play Online](https://dannychou120.github.io/uncharted-waters-seven-seas/)**

---

## 🖼️ 游戏实机截图

| 🗺️ 羊皮纸世界海图、战争迷雾与主线追踪 | 📐 造船厂实时可视化舰船蓝图与改造台 |
| :---: | :---: |
| ![世界海图与航行](screenshots/sea-map.jpg) | ![造船厂可视化改造](screenshots/shipyard-blueprint.jpg) |

![HTML5](https://img.shields.io/badge/HTML5-Canvas-E34F26?logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla%20ES6-F7DF1E?logo=javascript&logoColor=black)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-34D399)
![License](https://img.shields.io/badge/License-MIT-blue)

---

## ✨ 游戏特色

- **🗺️ 复古羊皮纸旧世界海图 & 战争迷雾**
  - 跨越 **6 大海域**（地中海、北海、非洲海域、印度洋、东南亚、东亚海域）与 **24 座历史名港**（里斯本、威尼斯、阿姆斯特丹、开普敦、卡利卡特、马六甲、泉州、杭州、长崎等）。
  - 动态风向与风速、热带风暴与无风带、实时航迹尾流、可交互世界小地图。
- **📜 六大海域史诗主线战役 & 分支剧情抉择**
  - 每片海域均由一位传奇宿敌霸主盘踞（西班牙无敌提督巴尔德斯、北海克利福德、好望角血帆卡里姆、印度洋伍丁、马六甲库恩、东海黑龙舰队）。
  - 触发带角色头像与多分支选择的剧情对话，你的每次抉择都会影响奖励与世界格局。
- **⚔️ 深度策略海战 & Boss 蓄力必杀反制**
  - 支持 **侧舷齐射 / 葡萄弹杀伤水手 / 侧舷规避 (-70% 减伤反击) / 抢占上风逼近 / 接舷白刃战 / 紧急抢修**。
  - 海域霸主每 3 回合会蓄力释放专属必杀技并弹出红色致命预警，需抓住时机规避反击，击败后夺取该海域「霸者之证」。
- **📐 可视化造船厂蓝图改造台**
  - 6 种经典舰船（轻型卡拉维尔、荷兰福禄特商船、卡拉克大帆船、西班牙盖伦舰、**东亚郑和宝船**、皇家无敌战列舰），最多编组 5 艘舰队。
  - 实时动态舰船蓝图模型 + 5 项彩色性能进度条；升级**船体装甲 / 风帆索具 / 火炮甲板 / 货舱扩容（Lv.1–5）**及更换**涂装与船首像**都会实时反映在船体模型上。
- **⚖️ 远洋跑商、流行热潮、限时悬赏与海上奇遇**
  - 25 种历史特产商品，运距越远差价越高，动态爆发全服「流行热潮」。
  - 同业公会限时商运/海盗通缉令、12 处世界地理大发现、7 位可招募传奇航海士、随机海上抉择事件与月度薪资/商业占有率博弈。
- **🔊 纯 Web Audio API 合成音效 & 本地自动存档**
  - 无需外部音频素材，内置入港钟声、金币清响、火炮轰鸣、发现号角与 `localStorage` 自动存档。

---

## 🎮 操作说明

| 操作 | 说明 |
| :--- | :--- |
| **左键点击海面 / 港口** | 设定航线自动巡航 / 自动靠港 |
| **`WASD` / 方向键** | 手动操舵航行 |
| **鼠标左键拖拽 / 滚轮** | 平移海图 / 缩放视野 |
| **空格键 (`Space`)** | 靠近港口时快速入港 |
| **顶部 `⏸ / 1x / 2x / 4x`** | 暂停或加速航海时间 |

---

## 🚀 快速运行

### 在线游玩（推荐）
直接访问 GitHub Pages 在线地址即可在电脑或平板浏览器中畅玩：
👉 **https://dannychou120.github.io/uncharted-waters-seven-seas/**

### 本地运行
无需安装 Node.js 或任何构建工具：
```bash
git clone https://github.com/dannychou120/uncharted-waters-seven-seas.git
```
直接用 Chrome / Edge / Safari 打开根目录下的 `index.html` 即可开始航行。

---

## 📁 项目结构

```text
├── index.html         # 游戏主界面与 HUD / 弹窗结构
├── styles.css         # 复古大航海木质鎏金主题样式
├── data.js            # 6 大海域、24 港口、25 商品、6 船型、7 航海士与奇观数据
├── story.js           # 6 章主线剧情、霸主 Boss 技能与海上随机抉择事件
├── engine.js          # 航海物理、战争迷雾、贸易经济、悬赏与海战核心引擎
├── renderer.js        # 羊皮纸世界海图与小地图 Canvas 渲染器
├── shipRenderer.js    # 造船厂实时动态船体蓝图与改造可视化渲染器
├── audio.js           # Web Audio API 零素材合成音效模块
└── ui.js              # 交互控制、港口设施与主循环调度
```

---

## 📄 License

本项目采用 [MIT License](LICENSE) 开源，欢迎 Fork、Star 与二次创作！
