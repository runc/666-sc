import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { dbService, type Fragment } from './services/db';
import './App.css';

function App() {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [fragments, setFragments] = useState<Fragment[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [visibleCount, setVisibleCount] = useState(0);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const MAX_VISIBLE_CATEGORIES = 10;
  const INITIAL_BATCH_SIZE = 48;
  const BATCH_SIZE = 36;

  useEffect(() => {
    initializeDatabase();
  }, []);

  const initializeDatabase = async () => {
    try {
      await dbService.initialize((prog) => {
        setProgress(prog);
      });

      const allFragments = dbService.getAllFragments();
      const allCategories = dbService.getCategories();

      setFragments(allFragments);
      setCategories(allCategories);
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load database');
      setLoading(false);
    }
  };

  const filteredFragments = useMemo(() => {
    let result = fragments;

    if (selectedCategory !== 'all') {
      result = result.filter((f) => f.category === selectedCategory);
    }

    const normalizedQuery = searchQuery.trim().toLowerCase();
    if (normalizedQuery) {
      result = result.filter(
        (f) =>
          f.title.toLowerCase().includes(normalizedQuery) ||
          f.content.toLowerCase().includes(normalizedQuery)
      );
    }

    return result;
  }, [fragments, selectedCategory, searchQuery]);

  useEffect(() => {
    setVisibleCount(Math.min(INITIAL_BATCH_SIZE, filteredFragments.length));
  }, [filteredFragments]);

  const loadMoreFragments = useCallback(() => {
    setVisibleCount((prev) => {
      if (prev >= filteredFragments.length) {
        return prev;
      }
      return Math.min(prev + BATCH_SIZE, filteredFragments.length);
    });
  }, [filteredFragments.length]);

  useEffect(() => {
    const target = sentinelRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMoreFragments();
        }
      },
      { rootMargin: '300px 0px' }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [loadMoreFragments]);

  const visibleFragments = useMemo(
    () => filteredFragments.slice(0, visibleCount),
    [filteredFragments, visibleCount]
  );

  const visibleCategories = showAllCategories
    ? categories
    : categories.slice(0, MAX_VISIBLE_CATEGORIES);
  const hiddenCategoryCount = Math.max(categories.length - visibleCategories.length, 0);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-content">
          <div className="logo">
            <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
              <rect width="80" height="80" rx="16" fill="url(#cashGradient)" />
              <circle cx="40" cy="40" r="26" fill="rgba(255,255,255,0.15)" />
              <text
                x="40"
                y="48"
                textAnchor="middle"
                fontSize="34"
                fontFamily="Inter, 'Segoe UI', sans-serif"
                fontWeight="700"
                fill="white"
              >
                $
              </text>
              <defs>
                <linearGradient id="cashGradient" x1="0" y1="0" x2="80" y2="80">
                  <stop offset="0%" stopColor="hsl(140, 70%, 45%)" />
                  <stop offset="100%" stopColor="hsl(200, 80%, 55%)" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h1 className="loading-title">生财灵感库</h1>
          <p className="loading-subtitle">正在加载生财有术的灵感与点子...</p>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="progress-text">{Math.round(progress)}%</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-screen">
        <div className="error-content">
          <div className="error-icon">⚠️</div>
          <h1>加载失败</h1>
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="retry-button">
            重试
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <div className="container">
          <div className="header-content">
            <div className="header-left">
              <div className="logo-small">
                <svg width="40" height="40" viewBox="0 0 80 80" fill="none">
                  <rect width="80" height="80" rx="16" fill="url(#cashGradientMini)" />
                  <circle cx="40" cy="40" r="26" fill="rgba(255,255,255,0.15)" />
                  <text
                    x="40"
                    y="48"
                    textAnchor="middle"
                    fontSize="34"
                    fontFamily="Inter, 'Segoe UI', sans-serif"
                    fontWeight="700"
                    fill="white"
                  >
                    $
                  </text>
                  <defs>
                    <linearGradient id="cashGradientMini" x1="0" y1="0" x2="80" y2="80">
                      <stop offset="0%" stopColor="hsl(140, 70%, 45%)" />
                      <stop offset="100%" stopColor="hsl(200, 80%, 55%)" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <div>
                <h1 className="header-title">生财有术灵感库</h1>
                <p className="header-subtitle">来自「生财有术」社群的真实点子</p>
              </div>
            </div>
            <div className="header-stats">
              <div className="stat">
                <span className="stat-value">{fragments.length}</span>
                <span className="stat-label">点子</span>
              </div>
              <div className="stat">
                <span className="stat-value">{categories.length}</span>
                <span className="stat-label">灵感分类</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="main">
        <div className="container">
          <div className="controls">
            <div className="search-box">
              <svg className="search-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
                <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" />
                <path d="M12.5 12.5L17 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <input
                type="text"
                placeholder="搜索内容..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>

            <div className="category-filters">
              <button
                className={`category-btn ${selectedCategory === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedCategory('all')}
              >
                全部
              </button>
              {visibleCategories.map((category) => (
                <button
                  key={category}
                  className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
              {hiddenCategoryCount > 0 && !showAllCategories && (
                <button
                  className="category-toggle"
                  onClick={() => setShowAllCategories(true)}
                >
                  展开更多（{hiddenCategoryCount}）
                </button>
              )}
              {showAllCategories && categories.length > MAX_VISIBLE_CATEGORIES && (
                <button
                  className="category-toggle"
                  onClick={() => setShowAllCategories(false)}
                >
                  收起分类
                </button>
              )}
            </div>
          </div>

          <div className="fragments-grid">
            {filteredFragments.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🔍</div>
                <h3>未找到内容</h3>
                <p>尝试调整搜索条件或选择其他分类</p>
              </div>
            ) : (
              visibleFragments.map((fragment, index) => (
                <article
                  key={fragment.id}
                  className="fragment-card fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="fragment-header">
                    <h2 className="fragment-title">{fragment.title}</h2>
                    <span className="fragment-category">{fragment.category}</span>
                  </div>
                  <div
                    className="fragment-content"
                    dangerouslySetInnerHTML={{ __html: fragment.content }}
                  />
                </article>
              ))
            )}
          </div>
          <div className="load-more-area" ref={sentinelRef}>
            {visibleCount < filteredFragments.length && (
              <button className="load-more-btn" onClick={loadMoreFragments}>
                加载更多 · {visibleCount}/{filteredFragments.length}
              </button>
            )}
            {filteredFragments.length > 0 && visibleCount >= filteredFragments.length && (
              <span className="load-more-end">已加载全部 {filteredFragments.length} 条</span>
            )}
          </div>
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          <p>
            内容灵感来自 <strong>生财有术</strong> 社群，持续更新赚钱思路与案例。
          </p>
          <p className="footer-tech">
            💡 离线浏览 · 💾 SQLite 驱动 · ⚡ Vite + React
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
