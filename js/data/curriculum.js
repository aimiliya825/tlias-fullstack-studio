(function () {
  window.TLIAS = window.TLIAS || { chapters: [] };

  window.TLIAS.courseMeta = {
    bv: 'BV1yGydYEE3H',
    bilibiliUrl: 'https://www.bilibili.com/video/BV1yGydYEE3H/',
    title: 'AI + JavaWeb 开发入门 · Tlias 教学管理系统全栈实战',
    episodesCount: 200,
    stagesCount: 8,
    chaptersCount: 16
  };

  window.TLIAS.engineeringLoops = [
    {
      step: 'LOOP 01',
      title: '需求分析',
      desc: '拆解页面原型与隐藏业务规则（唯一性、状态流转、级联删除保护）'
    },
    {
      step: 'LOOP 02',
      title: '系统设计',
      desc: '设计 7 张 MySQL 核心表（逻辑外键规范）与 RESTful 接口契约文档'
    },
    {
      step: 'LOOP 03',
      title: '前后端开发',
      desc: 'SpringBoot3 + MyBatis 三层架构 API 与 Vue3 + Element Plus 页面实战'
    },
    {
      step: 'LOOP 04',
      title: '测试联调',
      desc: 'JUnit5 断言单测（AI 补齐边界）+ Apifox 接口测试 + Vite 代理联调'
    },
    {
      step: 'LOOP 05',
      title: '程序优化',
      desc: '全局异常、JWT+ThreadLocal、AOP 审计、Maven 多模块与 SQL/缓存调优'
    },
    {
      step: 'LOOP 06',
      title: '项目部署',
      desc: 'Linux 运维排障 + Nginx 动静分离反向代理 + Docker 自定义网络容器编排'
    }
  ];

  window.TLIAS.stages = [
    {
      id: 'stage1',
      num: '阶段一',
      days: 'Day01 - Day03',
      badge: '前端入门',
      color: 'cyan',
      title: 'Web 前端基础与 AI 网页提效',
      desc: '掌握 HTML5 表单、CSS3 盒模型与 Flex 布局、JS 现代语法、Vue3 数据驱动视图与 Axios 异步请求，配合 AI 快速生成管理端页面。'
    },
    {
      id: 'stage2',
      num: '阶段二',
      days: 'Day03 - Day04',
      badge: '后端基石',
      color: 'accent',
      title: 'Maven、测试、HTTP 与 SpringBoot3 解耦',
      desc: '掌握 Maven 依赖与生命周期、JUnit5 单元测试、HTTP 报文状态码、SpringBoot3 六种参数接收及三层架构 IoC/DI 控制反转。'
    },
    {
      id: 'stage3',
      num: '阶段三',
      days: 'Day05 - Day08',
      badge: '数据持久层',
      color: 'emerald',
      title: 'MySQL 多表设计与 MyBatis 核心进阶',
      desc: '完成 Tlias 7 张核心表关系建模（逻辑外键），吃透多表联查、MyBatis #{} 防注入预编译、主键回填与四大动态 SQL 标签。'
    },
    {
      id: 'stage4',
      num: '阶段四',
      days: 'Day07, Day09 - Day14',
      badge: '核心业务实战',
      color: 'amber',
      title: 'Tlias 教学管理系统后端全模块开发',
      desc: '完整打通部门、员工（PageHelper分页/一对多经历/事务传播/阿里云OSS/先删后增修改）、班级、学员、全局异常与 ECharts 统计报表。'
    },
    {
      id: 'stage5',
      num: '阶段五',
      days: 'Day15 - Day16',
      badge: '安全与切面',
      color: 'rose',
      title: '登录认证、安全拦截与 Spring AOP 日志',
      desc: '对比 Cookie/Session/JWT，用 Filter/Interceptor 实现登录拦截，结合 ThreadLocal 传递用户上下文，用 AOP @Around 无侵入记录审计日志。'
    },
    {
      id: 'stage6',
      num: '阶段六',
      days: 'Day16 - Day19',
      badge: '前端工程化',
      color: 'cyan',
      title: 'Vue3 + Element Plus 前端工程化全套联调',
      desc: '基于 Vite 搭建前端基建三件套（代理、Axios 双拦截器、嵌套路由守卫），攻克 watch 日期拆分、插槽、带 Token 上传与动态经历表单。'
    },
    {
      id: 'stage7',
      num: '阶段七',
      days: '进阶原理与优化篇',
      badge: '架构与优化',
      color: 'accent',
      title: 'SpringBoot3 原理、多模块重构与性能优化',
      desc: '剖析 @EnableAutoConfiguration 与条件装配底层机制，手写自定义 OSS Starter，完成 Maven 父子分模块重构及 SQL/Redis/异步优化。'
    },
    {
      id: 'stage8',
      num: '阶段八',
      days: '容器运维收官篇',
      badge: '部署上线',
      color: 'emerald',
      title: 'Linux 运维、Nginx 反向代理与 Docker 部署',
      desc: '掌握 Linux 查日志查端口核心命令、Nginx 托管前端 dist 与 /api/ 转发细节，编写 Dockerfile 与自定义网络一键编排上线。'
    }
  ];

  window.TLIAS.passChecklist = [
    {
      id: 'pass1',
      step: '第一关 · 最小闭环通关',
      title: '脱离视频手写部门管理 CRUD',
      detail: '独立建好 dept 表，盲写 Controller → Service → Mapper + Result 统一响应，用 Apifox 测通 5 个 RESTful 接口。'
    },
    {
      id: 'pass2',
      step: '第二关 · 多表事务通关',
      title: '攻克员工一对多保存与动态分页',
      detail: '独立写出 LEFT JOIN + PageHelper 分页、<where><if> 动态查询、@Options 主键回填 + @Transactional 一对多新增与“先删后增”修改。'
    },
    {
      id: 'pass3',
      step: '第三关 · 安全审计通关',
      title: '串联 JWT + Interceptor + ThreadLocal + AOP',
      detail: '登录签发 JWT，拦截器解析 empId 存入 CurrentHolder 并在 afterCompletion 清理，@LogOperation 环绕通知自动写 operate_log。'
    },
    {
      id: 'pass4',
      step: '第四关 · 全栈上线通关',
      title: 'Vue3 联调打通并 Docker 容器化部署',
      detail: '封装 request.js 双拦截器跑通前端员工页与头像上传，编写 Dockerfile 与 nginx.conf，在 Docker 自定义网络中一键启动全栈服务。'
    }
  ];
})();
