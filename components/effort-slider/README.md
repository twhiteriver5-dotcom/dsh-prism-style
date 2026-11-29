# 推理等级 · 紫域星尘能量滑块（独立组件包）

零外部依赖、零 `innerHTML`、纯 GPU 合成的**紫域星尘能量推理等级滑块**：内置 **22 颗黄金比确定性漂移星尘**、紫域扫光能量层、28px 纯白圆球滑钮、迟滞防抖分档与无过冲制动归位物理。

## 目录结构

```text
dsh-prism-effort-slider/
├── index.html          # 双击即可离线预览（档位测试 + 深/浅主题与 5 种色调切换）
├── effort-slider.js    # 独立控制器（兼容浏览器 <script> 与 CommonJS require）
├── effort-slider.css   # 独立样式（紫域渐变、22 颗星尘动画、满载 Extra 紫晕与双主题）
└── README.md           # 使用文档与 API 说明
```

## 快速集成到任意网页 / Electron / 插件

```html
<link rel="stylesheet" href="./effort-slider.css" />
<div id="effort-slot"></div>
<script src="./effort-slider.js"></script>
<script>
  const slider = window.DeepSeekPrismEffortSlider.mountEffortSlider(
    document.getElementById('effort-slot'),
    {
      title: '推理等级',
      value: 'r1-max',         // 默认满载 Extra（支持按 id、label 或下标传入）
      width: '280px',          // 可设为 '100%' 自适应父容器宽度
      theme: 'dark',           // 'dark' | 'light'
      accentTone: 'follow',    // 'follow' | 'iris' | 'cobalt' | 'amber' | 'mono'
      motion: 'fast',          // 'fast' | 'full' | 'subtle' | 'off'
      levels: [
        { id: 'off', label: 'Off' },
        { id: 'low', label: 'Low' },
        { id: 'medium', label: 'Medium' },
        { id: 'high', label: 'High' },
        { id: 'r1-max', label: 'Extra' },
      ],
      onChange(level, index) {
        console.log('推理等级已切换:', level.id, level.label, index);
      },
      onPreview(level, index) {
        // 拖拽过程中跨档位实时预览回调（可选）
      },
    }
  );
</script>
```

## 控制器方法

- `slider.getValue()` — 返回 `{ index, id, label }`
- `slider.setValue(idOrIndex, silent?)` — 平滑切换档位（传入 `silent = true` 不触发 `onChange`）
- `slider.setTheme('dark' | 'light')` — 切换深浅外观
- `slider.setAccentTone('follow' | 'iris' | 'cobalt' | 'amber' | 'mono')` — 切换强调色域
- `slider.setMotion('fast' | 'full' | 'subtle' | 'off')` — 切换动效档位
- `slider.setTitle(text)` — 动态修改左上角标题文字
- `slider.dispose()` — 卸载事件监听、停止 `requestAnimationFrame` 并移除 DOM 节点
