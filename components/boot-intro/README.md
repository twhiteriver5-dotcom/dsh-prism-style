# DeepSeek Prism · 黑曜棱镜启明 — 独立启动动画包

零外部依赖、零 `innerHTML`、纯 GPU 合成的短促光学启动动画（总时长 **~1.35 秒**），支持深浅四套配色、点击/按键即时跳过与自动 DOM 销毁清理。

## 目录结构

```text
dsh-prism-boot-intro/
├── index.html        # 双击即可离线预览（含正常重播 / 慢放 / 四套配色切换）
├── boot-intro.js     # 独立动画控制器（兼容浏览器 <script> 与 CommonJS）
├── boot-intro.css    # 独立动画样式、四套配色令牌与全部 @keyframes
├── prism-mark.svg    # 3D DeepSeek Harness 官方蓝鲸图标
└── README.md         # 使用说明
```

## 快速集成到任意网页 / Electron / 插件

```html
<link rel="stylesheet" href="./boot-intro.css" />
<script src="./boot-intro.js"></script>
<script>
  window.DeepSeekPrismBootIntro.playBootIntro({
    iconSrc: './prism-mark.svg',
    title: 'DeepSeek Prism',
    subtitle: '黑曜棱镜 · DEEPSEEK HARNESS',
    palette: 'obsidian',       // 'obsidian' | 'warm' | 'crystal' | 'alabaster'
    oncePerSession: true,      // 每个标签页会话仅首次播放一次
    onHandoff: () => {
      // 920ms 幕布开始消融时触发，可用于衔接背景波纹或主界面入场
    },
    onDone: () => {
      // 1360ms 退场完成且 DOM 节点已彻底清除
    },
  });
</script>
```

## 动效时间轴（1360ms）

- `0 – 760ms`：1.5px 水平棱镜光谱射线从中心划开 + 暗场等宽代码字素微光浮现
- `110 – 650ms`：3D 蓝鲸图标景深浮现 + 旋转焦散光晕 + 外扩棱镜环脉动
- `310 – 830ms`：45° 冰蓝镜面高光扫过 3D 图标表面
- `250 – 900ms`：标题字距收拢抬升 + 副标题 + 112px 光谱进度丝扫满
- `920 – 1360ms`：触发 `onHandoff`，幕布平滑消融并彻底移出 DOM（点击或按 `Esc` / `Space` / `Enter` 可 180ms 快速跳过）
