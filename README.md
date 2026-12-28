# jichangvpn.pro · 纯 HTML + 原生 CSS 静态网站

已按要求**移除全部构建器与依赖代码**（无 Node.js / Astro / `node_modules` / 框架），全部页面采用纯语义 HTML、原生 CSS（[css/style.css](css/style.css)）和极简原生 JS（[js/main.js](js/main.js)）。

**核心特点：**
- 所有 CSS、JS、图片、图标、表单 `action` 和站内 `<a>` 链接均严格使用**相对路径**（如 `css/style.css`、`../css/style.css`、`tuijian/index.html`、`../index.html`），**不含任何以 `/` 开头的根绝对路径**。
- 可**直接双击 `index.html`（`file://` 协议）**完整浏览、跳转、筛选排行与离线搜索，无需启动任何本地服务器。
- 上传整个目录到任意静态托管平台即可上线 `https://jichangvpn.pro`，零构建耗时、秒开加载。

---

## 一、目录结构与页面路径

```text
jichangvpn.pro/
├── index.html                  # 首页（直接双击即可预览）
├── about.html                  # 关于页面
├── contact.html                # 联系页面
├── privacy.html                # 隐私说明页面
├── search.html                 # 站内搜索（纯本地 JS，file:// 可用）
├── categories.html             # 分类归档索引
├── tags.html                   # 标签索引
├── 404.html                    # 404 页面
├── favicon.svg                 # 站点图标
├── robots.txt                  # 爬虫规则
├── sitemap.xml                 # 静态 XML 站点地图
├── _headers                    # Cloudflare Pages / Netlify 安全与缓存头
├── css/
│   └── style.css               # 全站唯一样式文件（原生 CSS，25 KB）
├── js/
│   ├── main.js                 # 移动端菜单、排行表筛选排序与搜索交互（5.7 KB）
│   └── search-data.js          # 离线可用搜索数据（无需 fetch，零跨域报错）
├── images/                     # 10 张自定义矢量 SVG 配图与示意图
├── templates/
│   └── article-template.html   # 新增文章纯 HTML 模板
├── tuijian/                    # 机场推荐（index.html + 2 篇指南）
├── paihang/                    # 机场排行（index.html + 2 篇说明）
├── ceping/                     # 机场测评（index.html + 3 篇示例测评）
├── zhishiku/                   # 知识库（index.html + 4 篇科普与 FAQ）
├── jiaocheng/                  # 使用教程（index.html + 4 篇分步教程）
└── boke/                       # 博客文章（index.html 第 1 页 + page-2.html 第 2 页 + 6 篇文章）
```

---

## 二、相对路径规范（维护时请保持）

- **根目录页面**（如 `index.html`、`about.html`、`search.html`）：
  - 样式：`css/style.css`
  - 脚本：`js/main.js`
  - 图片：`images/xxx.svg`
  - 跳转栏目：`tuijian/index.html`
- **一级子目录页面**（如 `tuijian/index.html`、`ceping/xxx.html`）：
  - 样式：`../css/style.css`
  - 脚本：`../js/main.js`
  - 图片：`../images/xxx.svg`
  - 返回首页：`../index.html`
  - 跳转其他栏目：`../paihang/index.html`
- 所有内部页面跳转均显式写到 `.html` 文件名，确保 `file://` 下双击不会打开文件夹列表。

---

## 三、如何新增文章或更新信息

1. **新增文章**：复制 `templates/article-template.html` 到对应栏目目录（如 `zhishiku/new-article.html`），修改 `<title>`、`description`、`canonical`、`<h1>`、摘要、正文和图片路径。
2. **同步入口**：
   - 在对应栏目 `index.html` 中新增一条文章卡片；
   - 按需把新条目添加到 `js/search-data.js`（用于站内搜索）和 `sitemap.xml`（用于搜索引擎抓取）。
3. **更新价格与状态**：直接编辑 `index.html`、`tuijian/index.html`、`paihang/index.html` 及对应 `ceping/*.html` 中标有「示例数据」的字段和核验日期。

---

## 四、部署到 `jichangvpn.pro`

- **Cloudflare Pages / Netlify / Vercel**：直接上传本目录即可（无需构建命令，输出目录为根目录 `.`），绑定域名 `jichangvpn.pro`。
- **Nginx / VPS**：将本目录全部文件上传至站点根目录（如 `/var/www/jichangvpn.pro`），配置 HTTPS 与 `error_page 404 /404.html;`。

---

## 五、上线前建议补充清单

- [ ] 将标有「示例数据」的服务名称、套餐价格、地区列表、评分与核验日期替换为实际核验信息。
- [ ] 在 `contact.html` 与页脚说明中将占位邮箱 `contact@jichangvpn.pro` 替换为真实可用联系方式。
- [ ] 如有需要，在 `images/` 补充 1200×630 PNG 分享图并更新各页面 `og:image`。
- [ ] 在 Google Search Console 与 Bing Webmaster Tools 提交 `https://jichangvpn.pro/sitemap.xml`。
