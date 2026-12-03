(function () {
  window.TLIAS = window.TLIAS || {};

  // Persistent in-memory sandbox state for Lab 1
  const sandboxState = {
    loggedIn: true,
    subTab: 'emp', // 'emp' | 'dept'
    searchName: '',
    searchGender: '',
    depts: [
      { id: 1, name: '学工部', updateTime: '2026-11-20 10:00' },
      { id: 2, name: '教研部', updateTime: '2026-11-25 14:30' },
      { id: 3, name: '咨询部', updateTime: '2026-12-01 09:15' }
    ],
    emps: [
      { id: 1, name: '令狐冲', gender: 1, job: '讲师', deptId: 2, deptName: '教研部', exprCount: 2 },
      { id: 2, name: '任盈盈', gender: 2, job: '班主任', deptId: 1, deptName: '学工部', exprCount: 1 },
      { id: 3, name: '风清扬', gender: 1, job: '院长(未分部门)', deptId: null, deptName: 'NULL (LEFT JOIN保留)', exprCount: 3 }
    ],
    newDeptName: '',
    newEmpName: '',
    newEmpGender: '1',
    newEmpDept: '2',
    newEmpCompany: '黑马研究院',
    trace: {
      ok: true,
      method: 'GET',
      url: '/api/emps?page=1&pageSize=10',
      interceptor: '✅ Token 验签通过 → CurrentHolder.setCurrentId(1)',
      service: 'PageHelper.startPage(1, 10) 开启线程分页拦截',
      sql: `SELECT e.*, d.name deptName FROM emp e LEFT JOIN dept d ON e.dept_id = d.id ORDER BY e.update_time DESC LIMIT 0, 10`,
      response: `{ "code": 1, "msg": "success", "data": { "total": 3, "rows": [...] } }`,
      clean: 'afterCompletion() → CurrentHolder.remove() 已清理线程变量'
    }
  };

  // Lab 2 Dynamic SQL state
  const sqlLabState = {
    name: '张',
    gender: '1',
    hasDate: true,
    mode: 'safe', // 'safe' (#{}) | 'unsafe' (${})
    batchIds: [1, 3, 5]
  };

  // Lab 3 Pipeline state
  let activeScenarioIdx = 3;
  const pipelineScenarios = [
    {
      label: '① POST /login 登录签发令牌',
      desc: '白名单放行路径：不校验旧 Token，核对账号密码后签发包含 empId 的 JWT 令牌',
      nodes: [
        { name: '1. Vue3 Axios 请求发起', detail: 'POST /api/login {"username":"admin","password":"123"}', state: 'pass' },
        { name: '2. Vite / Nginx 反向代理', detail: '剥离 /api 前缀 → 转发至 http://localhost:8080/login', state: 'pass' },
        { name: '3. TokenInterceptor.preHandle()', detail: '命中 excludePathPatterns("/login") 白名单，直接放行！', state: 'pass' },
        { name: '4. LoginController -> EmpService', detail: '查询 emp 表核对账密成功，调用 JwtUtils.generateToken({id:1})', state: 'pass' },
        { name: '5. AOP @LogOperation 切面', detail: '登录接口未标注 @LogOperation，跳过切面增强', state: 'skip' },
        { name: '6. 响应前端缓存 Token', detail: '返回 {code:1, data:{id:1, token:"eyJhbG..."}} 存入 localStorage', state: 'pass' }
      ]
    },
    {
      label: '② GET /emps 未登录无 Token',
      desc: '安全阻断：未携带请求头 token，在拦截器层直接打回 HTTP 401',
      nodes: [
        { name: '1. 浏览器直接访问受保护接口', detail: 'GET /api/emps (请求头无 token 字段)', state: 'pass' },
        { name: '2. TokenInterceptor.preHandle()', detail: '检测到 token == null，设置状态码 401 Unauthorized，return false！', state: 'block' },
        { name: '3. Controller / Service / Mapper', detail: '已被拦截器阻断，业务代码完全不会执行', state: 'skip' },
        { name: '4. 前端 request.js 响应拦截器', detail: '捕获 error.response.status === 401，弹出提示并 router.push("/login")', state: 'block' }
      ]
    },
    {
      label: '③ GET /emps 令牌被篡改或过期',
      desc: '数字签名防伪验证：Payload 被改动哪怕 1 个字符，HMAC-SHA256 签名比对立即抛异常',
      nodes: [
        { name: '1. 携带伪造或超期 Token 请求', detail: 'Header[token]: eyJhbGci...篡改Payload...xyz', state: 'pass' },
        { name: '2. JwtUtils.parseToken(token)', detail: '抛出 SignatureException / ExpiredJwtException，验签失败 → 响应 401！', state: 'block' },
        { name: '3. Controller / Service 业务层', detail: '未通过门禁，拒绝执行任何数据库查询', state: 'skip' }
      ]
    },
    {
      label: '④ POST /depts 合法 Token + AOP 审计日志',
      desc: '完整企业级闭环：JWT 验签 → ThreadLocal 绑定用户 ID → AOP 环绕计时落库 → 线程变量清理',
      nodes: [
        { name: '1. Axios 请求拦截器自动挂载令牌', detail: 'POST /api/depts {"name":"AI研发部"} + Header[token]', state: 'pass' },
        { name: '2. TokenInterceptor.preHandle()', detail: 'JWT 解析成功拿到 empId = 1 → 调用 CurrentHolder.setCurrentId(1)', state: 'pass' },
        { name: '3. OperationLogAspect (@Around 前置)', detail: '识别 @LogOperation 注解，记录起始毫秒时间戳 start', state: 'pass' },
        { name: '4. DeptController.add() 目标业务', detail: 'joinPoint.proceed() 执行部门入库，返回 Result.success()', state: 'pass' },
        { name: '5. OperationLogAspect (@Around 后置)', detail: 'CurrentHolder.getCurrentId() 拿到操作人 1，连同耗时写入 operate_log 表！', state: 'pass' },
        { name: '6. TokenInterceptor.afterCompletion()', detail: '执行 CurrentHolder.remove() 清空 ThreadLocal，防止线程池复用串号！', state: 'pass' }
      ]
    }
  ];

  // Lab 4 Active DB Table
  let activeTableIdx = 1; // default 'emp'
  let currentLabTab = 'sandbox'; // 'sandbox' | 'sql' | 'pipeline' | 'db'

  function renderLab1Sandbox() {
    const filteredEmps = sandboxState.emps.filter((e) => {
      const matchName = !sandboxState.searchName || e.name.includes(sandboxState.searchName);
      const matchGender = !sandboxState.searchGender || String(e.gender) === String(sandboxState.searchGender);
      return matchName && matchGender;
    });

    const leftBody = sandboxState.subTab === 'emp'
      ? `
        <div class="mini-form-row">
          <input class="mini-input" id="sbSearchName" placeholder="员工姓名模糊查..." value="${TLIAS.escapeHtml(sandboxState.searchName)}" style="width:135px" />
          <select class="mini-select" id="sbSearchGender">
            <option value="" ${sandboxState.searchGender === '' ? 'selected' : ''}>全部性别</option>
            <option value="1" ${sandboxState.searchGender === '1' ? 'selected' : ''}>男 (1)</option>
            <option value="2" ${sandboxState.searchGender === '2' ? 'selected' : ''}>女 (2)</option>
          </select>
          <button class="btn-primary" id="sbBtnQueryEmp" style="padding:6px 12px">查询分页</button>
        </div>

        <div class="data-table-wrap" style="margin:10px 0 14px">
          <table class="data-table">
            <thead><tr><th>ID</th><th>姓名</th><th>性别</th><th>所属部门 (LEFT JOIN)</th><th>工作经历</th></tr></thead>
            <tbody>
              ${filteredEmps.map((e) => `
                <tr>
                  <td>${e.id}</td>
                  <td><strong>${TLIAS.escapeHtml(e.name)}</strong></td>
                  <td>${e.gender === 1 ? '男' : '女'}</td>
                  <td><span class="badge ${e.deptId ? 'badge-cyan' : 'badge-amber'}">${TLIAS.escapeHtml(e.deptName)}</span></td>
                  <td>${e.exprCount} 段</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div style="padding-top:12px;border-top:1px solid var(--border)">
          <div style="font-size:12.5px;font-weight:700;margin-bottom:8px;color:var(--cyan)">➕ 模拟新增员工（含一对多工作经历 + @Transactional 事务）</div>
          <div class="mini-form-row">
            <input class="mini-input" id="sbNewEmpName" placeholder="新员工姓名" value="${TLIAS.escapeHtml(sandboxState.newEmpName)}" style="width:110px" />
            <select class="mini-select" id="sbNewEmpDept">
              ${sandboxState.depts.map((d) => `<option value="${d.id}" ${String(d.id) === String(sandboxState.newEmpDept) ? 'selected' : ''}>${TLIAS.escapeHtml(d.name)}</option>`).join('')}
            </select>
            <input class="mini-input" id="sbNewEmpCompany" placeholder="过往经历公司" value="${TLIAS.escapeHtml(sandboxState.newEmpCompany)}" style="width:125px" />
            <button class="btn-secondary" id="sbBtnAddEmp" style="padding:6px 12px">提交保存</button>
          </div>
        </div>
      `
      : `
        <div class="mini-form-row">
          <input class="mini-input" id="sbNewDeptName" placeholder="输入新部门名称(唯一)" value="${TLIAS.escapeHtml(sandboxState.newDeptName)}" />
          <button class="btn-primary" id="sbBtnAddDept" style="padding:6px 12px">POST 新增部门</button>
        </div>
        <p style="font-size:12px;color:var(--text-muted);margin:0 0 8px">提示：尝试删除“教研部”将触发【逻辑外键业务保护异常】；新增一个空部门则可正常删除！</p>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead><tr><th>ID</th><th>部门名称</th><th>更新时间</th><th>操作</th></tr></thead>
            <tbody>
              ${sandboxState.depts.map((d) => `
                <tr>
                  <td>${d.id}</td>
                  <td><strong>${TLIAS.escapeHtml(d.name)}</strong></td>
                  <td>${d.updateTime}</td>
                  <td><button class="btn-subtle sb-del-dept" data-id="${d.id}" style="padding:3px 9px;color:var(--rose)">删除</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;

    const t = sandboxState.trace;
    return `
      <div class="lab-split">
        <div class="lab-box">
          <div class="mini-tlias-bar">
            <span><strong>🎓 Tlias 智能学习辅助系统</strong>（微型前端模拟器）</span>
            <button class="btn-subtle" id="sbToggleAuth" style="padding:3px 9px;background:rgba(255,255,255,0.14);color:#fff;border:none">
              ${sandboxState.loggedIn ? '🟢 JWT 已登录 (点击模拟未登录)' : '🔴 未携带 Token (点击恢复登录)'}
            </button>
          </div>
          <div class="filter-pills" style="margin-bottom:12px">
            <button class="filter-pill ${sandboxState.subTab === 'emp' ? 'active' : ''}" data-sb-tab="emp">员工管理 (多表+一对多)</button>
            <button class="filter-pill ${sandboxState.subTab === 'dept' ? 'active' : ''}" data-sb-tab="dept">部门管理 (唯一约束+删除保护)</button>
          </div>
          ${leftBody}
        </div>

        <div class="lab-box">
          <h3>
            <span>🔍 后端三层架构与 SQL 实时透视仪</span>
            <span class="badge ${t.ok ? 'badge-emerald' : 'badge-rose'}">${t.ok ? 'HTTP 200' : '拦截 / 业务异常'}</span>
          </h3>
          <div class="trace-step ${t.ok ? 'ok' : 'error'}">
            <strong>1. HTTP 请求报文</strong>
            <code>${TLIAS.escapeHtml(t.method)} ${TLIAS.escapeHtml(t.url)}</code><br/>
            Header[token]: <code>${sandboxState.loggedIn ? 'eyJhbGciOiJIUzI1NiJ9.empId_1...' : '(空)'}</code>
          </div>
          <div class="trace-step ${t.ok ? 'ok' : 'error'}">
            <strong>2. 登录拦截器 & ThreadLocal</strong>
            ${TLIAS.escapeHtml(t.interceptor)}
          </div>
          <div class="trace-step ${t.ok ? 'ok' : 'error'}">
            <strong>3. Service 业务逻辑与事务控制</strong>
            ${TLIAS.escapeHtml(t.service)}
          </div>
          <div class="code-panel" style="margin:10px 0">
            <div class="code-panel-head"><span class="code-lang-label">4. MyBatis 执行 SQL</span></div>
            <pre><code>${TLIAS.highlight(t.sql, 'sql')}</code></pre>
          </div>
          <div class="code-panel" style="margin:10px 0 0">
            <div class="code-panel-head"><span class="code-lang-label">5. Controller 返回 Result JSON</span></div>
            <pre><code>${TLIAS.highlight(t.response, 'json')}</code></pre>
          </div>
        </div>
      </div>
    `;
  }

  function renderLab2DynamicSql() {
    const clauses = [];
    const params = [];
    if (sqlLabState.name.trim() !== '') {
      if (sqlLabState.mode === 'safe') {
        clauses.push(`e.name LIKE CONCAT('%', ?, '%')`);
        params.push(`"${sqlLabState.name.trim()}" (String)`);
      } else {
        clauses.push(`e.name LIKE '%${sqlLabState.name.trim()}%'`);
      }
    }
    if (sqlLabState.gender !== '') {
      clauses.push(sqlLabState.mode === 'safe' ? `e.gender = ?` : `e.gender = ${sqlLabState.gender}`);
      if (sqlLabState.mode === 'safe') params.push(`${sqlLabState.gender} (Integer)`);
    }
    if (sqlLabState.hasDate) {
      clauses.push(sqlLabState.mode === 'safe' ? `e.entry_date BETWEEN ? AND ?` : `e.entry_date BETWEEN '2023-01-01' AND '2026-12-31'`);
      if (sqlLabState.mode === 'safe') params.push(`"2023-01-01", "2026-12-31" (LocalDate)`);
    }

    const whereBlock = clauses.length > 0 ? `\nWHERE ${clauses.join('\n  AND ')}` : '\n-- 所有 <if> 均不成立，<where> 标签自动不生成 WHERE 关键字！';
    const finalSelectSql = `SELECT e.*, d.name deptName\nFROM emp e LEFT JOIN dept d ON e.dept_id = d.id${whereBlock}\nORDER BY e.update_time DESC`;

    const batchDeleteSql = sqlLabState.batchIds.length > 0
      ? `DELETE FROM emp WHERE id IN (${sqlLabState.batchIds.map(() => '?').join(', ')})\n-- Parameters: ${sqlLabState.batchIds.join(', ')}`
      : `-- 未勾选任何 ID，前端应禁用批量删除按钮防止空 IN () 语法错误！`;

    const injectionTriggered = sqlLabState.mode === 'unsafe' && sqlLabState.name.includes("'");

    return `
      <div class="lab-split">
        <div class="lab-box">
          <h3>🎛 动态查询条件与防注入控制台</h3>
          <div style="display:flex;flex-direction:column;gap:12px">
            <label style="font-size:13px">
              <strong>员工姓名 (name)：</strong>
              <button class="btn-subtle" id="sqlTryInjectBtn" style="padding:2px 8px;margin-left:6px">⚡ 填入 SQL 注入攻击串测试</button>
              <input class="mini-input" id="sqlInputName" value="${TLIAS.escapeHtml(sqlLabState.name)}" placeholder="留空观察 <where> 自动消去首个 AND" style="width:100%;margin-top:6px" />
            </label>

            <div class="mini-form-row" style="margin:0">
              <label style="font-size:13px">
                <strong>性别 (gender)：</strong>
                <select class="mini-select" id="sqlInputGender">
                  <option value="" ${sqlLabState.gender === '' ? 'selected' : ''}>不限 (null)</option>
                  <option value="1" ${sqlLabState.gender === '1' ? 'selected' : ''}>1 - 男</option>
                  <option value="2" ${sqlLabState.gender === '2' ? 'selected' : ''}>2 - 女</option>
                </select>
              </label>
              <label style="font-size:13px;display:flex;align-items:center;gap:6px">
                <input type="checkbox" id="sqlInputDate" ${sqlLabState.hasDate ? 'checked' : ''} />
                <span>传入入职起止日期 (begin &amp; end)</span>
              </label>
            </div>

            <div>
              <strong style="font-size:13px;display:block;margin-bottom:6px">占位符模式对比（面试高频必考）：</strong>
              <div class="filter-pills" style="margin:0">
                <button class="filter-pill ${sqlLabState.mode === 'safe' ? 'active' : ''}" data-sql-mode="safe">🔒 #{} PreparedStatement 预编译（安全推荐）</button>
                <button class="filter-pill ${sqlLabState.mode === 'unsafe' ? 'active' : ''}" data-sql-mode="unsafe">⚠️ \${} 字符串原样拼接（演示注入漏洞）</button>
              </div>
            </div>

            <div style="padding-top:12px;border-top:1px solid var(--border)">
              <strong style="font-size:13px;display:block;margin-bottom:6px">&lt;foreach&gt; 批量删除员工 ID 勾选：</strong>
              <div class="mini-form-row" style="margin:0">
                ${[1, 2, 3, 5, 8].map((id) => `
                  <label class="btn-subtle" style="cursor:pointer">
                    <input type="checkbox" class="sql-batch-chk" value="${id}" ${sqlLabState.batchIds.includes(id) ? 'checked' : ''} /> ID=${id}
                  </label>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <div class="lab-box">
          <h3><span>⚡ MyBatis 动态解析编译结果</span></h3>
          ${injectionTriggered ? `
            <div class="callout danger" style="margin-top:0">
              <div class="callout-title">🚨 检测到严重 SQL 注入漏洞！</div>
              由于使用了 <code>\${name}</code> 原样拼接，黑客输入的单引号闭合了原 LIKE 字符串并注入了恒真条件 <code>OR '1'='1'</code>，导致全表隐私数据被拖库！请立即切回 <code>#{}</code> 观察预编译防护效果！
            </div>
          ` : ''}
          <div class="code-panel" style="margin-top:0">
            <div class="code-panel-head"><span class="code-lang-label">&lt;where&gt; + &lt;if&gt; 最终生成的 SQL</span></div>
            <pre><code>${TLIAS.highlight(finalSelectSql, 'sql')}</code></pre>
          </div>
          ${sqlLabState.mode === 'safe' ? `
            <div class="trace-step ok">
              <strong>PreparedStatement 安全绑定参数列表：</strong>
              <code>${params.length ? TLIAS.escapeHtml(params.join(' , ')) : '(无参数)'}</code>
            </div>
          ` : ''}
          <div class="code-panel" style="margin-bottom:0">
            <div class="code-panel-head"><span class="code-lang-label">&lt;foreach&gt; 批量删除生成的 SQL</span></div>
            <pre><code>${TLIAS.highlight(batchDeleteSql, 'sql')}</code></pre>
          </div>
        </div>
      </div>
    `;
  }

  function renderLab3Pipeline() {
    const sc = pipelineScenarios[activeScenarioIdx];
    return `
      <div class="lab-box" style="margin-bottom:16px">
        <h3>🔐 选择请求场景，观察后端拦截器、ThreadLocal 与 AOP 切面的执行顺序</h3>
        <div class="filter-pills" style="margin-bottom:10px">
          ${pipelineScenarios.map((s, idx) => `
            <button class="filter-pill ${idx === activeScenarioIdx ? 'active' : ''}" data-pipe-idx="${idx}">${TLIAS.escapeHtml(s.label)}</button>
          `).join('')}
        </div>
        <p style="margin:0;font-size:13.5px;color:var(--text-secondary)"><strong>当前场景说明：</strong>${TLIAS.escapeHtml(sc.desc)}</p>
      </div>

      <div class="lab-box">
        <div class="pipeline-track">
          ${sc.nodes.map((n) => `
            <div class="pipe-node ${n.state}">
              <div>
                <strong>${TLIAS.escapeHtml(n.name)}</strong>
                <div style="font-size:12.5px;color:var(--text-secondary);margin-top:2px">${TLIAS.escapeHtml(n.detail)}</div>
              </div>
              <span class="badge ${n.state === 'pass' ? 'badge-emerald' : n.state === 'block' ? 'badge-rose' : 'badge-amber'}">
                ${n.state === 'pass' ? '✓ 执行通过' : n.state === 'block' ? '✕ 拦截中断' : '↷ 跳过'}
              </span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderLab4DbSchema() {
    const tables = window.TLIAS.dbTables || [];
    const tb = tables[activeTableIdx] || tables[0];
    return `
      <div class="lab-box" style="margin-bottom:16px">
        <h3>🗄 点击切换查看 Tlias 全部 7 张核心数据库表结构与关联关系</h3>
        <div class="filter-pills" style="margin-bottom:8px">
          ${tables.map((t, i) => `
            <button class="filter-pill ${i === activeTableIdx ? 'active' : ''}" data-db-idx="${i}">
              ${TLIAS.escapeHtml(t.name)} (${TLIAS.escapeHtml(t.cnName)})
            </button>
          `).join('')}
        </div>
        <div class="callout tip" style="margin:8px 0 0">
          <div class="callout-title">🔗 表关联与设计要点：${TLIAS.escapeHtml(tb.name)}（${TLIAS.escapeHtml(tb.cnName)}）</div>
          ${TLIAS.escapeHtml(tb.rel)}
        </div>
      </div>

      <div class="lab-split">
        <div class="lab-box">
          <h3>字段明细清单</h3>
          <div class="data-table-wrap" style="margin:0">
            <table class="data-table">
              <thead><tr><th>字段名</th><th>类型</th><th>约束/角色</th><th>业务说明</th></tr></thead>
              <tbody>
                ${tb.columns.map((c) => `
                  <tr>
                    <td><code>${TLIAS.escapeHtml(c[0])}</code></td>
                    <td>${TLIAS.escapeHtml(c[1])}</td>
                    <td><span class="badge badge-accent">${TLIAS.escapeHtml(c[2])}</span></td>
                    <td>${TLIAS.escapeHtml(c[3])}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="lab-box">
          <h3>建表 DDL 与典型业务 SQL</h3>
          <div class="code-panel" style="margin-top:0">
            <div class="code-panel-head">
              <span class="code-lang-label">CREATE TABLE ${TLIAS.escapeHtml(tb.name)}</span>
              <button class="copy-code-btn" data-copy-raw="${encodeURIComponent(tb.ddl)}">复制 DDL</button>
            </div>
            <pre><code>${TLIAS.highlight(tb.ddl, 'sql')}</code></pre>
          </div>
          <div class="code-panel" style="margin-bottom:0">
            <div class="code-panel-head"><span class="code-lang-label">高频业务 SQL 示例</span></div>
            <pre><code>${TLIAS.highlight(tb.sampleSql, 'sql')}</code></pre>
          </div>
        </div>
      </div>
    `;
  }

  window.TLIAS.renderLabsView = function (container) {
    function paint() {
      let bodyHtml = '';
      if (currentLabTab === 'sandbox') bodyHtml = renderLab1Sandbox();
      else if (currentLabTab === 'sql') bodyHtml = renderLab2DynamicSql();
      else if (currentLabTab === 'pipeline') bodyHtml = renderLab3Pipeline();
      else bodyHtml = renderLab4DbSchema();

      container.innerHTML = `
        <div class="chapter-header">
          <div class="chapter-meta-row">
            <span class="badge badge-accent">⚡ 交互式演练中心</span>
            <span class="badge badge-cyan">边点边看底层执行链路</span>
          </div>
          <h1>Tlias 全栈互动实战演练场</h1>
          <p class="chapter-summary">把抽象的后端拦截器、事务回滚、MyBatis 动态标签与 7 张表关联变成肉眼可见的实时交互实验。</p>
        </div>

        <div class="labs-switcher">
          <button class="lab-tab ${currentLabTab === 'sandbox' ? 'active' : ''}" data-lab="sandbox">🖥 1. Tlias 前后端抓包沙盒</button>
          <button class="lab-tab ${currentLabTab === 'sql' ? 'active' : ''}" data-lab="sql">🧬 2. MyBatis 动态 SQL 与防注入</button>
          <button class="lab-tab ${currentLabTab === 'pipeline' ? 'active' : ''}" data-lab="pipeline">🔐 3. JWT + ThreadLocal + AOP 链路</button>
          <button class="lab-tab ${currentLabTab === 'db' ? 'active' : ''}" data-lab="db">🗄 4. 7张核心表 ER 与 DDL 图谱</button>
        </div>

        <div id="labActiveBody">${bodyHtml}</div>
      `;
      bindLabEvents();
    }

    function checkSandboxAuth(method, url) {
      if (!sandboxState.loggedIn) {
        sandboxState.trace = {
          ok: false,
          method,
          url,
          interceptor: '❌ TokenInterceptor 拦截：请求头未携带 token，直接响应 HTTP 401 Unauthorized！',
          service: '(未进入 Controller / Service 层)',
          sql: '-- 拦截器已阻断请求，未执行任何数据库 SQL',
          response: `// HTTP Status: 401 Unauthorized\n// 前端 request.js 响应拦截器捕获 401 -> 自动跳转 /login`
        };
        paint();
        return false;
      }
      return true;
    }

    function bindLabEvents() {
      container.querySelectorAll('[data-lab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          currentLabTab = btn.dataset.lab;
          paint();
        });
      });

      // Lab 1 events
      const authBtn = container.querySelector('#sbToggleAuth');
      if (authBtn) {
        authBtn.addEventListener('click', () => {
          sandboxState.loggedIn = !sandboxState.loggedIn;
          checkSandboxAuth('GET', '/api/emps?page=1&pageSize=10');
          if (sandboxState.loggedIn) {
            sandboxState.trace.ok = true;
            sandboxState.trace.interceptor = '✅ 已重新登录签发 JWT → CurrentHolder.setCurrentId(1)';
            sandboxState.trace.service = '恢复正常访问权限';
            sandboxState.trace.sql = 'SELECT id, username, name FROM emp WHERE username = ?';
            sandboxState.trace.response = '{ "code": 1, "msg": "success", "data": { "id": 1, "token": "eyJhbG..." } }';
            paint();
          }
        });
      }

      container.querySelectorAll('[data-sb-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          sandboxState.subTab = btn.dataset.sbTab;
          paint();
        });
      });

      const qBtn = container.querySelector('#sbBtnQueryEmp');
      if (qBtn) {
        qBtn.addEventListener('click', () => {
          sandboxState.searchName = container.querySelector('#sbSearchName').value.trim();
          sandboxState.searchGender = container.querySelector('#sbSearchGender').value;
          const url = `/api/emps?page=1&pageSize=10&name=${sandboxState.searchName}&gender=${sandboxState.searchGender}`;
          if (!checkSandboxAuth('GET', url)) return;
          const conds = [];
          if (sandboxState.searchName) conds.push(`e.name LIKE CONCAT('%', '${sandboxState.searchName}', '%')`);
          if (sandboxState.searchGender) conds.push(`e.gender = ${sandboxState.searchGender}`);
          const whereSql = conds.length ? `\nWHERE ${conds.join(' AND ')}` : '';
          sandboxState.trace = {
            ok: true,
            method: 'GET',
            url,
            interceptor: '✅ Token 验签通过 → CurrentHolder.setCurrentId(1)',
            service: 'PageHelper.startPage(1, 10) 自动统计总数并追加 LIMIT',
            sql: `SELECT e.*, d.name deptName FROM emp e LEFT JOIN dept d ON e.dept_id = d.id${whereSql}\nORDER BY e.update_time DESC LIMIT 0, 10`,
            response: `{ "code": 1, "msg": "success", "data": { "total": ${sandboxState.emps.length}, "rows": [...] } }`
          };
          paint();
        });
      }

      const addEmpBtn = container.querySelector('#sbBtnAddEmp');
      if (addEmpBtn) {
        addEmpBtn.addEventListener('click', () => {
          const name = container.querySelector('#sbNewEmpName').value.trim();
          const deptId = Number(container.querySelector('#sbNewEmpDept').value);
          const company = container.querySelector('#sbNewEmpCompany').value.trim() || '某科技公司';
          sandboxState.newEmpName = name;
          sandboxState.newEmpDept = String(deptId);
          sandboxState.newEmpCompany = company;
          if (!checkSandboxAuth('POST', '/api/emps')) return;
          if (!name) {
            window.TLIAS.toast('请输入新员工姓名后再提交');
            return;
          }
          const deptObj = sandboxState.depts.find((d) => d.id === deptId);
          const newId = sandboxState.emps.length + 1;
          sandboxState.emps.unshift({
            id: newId,
            name,
            gender: 1,
            job: '讲师',
            deptId,
            deptName: deptObj ? deptObj.name : 'NULL',
            exprCount: 1
          });
          sandboxState.newEmpName = '';
          sandboxState.trace = {
            ok: true,
            method: 'POST',
            url: '/api/emps',
            interceptor: '✅ Token 验签通过 → CurrentHolder.setCurrentId(1) → 触发 @LogOperation 切面',
            service: '@Transactional(rollbackFor = Exception.class)：主表 @Options 回填 emp.id=' + newId + '，子表批量入库，finally 独立事务写 emp_log',
            sql: `INSERT INTO emp (name, dept_id, create_time) VALUES ('${name}', ${deptId}, NOW()); -- 回填 id=${newId}\nINSERT INTO emp_expr (emp_id, company) VALUES (${newId}, '${company}');\nINSERT INTO operate_log (operate_emp_id, method_name) VALUES (1, 'save');`,
            response: `{ "code": 1, "msg": "success", "data": null }`
          };
          paint();
        });
      }

      const addDeptBtn = container.querySelector('#sbBtnAddDept');
      if (addDeptBtn) {
        addDeptBtn.addEventListener('click', () => {
          const name = container.querySelector('#sbNewDeptName').value.trim();
          sandboxState.newDeptName = name;
          if (!checkSandboxAuth('POST', '/api/depts')) return;
          if (!name) {
            window.TLIAS.toast('部门名称不能为空');
            return;
          }
          if (sandboxState.depts.some((d) => d.name === name)) {
            sandboxState.trace = {
              ok: false,
              method: 'POST',
              url: '/api/depts',
              interceptor: '✅ Token 验签通过',
              service: '❌ MySQL 抛出 DuplicateKeyException → 被 GlobalExceptionHandler 全局捕获！',
              sql: `INSERT INTO dept (name, create_time, update_time) VALUES ('${name}', NOW(), NOW());`,
              response: `{ "code": 0, "msg": "'${name}' 已存在，请勿重复录入！", "data": null }`
            };
            paint();
            return;
          }
          const newId = (sandboxState.depts.reduce((m, d) => Math.max(m, d.id), 0)) + 1;
          sandboxState.depts.push({ id: newId, name, updateTime: '刚刚' });
          sandboxState.newDeptName = '';
          sandboxState.trace = {
            ok: true,
            method: 'POST',
            url: '/api/depts',
            interceptor: '✅ Token 验签通过 → @LogOperation 记录审计日志',
            service: 'DeptServiceImpl.add() 补全 createTime / updateTime',
            sql: `INSERT INTO dept (name, create_time, update_time) VALUES ('${name}', NOW(), NOW());`,
            response: `{ "code": 1, "msg": "success", "data": null }`
          };
          paint();
        });
      }

      container.querySelectorAll('.sb-del-dept').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = Number(btn.dataset.id);
          if (!checkSandboxAuth('DELETE', `/api/depts?id=${id}`)) return;
          const empCount = sandboxState.emps.filter((e) => e.deptId === id).length;
          if (empCount > 0) {
            sandboxState.trace = {
              ok: false,
              method: 'DELETE',
              url: `/api/depts?id=${id}`,
              interceptor: '✅ Token 验签通过',
              service: `❌ 逻辑外键保护拦截：empMapper.countByDeptId(${id}) 返回 ${empCount} > 0，抛出 BusinessException！`,
              sql: `SELECT COUNT(*) FROM emp WHERE dept_id = ${id}; -- 结果: ${empCount}，拒绝执行 DELETE！`,
              response: `{ "code": 0, "msg": "对不起，当前部门下有 ${empCount} 名员工，不能直接删除！", "data": null }`
            };
            paint();
            return;
          }
          sandboxState.depts = sandboxState.depts.filter((d) => d.id !== id);
          sandboxState.trace = {
            ok: true,
            method: 'DELETE',
            url: `/api/depts?id=${id}`,
            interceptor: '✅ Token 验签通过 → @LogOperation 切面记录删除操作',
            service: `校验通过（该部门下员工数为 0），安全执行删除`,
            sql: `SELECT COUNT(*) FROM emp WHERE dept_id = ${id};\nDELETE FROM dept WHERE id = ${id};`,
            response: `{ "code": 1, "msg": "success", "data": null }`
          };
          paint();
        });
      });

      // Lab 2 events
      const sqlInputName = container.querySelector('#sqlInputName');
      if (sqlInputName) {
        sqlInputName.addEventListener('input', (e) => {
          sqlLabState.name = e.target.value;
          paint();
          const nextInput = container.querySelector('#sqlInputName');
          nextInput.focus();
          nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
        });
      }
      const injectBtn = container.querySelector('#sqlTryInjectBtn');
      if (injectBtn) {
        injectBtn.addEventListener('click', () => {
          sqlLabState.name = "xxx' OR '1'='1";
          sqlLabState.mode = 'unsafe';
          paint();
        });
      }
      const sqlGender = container.querySelector('#sqlInputGender');
      if (sqlGender) {
        sqlGender.addEventListener('change', (e) => {
          sqlLabState.gender = e.target.value;
          paint();
        });
      }
      const sqlDate = container.querySelector('#sqlInputDate');
      if (sqlDate) {
        sqlDate.addEventListener('change', (e) => {
          sqlLabState.hasDate = e.target.checked;
          paint();
        });
      }
      container.querySelectorAll('[data-sql-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          sqlLabState.mode = btn.dataset.sqlMode;
          paint();
        });
      });
      container.querySelectorAll('.sql-batch-chk').forEach((chk) => {
        chk.addEventListener('change', () => {
          const selected = Array.from(container.querySelectorAll('.sql-batch-chk:checked')).map((el) => Number(el.value));
          sqlLabState.batchIds = selected;
          paint();
        });
      });

      // Lab 3 events
      container.querySelectorAll('[data-pipe-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeScenarioIdx = Number(btn.dataset.pipeIdx);
          paint();
        });
      });

      // Lab 4 events
      container.querySelectorAll('[data-db-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeTableIdx = Number(btn.dataset.dbIdx);
          paint();
        });
      });

      // Copy buttons inside labs
      window.TLIAS.bindCopyButtons(container);
    }

    paint();
  };
})();
