---
title: SEO、GEO 与网站收录入门
published: 2026-12-24
description: 了解 SEO 与 GEO 的内容优化方法，以及如何统一 www 域名、设置 canonical、站点地图和 robots.txt，帮助搜索引擎发现网站。
tags: [SEO, GEO, 搜索引擎, AI]
category: 网站建设
draft: false
---

让博客更容易被找到，需要同时做好内容和技术基础。SEO 关注搜索引擎如何发现、理解和展示网页；GEO 关注内容能否被生成式 AI 搜索理解和引用；域名重定向、canonical、站点地图和 `robots.txt` 则帮助搜索系统找到正确的网址和页面。

## SEO：让搜索结果准确呈现内容

SEO 是 Search Engine Optimization，即搜索引擎优化。它不只是关键词，而是让 Google、Bing 等搜索引擎能抓取页面、理解内容，并在相关搜索中展示合适的结果。

实用的基础做法：

- 每篇文章使用准确、具体的标题和摘要；
- 开头先回答读者的问题，再补充背景、步骤和例子；
- 用清晰的标题层级组织正文；
- 通过站内链接连接同一主题的文章；
- 检查页面可访问、可抓取，没有意外的 `noindex`。

标题和摘要应如实概括正文。重复堆叠关键词既不能替代有用内容，也会让文章难读。

## GEO：让 AI 更容易理解和引用

GEO 通常指 Generative Engine Optimization，即生成式引擎优化。它关注内容能否被 ChatGPT、Perplexity 或搜索引擎的 AI 答案功能检索、理解，并作为回答的来源引用。

可以从内容本身着手：

1. 在文章开头用简短段落直接回答标题中的问题。
2. 用明确的小节写清条件、步骤、结果和限制。
3. 加入自己的经验、测试结果或可靠来源，提供可核实的信息。
4. 标注适用版本和更新时间，过时后及时修订。
5. 说明作者长期关注的主题，并链接到相关内容。

没有特殊标签或文件能保证 AI 引用网站。Google 的公开指南指出，面向其 AI 搜索功能仍应优先提供有帮助、独特且容易访问的网页内容，不需要专门的 AI 搜索 Schema。[Google：AI 功能与网站](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)

## 统一域名：www、重定向与 canonical

`www` 是 World Wide Web 的缩写，过去常作为网站主机名前缀。现在它主要是命名习惯，不是网站运行的必要部分，也没有单独的 SEO 优势。

`www.example.com` 和 `example.com` 是不同的主机名，但可以配置为打开同一个网站。网站应选一个作为主版本，例如 `https://www.example.com`，并将其他协议和主机名统一跳转到它。如果两个版本都返回相同页面，搜索引擎需要自行判断哪个是规范版本；这不等于排名权重一定被简单地平分，但会增加规范化和维护上的混乱。

### 301 重定向

永久重定向（通常使用 HTTP 301 或 308）会把访客和爬虫送到首选地址。它应保留原路径和必要的查询参数，并尽量一步到达最终地址。例如：

```text
http://example.com/post?a=1      → https://www.example.com/post?a=1
https://example.com/post?a=1     → https://www.example.com/post?a=1
http://www.example.com/post?a=1  → https://www.example.com/post?a=1
```

### canonical 标签

同一内容可能因域名、协议或跟踪参数出现多个 URL。canonical 标签在页面 HTML 中声明首选地址：

```html
<link rel="canonical" href="https://www.example.com/post" />
```

通常每个页面都应指向自己的规范 URL。canonical 是搜索引擎的规范化提示，不会把访客跳转过去，也不保证搜索引擎一定采用。永久重定向是更强的信号；站点地图、站内链接和 canonical 也应指向同一版本。[Google：规范化重复网址](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)

### 排查跳转

先查看 HTTP/HTTPS、www/非 www 的实际响应，再决定在 CDN、Web 服务器（如 Nginx）还是应用中配置。`dig` 可以查看 DNS 记录和权威 DNS 服务器，但不能单独证明请求是否经过 CDN 代理；还要结合服务商设置和响应头判断。

```bash
curl -sS -D - -o /dev/null https://example.com/
curl -sS -D - -o /dev/null https://www.example.com/
curl -sS -D - -o /dev/null http://example.com/
curl -sS -D - -o /dev/null http://www.example.com/
dig +short NS example.com
```

查看最终 URL 和跳转次数：

```bash
curl -sS -L -o /dev/null \
  -w '最终地址：%{url_effective}\n跳转次数：%{num_redirects}\n状态码：%{http_code}\n' \
  'https://example.com/post?a=1'
```

Nginx 中可以让首选域名的 HTTPS 虚拟主机提供内容，让其他虚拟主机重定向。例如，裸域 HTTPS 主机的核心规则可以是：

```nginx
server {
    listen 443 ssl;
    server_name example.com;
    # 此主机名仍需要有效的 TLS 证书配置
    return 301 https://www.example.com$request_uri;
}
```

HTTP 两个主机名也应直接跳到最终 HTTPS 地址。以上只是规则片段，不是完整站点配置；证书、主站 HTTPS 配置和证书续期验证路由都要保留。改配置前先备份，运行 `nginx -t` 检查通过后再 reload，并准备回滚办法。

## sitemap 与 robots.txt

### 站点地图

站点地图是列出网站重要 URL 的 XML 文件，可帮助爬虫发现新文章或站内链接较少的页面。它不能保证页面会被抓取或收录。常见入口是：

```text
https://www.example.com/sitemap-index.xml
```

提交的 URL 应使用规范域名和协议，并且对应可访问的公开页面。

### robots.txt

`robots.txt` 是放在网站根目录的纯文本抓取提示文件：

```text
https://www.example.com/robots.txt
```

示例：

```txt
User-agent: *
Disallow: /_astro/

Sitemap: https://www.example.com/sitemap-index.xml
```

`User-agent: *` 表示规则适用于遵守 robots 规则的爬虫；`Disallow` 提示爬虫不要抓取指定路径；`Sitemap` 提供站点地图的位置。

`robots.txt` 不是访问控制。被禁止抓取的 URL 仍可能从其他地方被发现；敏感内容应使用身份验证或访问控制。如果希望页面不出现在搜索结果中，通常要使用 `noindex`，同时允许搜索引擎抓取页面以读取该指令。

AI 搜索爬虫也可以单独管理。不同服务使用不同的爬虫名称；例如 OpenAI 将用于 ChatGPT 搜索的 `OAI-SearchBot` 与模型训练相关的 `GPTBot` 分开说明，可按内容使用偏好决定是否允许。[OpenAI：爬虫说明](https://developers.openai.com/api/docs/bots)

## 提交并检查收录

在 Google Search Console 验证网站后提交 sitemap。Domain 类型资源覆盖该域名下的不同子域名和协议，通常通过 DNS 记录验证；也可以使用 URL-prefix 类型资源。网址检查工具可查看页面抓取、索引状态和 Google 选择的 canonical。提交 sitemap 或请求编入索引只是发现和重新处理信号，不保证收录或固定完成时间。[Google Search Console：网址检查工具](https://support.google.com/webmasters/answer/9012289)

Bing Webmaster Tools 有独立的站点验证、sitemap 提交和 URL 检查功能，建议分别查看 Bing 的抓取与索引状态。Bing 也支持 IndexNow 等 URL 通知方式，是否接入可结合网站发布流程决定。[Bing：提交站点地图](https://www.bing.com/webmasters/help/Sitemaps-3b5cf6ed) · [Bing：URL 检查](https://www.bing.com/webmasters/help/url-inspection-55a30305)

服务器跳转配置通常会很快生效，但搜索结果中的旧地址要等搜索引擎重新抓取后才会更新。先确认旧 URL 返回永久重定向、目标 URL 能正常访问，再根据抓取时间判断是否仍在等待处理。

## 搜索结果中的图片

搜索结果是否展示缩略图由搜索引擎决定，网站不能强制要求显示。图片 URL 应稳定、公开可抓取，并长期返回图片内容；短时有效的签名地址可能让爬虫之后无法再次访问图片。

`og:image` 主要用于社交平台分享卡片，不能保证 Google 搜索结果展示图片。JSON-LD 等结构化数据可以帮助搜索系统理解页面实体，但不能保证特定展示样式；标记内容必须与页面可见信息一致。

## 上线检查清单

- 选定唯一的 HTTPS 主域名，确认其他版本保留路径并永久跳转到它。
- 确认每页 canonical、站点地图、站内链接和分享地址使用同一规范域名。
- 检查 `/robots.txt` 没有误挡公开文章，并列出正确的 sitemap 地址。
- 打开 sitemap index，确认公开 URL 正确且没有草稿、重定向地址或错误域名。
- 用 `curl -L` 检查不同域名、协议和带路径 URL 的最终地址与跳转次数。
- 在 Google Search Console 和 Bing Webmaster Tools 分别检查 sitemap 与重要页面。
- 配置服务器前备份；检查通过后 reload，并确认 TLS 证书和续期流程正常。

## Shirone 项目中的对应位置

项目已接入 Astro sitemap，并在 `src/pages/robots.txt.ts` 生成 `robots.txt`。该文件允许一般爬虫访问除 `/_astro/` 外的路径，并根据 Astro 站点地址输出 sitemap index。项目也提供 `/llms.txt` 和 `/llms-full.txt`，可以作为 AI 可读的网站简介与文章索引，但不能保证 AI 收录或引用。

站点地址配置在 `src/config/siteConfig.ts`。部署时应确认它与正式域名和 HTTPS 协议一致。www 与非 www 的重定向通常还要在托管平台、Web 服务器或 CDN 中配置。
