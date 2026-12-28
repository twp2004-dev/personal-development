import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient, type Prisma } from "../src/generated/prisma/client";
import { sanitizeContentHtml } from "../src/lib/sanitize";
import { estimateReadingTime, stripHtml } from "../src/lib/utils";

/**
 * 演示数据初始化脚本：npm run db:seed
 * 可重复执行（幂等）：演示账号、分类、标签、文章、项目按唯一键 upsert；
 * 演示评论/点赞/收藏会先清理再重建，真实注册用户的数据不受影响。
 * 注意：种子脚本会把 .env 中 ADMIN_PASSWORD / DEMO_PASSWORD 重置为演示密码。
 */

type Block =
  | { type: "p"; text: string }
  | { type: "h2" | "h3" | "quote"; text: string }
  | { type: "code"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "img"; src: string; alt: string };

function escapeHtml(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function blocksToHtml(blocks: Block[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case "h2":
          return `<h2>${escapeHtml(b.text)}</h2>`;
        case "h3":
          return `<h3>${escapeHtml(b.text)}</h3>`;
        case "quote":
          return `<blockquote><p>${escapeHtml(b.text)}</p></blockquote>`;
        case "code":
          return `<pre><code>${escapeHtml(b.text)}</code></pre>`;
        case "ul":
        case "ol":
          return `<${b.type}>${b.items.map((i) => `<li><p>${escapeHtml(i)}</p></li>`).join("")}</${b.type}>`;
        case "img":
          return `<img src="${escapeHtml(b.src)}" alt="${escapeHtml(b.alt)}" />`;
        default:
          return `<p>${escapeHtml(b.text)}</p>`;
      }
    })
    .join("");
}

function blocksToDoc(blocks: Block[]): Prisma.InputJsonValue {
  const node = (b: Block) => {
    switch (b.type) {
      case "h2":
        return { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: b.text }] };
      case "h3":
        return { type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: b.text }] };
      case "quote":
        return { type: "blockquote", content: [{ type: "paragraph", content: [{ type: "text", text: b.text }] }] };
      case "code":
        return { type: "codeBlock", content: [{ type: "text", text: b.text }] };
      case "ul":
      case "ol":
        return {
          type: b.type === "ul" ? "bulletList" : "orderedList",
          content: b.items.map((i) => ({ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: i }] }] })),
        };
      case "img":
        return { type: "image", attrs: { src: b.src, alt: b.alt } };
      default:
        return { type: "paragraph", content: b.text ? [{ type: "text", text: b.text }] : undefined };
    }
  };
  return { type: "doc", content: blocks.map(node) } as Prisma.InputJsonValue;
}

function buildContent(blocks: Block[]) {
  const contentHtml = sanitizeContentHtml(blocksToHtml(blocks));
  const plainText = stripHtml(contentHtml);
  return {
    contentHtml,
    plainText,
    contentJson: blocksToDoc(blocks),
    readingTime: estimateReadingTime(plainText),
  };
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL 未配置，请先根据 .env.example 创建 .env。");
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

const SETTINGS: Record<string, string> = {
  siteName: "杨桃coding",
  tagline: "写代码，也写生活。",
  siteDescription: "一个独立开发者的个人博客：记录工程实践、审美思考与正在构建的小产品。",
  heroKicker: "独立开发者的思考与作品",
  heroTitle: "在代码与生活之间，留下一些思考。",
  heroDescription: "这里记录我如何把想法做成产品：技术笔记、设计随笔、以及那些仍在生长的项目。",
  authorName: "林墨",
  authorBio: "独立开发者，关注 Web 产品、设计工程与写作。相信好的软件既要有用，也要有温度。",
  authorLocation: "中国 · 远程",
  aboutContent:
    "你好，我是林墨，一名独立开发者。\n\n我写这个博客，是为了把那些做完就忘的项目重新讲清楚，也把读过的书、踩过的坑和偶尔闪现的念头留在这里。\n\n我关心的问题是：如何把复杂的技术做成简单的体验？一个人能做出怎样的产品？以及，在效率至上的时代，我们是否还愿意慢下来写好一段文字。\n\n如果你对这里的内容感兴趣，欢迎在文章下留言，或者给我写信。",
  email: "2162603266@qq.com",
  emailSecondary: "tianweiping052@gmail.com",
  githubUrl: "https://github.com/twp2004-dev",
  twitterUrl: "",
  footerText: "© 2026 杨桃coding · 用文字记录，用代码实现。",
};

const CATEGORIES = [
  { slug: "engineering", name: "工程实践", description: "全栈开发、架构取舍与真实的踩坑记录。" },
  { slug: "design", name: "设计随笔", description: "界面、排版与设计系统背后的思考。" },
  { slug: "product", name: "产品思考", description: "从想法到上线，独立开发一个产品的完整过程。" },
  { slug: "reading", name: "阅读笔记", description: "读过的书、写下的句子，以及它们留下的回声。" },
];

const TAGS = [
  { slug: "nextjs", name: "Next.js" },
  { slug: "typescript", name: "TypeScript" },
  { slug: "postgresql", name: "PostgreSQL" },
  { slug: "prisma", name: "Prisma" },
  { slug: "design-system", name: "设计系统" },
  { slug: "indie-dev", name: "独立开发" },
  { slug: "reading", name: "阅读" },
  { slug: "productivity", name: "效率" },
  { slug: "writing", name: "写作" },
];

type SeedPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  cover: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  featured: boolean;
  publishedAt: string | null;
  viewCount?: number;
  blocks: Block[];
};

const POSTS: SeedPost[] = [
  {
    slug: "build-a-blog-with-nextjs-16",
    title: "从零搭建这个博客：技术选型与三个真实的坑",
    excerpt: "为什么选择 Next.js 全栈 + PostgreSQL，而不是前后端分离？记录从空目录到文章上线的全过程，以及那些文档里不会写的细节。",
    category: "engineering",
    tags: ["nextjs", "typescript", "postgresql", "prisma"],
    cover: "/covers/terminal.svg",
    status: "PUBLISHED",
    featured: true,
    viewCount: 286,
    publishedAt: "2026-12-18T09:30:00+08:00",
    blocks: [
      { type: "p", text: "这个博客的第一篇文章，就写这个博客本身。从决定重新开始写东西，到把站点真正跑起来，中间隔了三个周末。这篇文章不打算罗列所有命令，而是讲清楚为什么这样选，以及哪些地方让我卡了很久。" },
      { type: "h2", text: "为什么又是 Next.js" },
      { type: "p", text: "个人项目最怕的不是技术不够新，而是每个部分都要自己维护。Next.js 的 App Router 让页面、数据读取和表单提交待在同一个项目里：服务端组件直接查数据库，Server Actions 处理写入，再用 revalidatePath 刷新缓存。对于一个博客来说，这已经足够了。" },
      { type: "p", text: "数据库选了 PostgreSQL 而不是 SQLite，一方面是为了练习更接近生产的部署方式，另一方面是文章和标签、评论之间确实有不少关系查询。Prisma 负责生成类型安全的查询客户端，迁移文件也一起进入版本控制。" },
      { type: "h2", text: "三个真实的坑" },
      { type: "h3", text: "1. 中文路径与数据库初始化" },
      { type: "p", text: "把 PostgreSQL 解压到带中文的目录后，initdb 在初始化编码时直接失败。换到纯英文路径后立刻通过。这类问题往往不是代码写错了，而是工具链对路径的假设比较脆弱，遇到报错时先看路径里有没有非 ASCII 字符。" },
      { type: "h3", text: "2. Prisma 7 的命令行变化" },
      { type: "p", text: "新版 Prisma 调整了生成时机与配置方式，一些旧教程里的参数已经不再被接受。现在的做法是先写 prisma.config.ts，再显式生成客户端：" },
      { type: "code", text: "npx prisma validate\nnpx prisma generate\nnpx prisma migrate dev --name init\nnpx prisma db seed" },
      { type: "h3", text: "3. 富文本不能直接渲染" },
      { type: "p", text: "编辑器保存的是 HTML，但任何来自用户的内容在入库前和渲染前都必须清洗。这里用 sanitize-html 维护一份白名单，只保留排版需要的标签与属性，并且禁用事件处理器和内联样式。" },
      { type: "quote", text: "能运行只是开始，能放心让别人来读，才算做完。" },
      { type: "h2", text: "接下来" },
      { type: "p", text: "这个站点还会继续长大：更好的搜索、更顺手的编辑器，以及尚未想清楚的项目展示方式。但至少今天，第一篇文章已经写完了。如果你也在搭自己的博客，希望这些记录能让你少踩一个坑。" },
    ],
  },
  {
    slug: "tiptap-editor-notes",
    title: "用 Tiptap 做一个刚好的富文本编辑器",
    excerpt: "不需要像 Word，也不必只有纯文本。记录如何用 Tiptap 组合出一个专注写作的工具栏，以及如何处理预览与 XSS 清洗。",
    category: "engineering",
    tags: ["typescript", "nextjs"],
    cover: "/covers/default.svg",
    status: "PUBLISHED",
    featured: false,
    viewCount: 174,
    publishedAt: "2026-12-22T20:10:00+08:00",
    blocks: [
      { type: "p", text: "我对写作工具的要求一直很朴素：标题、列表、引用、代码块和图片。再多的按钮就会开始分散注意力。Tiptap 的好处在于它只提供骨架，你需要什么就装什么扩展。" },
      { type: "h2", text: "工具栏只放真正会用的按钮" },
      { type: "p", text: "基于 StarterKit，我们启用标题、列表、引用、代码块和链接；图片扩展单独安装。工具栏状态通过 useEditorState 订阅，保证按钮高亮与光标所在位置同步。" },
      { type: "code", text: "const editor = useEditor({\n  extensions: [\n    StarterKit.configure({ heading: { levels: [2, 3] } }),\n    Image,\n    Placeholder.configure({ placeholder: \"写下此刻的想法…\" }),\n  ],\n  immediatelyRender: false, // 避免 Next.js 服务端渲染时的水合不一致\n});" },
      { type: "h2", text: "保存之前先清洗" },
      { type: "p", text: "编辑器里的内容并不天然可信。提交时同时保存 Tiptap JSON 与 HTML：JSON 用于再次编辑，HTML 经过服务端清洗后用于展示。预览接口同样调用同一个清洗函数，避免预览与正式页面呈现不一致。" },
      { type: "ul", items: ["粘贴外部内容时，危险标签会被丢弃", "链接统一加上 noopener 与 nofollow", "图片限制为 http/https 地址并延迟加载", "正文长度在 schema 与服务端双重限制"] },
      { type: "p", text: "最后一点体会：编辑器是给自己用的，越贴合自己的写作习惯越好。与其追求功能齐全，不如让每一次打开空白文档的阻力小一点。" },
    ],
  },
  {
    slug: "design-system-for-personal-sites",
    title: "个人站点也需要设计系统吗？",
    excerpt: "答案是需要，但可以很小。一套颜色、两种字体、三个间距，就足以让一个站点看起来像是同一个人写的。",
    category: "design",
    tags: ["design-system", "indie-dev"],
    cover: "/covers/paper.svg",
    status: "PUBLISHED",
    featured: true,
    viewCount: 132,
    publishedAt: "2026-12-10T10:00:00+08:00",
    blocks: [
      { type: "p", text: "公司里的设计系统往往意味着几十个组件、一套完整的文档和专门的维护者。个人站点显然不需要这样的规模，但这不意味着可以完全随心所欲地写样式。" },
      { type: "h2", text: "先定义令牌，再写组件" },
      { type: "p", text: "在第一个页面之前，我把颜色和字体写成了 CSS 变量：纸张色的背景、墨色的正文、一点点偏橙的强调色，再配上衬线标题与无衬线正文。后面所有组件只引用这些令牌，深色模式只需要替换变量的值。" },
      { type: "code", text: ":root {\n  --paper: #f6f2ea;\n  --ink: #1c1b18;\n  --ink-soft: #57534a;\n  --accent: #c2410c;\n  --line: #e2dbcd;\n}" },
      { type: "h2", text: "克制的三个原则" },
      { type: "ol", items: ["一屏只有一个主行动：阅读、查看项目，或者留下评论。", "留白比装饰更重要：卡片靠边框与间距区分，而不是阴影和渐变。", "动效服务于反馈：悬停时轻微位移，仅此而已。"] },
      { type: "p", text: "设计系统真正的价值不是让页面变漂亮，而是让决策变少。当我想加一个新按钮时，只需要在已有选项里挑一个，而不是重新调一遍颜色。" },
      { type: "quote", text: "一致，比惊艳更难得。" },
    ],
  },
  {
    slug: "postgres-index-notes",
    title: "写给开发者的 PostgreSQL 索引笔记",
    excerpt: "B-Tree、复合索引的最左前缀、部分索引与 EXPLAIN：把日常开发最常用的索引知识整理成一份可以随时翻看的备忘。",
    category: "engineering",
    tags: ["postgresql", "productivity"],
    cover: "/covers/orbit.svg",
    status: "PUBLISHED",
    featured: false,
    viewCount: 118,
    publishedAt: "2026-11-28T14:20:00+08:00",
    blocks: [
      { type: "p", text: "索引不是越多越好。每一个索引都会让写入变慢一点、占用一点磁盘，并且需要在查询规划时被考虑。理解索引最好的方式，是先知道查询会长成什么样。" },
      { type: "h2", text: "最常用的三种索引" },
      { type: "ul", items: ["B-Tree：等值、范围与排序，绝大多数场景的默认选择。", "GIN：数组、JSONB 与全文检索，例如项目技术栈数组的包含查询。", "部分索引：只为满足条件的数据建索引，例如仅索引已发布的文章。"] },
      { type: "h2", text: "复合索引与最左前缀" },
      { type: "p", text: "博客列表最常见的查询是“已发布文章按发布时间倒序”。为 (status, publishedAt) 建一个复合索引，既覆盖了过滤条件，也能直接提供排序结果，不必再额外排序。" },
      { type: "code", text: "CREATE INDEX post_published_idx\n  ON \"Post\" (status, \"publishedAt\" DESC)\n  WHERE status = 'PUBLISHED';" },
      { type: "h2", text: "用 EXPLAIN 验证，而不是凭感觉" },
      { type: "p", text: "在查询前加上 EXPLAIN ANALYZE，观察是 Seq Scan 还是 Index Scan，以及预估行数与实际行数是否差距很大。数据量小的时候顺序扫描往往更快，优化器比你更清楚这一点。" },
      { type: "p", text: "最后提醒自己：先写对查询，再看慢日志，最后才考虑加索引。顺序反了，维护成本会高出很多。" },
    ],
  },
  {
    slug: "writing-as-a-developer",
    title: "写作是开发者的第二种编译器",
    excerpt: "把想法写下来，就像把代码交给编译器：含糊的地方会立刻暴露。分享几个让我坚持写下去的小方法。",
    category: "reading",
    tags: ["reading", "writing"],
    cover: "/covers/book.svg",
    status: "PUBLISHED",
    featured: false,
    viewCount: 96,
    publishedAt: "2026-11-16T21:00:00+08:00",
    blocks: [
      { type: "p", text: "有一段时间我很抗拒写技术文章，理由很充分：网上已经有很多更好的内容了。后来我才意识到，写作的第一读者永远是自己。那些我以为已经理解的东西，往往在落笔的第二段就露出了破绽。" },
      { type: "h2", text: "把文章当成一次调试" },
      { type: "p", text: "写不出来，通常不是文笔问题，而是理解里存在断点。这时候回到代码、回到文档，把断点补上，比硬凑一段漂亮的句子有用得多。写完一篇关于索引的文章之后，我才真正分清了复合索引和最左前缀。" },
      { type: "h2", text: "三个让我坚持下来的小方法" },
      { type: "ol", items: ["写短：一篇只讲清楚一件事，一千字也可以是一篇好文章。", "写具体：用真实的报错、数字和自己的例子，代替“性能更好”这样的形容词。", "先发布再完美：先有一个能运行的版本，再慢慢补充细节，这和对代码的态度是一样的。"] },
      { type: "quote", text: "你不是为了被看见才写，但写着写着，你会看见自己。" },
      { type: "p", text: "这个栏目会放一些读过的书和文章留下的笔记。它们不一定完整，但都是真实的思考痕迹。" },
    ],
  },
  {
    slug: "from-idea-to-side-project",
    title: "把想法做完：独立开发者的三个月复盘",
    excerpt: "从“这个想法真不错”到一个有人使用的小产品，中间缺的从来不是技术。复盘一个小工具从灵感到上线的三个月。",
    category: "product",
    tags: ["indie-dev", "productivity"],
    cover: "/covers/grid.svg",
    status: "PUBLISHED",
    featured: true,
    viewCount: 87,
    publishedAt: "2026-11-05T08:40:00+08:00",
    blocks: [
      { type: "p", text: "三个月前，我开始做墨记——一个离线优先的 Markdown 笔记应用。现在它有了第一批几十位真实用户。技术上没有多复杂，真正难的是在热情消退之后，还愿意把它一点点做完。" },
      { type: "h2", text: "第一周：把范围砍到只有一个核心动作" },
      { type: "p", text: "最初的清单上有同步、标签、双链、导出和移动端。后来我只留下一个动作：打开就能写，关掉自动保存。所有不能帮助这个动作的功能，都被放进了以后再做清单。" },
      { type: "h2", text: "第二个月：先让人用上不完美的版本" },
      { type: "p", text: "把构建好的桌面安装包发给五位朋友，附上一句“坏了也没关系”。收到的第一条反馈和我想的完全不一样：大家最关心的不是界面，而是数据存在哪里、能不能随时导出。" },
      { type: "quote", text: "用户不关心你的技术栈，他们只关心自己的问题有没有被解决。" },
      { type: "h2", text: "第三个月：记录、复盘、继续" },
      { type: "p", text: "我开始每周写一份简短的进展记录：这周完成了什么、卡在哪里、下周只做哪一件事。回看时发现，真正推进项目的日子，都是只专注一件事的日子。" },
      { type: "ul", items: ["完成比完美更重要", "反馈比想象更便宜", "公开记录比默默坚持更容易走远"] },
      { type: "p", text: "如果你也有一个躺在备忘录里很久的想法，不妨把它缩小到今天就能做完的程度，然后开始。" },
    ],
  },
  {
    slug: "weekly-notes-2026-winter",
    title: "冬日周记：尚未完成的草稿",
    excerpt: "这是一篇仅管理员可见的草稿：记录这个冬天读到的片段和正在练习的慢下来。",
    category: "reading",
    tags: ["reading", "writing"],
    cover: "/covers/paper.svg",
    status: "DRAFT",
    featured: false,
    publishedAt: null,
    blocks: [
      { type: "p", text: "（草稿）最近在练习每天留出半小时不输入任何信息，只是散步或者发呆。还没有想好怎么写。" },
      { type: "p", text: "待补充：这个冬天读完的三本书，以及它们之间奇怪的共同点。" },
    ],
  },
  {
    slug: "old-site-rewrite",
    title: "旧站重写计划（已归档）",
    excerpt: "一篇已被归档的旧文，记录上一代静态博客的迁移计划，仅保留作为归档状态演示。",
    category: "engineering",
    tags: ["nextjs"],
    cover: "/covers/grid.svg",
    status: "ARCHIVED",
    featured: false,
    publishedAt: "2025-08-01T12:00:00+08:00",
    blocks: [
      { type: "p", text: "这份计划已经被新的实现取代，遂归档保存。旧站使用的静态生成方案在文章数量增长后构建越来越慢，于是决定迁移到按需渲染的服务端方案。" },
    ],
  },
];

type SeedProject = {
  slug: string;
  title: string;
  summary: string;
  cover: string;
  techStack: string[];
  demoUrl: string | null;
  repoUrl: string | null;
  status: "DRAFT" | "PUBLISHED";
  featured: boolean;
  sortOrder: number;
  startedAt: string;
  blocks: Block[];
};

const PROJECTS: SeedProject[] = [
  {
    slug: "ink-notes",
    title: "墨记 · 离线优先的 Markdown 笔记",
    summary: "一个打开就能写、自动保存、数据只存在本地的桌面笔记应用，为需要安静写作的人准备。",
    cover: "/covers/terminal.svg",
    techStack: ["Next.js", "TypeScript", "SQLite", "Tauri"],
    demoUrl: "https://example.com/ink-notes",
    repoUrl: "https://github.com/example/ink-notes",
    status: "PUBLISHED",
    featured: true,
    sortOrder: 10,
    startedAt: "2026-08-15",
    blocks: [
      { type: "p", text: "墨记是一个离线优先的 Markdown 笔记应用。它的设计目标只有一个：打开应用之后，光标已经停在空白页上，你可以立刻开始写。" },
      { type: "h2", text: "为什么还要做一个笔记应用" },
      { type: "p", text: "我试过很多笔记工具，它们功能越来越全，但打开的速度和干扰也越来越多。墨记只保留三件事：纯文本保存、实时自动保存、随时导出为 Markdown 文件。" },
      { type: "h2", text: "技术实现" },
      { type: "ul", items: ["Tauri 提供轻量桌面壳与本地文件访问", "TypeScript 编写编辑器与状态管理", "SQLite 保存元数据，正文以 .md 文件存储", "增量索引实现毫秒级全文搜索"] },
      { type: "h2", text: "现在的状态" },
      { type: "p", text: "目前处于小范围试用阶段，已经支持标签、快捷搜索与整库导出。下一步计划补充桌面端自动更新与可选的端到端加密同步。" },
      { type: "quote", text: "好的工具应该在你需要它之前保持安静。" },
    ],
  },
  {
    slug: "doodle-ui",
    title: "Doodle UI · 独立开发者的组件库",
    summary: "为个人项目准备的轻量组件库，包含 30 多个可访问性良好的基础组件与一套温暖的手绘风设计令牌。",
    cover: "/covers/grid.svg",
    techStack: ["React", "Tailwind CSS", "TypeScript", "Figma"],
    demoUrl: "https://example.com/doodle-ui",
    repoUrl: "https://github.com/example/doodle-ui",
    status: "PUBLISHED",
    featured: true,
    sortOrder: 20,
    startedAt: "2026-05-02",
    blocks: [
      { type: "p", text: "Doodle UI 收集了我做个人项目时反复用到的基础组件。它不追求大而全，而是希望复制粘贴一个组件之后，稍作修改就能融入自己的站点。" },
      { type: "h2", text: "包含什么" },
      { type: "ul", items: ["Button、Input、Select 等表单控件", "Card、Dialog、Tabs 等布局与反馈组件", "一套基于 CSS 变量的浅色与深色主题", "完整的中文文档与键盘操作说明"] },
      { type: "h2", text: "设计取向" },
      { type: "p", text: "所有组件默认使用圆角与细边框，避免重阴影；主色只保留一个强调色。每个组件都可以通过 className 覆盖样式，不强制使用某种构建工具。" },
    ],
  },
  {
    slug: "weekly-letter",
    title: "周信 · 帮你收集灵感的邮件剪报",
    summary: "每周日把你收藏的文章、播客和想法整理成一封排版清爽的邮件，让阅读重新变得有始有终。",
    cover: "/covers/paper.svg",
    techStack: ["Astro", "PostgreSQL", "Resend", "TypeScript"],
    demoUrl: "https://example.com/weekly-letter",
    repoUrl: null,
    status: "PUBLISHED",
    featured: false,
    sortOrder: 30,
    startedAt: "2026-02-11",
    blocks: [
      { type: "p", text: "周信源于一个很小的烦恼：收藏夹里的文章越存越多，却很少再打开。它把“稍后读”变成“周日读”——每周固定时间，把未读的内容整理成一封邮件发给自己。" },
      { type: "h2", text: "工作方式" },
      { type: "ol", items: ["在浏览器或微信里把链接发给周信机器人。", "系统自动抓取标题、摘要和封面，并去重归档。", "每周日早上八点生成剪报邮件，读完即归档。"] },
      { type: "p", text: "目前还是自用工具，已经稳定运行了四十多周。未来会开放少量邀请名额，让有同样困扰的人试试。" },
    ],
  },
  {
    slug: "quiet-timer",
    title: "静默计时器（开发中）",
    summary: "一个没有准时提醒、只展示时间流逝的桌面计时器，帮助进入深度工作状态。草稿项目，仅管理员可见。",
    cover: "/covers/book.svg",
    techStack: ["SwiftUI", "macOS"],
    demoUrl: null,
    repoUrl: null,
    status: "DRAFT",
    featured: false,
    sortOrder: 40,
    startedAt: "2026-12-01",
    blocks: [
      { type: "p", text: "（开发中）一个极简的专注计时器：不响铃、不弹窗，只在菜单栏安静地显示已经过去的时间。" },
    ],
  },
];

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@example.com").trim().toLowerCase();
  const demoEmail = (process.env.DEMO_EMAIL || "reader@example.com").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const demoPassword = process.env.DEMO_PASSWORD;
  if (!adminPassword || !demoPassword) {
    throw new Error("缺少 ADMIN_PASSWORD 或 DEMO_PASSWORD，请检查 .env。");
  }
  const reader2Email = "reader2@example.com";

  const [adminHash, demoHash, reader2Hash] = await Promise.all([
    bcrypt.hash(adminPassword, 12),
    bcrypt.hash(demoPassword, 12),
    bcrypt.hash(demoPassword, 12),
  ]);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: "林墨", role: "ADMIN", passwordHash: adminHash, bio: "独立开发者，写代码也写生活。" },
    create: { name: "林墨", email: adminEmail, role: "ADMIN", passwordHash: adminHash, bio: "独立开发者，写代码也写生活。" },
  });
  const reader = await prisma.user.upsert({
    where: { email: demoEmail },
    update: { name: "周行", role: "USER", passwordHash: demoHash, bio: "一名喜欢折腾前端与摄影的读者。" },
    create: { name: "周行", email: demoEmail, role: "USER", passwordHash: demoHash, bio: "一名喜欢折腾前端与摄影的读者。" },
  });
  const reader2 = await prisma.user.upsert({
    where: { email: reader2Email },
    update: { name: "沈知夏", role: "USER", passwordHash: reader2Hash, bio: "产品设计师，偶尔写写代码。" },
    create: { name: "沈知夏", email: reader2Email, role: "USER", passwordHash: reader2Hash, bio: "产品设计师，偶尔写写代码。" },
  });

  const categories = new Map<string, string>();
  for (const c of CATEGORIES) {
    const row = await prisma.category.upsert({ where: { slug: c.slug }, update: { name: c.name, description: c.description }, create: c });
    categories.set(c.slug, row.id);
  }

  const tags = new Map<string, string>();
  for (const t of TAGS) {
    const row = await prisma.tag.upsert({ where: { slug: t.slug }, update: { name: t.name }, create: t });
    tags.set(t.slug, row.id);
  }

  const postIds = new Map<string, string>();
  for (const p of POSTS) {
    const content = buildContent(p.blocks);
    const tagIds = p.tags.map((s) => tags.get(s)).filter((v): v is string => Boolean(v));
    const base = {
      title: p.title,
      excerpt: p.excerpt,
      coverImage: p.cover,
      status: p.status,
      featured: p.featured,
      publishedAt: p.publishedAt ? new Date(p.publishedAt) : null,
      authorId: admin.id,
      categoryId: categories.get(p.category) ?? null,
      ...content,
    };
    const row = await prisma.post.upsert({
      where: { slug: p.slug },
      update: { ...base, tags: { deleteMany: {}, create: tagIds.map((tagId) => ({ tagId })) } },
      create: { slug: p.slug, ...base, ...(p.viewCount ? { viewCount: p.viewCount } : {}), tags: { create: tagIds.map((tagId) => ({ tagId })) } },
      select: { id: true },
    });
    postIds.set(p.slug, row.id);
  }

  const projectIds = new Map<string, string>();
  for (const p of PROJECTS) {
    const content = buildContent(p.blocks);
    const base = {
      title: p.title,
      summary: p.summary,
      coverImage: p.cover,
      techStack: p.techStack,
      demoUrl: p.demoUrl,
      repoUrl: p.repoUrl,
      status: p.status,
      featured: p.featured,
      sortOrder: p.sortOrder,
      startedAt: new Date(p.startedAt + "T00:00:00+08:00"),
      authorId: admin.id,
      contentHtml: content.contentHtml,
      plainText: content.plainText,
      contentJson: content.contentJson,
    };
    const row = await prisma.project.upsert({
      where: { slug: p.slug },
      update: base,
      create: { slug: p.slug, ...base },
      select: { id: true },
    });
    projectIds.set(p.slug, row.id);
  }

  // ---------- 演示互动：仅清理演示用户产生/接收的演示评论，可安全重跑 ----------
  const seedCommentIds = ["seed-c1", "seed-c2", "seed-c3", "seed-c4", "seed-c5", "seed-c6", "seed-c7"];
  await prisma.comment.deleteMany({ where: { id: { in: seedCommentIds } } });

  const post1 = postIds.get("build-a-blog-with-nextjs-16")!;
  const post2 = postIds.get("design-system-for-personal-sites")!;
  const post3 = postIds.get("postgres-index-notes")!;
  const post5 = postIds.get("from-idea-to-side-project")!;
  await prisma.comment.createMany({
    data: [
      { id: "seed-c1", content: "讲得很清楚，尤其是中文路径那个坑，我也遇到过。期待后续的部署篇！", status: "APPROVED", postId: post1, authorId: reader.id, createdAt: new Date("2026-12-18T12:10:00+08:00") },
      { id: "seed-c2", content: "谢谢关注！部署篇正在整理，会重点写备份与回滚。", status: "APPROVED", postId: post1, authorId: admin.id, parentId: "seed-c1", createdAt: new Date("2026-12-18T13:05:00+08:00") },
      { id: "seed-c3", content: "收藏了，周末照着把标签筛选也做一遍。", status: "APPROVED", postId: post1, authorId: reader2.id, createdAt: new Date("2026-12-19T09:20:00+08:00") },
      { id: "seed-c4", content: "设计令牌那部分很受用。想请教一下，深色模式的强调色是怎么选的？", status: "PENDING", postId: post2, authorId: reader.id, createdAt: new Date("2026-12-11T08:30:00+08:00") },
      { id: "seed-c5", content: "低价代写论文，加我联系方式详谈。", status: "HIDDEN", postId: post3, authorId: reader2.id, createdAt: new Date("2026-11-29T03:15:00+08:00") },
      { id: "seed-c6", content: "这条评论还在等待管理员审核，用来演示“待审核 + 被举报”的处理流程。", status: "PENDING", postId: post2, authorId: reader2.id, createdAt: new Date("2026-12-12T22:40:00+08:00") },
      { id: "seed-c7", content: "“完成比完美更重要”这句话说到心里了，我的备忘录里也躺着好几个想法。", status: "APPROVED", postId: post5, authorId: reader2.id, createdAt: new Date("2026-11-06T10:05:00+08:00") },
    ],
  });
  await prisma.commentReport.create({
    data: { id: "seed-r1", reason: "spam", detail: "内容与文章无关，疑似引流。", status: "PENDING", commentId: "seed-c6", reporterId: reader.id },
  });

  await prisma.like.deleteMany({ where: { userId: { in: [admin.id, reader.id, reader2.id] } } });
  await prisma.like.createMany({
    data: [
      { userId: reader.id, targetType: "POST", postId: post1 },
      { userId: reader2.id, targetType: "POST", postId: post1 },
      { userId: reader.id, targetType: "POST", postId: post2 },
      { userId: reader2.id, targetType: "POST", postId: post2 },
      { userId: reader.id, targetType: "POST", postId: post5 },
      { userId: reader.id, targetType: "PROJECT", projectId: projectIds.get("ink-notes")! },
      { userId: reader2.id, targetType: "PROJECT", projectId: projectIds.get("ink-notes")! },
      { userId: reader.id, targetType: "PROJECT", projectId: projectIds.get("doodle-ui")! },
    ],
  });
  await prisma.bookmark.deleteMany({ where: { userId: { in: [admin.id, reader.id, reader2.id] } } });
  await prisma.bookmark.createMany({
    data: [
      { userId: reader.id, postId: post1 },
      { userId: reader.id, postId: post3 },
      { userId: reader2.id, postId: post2 },
    ],
  });

  for (const [key, value] of Object.entries(SETTINGS)) {
    await prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }

  await prisma.auditLog.deleteMany({ where: { action: "system.seed" } });
  await prisma.auditLog.create({ data: { actorId: admin.id, action: "system.seed", entityType: "System", meta: { posts: POSTS.length, projects: PROJECTS.length } } });

  console.log("演示数据初始化完成：");
  console.log(`  管理员：${adminEmail}（密码见 .env 的 ADMIN_PASSWORD）`);
  console.log(`  普通用户：${demoEmail}、${reader2Email}（密码见 .env 的 DEMO_PASSWORD）`);
  console.log(`  分类 ${CATEGORIES.length} 个 / 标签 ${TAGS.length} 个 / 文章 ${POSTS.length} 篇 / 项目 ${PROJECTS.length} 个 / 评论 7 条`);
}

main()
  .catch((error) => {
    console.error("演示数据初始化失败：", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
