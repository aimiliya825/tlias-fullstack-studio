# 🎓 Tlias FullStack Studio · AI + JavaWeb 全链路实战学习平台

> 配套哔哩哔哩黑马程序员 **《全网首发 AI+JavaWeb 开发入门：Tlias 教学管理系统项目实战》**（`BV1yGydYEE3H` · 共 200 集）与 **飞书官方《JavaWeb + AI (2024)》20 天在线讲义**，并深度融合 **MDN、Vue.js 官方文档、小林coding、JavaGuide、阮一峰、菜鸟教程、Docker 官方文档** 的零基础白话类比与可视化交互实验。

---

## ✨ 核心亮点

- **🗣️ 零基础“说人话”秒懂类比**：每一章开头均配备生活化心智模型（如“网红餐厅点餐解构三层架构与 IoC”、“智能快递盒秒懂 Vue3 `ref.value`”、“飞机黑匣子秒懂 `REQUIRES_NEW` 事务传播”、“游乐场防伪芯片手环秒懂 JWT”），彻底告别生硬术语。
- **📚 飞书 20 天官方讲义全景融合与急救站**：
  - 完整对齐飞书知识库 20 份讲义目录、前后端分离标准《接口文档》与阶段问答要点；
  - 内置 **新手怕报错 · 30 秒急救箱**（收录飞书专属 `406 Not Acceptable`、`BindingException`、`el-upload 401`、Nginx 斜杠 `404` 等 10 大卡死级 Bug 的人话原因与修复药方）。
- **⚡ 4 大全栈互动实战演练场**：
  1. **Tlias 微型前后端抓包沙盒**：左侧点选登录、多条件查员工、一对多增员工、删部门保护，右侧实时透视 `HTTP 报文 → TokenInterceptor → @Transactional → MyBatis SQL → Result JSON`；
  2. **MyBatis 动态 SQL 与防注入编译器**：实时体验 `<where><if><foreach>` 拼接与 `#{}` vs `${}` SQL 注入攻防；
  3. **JWT + ThreadLocal + AOP 链路可视化器**：分步点亮 4 类典型请求在拦截器、线程局部变量与环绕通知中的流转状态；
  4. **7 张核心表 ER 与建表 DDL 图谱**：一键检视与复制 `dept / emp / emp_expr / clazz / student / emp_log / operate_log`。
- **🤖 AI 编程工坊 + 全栈速查词典 + 闯关自测与面试题库**：支持 `Ctrl + K` 全局毫秒级检索、章节掌握进度本地持久化、深浅双主题切换。

---

## 🚀 快速运行（零第三方依赖）

### 方式一：Node.js 本地高性能服务（支持 Brotli/Gzip 内存缓存）
```bash
node server.mjs
# 浏览器打开 http://127.0.0.1:4175
```

### 方式二：纯静态离线打开
无需安装任何环境，直接在浏览器中双击打开 `index.html` 即可完整使用所有交互功能。

---

## 📂 目录结构

```text
tlias-academy/
├── index.html                  # 应用主入口
├── server.mjs                  # 零依赖高性能本地静态服务器 (默认端口 4175)
├── css/
│   └── styles.css              # 深浅双主题响应式设计系统
└── js/
    ├── app.js                  # SPA 路由、视图渲染、TOC 与 Ctrl+K 全局搜索
    ├── components/
    │   └── labs.js             # 4 大全栈交互式实战模拟器
    ├── data/
    │   ├── curriculum.js       # 6大工程闭环、8大阶段路线与4步通关表
    │   ├── chapters-part1.js   # 第 01~06 章（前端基础、Maven/JUnit5、SpringBoot3、MySQL/MyBatis）
    │   ├── chapters-part2.js   # 第 07~11 章（Tlias 后端实战、事务传播、OSS、JWT、Spring AOP）
    │   ├── chapters-part3.js   # 第 12~16 章（Vue3+ElementPlus、自动配置原理、Maven分模块、Docker）
    │   ├── extras.js           # 7张核心表DDL、AI工坊、速查词典、闯关题与面试真题
    │   └── plain-models.js     # 16章名站白话类比注入、飞书20天讲义映射、报错急救箱与接口契约
    └── utils/
        ├── highlighter.js      # 多语言语法高亮引擎 (Java/SQL/XML/JS/Nginx/Dockerfile)
        └── storage.js          # localStorage 学习进度与书签持久化
```
