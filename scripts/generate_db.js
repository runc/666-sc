import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { mkdirSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Create public directory if it doesn't exist
const publicDir = join(__dirname, '../public');
mkdirSync(publicDir, { recursive: true });

// Create database
const dbPath = join(publicDir, 'database.sqlite');
const db = new Database(dbPath);

// Create table
db.exec(`
  CREATE TABLE IF NOT EXISTS fragments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Sample HTML fragments with rich content
const fragments = [
  {
    title: '欢迎使用',
    category: '介绍',
    content: `
      <div class="welcome-card">
        <h2>🎉 欢迎来到 WASM SQLite 演示</h2>
        <p>这是一个完全静态的前端应用，使用 WebAssembly 技术读取 SQLite 数据库。</p>
        <ul>
          <li>✨ 纯前端实现，无需后端服务器</li>
          <li>🚀 快速加载，优化的网络访问</li>
          <li>💾 本地数据库处理</li>
          <li>🎨 美观的界面设计</li>
        </ul>
      </div>
    `
  },
  {
    title: '技术栈',
    category: '技术',
    content: `
      <div class="tech-stack">
        <h3>🛠️ 核心技术</h3>
        <div class="tech-grid">
          <div class="tech-item">
            <strong>React</strong>
            <p>现代化的 UI 框架</p>
          </div>
          <div class="tech-item">
            <strong>TypeScript</strong>
            <p>类型安全的开发体验</p>
          </div>
          <div class="tech-item">
            <strong>Vite</strong>
            <p>极速的构建工具</p>
          </div>
          <div class="tech-item">
            <strong>sql.js</strong>
            <p>WASM SQLite 引擎</p>
          </div>
        </div>
      </div>
    `
  },
  {
    title: '代码示例',
    category: '示例',
    content: `
      <div class="code-example">
        <h3>💻 JavaScript 示例</h3>
        <pre><code class="language-javascript">// 初始化 SQL.js
const SQL = await initSqlJs({
  locateFile: file => \`/\${file}\`
});

// 加载数据库
const response = await fetch('/database.sqlite');
const buffer = await response.arrayBuffer();
const db = new SQL.Database(new Uint8Array(buffer));

// 查询数据
const results = db.exec('SELECT * FROM fragments');
console.log(results);</code></pre>
      </div>
    `
  },
  {
    title: '性能优化',
    category: '技术',
    content: `
      <div class="performance">
        <h3>⚡ 性能特性</h3>
        <blockquote>
          <p>通过以下优化策略，确保应用快速加载和流畅运行：</p>
        </blockquote>
        <ol>
          <li><strong>代码分割</strong> - 按需加载模块</li>
          <li><strong>资源压缩</strong> - Gzip/Brotli 压缩</li>
          <li><strong>缓存策略</strong> - 利用浏览器缓存</li>
          <li><strong>WASM 优化</strong> - 高效的二进制执行</li>
        </ol>
      </div>
    `
  },
  {
    title: '数据可视化',
    category: '示例',
    content: `
      <div class="data-viz">
        <h3>📊 数据展示</h3>
        <table>
          <thead>
            <tr>
              <th>指标</th>
              <th>数值</th>
              <th>状态</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>加载时间</td>
              <td>&lt;500ms</td>
              <td><span class="badge success">优秀</span></td>
            </tr>
            <tr>
              <td>包体积</td>
              <td>~200KB</td>
              <td><span class="badge success">优秀</span></td>
            </tr>
            <tr>
              <td>数据库大小</td>
              <td>~50KB</td>
              <td><span class="badge info">正常</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    `
  },
  {
    title: '使用指南',
    category: '文档',
    content: `
      <div class="guide">
        <h3>📖 快速开始</h3>
        <div class="steps">
          <div class="step">
            <div class="step-number">1</div>
            <div class="step-content">
              <h4>安装依赖</h4>
              <p>运行 <code>npm install</code> 安装所有必要的包</p>
            </div>
          </div>
          <div class="step">
            <div class="step-number">2</div>
            <div class="step-content">
              <h4>生成数据库</h4>
              <p>运行 <code>npm run generate-db</code> 创建示例数据库</p>
            </div>
          </div>
          <div class="step">
            <div class="step-number">3</div>
            <div class="step-content">
              <h4>启动开发服务器</h4>
              <p>运行 <code>npm run dev</code> 开始开发</p>
            </div>
          </div>
        </div>
      </div>
    `
  },
  {
    title: '特性亮点',
    category: '介绍',
    content: `
      <div class="features">
        <h3>✨ 核心特性</h3>
        <div class="feature-cards">
          <div class="feature-card gradient-1">
            <div class="icon">🎯</div>
            <h4>纯静态部署</h4>
            <p>无需服务器，可部署到任何静态托管平台</p>
          </div>
          <div class="feature-card gradient-2">
            <div class="icon">🔒</div>
            <h4>离线可用</h4>
            <p>数据库本地加载，支持离线访问</p>
          </div>
          <div class="feature-card gradient-3">
            <div class="icon">🎨</div>
            <h4>美观界面</h4>
            <p>现代化设计，流畅的动画效果</p>
          </div>
          <div class="feature-card gradient-4">
            <div class="icon">⚡</div>
            <h4>极速性能</h4>
            <p>WASM 加持，原生级别的执行速度</p>
          </div>
        </div>
      </div>
    `
  },
  {
    title: '架构设计',
    category: '技术',
    content: `
      <div class="architecture">
        <h3>🏗️ 系统架构</h3>
        <div class="arch-diagram">
          <div class="layer">
            <strong>展示层</strong>
            <span>React Components + CSS</span>
          </div>
          <div class="arrow">↓</div>
          <div class="layer">
            <strong>服务层</strong>
            <span>Database Service</span>
          </div>
          <div class="arrow">↓</div>
          <div class="layer">
            <strong>数据层</strong>
            <span>sql.js (WASM) + SQLite</span>
          </div>
        </div>
      </div>
    `
  }
];

// Insert fragments
const insert = db.prepare('INSERT INTO fragments (title, content, category) VALUES (?, ?, ?)');

for (const fragment of fragments) {
  insert.run(fragment.title, fragment.content, fragment.category);
}

console.log(`✅ Database created successfully at ${dbPath}`);
console.log(`📊 Inserted ${fragments.length} fragments`);

// Show statistics
const stats = db.prepare('SELECT category, COUNT(*) as count FROM fragments GROUP BY category').all();
console.log('\n📈 Statistics:');
stats.forEach(stat => {
  console.log(`   ${stat.category}: ${stat.count} items`);
});

db.close();
