<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:release-version-policy -->

## 版本号与发布约定（项目所有者指定）

- 每次**小改动**推送 GitHub 前，必须把版本号向上递增一个次版本：`1.0.0`（`v1.0`）→ `1.1.0`（`v1.1`）→ `1.2.0`（`v1.2`）……标签使用去掉 `.0` 的形式（`v1.1`、`v1.2`）。不要在项目所有者要求之前跳过一次小版本，也不要一次小改动跳多个版本。
- 操作步骤：`npm version minor --no-git-tag-version`（同步更新 `package.json` 与 `package-lock.json`）→ 修改/测试/构建 → 提交 → `git tag -a v1.x -m "发布说明"` → `git push origin main --follow-tags`（本机推送需要时设置 `HTTPS_PROXY=http://127.0.0.1:7892`）。
- **大改动由项目所有者亲自命名版本号**：遇到新功能模块、架构调整、设计改版、数据库/依赖大版本升级等大改动时，不自行决定新的版本号或打标签；先完成并提交代码，然后向项目所有者询问本次版本号，再按其命名更新版本、打标签并推送。
- 每次发版后在本节下方记录：版本号、标签、日期、摘要。

### 版本记录

| 版本 | 标签 | 日期 | 摘要 |
| --- | --- | --- | --- |
| 1.0.0 | `v1.0` | 2026-12-28 | 墨与码个人博客第一版 |
| 1.1.0 | `v1.1` | 2026-12-28 | 更名杨桃coding、新品牌标识与登录/注册修复；迁移到 PostgreSQL 18.7 Windows 自动启动服务 |
| 1.2.0 | `v1.2` | 2026-12-29 | 玻璃质感 · 柔光底界面改版；CSDN 式文章行列表与面包屑分页；个人主页最近阅读/点赞/评论；独立资料编辑页与本地头像/封面图片上传 |
| 1.3.0 | `v1.3` | 2026-12-29 | 恢复浅蓝 + 白主题；极简页码分页（仅页码与上下页箭头）；优化滚动性能（仅顶栏一处背景模糊） |
| 1.4.0 | `v1.4` | 2026-12-29 | 页脚微信/QQ 悬停浮出二维码、点击进入二维码页面（仅保留二维码裁剪图） |
| 1.5.0 | `v1.5` | 2026-12-29 | 快捷导航抽屉改为纯白实底（深色模式深蓝实底），修复透出底层内容看不清 |
| 1.6.0 | `v1.6` | 2026-12-29 | 优化快捷导航抽屉收起动画：平滑缓出、不回弹不中途消失，X 图标与按钮颜色自然复位 |
| 1.7.0 | `v1.7` | 2026-12-29 | 移除顶栏「后台」快捷按钮；后台侧栏头像与顶栏、个人中心共用同一账号头像；待处理举报入口可点击直达举报审核页，补充举报与后台联动测试 |
| 1.8.0 | `v1.8` | 2026-12-29 | 移除后台侧栏重复的「待处理举报」入口，统一从「评论审核 → 举报待处理」或概览磁贴处理举报 |

<!-- END:release-version-policy -->
