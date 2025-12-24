# WASM SQLite Web App 🚀

一个使用 WebAssembly 技术的纯静态前端应用，可在浏览器中读取 SQLite 数据库并美观地渲染 HTML 片段。

![App Screenshot](/.gemini/antigravity/brain/a6c1c2fc-c3c4-49bb-9db3-147056859b82/app_screenshot_1766560346603.png)

## ✨ 特性

- 🎯 **纯静态部署** - 无需后端服务器，可部署到任何静态托管平台
- ⚡ **WASM 驱动** - 使用 sql.js 在浏览器中运行 SQLite，性能优异
- 🔍 **实时搜索** - 快速搜索标题和内容
- 🏷️ **分类过滤** - 按类别筛选 HTML 片段
- 🎨 **现代化设计** - 深色主题 + 渐变色彩 + 流畅动画
- 📱 **响应式布局** - 完美适配桌面和移动设备
- 💾 **离线可用** - 数据库本地加载，支持离线访问

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 生成示例数据库

```bash
npm run generate-db
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173/

### 构建生产版本

```bash
npm run build
```

构建产物在 `dist/` 目录中。

## 📦 技术栈

- **React** - UI 框架
- **TypeScript** - 类型安全
- **Vite** - 构建工具
- **sql.js** - WASM SQLite 引擎
- **Modern CSS** - 设计系统

## 📁 项目结构

```
scys_web/
├── public/
│   ├── database.sqlite      # SQLite 数据库
│   └── sql-wasm.wasm        # WASM 二进制文件
├── scripts/
│   └── generate_db.js       # 数据库生成脚本
├── src/
│   ├── services/
│   │   └── db.ts           # 数据库服务层
│   ├── App.tsx             # 主应用组件
│   ├── App.css             # 应用样式
│   └── index.css           # 全局样式
└── vite.config.ts          # Vite 配置
```

## 🎨 自定义内容

### 添加 HTML 片段

编辑 `scripts/generate_db.js`:

```javascript
const fragments = [
  {
    title: '你的标题',
    category: '你的分类',
    content: `<div>你的 HTML 内容</div>`
  },
  // 添加更多...
];
```

然后重新生成数据库:

```bash
npm run generate-db
```

### 自定义样式

修改 `src/index.css` 中的设计令牌:

```css
:root {
  --color-primary: hsl(250, 80%, 60%);  /* 主色调 */
  --bg-primary: hsl(240, 20%, 8%);      /* 背景色 */
  /* 更多变量... */
}
```

## 🌐 部署

### Vercel (推荐)

```bash
npm i -g vercel
vercel
```

### Netlify

构建后将 `dist/` 目录拖拽到 Netlify。

### GitHub Pages

1. 修改 `vite.config.ts` 添加 base 路径
2. 构建并推送 `dist/` 到 gh-pages 分支

### 其他静态托管

上传 `dist/` 目录到任何支持静态文件的服务器。

## 📊 性能

**构建产物大小:**

```
JS/CSS (gzipped):  ~82 KB
WASM:             ~644 KB
Database:          ~20 KB
总计:             ~746 KB
```

**优化策略:**
- 代码分割 (React、sql.js 独立打包)
- Terser 压缩
- 懒加载和按需渲染

## 🗄️ 数据库结构

```sql
CREATE TABLE fragments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

## 🛠️ 开发

### 可用命令

```bash
npm run dev          # 启动开发服务器
npm run build        # 构建生产版本
npm run preview      # 预览生产版本
npm run generate-db  # 生成数据库
npm run lint         # 运行 ESLint
```

### 浏览器兼容性

支持所有现代浏览器 (需要 WebAssembly 支持):
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## 📝 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

**享受使用 WASM SQLite Web App! 🎉**
