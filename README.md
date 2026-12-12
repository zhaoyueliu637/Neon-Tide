# NEON TIDE · 霓潮

**GPT-6.3 Astra High　×　约 5 轮对话　×　一个可以离线游玩的 3D 城市**

按项目发起人 Liu Zhaoyue 提供的创作记录，《霓潮》由 **GPT-6.3 Astra High** 在约五轮对话中生成。Liu Zhaoyue 提出玩法、视觉方向和每轮反馈。本仓库用于**作品展示与编程学习**，收录可直接运行的游戏、实机截图和可读源码。

[**下载单文件游戏**](https://github.com/zhaoyueliu637/Neon-Tide/raw/refs/heads/main/index.html)　·　[五轮创作记录](#iterations)　·　[源码导读](#source)　·　[English](#english)

![霓虹夜雨中的跑车，游戏内摄影模式实拍](screenshots/Coupe.jpg)

## 第一次进入城市

下载上面的 `index.html` 并保存到电脑，用桌面版 Chrome 或 Edge 打开。也可以在 GitHub 选择 **Code → Download ZIP**，解压后打开根目录的 `index.html`。游玩不需要安装 Node.js，也不需要启动服务器。请使用支持 WebGL 2 的浏览器并开启硬件加速。

选择「进入城市」，按 **V** 坐进驾驶舱，再按 **L** 看同一个街口从夜雨变成暮色。想从空中看清城市布局，按 **3** 切换飞船，按住空格上升。抵达海岸后可以打开摄影模式，拖动鼠标环绕取景。

| 操作 | 按键 |
| --- | --- |
| 移动、转向、刹车与倒车 | W A S D |
| 步行、跑车、飞船 | 1 / 2 / 3 |
| 使用附近载具、下车或乘坐摩天轮 | E |
| 加速或冲刺 | Shift |
| 跳跃、漂移或飞船上升 / 飞船下降 | 空格 / Q |
| 切换视角、换车漆、复位 | V / C / R |
| 环境、电台、静音开关 | L / O / B |
| 城市地图、夜班速递、脉冲挑战 | M / J / T |
| 摄影模式、保存照片、全屏 | P / G / F |
| 比赛与暂停菜单、操作指南 | Esc / H |

在设置中选择「极致」可以体验最高画质。如果帧率不稳定，可以先降低画质。远景建筑复用部分模型，车漆和玻璃使用环境贴图模拟周围街景。

<a id="iterations"></a>

## 五轮对话如何改变了这座城

下表按需求归纳创作过程，代码链接指向当前版本。轮次描述的是对话中的设计反馈，与 Git 提交次数无关。

| 轮次 | 创作要求 | 在游戏里验证 | 实现入口 |
| --- | --- | --- | --- |
| 01 | 在同一座赛博城市里步行、赛车和飞行 | 从街面切换到空中，再参加穿环挑战 | [移动与比赛](src/play.js) |
| 02 | 给玩家最高画质选项 | 在设置里比较不同画质下的街道倒影 | [渲染](src/core.js) |
| 03 | 丰富声音、地形与路边互动，精简界面 | 切换电台、使用街边载具、接夜班速递 | [音频](src/audio.js) · [载具](src/garage.js) · [任务](src/relay.js) |
| 04 | 让玩家选择环境 | 在同一位置切换夜雨、暮色、飞雪和白昼 | [环境切换](src/ui.js) |
| 05 | 改进车身曲面、驾驶舱、楼宇与街道小物 | 在摄影模式里靠近轮毂、店面和塔楼 | [跑车](src/coupe.js) · [座舱](src/cockpit.js) · [塔楼](src/towers.js) · [街道](src/streets.js) |

| 驾驶舱 · Cockpit | 高空飞行 · Flight |
| :---: | :---: |
| ![第一人称仪表](screenshots/Cockpit.jpg) | ![飞船](screenshots/Ship.jpg) |
| **海岸 · Coast** | **山路 · Ridge** |
| ![海岸摩天轮](screenshots/Coast.jpg) | ![山路](screenshots/Ridge.jpg) |
| **摩托 · Motorcycle** | **店铺 · Street details** |
| ![摩托](screenshots/moto.jpg) | ![街边商铺](screenshots/shops.jpg) |

<a id="source"></a>

## 从哪几行代码开始读

1. **一帧画面是怎样产生的？** 从 [run.js](src/run.js) 的 `frame()` 读起。它先更新运动，再处理座舱、城市、音频和界面，最后绘制画面。留意 `update()` 如何把较长的一帧拆成多个物理步长。
2. **轮胎为什么能看出弧度？** 在 [coupe.js](src/coupe.js) 找到 `wheelMesh()`，跟着 `profile` 这组截面坐标读到 [forms.js](src/forms.js) 的 `spin()`。逐圈连接顶点，就能把一条截面线变成轮胎表面。
3. **同一个路口为什么会呈现四种色调？** 从 [ui.js](src/ui.js) 的 `setEnvironment()` 开始，对照 [forms.js](src/forms.js) 的 `reflectCity()`，看看环境变化如何更新反射贴图。
4. **音乐如何跟上游戏节奏？** 对照 [audio.js](src/audio.js) 的 `scoreTick()` 和 `soundtrack()`，观察音符调度与逐帧音效如何分工。

### 本地构建

需要 Node.js 和 npm。在项目根目录运行以下命令。

```sh
npm ci
npm run build
```

[build.cjs](build.cjs) 按初始化顺序合并 `src/` 中共享作用域的 JavaScript 文件，使用 esbuild 打包 Three.js，再嵌入界面与样式。构建会覆盖根目录的 `index.html`。修改源码时请编辑 `src/`，其中的 `src/index.html` 是构建模板。

![极光飞雪环境实机画面](screenshots/Snow.jpg)

<a id="english"></a>

## English

A futuristic cyberpunk open-world game featuring neon-lit cities, street racing, spacecraft exploration, dynamic weather, and immersive 3D experiences. Built with Three.js and WebGL.

According to project creator **Liu Zhaoyue**, **GPT-6.3 Astra High** generated *Neon Tide* over **roughly five rounds of conversation**. Liu directed the gameplay and visual design, then refined the brief through feedback. This repository presents the playable result and its source for **demonstration and learning**.

[Download the standalone game](https://github.com/zhaoyueliu637/Neon-Tide/raw/refs/heads/main/index.html) and open the saved file in desktop Chrome or Edge with WebGL 2 enabled. The interface is in Chinese. Choose **进入城市** to explore, **街头竞速** to race or **空中穿环** to fly through rings. Press **1 / 2 / 3** to walk, drive or fly, **L** to change the environment and **H** for controls.

To study the implementation, start with the [frame loop](src/run.js), [vehicle geometry](src/coupe.js) and [audio sequencer](src/audio.js). To rebuild, run `npm ci` followed by `npm run build` in the repository root.

---

**Developed by Liu Zhaoyue and GPT-6.3 Astra**  
[Title screen · 游戏标题画面](screenshots/NeonTide.jpg)

Three.js is distributed under the [MIT License](THREE-LICENSE.txt). Its notice is also embedded in the standalone game.

