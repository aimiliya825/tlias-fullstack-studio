(function () {
  window.TLIAS = window.TLIAS || { chapters: [] };

  const part1 = [
    {
      id: 'ch01',
      stageId: 'stage1',
      num: '01',
      episodes: 'P01 - P18 · Day01',
      badge: 'HTML5 + CSS3',
      title: 'Web 前端基础：HTML5 表单、CSS 盒模型与 Flex 布局',
      summary: '从 B/S 架构原理出发，掌握网页结构与表现层核心语法，重点攻克表单提交协议规范与后台管理系统必用的 Flex 弹性布局，并学会用 AI 生成高质量页面初稿。',
      goals: [
        '理解 B/S 架构优势与 HTML / CSS / JS 职责边界',
        '牢记表单项必须声明 name 属性及 GET / POST 本质差异',
        '吃透 box-sizing: border-box 与 Flex 主轴/交叉轴对齐',
        '掌握向 AI 描述页面视觉结构的标准提示词写法'
      ],
      sections: [
        {
          id: 'ch01-s1',
          title: '1. B/S 架构与前端三剑客分工',
          html: `
            <p>企业级管理后台（如本课程贯穿始终的 <strong>Tlias 教学管理系统</strong>）均采用 <strong>B/S（Browser / Server，浏览器/服务器）架构</strong>：用户无需安装客户端，打开浏览器即可访问，服务端升级即全员生效。</p>
            <ul>
              <li><strong>HTML（结构层）</strong>：定义页面有哪些元素（标题、表格、搜索表单、头像图片）。</li>
              <li><strong>CSS（表现层）</strong>：控制颜色、字号、间距与页面分栏排版（盒子模型、Flex 布局）。</li>
              <li><strong>JavaScript（行为层）</strong>：响应用户点击、表单校验、发送异步请求动态局部刷新数据。</li>
            </ul>
          `
        },
        {
          id: 'ch01-s2',
          title: '2. HTML5 表格与表单核心考点（前后端交互基础）',
          html: `
            <p>在管理后台中，<strong>表单（<code>&lt;form&gt;</code>）负责采集用户输入发给后端，表格（<code>&lt;table&gt;</code>）负责展示后端返回的列表数据</strong>。</p>
            <div class="data-table-wrap">
              <table class="data-table">
                <thead>
                  <tr><th>对比维度</th><th>GET 请求（默认）</th><th>POST 请求</th></tr>
                </thead>
                <tbody>
                  <tr><td>参数位置</td><td>拼接在 URL 末尾（<code>?name=张&amp;gender=1</code>）</td><td>封装在 HTTP <strong>请求体（Request Body）</strong> 中</td></tr>
                  <tr><td>数据大小与安全</td><td>受浏览器 URL 长度限制，密码明文暴露在地址栏</td><td>大小无限制，参数不暴露在 URL，适合敏感数据与文件上传</td></tr>
                  <tr><td>典型业务场景</td><td>条件查询、分页列表、按 ID 查详情</td><td>用户登录、新增员工、上传文件</td></tr>
                </tbody>
              </table>
            </div>
          `,
          callout: {
            type: 'warn',
            title: '初学者第一高频踩坑：表单提交拿不到数据？',
            text: '原生表单项（input / select / textarea）如果漏写 name 属性，提交时浏览器根本不会采集该字段！单选框 radio 同一组必须共享同一个 name，并通过 value 指定实际提交给后端的值（如男 value="1"，女 value="2"）。'
          },
          codeTabs: [
            {
              label: 'Tlias 搜索表单 HTML',
              lang: 'html',
              code: `<form action="/emps" method="get" class="search-bar">
  <label>姓名：<input type="text" name="name" placeholder="请输入员工姓名" /></label>
  <label>性别：
    <select name="gender">
      <option value="">全部</option>
      <option value="1">男</option>
      <option value="2">女</option>
    </select>
  </label>
  <label>入职日期：<input type="date" name="begin" /> 至 <input type="date" name="end" /></label>
  <button type="submit">查询</button>
</form>`
            }
          ]
        },
        {
          id: 'ch01-s3',
          title: '3. CSS 选择器优先级、盒子模型与 Flex 弹性布局',
          html: `
            <p>CSS 选择器作用范围越精准，优先级越高：<code>行内 style</code> &gt; <code>#id 选择器</code> &gt; <code>.class 类选择器</code> &gt; <code>元素选择器</code>。</p>
            <ul>
              <li><strong>盒子模型（Box Model）</strong>：由 <code>content</code>（内容）+ <code>padding</code>（内边距）+ <code>border</code>（边框）+ <code>margin</code>（外边距）组成。全局加上 <code>box-sizing: border-box;</code> 可让宽高直接包含内边距与边框，避免布局被撑破。</li>
              <li><strong>Flex 弹性布局</strong>：给父容器加 <code>display: flex;</code> 后，子元素默认沿主轴（水平）排列。配合 <code>justify-content: space-between;</code>（两端对齐）与 <code>align-items: center;</code>（垂直居中），3 行代码即可搞定后台顶部导航栏！</li>
            </ul>
          `,
          codeTabs: [
            {
              label: '后台顶栏与侧栏 Flex 布局',
              lang: 'yaml',
              code: `/* 1. 全局盒模型重置 */
* { box-sizing: border-box; margin: 0; padding: 0; }

/* 2. 顶部导航栏：左侧系统标题，右侧当前登录人与退出按钮 */
.tlias-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 60px;
  padding: 0 24px;
  background-color: #1e293b;
  color: #ffffff;
}`
            }
          ],
          callout: {
            type: 'ai',
            title: 'AI 提效范式：一句话生成静态后台页面',
            text: 'Prompt 示例：“请使用语义化 HTML5 和 Flex 布局编写 Tlias 智能学习辅助系统的员工列表静态页：顶部深蓝导航栏（左标题右退出按钮），中间为条件搜索栏（姓名、性别下拉框、入职日期范围、查询/清空按钮），下方为带斑马纹与操作按钮的员工数据表格。”'
          }
        }
      ]
    },
    {
      id: 'ch02',
      stageId: 'stage1',
      num: '02',
      episodes: 'P19 - P36 · Day02 - Day03',
      badge: 'JS + Vue3 + Axios',
      title: 'JavaScript 现代语法、Vue3 响应式指令与 Axios 异步交互',
      summary: '告别繁琐的原生 DOM 拼接，从 JS 核心对象与事件机制平滑过渡到 Vue3 MVVM 数据驱动视图模型，并用 Axios + async/await 打通异步服务端数据渲染。',
      goals: [
        '掌握 let/const、模板字符串、对象解构、箭头函数与 JSON 互转',
        '理解 Vue3 MVVM 响应式思想，熟练运用 6 大核心指令',
        '区分 v-if 与 v-show 的渲染机制及性能适用场景',
        '熟练使用 Axios 配合 async / await 与 onMounted 加载远程接口数据'
      ],
      sections: [
        {
          id: 'ch02-s1',
          title: '1. JavaScript 实战高频语法精粹',
          html: `
            <p>现代前端工程与 Vue3 开发中，以下 4 项 ES6+ 语法每天都在高频使用：</p>
            <ul>
              <li><strong>变量声明</strong>：用块级作用域的 <code>let</code> 声明变量，用 <code>const</code> 声明常量/函数引用，彻底弃用存在变量提升缺陷的 <code>var</code>。</li>
              <li><strong>JSON 序列化与反序列化</strong>：<code>JSON.stringify(obj)</code> 把 JS 对象转为 JSON 字符串发给后端或存入本地缓存；<code>JSON.parse(str)</code> 把 JSON 字符串还原为 JS 对象。</li>
              <li><strong>箭头函数与解构赋值</strong>：<code>const { code, data } = res.data;</code> 可直接从返回结果中提取指定属性，代码极度清爽。</li>
              <li><strong>JS 模块化</strong>：通过 <code>export</code> / <code>export default</code> 导出工具函数，在另一文件通过 <code>import</code> 按需导入，避免全局变量污染。</li>
            </ul>
          `
        },
        {
          id: 'ch02-s2',
          title: '2. Vue3 核心指令速查与 MVVM 数据驱动原理',
          html: `
            <p>传统原生 JS 需要手动查 DOM、改 <code>innerHTML</code>；而 Vue3 采用 <strong>MVVM（Model-View-ViewModel）</strong> 模式：<strong>开发者只管修改响应式数据（<code>ref</code>），DOM 更新由 Vue 自动完成</strong>。</p>
            <div class="data-table-wrap">
              <table class="data-table">
                <thead>
                  <tr><th>Vue 指令</th><th>简写</th><th>核心用途</th><th>Tlias 实战写法示例</th></tr>
                </thead>
                <tbody>
                  <tr><td><code>v-bind</code></td><td><code>:属性</code></td><td>单向动态绑定标签属性</td><td><code>&lt;img :src="emp.image"&gt;</code></td></tr>
                  <tr><td><code>v-model</code></td><td>-</td><td><strong>表单双向数据绑定</strong></td><td><code>&lt;input v-model="searchForm.name"&gt;</code></td></tr>
                  <tr><td><code>v-for</code></td><td>-</td><td>数组循环渲染（必加唯一 <code>:key</code>）</td><td><code>&lt;tr v-for="e in empList" :key="e.id"&gt;</code></td></tr>
                  <tr><td><code>v-if / v-else</code></td><td>-</td><td>条件增删 DOM 元素（切换开销大）</td><td><code>&lt;span v-if="e.job == 1"&gt;班主任&lt;/span&gt;</code></td></tr>
                  <tr><td><code>v-show</code></td><td>-</td><td>切换 CSS <code>display:none</code>（适合频繁显隐）</td><td><code>&lt;div v-show="loading"&gt;加载中...&lt;/div&gt;</code></td></tr>
                  <tr><td><code>v-on</code></td><td><code>@事件</code></td><td>绑定点击、回车等交互事件</td><td><code>&lt;button @click="search"&gt;查询&lt;/button&gt;</code></td></tr>
                </tbody>
              </table>
            </div>
          `
        },
        {
          id: 'ch02-s3',
          title: '3. Axios + async/await 异步请求标准模式',
          html: `
            <p>Ajax 允许在不刷新整个网页的情况下异步向服务器请求数据。实际开发中统一使用基于 Promise 封装的 <strong>Axios</strong>，配合 <code>async / await</code> 将异步回调写成直观的同步顺序代码：</p>
          `,
          codeTabs: [
            {
              label: 'Vue3 + Axios 异步查询实战',
              lang: 'html',
              code: `<script type="module">
  import { createApp, ref, onMounted } from 'https://unpkg.com/vue@3/dist/vue.esm-browser.js'

  createApp({
    setup() {
      const searchForm = ref({ name: '', gender: '' })
      const empList = ref([])

      // 异步查询函数：await 等待服务端响应返回后再往下执行
      const search = async () => {
        const res = await axios.get('https://web-server.itheima.net/emps/list', {
          params: searchForm.value
        })
        empList.value = res.data.data
      }

      // 生命周期钩子：DOM 挂载完成后自动加载首屏数据
      onMounted(() => {
        search()
      })

      return { searchForm, empList, search }
    }
  }).mount('#app')
</script>`
            }
          ]
        }
      ]
    },
    {
      id: 'ch03',
      stageId: 'stage2',
      num: '03',
      episodes: 'P37 - P50 · Day03',
      badge: 'Maven + JUnit5',
      title: '后端工程化基石：Maven 依赖管理与 JUnit5 自动化单元测试',
      summary: '彻底搞懂 Java 企业项目的标准工程结构、POM 依赖传递与排除、三大构建生命周期，掌握 JUnit5 断言与参数化测试，并用 AI 插件秒级生成高覆盖率单元测试。',
      goals: [
        '熟悉 Maven 标准目录结构与 GAV 坐标体系、仓库查找顺序',
        '掌握依赖范围 <scope> 与依赖冲突排解 <exclusions>',
        '摒弃 main 方法测试，熟练使用 JUnit5 生命周期注解与 Assertions 断言',
        '学会结合 IDEA Coverage 覆盖率面板与 AI 补齐异常边界测试'
      ],
      sections: [
        {
          id: 'ch03-s1',
          title: '1. Maven 核心机制：坐标、仓库与三大生命周期',
          html: `
            <p><strong>Maven</strong> 是 Java 世界的项目构建与依赖管理标准工具。找 jar 包时严格遵循：<strong>本地仓库 → 私服仓库（公司内部 Nexus）→ 中央仓库（阿里云镜像加速）</strong>。</p>
            <ul>
              <li><strong>标准目录</strong>：<code>src/main/java</code>（业务代码）、<code>src/main/resources</code>（配置文件）、<code>src/test/java</code>（测试代码）。</li>
              <li><strong>依赖范围 <code>&lt;scope&gt;</code></strong>：<code>compile</code>（默认全有效）、<code>test</code>（仅测试有效，如 JUnit）、<code>runtime</code>（仅运行期反射加载，如 MySQL 驱动）、<code>provided</code>（编译测试有效，打包忽略，如 Lombok）。</li>
              <li><strong>Default 核心生命周期顺序</strong>：<code>compile</code>（编译）→ <code>test</code>（执行全部单测，单测不过默认拒绝打包！）→ <code>package</code>（打 jar/war 包到 target）→ <code>install</code>（安装到本地仓库）。</li>
            </ul>
          `
        },
        {
          id: 'ch03-s2',
          title: '2. JUnit5 单元测试规范与 Assertions 断言验证',
          html: `
            <p>不要在业务类里写 <code>psvm (main)</code> 测试！JUnit5 支持方法级独立运行、批量回归测试并自动生成绿条/红条测试报告。</p>
          `,
          callout: {
            type: 'warn',
            title: 'JUnit 测试方法铁律與常见误区',
            text: '1) JUnit5 测试方法不能有返回值（必须为 void），且通常无参（@ParameterizedTest 除外）；2) 测试方法跑完没抛异常不代表业务算对了！必须调用 Assertions.assertEquals(期望值, 实际值) 进行结果断言！'
          },
          codeTabs: [
            {
              label: 'UserServiceTest.java (JUnit5)',
              lang: 'java',
              code: `@DisplayName("用户信息业务单元测试")
public class UserServiceTest {

    private UserService userService;

    @BeforeEach
    void setUp() {
        userService = new UserService(); // 每个 @Test 执行前初始化干净实例
    }

    @Test
    @DisplayName("测试合法身份证解析年龄与性别")
    public void testGetGenderNormal() {
        String gender = userService.getGender("11010120000512101X");
        Assertions.assertEquals("男", gender, "奇数顺序码应解析为男性");
    }

    @ParameterizedTest
    @DisplayName("参数化边界测试：非法身份证应抛出 IllegalArgumentException")
    @ValueSource(strings = {"", "12345", "110101200005121011999"})
    public void testGetGenderInvalid(String idCard) {
        Assertions.assertThrows(IllegalArgumentException.class, () -> {
            userService.getGender(idCard);
        });
    }
}`
            }
          ],
          callout: {
            type: 'ai',
            title: 'AI 辅助生成 100% 分支覆盖率单测（通义灵码 / MarsCode）',
            text: '在 IDEA 中右键选中业务方法 → 通义灵码 → “生成单元测试”，或追加提示词：“请基于 JUnit5 为当前方法生成单元测试，需覆盖 null、空串、长度不足、正常奇偶性别等全部分支，并使用 Assertions 断言验证。”'
          }
        }
      ]
    },
    {
      id: 'ch04',
      stageId: 'stage2',
      num: '04',
      episodes: 'P51 - P68 · Day04',
      badge: 'HTTP + SpringBoot3 + IoC',
      title: 'HTTP 协议全解、SpringBoot3 请求响应与三层架构 IoC/DI 解耦',
      summary: '透彻理解浏览器与 Tomcat 内嵌服务器的 HTTP 通信报文，掌握 SpringBoot3 接收 6 类前端参数的注解范式、统一响应 Result 封装，以及 Spring 核心灵魂 IoC 控制反转与 DI 依赖注入。',
      goals: [
        '读懂 HTTP 请求行/头/体与 200/400/401/404/405/500 状态码排查方向',
        '熟练区分 @RequestParam、@RequestBody、@PathVariable、@DateTimeFormat',
        '掌握 Controller → Service → Dao 单一职责三层架构拆分',
        '讲清 IoC 与 DI 解耦本质及同类型多 Bean 冲突的 3 种解决方案'
      ],
      sections: [
        {
          id: 'ch04-s1',
          title: '1. HTTP 协议与线上排错状态码黄金指南',
          html: `
            <p>HTTP 是基于 TCP 的无状态请求-响应协议。SpringBoot Web 起步依赖（<code>spring-boot-starter-web</code>）内部自带了内嵌 <strong>Tomcat</strong> 服务器（默认监听 <code>8080</code> 端口）和核心前端控制器 <code>DispatcherServlet</code>，将底层流解析自动封装成了 <code>HttpServletRequest</code> 与 <code>HttpServletResponse</code>。</p>
            <div class="data-table-wrap">
              <table class="data-table">
                <thead>
                  <tr><th>状态码</th><th>含义</th><th>前后端联调看到它时第一排查动作</th></tr>
                </thead>
                <tbody>
                  <tr><td><code>200 OK</code></td><td>请求成功</td><td>继续看响应 JSON 里的业务码 <code>code</code> 是 1 还是 0</td></tr>
                  <tr><td><code>400 Bad Request</code></td><td>客户端参数异常</td><td>核对前端传参格式（如日期格式不匹配、JSON 字段类型错、必传参数缺失）</td></tr>
                  <tr><td><code>401 Unauthorized</code></td><td>未认证 / 登录失效</td><td>检查请求头是否携带了 <code>token</code>，或 JWT 是否过期被拦截器拦下</td></tr>
                  <tr><td><code>404 Not Found</code></td><td>资源路径不存在</td><td>核对 URL 拼写、Vite 代理前缀重写、Controller 类是否漏加 <code>@RestController</code></td></tr>
                  <tr><td><code>405 Method Not Allowed</code></td><td>请求动词不匹配</td><td>比如后端写了 <code>@PostMapping</code>，前端却发了 <code>GET</code> 请求</td></tr>
                  <tr><td><code>500 Server Error</code></td><td>服务端代码未捕获异常</td><td><strong>别猜前端了，立刻切回 IDEA 控制台看 Java 报错堆栈！</strong></td></tr>
                </tbody>
              </table>
            </div>
          `,
          callout: {
            type: 'danger',
            title: 'SpringBoot 3 重大升级提醒：jakarta.* 替代 javax.*',
            text: '本套 2024 新版课程基于 JDK 17 + SpringBoot 3.x！所有 Servlet 相关接口包名已由 javax.servlet.* 升级为 jakarta.servlet.*（如 jakarta.servlet.http.HttpServletRequest）。切勿抄老教材的 javax 包名！'
          }
        },
        {
          id: 'ch04-s2',
          title: '2. SpringBoot3 接收前端参数全场景速查与统一 Result',
          html: `
            <p>记住核心口诀：<strong>URL 查询串多参数直接用 DTO 对象接；<code>?ids=1,2,3</code> 集合接必须加 <code>@RequestParam</code>；请求体 JSON 必须加 <code>@RequestBody</code>；URL 路径变量 <code>/{id}</code> 必须加 <code>@PathVariable</code></strong>。</p>
          `,
          codeTabs: [
            {
              label: '6种参数接收姿势.java',
              lang: 'java',
              code: `@RestController
@RequestMapping("/emps")
public class EmpDemoController {

    // 1. 实体对象自动封装 URL 查询串：/emps?name=张&gender=1&page=1&pageSize=10
    @GetMapping
    public Result page(EmpQueryParam param) { ... }

    // 2. 集合接收同名/逗号分隔参数：DELETE /emps?ids=1,2,3 （不加 @RequestParam 会报错！）
    @DeleteMapping
    public Result delete(@RequestParam List<Integer> ids) { ... }

    // 3. 路径参数（RESTful）：GET /emps/15
    @GetMapping("/{id}")
    public Result getById(@PathVariable Integer id) { ... }

    // 4. JSON 请求体参数：POST /emps
    @PostMapping
    public Result save(@RequestBody Emp emp) { ... }
}`
            },
            {
              label: 'Result.java (统一响应)',
              lang: 'java',
              code: `@Data
@NoArgsConstructor
@AllArgsConstructor
public class Result {
    private Integer code; // 1 成功，0 失败
    private String msg;   // 提示消息
    private Object data;  // 业务载荷

    public static Result success() { return new Result(1, "success", null); }
    public static Result success(Object data) { return new Result(1, "success", data); }
    public static Result error(String msg) { return new Result(0, msg, null); }
}`
            }
          ]
        },
        {
          id: 'ch04-s3',
          title: '3. 三层架构职责拆分与 IoC / DI 分层解耦',
          html: `
            <ul>
              <li><strong>Controller（控制层，<code>@RestController</code>）</strong>：接参数 → 调 Service → 包 <code>Result</code> 返回。</li>
              <li><strong>Service（业务逻辑层，<code>@Service</code>）</strong>：实现核心业务规则、数据组装与事务控制。</li>
              <li><strong>Dao / Mapper（数据访问层，<code>@Repository</code> / <code>@Mapper</code>）</strong>：专注与数据库打交道。</li>
            </ul>
            <p><strong>IoC（控制反转）</strong>：删掉代码里的 <code>new XxxServiceImpl()</code>，把对象创建权移交给 Spring 容器管理（受管对象称为 <strong>Bean</strong>）。<strong>DI（依赖注入）</strong>：通过 <code>@Autowired</code> 由容器在运行时按类型自动装配所需的 Bean。</p>
            <p><strong>当容器中存在多个同类型 Bean 时解决冲突的 3 种方案</strong>：① 在主实现类贴 <code>@Primary</code>；② <code>@Autowired</code> 搭配 <code>@Qualifier("beanName")</code>；③ 改用按名称注入的 <code>@Resource(name = "beanName")</code>。</p>
          `
        }
      ]
    },
    {
      id: 'ch05',
      stageId: 'stage3',
      num: '05',
      episodes: 'P69 - P86 · Day05 & Day08',
      badge: 'MySQL + 表关系设计',
      title: 'Tlias 数据库需求建模（7 张核心表）与 SQL 多表联查精讲',
      summary: '从原型图推导数据库表关系（一对多、一对一、多对多），吃透企业级“逻辑外键”设计铁律，掌握 DQL 底层执行顺序与 Tlias 必考的内连接 / 左外连接、子查询与 CASE WHEN 统计。',
      goals: [
        '掌握一对多（在“多”的一方加外键字段）与多对多（建立中间表）建模',
        '理解为什么互联网企业严禁使用物理 FOREIGN KEY 而采用逻辑外键',
        '背熟 DQL 执行顺序与 WHERE / HAVING 本质区别',
        '彻底搞懂为什么员工列表查询必须用 LEFT JOIN 而不能用 INNER JOIN'
      ],
      sections: [
        {
          id: 'ch05-s1',
          title: '1. Tlias 教学管理系统表关系设计与逻辑外键规范',
          html: `
            <p>整个 Tlias 系统围绕 <strong>7 张核心表</strong> 构建（可在顶部「⚡ 互动演练场 → 数据库图谱」中点击查看全部完整建表 DDL）：</p>
            <ul>
              <li><strong><code>dept</code>（部门表） ↔ <code>emp</code>（员工表）</strong>：一对多，在多方 <code>emp</code> 表维护 <code>dept_id</code>。</li>
              <li><strong><code>emp</code>（员工表） ↔ <code>emp_expr</code>（员工工作经历表）</strong>：一对多，1 名员工拥有多段过往工作经历，在 <code>emp_expr</code> 维护 <code>emp_id</code>。</li>
              <li><strong><code>clazz</code>（班级表） ↔ <code>student</code>（学员表）</strong>：一对多，在 <code>student</code> 维护 <code>clazz_id</code>；同时班级班主任 <code>master_id</code> 关联 <code>emp.id</code>。</li>
              <li><strong><code>emp_log</code> 与 <code>operate_log</code></strong>：分别用于演示独立事务传播与 AOP 全系统增删改操作审计。</li>
            </ul>
          `,
          callout: {
            type: 'tip',
            title: '企业架构铁律：为什么不用物理外键（FOREIGN KEY）？',
            text: '物理外键在每次增删改时都会触发数据库层面的级联检查与行锁竞争，高并发下极易死锁，且未来做分库分表时无法跨物理库生效。因此现代项目一律不在建表语句写 FOREIGN KEY，而是通过“逻辑外键字段 + Service 层代码校验与事务”保证数据一致性！'
          }
        },
        {
          id: 'ch05-s2',
          title: '2. DQL 执行顺序与多表联查生死坑点',
          html: `
            <p>SQL 实际底层执行顺序：<code>FROM</code> → <code>WHERE</code>（分组前过滤，不可出现聚合函数）→ <code>GROUP BY</code> → <code>HAVING</code>（分组后对聚合结果过滤）→ <code>SELECT</code> → <code>ORDER BY</code> → <code>LIMIT (页码-1)*每页条数, 每页条数</code>。</p>
          `,
          codeTabs: [
            {
              label: '为什么员工列表必须用 LEFT JOIN？',
              lang: 'sql',
              code: `-- ❌ 错误写法（内连接 INNER JOIN）：只返回两表交集！
-- 如果新入职的校长或咨询师暂未分配部门（dept_id 为 NULL），整个人会在列表里凭空消失！
SELECT e.*, d.name AS dept_name FROM emp e INNER JOIN dept d ON e.dept_id = d.id;

-- ✅ 正确写法（左外连接 LEFT JOIN）：完整保留左表（emp）全部员工，无部门者 dept_name 显示为 NULL
SELECT e.*, d.name AS dept_name
FROM emp e
LEFT JOIN dept d ON e.dept_id = d.id
WHERE e.entry_date BETWEEN '2020-01-01' AND '2026-12-31'
ORDER BY e.update_time DESC;`
            }
          ]
        }
      ]
    },
    {
      id: 'ch06',
      stageId: 'stage3',
      num: '06',
      episodes: 'P87 - P102 · Day06 & Day09',
      badge: 'JDBC + MyBatis',
      title: 'JDBC 连接池与 MyBatis 核心：防 SQL 注入、主键回填与动态 SQL',
      summary: '理解 JDBC 底层规范与 HikariCP 连接池复用机制，彻底吃透 MyBatis 预编译 #{} 防注入原理、驼峰自动映射、@Options 自增主键返回，以及 XML 四大动态 SQL 标签。',
      goals: [
        '理解数据库连接池作用与 SpringBoot 默认池王 HikariCP 配置',
        '能在面试中清晰对比 #{} 预编译占位符与 ${} 字符串拼接本质差异',
        '掌握 map-underscore-to-camel-case 驼峰映射与 XML 同包同名三原则',
        '熟练手写 <where>、<if>、<set>、<foreach> 四大动态 SQL 标签'
      ],
      sections: [
        {
          id: 'ch06-s1',
          title: '1. HikariCP 连接池与 MyBatis 黄金三项配置',
          html: `
            <p>每次请求都重新建立和销毁 TCP 数据库连接极其昂贵。<strong>连接池（SpringBoot 默认内置性能最强的 HikariCP）</strong> 在启动时预先创建一批连接放入池中，用完归还复用，大幅提升吞吐量。</p>
          `,
          codeTabs: [
            {
              label: 'application.yml 标准配置',
              lang: 'yaml',
              code: `spring:
  datasource:
    driver-class-name: com.mysql.cj.jdbc.Driver
    url: jdbc:mysql://localhost:3306/tlias?serverTimezone=Asia/Shanghai
    username: root
    password: 1234

mybatis:
  configuration:
    map-underscore-to-camel-case: true # 自动将 dept_id 映射为 Java 驼峰属性 deptId！
    log-impl: org.apache.ibatis.logging.stdout.StdOutImpl # 控制台输出预编译 SQL 与参数`
            }
          ]
        },
        {
          id: 'ch06-s2',
          title: '2. 必考核心：#{} 预编译防注入 vs ${} 字符串拼接',
          html: `
            <ul>
              <li><strong><code>#{username}</code>（99% 场景必选）</strong>：MyBatis 会将其替换为 <code>?</code> 占位符，底层通过 JDBC <code>PreparedStatement</code> 进行<strong>预编译</strong>。哪怕黑客输入 <code>' OR '1'='1</code>，也会被整体当作普通字符串字面量匹配，<strong>彻底杜绝 SQL 注入</strong>，且数据库可缓存执行计划！</li>
              <li><strong><code>\${column}</code>（慎用）</strong>：直接将参数值原样拼接到 SQL 语句中，存在严重 SQL 注入漏洞！仅在动态传入表名或受控排序列名时使用。</li>
            </ul>
          `,
          callout: {
            type: 'tip',
            title: 'MyBatis XML 映射文件“三同铁律”',
            text: '1) XML 文件在 resources 下的目录层级必须与 Mapper 接口包名一致（使用斜杠 / 分隔，如 com/itheima/mapper/EmpMapper.xml）；2) <mapper namespace="..."> 必须是 Mapper 接口全限定类名；3) SQL 标签的 id 必须与接口方法名完全一致！'
          }
        },
        {
          id: 'ch06-s3',
          title: '3. 动态 SQL 四大金刚标签模板（<where> / <if> / <set> / <foreach>）',
          html: `
            <p>当用户在搜索框只填了“性别”没填“姓名”时，静态 SQL 会拼出语法错误的 <code>WHERE AND gender = 1</code>。MyBatis 动态标签优雅解决了所有拼接痛点（可在「⚡ 互动演练场 → 动态 SQL 编译器」中亲手实时体验）：</p>
          `,
          codeTabs: [
            {
              label: 'EmpMapper.xml 动态SQL全集',
              lang: 'xml',
              code: `<!-- 1. <where> + <if>：自动剔除开头多余的 AND/OR；若所有条件都不成立则不生成 WHERE 关键字 -->
<select id="list" resultType="com.itheima.pojo.Emp">
  SELECT e.*, d.name deptName FROM emp e LEFT JOIN dept d ON e.dept_id = d.id
  <where>
    <if test="name != null and name != ''">
      e.name LIKE CONCAT('%', #{name}, '%')
    </if>
    <if test="gender != null">
      AND e.gender = #{gender}
    </if>
    <if test="begin != null and end != null">
      AND e.entry_date BETWEEN #{begin} AND #{end}
    </if>
  </where>
  ORDER BY e.update_time DESC
</select>

<!-- 2. <set> + <if>：按需更新非空字段，并自动抹掉最后一个字段末尾多余的逗号 ',' -->
<update id="updateById">
  UPDATE emp
  <set>
    <if test="name != null and name != ''">name = #{name},</if>
    <if test="phone != null and phone != ''">phone = #{phone},</if>
    <if test="salary != null">salary = #{salary},</if>
    <if test="updateTime != null">update_time = #{updateTime}</if>
  </set>
  WHERE id = #{id}
</update>

<!-- 3. <foreach>：批量删除 WHERE id IN (1, 2, 3) -->
<delete id="deleteByIds">
  DELETE FROM emp WHERE id IN
  <foreach collection="ids" item="id" open="(" separator="," close=")">
    #{id}
  </foreach>
</delete>`
            }
          ]
        }
      ]
    }
  ];

  window.TLIAS.chapters.push(...part1);
})();
