# 贡献指南

欢迎提交 Issue、建议新配色/桌宠彩蛋或发起 Pull Request！

## 本地环境要求

- Node.js `>= 22.0.0`
- 无需 `npm install`（本项目零外部运行时与开发依赖）

## 本地运行与验收流程

```bash
# 1. 启动本地插件交互预览台（http://127.0.0.1:4173/）
npm run preview

# 2. 启动 6 幕宣传动画预览（http://127.0.0.1:4175/）
npm run promo

# 3. 运行自动化单元测试
npm test

# 4. 打包 .tgz 插件包并执行完整校验
npm run verify
```

## 开发约束

1. **零外部运行时依赖**：请勿引入需要网络拉取或原生编译的运行时依赖，确保离线 `.tgz` 与 GitHub 直接安装开箱即用。
2. **安全 DOM 规范**：禁止在客户端脚本、宣传动画与独立组件中使用 `innerHTML`、`outerHTML`、`insertAdjacentHTML`、`eval` 或 `new Function`。
3. **宿主无侵入**：请遵循 `boot safety` 规范，避免在 DSH 宿主 Shell 就绪前执行高频 DOM 写入或重排宿主 React 节点。
4. **隐私与安全**：提交前请确认不包含任何本地绝对路径、API Key 或个人凭证。
