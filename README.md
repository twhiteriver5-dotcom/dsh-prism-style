<div align="center">

<img src="./lib/prism-mark.svg" width="96" height="96" alt="DeepSeek Prism 3D Logo" />

# DeepSeek Prism · 黑曜棱镜 (`dsh-prism-style`)

**面向 DeepSeek Harness (`dsh`) Web / Desktop 的原生光学界面、动态星尘 HUD 与 7 宠像素舞台插件**

[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-%3E%3D0.2.2--rc.3-4d6bfe?style=flat-square)](https://github.com/deepseek-ai/deepseek-harness)
[![Based on obsidian-prism](https://img.shields.io/badge/原项目-RMvdesi%2Fobsidian--prism-a855f7?style=flat-square&logo=github)](https://github.com/RMvdesi/obsidian-prism)
[![Zero Dependencies](https://img.shields.io/badge/runtime%20deps-0-46c88a?style=flat-square)](#核心架构与安全保障)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D22-5cc6fc?style=flat-square)](https://nodejs.org/)
[![License: GPL-3.0](https://img.shields.io/badge/License-GPL--3.0-9b72cb?style=flat-square)](./LICENSE)

[原项目声明](#原项目声明) · [功能亮点](#-核心功能亮点) · [实机截图](#-实机效果预览) · [6 幕宣传动画](#-交互式-6-幕宣传动画) · [安装方式](#-安装到-deepseek-harness) · [本地预览](#-本地预览与调试) · [致谢与协议](#-开源协议与致谢)

</div>

---

> [!IMPORTANT]
> ### 原项目声明
> 本项目基于开源项目 **[RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism)**（`https://github.com/RMvdesi/obsidian-prism`，GPL-3.0 协议）移植与二次开发而来，专为 **DeepSeek Harness (`dsh`)** 进行了原生 Cordis 插件化适配与定制扩展。
>
> - **源自原项目 `RMvdesi/obsidian-prism`**：黑曜棱镜光学视觉语言、2D 波动方程字符波纹矩阵与 32% 底部呼吸地平线极光引擎、22 颗黄金比星尘推理滑块核心视觉与物理、像素伙伴核心骨架与互动剧场（Claude 蟹 / Clawd、Gemini 小紫猫、GPT 白龙、3 只迷你蟹与选角舞台）。
> - **面向 DeepSeek Harness 的适配与原创扩展**：DeepSeek Harness 原生 Cordis 双端架构与 `Host Bridge` 实时数据桥接、3D 官方蓝鲸图标与流光 `Prism` 徽章、原创 DeepSeek 蓝鲸像素伙伴「鲸宝 Deepy」、3.2s `deepseek` 矢量启明动画、输入框 72px 悬停极光环与停止按钮极光环、顶栏历史检索浮窗及 `Boot Safety` 防卡死守卫。
>
> 完整归属说明请参见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)，请优先前往原项目仓库给予 Star 支持：👉 https://github.com/RMvdesi/obsidian-prism

<p align="center">
  <img src="./docs/images/hero-lockup.png" alt="DeepSeek Prism 终幕锁标" width="100%" />
</p>

## ✨ 项目简介

**DeepSeek Prism（黑曜棱镜）** 是基于开源原项目 **[RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism)** 移植并面向 **DeepSeek Harness (`dsh`)** 深度定制的原生 Cordis 外观与交互增强插件。

插件全程**零外部运行时依赖、零 `innerHTML` / `eval` 注入**，通过原生 `--dsw-*` 语义令牌、Cordis Host Bridge 实时会话数据桥接与防启动卡死守卫，将黑曜光学场域、紫域星尘推理滑块与 7 位交互像素伙伴平滑融入 DeepSeek Harness。

---

## 🌟 核心功能亮点

| 模块 | 核心特性说明 |
| :--- | :--- |
| **3D 品牌标识与流光 `Prism` 徽章** | 侧栏与空白会话 Hero 升级为 **3D 实体挤出 DeepSeek 官方蓝鲸图标**，并保留官方 `deepseek` 矢量字标，将右侧铭牌替换为 7 秒动态流光 **`Prism`** 极光胶囊徽章。 |
| **启明启动动画（Horizon Awakening）** | 每次新会话首次启动播放精致的 **3.2s 慢镜光学启明入场**（光谱地平线射线 + 3D 蓝鲸镜面扫光 + 官方 `deepseek` 矢量字标 + 棱镜进度丝），点击或按 `Esc` / `Space` / `Enter` 可即时跳过，并支持在设置中开关。 |
| **字符波纹矩阵 × 32% 呼吸地平线极光** | 完整移植原版 `0-9a-zA-Z` 2D 波动方程字符背景（点击/悬停/发送触发涟漪）与 32% 底部 WebGL2 流体极光 + 透视半调星点（支持经典/霓虹色域、流式涌浪、完成潮汐与**空闲 0fps 零耗休眠**）。 |
| **悬停输入极光环 & Stop 旋转光环** | 鼠标靠近输入框 **72px** 自动点亮 6s 旋转棱镜光环（`dp-hover-aura`）；代理流式生成期间，停止按钮自动切换为 1.35s 高速旋转极光环（`dp-stop-aura`），搭配新到 Markdown 块的**水墨淡入动效（Ink-Fade）**。 |
| **紫域星尘推理浮窗（Host Bridge 实时桥接）** | 直接桥接 DeepSeek Harness 真实 `ModelDirectory` 推理档位；点击底栏档位胶囊向上展开 **22 颗黄金比发光星尘**的紫域胶囊滑条，连续拖拽至 **`Extra`** 触发紫色外晕与文字微光脉冲。 |
| **实时上下文液面试管** | 直接订阅当前会话的 `contextPressure` 与 `contextBreakdown` 投影，在玻璃试管中以实时水波显示上下文水位，点击查看 `系统与工具 / 工具结果 / 对话消息` 切片拆分。 |
| **7 位交互像素伙伴舞台** | 驻留在输入框顶沿：**DeepSeek 原创蓝鲸「鲸宝 Deepy」**（带水柱喷泉与 5 连点彩虹喷水）+ 与 Obsidian Prism 像素级一致的 **Claude 蟹 (Clawd)、Gemini 小紫猫（全息棱彩猫）、GPT 白龙、3 只迷你蟹（牛仔/墨镜/巫师）**；支持 5 段戳戳、长按轻抚、拖拽抛掷、**7 层叠叠乐**、右键甜甜圈 / Alt+左键热咖啡投喂及设置中心 **16:9 像素酒馆选角舞台**。 |
| **四套光学配色 & 顶栏历史检索** | 内置 **深空黑曜 (`obsidian`) · 暖炭玄岩 (`warm`) · 白昼冷晶 (`crystal`) · 暖白画册 (`alabaster`)** 四套深浅主题、五档强调色与三档圆角；顶栏集成常驻 **「历史对话」** 搜索浮窗，不遮挡宿主原生右侧导轨。 |

---

## 📸 实机效果预览

### 1. 插件实机运行效果（3D 蓝鲸 × 流光 `Prism` 徽章 · 7 位像素伙伴 · 旋转极光边框 · 星尘推理浮窗 · 实时液面试管）

<p align="center">
  <img src="./docs/images/live-plugin-preview.png" alt="DeepSeek Prism 插件实机运行截图" width="88%" />
</p>

### 2. 光学交互 HUD 特写（悬停 6s 极光环 · Stop 1.35s 极光环 · 22 颗星尘 `Extra` 推理滑块 · 实时液面切片）

<p align="center">
  <img src="./docs/images/hud-closeup.png" alt="DeepSeek Prism 精密 HUD 与星尘滑块特写" width="100%" />
</p>

---

## 🎬 交互式 6 幕宣传动画

本仓库内置一套 **16:9（29 秒 · 6 幕制）零依赖电影级交互宣传动画**，位于 [`promo/`](./promo/) 目录，完整呈现启明入场、光学场域、星尘 HUD、7 宠像素酒馆剧场、四套配色切换与终幕锁标（附带 Web Audio 光学合成音效与全屏快捷键，可直接用于项目展示或录屏导出）。

```bash
# 本地运行宣传动画预览（自动监听 http://127.0.0.1:4175）
npm run promo
```

也可直接双击离线打开 [`promo/index.html`](./promo/index.html)，或启用仓库中的 [GitHub Pages 工作流](./.github/workflows/pages.yml) 一键在线部署展示。

---

## 🚀 安装到 DeepSeek Harness

> 环境要求：DeepSeek Harness `>= 0.2.2-rc.3`，Node.js `>= 22.0.0`。插件已预构建 `lib/` 且**零外部依赖**，无需联网安装三方包。

### 方式一：通过 GitHub 仓库直接安装（推荐）

直接使用 `dsh` CLI 从本仓库安装：

```bash
dsh plugin --profile web add https://github.com/twhiteriver5-dotcom/dsh-prism-style
# 重启 Web 或桌面端生效
dsh web
```

### 方式二：打包离线 `.tgz` 插件包安装（最稳定）

```bash
# 1. 克隆仓库并打包生成精简离线包 dist/dsh-prism-style-1.0.0.tgz
git clone https://github.com/twhiteriver5-dotcom/dsh-prism-style.git
cd dsh-prism-style
npm run pack:plugin

# 2. 直接安装到 DeepSeek Harness 的 web profile
dsh plugin --profile web add ./dist/dsh-prism-style-1.0.0.tgz
# 若未全局安装 dsh，也可通过 npx：
# npx @deepseek-ai/dsh plugin --profile web add ./dist/dsh-prism-style-1.0.0.tgz

# 3. 重启 DeepSeek Harness Web / Desktop
dsh web
```

### 方式三：一键安装脚本

```bash
# 自动校验并打包，若本机已安装 dsh 会自动挂载至 web profile
npm run install:dsh

# 如需通过 npx 或开发软链模式安装：
node scripts/install-dsh.mjs --npx --profile web
node scripts/install-dsh.mjs --link --profile web
```

### 方式四：DeepSeek Harness 图形界面安装

1. 运行 `npm run pack:plugin` 生成 `dist/dsh-prism-style-1.0.0.tgz`（或直接从 GitHub Releases 下载）。
2. 打开 DeepSeek Harness → **Settings（设置）→ Plugins（插件）→ Add plugin**。
3. 选择本地 `.tgz` 路径或填入本仓库地址，应用并刷新页面即可。

### 卸载插件

```bash
npm run uninstall:dsh
# 或手动执行：
dsh plugin --profile web remove dsh-prism-style
```

---

## 🧪 本地预览与调试

无需提前安装 `dsh`，即可在本机浏览器体验完整插件交互与宣传动画：

```bash
# 1. 启动插件本地交互预览台（模拟真实 DSH Cordis 会话与模型目录桥接）
npm run preview
# 访问插件实机预览：http://127.0.0.1:4173/
# 访问 6 幕宣传动画：http://127.0.0.1:4173/promo/

# 2. 单独启动宣传动画服务（http://127.0.0.1:4175/）
npm run promo

# 3. 运行全量自动化测试与打包完整性校验
npm test
npm run verify
```

---

## 📦 独立可复用组件包

除了完整的 DeepSeek Harness 插件外，仓库中的 [`components/`](./components/) 目录还将两个高频视觉组件拆分为**零依赖独立组件包**，可直接复用到任意 Web / Electron 项目中：

- **[`components/effort-slider/`](./components/effort-slider/)** — 紫域星尘能量推理等级滑块（22 颗黄金比星尘、迟滞分档与无过冲制动物理，双击 `index.html` 即可离线体验）
- **[`components/boot-intro/`](./components/boot-intro/)** — 黑曜棱镜启明独立启动动画包（~1.35s 正常 / 3.2s 慢放、四套配色令牌、点击即时跳过）

---

## ⌨️ 常用快捷键与桌宠彩蛋

- **`Ctrl + Shift + P`**（macOS: `Cmd + Shift + P`）：随时呼出 / 关闭「黑曜棱镜设置」双栏中心
- **顶栏「历史对话」**：关键词搜索当前会话所有提问轮次并平滑定位
- **像素伙伴互动**：
  - 左键单击 / 连续戳戳触发 5 段表情反应；**连点 DeepSeek 蓝鲸 5 次**解锁彩虹极光喷水
  - 长按轻抚；拖拽任意伙伴抛掷或**互相叠成 7 层高塔**
  - **右键点击**投喂甜甜圈，**`Alt + 左键`** 投喂热咖啡
  - 叠塔状态下**连点小紫猫 4 次**解锁全息棱彩猫形态

---

## 🛡️ 核心架构与安全保障

- **Boot Safety 防卡死守卫**：启动时延迟至 DSH 窗口 Shell 挂载后再启用观察器；自动过滤插件自身 UI 变更并内置 2 秒 240 次刷新熔断，杜绝插件加载卡在 `Loading plugins…` 的风险。
- **零 `innerHTML` / `eval`**：客户端包、宣传动画与独立组件全部采用安全 DOM API 构造，自动化测试强制校验。
- **宿主半边安全加固**：`/api/dsh-prism-style/*` 仅注册于 Cordis `webServer`，校验 `sec-fetch-site` 与受信桌面源（`dsh-app://`）防 CSRF，并对任何外连请求执行私网 / 云元数据 SSRF 拦截。

---

## 📁 仓库目录结构

```text
dsh-prism-style/
├── lib/                        # 预构建的 DeepSeek Harness Cordis 插件运行时
│   ├── client.js               # Web 客户端入口（window.__ModuleLoader__ 契约）
│   ├── host/index.js           # Node 宿主入口（配置持久化、CSRF & SSRF 守卫）
│   └── prism-mark.svg          # 3D 官方 DeepSeek 蓝鲸矢量图标
├── locale/                     # 中英文插件市场元数据（zh/en JSON & YAML）
├── docs/
│   ├── DETAIL.md               # 插件市场详情说明
│   └── images/                 # 实机预览与 HUD 高清截图
├── preview/                    # 无需 dsh 的本地交互预览台
├── promo/                      # 6 幕 29 秒电影级交互宣传动画（支持 GitHub Pages）
├── components/                 # 可单独复用的星尘滑块与启明动画独立包
├── scripts/                    # 预览、宣传片、打包 .tgz 与一键安装脚本
├── test/                       # Node 内置测试套件（清单、装载、安全、打包净度）
├── .github/                    # GitHub Actions CI / Pages 工作流与中文 Issue 模板
├── cordis.patch.yml            # DSH web roster 自动挂载补丁
├── skin.json                   # 皮肤元数据
├── package.json                # DSH 插件清单
├── THIRD_PARTY_NOTICES.md      # 上游归属与商标说明
└── LICENSE                     # GPL-3.0 开源协议
```

---

## 📄 开源协议与致谢

- **原项目仓库**：https://github.com/RMvdesi/obsidian-prism （**Obsidian Prism**，作者 RMvdesi，协议 GPL-3.0）—— 本项目的黑曜棱镜光学视觉体系、背景字符波纹与 32% 呼吸地平线极光引擎、22 颗星尘推理滑块及非蓝鲸像素伙伴骨架（Claude 蟹、Gemini 猫、GPT 白龙、三只迷你蟹）均源自该原项目，谨此诚挚致谢！
- 本项目遵循上游协议，同样以 **[GNU General Public License v3.0 (GPL-3.0)](./LICENSE)** 开源发布；详细归属与商标说明见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。
- DeepSeek 蓝鲸图形与 `deepseek` 字标版权与商标归 DeepSeek 官方所有，本项目为社区第三方外观插件，非 DeepSeek 官方出品。
