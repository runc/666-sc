# 生财有术灵感库 💡

一个使用 WebAssembly 技术的纯静态前端应用，在浏览器中展示来自「生财有术」社群的真实点子与灵感。

**🌐 在线访问：[https://scys-web-five.vercel.app/](https://scys-web-five.vercel.app/)**

## ✨ 特性

- 🎯 **纯静态部署** - 无需后端服务器，可部署到任何静态托管平台
- ⚡ **WASM 驱动** - 使用 sql.js 在浏览器中运行 SQLite，性能优异
- 🔍 **实时搜索** - 快速搜索标题和内容，找到需要的灵感
- 🏷️ **分类过滤** - 按类别筛选不同主题的灵感点子
- 🎨 **现代化设计** - 深色主题 + 渐变色彩 + 流畅动画
- 📱 **响应式布局** - 完美适配桌面和移动设备
- 💾 **离线可用** - 数据库本地加载，支持离线访问
- 🚀 **懒加载优化** - 分批渲染，滚动加载更多内容

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173/ 即可查看灵感库。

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
├── assets/
│   └── sc.db                # 生财有术数据库
├── public/
│   ├── database.sqlite      # (可选) 自定义数据库
│   └── sql-wasm.wasm        # WASM 二进制文件
├── scripts/
│   └── generate_db.js       # 示例数据库生成脚本
├── src/
│   ├── services/
│   │   └── db.ts           # 数据库服务层
│   ├── App.tsx             # 主应用组件
│   ├── App.css             # 应用样式
│   └── index.css           # 全局样式
└── vite.config.ts          # Vite 配置
```

## 💡 关于数据源

本项目使用 `assets/sc.db` 作为主数据源，其中包含从「生财有术」社群整理的灵感点子。数据库表结构：

```sql
CREATE TABLE sc_topic (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  topic_id TEXT NOT NULL,
  topic_json TEXT NOT NULL,  -- JSON 格式存储标题、内容等
  created_at DATETIME,
  topic_created_dt TEXT,
  topic_created_at INTEGER
)
```

应用会解析 `topic_json` 字段中的数据，提取标题、内容和分类信息进行展示。

## 🎨 自定义样式

### 修改主题配色

编辑 [src/index.css](src/index.css) 中的设计令牌：

```css
:root {
  --color-primary: hsl(250, 80%, 60%);  /* 主色调 */
  --bg-primary: hsl(240, 20%, 8%);      /* 背景色 */
  /* 更多变量... */
}
```

### Logo 和品牌

应用使用绿色渐变 Logo（$符号），代表"生财有术"的主题。如需自定义，可在 [App.tsx](src/App.tsx) 中修改 SVG Logo 的渐变色和图标。

## 🌐 部署

### Vercel（推荐）

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

```bash
npm i -g vercel
vercel
```

### Netlify

构建后将 `dist/` 目录拖拽到 Netlify，或连接 Git 仓库自动部署。

### GitHub Pages

1. 修改 [vite.config.ts](vite.config.ts) 添加 base 路径（如 `/scys_web/`）
2. 构建：`npm run build`
3. 推送 `dist/` 到 gh-pages 分支

### 其他静态托管

上传 `dist/` 目录到任何支持静态文件的服务器（如 Cloudflare Pages、AWS S3 等）。

## 📊 性能

**初次加载产物大小：**

```
JS/CSS (gzipped):   ~82 KB
WASM:              ~644 KB
Database (sc.db):  ~数百 KB（取决于数据量）
```

**性能优化策略：**
- ✅ 代码分割（React、sql.js 独立打包）
- ✅ Terser 压缩混淆
- ✅ 虚拟滚动和懒加载（分批渲染 36-48 条）
- ✅ 带进度条的流式数据库加载
- ✅ Fragment 缓存机制

## 🗄️ 数据库说明

### 主数据表

```sql
CREATE TABLE sc_topic (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  topic_id TEXT NOT NULL,
  topic_json TEXT NOT NULL,
  created_at DATETIME,
  topic_created_dt TEXT,
  topic_created_at INTEGER
)
```

### JSON 数据结构

`topic_json` 字段包含：
```json
{
  "showTitle": "灵感标题",
  "articleContent": "HTML 格式的内容",
  "menuList": [{"value": "分类标签"}],
  "gmtCreate": 1234567890,
  ...
}
```

### 示例数据生成

项目包含 [scripts/generate_db.js](scripts/generate_db.js) 脚本，可用于生成测试数据库。运行：

```bash
npm run generate-db
```

这会在 `public/` 目录生成 `database.sqlite` 示例文件。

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

支持所有现代浏览器（需要 WebAssembly 支持）：
- ✅ Chrome/Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14+

## 🎓 技术亮点

1. **智能资源定位**：自动检测 BASE_URL 并正确解析 WASM 和数据库路径
2. **流式加载**：数据库分块加载，实时显示进度
3. **虚拟滚动**：初始加载 48 条，滚动时每次加载 36 条，性能优秀
4. **分类动态展示**：超过 10 个分类时自动收起，可展开查看全部
5. **Fragment 缓存**：数据库查询结果缓存，避免重复查询

## 📝 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 关于「生财有术」

[生财有术](https://www.shengcaiyoushu.com/) 是一个高质量的创业者社群，汇聚了众多真实的商业案例和创业灵感。本项目用于展示社群中的精华内容。

---

**享受使用生财有术灵感库！💡✨**
