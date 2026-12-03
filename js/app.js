(function () {
  const T = window.TLIAS;
  const chapters = T.chapters || [];
  const stages = T.stages || [];

  const els = {
    html: document.documentElement,
    appShell: document.getElementById('appShell'),
    mainNav: document.getElementById('mainNav'),
    viewContainer: document.getElementById('viewContainer'),
    sidebar: document.getElementById('courseSidebar'),
    sidebarBackdrop: document.getElementById('sidebarBackdrop'),
    sidebarNavTree: document.getElementById('sidebarNavTree'),
    sidebarFilterInput: document.getElementById('sidebarFilterInput'),
    sidebarPctBadge: document.getElementById('sidebarPctBadge'),
    sidebarProgressFill: document.getElementById('sidebarProgressFill'),
    tocList: document.getElementById('tocList'),
    tocBookmarkBtn: document.getElementById('tocBookmarkBtn'),
    tocBackTopBtn: document.getElementById('tocBackTopBtn'),
    headerProgressArc: document.getElementById('headerProgressArc'),
    headerProgressText: document.getElementById('headerProgressText'),
    headerProgressChip: document.getElementById('headerProgressChip'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    searchTrigger: document.getElementById('searchTrigger'),
    searchModal: document.getElementById('searchModal'),
    globalSearchInput: document.getElementById('globalSearchInput'),
    searchCloseBtn: document.getElementById('searchCloseBtn'),
    searchFilterTabs: document.getElementById('searchFilterTabs'),
    globalSearchResults: document.getElementById('globalSearchResults'),
    toastContainer: document.getElementById('toastContainer')
  };

  let state = {
    view: 'home',
    chapterId: T.storage.getLastChapter() || 'ch01',
    sidebarFilter: '',
    refCategory: '全部',
    refKeyword: '',
    quizMode: 'quiz', // 'quiz' | 'interview'
    quizAnswers: {},
    interviewCat: '全部',
    openQaSet: new Set([0]),
    feishuTab: 'days', // 'days' | 'bugs' | 'apis'
    bugKeyword: '',
    searchScope: 'all'
  };

  // Toast helper
  T.toast = function (msg) {
    const div = document.createElement('div');
    div.className = 'toast';
    div.textContent = msg;
    els.toastContainer.appendChild(div);
    setTimeout(() => div.remove(), 2400);
  };

  // Copy button binder
  T.bindCopyButtons = function (root) {
    root.querySelectorAll('[data-copy-raw]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const raw = decodeURIComponent(btn.dataset.copyRaw);
        try {
          await navigator.clipboard.writeText(raw);
          const old = btn.textContent;
          btn.textContent = '✓ 已复制';
          T.toast('代码已复制到剪贴板');
          setTimeout(() => { btn.textContent = old; }, 1500);
        } catch (_) {
          T.toast('复制失败，请手动选中复制');
        }
      });
    });
  };

  // Theme init
  function applyTheme(theme) {
    els.html.setAttribute('data-theme', theme);
    T.storage.setTheme(theme);
  }
  applyTheme(T.storage.getTheme());

  els.themeToggleBtn.addEventListener('click', () => {
    const next = els.html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });

  // Progress UI updater
  function updateProgressUI() {
    const doneSet = T.storage.getCompletedChapters();
    const total = chapters.length || 16;
    const done = chapters.filter((c) => doneSet.has(c.id)).length;
    const pct = Math.round((done / total) * 100);

    els.headerProgressText.textContent = `${done}/${total}`;
    const circumference = 94.25;
    els.headerProgressArc.style.strokeDashoffset = String(circumference - (circumference * pct) / 100);
    els.sidebarPctBadge.textContent = `${pct}%`;
    els.sidebarProgressFill.style.width = `${pct}%`;
  }

  // Mobile sidebar helpers
  function closeMobileSidebar() {
    els.sidebar.classList.remove('open');
    els.sidebarBackdrop.classList.remove('open');
  }
  els.mobileMenuBtn.addEventListener('click', () => {
    if (state.view !== 'learn') {
      navigate('learn', state.chapterId);
      setTimeout(() => {
        els.sidebar.classList.add('open');
        els.sidebarBackdrop.classList.add('open');
      }, 40);
      return;
    }
    els.sidebar.classList.toggle('open');
    els.sidebarBackdrop.classList.toggle('open');
  });
  els.sidebarBackdrop.addEventListener('click', closeMobileSidebar);

  // Render Left Sidebar Tree
  function renderSidebar() {
    const doneSet = T.storage.getCompletedChapters();
    const kw = state.sidebarFilter.trim().toLowerCase();

    const html = stages.map((st) => {
      const stageChs = chapters.filter((c) => c.stageId === st.id && (
        !kw || c.title.toLowerCase().includes(kw) || c.badge.toLowerCase().includes(kw) || c.summary.toLowerCase().includes(kw)
      ));
      if (stageChs.length === 0) return '';
      return `
        <div class="stage-group">
          <div class="stage-group-label">
            <span>${T.escapeHtml(st.num)} · ${T.escapeHtml(st.badge)}</span>
            <span>${stageChs.length}章</span>
          </div>
          ${stageChs.map((ch) => {
            const isDone = doneSet.has(ch.id);
            const isActive = state.view === 'learn' && state.chapterId === ch.id;
            return `
              <button class="chapter-nav-item ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}" data-go-ch="${ch.id}">
                <span class="ch-status-dot">${isDone ? '✓' : ''}</span>
                <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${ch.num}. ${T.escapeHtml(ch.title)}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
    }).join('');

    els.sidebarNavTree.innerHTML = html || `<div style="padding:18px;color:var(--text-muted);font-size:13px">未匹配到相关章节</div>`;
    els.sidebarNavTree.querySelectorAll('[data-go-ch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeMobileSidebar();
        navigate('learn', btn.dataset.goCh);
      });
    });
  }

  els.sidebarFilterInput.addEventListener('input', (e) => {
    state.sidebarFilter = e.target.value;
    renderSidebar();
  });

  // Render Code Panel (supports single or multi-tab)
  function buildCodePanelHtml(tabs, groupKey) {
    if (!tabs || !tabs.length) return '';
    return `
      <div class="code-panel" data-code-group="${groupKey}">
        <div class="code-panel-head">
          <div class="code-tabs">
            ${tabs.map((t, i) => `
              <button class="code-tab-btn ${i === 0 ? 'active' : ''}" data-tab-idx="${i}">${T.escapeHtml(t.label)}</button>
            `).join('')}
          </div>
          <button class="copy-code-btn" data-copy-raw="${encodeURIComponent(tabs[0].code)}">复制代码</button>
        </div>
        ${tabs.map((t, i) => `
          <pre data-pane-idx="${i}" ${i === 0 ? '' : 'hidden'}><code>${T.highlight(t.code, t.lang)}</code></pre>
        `).join('')}
      </div>
    `;
  }

  function bindCodePanels(root, tabsMap) {
    root.querySelectorAll('[data-code-group]').forEach((panel) => {
      const key = panel.dataset.codeGroup;
      const tabs = tabsMap[key];
      if (!tabs) return;
      const copyBtn = panel.querySelector('.copy-code-btn');
      panel.querySelectorAll('.code-tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.tabIdx);
          panel.querySelectorAll('.code-tab-btn').forEach((b, i) => b.classList.toggle('active', i === idx));
          panel.querySelectorAll('pre[data-pane-idx]').forEach((p, i) => { p.hidden = i !== idx; });
          if (copyBtn && tabs[idx]) {
            copyBtn.dataset.copyRaw = encodeURIComponent(tabs[idx].code);
          }
        });
      });
    });
    T.bindCopyButtons(root);
  }

  // VIEW 1: Home & Roadmap
  function renderHomeView() {
    const doneSet = T.storage.getCompletedChapters();
    const passSet = T.storage.getPassChecks();
    const doneCount = chapters.filter((c) => doneSet.has(c.id)).length;
    const lastCh = chapters.find((c) => c.id === state.chapterId) || chapters[0];

    els.viewContainer.innerHTML = `
      <section class="hero-banner">
        <div class="hero-eyebrow">
          <span class="badge badge-accent">📺 对应B站 BV1yGydYEE3H · 全套200集精编</span>
          <span class="badge badge-cyan">SpringBoot 3 + MyBatis + Vue 3 + Docker</span>
          <span class="badge badge-emerald">AI 编程全链路赋能</span>
        </div>
        <h1>AI + JavaWeb 开发入门与 Tlias 教学管理系统实战平台</h1>
        <p>将全套 200 集视频从「需求分析 → 数据库与接口设计 → 前后端分离开发 → JUnit5/Apifox测试 → 程序与架构优化 → Docker容器部署」浓缩为可交互、可抓包模拟、可自测闯关的系统化学习网站。</p>
        <div class="hero-actions">
          <button class="btn-primary" id="heroStartBtn">🚀 继续学习：${lastCh.num}. ${T.escapeHtml(lastCh.title)}</button>
          <button class="btn-secondary" id="heroFeishuBtn">📚 飞书20天讲义 &amp; 报错急救站</button>
          <button class="btn-secondary" id="heroLabsBtn">⚡ 进入全栈互动演练场</button>
          <a class="btn-subtle" href="${T.courseMeta.bilibiliUrl}" target="_blank" rel="noopener noreferrer">↗ 原B站视频</a>
        </div>
      </section>

      <div class="stats-strip">
        <div class="stat-card">
          <div class="stat-value">8 阶 16 章</div>
          <div class="stat-label">浓缩 200 集全部核心知识点与代码模板</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">7 张核心表</div>
          <div class="stat-label">完整逻辑外键 ER 建模与一对多事务处理</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">4 大互动实验室</div>
          <div class="stat-label">实时透视 HTTP / 拦截器 / 动态SQL / AOP</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${doneCount} / ${chapters.length}</div>
          <div class="stat-label">当前已掌握章节进度（本地自动保存）</div>
        </div>
      </div>

      <div class="section-heading">
        <h2>🔄 课程贯穿的现代软件工程 6 大核心闭环</h2>
      </div>
      <div class="loop-grid">
        ${T.engineeringLoops.map((l) => `
          <div class="loop-step">
            <div class="loop-num">${l.step}</div>
            <h4>${T.escapeHtml(l.title)}</h4>
            <p>${T.escapeHtml(l.desc)}</p>
          </div>
        `).join('')}
      </div>

      <div class="section-heading">
        <h2>🎯 4 步实操盲写通关自检表（点击卡片打勾记录）</h2>
        <span style="font-size:13px;color:var(--text-muted)">告别“眼睛看会了手不会写”，每完成一关打勾确认</span>
      </div>
      <div class="checklist-grid">
        ${T.passChecklist.map((p) => {
          const checked = passSet.has(p.id);
          return `
            <div class="pass-card ${checked ? 'checked' : ''}" data-pass-id="${p.id}">
              <div class="pass-card-head">
                <span class="badge badge-cyan">${T.escapeHtml(p.step)}</span>
                <span class="pass-check-box">${checked ? '✓' : ''}</span>
              </div>
              <strong style="display:block;margin-bottom:6px;font-size:15px">${T.escapeHtml(p.title)}</strong>
              <p style="margin:0;font-size:13px;color:var(--text-secondary)">${T.escapeHtml(p.detail)}</p>
            </div>
          `;
        }).join('')}
      </div>

      <div class="section-heading">
        <h2>🗺 八大阶段学习全景路线图（点击任意章节直接开学的）</h2>
      </div>
      <div class="stages-grid">
        ${stages.map((st) => {
          const stChs = chapters.filter((c) => c.stageId === st.id);
          return `
            <div class="stage-card">
              <div class="stage-card-top">
                <span class="badge badge-${st.color}">${T.escapeHtml(st.num)} · ${T.escapeHtml(st.badge)}</span>
                <small style="color:var(--text-muted);font-size:12px">${T.escapeHtml(st.days)}</small>
              </div>
              <h3>${T.escapeHtml(st.title)}</h3>
              <p>${T.escapeHtml(st.desc)}</p>
              <div class="stage-ch-list">
                ${stChs.map((ch) => {
                  const done = doneSet.has(ch.id);
                  return `
                    <button class="stage-ch-btn" data-open-ch="${ch.id}">
                      <span>${ch.num}. ${T.escapeHtml(ch.title)}</span>
                      <span style="color:${done ? 'var(--emerald)' : 'var(--text-muted)'};font-weight:700">${done ? '✓ 已掌握' : '开始 →'}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    document.getElementById('heroStartBtn').addEventListener('click', () => navigate('learn', lastCh.id));
    document.getElementById('heroFeishuBtn').addEventListener('click', () => navigate('feishu-hub'));
    document.getElementById('heroLabsBtn').addEventListener('click', () => navigate('labs'));
    els.viewContainer.querySelectorAll('[data-open-ch]').forEach((btn) => {
      btn.addEventListener('click', () => navigate('learn', btn.dataset.openCh));
    });
    els.viewContainer.querySelectorAll('[data-pass-id]').forEach((card) => {
      card.addEventListener('click', () => {
        const nowChecked = T.storage.togglePassCheck(card.dataset.passId);
        T.toast(nowChecked ? '🎉 已标记通关里程碑！' : '已取消通关标记');
        renderHomeView();
      });
    });
  }

  // VIEW 2: Learn Chapter Reader
  function renderLearnView() {
    const idx = chapters.findIndex((c) => c.id === state.chapterId);
    const ch = chapters[idx >= 0 ? idx : 0];
    const prevCh = idx > 0 ? chapters[idx - 1] : null;
    const nextCh = idx < chapters.length - 1 ? chapters[idx + 1] : null;
    const st = stages.find((s) => s.id === ch.stageId);
    const isDone = T.storage.getCompletedChapters().has(ch.id);
    const isBookmarked = T.storage.getBookmarks().has(ch.id);
    T.storage.setLastChapter(ch.id);

    const tabsMap = {};
    const sectionsHtml = ch.sections.map((sec, sIdx) => {
      const groupKey = `${ch.id}_s${sIdx}`;
      if (sec.codeTabs) tabsMap[groupKey] = sec.codeTabs;
      const calloutHtml = sec.callout ? `
        <div class="callout ${sec.callout.type}">
          <div class="callout-title">${sec.callout.type === 'danger' ? '🚨' : sec.callout.type === 'warn' ? '⚠️' : sec.callout.type === 'ai' ? '🤖' : '💡'} ${T.escapeHtml(sec.callout.title)}</div>
          <div>${T.escapeHtml(sec.callout.text)}</div>
        </div>
      ` : '';
      return `
        <section class="lesson-section" id="${sec.id}">
          <h2>${T.escapeHtml(sec.title)}</h2>
          ${sec.html || ''}
          ${calloutHtml}
          ${sec.codeTabs ? buildCodePanelHtml(sec.codeTabs, groupKey) : ''}
        </section>
      `;
    }).join('');

    els.viewContainer.innerHTML = `
      <article>
        <header class="chapter-header">
          <div class="chapter-meta-row">
            <span class="badge badge-accent">${st ? T.escapeHtml(st.num) : ''} · 第 ${ch.num} 章</span>
            <span class="badge badge-cyan">${T.escapeHtml(ch.episodes)}</span>
            <span class="badge badge-emerald">${T.escapeHtml(ch.badge)}</span>
          </div>
          <h1>${T.escapeHtml(ch.title)}</h1>
          <p class="chapter-summary">${T.escapeHtml(ch.summary)}</p>
          <div class="chapter-goals">
            <strong>🎯 本章通关核心目标</strong>
            <ul>
              ${ch.goals.map((g) => `<li>${T.escapeHtml(g)}</li>`).join('')}
            </ul>
          </div>
        </header>

        ${sectionsHtml}

        <footer class="chapter-footer">
          <div class="complete-bar">
            <div>
              <strong>${isDone ? '✅ 你已完成本章学习！' : '学完本章核心原理与代码模板了吗？'}</strong>
              <div style="font-size:12.5px;color:var(--text-muted)">标记掌握后会同步更新顶部与侧边栏的通关进度条</div>
            </div>
            <div style="display:flex;gap:8px">
              <button class="btn-subtle" id="chGoLabBtn">⚡ 去演练场实操</button>
              <button class="${isDone ? 'btn-secondary' : 'btn-primary'}" id="chToggleDoneBtn">
                ${isDone ? '✓ 已掌握（点击取消）' : '标记本章已掌握 ✓'}
              </button>
            </div>
          </div>

          <div class="prev-next-row">
            ${prevCh ? `
              <button class="pn-card" data-nav-ch="${prevCh.id}">
                <small>← 上一章</small>
                <strong>${prevCh.num}. ${T.escapeHtml(prevCh.title)}</strong>
              </button>
            ` : `<div></div>`}
            ${nextCh ? `
              <button class="pn-card next" data-nav-ch="${nextCh.id}">
                <small>下一章 →</small>
                <strong>${nextCh.num}. ${T.escapeHtml(nextCh.title)}</strong>
              </button>
            ` : `
              <button class="pn-card next" id="finishGoQuizBtn">
                <small>🎉 全部章节学完啦！</small>
                <strong>前往闯关题库检验学习成果 →</strong>
              </button>
            `}
          </div>
        </footer>
      </article>
    `;

    // Build Right TOC
    els.tocList.innerHTML = ch.sections.map((sec) => `
      <a href="#${sec.id}" class="toc-link" data-toc-target="${sec.id}">${T.escapeHtml(sec.title)}</a>
    `).join('');
    els.tocList.querySelectorAll('[data-toc-target]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.getElementById(link.dataset.tocTarget);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    els.tocBookmarkBtn.textContent = isBookmarked ? '★ 已收藏本章' : '☆ 收藏重点章节';
    els.tocBookmarkBtn.onclick = () => {
      const now = T.storage.toggleBookmark(ch.id);
      els.tocBookmarkBtn.textContent = now ? '★ 已收藏本章' : '☆ 收藏重点章节';
      T.toast(now ? '已加入重点收藏章节' : '已取消收藏');
    };
    els.tocBackTopBtn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });

    bindCodePanels(els.viewContainer, tabsMap);

    document.getElementById('chToggleDoneBtn').addEventListener('click', () => {
      const done = T.storage.toggleChapterCompleted(ch.id);
      updateProgressUI();
      renderSidebar();
      renderLearnView();
      T.toast(done ? `🎉 第 ${ch.num} 章已标记为掌握！` : '已取消掌握标记');
    });

    document.getElementById('chGoLabBtn').addEventListener('click', () => navigate('labs'));
    els.viewContainer.querySelectorAll('[data-nav-ch]').forEach((btn) => {
      btn.addEventListener('click', () => navigate('learn', btn.dataset.navCh));
    });
    const finishQuizBtn = document.getElementById('finishGoQuizBtn');
    if (finishQuizBtn) finishQuizBtn.addEventListener('click', () => navigate('quiz'));

    renderSidebar();
  }

  // VIEW 4: AI Studio
  function renderAiStudioView() {
    const scenarios = T.aiScenarios || [];
    els.viewContainer.innerHTML = `
      <div class="chapter-header">
        <div class="chapter-meta-row">
          <span class="badge badge-cyan">🤖 AI + JavaWeb 核心特色模块</span>
          <span class="badge badge-accent">Cursor / 通义灵码 / 豆包 MarsCode</span>
        </div>
        <h1>AI 辅助全链路开发工坊：高分 Prompt 模板与人工审校清单</h1>
        <p class="chapter-summary">课程核心理念：用 AI 消灭繁琐样板代码，把精力留给架构设计、逻辑外键一致性与边界审校。直接复制下方高质量提示词即可在项目中使用。</p>
      </div>

      ${scenarios.map((s) => `
        <div class="lab-box" style="margin-bottom:20px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <div>
              <span class="badge badge-accent">${T.escapeHtml(s.phase)}</span>
              <span class="badge badge-cyan" style="margin-left:6px">推荐工具：${T.escapeHtml(s.tool)}</span>
            </div>
          </div>
          <h3 style="font-size:18px;margin-bottom:12px">${T.escapeHtml(s.title)}</h3>

          <div class="code-panel">
            <div class="code-panel-head">
              <span class="code-lang-label">✨ 标准结构化 Prompt 提示词（可直接复制发给 AI）</span>
              <button class="copy-code-btn" data-copy-raw="${encodeURIComponent(s.prompt)}">复制 Prompt</button>
            </div>
            <pre><code>${T.escapeHtml(s.prompt)}</code></pre>
          </div>

          <div class="code-panel">
            <div class="code-panel-head">
              <span class="code-lang-label">📦 AI 生成核心代码范例</span>
              <button class="copy-code-btn" data-copy-raw="${encodeURIComponent(s.output)}">复制代码</button>
            </div>
            <pre><code>${T.highlight(s.output, s.lang)}</code></pre>
          </div>

          <div class="callout warn" style="margin-bottom:0">
            <div class="callout-title">🧐 程序员必做的人工 Code Review 审校要点（防止 AI 埋坑）：</div>
            <ul style="margin:6px 0 0;padding-left:18px">
              ${s.checklist.map((item) => `<li>${T.escapeHtml(item)}</li>`).join('')}
            </ul>
          </div>
        </div>
      `).join('')}
    `;
    T.bindCopyButtons(els.viewContainer);
  }

  // VIEW 5: Full-Stack Cheat Sheet Reference
  function renderReferenceView() {
    const refs = T.references || [];
    const cats = ['全部', ...Array.from(new Set(refs.map((r) => r.cat)))];
    const kw = state.refKeyword.trim().toLowerCase();
    const filtered = refs.filter((r) => {
      const catOk = state.refCategory === '全部' || r.cat === state.refCategory;
      const kwOk = !kw || r.name.toLowerCase().includes(kw) || r.desc.toLowerCase().includes(kw) || r.ex.toLowerCase().includes(kw);
      return catOk && kwOk;
    });

    els.viewContainer.innerHTML = `
      <div class="chapter-header">
        <div class="chapter-meta-row">
          <span class="badge badge-accent">📖 随手即查</span>
          <span class="badge badge-emerald">涵盖后端注解 / MyBatis标签 / Vue3 / Docker</span>
        </div>
        <h1>Tlias 全栈核心注解、标签与运维命令速查词典</h1>
        <p class="chapter-summary">写代码忘记某个注解参数或 XML 标签写法？按分类或输入关键词一秒定位。</p>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px">
        <div class="filter-pills" style="margin:0">
          ${cats.map((c) => `
            <button class="filter-pill ${state.refCategory === c ? 'active' : ''}" data-ref-cat="${T.escapeHtml(c)}">${T.escapeHtml(c)}</button>
          `).join('')}
        </div>
        <input class="mini-input" id="refSearchInput" placeholder="过滤注解或命令名称..." value="${T.escapeHtml(state.refKeyword)}" style="min-width:220px" />
      </div>

      <div class="ref-grid">
        ${filtered.map((r) => `
          <div class="ref-card">
            <div class="ref-card-top">
              <code class="ref-name">${T.escapeHtml(r.name)}</code>
              <span class="badge badge-cyan">${T.escapeHtml(r.cat)}</span>
            </div>
            <p style="font-size:13px;color:var(--text-secondary);margin:0 0 10px">${T.escapeHtml(r.desc)}</p>
            <div class="code-panel" style="margin:0">
              <pre style="padding:9px 12px;font-size:12px"><code>${T.escapeHtml(r.ex)}</code></pre>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    els.viewContainer.querySelectorAll('[data-ref-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.refCategory = btn.dataset.refCat;
        renderReferenceView();
      });
    });
    const refInput = document.getElementById('refSearchInput');
    refInput.addEventListener('input', (e) => {
      state.refKeyword = e.target.value;
      renderReferenceView();
      const next = document.getElementById('refSearchInput');
      next.focus();
      next.setSelectionRange(next.value.length, next.value.length);
    });
  }

  // VIEW 6: Interactive Quiz & Interview Bank
  function renderQuizView() {
    const quizzes = T.quizzes || [];
    const interviews = T.interviews || [];
    const answeredCount = Object.keys(state.quizAnswers).length;
    const correctCount = quizzes.filter((q, idx) => state.quizAnswers[idx] === q.answer).length;

    let bodyHtml = '';
    if (state.quizMode === 'quiz') {
      bodyHtml = `
        <div class="complete-bar" style="margin-bottom:18px">
          <div>
            <strong>当前答题进度：${answeredCount} / ${quizzes.length} 题 · 答对 <span style="color:var(--emerald)">${correctCount}</span> 题</strong>
            <div style="font-size:12.5px;color:var(--text-muted)">每道题均浓缩自 200 集课程最容易踩坑的实战细节，点击选项即刻判分并展示原理解析</div>
          </div>
          <button class="btn-subtle" id="resetQuizBtn">↺ 重置重测</button>
        </div>

        ${quizzes.map((item, qIdx) => {
          const picked = state.quizAnswers[qIdx];
          const hasAnswered = picked !== undefined;
          return `
            <div class="quiz-card">
              <strong style="font-size:15px;display:block;margin-bottom:8px">${T.escapeHtml(item.q)}</strong>
              ${item.options.map((opt, oIdx) => {
                let cls = 'quiz-opt';
                if (hasAnswered) {
                  if (oIdx === item.answer) cls += ' correct';
                  else if (oIdx === picked) cls += ' wrong';
                }
                return `<button class="${cls}" data-q="${qIdx}" data-opt="${oIdx}" ${hasAnswered ? 'disabled' : ''}>${T.escapeHtml(opt)}</button>`;
              }).join('')}
              ${hasAnswered ? `
                <div class="callout ${picked === item.answer ? 'tip' : 'warn'}" style="margin:12px 0 0">
                  <div class="callout-title">${picked === item.answer ? '✅ 回答正确！' : '❌ 答错啦，记住这个关键点：'}</div>
                  ${T.escapeHtml(item.explain)}
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      `;
    } else {
      const cats = ['全部', ...Array.from(new Set(interviews.map((i) => i.cat)))];
      const list = interviews.map((item, idx) => ({ ...item, idx })).filter((item) =>
        state.interviewCat === '全部' || item.cat === state.interviewCat
      );
      bodyHtml = `
        <div class="filter-pills">
          ${cats.map((c) => `
            <button class="filter-pill ${state.interviewCat === c ? 'active' : ''}" data-qa-cat="${T.escapeHtml(c)}">${T.escapeHtml(c)}</button>
          `).join('')}
        </div>
        ${list.map((item) => {
          const open = state.openQaSet.has(item.idx);
          return `
            <div class="qa-item">
              <button class="qa-question" data-qa-idx="${item.idx}">
                <span><span class="badge badge-accent" style="margin-right:8px">${T.escapeHtml(item.cat)}</span>${T.escapeHtml(item.q)}</span>
                <span>${open ? '−' : '+'}</span>
              </button>
              ${open ? `<div class="qa-answer"><strong>满分回答话术（结合 Tlias 项目经历）：</strong><br/>${T.escapeHtml(item.a)}</div>` : ''}
            </div>
          `;
        }).join('')}
      `;
    }

    els.viewContainer.innerHTML = `
      <div class="chapter-header">
        <div class="chapter-meta-row">
          <span class="badge badge-rose">🏆 检验真本事</span>
          <span class="badge badge-amber">高频避坑自测 + 简历项目面试真题</span>
        </div>
        <h1>实战闯关自测与企业级高频面试题库</h1>
        <p class="chapter-summary">做完 10 道核心避坑闯关题，再把 Tlias 项目标准面试话术内化为自己的表达，真正做到学完能写、面试能讲。</p>
      </div>

      <div class="labs-switcher">
        <button class="lab-tab ${state.quizMode === 'quiz' ? 'active' : ''}" data-qmode="quiz">📝 1. 核心避坑闯关自测 (${quizzes.length}题)</button>
        <button class="lab-tab ${state.quizMode === 'interview' ? 'active' : ''}" data-qmode="interview">💼 2. Tlias 简历项目高频面试题库 (${interviews.length}题)</button>
      </div>

      ${bodyHtml}
    `;

    els.viewContainer.querySelectorAll('[data-qmode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.quizMode = btn.dataset.qmode;
        renderQuizView();
      });
    });
    els.viewContainer.querySelectorAll('[data-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.quizAnswers[Number(btn.dataset.q)] = Number(btn.dataset.opt);
        renderQuizView();
      });
    });
    const resetBtn = document.getElementById('resetQuizBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.quizAnswers = {};
        renderQuizView();
      });
    }
    els.viewContainer.querySelectorAll('[data-qa-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.interviewCat = btn.dataset.qaCat;
        renderQuizView();
      });
    });
    els.viewContainer.querySelectorAll('[data-qa-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.qaIdx);
        if (state.openQaSet.has(idx)) state.openQaSet.delete(idx);
        else state.openQaSet.add(idx);
        renderQuizView();
      });
    });
  }

  // VIEW 3.5: Feishu Companion Docs, Bug First-Aid Station & API Contracts
  function renderFeishuHubView() {
    const wiki = T.feishuWikiMeta || {};
    const days = T.feishu20Days || [];
    const bugs = T.bugFirstAid || [];
    const apis = T.apiContracts || [];

    let tabBody = '';
    if (state.feishuTab === 'days') {
      tabBody = `
        <div class="lab-box" style="margin-bottom:18px">
          <h3>🔗 飞书公开知识库《JavaWeb + AI (2024)》官方原版直达入口</h3>
          <p style="font-size:13.5px;color:var(--text-secondary);margin:0 0 12px">以下全部 20 天讲义的核心重点、易错提示（如 406 解决方案）及名站白话类比均已融入本站 16 章正文中，点击下方表格任意一行即可跳转到对应白话精讲章节：</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            <a class="btn-secondary" href="${wiki.rootUrl}" target="_blank" rel="noopener noreferrer">↗ 飞书《概述》总入口</a>
            <a class="btn-subtle" href="${wiki.introUrl}" target="_blank" rel="noopener noreferrer">↗ 《Web开发介绍》</a>
            <a class="btn-subtle" href="${wiki.apiDocUrl}" target="_blank" rel="noopener noreferrer">↗ 官方《接口文档》</a>
            <a class="btn-subtle" href="${wiki.qaDocUrl}" target="_blank" rel="noopener noreferrer">↗ 官方《阶段技术问答题目》</a>
          </div>
        </div>

        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>飞书编号</th><th>所属阶段 (共20天)</th><th>飞书讲义标题</th><th>核心掌握要点</th><th>本站白话精讲</th></tr>
            </thead>
            <tbody>
              ${days.map((d) => `
                <tr>
                  <td><span class="badge badge-accent">${T.escapeHtml(d.day)}</span></td>
                  <td style="white-space:nowrap;font-size:12.5px;color:var(--text-muted)">${T.escapeHtml(d.phase)}</td>
                  <td><strong>${T.escapeHtml(d.title)}</strong></td>
                  <td style="font-size:13px;color:var(--text-secondary)">${T.escapeHtml(d.keyPoints)}</td>
                  <td style="white-space:nowrap">
                    <button class="btn-subtle" data-jump-ch="${d.targetCh}" style="padding:4px 10px;color:var(--cyan)">进入精讲 →</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else if (state.feishuTab === 'bugs') {
      const kw = state.bugKeyword.trim().toLowerCase();
      const filteredBugs = bugs.filter((b) =>
        !kw || b.tag.toLowerCase().includes(kw) || b.err.toLowerCase().includes(kw) || b.plainWhy.toLowerCase().includes(kw) || b.fix.toLowerCase().includes(kw)
      );
      tabBody = `
        <div class="complete-bar" style="margin-bottom:18px">
          <div>
            <strong>🚑 遇到红字报错别慌！把报错关键词（如 <code>406</code>、<code>401</code>、<code>BindingException</code>、<code>CORS</code>、<code>8080</code>）输入右侧一秒查药方</strong>
            <div style="font-size:12.5px;color:var(--text-muted)">每条报错都先用大白话告诉你“电脑到底在抱怨什么”，再给 30 秒必好修复步骤</div>
          </div>
          <input class="mini-input" id="bugSearchInput" placeholder="输入报错码或异常名过滤..." value="${T.escapeHtml(state.bugKeyword)}" style="min-width:240px" />
        </div>

        ${filteredBugs.map((b) => `
          <div class="lab-box" style="margin-bottom:14px">
            <div style="margin-bottom:8px"><span class="badge badge-rose">🚨 ${T.escapeHtml(b.tag)}</span></div>
            <h3 style="margin:0 0 10px;font-size:15.5px;color:var(--rose)"><code>${T.escapeHtml(b.err)}</code></h3>
            <div class="callout ai" style="margin:0 0 10px">
              <div class="callout-title">🗣️ 大白话翻译：为什么会报这个错？</div>
              ${T.escapeHtml(b.plainWhy)}
            </div>
            <div class="callout tip" style="margin:0">
              <div class="callout-title">💊 30 秒修复药方：</div>
              ${T.escapeHtml(b.fix)}
            </div>
          </div>
        `).join('')}
      `;
    } else {
      tabBody = `
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>业务模块</th><th>请求方式</th><th>请求路径</th><th>请求入参格式</th><th>标准响应 Result 示例</th><th>关键实现说明</th></tr>
            </thead>
            <tbody>
              ${apis.map((a) => `
                <tr>
                  <td><strong>${T.escapeHtml(a.mod)}</strong></td>
                  <td><span class="badge ${a.method.includes('GET') ? 'badge-emerald' : a.method.includes('DELETE') ? 'badge-rose' : 'badge-amber'}">${T.escapeHtml(a.method)}</span></td>
                  <td><code>${T.escapeHtml(a.path)}</code></td>
                  <td style="font-size:12.5px">${T.escapeHtml(a.req)}</td>
                  <td><code style="font-size:12px">${T.escapeHtml(a.resp)}</code></td>
                  <td style="font-size:12.5px;color:var(--text-secondary)">${T.escapeHtml(a.note)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    els.viewContainer.innerHTML = `
      <div class="chapter-header">
        <div class="chapter-meta-row">
          <span class="badge badge-amber">📚 视频官方配套知识库融合</span>
          <span class="badge badge-cyan">零基础防卡死护航</span>
        </div>
        <h1>飞书 20 天官方讲义全景导航 · 新手报错急救站</h1>
        <p class="chapter-summary">将视频配套飞书云文档《JavaWeb + AI (2024)》的全部 20 天讲义、标准接口契约与最容易卡住新手的 10 大报错整合在一处，随查随懂。</p>
      </div>

      <div class="labs-switcher">
        <button class="lab-tab ${state.feishuTab === 'days' ? 'active' : ''}" data-ftab="days">🗂 1. 飞书 20 天讲义对照导航</button>
        <button class="lab-tab ${state.feishuTab === 'bugs' ? 'active' : ''}" data-ftab="bugs">🚑 2. 新手怕报错 · 30秒急救箱 (${bugs.length}例)</button>
        <button class="lab-tab ${state.feishuTab === 'apis' ? 'active' : ''}" data-ftab="apis">📜 3. Tlias 官方接口文档速查</button>
      </div>

      ${tabBody}
    `;

    els.viewContainer.querySelectorAll('[data-ftab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.feishuTab = btn.dataset.ftab;
        renderFeishuHubView();
      });
    });
    els.viewContainer.querySelectorAll('[data-jump-ch]').forEach((btn) => {
      btn.addEventListener('click', () => navigate('learn', btn.dataset.jumpCh));
    });
    const bugInput = document.getElementById('bugSearchInput');
    if (bugInput) {
      bugInput.addEventListener('input', (e) => {
        state.bugKeyword = e.target.value;
        renderFeishuHubView();
        const next = document.getElementById('bugSearchInput');
        next.focus();
        next.setSelectionRange(next.value.length, next.value.length);
      });
    }
  }

  // Router & Main Render Dispatcher
  function renderApp() {
    els.appShell.classList.toggle('is-learn-mode', state.view === 'learn');
    els.mainNav.querySelectorAll('.nav-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === state.view);
    });

    updateProgressUI();

    if (state.view === 'home') renderHomeView();
    else if (state.view === 'learn') renderLearnView();
    else if (state.view === 'feishu-hub') renderFeishuHubView();
    else if (state.view === 'labs') T.renderLabsView(els.viewContainer);
    else if (state.view === 'ai-studio') renderAiStudioView();
    else if (state.view === 'reference') renderReferenceView();
    else if (state.view === 'quiz') renderQuizView();

    window.scrollTo({ top: 0 });
  }

  function navigate(view, subId) {
    state.view = view;
    if (view === 'learn' && subId) state.chapterId = subId;
    const hash = view === 'learn' ? `#/learn/${state.chapterId}` : `#/${view}`;
    if (window.location.hash !== hash) {
      history.pushState(null, '', hash);
    }
    renderApp();
  }

  function syncFromHash() {
    const raw = (window.location.hash || '#/home').replace(/^#\/?/, '');
    const [v, sub] = raw.split('/');
    const validViews = new Set(['home', 'learn', 'feishu-hub', 'labs', 'ai-studio', 'reference', 'quiz']);
    state.view = validViews.has(v) ? v : 'home';
    if (state.view === 'learn' && sub && chapters.some((c) => c.id === sub)) {
      state.chapterId = sub;
    }
    renderApp();
  }

  window.addEventListener('hashchange', syncFromHash);
  els.mainNav.querySelectorAll('.nav-pill').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.view));
  });
  els.headerProgressChip.addEventListener('click', () => navigate('home'));

  // Global Search (Ctrl+K)
  function buildSearchCorpus() {
    const items = [];
    chapters.forEach((ch) => {
      const secText = ch.sections.map((s) => s.title + ' ' + (s.html || '').replace(/<[^>]+>/g, ' ')).join(' ');
      items.push({
        scope: 'chapter',
        badge: `第${ch.num}章`,
        title: ch.title,
        snippet: ch.summary,
        haystack: (ch.title + ' ' + ch.badge + ' ' + (ch.feishuDoc || '') + ' ' + ch.summary + ' ' + secText).toLowerCase(),
        act: () => navigate('learn', ch.id)
      });
    });
    (T.bugFirstAid || []).forEach((b) => {
      items.push({
        scope: 'bug',
        badge: '报错急救',
        title: b.err,
        snippet: b.plainWhy,
        haystack: (b.tag + ' ' + b.err + ' ' + b.plainWhy + ' ' + b.fix).toLowerCase(),
        act: () => {
          state.feishuTab = 'bugs';
          state.bugKeyword = '';
          navigate('feishu-hub');
        }
      });
    });
    (T.dbTables || []).forEach((tb) => {
      items.push({
        scope: 'table',
        badge: '数据表',
        title: `${tb.name}（${tb.cnName}）`,
        snippet: tb.rel,
        haystack: (tb.name + ' ' + tb.cnName + ' ' + tb.rel + ' ' + tb.ddl).toLowerCase(),
        act: () => navigate('labs')
      });
    });
    (T.aiScenarios || []).forEach((ai) => {
      items.push({
        scope: 'ai',
        badge: 'AI 工坊',
        title: ai.title,
        snippet: ai.phase + ' · ' + ai.tool,
        haystack: (ai.title + ' ' + ai.prompt + ' ' + ai.output).toLowerCase(),
        act: () => navigate('ai-studio')
      });
    });
    (T.references || []).forEach((r) => {
      items.push({
        scope: 'ref',
        badge: r.cat,
        title: r.name,
        snippet: r.desc,
        haystack: (r.name + ' ' + r.cat + ' ' + r.desc + ' ' + r.ex).toLowerCase(),
        act: () => {
          state.refCategory = '全部';
          state.refKeyword = r.name;
          navigate('reference');
        }
      });
    });
    (T.interviews || []).forEach((iv, idx) => {
      items.push({
        scope: 'interview',
        badge: '面试真题',
        title: iv.q,
        snippet: iv.a.slice(0, 80) + '...',
        haystack: (iv.q + ' ' + iv.a).toLowerCase(),
        act: () => {
          state.quizMode = 'interview';
          state.interviewCat = '全部';
          state.openQaSet.add(idx);
          navigate('quiz');
        }
      });
    });
    return items;
  }

  const corpus = buildSearchCorpus();

  function renderSearchHits() {
    const kw = els.globalSearchInput.value.trim().toLowerCase();
    const hits = corpus.filter((item) => {
      const scopeOk = state.searchScope === 'all' || item.scope === state.searchScope;
      const kwOk = !kw || item.haystack.includes(kw);
      return scopeOk && kwOk;
    }).slice(0, 24);

    if (!hits.length) {
      els.globalSearchResults.innerHTML = `<div style="padding:24px;text-align:center;color:var(--text-muted)">未找到匹配内容，试试搜“Transactional”、“LEFT JOIN”、“JWT”、“Docker”</div>`;
      return;
    }

    els.globalSearchResults.innerHTML = hits.map((h, i) => `
      <button class="search-hit" data-hit-idx="${i}">
        <div>
          <strong style="font-size:14px">${T.escapeHtml(h.title)}</strong>
          <div style="font-size:12px;color:var(--text-muted);margin-top:2px">${T.escapeHtml(h.snippet)}</div>
        </div>
        <span class="badge badge-accent" style="flex-shrink:0">${T.escapeHtml(h.badge)}</span>
      </button>
    `).join('');

    els.globalSearchResults.querySelectorAll('[data-hit-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hit = hits[Number(btn.dataset.hitIdx)];
        closeSearch();
        if (hit) hit.act();
      });
    });
  }

  function openSearch() {
    els.searchModal.hidden = false;
    els.searchModal.setAttribute('aria-hidden', 'false');
    renderSearchHits();
    setTimeout(() => els.globalSearchInput.focus(), 20);
  }
  function closeSearch() {
    els.searchModal.hidden = true;
    els.searchModal.setAttribute('aria-hidden', 'true');
  }

  els.searchTrigger.addEventListener('click', openSearch);
  els.searchCloseBtn.addEventListener('click', closeSearch);
  els.searchModal.addEventListener('click', (e) => {
    if (e.target === els.searchModal) closeSearch();
  });
  els.globalSearchInput.addEventListener('input', renderSearchHits);
  els.searchFilterTabs.querySelectorAll('.search-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.searchScope = tab.dataset.scope;
      els.searchFilterTabs.querySelectorAll('.search-tab').forEach((t) => t.classList.toggle('active', t === tab));
      renderSearchHits();
    });
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (els.searchModal.hidden) openSearch();
      else closeSearch();
    } else if (e.key === 'Escape' && !els.searchModal.hidden) {
      closeSearch();
    }
  });

  // Initial boot
  syncFromHash();
})();
