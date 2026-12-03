(function () {
  window.TLIAS = window.TLIAS || { chapters: [] };

  const part2 = [
    {
      id: 'ch07',
      stageId: 'stage4',
      num: '07',
      episodes: 'P103 - P124 · Day07 & Day09 - Day10',
      badge: 'RESTful + PageHelper',
      title: 'Tlias 实战（一）：部门管理 RESTful 全流程与员工条件分页查询',
      summary: '正式进入 Tlias 教学管理系统业务开发！遵循 RESTful 契约独立打通部门 CRUD 与 Logback 日志体系，再用 DTO 封装 + PageHelper 拦截插件三行代码搞定多表动态分页查询。',
      goals: [
        '掌握 RESTful 接口设计风格与 @RequestMapping 路径抽取复用',
        '学会使用 Lombok @Slf4j 记录分级日志替代 System.out.println',
        '掌握自定义 PageResult<T> 分页响应结构与 EmpQueryParam 查询 DTO',
        '理解 PageHelper 基于 ThreadLocal + MyBatis 拦截器的底层分页原理'
      ],
      sections: [
        {
          id: 'ch07-s1',
          title: '1. 部门管理模块：标准三层架构 + RESTful 模板',
          html: `
            <p>开发任何一个后端接口的标准四步法：<strong>① 读接口文档（定请求方式、路径、入参、出参）→ ② 写 Controller 接参响应 → ③ 写 Service 补全业务字段（如 <code>createTime / updateTime</code>）→ ④ 写 Mapper SQL 并用 Apifox 测通</strong>。</p>
            <p>同时，企业项目严禁使用阻塞控制台且无法分级的 <code>System.out.println</code>，一律在类上加 <strong><code>@Slf4j</code></strong>，使用 <code>log.info("新增部门: {}", dept);</code> 占位符打印日志。</p>
          `,
          codeTabs: [
            {
              label: 'DeptController.java',
              lang: 'java',
              code: `@Slf4j
@RequestMapping("/depts")
@RestController
public class DeptController {

    @Autowired
    private DeptService deptService;

    @GetMapping
    public Result list() {
        return Result.success(deptService.findAll());
    }

    @DeleteMapping
    public Result delete(Integer id) {
        log.info("根据ID删除部门: {}", id);
        deptService.deleteById(id);
        return Result.success();
    }

    @PostMapping
    public Result add(@RequestBody Dept dept) {
        log.info("新增部门: {}", dept);
        deptService.add(dept);
        return Result.success();
    }

    @GetMapping("/{id}")
    public Result getInfo(@PathVariable Integer id) {
        return Result.success(deptService.getById(id));
    }

    @PutMapping
    public Result update(@RequestBody Dept dept) {
        deptService.update(dept);
        return Result.success();
    }
}`
            }
          ]
        },
        {
          id: 'ch07-s2',
          title: '2. 员工条件分页查询与 PageHelper 插件核心细节',
          html: `
            <p>前端员工表格需要返回两个核心数据：<strong>总条数 <code>total</code>（供分页条计算总页数）</strong> 和 <strong>当前页数据列表 <code>rows</code></strong>，封装为 <code>PageResult&lt;Emp&gt;</code>。</p>
            <ul>
              <li><strong>PageHelper 工作机制</strong>：调用 <code>PageHelper.startPage(page, pageSize)</code> 时，插件将页码存入当前线程 <code>ThreadLocal</code>；当紧接着的<strong>第一条 MyBatis 查询</strong>执行时，拦截器自动先执行一条 <code>SELECT COUNT(0)</code>，再在原 SQL 末尾自动追加 <code>LIMIT ?, ?</code>！</li>
            </ul>
          `,
          callout: {
            type: 'danger',
            title: 'PageHelper 必看两大红线',
            text: '1) Mapper XML 里的查询 SQL 末尾绝对不能写分号 ";"！否则拼接 LIMIT 后变成 "... DESC; LIMIT 0, 10" 直接报 SQL 语法错误！2) startPage() 必须紧贴在需要分页的那行 mapper 查询正上方，中间不要穿插其他查询！'
          },
          codeTabs: [
            {
              label: 'EmpServiceImpl.page()',
              lang: 'java',
              code: `@Override
public PageResult<Emp> page(EmpQueryParam param) {
    // 1. 开启分页（仅对紧随其后的第一条查询生效）
    PageHelper.startPage(param.getPage(), param.getPageSize());

    // 2. 执行多表左外连接动态条件查询（Emp 中额外声明 String deptName 接收部门名称）
    List<Emp> empList = empMapper.list(param);

    // 3. PageHelper 返回的实际是 Page<Emp>（ArrayList 的子类）
    Page<Emp> p = (Page<Emp>) empList;
    return new PageResult<>(p.getTotal(), p.getResult());
}`
            },
            {
              label: 'EmpQueryParam.java (DTO)',
              lang: 'java',
              code: `@Data
public class EmpQueryParam {
    private Integer page = 1;      // 默认第1页
    private Integer pageSize = 10; // 默认每页10条
    private String name;           // 姓名模糊匹配
    private Integer gender;        // 性别精确匹配
    @DateTimeFormat(pattern = "yyyy-MM-dd")
    private LocalDate begin;       // 入职开始日期
    @DateTimeFormat(pattern = "yyyy-MM-dd")
    private LocalDate end;         // 入职结束日期
}`
            }
          ]
        }
      ]
    },
    {
      id: 'ch08',
      stageId: 'stage4',
      num: '08',
      episodes: 'P125 - P142 · Day10 - Day11',
      badge: '一对多事务 + 阿里云OSS',
      title: 'Tlias 实战（二）：新增员工一对多事务控制与阿里云 OSS 文件上传',
      summary: '攻克 Tlias 后端含金量最高的两大硬核技术：一对多关联保存中的自增主键回填、Spring 声明式事务 rollbackFor 与 REQUIRES_NEW 传播行为，以及阿里云 OSS 对象存储与配置属性解耦。',
      goals: [
        '使用 @Options(useGeneratedKeys = true, keyProperty = "id") 获取刚插入的主键',
        '讲透 @Transactional 为什么必须加 rollbackFor = Exception.class',
        '掌握 Propagation.REQUIRES_NEW 实现“业务回滚但日志独立提交”',
        '集成阿里云 OSS SDK 上传头像并用 @ConfigurationProperties 优雅解耦配置'
      ],
      sections: [
        {
          id: 'ch08-s1',
          title: '1. 新增员工（主表 + 工作经历子表）与主键回填',
          html: `
            <p>前端点击“保存员工”时提交的 JSON 同时包含员工基本信息和 <code>exprList</code> 工作经历数组。由于刚入库前 <code>emp.id</code> 为空，必须在 <code>empMapper.insert(emp)</code> 上加上 <strong><code>@Options(useGeneratedKeys = true, keyProperty = "id")</code></strong>，让 MyBatis 把数据库生成的自增 ID 回填进 <code>emp</code> 对象，再遍历赋给每段工作经历的 <code>empId</code> 批量入库！</p>
          `
        },
        {
          id: 'ch08-s2',
          title: '2. Spring 事务管理：rollbackFor 大坑与 REQUIRES_NEW 传播行为',
          html: `
            <p>同时操作 <code>emp</code> 表和 <code>emp_expr</code> 表必须同成功、同失败（原子性），因此要在 <code>EmpServiceImpl.save()</code> 方法上开启 Spring 声明式事务 <code>@Transactional</code>。</p>
            <div class="data-table-wrap">
              <table class="data-table">
                <thead>
                  <tr><th>事务传播属性值</th><th>含义</th><th>Tlias 典型应用场景</th></tr>
                </thead>
                <tbody>
                  <tr><td><code>REQUIRED</code>（默认值）</td><td>调用方有事务则<strong>加入同一事务</strong>；无则新建</td><td>绝大多数业务增删改方法（同生共死）</td></tr>
                  <tr><td><code>REQUIRES_NEW</code>（重点）</td><td>挂起外部事务，<strong>强制开启全新独立事务</strong>并独立提交</td><td><code>emp_log</code> 审计日志记录（主业务报错回滚，日志绝不回滚！）</td></tr>
                </tbody>
              </table>
            </div>
          `,
          callout: {
            type: 'danger',
            title: '面试十问九考：@Transactional 为什么有时不回滚？',
            text: 'Spring 的 @Transactional 默认只对 RuntimeException（运行时异常）和 Error 回滚！一旦方法抛出了受检异常（如 Exception、IOException、SQLException），默认竟然会正常提交！所以永远写成：@Transactional(rollbackFor = Exception.class)！'
          },
          codeTabs: [
            {
              label: 'EmpServiceImpl.save() 事务标准写法',
              lang: 'java',
              code: `@Transactional(rollbackFor = Exception.class)
@Override
public void save(Emp emp) throws Exception {
    try {
        // 1. 保存员工主表（@Options 自动将自增主键回填至 emp.id）
        emp.setCreateTime(LocalDateTime.now());
        emp.setUpdateTime(LocalDateTime.now());
        empMapper.insert(emp);

        // 2. 批量保存工作经历子表
        List<EmpExpr> exprList = emp.getExprList();
        if (!CollectionUtils.isEmpty(exprList)) {
            exprList.forEach(expr -> expr.setEmpId(emp.getId()));
            empExprMapper.insertBatch(exprList);
        }
    } finally {
        // 3. 无论成败均写入 emp_log（insertLog 方法标注了 Propagation.REQUIRES_NEW）
        EmpLog empLog = new EmpLog(null, LocalDateTime.now(), "执行新增员工: " + emp.getUsername());
        empLogService.insertLog(empLog);
    }
}`
            }
          ]
        },
        {
          id: 'ch08-s3',
          title: '3. 阿里云 OSS 文件上传与 @ConfigurationProperties 解耦',
          html: `
            <p>员工头像不能存在 Tomcat 本地临时目录（重启丢失、集群不共享）。标准流程：后端通过 <code>MultipartFile file</code> 接收文件 → 用 <code>UUID</code> + 年月目录重命名（如 <code>2026/12/a8f3...png</code>）→ 调阿里云 OSS 客户端上传 → 返回公网 URL 给前端存入 <code>emp.image</code>。</p>
            <p>当需要从 <code>application.yml</code> 读取一组同前缀配置时，使用 <strong><code>@ConfigurationProperties(prefix = "aliyun.oss")</code></strong> 替代满屏零散的 <code>@Value</code>，结构清晰且支持类型自动转换。</p>
          `,
          codeTabs: [
            {
              label: 'AliyunOSSProperties.java',
              lang: 'java',
              code: `@Data
@Component
@ConfigurationProperties(prefix = "aliyun.oss")
public class AliyunOSSProperties {
    private String endpoint;
    private String bucketName;
    private String region;
}`
            },
            {
              label: 'UploadController.java',
              lang: 'java',
              code: `@Slf4j
@RestController
public class UploadController {
    @Autowired
    private AliyunOSSOperator aliyunOSSOperator;

    @PostMapping("/upload")
    public Result upload(MultipartFile file) throws Exception {
        log.info("接收上传文件: {}", file.getOriginalFilename());
        String url = aliyunOSSOperator.upload(file.getBytes(), file.getOriginalFilename());
        return Result.success(url); // 返回 OSS 完整图片地址供前端立即回显
    }
}`
            }
          ]
        }
      ]
    },
    {
      id: 'ch09',
      stageId: 'stage4',
      num: '09',
      episodes: 'P143 - P162 · Day12 - Day14',
      badge: '复杂CRUD + 全局异常 + 报表',
      title: 'Tlias 实战（三）：员工回显修改、班级学员模块、全局异常与统计报表',
      summary: '打通 Tlias 全部剩余后端模块：掌握 <resultMap>+<collection> 一对多折叠回显、修改关联数据的“先删后增”黄金套路、删除保护业务异常、DuplicateKey 全局捕获及 ECharts 报表统计。',
      goals: [
        '掌握 MyBatis <resultMap> 与 <collection> 封装一对多嵌套集合回显',
        '学会企业级处理一对多子表编辑的“先删旧、再插新”幂等套路',
        '使用 @RestControllerAdvice 精准提取唯一键冲突信息友好提示前端',
        '用 CASE WHEN 分组聚合 + Java Stream 组装 ECharts 图表 VO'
      ],
      sections: [
        {
          id: 'ch09-s1',
          title: '1. 员工回显（<collection>）与修改员工“先删后增”套路',
          html: `
            <p>点击“编辑员工”时，<code>GET /emps/{id}</code> 执行 <code>emp LEFT JOIN emp_expr</code> 会查出多行记录，此时普通 <code>resultType</code> 无法自动合并成 1 个 <code>Emp</code> 对象。必须使用 <strong><code>&lt;resultMap&gt;</code> + <code>&lt;collection property="exprList" ofType="EmpExpr"&gt;</code></strong> 自动折叠子表集合！</p>
            <p>当用户改完点击保存（<code>PUT /emps</code>）时，工作经历可能既有修改、又有删除、还有新增。<strong>最优雅稳健的做法是在同一个事务内：① 更新员工主表 → ② 根据 empId 删除该员工名下全部旧工作经历 → ③ 重新批量插入前端传来的最新工作经历列表！</strong></p>
          `,
          codeTabs: [
            {
              label: '一对多回显 ResultMap.xml',
              lang: 'xml',
              code: `<resultMap id="empResultMap" type="com.itheima.pojo.Emp">
  <id column="id" property="id"/>
  <result column="username" property="username"/>
  <result column="name" property="name"/>
  <!-- 一对多集合折叠映射 -->
  <collection property="exprList" ofType="com.itheima.pojo.EmpExpr">
    <id column="ee_id" property="id"/>
    <result column="ee_empid" property="empId"/>
    <result column="ee_begin" property="begin"/>
    <result column="ee_end" property="end"/>
    <result column="ee_company" property="company"/>
    <result column="ee_job" property="job"/>
  </collection>
</resultMap>`
            },
            {
              label: 'EmpServiceImpl.update() 先删后增',
              lang: 'java',
              code: `@Transactional(rollbackFor = Exception.class)
@Override
public void update(Emp emp) {
    // 1. 根据 ID 修改员工主表信息
    emp.setUpdateTime(LocalDateTime.now());
    empMapper.updateById(emp);

    // 2. 先删除该员工原有的所有工作经历
    empExprMapper.deleteByEmpIds(Collections.singletonList(emp.getId()));

    // 3. 再批量插入页面最新提交的工作经历
    List<EmpExpr> exprList = emp.getExprList();
    if (!CollectionUtils.isEmpty(exprList)) {
        exprList.forEach(expr -> expr.setEmpId(emp.getId()));
        empExprMapper.insertBatch(exprList);
    }
}`
            }
          ]
        },
        {
          id: 'ch09-s2',
          title: '2. 班级管理、学员违纪扣分与关联删除保护',
          html: `
            <ul>
              <li><strong>删除保护校验</strong>：由于采用逻辑外键，删除部门或班级前必须先执行 <code>COUNT(*)</code> 查询：若部门下仍有员工、或班级下仍有学员，主动抛出自定义异常 <code>BusinessException("该班级下存在学员，禁止直接删除！")</code>。</li>
              <li><strong>班级状态动态计算</strong>：根据当前日期 <code>LocalDate.now()</code> 与开课/结课时间对比，动态填充 <code>status</code>（未开班 / 在读中 / 已结课）。</li>
              <li><strong>学员违纪扣分</strong>：<code>PUT /students/violation/{id}/{score}</code> 直接在 SQL 层原子累加：<code>violation_count = violation_count + 1, violation_score = violation_score + #{score}</code>。</li>
            </ul>
          `
        },
        {
          id: 'ch09-s3',
          title: '3. 全局异常处理器与 ECharts 统计报表（CASE WHEN）',
          html: `
            <p>使用 <code>@RestControllerAdvice</code>（等价于 <code>@ControllerAdvice + @ResponseBody</code>）集中捕获全项目异常，既能拦截自定义业务异常原样返回提示，又能解析 MySQL <code>DuplicateKeyException</code> 精准告知用户哪个手机号/用户名重复了。</p>
          `,
          codeTabs: [
            {
              label: 'GlobalExceptionHandler.java',
              lang: 'java',
              code: `@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler
    public Result handleBusinessException(BusinessException e) {
        return Result.error(e.getMessage());
    }

    @ExceptionHandler
    public Result handleDuplicateKey(DuplicateKeyException e) {
        String msg = e.getMessage();
        String duplicateVal = msg.substring(msg.indexOf("Duplicate entry")).split(" ")[2];
        return Result.error(duplicateVal + " 已存在，请勿重复添加！");
    }

    @ExceptionHandler
    public Result handleAll(Exception e) {
        log.error("系统未预期异常: ", e);
        return Result.error("服务器繁忙，请稍后再试");
    }
}`
            },
            {
              label: '职位人数报表 Service + SQL',
              lang: 'java',
              code: `// Mapper SQL:
// SELECT (CASE job WHEN 1 THEN '班主任' WHEN 2 THEN '讲师' WHEN 3 THEN '学工主管'
//         WHEN 4 THEN '教研主管' WHEN 5 THEN '咨询师' ELSE '其他' END) pos, COUNT(*) total
// FROM emp GROUP BY job ORDER BY total

@Override
public JobOption getEmpJobData() {
    List<Map<String, Object>> list = empMapper.countEmpJobData();
    List<Object> jobList = list.stream().map(m -> m.get("pos")).toList();
    List<Object> dataList = list.stream().map(m -> m.get("total")).toList();
    return new JobOption(jobList, dataList);
}`
            }
          ]
        }
      ]
    },
    {
      id: 'ch10',
      stageId: 'stage5',
      num: '10',
      episodes: 'P163 - P173 · Day15',
      badge: 'JWT + 拦截器 + ThreadLocal',
      title: '登录认证与安全防线：JWT 令牌、Filter/Interceptor 与 ThreadLocal',
      summary: '给裸奔的后端 API 加上严密的企业级身份门禁！对比三种会话跟踪技术，掌握 JWT 签名防篡改原理，手写登录校验过滤器与拦截器，并用 ThreadLocal 实现当前登录用户 ID 的跨层无感传递。',
      goals: [
        '对比讲清 Cookie、Session 与 JWT 令牌的优缺点及集群适用性',
        '理解 JWT 三段式结构（Header.Payload.Signature）与签名验真机制',
        '区分 Servlet Filter 与 Spring HandlerInterceptor 的执行时机差异',
        '掌握 ThreadLocal（CurrentHolder）存取登录用户 ID 及 afterCompletion 清理铁律'
      ],
      sections: [
        {
          id: 'ch10-s1',
          title: '1. 会话跟踪演进与 JWT 无状态令牌机制',
          html: `
            <p>传统 <code>Session</code> 存储在单台 Tomcat 内存中，在移动端 App、前后端分离跨域及多台服务器负载均衡集群下束手无策。<strong>JWT（JSON Web Token）</strong> 将用户身份信息（如 <code>id</code>、<code>username</code>）与过期时间编码进载荷，并用服务端密钥进行 <strong>HMAC-SHA256 数字签名</strong>：</p>
            <ul>
              <li><strong>无状态高扩展</strong>：后端无需查库或占内存，收到请求头 <code>token</code> 后只需用密钥重算签名即可验明真伪与是否过期。</li>
              <li><strong>安全红线</strong>：JWT 的第一段 Header 和第二段 Payload 只是 <strong>Base64 编码（任何人都能解码查看）</strong>，绝不能把密码放进 Payload！防篡改靠的是第三段 Signature！</li>
            </ul>
          `
        },
        {
          id: 'ch10-s2',
          title: '2. Filter 过滤器 vs Interceptor 拦截器与 ThreadLocal 串联',
          html: `
            <p>请求进入后端的执行顺序：<strong>Tomcat → <code>Filter</code>（Servlet 规范，拦截一切资源）→ <code>DispatcherServlet</code> → <code>HandlerInterceptor</code>（Spring MVC 规范，拦截 Controller 请求）→ AOP 切面 → Controller</strong>。</p>
            <p>在拦截器解析出 JWT 中的员工 <code>empId</code> 后，如何优雅地传给后面的 Service 或 AOP 切面使用？答案是 <strong><code>ThreadLocal</code>（线程局部变量）</strong>：同一个 HTTP 请求全程在同一个工作线程中执行，存入 <code>CurrentHolder.setCurrentId(empId)</code> 即可在当前线程任意位置随时取出！</p>
          `,
          callout: {
            type: 'danger',
            title: '生产级内存泄漏与数据串号警告：ThreadLocal 必须 remove()！',
            text: 'Tomcat 内部使用线程池复用线程！如果请求结束时不调用 CurrentHolder.remove()，不仅会导致内存泄漏，下一个复用该线程的请求还可能读到上一个人的员工 ID！务必在 Interceptor 的 afterCompletion 或 Filter 的 finally 块中清理！'
          },
          codeTabs: [
            {
              label: 'TokenInterceptor.java',
              lang: 'java',
              code: `@Slf4j
@Component
public class TokenInterceptor implements HandlerInterceptor {
    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        String token = request.getHeader("token");
        if (token == null || token.isEmpty()) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED); // 返回 401
            return false;
        }
        try {
            Claims claims = JwtUtils.parseToken(token);
            Integer empId = Integer.valueOf(claims.get("id").toString());
            CurrentHolder.setCurrentId(empId); // 绑定到当前线程
            return true;
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED); // 过期或被篡改，返回 401
            return false;
        }
    }

    @Override
    public void afterCompletion(HttpServletRequest req, HttpServletResponse res, Object handler, Exception ex) {
        CurrentHolder.remove(); // 铁律：请求完成后立即清空当前线程局部变量！
    }
}`
            },
            {
              label: 'CurrentHolder.java',
              lang: 'java',
              code: `public class CurrentHolder {
    private static final ThreadLocal<Integer> CURRENT_LOCAL = new ThreadLocal<>();

    public static void setCurrentId(Integer empId) { CURRENT_LOCAL.set(empId); }
    public static Integer getCurrentId() { return CURRENT_LOCAL.get(); }
    public static void remove() { CURRENT_LOCAL.remove(); }
}`
            }
          ]
        }
      ]
    },
    {
      id: 'ch11',
      stageId: 'stage5',
      num: '11',
      episodes: 'P174 - P181 · Day16',
      badge: 'Spring AOP 切面',
      title: 'Spring AOP 面向切面编程：动态代理原理与无侵入操作审计日志',
      summary: '掌握 Spring 第二大基石 AOP！理解动态代理思想、5 种通知执行顺序、多切面同心圆优先级、execution 与 @annotation 切入点表达式，并用自定义注解一键采集全系统增删改操作日志。',
      goals: [
        '理解 AOP 核心概念（连接点 JoinPoint、通知 Advice、切入点 Pointcut、切面 Aspect）',
        '背熟 @Around、@Before、@AfterReturning、@AfterThrowing、@After 执行顺序',
        '区分 execution 批量包路径匹配与 @annotation 自定义注解精准匹配',
        '独立实现 @LogOperation + OperationLogAspect 将操作人、参数、耗时写入 operate_log'
      ],
      sections: [
        {
          id: 'ch11-s1',
          title: '1. AOP 核心概念、底层动态代理与通知顺序',
          html: `
            <p><strong>AOP（Aspect Oriented Programming）</strong> 在不改动业务方法一行源码的前提下，在运行期由 Spring 为目标 Bean 生成<strong>动态代理对象</strong>，将统计耗时、权限检查、审计日志等共性逻辑横向织入。</p>
            <ul>
              <li><strong>5 种通知类型</strong>：<code>@Around</code>（环绕，需显式调用 <code>pjp.proceed()</code>）、<code>@Before</code>（前置）、<code>@AfterReturning</code>（正常返回后）、<code>@AfterThrowing</code>（异常后）、<code>@After</code>（最终通知，无论成败都执行）。</li>
              <li><strong>多切面 <code>@Order(n)</code> 规则</strong>：同心圆洋葱模型——<strong>目标方法前，数字越小越先执行；目标方法后，数字越小越晚结束！</strong></li>
            </ul>
          `
        },
        {
          id: 'ch11-s2',
          title: '2. 实战：@LogOperation 自定义注解记录全系统操作日志',
          html: `
            <p>相比写一长串复杂的 <code>execution</code> 表达式，自定义一个运行时注解 <code>@LogOperation</code> 配合 <code>@Around("@annotation(...)")</code> 切入点是最灵活的企业方案：哪个增删改接口需要记审计日志，直接在方法上贴 <code>@LogOperation</code> 即可！</p>
          `,
          codeTabs: [
            {
              label: '@LogOperation.java',
              lang: 'java',
              code: `@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface LogOperation {
}`
            },
            {
              label: 'OperationLogAspect.java',
              lang: 'java',
              code: `@Slf4j
@Aspect
@Component
public class OperationLogAspect {
    @Autowired
    private OperateLogMapper operateLogMapper;

    @Around("@annotation(com.itheima.anno.LogOperation)")
    public Object recordOperationLog(ProceedingJoinPoint joinPoint) throws Throwable {
        long start = System.currentTimeMillis();
        // 1. 执行目标 Controller 业务方法
        Object result = joinPoint.proceed();
        long costTime = System.currentTimeMillis() - start;

        // 2. 组装日志对象（从 CurrentHolder 无感拿到当前登录员工 ID！）
        OperateLog logEntity = new OperateLog();
        logEntity.setOperateEmpId(CurrentHolder.getCurrentId());
        logEntity.setOperateTime(LocalDateTime.now());
        logEntity.setClassName(joinPoint.getTarget().getClass().getName());
        logEntity.setMethodName(joinPoint.getSignature().getName());
        logEntity.setMethodParams(Arrays.toString(joinPoint.getArgs()));
        logEntity.setReturnValue(result != null ? result.toString() : "null");
        logEntity.setCostTime(costTime);

        operateLogMapper.insert(logEntity);
        return result; // 3. 务必将业务结果返回给调用方！
    }
}`
            }
          ]
        }
      ]
    }
  ];

  window.TLIAS.chapters.push(...part2);
})();
