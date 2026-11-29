# DeepSeek Prism (`dsh-prism-style`) — 6 幕电影级宣传动画

专为更新版 **`dsh-prism-style`** 打造的 16:9（`1280×720` 等比无损缩放）零外部依赖交互式产品发布宣传动画，双击 [index.html](./index.html) 即可离线以 60fps 流畅播放（支持全屏录屏、章节跳转、时间轴拖拽与 Web Audio 光学合成音效）。

## 目录结构

```text
dsh-prism-promo/
├── index.html       # 双击离线播放宣传动画（16:9 自适应影院画框 + 底部时间轴控制栏）
├── promo.css        # 6 幕光效、悬停旋转极光环、Stop 极光环、22 颗星尘推理滑块与四套配色样式
├── promo.js         # 29 秒纯时间驱动编排器 + 代码波纹矩阵 + 32% 呼吸极光 + 7 宠像素剧场 + Web Audio 音效
├── prism-mark.svg   # 3D 官方 DeepSeek Harness 蓝鲸图标
└── README.md        # 分幕时间轴与快捷键说明
```

## 6 幕分镜时间轴（总时长 29.0s）

1. **`0.0s – 4.5s` · 01 启明（Horizon Awakening）**：代码字素浮现、1.5px 光谱地平线划开并激发全屏字符波纹、3D 官方蓝鲸镜面扫光与 `deepseek [Prism]` 流光极光锁标入场。
2. **`4.5s – 9.6s` · 02 光学场域（Optical Canvas）**：3D 透视玻璃窗口展示侧栏 3D 蓝鲸 × 极光 `Prism` 徽章、2D 波动方程点击涟漪与 32% 底部呼吸地平线极光（空闲 0fps）。
3. **`9.6s – 15.2s` · 03 星尘能量（Precision HUD）**：微距聚焦输入框——光标靠近 72px 触发 6s 旋转极光边框、Stop 按钮 1.35s 极光环 + 流式水墨淡入、星尘推理浮窗从 `Low` 拖拽至 `Extra`（22 颗黄金比星尘满载发光）以及 128K 上下文液面试管实时切片。
4. **`15.2s – 21.0s` · 04 像素伙伴（Pixel Companions）**：16:9 像素酒馆聚光灯舞台，呈现 **DeepSeek 蓝鲸「鲸宝 Deepy」** 与 **Claude 蟹、Gemini 棱彩小紫猫、GPT 白龙、3 只迷你蟹** 的 5 连点彩虹喷水与 7 层叠叠乐高塔。
5. **`21.0s – 25.4s` · 05 四套配色（Four Optical Palettes）**：平滑无缝切换 **深空黑曜 (`obsidian`) · 暖炭玄岩 (`warm`) · 白昼冷晶 (`crystal`) · 暖白画册 (`alabaster`)**，并演示顶栏「历史对话」常驻检索浮窗。
6. **`25.4s – 29.0s` · 06 终幕（Grand Finale）**：3D 蓝鲸 + `deepseek [Prism]` 终幕锁标与一键复制安装命令。

## 快捷键

- `Space`：播放 / 暂停
- `1` – `6`：快速跳转至第 1 – 6 幕
- `←` / `→`：快退 / 快进 1.5 秒
- `R`：从头重播
- `M`：开启 / 关闭 Web Audio 光学合成音效
- `F`：全屏影院模式（适合 OBS / 系统录屏导出宣传视频）
