(function () {
  window.TLIAS = window.TLIAS || { chapters: [] };

  // 1. Plain-Language Analogies & Famous Learning Sites Wisdom for ALL 16 Chapters
  const chapterEnhancements = {
    ch01: {
      feishuDoc: '飞书讲义：Web开发介绍 + 01-前端Web开发(HTML+CSS) + VsCode安装文档',
      analogySource: '融合 MDN Web Docs & 菜鸟教程通俗模型',
      analogyTitle: '🏠 盖房子与橡皮筋沙发：一分钟秒懂 HTML / CSS / Flex',
      analogyHtml: `
        <p>把做一个网页想象成<strong>装修一套样板间</strong>：</p>
        <ul>
          <li><strong>HTML 是毛坯房钢筋水泥</strong>：决定哪里是客厅（<code>&lt;div&gt;</code>）、哪里挂画（<code>&lt;img&gt;</code>）、哪里放登记表（<code>&lt;form&gt;</code>）。</li>
          <li><strong>CSS 是精装修软装</strong>：刷什么颜色的墙、字写多大。其中 <code>box-sizing: border-box</code> 就像<strong>“定制衣柜按外框量尺寸”</strong>，不管柜门木板（border/padding）多厚，绝不会把卧室撑破！</li>
          <li><strong>Flex 弹性布局是“魔术橡皮筋沙发”</strong>：以前排版元素容易乱飞；父盒子加上 <code>display: flex</code> 后，里面的子元素就像坐在一排有弹性的沙发上——<code>justify-content: space-between</code> 让Logo坐最左、退出按钮坐最右，<code>align-items: center</code> 让所有人自动垂直坐齐！</li>
        </ul>
      `,
      feishuExtra: '【飞书《Web开发介绍》补充】前后端分离开发标准协作流：产品经理画原型/需求文档 → 后端定《接口文档》 → 前后端对照同一份接口文档并行开发 → Apifox 自测 → 前后端联调上线。'
    },
    ch02: {
      feishuDoc: '飞书讲义：02-前端Web开发(JS+Vue+Ajax)',
      analogySource: '融合 Vue.js 官方文档 & 菜鸟教程通俗模型',
      analogyTitle: '📦 带广播的“智能快递盒”：为什么 JS 里要写 .value 而模板里不用？',
      analogyHtml: `
        <p>初学 Vue3 最容易懵的两个概念，用生活场景一秒破局：</p>
        <ul>
          <li><strong><code>ref("张三")</code> 是“带感应器的快递盒”</strong>：普通 JS 变量改了值浏览器根本不知道；用 <code>ref</code> 把数据装进智能盒子里后，在 <code>&lt;script setup&gt;</code> 后台仓库里取放东西必须<strong>先拆盒写 <code>name.value</code></strong>；而在 <code>&lt;template&gt;</code> 前台展厅里，Vue 店员会自动帮你拆开盒子展示，所以直接写 <code>{{ name }}</code> 即可！</li>
          <li><strong><code>v-model</code> 是“输入框与变量的结婚证”</strong>：领证后双向绑定——你在网页输入框打字，JS 变量自动变；JS 代码清空变量，输入框文字自动消失！</li>
          <li><strong><code>Axios + async/await</code> 是“取餐蜂鸣器”</strong>：浏览器派骑手去后端拿员工列表时页面绝不卡死，等数据回来了（<code>await</code>）再自动摆上餐桌。</li>
        </ul>
      `,
      feishuExtra: '【飞书阶段问答要点】v-if 与 v-show 怎么选？v-if 不满足时直接把 DOM 拆掉（适合权限按钮等很少变动的场景）；v-show 只是拉上窗帘设 display:none（适合搜索折叠面板等频繁开关的场景）。'
    },
    ch03: {
      feishuDoc: '飞书讲义：03-Web后端基础(Maven基础)（含 IDEA 集成与单元测试）',
      analogySource: '融合 廖雪峰Java教程 & Maven官方指南',
      analogyTitle: '🛒 装修采购总管家与自动验货卡尺：Maven 与 JUnit5',
      analogyHtml: `
        <ul>
          <li><strong>Maven 是“全自动采购管家”</strong>：以前做项目要满网找几十个 <code>.jar</code> 包拷进工程，版本一不对就打架。现在你只需在 <code>pom.xml</code> 采购单上写好品牌型号（GAV 三坐标），Maven 自动按<strong>“自家储藏室（本地仓库）→ 公司内网仓库（私服）→ 阿里云大超市（镜像中央仓库）”</strong>顺序把包搬回来！</li>
          <li><strong>JUnit5 <code>Assertions</code> 是“质检员的游标卡尺”</strong>：新手爱写 <code>main</code> 方法用肉眼看控制台对不对，代码改乱了也没发现。用 <code>Assertions.assertEquals(期望值, 实际值)</code> 就像定好卡尺标准，每次打包前 Maven 自动把所有方法测一遍，绿条全亮才准出厂！</li>
        </ul>
      `,
      feishuExtra: '【飞书讲义03提醒】当你想跳过测试快速打包（例如线上数据库连不上导致测试报错）时，可在 IDEA Maven 面板点亮闪电图标 Toggle Skip Tests，或执行 mvn package -DskipTests。'
    },
    ch04: {
      feishuDoc: '飞书讲义：04-Web后端基础(基础知识) + 07子页《406问题解决方案》',
      analogySource: '融合 小林coding《图解网络》 & JavaGuide Spring精讲',
      analogyTitle: '🍽 网红餐厅点餐模型：一次看懂 HTTP + 三层架构 + IoC 解耦',
      analogyHtml: `
        <p>把整个 SpringBoot 后端想象成一家分工明确的高级餐厅：</p>
        <ul>
          <li><strong>HTTP 状态码是“服务员回话暗号”</strong>：<code>200</code> 菜齐了；<code>400</code> 你点菜单填串行了（参数格式错）；<code>401</code> 没带会员卡请先去办卡（未登录）；<code>404</code> 本店没这道菜（路径写错）；<code>405</code> 外卖窗口不接堂食单（GET/POST 用反）；<code>500</code> 后厨锅炸了（快看 IDEA 报错堆栈！）。</li>
          <li><strong>三层架构各司其职</strong>：<code>Controller</code> 是<strong>迎宾收银员</strong>（只接单核对参数、把做好的菜装进统一餐盒 <code>Result</code>）；<code>Service</code> 是<strong>行政总厨</strong>（决定先切菜还是先煲汤）；<code>Mapper</code> 是<strong>冷库管理员</strong>（只管去数据库拿食材）。</li>
          <li><strong>IoC 与 DI 是“总部包办分配”</strong>：以前 Controller 里写 <code>new EmpServiceImpl()</code> 就像收银员自己雇死了一个厨师，厨师请假店就垮了（强耦合）。现在所有厨师登记进 <strong>Spring 容器（IoC）</strong>，收银员贴个 <code>@Autowired</code> 牌子，开业时总部自动把合适的厨师派过来（依赖注入 DI）！</li>
        </ul>
      `,
      feishuExtra: '🚨【飞书讲义专属排坑：406 Not Acceptable 问题解决方案】如果后端业务明明执行成功，浏览器却收到 406 报错，99% 是因为统一响应类 Result（或实体类）漏写了 Getter 方法，或 IDEA 没开启 Lombok 注解处理器（Settings -> Build -> Compiler -> Annotation Processors 勾选 Enable annotation processing），导致 Jackson 无法把对象转成 JSON！'
    },
    ch05: {
      feishuDoc: '飞书讲义：05-Web后端基础(数据库) + MySQL/DataGrip安装文档',
      analogySource: '融合 小林coding《图解MySQL》通俗模型',
      analogyTitle: '📋 全班点名册法则：为什么员工列表用错 INNER JOIN 会“丢人”？',
      analogyHtml: `
        <ul>
          <li><strong><code>LEFT JOIN</code> 是“全班花名册点名”</strong>：左表 <code>emp</code> 是全公司员工名单，右表 <code>dept</code> 是部门表。用 <code>emp LEFT JOIN dept</code> 的铁律是<strong>“左边花名册上的人一个都不准少”</strong>——就算新来的院长还没分配部门（<code>dept_id</code> 是 <code>NULL</code>），也必须把他印在表格里，部门那栏空着就行。如果误写成 <code>INNER JOIN</code>（只取两表都有的交集），院长就会在页面上人间蒸发！</li>
          <li><strong>为什么不用物理外键？</strong> 数据库物理外键就像把两辆车用铁链焊死，改一辆车另一辆车也要跟着锁住检查；去掉铁链改用<strong>逻辑外键</strong>，由总厨 <code>Service</code> 在代码里先查后改，跑得又快又灵活。</li>
        </ul>
      `,
      feishuExtra: '【飞书讲义05设计规范】每张业务表都建议标配三个基础字段：无符号自增主键 id (int unsigned)、记录创建时间 create_time、最后修改时间 update_time。'
    },
    ch06: {
      feishuDoc: '飞书讲义：06-Web后端基础(java操作数据库)',
      analogySource: '融合 JavaGuide & MyBatis 官方中文文档',
      analogyTitle: '🔋 共享充电宝机柜与银行防伪填空单：连接池与 #{} 预编译',
      analogyHtml: `
        <ul>
          <li><strong>数据库连接池（HikariCP）是“共享充电宝机柜”</strong>：每次查库都新建 TCP 连接就像每次手机没电都现造一块电池再扔掉，慢得要命。连接池开机先备好 10 个连接，线程借用 2 毫秒查完立刻归还，循环复用！</li>
          <li><strong><code>#{name}</code> 是“银行防伪填空单”</strong>：SQL 结构提前焊死编译好（<code>WHERE username = ?</code>），黑客就算在格子里填 <code>' OR '1'='1</code>，银行系统也只会去查有没有人名字叫这串怪字符，绝不会把它当成管理员指令执行！而 <code>\${name}</code> 则是拿剪刀浆糊直接改合同原文，一捅就破。</li>
        </ul>
      `,
      feishuExtra: '【飞书讲义06必背细节】在 IDEA 的 resources 下新建与 Mapper 同层级的目录时，必须用斜杠 "/" 写成 com/itheima/mapper！如果写成 com.itheima.mapper 会变成一个名字带点的单层文件夹，直接触发 Invalid bound statement (not found)！'
    },
    ch07: {
      feishuDoc: '飞书讲义：07-后端Web实战(部门管理) + 08-后端Web实战(员工管理-分页)',
      analogySource: '融合 RESTful 架构指南 & PageHelper 原理解析',
      analogyTitle: '🏷 同一个办事窗口举不同牌子：RESTful 与 PageHelper 自动切页器',
      analogyHtml: `
        <ul>
          <li><strong>RESTful 接口风格是“综合服务窗口”</strong>：不用开 <code>/getDept</code>、<code>/delDept</code>、<code>/saveDept</code> 五个乱七八糟的窗口；统一只开一个 <code>/depts</code> 窗口，举 <code>GET</code> 牌子就是查、举 <code>POST</code> 就是增、举 <code>PUT</code> 就是改、举 <code>DELETE</code> 就是删，清爽标准！</li>
          <li><strong><code>PageHelper</code> 是“自动装盒切页机”</strong>：你在查列表前喊一声 <code>PageHelper.startPage(1, 10)</code>，它就悄悄蹲在当前线程门口，等下一条 SQL 路过时自动帮你先数总人数（<code>COUNT</code>），再切出前 10 条（<code>LIMIT 0, 10</code>）！所以原 SQL 屁股后面千万别写分号 <code>;</code> 把它的刀卡断。</li>
        </ul>
      `,
      feishuExtra: '【飞书讲义07对比总结】传统前后台混合开发（JSP/Thymeleaf）沟通成本高、职责纠缠、不便做手机 App；前后端分离后后端只吐 JSON，一套接口同时喂饱网页端、小程序与 App！'
    },
    ch08: {
      feishuDoc: '飞书讲义：08-员工新增与事务 + 09-文件上传(阿里云OSS)',
      analogySource: '融合 小林coding ACID 图解 & JavaGuide 事务失效宝典',
      analogyTitle: '✈️ 飞机黑匣子与云端图床：REQUIRES_NEW 独立事务与阿里云 OSS',
      analogyHtml: `
        <ul>
          <li><strong><code>@Transactional</code> 是“同生共死捆绑绳”</strong>：新增员工既要往 <code>emp</code> 表写人，又要往 <code>emp_expr</code> 表写经历。捆在同一根绳子上后，经历写崩了，刚写进去的员工也会自动撤回（回滚）。<strong>但切记加上 <code>rollbackFor = Exception.class</code></strong>，否则遇到受检异常绳子会脱钩！</li>
          <li><strong><code>Propagation.REQUIRES_NEW</code> 是“飞机黑匣子独立电源”</strong>：需求要求无论新增员工成功还是报错回滚，都必须在 <code>emp_log</code> 留下记录。给写日志方法贴上 <code>REQUIRES_NEW</code>，就像给黑匣子接了独立电池——主飞机故障回滚了，黑匣子早已单独保存提交，绝不丢失！</li>
          <li><strong>阿里云 OSS 是“专业云端相册”</strong>：把头像传到阿里云拿到公网网址存进数据库，哪怕以后后端扩容成 10 台服务器或重装系统，所有头像依然秒开不丢。</li>
        </ul>
      `,
      feishuExtra: '【JavaGuide 补充防坑】除了漏写 rollbackFor，还要警惕另外两大事务失效：1) 在 catch 块里把异常吞了没往外抛，Spring 代理以为没出错照常提交；2) 同一个类内部无事务方法用 this.save() 直接调事务方法，绕过了动态代理“经纪人”！'
    },
    ch09: {
      feishuDoc: '飞书讲义：10-员工修改/异常/报表 + 11-自主实战(班级与学员管理)',
      analogySource: '融合 企业级 CRUD 设计模式精粹',
      analogyTitle: '📚 整理书架最聪明的方法：为什么修改一对多子表要“先清空再重摆”？',
      analogyHtml: `
        <ul>
          <li><strong>“先删后增”修改工作经历</strong>：员工在前端弹窗里可能删了第 1 段经历、改了第 2 段公司名、又新加了第 3 段经历。如果写代码去跟数据库旧记录逐条比对，写 200 行还全是 Bug！聪明做法是在事务里：<strong>先把这个人的旧经历全清掉，再把页面最终定稿的经历列表一次性摆上去</strong>，10 行代码稳如泰山！</li>
          <li><strong><code>@RestControllerAdvice</code> 全局异常是“医院总分诊台”</strong>：不用每个科室（Controller）自己处理突发状况；不管是手机号重名（<code>DuplicateKeyException</code>）还是班级下有学生不让删（<code>BusinessException</code>），统一抓过来翻译成体面的 <code>Result.error("原因")</code> 告诉前端。</li>
        </ul>
      `,
      feishuExtra: '【飞书讲义11通关检验】课程专门把「班级管理」和「学员管理（含违纪扣分）」留作“自己参照接口文档独立完成”的试金石——只要你能不看视频写出这两个模块，后端 CRUD 就彻底出师了！'
    },
    ch10: {
      feishuDoc: '飞书讲义：12-后端Web实战(登录认证：Cookie/Session/JWT/Filter/Interceptor)',
      analogySource: '融合 阮一峰 JWT 教程 & 菜鸟教程门禁类比',
      analogyTitle: '🪪 游乐场防伪芯片手环与专属储物柜：JWT + 拦截器 + ThreadLocal',
      analogyHtml: `
        <ul>
          <li><strong>Cookie / Session / JWT 三代门禁对比</strong>：<code>Cookie</code> 是游客兜里易涂改的小纸条；<code>Session</code> 是总台电脑里的档案本（开 10 个分馆就查不到）；<strong><code>JWT</code> 是盖了激光防伪钢印（Signature）的芯片手环</strong>——写着你的员工 ID 和过期时间，任何分馆门口保安（<code>TokenInterceptor</code>）拿秘钥验一眼钢印真假立刻放行，后端零内存负担！</li>
          <li><strong><code>ThreadLocal (CurrentHolder)</code> 是“进门分配的随身托盘”</strong>：保安验完手环把你的 <code>empId=1</code> 放进当前线程专属托盘里，后面的 Controller 和 AOP 伸手就能拿，不用层层传参。<strong>但客人离店（<code>afterCompletion</code>）必须清空托盘（<code>remove()</code>）</strong>，因为 Tomcat 服务员线程会接待下一位客人！</li>
        </ul>
      `,
      feishuExtra: '【飞书讲义12易混点】Filter（过滤器）和 Interceptor（拦截器）同时存在时谁先执行？先过外围大门 Tomcat Filter -> 再进大厅前台 DispatcherServlet -> 再过内门 Spring Interceptor -> 最后进 Controller！'
    },
    ch11: {
      feishuDoc: '飞书讲义：13-后端Web进阶(Spring AOP 面向切面编程)',
      analogySource: '融合 JavaGuide 动态代理（明星与经纪人模型）',
      analogyTitle: '🎤 明星与全能经纪人：不改一行代码如何给全系统加上耗时与审计监控？',
      analogyHtml: `
        <ul>
          <li><strong>动态代理就是“给明星配经纪人”</strong>：业务类（如 <code>DeptController</code>）是专心演出的明星；Spring AOP 在启动时悄悄为它包了一层<strong>经纪人替身（代理对象）</strong>。</li>
          <li><strong><code>@Around</code> 环绕通知是怎么工作的？</strong> 外部请求打过来先到经纪人手里：经纪人先按下秒表 → 喊一声 <code>joinPoint.proceed()</code> 让明星上台执行增删改 → 明星演完下台，经纪人掐停秒表，从随身托盘（<code>CurrentHolder</code>）看一眼是谁操作的，把类名、参数、耗时悄悄记进 <code>operate_log</code> 账本，再把演出结果交还给观众！</li>
        </ul>
      `,
      feishuExtra: '【飞书讲义13核心口诀】想精准控制哪些方法记日志？别写一长串容易漏的 execution 包表达式，直接自定义一个空注解 @LogOperation，指哪打哪，贴在哪个增删改方法头上就记哪个！'
    },
    ch12: {
      feishuDoc: '飞书讲义：15-Vue工程化 + 16-前端Web实战(Tlias案例-部门管理)',
      analogySource: '融合 MDN CORS 同源策略 & Axios 架构实践',
      analogyTitle: '🏢 小区代收驿站与公司收发室：Vite 跨域代理与 request.js 拦截器',
      analogyHtml: `
        <ul>
          <li><strong>跨域（CORS）与 Vite Proxy“代收驿站”</strong>：浏览器是个极其严格的保安，看前端住 <code>5173</code> 号楼、后端住 <code>8080</code> 号楼（端口号不同即非同源），直接把响应扣下报错。但<strong>服务器找服务器没有门禁限制</strong>！我们在 <code>vite.config.js</code> 配好 <code>/api</code> 代理，前端只管找自家 <code>5173/api</code> 驿站，驿站在后台悄悄去 <code>8080</code> 取回数据转交给你，完美破局！</li>
          <li><strong><code>request.js</code> 是“公司统一收发室”</strong>：寄出去的每个请求自动盖上 <code>token</code> 印章（请求拦截器）；收回来的信件一旦发现贴着 <code>401</code> 退回签（响应拦截器），自动弹窗提醒并把你领回登录页！</li>
        </ul>
      `,
      feishuExtra: '【飞书讲义15-16工程习惯】前端严禁把 axios.get 散落在各个 .vue 页面里！标准做法是在 src/api/ 下按模块建 dept.js、emp.js 统一管理接口路径，页面只调语义化函数。'
    },
    ch13: {
      feishuDoc: '飞书讲义：17 & 18-前端Web实战(Tlias案例-员工管理 & 登录联调)',
      analogySource: '融合 Element Plus 官方文档 & 前端实战避坑录',
      analogyTitle: '🛵 不走公司收发室的“外包闪送员”：为什么 el-upload 上传头像会报 401？',
      analogyHtml: `
        <ul>
          <li><strong><code>&lt;el-upload&gt;</code> 的独立通道陷阱</strong>：这是全套前端联调第一大坑！普通增删改查都走你封装好的 <code>request.js</code> 收发室自动带了 Token；唯独 Element Plus 的上传组件内部自己叫了个<strong>原生 XHR 外包闪送员</strong>直奔后端 <code>/upload</code>，身上没带通行证立刻被后端拦截器打回 <code>401</code>！解法：必须在标签上亲手塞给它 <code>:headers="{ token: token }"</code>。</li>
          <li><strong>共用弹窗记得“擦黑板”</strong>：新增员工和编辑员工共用同一个 <code>el-dialog</code>。如果先点过编辑（填满了张三的数据）关掉再点新增，弹窗里还留着张三的名字！所以点新增按钮第一件事就是清空表单对象并调 <code>resetFields()</code> 擦掉红字警告。</li>
        </ul>
      `,
      feishuExtra: '【飞书讲义17技巧】使用 watch 深度侦听动态工作经历列表时，记得加上第三个参数 { deep: true }，否则数组内部某段经历的起止日期变化无法被侦听到！'
    },
    ch14: {
      feishuDoc: '飞书讲义：14-后端Web进阶(SpringBoot原理：配置优先级/Bean管理/自定义Starter)',
      analogySource: '融合 Spring Boot 3 官方文档 & JavaGuide 源码剖析',
      analogyTitle: '🔌 精装房的“智能感应家电清单”：一分钟彻底悟透自动配置原理',
      analogyHtml: `
        <p>很多同学背自动配置原理背得痛苦，其实它就像<strong>交付一套精装智能公寓</strong>：</p>
        <ul>
          <li><strong><code>AutoConfiguration.imports</code> 是“开发商预备的 150 件家电总目录”</strong>：SpringBoot 启动时先把清单全读出来，但<strong>绝不会一股脑全通电装上</strong>。</li>
          <li><strong><code>@Conditional</code> 是“智能感应开关”</strong>：
            <br/>① <code>@ConditionalOnClass</code>：感应到你家买进了 Redis 胶囊（pom 引入了依赖字节码），才自动把 Redis 咖啡机装上；
            <br/>② <code>@ConditionalOnMissingBean</code>：感应到你自己没带私家净水器（没自定义同类型 Bean），才装开发商默认的；你一旦自己配了，默认配置立刻礼貌退让！</li>
        </ul>
      `,
      feishuExtra: '【飞书讲义14重点】如果要引入第三方 jar 包里不在 com.itheima 包下的 Bean，启动类默认的 @ComponentScan 扫不到怎么办？用 @Import({普通类 / 配置类 / ImportSelector实现类}) 显式导入即可！'
    },
    ch15: {
      feishuDoc: '飞书讲义：14-后端Web进阶(Maven高级：分模块设计与继承聚合) + 性能优化',
      analogySource: '融合 小林coding《图解MySQL》B+树索引模型',
      analogyTitle: '📖 中央厨房净菜拆分与新华字典目录：Maven 多模块与 B+ 树索引',
      analogyHtml: `
        <ul>
          <li><strong>Maven 分模块是“连锁餐厅中央厨房”</strong>：把大杂烩项目拆成 <code>tlias-parent</code>（总公司统一锁定原料标准 <code>&lt;dependencyManagement&gt;</code>）、<code>tlias-pojo</code>（净菜包）、<code>tlias-utils</code>（秘制酱料包）、<code>tlias-web</code>（堂食门店）。以后新开学员端小程序模块，直接引净菜包和酱料包即可复用！</li>
          <li><strong>MySQL B+ 树索引是“新华字典拼音目录”</strong>：不建索引查人等于把 100 万页书从第 1 页翻到最后一页（全表扫描）；建了索引只需查 3 层目录直达数据页。<strong>切记：<code>LIKE '%张'</code> 左模糊等于不知道首字母怎么拼去查拼音目录，目录当场失效退化为全书硬翻！</strong></li>
        </ul>
      `,
      feishuExtra: '【飞书讲义14 Maven易错点】父工程 <dependencyManagement> 只是“限价菜单”（只声明版本号，子模块不写依赖就绝不会真引入）；而父工程直接写 <dependencies> 则是“强制摊派”（所有子模块无条件继承该 jar 包）！'
    },
    ch16: {
      feishuDoc: '飞书讲义：19-项目部署(Linux) + 20-项目部署(Docker)',
      analogySource: '融合 Docker 官方鲸鱼集装箱航运模型',
      analogyTitle: '🐳 大鲸鱼背上的标准化集装箱：镜像、容器、数据卷与网络一次通透',
      analogyHtml: `
        <p>为什么企业上线全用 Docker 替代传统手动装环境？看一眼 Docker 的蓝鲸鱼 Logo 就全懂了：</p>
        <ul>
          <li><strong>镜像（Image）是“宜家样板间设计蓝图”</strong>：把你的 Jar 包和 JDK17 焊死成一份只读标准包，再也不会出现“我电脑上好好的，上服务器就报错”。</li>
          <li><strong>容器（Container）是“按图纸秒级拎包入住的独立房间”</strong>：不用像虚拟机那样连地基发电厂（完整操作系统）一起搬，秒级启动、互不干扰。</li>
          <li><strong>数据卷（<code>-v</code>）是“接在房间外墙的银行保险柜”</strong>：房间（MySQL 容器）就算拆掉重建，挂在宿主机硬盘保险柜里的业务表数据分毫不损！</li>
          <li><strong>自定义网络（<code>tlias-net</code>）是“小区内部直呼其名对讲机”</strong>：后端不用记容易变动的容器内网 IP，配置里直接喊名字 <code>jdbc:mysql://tlias-mysql:3306/tlias</code> 就能秒连！</li>
        </ul>
      `,
      feishuExtra: '【飞书讲义19-20上线核查】云服务器部署完访问不通？按三步秒查：1) docker ps 看三个容器是否全部 Up；2) docker logs -f tlias-server 看后端有无连库报错；3) 云厂商安全组与 Linux 防火墙是否放行了 80 端口！'
    }
  };

  // Inject analogy & Feishu metadata right into each chapter as its opening section!
  (window.TLIAS.chapters || []).forEach((ch) => {
    const ext = chapterEnhancements[ch.id];
    if (!ext) return;
    ch.feishuDoc = ext.feishuDoc;
    const introSec = {
      id: `${ch.id}-plain`,
      title: `0. 零基础白话秒懂：${ext.analogyTitle}`,
      html: `
        <div style="margin-bottom:8px">
          <span class="badge badge-amber">📖 ${ext.feishuDoc}</span>
          <span class="badge badge-cyan" style="margin-left:6px">🌟 ${ext.analogySource}</span>
        </div>
        ${ext.analogyHtml}
      `,
      callout: {
        type: 'tip',
        title: '配套飞书讲义与权威名站核心锦囊',
        text: ext.feishuExtra
      }
    };
    if (!ch.sections.some((s) => s.id === introSec.id)) {
      ch.sections.unshift(introSec);
    }
  });

  // 2. Official 20-Day Feishu Wiki Directory & Mapping Table
  window.TLIAS.feishuWikiMeta = {
    rootUrl: 'https://heuqqdmbyk.feishu.cn/wiki/LYVswfK4eigRIhkW0pvcqgH9nWd',
    introUrl: 'https://heuqqdmbyk.feishu.cn/wiki/HT2VwxsepiO23skTK4zcSaLwnSg',
    mavenUrl: 'https://heuqqdmbyk.feishu.cn/wiki/KTOKw4PvzipYeIkl3N5cSSxYnPb',
    deptUrl: 'https://heuqqdmbyk.feishu.cn/wiki/VT2ewTC7Zi9hiikrZuVcVcUbJMnog',
    apiDocUrl: 'https://heuqqdmbyk.feishu.cn/wiki/GyZVwpRf6ir89qkKtFqc0HlTnhg',
    qaDocUrl: 'https://heuqqdmbyk.feishu.cn/wiki/VRU7wdO4hiPUcZkI9SAcZDjMnBg'
  };

  window.TLIAS.feishu20Days = [
    { day: '讲义 01', phase: 'Web前端基础 (2天)', title: '01-前端Web开发(HTML+CSS) · 含VsCode安装', targetCh: 'ch01', keyPoints: 'B/S架构、网页三要素、表单GET/POST、CSS选择器与Flex布局' },
    { day: '讲义 02', phase: 'Web前端基础 (2天)', title: '02-前端Web开发(JS+Vue+Ajax)', targetCh: 'ch02', keyPoints: 'ES6核心语法、DOM事件、Vue3响应式指令(ref/v-model/v-for)、Axios异步请求' },
    { day: '讲义 03', phase: 'Web后端基础 (4天)', title: '03-Web后端基础(Maven基础) · 含单元测试', targetCh: 'ch03', keyPoints: 'POM坐标与三级仓库、依赖范围与生命周期、JUnit5断言与测试覆盖率' },
    { day: '讲义 04', phase: 'Web后端基础 (4天)', title: '04-Web后端基础(基础知识：HTTP+SpringBoot+IOC)', targetCh: 'ch04', keyPoints: 'HTTP请求响应状态码、SpringBoot3六类接参、三层架构与IoC/DI解耦' },
    { day: '讲义 05', phase: 'Web后端基础 (4天)', title: '05-Web后端基础(数据库) · 含MySQL/DataGrip安装', targetCh: 'ch05', keyPoints: 'DDL/DML/DQL执行顺序、Tlias 7张表逻辑外键建模、LEFT JOIN多表联查' },
    { day: '讲义 06', phase: 'Web后端基础 (4天)', title: '06-Web后端基础(java操作数据库：JDBC+MyBatis)', targetCh: 'ch06', keyPoints: 'HikariCP连接池、MyBatis驼峰映射、#{}预编译防注入、动态SQL四大标签' },
    { day: '讲义 07', phase: 'Web后端实战 (6天)', title: '07-后端Web实战(部门管理) · 含406问题解决方案', targetCh: 'ch07', keyPoints: '前后端分离协作流、RESTful规范、部门CRUD、Logback日志、406报错排障' },
    { day: '讲义 08', phase: 'Web后端实战 (6天)', title: '08-后端Web实战(员工管理：分页+一对多新增+事务)', targetCh: 'ch08', keyPoints: 'PageHelper分页拦截、@Options主键回填、@Transactional与REQUIRES_NEW传播' },
    { day: '讲义 09', phase: 'Web后端实战 (6天)', title: '09-后端Web实战(员工管理：OSS上传+批量删除)', targetCh: 'ch08', keyPoints: 'MultipartFile接收、阿里云OSS SDK、@ConfigurationProperties、foreach批量删' },
    { day: '讲义 10', phase: 'Web后端实战 (6天)', title: '10-后端Web实战(员工管理：回显修改+全局异常+报表)', targetCh: 'ch09', keyPoints: '<collection>折叠回显、子表先删后增、@RestControllerAdvice、CASE WHEN报表' },
    { day: '讲义 11', phase: 'Web后端实战 (6天)', title: '11-后端Web实战(自己完成：班级管理+学员管理)', targetCh: 'ch09', keyPoints: '对照接口文档独立实战：关联删除保护校验、开班状态动态计算、学员违纪扣分' },
    { day: '讲义 12', phase: 'Web后端实战 (6天)', title: '12-后端Web实战(登录认证：Cookie/Session/JWT/拦截器)', targetCh: 'ch10', keyPoints: '三代会话技术对比、JWT签发验签、Filter与Interceptor执行链、ThreadLocal传递ID' },
    { day: '讲义 13', phase: 'Web后端进阶 (2天)', title: '13-后端Web进阶(Spring AOP 面向切面编程)', targetCh: 'ch11', keyPoints: '动态代理原理、5种通知顺序、@Order洋葱模型、@LogOperation记录operate_log' },
    { day: '讲义 14', phase: 'Web后端进阶 (2天)', title: '14-后端Web进阶(SpringBoot原理 + Maven高级)', targetCh: 'ch14', keyPoints: '配置优先级、AutoConfiguration.imports条件装配、自定义Starter、Maven多模块拆分' },
    { day: '讲义 15', phase: '前端Web实战 (4天)', title: '15-前端Web实战(Vue工程化+ElementPlus) · 含Node安装', targetCh: 'ch12', keyPoints: 'Vite项目脚手架、组合式API、ElementPlus布局表格分页弹窗、Vue Router嵌套路由' },
    { day: '讲义 16', phase: '前端Web实战 (4天)', title: '16-前端Web实战(Tlias案例-部门管理联调)', targetCh: 'ch12', keyPoints: 'Layout顶栏侧栏框架、request.js封装、vite.config.js跨域代理、部门CRUD打通' },
    { day: '讲义 17', phase: '前端Web实战 (4天)', title: '17-前端Web实战(Tlias案例-员工分页与新增上传)', targetCh: 'ch13', keyPoints: 'watch拆分日期范围、表格插槽、el-upload携带token请求头、动态增减工作经历' },
    { day: '讲义 18', phase: '前端Web实战 (4天)', title: '18-前端Web实战(Tlias案例-员工修改删除与登录退出)', targetCh: 'ch13', keyPoints: '员工详情回显与弹窗脏数据清理、登录存localStorage、401自动跳回登录页' },
    { day: '讲义 19', phase: '项目部署 (2天)', title: '19-项目部署(Linux) · 含VMWare安装常见问题', targetCh: 'ch16', keyPoints: 'Linux目录与高频查日志命令、JDK/MySQL/Nginx安装、nohup后台运行Jar包' },
    { day: '讲义 20', phase: '项目部署 (2天)', title: '20-项目部署(Docker 容器化编排上线)', targetCh: 'ch16', keyPoints: '镜像/容器/数据卷挂载、编写后端Dockerfile、docker network自定义网络全栈互通' }
  ];

  // 3. Beginner Bug First-Aid Station (12 Most Common Stuck Bugs)
  window.TLIAS.bugFirstAid = [
    {
      tag: '飞书专门收录',
      err: 'HTTP 406 Not Acceptable（后端没报错，前端/Apifox 却收不到 JSON）',
      plainWhy: 'Spring MVC 想把你返回的 Result 对象转成 JSON 字符串，结果发现 Result 类里没有 getCode()/getData() 方法，急得摔盘子拒发数据！',
      fix: '检查 Result 类或实体类是否加了 Lombok @Data；如果加了还报 406，打开 IDEA Settings -> Build -> Compiler -> Annotation Processors，勾选 Enable annotation processing 后点击 Build -> Rebuild Project！'
    },
    {
      tag: '参数报错 400',
      err: 'HTTP 400 Bad Request / Failed to convert property value of type String to LocalDate',
      plainWhy: '前端传来的日期字符串格式（比如 "2024/10/01" 或空串）跟后端要求的 "yyyy-MM-dd" 对不上，或者批量删除 List<Integer> ids 忘了加 @RequestParam。',
      fix: '1) 后端日期字段贴上 @DateTimeFormat(pattern = "yyyy-MM-dd")；2) 前端 el-date-picker 加上 value-format="YYYY-MM-DD"；3) 集合接参必须写 @RequestParam List<Integer> ids。'
    },
    {
      tag: '认证报错 401',
      err: '其他接口全正常，唯独 <el-upload> 上传员工头像报 401 Unauthorized',
      plainWhy: 'el-upload 是“外包闪送员”，自己发原生请求，根本不经过你写的 Axios request.js 请求拦截器，所以没带 token 被后端保安拦在门外了！',
      fix: '在 <el-upload> 标签上显式加上请求头属性：:headers="{ token: token }"（token 从 localStorage 的 loginUser 中读取）。'
    },
    {
      tag: 'MyBatis 高频坑',
      err: 'BindingException: Invalid bound statement (not found): com.itheima.mapper.EmpMapper.list',
      plainWhy: 'Mapper 接口找不到对应的 XML SQL！90% 的新手在 resources 下新建 Directory 时敲了 "com.itheima.mapper"（建成了名字带点的一层文件夹）！',
      fix: '1) 在 resources 下建 Directory 必须用斜杠分隔：com/itheima/mapper；2) 检查 XML 的 namespace 和 select id 是否与接口全名、方法名一字不差；3) 执行 mvn clean compile 刷新 target。'
    },
    {
      tag: '后端空指针 500',
      err: 'NullPointerException: Cannot invoke "...Service.list()" because "this.xxxService" is null',
      plainWhy: '你在 Controller 里声明了 private EmpService empService; 却忘了贴 @Autowired（或者实现类忘了贴 @Service），容器根本没给你派厨师！',
      fix: '检查调用方属性是否加了 @Autowired，被注入的 Service 实现类是否加了 @Service，Mapper 接口是否加了 @Mapper。'
    },
    {
      tag: '分页语法报错',
      err: 'SQLSyntaxErrorException: You have an error in your SQL syntax ... near "LIMIT 0, 10"',
      plainWhy: '你在 Mapper XML 的 SELECT 语句最后顺手写了个分号 ";"，PageHelper 在后面硬拼 LIMIT 变成了 "... DESC; LIMIT 0, 10"，SQL 当场断成两截报错！',
      fix: '把所有配合 PageHelper 使用的 Mapper 查询语句末尾的分号 ";" 删掉！'
    },
    {
      tag: 'Vue3 响应式坑',
      err: '在 <script setup> 里明明给 ref 变量赋了新值，页面表格却一点反应都没有',
      plainWhy: '忘了拆快递盒！比如直接写了 empList = res.data，把智能响应盒整个扔掉换成了普通死数组。',
      fix: '在 <script setup> 的 JS 代码里读写 ref 变量，永远记得加上 .value（即 empList.value = res.data）！'
    },
    {
      tag: '跨域报错 CORS',
      err: 'Access to XMLHttpRequest at "http://localhost:8080/depts" from origin "http://localhost:5173" has been blocked by CORS policy',
      plainWhy: '前端请求直接写了硬编码的 http://localhost:8080，没走 Vite 的 /api 代收驿站，被浏览器同源保安当场扣下！',
      fix: '确认 request.js 的 baseURL 写的是 "/api"，且 vite.config.js 中已配置 server.proxy["/api"] 转发至 http://localhost:8080 并 rewrite 去掉 /api。'
    },
    {
      tag: 'Nginx 线上 404',
      err: '本地联调全通，部署到 Nginx 后所有后端接口全报 404 或刷新页面报 404',
      plainWhy: '两个经典漏写：1) proxy_pass http://tlias-server:8080 末尾漏了斜杠 "/"，导致把 /api/depts 原样发给后端；2) Vue History 路由刷新时 Nginx 去找真实物理目录没找到。',
      fix: '1) location ^~ /api/ 内必须写 proxy_pass http://tlias-server:8080/;（带末尾斜杠！）；2) location / 内加上 try_files $uri $uri/ /index.html;。'
    },
    {
      tag: '启动端口冲突',
      err: 'Web server failed to start. Port 8080 was already in use.',
      plainWhy: '上一个 SpringBoot 进程没关干净，还霸占着 8080 端口。',
      fix: '检查 IDEA Run 面板有没有已经亮绿点的旧启动项关掉它；或在终端执行 netstat -ano | findstr 8080 找到 PID 后 taskkill /F /PID <进程号>。'
    }
  ];

  // 4. Official API Contract Quick-Reference (distilled from Feishu《接口文档》)
  window.TLIAS.apiContracts = [
    { mod: '部门管理', method: 'GET', path: '/depts', req: '无参数', resp: '{ code:1, data:[{id, name, createTime, updateTime}] }', note: '查询全部部门列表' },
    { mod: '部门管理', method: 'DELETE', path: '/depts?id=1', req: 'Query: id (Integer)', resp: '{ code:1, msg:"success" }', note: '有下属员工时需抛异常拒绝删除' },
    { mod: '部门管理', method: 'POST / PUT', path: '/depts', req: 'JSON: { id?, name }', resp: '{ code:1, msg:"success" }', note: '新增或修改部门（加 @LogOperation）' },
    { mod: '员工管理', method: 'GET', path: '/emps', req: 'Query: name, gender, begin, end, page, pageSize', resp: '{ code:1, data:{ total, rows:[...] } }', note: 'LEFT JOIN + PageHelper 条件分页' },
    { mod: '员工管理', method: 'POST / PUT', path: '/emps', req: 'JSON: { username, name, ..., exprList:[...] }', resp: '{ code:1, msg:"success" }', note: '一对多事务保存 / 先删后增修改' },
    { mod: '员工管理', method: 'GET', path: '/emps/{id}', req: 'Path: id', resp: '{ code:1, data:{ ...emp, exprList:[...] } }', note: '<collection> 嵌套工作经历回显' },
    { mod: '员工管理', method: 'DELETE', path: '/emps?ids=1,2,3', req: 'Query: @RequestParam List<Integer> ids', resp: '{ code:1, msg:"success" }', note: '事务内同时批量删主表与工作经历表' },
    { mod: '文件上传', method: 'POST', path: '/upload', req: 'FormData: file (MultipartFile)', resp: '{ code:1, data:"https://oss.../xxx.jpg" }', note: '转存阿里云 OSS 返回公网图片链接' },
    { mod: '班级/学员', method: 'PUT', path: '/students/violation/{id}/{score}', req: 'Path: id, score', resp: '{ code:1, msg:"success" }', note: '违纪次数 +1，违纪扣分累加 score' },
    { mod: '统计报表', method: 'GET', path: '/report/empJobData', req: '无参数', resp: '{ code:1, data:{ jobList:[...], dataList:[...] } }', note: '另含 empGenderData / studentDegreeData / studentCountData' },
    { mod: '登录认证', method: 'POST', path: '/login', req: 'JSON: { username, password }', resp: '{ code:1, data:{ id, username, name, token } }', note: '拦截器唯一放行白名单，签发 JWT' }
  ];
})();
