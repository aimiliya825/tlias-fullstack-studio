(function () {
  window.TLIAS = window.TLIAS || { chapters: [] };

  // 1. 7 Core Database Tables for Lab 4 & Search
  window.TLIAS.dbTables = [
    {
      name: 'dept',
      cnName: '部门表',
      rel: '1 对多主表：被 emp.dept_id 逻辑关联；删除部门前需校验其下无员工',
      columns: [
        ['id', 'int unsigned', 'PK 自增', '主键 ID'],
        ['name', 'varchar(10)', 'UNIQUE 非空', '部门名称（如学工部、教研部）'],
        ['create_time', 'datetime', 'DEFAULT NULL', '创建时间'],
        ['update_time', 'datetime', 'DEFAULT NULL', '最后修改时间']
      ],
      ddl: `CREATE TABLE dept (
  id int unsigned PRIMARY KEY AUTO_INCREMENT COMMENT 'ID, 主键',
  name varchar(10) NOT NULL UNIQUE COMMENT '部门名称',
  create_time datetime DEFAULT NULL COMMENT '创建时间',
  update_time datetime DEFAULT NULL COMMENT '修改时间'
) COMMENT '部门表';`,
      sampleSql: `SELECT id, name, create_time, update_time FROM dept ORDER BY update_time DESC;`
    },
    {
      name: 'emp',
      cnName: '员工表',
      rel: '核心枢纽表：dept_id 关联 dept.id；被 emp_expr.emp_id 和 clazz.master_id 关联',
      columns: [
        ['id', 'int unsigned', 'PK 自增', '员工主键 ID'],
        ['username', 'varchar(20)', 'UNIQUE 非空', '登录用户名'],
        ['password', 'varchar(32)', 'DEFAULT 123456', '登录密码'],
        ['name', 'varchar(10)', 'NOT NULL', '员工真实姓名'],
        ['gender', 'tinyint unsigned', 'NOT NULL', '性别：1 男，2 女'],
        ['phone', 'char(11)', 'UNIQUE 非空', '手机号（全局异常拦截重复键）'],
        ['job', 'tinyint unsigned', 'NULL', '职位：1班主任 2讲师 3学工主管 4教研主管 5咨询师'],
        ['salary', 'int unsigned', 'NULL', '薪资'],
        ['image', 'varchar(255)', 'NULL', '阿里云 OSS 头像 URL'],
        ['entry_date', 'date', 'NULL', '入职日期'],
        ['dept_id', 'int unsigned', '逻辑外键', '归属部门 ID（允许为空，联查必用 LEFT JOIN）'],
        ['create_time / update_time', 'datetime', 'NULL', '创建与最后更新时间']
      ],
      ddl: `CREATE TABLE emp (
  id int unsigned PRIMARY KEY AUTO_INCREMENT COMMENT 'ID,主键',
  username varchar(20) NOT NULL UNIQUE COMMENT '用户名',
  password varchar(32) DEFAULT '123456' COMMENT '密码',
  name varchar(10) NOT NULL COMMENT '姓名',
  gender tinyint unsigned NOT NULL COMMENT '1:男, 2:女',
  phone char(11) NOT NULL UNIQUE COMMENT '手机号',
  job tinyint unsigned DEFAULT NULL COMMENT '1:班主任,2:讲师,3:学工主管,4:教研主管,5:咨询师',
  salary int unsigned DEFAULT NULL COMMENT '薪资',
  image varchar(255) DEFAULT NULL COMMENT '头像',
  entry_date date DEFAULT NULL COMMENT '入职日期',
  dept_id int unsigned DEFAULT NULL COMMENT '关联的部门ID',
  create_time datetime DEFAULT NULL COMMENT '创建时间',
  update_time datetime DEFAULT NULL COMMENT '修改时间'
) COMMENT '员工表';`,
      sampleSql: `SELECT e.*, d.name AS dept_name
FROM emp e LEFT JOIN dept d ON e.dept_id = d.id
ORDER BY e.update_time DESC;`
    },
    {
      name: 'emp_expr',
      cnName: '员工工作经历表',
      rel: '1 对多子表：emp_id 关联 emp.id；新增批量插入，修改时采用“先按 emp_id 删旧再批量插新”',
      columns: [
        ['id', 'int unsigned', 'PK 自增', '工作经历主键 ID'],
        ['emp_id', 'int unsigned', '逻辑外键', '归属员工 ID（通过 @Options 回填获取）'],
        ['begin', 'date', 'NULL', '经历开始日期'],
        ['end', 'date', 'NULL', '经历结束日期'],
        ['company', 'varchar(50)', 'NULL', '所在公司名称'],
        ['job', 'varchar(50)', 'NULL', '担任职位']
      ],
      ddl: `CREATE TABLE emp_expr (
  id int unsigned PRIMARY KEY AUTO_INCREMENT COMMENT 'ID, 主键',
  emp_id int unsigned DEFAULT NULL COMMENT '员工ID',
  begin date DEFAULT NULL COMMENT '开始时间',
  end date DEFAULT NULL COMMENT '结束时间',
  company varchar(50) DEFAULT NULL COMMENT '公司名称',
  job varchar(50) DEFAULT NULL COMMENT '职位'
) COMMENT '工作经历';`,
      sampleSql: `SELECT e.*, ee.id ee_id, ee.begin ee_begin, ee.end ee_end, ee.company ee_company, ee.job ee_job
FROM emp e LEFT JOIN emp_expr ee ON e.id = ee.emp_id WHERE e.id = 1;`
    },
    {
      name: 'clazz',
      cnName: '班级表',
      rel: 'master_id 逻辑关联 emp.id（班主任）；被 student.clazz_id 关联',
      columns: [
        ['id', 'int unsigned', 'PK 自增', '班级主键 ID'],
        ['name', 'varchar(30)', 'UNIQUE 非空', '班级名称（如 Java就业108期）'],
        ['room', 'varchar(20)', 'NULL', '上课教室'],
        ['begin_date / end_date', 'date', 'NOT NULL', '开课与结课日期（动态计算状态）'],
        ['master_id', 'int unsigned', '逻辑外键', '班主任员工 ID'],
        ['subject', 'tinyint unsigned', 'NOT NULL', '学科：1Java 2前端 3大数据 4Python 5Go 6嵌入式']
      ],
      ddl: `CREATE TABLE clazz (
  id int unsigned PRIMARY KEY AUTO_INCREMENT COMMENT 'ID,主键',
  name varchar(30) NOT NULL UNIQUE COMMENT '班级名称',
  room varchar(20) DEFAULT NULL COMMENT '班级教室',
  begin_date date NOT NULL COMMENT '开课时间',
  end_date date NOT NULL COMMENT '结课时间',
  master_id int unsigned DEFAULT NULL COMMENT '班主任ID',
  subject tinyint unsigned NOT NULL COMMENT '学科',
  create_time datetime DEFAULT NULL,
  update_time datetime DEFAULT NULL
) COMMENT '班级表';`,
      sampleSql: `SELECT c.*, e.name AS master_name,
  (CASE WHEN NOW() > c.end_date THEN '已结课' WHEN NOW() < c.begin_date THEN '未开班' ELSE '在读中' END) AS status
FROM clazz c LEFT JOIN emp e ON c.master_id = e.id;`
    },
    {
      name: 'student',
      cnName: '学员表',
      rel: '1 对多子表：clazz_id 逻辑关联 clazz.id；支持违纪次数与违纪扣分原子累加',
      columns: [
        ['id', 'int unsigned', 'PK 自增', '学员主键 ID'],
        ['name', 'varchar(10)', 'NOT NULL', '学员姓名'],
        ['no', 'char(10)', 'UNIQUE 非空', '10 位唯一学号'],
        ['gender', 'tinyint unsigned', 'NOT NULL', '1 男，2 女'],
        ['phone', 'varchar(11)', 'UNIQUE 非空', '手机号'],
        ['degree', 'tinyint unsigned', 'NULL', '最高学历：1初中 2高中 3大专 4本科 5硕士 6博士'],
        ['clazz_id', 'int unsigned', 'NOT NULL', '所属班级 ID'],
        ['violation_count', 'tinyint unsigned', 'DEFAULT 0', '违纪次数'],
        ['violation_score', 'tinyint unsigned', 'DEFAULT 0', '违纪累计扣分']
      ],
      ddl: `CREATE TABLE student (
  id int unsigned PRIMARY KEY AUTO_INCREMENT COMMENT 'ID,主键',
  name varchar(10) NOT NULL COMMENT '姓名',
  no char(10) NOT NULL UNIQUE COMMENT '学号',
  gender tinyint unsigned NOT NULL COMMENT '1:男, 2:女',
  phone varchar(11) NOT NULL UNIQUE COMMENT '手机号',
  id_card char(18) NOT NULL UNIQUE COMMENT '身份证号',
  is_college tinyint unsigned NOT NULL COMMENT '是否院校学员 1:是,0:否',
  address varchar(100) DEFAULT NULL COMMENT '联系地址',
  degree tinyint unsigned DEFAULT NULL COMMENT '最高学历',
  graduation_date date DEFAULT NULL COMMENT '毕业时间',
  clazz_id int unsigned NOT NULL COMMENT '班级ID',
  violation_count tinyint unsigned DEFAULT '0' NOT NULL COMMENT '违纪次数',
  violation_score tinyint unsigned DEFAULT '0' NOT NULL COMMENT '违纪扣分',
  create_time datetime DEFAULT NULL,
  update_time datetime DEFAULT NULL
) COMMENT '学员表';`,
      sampleSql: `UPDATE student SET violation_count = violation_count + 1, violation_score = violation_score + 5 WHERE id = 1;`
    },
    {
      name: 'emp_log',
      cnName: '员工事务日志表',
      rel: '独立审计表：配合 Propagation.REQUIRES_NEW 验证外部事务回滚时日志仍独立提交',
      columns: [
        ['id', 'int unsigned', 'PK 自增', '日志 ID'],
        ['operate_time', 'datetime', 'NULL', '记录时间'],
        ['info', 'varchar(2000)', 'NULL', '新增员工详细追踪文本']
      ],
      ddl: `CREATE TABLE emp_log (
  id int unsigned PRIMARY KEY AUTO_INCREMENT COMMENT 'ID, 主键',
  operate_time datetime DEFAULT NULL COMMENT '操作时间',
  info varchar(2000) DEFAULT NULL COMMENT '日志信息'
) COMMENT '员工日志表';`,
      sampleSql: `INSERT INTO emp_log (operate_time, info) VALUES (NOW(), '新增员工事务追踪');`
    },
    {
      name: 'operate_log',
      cnName: '系统 AOP 操作日志表',
      rel: '全系统切面审计表：由 @LogOperation + AOP 环绕通知结合 CurrentHolder 自动采集写入',
      columns: [
        ['id', 'int unsigned', 'PK 自增', '主键 ID'],
        ['operate_emp_id', 'int unsigned', 'ThreadLocal 获取', '当前操作员工 ID'],
        ['operate_time', 'datetime', 'NULL', '操作发生时间'],
        ['class_name / method_name', 'varchar', '反射获取', '目标 Controller 类名与方法名'],
        ['method_params', 'varchar(2000)', 'Arrays.toString', '方法运行时入参'],
        ['return_value', 'varchar(2000)', 'JSON/String', '目标方法返回值'],
        ['cost_time', 'bigint unsigned', '毫秒 ms', '接口总执行耗时']
      ],
      ddl: `CREATE TABLE operate_log (
  id int unsigned PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  operate_emp_id int unsigned DEFAULT NULL COMMENT '操作人ID',
  operate_time datetime DEFAULT NULL COMMENT '操作时间',
  class_name varchar(100) DEFAULT NULL COMMENT '操作的类名',
  method_name varchar(100) DEFAULT NULL COMMENT '操作的方法名',
  method_params varchar(2000) DEFAULT NULL COMMENT '方法参数',
  return_value varchar(2000) DEFAULT NULL COMMENT '返回值',
  cost_time bigint unsigned DEFAULT NULL COMMENT '方法执行耗时, 单位:ms'
) COMMENT '操作日志表';`,
      sampleSql: `SELECT o.*, e.name AS operate_emp_name FROM operate_log o LEFT JOIN emp e ON o.operate_emp_id = e.id ORDER BY o.operate_time DESC;`
    }
  ];

  // 2. AI Programming Studio Scenarios
  window.TLIAS.aiScenarios = [
    {
      id: 'ai-ddl',
      phase: '需求与设计阶段',
      tool: 'Cursor / 通义灵码 / ChatGPT',
      title: '从页面原型与业务规则推导 MySQL 建表 DDL',
      prompt: `我正在开发 Tlias 教学管理系统的【班级管理模块】，页面字段有：班级名称（唯一，最长30字）、班级教室、开课时间、结课时间、班主任（关联员工表 emp 的主键 id）、所属学科（1:Java 2:前端 3:大数据 4:Python 5:Go 6:嵌入式）。
请帮我生成规范的 MySQL 8 建表语句 clazz：
1. 包含无符号自增主键 id 及 create_time、update_time；
2. 遵循互联网开发规范：使用逻辑外键而非物理 FOREIGN KEY；
3. 每个字段和表都必须附带清晰的中文 COMMENT 注释。`,
      lang: 'sql',
      output: `CREATE TABLE clazz (
  id int unsigned PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
  name varchar(30) NOT NULL UNIQUE COMMENT '班级名称',
  room varchar(20) DEFAULT NULL COMMENT '班级教室',
  begin_date date NOT NULL COMMENT '开课时间',
  end_date date NOT NULL COMMENT '结课时间',
  master_id int unsigned DEFAULT NULL COMMENT '班主任ID(逻辑关联emp.id)',
  subject tinyint unsigned NOT NULL COMMENT '学科: 1Java 2前端 3大数据 4Python 5Go 6嵌入式',
  create_time datetime DEFAULT NULL COMMENT '创建时间',
  update_time datetime DEFAULT NULL COMMENT '修改时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='班级管理表';`,
      checklist: [
        '核对AI是否误加了 CONSTRAINT FOREIGN KEY 物理外键（若有需删掉）',
        '检查状态枚举类小数字是否用了节省空间的 tinyint unsigned',
        '确认班级名称已加 UNIQUE 唯一约束以配合后端全局 DuplicateKeyException 拦截'
      ]
    },
    {
      id: 'ai-crud',
      phase: '后端开发阶段',
      tool: 'Cursor Composer / 通义灵码',
      title: '基于接口契约一键生成 SpringBoot3 三层架构骨架',
      prompt: `请基于 Spring Boot 3 + MyBatis + Lombok，严格按照 Controller -> Service -> Mapper 三层架构，为我生成【班级管理 Clazz】的“新增班级”和“根据ID删除班级”接口代码：
1. 统一返回 Result.success() / Result.error(msg)；
2. 新增接口 POST /clazzs，在 Service 层补全 createTime 和 updateTime；
3. 删除接口 DELETE /clazzs/{id}，删除前必须调用 studentMapper.countByClazzId(id) 检查该班级下是否有学员，若有则抛出自定义 BusinessException("该班级下有学员，不能直接删除")。`,
      lang: 'java',
      output: `@Transactional(rollbackFor = Exception.class)
@Override
public void deleteById(Integer id) {
    // 1. 逻辑外键业务保护校验
    Integer count = studentMapper.countByClazzId(id);
    if (count != null && count > 0) {
        throw new BusinessException("对不起，该班级下有学员，不能直接删除！");
    }
    // 2. 安全执行删除
    clazzMapper.deleteById(id);
}`,
      checklist: [
        '检查 SpringBoot3 导入的是否为 jakarta.* 而非 javax.*',
        '核对路径参数是否准确标注了 @PathVariable Integer id',
        '确认自定义异常 BusinessException 继承自 RuntimeException 且已被 GlobalExceptionHandler 捕获'
      ]
    },
    {
      id: 'ai-sql',
      phase: '持久层复杂查询',
      tool: '通义灵码 / 豆包 MarsCode',
      title: '自然语言生成复杂 CASE WHEN 报表统计与动态 XML',
      prompt: `请帮我写一段 MyBatis Mapper XML 查询语句（id="countStudentDegreeData"）：
统计 student 表中各个学历（degree: 1初中, 2高中, 3大专, 4本科, 5硕士, 6博士）对应的学员人数，返回列名为 name（学历中文名）和 value（对应人数），以便直接喂给前端 ECharts 饼图渲染。`,
      lang: 'sql',
      output: `<select id="countStudentDegreeData" resultType="java.util.Map">
  SELECT
    (CASE degree
      WHEN 1 THEN '初中'
      WHEN 2 THEN '高中'
      WHEN 3 THEN '大专'
      WHEN 4 THEN '本科'
      WHEN 5 THEN '硕士'
      WHEN 6 THEN '博士'
      ELSE '其他' END) AS name,
    COUNT(*) AS value
  FROM student
  GROUP BY degree
</select>`,
      checklist: [
        '确认别名 name / value 与前端 ECharts Pie 系列要求的数据结构完全一致（无需再在 Java 里二次转换！）',
        '若为分页 SQL，切记检查 AI 生成的语句末尾不能有分号 ";"'
      ]
    },
    {
      id: 'ai-vue',
      phase: 'Vue3 前端联调阶段',
      tool: 'Cursor / Trae',
      title: '快速生成 Vue3 <script setup> + Element Plus 业务组件',
      prompt: `请用 Vue3 组合式 API (<script setup>) + Element Plus 编写部门管理视图 DeptView.vue：
1. 页面挂载时调用 queryAllApi() 渲染 el-table（列：序号 type="index"、部门名称、最后操作时间、编辑/删除按钮）；
2. 点击新增/编辑共用同一个 el-dialog 弹窗，带表单必填及 2-10 字符长度校验；
3. 点击删除弹出 ElMessageBox.confirm 确认框，确认后调 deleteByIdApi(id) 并刷新列表。`,
      lang: 'js',
      output: `const delById = async (id) => {
  await ElMessageBox.confirm('您确认删除该部门吗？', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  })
  const result = await deleteByIdApi(id)
  if (result.code === 1) {
    ElMessage.success('删除成功')
    search()
  } else {
    ElMessage.error(result.msg)
  }
}`,
      checklist: [
        '核对每次打开“新增”弹窗时是否清空了旧表单数据与校验红字提示',
        '若组件内含 <el-upload>，务必人工补上 :headers="{ token }"'
      ]
    },
    {
      id: 'ai-test',
      phase: '单元测试与排障阶段',
      tool: 'IDEA 通义灵码插件',
      title: '一键生成 JUnit5 边界单测与 Caused by 堆栈秒级排错',
      prompt: `后端启动或调用接口报错，控制台最底部的 Caused by 日志如下：
Caused by: org.apache.ibatis.binding.BindingException: Invalid bound statement (not found): com.itheima.mapper.EmpMapper.list
请分析在 SpringBoot + Maven 项目中最可能触发该错误的 3 个原因及排查步骤。`,
      lang: 'yaml',
      output: `# AI 精准定位的三大高频原因：
1. XML 路径建错：在 resources 下直接建了名含点号的文件夹 "com.itheima.mapper"（错误！），必须用斜杠建多级目录 "com/itheima/mapper/EmpMapper.xml"！
2. 命名空间或 ID 拼写不一致：检查 XML 的 namespace 是否等于接口全类名，select 的 id 是否等于方法名 list。
3. target 未同步：执行 mvn clean compile 检查 target/classes 下是否成功拷贝了该 XML 文件。`,
      checklist: [
        '看 Java 异常堆栈永远从下往上找最后一个 Caused by:，那才是第一案发现场！',
        'IDEA 新建 Directory 时一定用斜杠 "/" 分隔层级，新建 Package 才用点 "."！'
      ]
    }
  ];

  // 3. Full-Stack Reference Cheat Sheet
  window.TLIAS.references = [
    { cat: 'SpringBoot Web', name: '@RestController', desc: '@Controller + @ResponseBody 组合注解，方法返回值自动序列化为 JSON 响应。', ex: '@RestController\n@RequestMapping("/emps")' },
    { cat: 'SpringBoot Web', name: '@RequestParam', desc: '映射查询参数、设默认值，或将 ?ids=1,2,3 绑定到 List 集合（绑定 List 时必加！）。', ex: 'public Result delete(@RequestParam List<Integer> ids)' },
    { cat: 'SpringBoot Web', name: '@RequestBody', desc: '读取 HTTP 请求体中的 JSON 字符串并反序列化封装为 Java 对象（POST/PUT 必用）。', ex: 'public Result save(@RequestBody Emp emp)' },
    { cat: 'SpringBoot Web', name: '@PathVariable', desc: '提取 RESTful URL 路径中的占位变量（如 /depts/{id}）。', ex: '@GetMapping("/{id}")\npublic Result get(@PathVariable Integer id)' },
    { cat: 'SpringBoot Web', name: '@RestControllerAdvice', desc: '声明全局异常处理器，配合 @ExceptionHandler 统一拦截全系统异常并返回 Result。', ex: '@ExceptionHandler(DuplicateKeyException.class)' },
    { cat: 'SpringBoot Web', name: '@ConfigurationProperties', desc: '按统一前缀批量将 application.yml 配置项绑定到 Bean 属性。', ex: '@ConfigurationProperties(prefix = "aliyun.oss")' },
    { cat: 'IoC / 事务 / AOP', name: '@Transactional', desc: 'Spring 声明式事务管理。务必显式指定 rollbackFor = Exception.class，独立日志用 REQUIRES_NEW。', ex: '@Transactional(rollbackFor = Exception.class)' },
    { cat: 'IoC / 事务 / AOP', name: '@Primary / @Qualifier', desc: '解决同类型存在多个 Bean 时 @Autowired 注入歧义冲突。', ex: '@Autowired @Qualifier("empServiceA")' },
    { cat: 'IoC / 事务 / AOP', name: '@Aspect + @Around', desc: '声明切面类与环绕通知，调用 pjp.proceed() 执行目标方法并统计耗时或记审计日志。', ex: '@Around("@annotation(com.itheima.anno.LogOperation)")' },
    { cat: 'IoC / 事务 / AOP', name: '@ConditionalOnMissingBean', desc: 'SpringBoot 自动配置核心条件注解：仅当容器中不存在指定 Bean 时才创建默认 Bean。', ex: '@Bean @ConditionalOnMissingBean' },
    { cat: 'MyBatis 持久层', name: '#{} vs ${}', desc: '#{} 编译为 ? 预编译占位符防 SQL 注入；${} 直接拼接字符串有注入隐患。', ex: 'WHERE username = #{username}' },
    { cat: 'MyBatis 持久层', name: '@Options(useGeneratedKeys)', desc: 'INSERT 成功后获取数据库自增主键并回填到实体对象属性（一对多保存主表必加）。', ex: '@Options(useGeneratedKeys = true, keyProperty = "id")' },
    { cat: 'MyBatis 持久层', name: '<where> / <set> / <foreach>', desc: '动态 SQL 核心标签：自动处理多余 AND/逗号，高效拼接批量插入与 IN 删除。', ex: '<foreach collection="ids" item="id" open="(" separator="," close=")">' },
    { cat: 'MyBatis 持久层', name: '<resultMap> + <collection>', desc: '处理一对多 LEFT JOIN 查询结果集折叠映射（如员工详情嵌套多条工作经历）。', ex: '<collection property="exprList" ofType="EmpExpr">' },
    { cat: 'Vue3 & ElementPlus', name: 'ref() / watch() / onMounted()', desc: 'Vue3 组合式 API 三剑客：声明响应式变量、侦听日期范围变化、页面挂载拉取首屏数据。', ex: 'watch(() => searchEmp.value.date, (val) => { ... })' },
    { cat: 'Vue3 & ElementPlus', name: 'v-model / v-for / #default', desc: '表单双向绑定、列表循环（必带 :key）、Element Plus 表格自定义列作用域插槽。', ex: '<template #default="scope">{{ scope.row.name }}</template>' },
    { cat: 'Vue3 & ElementPlus', name: 'el-upload :headers', desc: '上传组件底层不经过 Axios 拦截器，必须通过 :headers 手动传入 token 防止 401。', ex: '<el-upload action="/api/upload" :headers="{ token }">' },
    { cat: 'Linux & Docker', name: 'tail -f / ps -ef / netstat', desc: 'Linux 线上排错三连：实时滚动追踪日志、查 Java 进程号、查看端口监听占用。', ex: 'tail -f app.log | grep -i error' },
    { cat: 'Linux & Docker', name: 'docker build / run / network', desc: '根据 Dockerfile 构建自定义镜像、挂载数据卷启动容器、加入同一网络用容器名互通。', ex: 'docker run -d --name tlias-server --network tlias-net -p 8080:8080' }
  ];

  // 4. Interactive Quiz Questions (12 high-signal questions)
  window.TLIAS.quizzes = [
    {
      q: '1. 在 Tlias 员工列表查询时，为了保证“尚未分配部门（dept_id 为 NULL）”的新入职员工也能正常展示在表格中，SQL 应该采用哪种连接查询？',
      options: [
        'A. INNER JOIN（内连接）',
        'B. LEFT JOIN（以 emp 为左表的左外连接）',
        'C. RIGHT JOIN（以 dept 为右表的右外连接）',
        'D. 子查询 WHERE dept_id IN (SELECT id FROM dept)'
      ],
      answer: 1,
      explain: '内连接只返回两表匹配成功的交集，dept_id 为 NULL 的员工会被漏掉；以 emp 为左表执行 LEFT JOIN 可完整保留全部员工记录。'
    },
    {
      q: '2. 在 SpringBoot Controller 中接收批量删除请求 DELETE /emps?ids=1,2,3，用 List<Integer> ids 接收时必须添加哪个注解，否则会抛出实例化接口异常？',
      options: [
        'A. @RequestBody',
        'B. @PathVariable',
        'C. @RequestParam',
        'D. 无需任何注解'
      ],
      answer: 2,
      explain: 'Spring MVC 默认尝试实例化参数类型对象，而 List 是接口无法直接实例化，必须加上 @RequestParam 告知框架将同名/逗号分隔请求参数绑定到集合中。'
    },
    {
      q: '3. 关于 MyBatis 中 #{id} 与 ${id} 的区别，下列说法正确的是？',
      options: [
        'A. 两者完全等价，只是书写习惯不同',
        'B. ${} 性能更高且能防止 SQL 注入',
        'C. #{} 底层编译为 PreparedStatement 的 ? 占位符，可有效防止 SQL 注入',
        'D. 模糊查询和普通条件传参优先推荐使用 ${}'
      ],
      answer: 2,
      explain: '#{} 采用预编译参数化查询，将用户输入严格视为参数值而非可执行 SQL 语法，从根源阻断 SQL 注入攻击。'
    },
    {
      q: '4. 在新增员工 EmpServiceImpl.save() 方法上只写了默认的 @Transactional（未配置任何属性），若方法内部抛出了 IOException（受检异常），事务会怎样？',
      options: [
        'A. 自动回滚',
        'B. 不会回滚，已执行的 SQL 仍会提交！必须加 rollbackFor = Exception.class 才会回滚',
        'C. 挂起事务等待人工确认',
        'D. 自动重试三次'
      ],
      answer: 1,
      explain: 'Spring @Transactional 默认仅对 RuntimeException 和 Error 回滚！遇到受检异常默认不回滚，生产中务必指定 rollbackFor = Exception.class。'
    },
    {
      q: '5. 要求“新增员工无论成功还是报错回滚，finally 中调用的 empLogService.insertLog() 都必须将日志成功落库”，insertLog 方法应配置什么事务传播行为？',
      options: [
        'A. Propagation.REQUIRED（默认）',
        'B. Propagation.SUPPORTS',
        'C. Propagation.REQUIRES_NEW',
        'D. Propagation.NEVER'
      ],
      answer: 2,
      explain: 'Propagation.REQUIRES_NEW 会暂时挂起外层员工新增事务，开启一个全新独立的物理连接与事务并独立提交，不受外层回滚牵连。'
    },
    {
      q: '6. 使用 PageHelper 分页插件时，为什么 Mapper XML 中的 SELECT 语句末尾严禁写分号 ";"？',
      options: [
        'A. MyBatis 不认识分号',
        'B. PageHelper 会在原 SQL 末尾动态追加 LIMIT ?, ?，若有分号会导致 "; LIMIT 0,10" 语法报错',
        'C. 会导致连接池泄漏',
        'D. 会导致驼峰命名映射失效'
      ],
      answer: 1,
      explain: 'PageHelper 拦截器基于原 SQL 拼接分页子句，原语句末尾带分号会提前截断 SQL 导致数据库报 SyntaxError。'
    },
    {
      q: '7. 在登录拦截器 TokenInterceptor 中将当前员工 ID 存入 CurrentHolder（ThreadLocal）后，为什么必须在 afterCompletion 中调用 remove()？',
      options: [
        'A. 为了让 JWT 令牌立刻失效',
        'B. 因为 Tomcat 线程池会复用工作线程，不清理会导致内存泄漏及后续请求读到脏用户 ID（串号）',
        'C. 否则响应无法序列化为 JSON',
        'D. 为了关闭 MySQL 数据库连接'
      ],
      answer: 1,
      explain: 'Tomcat 工作线程处理完当前请求后不会销毁而是归还线程池，残留的 ThreadLocal 变量既引发内存泄漏又会导致身份串号安全事故。'
    },
    {
      q: '8. 在 Vue3 + Element Plus 开发中，其他接口请求都正常携带了 Token，唯独 <el-upload action="/api/upload"> 上传头像时报 401 Unauthorized，原因是什么？',
      options: [
        'A. 图片体积太大',
        'B. el-upload 组件内部直接发起原生 XHR 请求，不经过自定义的 Axios request.js 请求拦截器，需手动绑定 :headers="{ token }"',
        'C. 后端不支持 POST 上传',
        'D. Vite 代理不支持图片二进制转发'
      ],
      answer: 1,
      explain: '<el-upload> 自带上传实现不走 Axios 实例，必须在其标签上显式配置 :headers 属性传递登录令牌。'
    },
    {
      q: '9. 在 SpringBoot 3.x 中编写自定义 Starter（如 aliyun-oss-spring-boot-starter），自动配置类全类名应注册在哪个文件中？',
      options: [
        'A. META-INF/spring.factories',
        'B. WEB-INF/web.xml',
        'C. META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports',
        'D. src/main/resources/banner.txt'
      ],
      answer: 2,
      explain: 'SpringBoot 3.x 已采用全新的 META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports 文件注册自动配置类。'
    },
    {
      q: '10. Nginx 配置反向代理 location ^~ /api/ 时，若后端真实接口是 http://tlias-server:8080/depts（无 /api 前缀），proxy_pass 应该怎么写？',
      options: [
        'A. proxy_pass http://tlias-server:8080;（末尾不加斜杠）',
        'B. proxy_pass http://tlias-server:8080/;（末尾必须加斜杠 /）',
        'C. proxy_pass /depts;',
        'D. proxy_pass http://localhost:5173/;'
      ],
      answer: 1,
      explain: 'proxy_pass 地址包含末尾斜杠 "/" 时，Nginx 才会将匹配到的 /api/ 前缀剥离替换，把 /api/depts 准确转发为 http://tlias-server:8080/depts。'
    }
  ];

  // 5. High-Frequency Enterprise Interview Bank
  window.TLIAS.interviews = [
    {
      cat: '架构与Spring',
      q: '请结合你的 Tlias 项目讲讲什么是 IoC 和 DI？解决了什么痛点？',
      a: 'IoC（控制反转）是将对象的创建和生命周期管理权从业务代码（new 对象）反转交给 Spring 容器；DI（依赖注入）是容器在运行时自动将依赖的 Bean（如 EmpMapper 注入给 EmpServiceImpl）装配到位。在 Tlias 中，Controller 与 Service 面向接口编程并通过 @Autowired 注入，更换业务实现类时无需修改调用方一行代码，实现了彻底的分层解耦。'
    },
    {
      cat: '架构与Spring',
      q: 'SpringBoot 自动配置的底层原理是什么？',
      a: '启动类 @SpringBootApplication 组合了 @EnableAutoConfiguration，其底层通过 @Import 导入 AutoConfigurationImportSelector，启动时扫描所有依赖 jar 包下的 META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports 文件加载候选自动配置类，再结合 @ConditionalOnClass、@ConditionalOnMissingBean 等条件注解按需将符合当前环境的 Bean 注册进容器。项目中我还据此手写了 aliyun-oss-spring-boot-starter。'
    },
    {
      cat: '数据库与MyBatis',
      q: '为什么你们项目的 7 张表没有建数据库物理外键（FOREIGN KEY）？怎么保证数据一致性？',
      a: '物理外键在高并发写入与删除时会引发额外的行锁竞争甚至死锁，影响吞吐量，且在未来分库分表架构下无法跨库生效。我们在项目中采用“逻辑外键 + 业务层强校验 + Spring 事务”保证一致性：例如删除部门/班级前先查询其下是否存在员工/学员，新增或修改员工一对多工作经历时使用 @Transactional(rollbackFor = Exception.class) 保证主子表原子提交。'
    },
    {
      cat: '数据库与MyBatis',
      q: '员工修改接口需要同时修改员工基本信息和多段工作经历，你是怎么设计的？',
      a: '如果逐条比对前端传来的经历哪条是新增、哪条是修改、哪条被删，逻辑复杂且极易出错。我们在 @Transactional 事务中采用企业通用的“主表更新 + 子表先删后增”模式：先 update 员工主表，再按 emp_id 一次性删除其旧工作经历，最后将前端最新提交的工作经历集合通过 MyBatis <foreach> 批量插入，代码简洁且天然幂等。'
    },
    {
      cat: '安全与AOP',
      q: '过滤器（Filter）和拦截器（Interceptor）有什么区别？你们登录校验怎么做的？',
      a: '1) 规范不同：Filter 属于 Jakarta Servlet 规范，由 Tomcat 容器管理；Interceptor 属于 Spring MVC 框架，由 Spring 容器管理，可直接 @Autowired 注入 Bean。2) 范围不同：Filter 拦截进入 Tomcat 的一切请求，Interceptor 仅拦截经 DispatcherServlet 分发的 Controller 请求。Tlias 中用户登录成功后签发包含 empId 的 JWT，后续请求经 TokenInterceptor 验签，解析出的 empId 存入 ThreadLocal（CurrentHolder）供业务与 AOP 使用，并在 afterCompletion 中调用 remove() 防内存泄漏。'
    },
    {
      cat: '安全与AOP',
      q: '你们项目里的系统操作日志是怎么实现的？对业务代码有侵入吗？',
      a: '完全零侵入。我们自定义了运行时方法注解 @LogOperation，并编写了 Spring AOP 切面类 OperationLogAspect，使用 @Around("@annotation(...)") 环绕通知拦截所有贴有该注解的增删改 Controller 方法：执行 proceed() 前后统计毫秒耗时，通过反射获取类名、方法名与入参，从 CurrentHolder(ThreadLocal) 获取当前登录人 ID，统一异步或同步落库到 operate_log 表。'
    },
    {
      cat: '前端与部署',
      q: '前后端分离项目在本地开发和线上生产环境分别是怎么解决跨域（CORS）问题的？',
      a: '核心思路都是“同源反向代理”：本地开发时通过 vite.config.js 的 server.proxy 将浏览器发往 http://localhost:5173/api 的请求由 Node 开发服务器转发给后端 8080；线上生产部署在 Docker 中，浏览器统一访问 Nginx 的 80 端口加载静态资源并发起 /api/ 请求，由 Nginx 通过 proxy_pass http://tlias-server:8080/; 在容器内部网络转发给后端，全程浏览器同源无跨域。'
    }
  ];
})();
