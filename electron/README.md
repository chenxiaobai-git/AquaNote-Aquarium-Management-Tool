# 欢迎使用你的秒哒应用代码包
秒哒应用链接
    URL:https://www.miaoda.cn/projects/app-c0nph8jll8n8

# AquaNote 桌面版打包说明

## 窗口配置

- 固定尺寸 1366×768，不可调节大小
- 不可最大化，仅保留最小化与关闭
- 标题栏隐藏（hiddenInset），使用应用内主题色背景
- 菜单栏自动隐藏

## 打包步骤

```bash
# 1. 先构建前端
cd ..
npm run build

# 2. 进入 electron 目录安装依赖
cd electron
npm i

# 3. 开发模式预览
npm run dev

# 4. 打包（Windows）
npm run build:win

# 5. 打包（macOS）
npm run build:mac
```

打包后的安装程序位于 `electron/release/` 目录。
