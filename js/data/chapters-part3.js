(function () {
  window.TLIAS = window.TLIAS || { chapters: [] };

  const part3 = [
    {
      id: 'ch12',
      stageId: 'stage6',
      num: '12',
      episodes: 'P182 - P186 · Day16 - Day17',
      badge: 'Vite + Router + Axios',
      title: 'Vue3 前端工程化基建：跨域代理、request.js 双拦截器与嵌套路由',
      summary: '从零搭建企业级 vue-tlias-management 前端骨架！打通 Vite 开发代理解决浏览器 CORS 跨域，封装 Axios 请求/响应双拦截器自动注入 Token 与拦截 401，配置嵌套子路由与登录守卫。',
      goals: [
        '理解 Vite 工程标准分层目录（api / utils / router / views）',
        '配置 vite.config.js 的 /api 反向代理解决本地联调跨域',
        '独立手写 request.js 请求自动塞 Token 与响应 401 自动跳登录页',
        '掌握 Vue Router children 嵌套路由实现左侧菜单切换右侧局部视图'
      ],
      sections: [
        {
          id: 'ch12-s1',
          title: '1. 跨域原因与 Vite 开发服务器反向代理配置',
          html: `
            <p>前端运行在 <code>http://localhost:5173</code>，后端 SpringBoot 运行在 <code>http://localhost:8080</code>。由于端口不同触发浏览器<strong>同源策略（CORS）拦截</strong>。但服务器与服务器之间发请求没有同源限制！因此在 <code>vite.config.js</code> 配置本地代理转发即可完美解决：</p>
          `,
          codeTabs: [
            {
              label: 'vite.config.js',
              lang: 'js',
              code: `export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080', // 转发给后端 SpringBoot
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\\/api/, '') // 将 /api/depts 还原为 /depts
      }
    }
  }
})`
            }
          ]
        },
        {
          id: 'ch12-s2',
          title: '2. 前端灵魂基建：request.js 双拦截器与 Vue Router 嵌套路由',
          html: `
            <p>所有业务 API 模块（如 <code>src/api/emp.js</code>）统一导入封装好的 <code>request.js</code>，彻底告别在每个页面重复手写 <code>headers: { token }</code> 和 <code>res.data.data</code>：</p>
          `,
          codeTabs: [
            {
              label: 'src/utils/request.js',
              lang: 'js',
              code: `import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '../router'

const request = axios.create({ baseURL: '/api', timeout: 60000 })

// 1. 请求拦截器：自动读取 localStorage 中的 loginUser 并挂载 token 请求头
request.interceptors.request.use(config => {
  const loginUser = JSON.parse(localStorage.getItem('loginUser'))
  if (loginUser && loginUser.token) {
    config.headers.token = loginUser.token
  }
  return config
})

// 2. 响应拦截器：解包 response.data，遇到 HTTP 401 自动退回登录页
request.interceptors.response.use(
  response => response.data,
  error => {
    if (error.response && error.response.status === 401) {
      ElMessage.error('登录状态已过期，请重新登录')
      router.push('/login')
    }
    return Promise.reject(error)
  }
)
export default request`
            },
            {
              label: 'src/router/index.js',
              lang: 'js',
              code: `const routes = [
  { path: '/login', name: 'login', component: LoginView },
  {
    path: '/',
    component: LayoutView, // 整体框架（含顶栏与左侧菜单 + 右侧 <router-view />）
    redirect: '/index',
    children: [
      { path: 'index', component: IndexView },
      { path: 'dept', component: DeptView },
      { path: 'emp', component: EmpView },
      { path: 'clazz', component: ClazzView },
      { path: 'stu', component: StuView }
    ]
  }
]`
            }
          ]
        }
      ]
    },
    {
      id: 'ch13',
      stageId: 'stage6',
      num: '13',
      episodes: 'P187 - P191 · Day17 - Day19',
      badge: 'Vue3 + Element Plus',
      title: 'Element Plus 核心实战：员工条件分页、带 Token 上传与动态表单',
      summary: '结合 Vue3 <script setup> 组合式 API 与 Element Plus 组件库，完整实现 Tlias 员工管理复杂前端交互：watch 侦听日期数组拆分、表格自定义插槽、头像上传 Header 鉴权与动态工作经历编辑。',
      goals: [
        '使用 watch 侦听器将 daterange 数组自动拆解为 begin / end 字段',
        '熟练运用 el-table #default="scope" 作用域插槽渲染字典文本与图片',
        '避开 <el-upload> 不走 Axios 拦截器导致 401 的经典大坑',
        '实现新增/编辑复用 Dialog 弹窗、表单 rules 校验与动态增减工作经历'
      ],
      sections: [
        {
          id: 'ch13-s1',
          title: '1. watch 侦听日期范围与 el-table 作用域插槽',
          html: `
            <p>Element Plus 的日期范围选择器绑定的是一个二元数组 <code>['2024-01-01', '2024-12-31']</code>，使用 Vue3 <code>watch</code> 侦听该属性即可自动同步给查询对象的 <code>begin</code> 与 <code>end</code>。</p>
          `,
          codeTabs: [
            {
              label: 'EmpView.vue 核心逻辑',
              lang: 'js',
              code: `const searchEmp = ref({ name: '', gender: '', date: [], begin: '', end: '' })

// 侦听日期范围数组变化，实时拆分出后端需要的 begin 和 end
watch(() => searchEmp.value.date, (val) => {
  if (val && val.length === 2) {
    searchEmp.value.begin = val[0]
    searchEmp.value.end = val[1]
  } else {
    searchEmp.value.begin = ''
    searchEmp.value.end = ''
  }
})

// 动态添加 / 删除员工工作经历行
const addExprItem = () => {
  employee.value.exprList.push({ company: '', job: '', begin: '', end: '', exprDate: [] })
}
const delExprItem = (index) => {
  employee.value.exprList.splice(index, 1)
}`
            }
          ]
        },
        {
          id: 'ch13-s2',
          title: '2. <el-upload> 头像上传必带 Token 与弹窗脏数据清理',
          html: `
            <p>前端联调最常卡壳的两个细节：</p>
            <ol>
              <li><strong><code>&lt;el-upload&gt;</code> 底层使用原生 XHR 提交文件，不会经过我们封装的 Axios 拦截器</strong>！必须显式绑定 <code>:headers="{ token: token }"</code>，否则必报 <code>401</code>。</li>
              <li>点击“新增员工”打开复用弹窗时，务必重置 <code>employee.value</code> 对象并调用 <code>empFormRef.value?.resetFields()</code> 清除上次残留的红字校验错误。</li>
            </ol>
          `,
          codeTabs: [
            {
              label: 'el-upload 带 Token 模板',
              lang: 'html',
              code: `<el-upload
  class="avatar-uploader"
  action="/api/upload"
  :headers="{ token: token }"
  :show-file-list="false"
  :on-success="handleAvatarSuccess"
  :before-upload="beforeAvatarUpload"
>
  <img v-if="employee.image" :src="employee.image" class="avatar" />
  <el-icon v-else><Plus /></el-icon>
</el-upload>`
            }
          ]
        }
      ]
    },
    {
      id: 'ch14',
      stageId: 'stage7',
      num: '14',
      episodes: 'P192 - P195 · 原理进阶篇',
      badge: '自动配置 + 自定义Starter',
      title: 'SpringBoot3 核心底层原理：配置优先级、条件装配与自定义 Starter',
      summary: '知其然更要知其所以然！拆解 @SpringBootApplication 背后的自动装配全链路，理解 SpringBoot3 全新的 AutoConfiguration.imports 机制与 @Conditional 注解族，并手写阿里云 OSS 自定义 Starter。',
      goals: [
        '掌握命令行参数、JVM 系统属性与内部配置文件的覆盖优先级',
        '完整复述 @SpringBootApplication 实现开箱即用自动配置的底层流程',
        '熟练运用 @ConditionalOnClass、@ConditionalOnMissingBean、@ConditionalOnProperty',
        '按官方规范封装 aliyun-oss-spring-boot-starter 实现跨项目一键复用'
      ],
      sections: [
        {
          id: 'ch14-s1',
          title: '1. SpringBoot3 自动配置源码级链路拆解（面试王牌题）',
          html: `
            <p>为什么引入起步依赖后无需手写 XML 就能直接 <code>@Autowired</code> 注入各种组件？全靠启动类上的 <strong><code>@SpringBootApplication</code></strong> 组合注解：</p>
            <ol>
              <li><strong><code>@SpringBootConfiguration</code></strong>：声明启动类自身也是一个配置类。</li>
              <li><strong><code>@ComponentScan</code></strong>：默认扫描启动类所在包及其子包下的业务组件。</li>
              <li><strong><code>@EnableAutoConfiguration</code>（核心引擎）</strong>：内部通过 <code>@Import(AutoConfigurationImportSelector.class)</code> 读取所有 jar 包下 <code>META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports</code> 文件中列出的全部自动配置类全限定名！</li>
              <li><strong><code>@Conditional</code> 按需过滤</strong>：并非所有候选配置类都会生效，只有满足如 <code>@ConditionalOnClass</code>（字节码存在）、<code>@ConditionalOnMissingBean</code>（用户未自定义同名/同类型 Bean）时才真正注册进 IoC 容器！</li>
            </ol>
          `,
          callout: {
            type: 'warn',
            title: 'SpringBoot 2.x 与 3.x 自动配置文件路径差异',
            text: 'SpringBoot 2.7 以前读取 META-INF/spring.factories；SpringBoot 3.x 已彻底移除该旧写法，统一读取 META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports（每行一个配置类全类名）！'
          }
        },
        {
          id: 'ch14-s2',
          title: '2. 命令行与多环境配置优先级',
          html: `
            <p>高优先级覆盖低优先级：<code>命令行参数 (--server.port=9000)</code> &gt; <code>JVM 参数 (-Dserver.port=9000)</code> &gt; <code>jar包同级目录 application.yml</code> &gt; <code>classpath 内 application.properties</code> &gt; <code>application.yml</code>。线上调整端口或数据库地址无需重新编译打包！</p>
          `
        }
      ]
    },
    {
      id: 'ch15',
      stageId: 'stage7',
      num: '15',
      episodes: 'P196 - P197 · 程序与架构优化篇',
      badge: 'Maven分模块 + 性能调优',
      title: '企业级架构与程序优化：Maven 多模块拆分、SQL 索引与缓存异步化',
      summary: '将单体 Tlias 工程重构为标准企业级父子多模块架构（parent / pojo / utils / web），并从 SQL 索引、消除 N+1 查询、Redis 热点缓存与异步日志四个维度完成程序性能升级。',
      goals: [
        '掌握 Maven 继承（parent）与聚合（modules）重构多模块工程',
        '区分 <dependencies> 直接引入与 <dependencyManagement> 锁定版本',
        '掌握高频查询列索引优化、避免左模糊失效与 N+1 循环查库问题',
        '理解引入 Redis 缓存读多写少数据与 @Async 异步写入审计日志的优化思路'
      ],
      sections: [
        {
          id: 'ch15-s1',
          title: '1. Maven 分模块设计与版本统一锁定',
          html: `
            <p>大型企业项目绝不会把几百个类全塞进一个模块。我们将 Tlias 拆分为四个职责清晰的子工程：</p>
            <ul>
              <li><strong><code>tlias-parent</code>（父工程，<code>&lt;packaging&gt;pom&lt;/packaging&gt;</code>）</strong>：通过 <code>&lt;modules&gt;</code> 一键聚合构建所有子模块，并用 <code>&lt;dependencyManagement&gt;</code> 集中锁定第三方依赖版本。</li>
              <li><strong><code>tlias-pojo</code></strong>：统一存放实体类、DTO、VO，供各业务模块复用。</li>
              <li><strong><code>tlias-utils</code></strong>：存放 <code>JwtUtils</code>、<code>AliyunOSSOperator</code>、<code>CurrentHolder</code>。</li>
              <li><strong><code>tlias-web-management</code></strong>：核心 Web 业务层，依赖 <code>pojo</code> 与 <code>utils</code>。</li>
            </ul>
          `
        },
        {
          id: 'ch15-s2',
          title: '2. Tlias 程序性能调优四大抓手',
          html: `
            <ol>
              <li><strong>SQL 与索引优化</strong>：为 <code>emp(entry_date)</code>、<code>emp(dept_id)</code>、<code>student(clazz_id)</code> 建立索引；列表查询只查页面展示所需字段，避免大宽表 <code>SELECT *</code>。</li>
              <li><strong>杜绝 N+1 循环查库</strong>：批量删除员工工作经历时用 <code>WHERE emp_id IN (1,2,3)</code> 一条 SQL 搞定，绝不在 Java <code>for</code> 循环里调单条删除！</li>
              <li><strong>Redis 缓存加速</strong>：部门列表、班级下拉列表属于典型的“读多写少”热点数据，查询优先读 Redis，增删改部门时淘汰对应缓存 Key。</li>
              <li><strong>审计日志异步化</strong>：在 AOP 记录 <code>operate_log</code> 时配合 Spring <code>@EnableAsync</code> + <code>@Async</code> 交由独立线程池异步落库，不阻塞主业务响应时间。</li>
            </ol>
          `
        }
      ]
    },
    {
      id: 'ch16',
      stageId: 'stage8',
      num: '16',
      episodes: 'P198 - P200 · 部署收官篇',
      badge: 'Linux + Nginx + Docker',
      title: '全栈生产部署上线：Linux 运维排障、Nginx 反向代理与 Docker 容器编排',
      summary: '打通从本地代码到云服务器公网访问的最后一公里！掌握 Linux 查日志查进程高频命令、Nginx 托管前端静态包与反向代理路径裁剪细节，手写 Dockerfile 在自定义容器网络中一键上线。',
      goals: [
        '熟练使用 tail -f、grep、ps -ef、netstat 排查线上服务状态与日志',
        '吃透 Nginx try_files 防刷新 404 与 proxy_pass 末尾斜杠裁剪规则',
        '理解 Docker 镜像、容器、数据卷挂载 -v 与自定义网络容器名互联',
        '独立编写后端 Dockerfile 并完成 MySQL + SpringBoot + Nginx 容器编排上线'
      ],
      sections: [
        {
          id: 'ch16-s1',
          title: '1. Nginx 托管 Vue3 打包产物与反向代理黄金配置',
          html: `
            <p>前端执行 <code>npm run build</code> 生成纯静态 <code>dist</code> 目录后放入 Nginx，同时由 Nginx 监听 <code>80</code> 端口将所有 <code>/api/</code> 开头的接口请求转发给后端容器：</p>
          `,
          callout: {
            type: 'danger',
            title: 'Nginx 反向代理最容易写错的一根斜杠 "/"',
            text: '当配置 location ^~ /api/ 时，proxy_pass http://tlias-server:8080/; 端口号末尾必须带斜杠 "/"！带斜杠时 Nginx 才会把 /api/depts 自动裁剪为 /depts 转发给后端；漏写斜杠则会原样转发 /api/depts 导致后端全线 404！'
          },
          codeTabs: [
            {
              label: 'nginx.conf 生产标准配置',
              lang: 'nginx',
              code: `server {
    listen       80;
    server_name  localhost;

    # 1. 前端静态资源托管 + 解决 Vue Router History 模式刷新 404
    location / {
        root   /usr/share/nginx/html;
        index  index.html;
        try_files $uri $uri/ /index.html;
    }

    # 2. 后端 API 反向代理（注意 location 与 proxy_pass 末尾成对的斜杠 /）
    location ^~ /api/ {
        proxy_pass http://tlias-server:8080/;
    }
}`
            }
          ]
        },
        {
          id: 'ch16-s2',
          title: '2. Dockerfile 自定义后端镜像与自定义网络全栈编排',
          html: `
            <p>创建一个 Docker 自定义网络 <code>docker network create tlias-net</code>，将 MySQL、后端服务、Nginx 全部加入该网络后，<strong>容器之间可以直接把容器名（如 <code>tlias-mysql</code>、<code>tlias-server</code>）当作域名稳定通信</strong>！</p>
          `,
          codeTabs: [
            {
              label: '后端 Dockerfile',
              lang: 'dockerfile',
              code: `FROM eclipse-temurin:17-jre
ENV TZ=Asia/Shanghai
WORKDIR /app
COPY tlias-web-management-0.0.1-SNAPSHOT.jar /app/app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]`
            },
            {
              label: 'Docker 全栈上线命令流.sh',
              lang: 'bash',
              code: `# 1. 创建专属桥接网络（实现容器名 DNS 自动解析）
docker network create tlias-net

# 2. 启动 MySQL 并挂载持久化数据卷
docker run -d --name tlias-mysql --network tlias-net -p 3306:3306 \\
  -e TZ=Asia/Shanghai -e MYSQL_ROOT_PASSWORD=1234 \\
  -v /opt/mysql/data:/var/lib/mysql mysql:8.0

# 3. 构建并启动 SpringBoot 后端镜像（yml 中数据库地址写 tlias-mysql:3306）
docker build -t tlias-server:1.0 .
docker run -d --name tlias-server --network tlias-net -p 8080:8080 tlias-server:1.0

# 4. 启动 Nginx 容器托管前端并代理后端
docker run -d --name tlias-nginx --network tlias-net -p 80:80 \\
  -v /opt/nginx/html:/usr/share/nginx/html \\
  -v /opt/nginx/nginx.conf:/etc/nginx/conf.d/default.conf nginx:1.24`
            }
          ]
        }
      ]
    }
  ];

  window.TLIAS.chapters.push(...part3);
})();
