<div align="center">

# 杨桃coding · 个人博客与作品集

**一个可以长期使用的个人博客与作品集网站**

记录工程实践、设计随笔与独立思考 —— 写作、发布、作品展示与读者互动一站式完成。

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Prisma 7 · PostgreSQL 18 · Auth.js · TipTap 3

</div>

![杨桃coding首页](docs/screenshots/home.png)

## 项目简介

杨桃coding 是按照《个人博客网站完整开发执行方案》实现的个人博客：前台采用浅蓝 + 白的简约玻璃质感——`#F3F8FD` 浅蓝底上铺开柔和的浅蓝光晕，浮层为白色半透明玻璃卡面，以渐变与高光表现质感，主色为蓝色 `#2F6FB0`；顶部导航带共享弹簧指示条与快捷抽屉动效，快捷抽屉使用纯白实底（深色模式为深蓝实底）以免透出页面内容，支持深色模式（深蓝底 + 亮蓝高亮）、减少动态效果设置与移动端。文章列表采用 CSDN 式的行式卡片（标题、摘要与右侧封面），列表底部的分页只显示页码与上下页箭头，当前页以深色加粗和蓝色短下划线标识。后台提供富文本写作、项目作品集、评论审核、用户与站点设置等完整运营能力，并支持本地图片上传。品牌标识以深松绿徽章承载金色杨桃切面，切面中央的 `</>` 代码符号呼应“杨桃 + coding”。

## 功能一览

| 模块 | 已实现的功能 |
| --- | --- |
| 界面风格 | 浅蓝 + 白玻璃质感：浅蓝底面 `#F3F8FD`、白色半透明玻璃卡面、蓝色主色 `#2F6FB0`；读者按钮、工具栏与弹层统一玻璃质感并保留高光与按压动效；深色模式自动适配为深蓝底 + 亮蓝高亮 |
| 首页 | 首屏 Hero 与站点数据、本期推荐、最近文章、分类入口、热门标签、精选项目、作者介绍与加入社区引导 |
| 文章 | CSDN 风格行式列表（每页 10 篇，标题/摘要/作者/分类/阅读时长/阅读量/评论与点赞数/右侧封面）、极简分页（仅显示页码与上下页箭头，当前页加粗并带蓝色短下划线，无面包屑与范围文字）、分类与标签筛选、分类/标签归档页、详情页（自动目录锚点、阅读进度条、阅读量、代码块排版、作者卡、相关文章） |
| 作品集 | 公开项目列表（每页 4 个，同样使用仅页号的极简分页）、按技术栈筛选、项目详情、访问演示与仓库链接、点赞 |
| 搜索 | 站内搜索文章与项目（标题/摘要/正文/标签/技术栈），热门标签推荐，无结果空状态 |
| 关于与 SEO | 关于页（站点设置驱动）、联系邮箱、sitemap.xml、robots.txt、canonical、Open Graph、Twitter Card、JSON-LD 结构化数据 |
| 读者账号 | 注册、登录、退出、个人中心、独立资料编辑页 `/profile/edit`（编辑昵称与简介、修改密码、点击或拖选本地图片上传头像、恢复默认头像）；顶栏、个人中心与后台侧栏显示的是同一张账号头像，更换或恢复默认后同步生效 |
| 联系方式 | 页脚「微信」「QQ」图标：鼠标悬停（或键盘聚焦）浮出对应二维码，点击进入 `/contact/wechat` 或 `/contact/qq` 二维码页面；图片只保留二维码本体与白色留白，不含头像、昵称或原卡片文案 |
| 读者互动 | 点赞、收藏、发表评论与回复、举报评论；个人中心展示最近阅读、最近点赞、最近评论与我的收藏（最近阅读在登录状态下打开文章时自动记录，对同一篇文章更新时间） |
| 后台概览 | 已发布文章、草稿、项目、待审评论、待处理举报、用户、点赞、收藏等统计，最近内容与待办；概览中的「待处理举报」磁贴可点击，直达举报审核页 `/dashboard/comments?tab=reports`；左侧导航保持简洁，不再重复放置待处理举报入口 |
| 举报处理 | 登录读者可在文章评论区举报他人评论（垃圾广告、辱骂攻击、与文章无关、其他，可附补充说明）；管理员在「评论审核 → 举报待处理」查看举报详情，选择「隐藏评论」（评论从公开区隐藏，相关待处理举报一并处理）或「驳回举报」（评论保留），操作写入审计日志 |
| 后台入口 | 管理员可从顶部快捷抽屉的「管理后台」，或个人中心页的「进入后台」按钮进入后台；顶栏右侧不再单独放置「后台」按钮，保持简洁 |
| 文章管理 | TipTap 富文本编辑器（标题、列表、引用、链接、图片、代码块、分隔线等）、工具栏、预览、保存为草稿/发布、撤回、归档、删除、自动拼音 Slug、封面预设或本地上传封面图、标签与分类、精选标记 |
| 项目管理 | 新建/编辑/发布/下架/删除项目，技术栈标签、演示与仓库链接、排序、精选标记、发布时间、预设封面或本地上传封面图 |
| 评论管理 | 按状态筛选（全部/待审核/已公开/已隐藏/举报）、关键词搜索、通过/隐藏/退回待审、处理举报、永久删除评论（级联清理回复与举报） |
| 用户管理 | 搜索用户、按角色筛选、分页、修改角色（USER / ADMIN），不能修改自己的角色 |
| 分类与标签 | 新建、编辑、删除分类与标签，查看文章数量，删除分类后文章保留为未分类 |
| 站点设置 | 站点名称、标语、描述、首屏文案、作者信息、关于内容、主/备用联系邮箱、GitHub/Twitter、页脚文案等 15 项配置 |
| 安全与工程 | 密码 bcrypt 哈希、Auth.js JWT 会话、服务端权限校验、HTML 白名单净化、Zod 校验、登录失败限制、评论频率限制、审计日志、本地图片上传（5MB 以内、按文件头识别 JPG/PNG/WebP/GIF、UUID 文件名）、演示数据 Seed、Prisma 迁移、单元测试与 Playwright 端到端测试 |

| 首页 | 后台概览 |
| --- | --- |
| ![首页](docs/screenshots/home.png) | ![后台概览](docs/screenshots/dashboard.png) |

| 文章列表 | 文章详情 |
| --- | --- |
| ![文章列表](docs/screenshots/blog.png) | ![文章详情](docs/screenshots/article.png) |

| 项目作品集 | 移动端文章页 |
| --- | --- |
| ![项目作品集](docs/screenshots/projects.png) | ![移动端文章页](docs/screenshots/article-mobile.png) |

| 个人主页 | 编辑个人资料 |
| --- | --- |
| ![个人主页](docs/screenshots/profile.png) | ![编辑个人资料](docs/screenshots/profile-edit.png) |

| 页脚悬停二维码 | 二维码页面 |
| --- | --- |
| ![页脚悬停二维码](docs/screenshots/contact-hover.png) | ![二维码页面](docs/screenshots/contact.png) |

## 技术栈

| 类别 | 选型 |
| --- | --- |
| 框架 | Next.js 16.5.3（App Router、Turbopack、Server Actions）、React 19.3.1、TypeScript 5 |
| 样式与 UI | Tailwind CSS 4.3.3、浅蓝 + 白玻璃质感视觉（浅蓝底 `#F3F8FD`、白色半透明卡面与高光、蓝色主色 `#2F6FB0`，深色模式为深蓝底 `#0C1A2B` + 亮蓝高亮 `#7CBCF5`；仅吸顶导航保留一处背景模糊）、PingFang / HarmonyOS / 微软雅黑无衬线字体栈、lucide-react 图标、next-themes 深色模式 |
| 数据库 | PostgreSQL 18.7（Windows 服务，端口 5432）、Prisma 7.10.1（driver adapter：@prisma/adapter-pg） |
| 认证 | Auth.js / NextAuth v5 beta（Credentials + JWT）、bcryptjs |
| 编辑器 | TipTap 3.35.3（StarterKit、Image、Placeholder） |
| 校验与安全 | Zod 4、sanitize-html、server-only |
| 工具 | pinyin-pro（拼音 Slug）、date-fns、clsx + tailwind-merge、tsx |
| 测试与质量 | Vitest 5（单元测试）、Playwright 1.66.1（端到端测试）、ESLint 10、Prettier 3 |

## 快速开始

### 运行环境

- Windows 10/11 + PowerShell（数据库脚本为 PowerShell 编写）
- Node.js（建议 22 LTS 及以上）与 npm
- PostgreSQL 18.7：通过官方 EDB 安装包装在 `D:\PostgreSQL\18`，数据目录 `D:\PostgreSQL\18\data`，端口 `5432`，Windows 服务名 `postgresql-x64-18`（启动类型：自动）
- 数据库客户端：随安装包安装的 pgAdmin 4 位于 `D:\PostgreSQL\18\pgAdmin 4\runtime\pgAdmin4.exe`（也可从开始菜单打开）

> 当前这台电脑已经完成依赖安装、数据库初始化、演示数据导入和生产构建，可直接按下方「当前电脑直接启动」运行。

### 当前电脑直接启动

```powershell
cd D:\个人博客AI开发
npm run db:start   # 可选：检查并启动 PostgreSQL 服务（已运行时自动跳过）
npm run dev        # 开发模式，http://localhost:3000
```

也可以运行已经构建好的生产版本：

```powershell
npm run build
npm run start      # http://localhost:3000
```

PostgreSQL 18.7 已安装为 Windows 系统服务 `postgresql-x64-18`，启动类型为「自动」：**开机后数据库会自动启动，不需要每次手动运行 `npm run db:start`**。`npm run db:start` 现在只是可选的检查/启动脚本（服务已在运行时直接跳过）；需要手动停止或启动数据库时使用 `npm run db:stop` / `npm run db:start`，若提示权限不足，请在「以管理员身份运行」的 PowerShell 中执行，或在 Windows「服务」管理器中操作 `postgresql-x64-18`。

迁移前备份保存在 `D:\myblog-backups\pre-install-20261228`（含 `my_blog_final.dump`）。旧便携版程序 `D:\myblog-tools\pgsql` 与旧数据 `D:\myblog-pgdata` 仅保留作离线备份（端口 `5433` 的旧服务已停止），站点与 Prisma 只连接新的 Windows 服务 `127.0.0.1:5432`。

### 数据库客户端

本机已随 PostgreSQL 安装包装好 **pgAdmin 4**，无需额外下载即可使用：从开始菜单搜索「pgAdmin 4」，或运行 `D:\PostgreSQL\18\pgAdmin 4\runtime\pgAdmin4.exe`。首次打开需设置一个主密码（仅用于加密保存数据库密码）。连接参数：

| 项目 | 值 |
| --- | --- |
| 主机 | `127.0.0.1` |
| 端口 | `5432` |
| 数据库 | `my_blog` |
| 用户名 | `postgres` |
| 密码 | 本机 `.env` 中 `DATABASE_URL` 里 `postgres:` 后面的密码（不要提交或分享 `.env`） |

如果更喜欢独立的图形客户端，可以自行下载：

- [Navicat Premium Lite](https://www.navicat.com.cn/products/navicat-premium-lite)：免费精简版，支持 PostgreSQL；
- [DBeaver Community](https://dbeaver.io/download/)：免费开源、跨平台，支持 PostgreSQL 及其他数据库；
- [DataGrip](https://www.jetbrains.com/zh-cn/datagrip/)：JetBrains 的商业客户端，提供试用。

### 演示账号

| 角色 | 邮箱 | 密码 | 说明 |
| --- | --- | --- | --- |
| 管理员 / 站长 | `admin@example.com` | `Admin123456!` | Seed 默认管理员，可进入 `/dashboard` 管理内容、评论、用户与设置 |
| 普通读者 | `reader@example.com` | `Reader123456!` | 可点赞、收藏、评论、举报 |
| 普通读者 | `reader2@example.com` | `Reader123456!` | 演示读者账号 |

以上是 Seed 在全新数据库上创建的演示账号与 `.env` 中当前配置的演示口令，**仅用于本地体验**。本机现有数据库中，`admin@example.com`（林墨）已被项目所有者调整为普通读者，其密码以站内最后一次修改为准；当前实际管理员是 `2162603266@qq.com`（tian），可登录后在后台「用户管理」中调整角色。正式使用前请修改 `.env` 中的 `ADMIN_PASSWORD`、`DEMO_PASSWORD`，修改管理员邮箱请同时调整 `ADMIN_EMAIL`，然后运行 `npm run db:seed`（Seed 会重置这三个演示账号的密码，并幂等更新演示内容）。

### 从零搭建（配置新环境）

1. 安装 PostgreSQL 18.7 并创建数据库 `my_blog`。本机通过 EDB 官方 Windows 安装包 `postgresql-18.7-4-windows-x64.exe` 安装到 `D:\PostgreSQL\18`（数据目录 `D:\PostgreSQL\18\data`，端口 `5432`，Windows 服务 `postgresql-x64-18`，启动类型自动），安装时设置了 `postgres` 超级用户密码。安装完成后确认服务已启动，再创建 UTF-8 数据库：

   ```powershell
   & D:\PostgreSQL\18\bin\createdb.exe -h 127.0.0.1 -p 5432 -U postgres -E UTF8 -T template0 my_blog
   ```

   安装包可从 [EDB 官方下载页](https://www.enterprisedb.com/downloads/postgres-postgresql-downloads) 获取（本机安装包 SHA-256 校验文件保存在 `D:\myblog-tools\downloads\postgresql-18.7-4-windows-x64.exe.sha256`，Authenticode 签名者为 EnterpriseDB Corporation）。

   已有其它 PostgreSQL 实例时无需使用脚本，只需把连接串填入 `.env` 的 `DATABASE_URL`。
2. 安装依赖：`npm install`
3. 复制环境变量文件：`Copy-Item .env.example .env`，并按下方说明填写。
4. 生成 Prisma Client 并执行迁移：

   ```powershell
   npm run db:generate
   npm run db:deploy
   npm run db:seed
   ```

5. 启动：`npm run dev`，浏览器打开 <http://localhost:3000>。

### 环境变量

| 变量 | 说明 |
| --- | --- |
| `DATABASE_URL` | PostgreSQL 连接串，本机为 `postgresql://postgres:<密码>@127.0.0.1:5432/my_blog?schema=public` |
| `AUTH_SECRET` | Auth.js 会话签名密钥，至少 32 字节随机字符串（如 `openssl rand -base64 32`） |
| `AUTH_TRUST_HOST` | 本地或自托管环境设为 `true` |
| `NEXT_PUBLIC_SITE_URL` | 站点公开地址，用于 canonical、sitemap、Open Graph；本机为 `http://localhost:3000` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seed 脚本创建/重置的管理员账号与密码 |
| `DEMO_EMAIL` / `DEMO_PASSWORD` | Seed 脚本创建/重置的读者演示账号与密码 |

`.env` 已被 `.gitignore` 忽略，切勿提交；`.env.example` 中只保留占位符。

本地数据库以 Windows 服务 `postgresql-x64-18` 运行（端口 `5432`，数据目录 `D:\PostgreSQL\18\data`）。`npm run db:start` / `npm run db:stop` 默认控制该服务，可通过环境变量 `MYBLOG_PG_SERVICE` 覆盖服务名。

## 常用脚本

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动开发服务器（热更新） |
| `npm run build` | 生产构建 |
| `npm run start` | 启动生产服务器（需先 build） |
| `npm run lint` | ESLint 检查 |
| `npm run typecheck` | TypeScript 类型检查（`tsc --noEmit`） |
| `npm test` | 运行 Vitest 单元测试 |
| `npm run test:watch` | 监听模式的单元测试 |
| `npm run test:e2e` | 运行 Playwright 端到端测试 |
| `npm run db:start` / `npm run db:stop` | 启动 / 停止本机 PostgreSQL Windows 服务（`postgresql-x64-18`） |
| `npm run db:generate` | 生成 Prisma Client 到 `src/generated/prisma` |
| `npm run db:deploy` | 应用已有迁移（生产/已有数据库） |
| `npm run db:migrate` | 开发环境创建并应用新迁移 |
| `npm run db:push` | 不生成迁移，直接同步 schema（仅原型阶段使用） |
| `npm run db:seed` | 导入/更新演示数据 |
| `npm run db:studio` | 打开 Prisma Studio 数据查看器 |
| `npm run format` / `npm run format:write` | Prettier 检查 / 格式化 |

## 测试与质量

```powershell
npm run lint        # ESLint
npm run typecheck   # TypeScript
npm test            # 9 个测试文件 / 49 条单元测试
npm run build       # 生产构建
npm run test:e2e    # 6 个 spec / 18 条 Playwright 端到端测试
```

- **单元测试**（`tests/unit`）：Sanitize 与 XSS、Zod 校验规则、拼音 Slug 与唯一 Slug、标签与技术栈解析、分页/时间/URL 安全工具、内存限流、文章目录生成、图片上传规则（文件头识别/角色权限/5MB 上限）、极简页码分页器（buildPages）与文章/项目分页范围。
- **端到端测试**（`tests/e2e`）：
  - `public.spec.ts`：首页、文章与分类/标签归档、草稿不可访问、项目技术筛选、站内搜索、关于页、sitemap/robots、后台访问控制；
  - `interaction.spec.ts`：新读者注册、点赞、收藏、评论待审核、管理员审核公开、前台可见、管理员永久删除评论；
  - `admin.spec.ts`：管理员富文本新建/预览/发布/搜索/编辑/删除文章，新建/预览/发布/技术筛选/删除项目；
  - `brand.spec.ts`：杨桃coding 品牌标识、双联系邮箱、页脚社交图标与注册/登录字段图标不遮挡；页脚微信/QQ 悬停浮出仅含二维码的浮层、点击进入对应二维码页面；
  - `features.spec.ts`：文章每页 10 篇 / 项目每页 4 个的分页、仅页号的极简分页（无面包屑与范围文字）、上下页与页码跳转、当前页加粗与下划线样式；读者编辑资料、上传本地头像、头像经 `/uploads/...` 正常访问并恢复默认头像；
  - `account-dashboard.spec.ts`：后台上传新头像后顶栏与后台侧栏显示同一头像、顶栏不再有「后台」快捷按钮；读者在评论区举报他人评论 → 管理员从概览「待处理举报」磁贴进入审核页（侧栏不再重复显示该入口）→ 驳回举报时评论保留、隐藏评论时评论从公开区消失。
- **E2E 运行须知**：需要项目已 `npm run build`，且 PostgreSQL 正在运行。Playwright 会复用 `http://127.0.0.1:3000` 上已运行的服务；如果该端口没有服务，会按配置自动执行 `npm run start -- -p 3000`。默认使用系统已安装的 Chrome（`channel: chrome`），可通过 `E2E_BASE_URL`、`PLAYWRIGHT_CHANNEL` 覆盖；使用其它 Chromium 时可执行 `npx playwright install chromium` 并设置 `PLAYWRIGHT_CHANNEL=chromium`。测试数据均带唯一后缀与标记（`@e2e.example.com`、`E2E-测试文章-`、`E2E-测试项目-`、`E2E-COMMENT-`），每个 spec 结束后自动清理。

## 项目结构

```text
个人博客AI开发/
├─ prisma/
│  ├─ schema.prisma              # User / Post / Project / Comment / 举报 / 点赞 / 收藏 / 分类 / 标签 / 设置 / 阅读历史 / 审计日志
│  ├─ migrations/                # 初始迁移 + Post.viewCount + ReadingHistory 迁移
│  └─ seed.ts                    # 演示数据（幂等 upsert）
├─ scripts/
│  ├─ start-db.ps1               # 启动本机 PostgreSQL（幂等）
│  └─ stop-db.ps1                # 停止本机 PostgreSQL
├─ public/
│  ├─ covers/                    # 6 张预设文章/项目封面 SVG
│  └─ uploads/                   # 本地图片上传目录（仅 .gitkeep 入库，运行时写入）
├─ docs/screenshots/             # README 使用的页面截图
├─ src/
│  ├─ app/
│  │  ├─ page.tsx                # 首页
│  │  ├─ blog/                   # 文章列表、分类归档、标签归档、文章详情
│  │  ├─ projects/               # 项目列表（?tech=）与详情
│  │  ├─ categories/[slug]/      # 分类归档
│  │  ├─ tags/[slug]/            # 标签归档
│  │  ├─ search/                 # 站内搜索
│  │  ├─ about/                  # 关于页
│  │  ├─ login/ register/        # 登录、注册
│  │  ├─ profile/                # 个人中心与 /profile/edit 独立编辑页
│  │  ├─ dashboard/              # 后台概览、文章、项目、评论、用户、分类标签、设置
│  │  ├─ actions/                # Server Actions：认证、文章、项目、互动、后台管理
│  │  ├─ uploads/[name]/         # 运行时读取 public/uploads 图片的 Route Handler
│  │  ├─ api/                    # /api/auth、/api/upload、/api/preview、/api/posts/[id]/view
│  │  ├─ sitemap.ts robots.ts    # SEO
│  │  └─ globals.css             # 主题变量与 .prose-editorial 排版
│  ├─ components/                # 前台组件（含 site-pager.tsx、post-row.tsx、avatar-uploader.tsx）、编辑器、后台表单（含 cover-uploader.tsx）与通用 UI
│  ├─ lib/                       # db、auth、settings、sanitize、validation、slug、toc、upload、rate-limit 等
│  ├─ generated/prisma/          # 生成的 Prisma Client（已提交，便于离线启动）
│  └─ auth.ts
├─ tests/
│  ├─ unit/                      # Vitest 单元测试
│  ├─ e2e/                       # Playwright 端到端测试
│  └─ stubs/server-only.ts
├─ .vscode/                      # 扩展推荐、设置、任务、调试配置
├─ .env.example                  # 环境变量模板
└─ README.md
```

## 数据库与迁移

- 数据模型定义在 `prisma/schema.prisma`，Prisma 配置在 `prisma.config.ts`。
- 迁移目录包含 `20261228000000_init`（初始化全部表）、`20261228000001_add_post_view_count`（文章阅读量字段）与 `20261229220000_add_reading_history`（新增 `ReadingHistory` 表，用于个人主页的「最近阅读」，按用户+文章唯一，重复阅读更新时间）。
- 本地开发修改 schema 后：`npm run db:migrate -- --name <迁移名>`，再 `npm run db:generate`。
- 已有数据库升级：`npm run db:deploy`；仅需同步 schema 的原型阶段可使用 `npm run db:push`。
- 重复运行 `npm run db:seed` 不会产生重复数据，也不会重置已发布文章的阅读量。

## 滚动性能优化

- 全站仅吸顶导航保留一处 `backdrop-filter: blur(14px)`；卡片、按钮与弹层改用半透明渐变、内高光与阴影表现玻璃质感，避免为几十个元素各自创建背景模糊合成层。
- 页面光晕由固定定位的 `body::before` 绘制，不再使用 `background-attachment: fixed`；装饰性大半径模糊圆改为径向渐变。
- 文章阅读进度条使用 `ref` 直接更新 `transform: scaleX(...)`，不在每个滚动帧触发 React 重渲染。

## 安全说明

- 密码使用 bcrypt 哈希存储；会话由 Auth.js JWT 管理，Cookie 为 HttpOnly。
- 所有后台 Server Action 均通过 `requireAdminAction()` 二次校验角色；页面级 `requireAdmin()` 与 `requireAdminAction()` 双重保护。
- 文章富文本在保存前与展示前均经 `sanitize-html` 白名单净化：移除 `script`/`iframe`/事件属性，阻断 `javascript:`、`data:` 与协议相对链接；外链自动加 `rel="noopener noreferrer nofollow"` 与 `target="_blank"`。
- 登录失败限制（同一账号 15 分钟内最多 5 次）、评论频率限制（10 分钟内最多 5 条、60 秒内不可重复）、输入长度与格式由 Zod 统一校验。
- 项目演示/仓库链接、用户填写的图片地址等均校验为 `http(s)` 协议。
- 本地图片上传：仅登录用户可上传头像，仅管理员可上传文章/项目封面；单张不超过 5MB，服务端按文件头识别 JPG、PNG、WebP、GIF（不信任扩展名与声明的 MIME），以随机 UUID 文件名写入 `public/uploads`，并通过 `/uploads/[name]` Route Handler 读取（生产模式 `next start` 不会自动暴露构建后新增的 public 文件）；未登录返回 401。
- 速率限制为单进程内存实现，适合本地与单实例部署。

## 部署预留

本项目当前针对 Windows 本地运行配置，但代码本身不依赖本机路径，可按常规 Next.js + PostgreSQL 应用部署：

1. 准备托管 PostgreSQL（如云数据库），将连接串写入生产环境变量 `DATABASE_URL`；
2. 设置生产域名 `NEXT_PUBLIC_SITE_URL`、强随机 `AUTH_SECRET`、`AUTH_TRUST_HOST=true`，删除或替换演示账号口令；
3. 在部署环境执行 `npm ci`、`npm run db:deploy`（需要时 `npm run db:seed` 初始化首位管理员）、`npm run build`，再用 `npm run start` 或进程管理器（PM2 / systemd / Docker）运行；也可部署到支持 Next.js App Router 的平台，注意 Server Actions、Prisma adapter-pg 与数据库网络可达性；
4. 注意：内存限流与内存速率限制在多实例下无法共享，需替换为 Redis 等集中存储；本地上传的图片保存在应用目录 `public/uploads`，部署到云平台时需要可写的持久化磁盘（或将其替换为对象存储 / CDN），多实例共享上传目录也需使用共享存储。

## 版本号与发布规范

> 以下规则由项目所有者指定，后续每次向 GitHub 推送都应遵守；同样写在 `AGENTS.md` 中供协作者与 AI 开发者读取。

- **小改动**：每次推送前将版本递增一个次版本号，例如 `v1.0`（`1.0.0`）→ `v1.1`（`1.1.0`）→ `v1.2`（`1.2.0`）。`package.json` 与 `package-lock.json` 保持 `1.x.0`，Git 标签使用 `v1.x`。
- **大改动**：由项目所有者亲自命名版本号。开发者先完成代码与提交，不自行定新的版本号或打标签，再向项目所有者确认版本号后发布。
- 小改动发布流程：

  ```powershell
  npm version minor --no-git-tag-version   # 例如 1.0.0 -> 1.1.0
  npm run lint; npm run typecheck; npm test; npm run build
  git add -A; git commit -m "chore: 发布 v1.1（版本号 1.1.0）"
  git tag -a v1.1 -m "杨桃coding v1.1 发布说明"
  git push origin main --follow-tags
  ```

- 版本记录：

  | 版本 | 标签 | 摘要 |
  | --- | --- | --- |
  | 1.0.0 | `v1.0` | 墨与码个人博客第一版 |
  | 1.1.0 | `v1.1` | 杨桃coding 品牌更新与修复；迁移到 PostgreSQL 18.7 Windows 自动启动服务 |
  | 1.2.0 | `v1.2` | 玻璃质感 · 柔光底界面改版；CSDN 式文章行列表与面包屑分页；个人主页最近阅读/点赞/评论；独立资料编辑页与本地头像/封面图片上传 |
  | 1.3.0 | `v1.3` | 恢复浅蓝 + 白主题；分页改为仅页码与上下页箭头的极简样式；优化滚动性能（移除逐卡背景模糊） |
  | 1.4.0 | `v1.4` | 页脚微信/QQ 悬停浮出二维码、点击进入二维码页面（仅保留二维码裁剪图） |
  | 1.5.0 | `v1.5` | 顶部快捷导航抽屉改为纯白实底（深色模式深蓝实底），修复透出底层内容导致看不清的问题 |
  | 1.6.0 | `v1.6` | 优化快捷导航抽屉收起动画：平滑缓出、不再回弹或中途消失，图标与按钮颜色自然过渡 |
  | 1.7.0 | `v1.7` | 移除顶栏「后台」快捷按钮；后台侧栏头像与顶栏、个人中心共用同一账号头像；待处理举报入口可点击直达举报审核页，并补充举报与后台联动测试 |
  | 1.8.0 | `v1.8` | 移除后台侧栏重复的「待处理举报」入口，统一从「评论审核 → 举报待处理」或概览磁贴处理举报 |

## VS Code 开发

仓库已包含 `.vscode/` 配置，并已在当前电脑的 VS Code 中安装以下扩展：

- ESLint（`dbaeumer.vscode-eslint`）
- Prettier（`esbenp.prettier-vscode`）
- Tailwind CSS IntelliSense（`bradlc.vscode-tailwindcss`）
- Prisma（`Prisma.prisma`）
- Playwright Test for VS Code（`ms-playwright.playwright`）
- Vitest（`vitest.explorer`）

可直接在 VS Code 中按 `F5` 选择「Next.js: 调试服务端」或「Next.js: 全栈调试」，也可从「终端 → 运行任务」执行已配置的数据库启动、开发服务器、单元测试、端到端测试与生产构建任务。

## 已知事项与后续计划

- **Next.js 16 流式渲染**：草稿/不存在内容、未登录访问后台等场景在响应中可能先返回 HTTP 200，再由页面内容呈现 404 或跳转登录页；页面最终内容与跳转是正确的，端到端测试按最终 URL 与页面内容断言。
- 本地 PostgreSQL 18.7 已注册为 Windows 自动启动服务 `postgresql-x64-18`，无需每次手动启动数据库；若在「服务」中手动停止了它，可运行 `npm run db:start`（需要时用管理员 PowerShell）或在「服务」管理器中重新启动。
- 本地上传的图片保存在 `public/uploads`（已在 `.gitignore` 中忽略，仅保留 `.gitkeep`），不会随 Git 提交；备份或迁移时请单独备份该目录。
- 「最近阅读」仅在登录状态下打开已发布文章时记录；升级已有数据库后请执行 `npm run db:deploy` 应用 `ReadingHistory` 迁移。
- 第二阶段可选能力（本版未实现）：邮箱验证、找回密码、第三方登录、RSS/Atom 订阅、本地图片上传与管理、定时发布、更细的访问统计与编辑器增强。
- 演示图片与内容均为演示用途，可在后台直接编辑替换。

## 参考

- [Next.js 文档](https://nextjs.org/docs)
- [Prisma 文档](https://www.prisma.io/docs)
- [Auth.js 文档](https://authjs.dev)
- [TipTap 文档](https://tiptap.dev/docs)
- [Tailwind CSS 文档](https://tailwindcss.com/docs)

## 许可证

本项目采用仓库根目录中的 [Apache License 2.0](LICENSE) 许可协议。
