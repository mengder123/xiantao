# 闲淘二手 · 校园闲置交易网站

Web 课程作业项目。纯前端（HTML + CSS + 原生 JS），不用装环境、不用起服务器，双击 `index.html` 就能跑。

在线地址（无水印、可直接分享）：
- GitHub Pages：**https://mengder123.github.io/xiantao/**
- 仓库源码：**https://github.com/mengder123/xiantao**
- 豆包托管（带平台水印，备用）：https://4mr0x733rt375.doubao.link/app/app_17kzgqjx25t

## 怎么运行

1. 解压到任意目录（路径别带特殊符号）。
2. 保持文件夹结构，**双击 `index.html`**，用 Chrome / Edge 打开。
3. 页面之间靠相对路径互跳，图片在 `tupian/` 里，别只把 html 单独拖出来。

## 演示账号

| 账号 | 密码 | 说明 |
| --- | --- | --- |
| zhang | 123456 | 普通用户，余额 ¥100，用来演示下单、待收货、确认收货 |
| li | 123456 | 普通用户，余额 ¥38 |
| 188619046 | 1 | **站长账号（唯一管理员）**，只有它能进 `admin.html` |

登录页左侧可以点「填入」直接套用普通演示账号。站长账号不放在页面上，只在本文档里记着。

## 权限模型

| 能力 | 站长账号 | 普通账号（含新注册） |
| --- | --- | --- |
| 浏览、搜索、收藏 | ✅ | ✅ |
| 发布闲置 | ✅ | ✅ |
| 余额下单、充值、确认收货 | ✅ | ✅ |
| 进后台（评价 / 商品 / 账号 / 充值确认） | ✅ | ❌ 入口直接隐藏，手输 `admin.html` 也会被挡回首页 |
| 改别人余额、重置密码、冻结、删账号 | ✅ | ❌ |
| 新建管理员 | ❌ | ❌ |

- 全站只认一个管理员：`getUsers()` 每次读取都会做一次校正，把「不是 188619046 的账号」强制降为普通用户，站长账号的密码固定为 `1`。
- 旧版本浏览器里存的 `admin / admin888` 会被自动改写成 `188619046 / 1`，不用清缓存。
- 站长账号不能被冻结、不能被删除。
- 注意：这是纯前端演示，权限判断跑在浏览器里，改前端代码就能绕过。真实系统必须由后端做鉴权。

## 文件结构

```
闲淘二手/
├─ index.html     首页：搜索、分类、排序、分页、我发布的、社区评价
├─ detail.html    商品详情：图集、价格、卖家、描述、同类推荐、余额购买
├─ publish.html   发布闲置：表单校验 + 图片预览（需登录）
├─ orders.html    我的订单：待收货 / 已完成、确认收货
├─ wallet.html    充值中心：余额、金额选择、收款码、充值记录
├─ login.html     登录 / 注册
├─ admin.html     后台：评价、商品、账号管理、充值确认（仅管理员）
├─ style.css      全站样式（响应式：手机 / 平板 / 电脑）
├─ main.js        全站脚本（数据、登录、下单、后台逻辑）
└─ tupian/
   ├─ 1.jpg ~ 4.jpg     商品图片
   ├─ pay-qr.jpg        微信收款码（裁好的二维码）
   └─ pay-wechat.jpg    收款码原图（备份）
```

## 功能清单

**账号**
- 注册 / 登录 / 退出，登录状态存 `localStorage`
- 未登录可以浏览，下单、发布、充值会引导去登录页，登录后自动跳回原页面
- 账号有角色（管理员 / 普通用户）、余额、状态（正常 / 冻结）

**购买（演示余额支付）**
- 详情页点「余额购买」，二次确认后从余额扣款，生成一条「待收货」订单
- 余额不足会提示去充值，账号被冻结不能下单
- 订单页可以按「全部 / 待收货 / 已完成」筛选，点「确认收货」变已完成

**充值中心**
- 余额卡片、快捷金额（10 / 20 / 50 / 100）、自定义金额（1–1000）
- 微信收款码展示，点图看大图
- 「我已付款，提交」只生成**待确认**记录，管理员在后台点「确认到账」才加余额（自动到账在前端没法验单，不做假数据）

**社区评价**
- 首页展示两条示例评价，后台可改昵称、学院、星级、日期、内容，勾选是否显示，可新增 / 删除 / 恢复默认

**后台管理（仅站长账号 188619046）**
- 社区评价编辑
- 我发布的商品：改标题、改价格、删除
- 账号管理：改余额、+10 元、重置密码为 123456、冻结 / 解冻、删除账号、新建账号
- 充值记录：显示申请人、确认到账、删除记录

**小插件**
- 右下角浮动按钮：收藏抽屉（收藏 + 最近浏览）、淘小助问答、回到顶部
- Toast 提示、图片预览、表单校验

## 数据说明

- 商品是静态演示数据，写在 `main.js` 的 `PRODUCTS`（12 条 = 4 件商品 × 3 页，三页顺序不同）
- 其余数据都在浏览器 `localStorage`：`xt_users`（账号）、`xt_uid`（登录态）、`xt_buys`（购买订单）、`xt_orders`（充值记录）、`xt_reviews`（评价）、`xt_favs`（收藏）、`xt_views`（浏览）、`xt_posted`（我发布的）
- 换浏览器、清缓存会重置成默认状态；每个访问者看到的是自己浏览器里的数据
- **收款码是个人微信码，只用于课程演示**。真实场景个人码对外收款有合规与对账风险，正式项目要接有资质的支付渠道
- 密码明文存在本地，只用于演示；真实项目必须服务端加密存储 + 会话校验

## 让所有人的发布互相可见（接 Supabase 免费云数据库）

默认情况下商品存在浏览器 localStorage，**每个手机各存各的**，别人看不到你发的。要真正共享，按下面做一遍，只改 `cloud.js` 两个变量：

**第 1 步 建项目**
1. 打开 https://supabase.com → 用邮箱 / GitHub 注册（免费）。
2. New project → 名字随便（如 xiantao）→ 区域选 Singapore → 设一个数据库密码 → Create。
3. 等 1～2 分钟初始化完。

**第 2 步 建表**：左侧 SQL Editor → New query → 粘贴下面整段 → Run。

```sql
create table if not exists public.posts (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  uid text default '',
  nick text default '',
  title text not null,
  price numeric default 0,
  orig_price numeric default 0,
  cat text default '生活',
  cond text default '九成新',
  descr text default '',
  contact text default '',
  img text default ''
);

alter table public.posts enable row level security;

create policy "posts read"   on public.posts for select to anon using (true);
create policy "posts insert" on public.posts for insert to anon with check (true);
create policy "posts delete" on public.posts for delete to anon using (true);
```

**第 3 步 拿两个参数**：左侧 Project Settings → API。复制
- `Project URL`（形如 `https://abcdxxxx.supabase.co`）
- `anon public` 那一长串 key

**第 4 步 填进代码**：打开 `cloud.js`，改最上面两行：

```js
var SUPABASE_URL = "https://abcdxxxx.supabase.co";
var SUPABASE_KEY = "eyJhbGciOi...";
```

保存，刷新页面。发布一件闲置，换一台手机打开同一个链接，就能看到了。

- 没填这两个值时，网站行为跟以前完全一样（只存本机），不会报错。
- `anon key` 本来就是给浏览器用的公开 key，放前端正常；但演示用策略是"谁都能写、谁都能删"，正式项目必须换成带登录校验的 RLS + 服务端代理。
- 图片会先压到 900px 的 JPEG 再上传，避免数据库被几 MB 的原图撑爆；没传图会显示 `tupian/no-image.svg` 占位图。

## 去掉右下角「豆包AI生成」角标

那个角标**不在本项目代码里**，是 doubao.link 托管平台自己注入的水印，改 html/css/js 都去不掉（本地双击 `index.html` 打开是没有的）。

想彻底没有，换一个静态托管即可，GitHub Pages 是零成本方案：

1. 注册 GitHub → New repository（名字如 `xiantao`，选 Public）→ Create。
2. 仓库页 → Add file → Upload files → 把本项目**所有文件**拖进去（含 `tupian` 文件夹）→ Commit changes。
3. Settings → Pages → Source 选 `Deploy from a branch` → Branch 选 `main` + `/ (root)` → Save。
4. 等 1 分钟，链接形如 `https://你的用户名.github.io/xiantao/`，无水印、无广告。

## 想继续改

- 接真实数据：把 `PRODUCTS` 换成接口数组，渲染函数不用动
- 真实登录 / 支付：需要后端（用户表、会话、支付回调验签、幂等入账），纯前端做不到
- 换配色：改 `style.css` 顶部 `:root` 的 `--brand`（墨绿）、`--accent`（柿子橙）、`--price`（价格色）

## 云端共享已接通（Supabase）

已在 2026-12-15 创建并接通，全站"发布的闲置"现在存在云端，任何设备打开同一个链接都能看到彼此的商品。

| 项目 | 值 |
| --- | --- |
| Project ID | `barbjnsuafxoautumomp` |
| 区域 | eu-west-1（爱尔兰） |
| 接口地址 | https://barbjnsuafxoautumomp.supabase.co |
| 数据表 | `public.posts` |
| 前端密钥 | `sb_publishable_xVCw6qy_zlz0euQlEWYfkQ_VntK2SFa` |

密钥已写进 `cloud.js` 顶部两行；`publishable key` 本来就设计成可以公开放在前端，和旧版 anon key 同级别。

### 建表 SQL（换项目时照抄一遍）

```sql
create table if not exists public.posts (
  id bigint generated by default as identity primary key,
  uid text default '',
  nick text default '',
  title text not null,
  price numeric default 0,
  orig_price numeric default 0,
  cat text default '生活',
  cond text default '九成新',
  descr text default '',
  contact text default '',
  img text default '',
  created_at timestamptz not null default now()
);
alter table public.posts enable row level security;
create policy posts_read   on public.posts for select using (true);
create policy posts_insert on public.posts for insert with check (true);
create policy posts_delete on public.posts for delete using (true);
grant usage on schema public to anon;
grant select, insert, delete on public.posts to anon;
grant usage, select on all sequences in schema public to anon;
```

### 两点必须知道

1. 这个 key 是公开的：谁拿到你的网址，都能直接往 `posts` 表写数据、也能删。课堂演示没问题，真要上线得加"登录 + 只能删自己的"策略，或者把写入挪到服务端函数。
2. 只有"发布的商品"上了云。账号（`xt_users`）、余额、订单、收藏、评价仍然存在各人浏览器的 localStorage 里，所以换手机登录同一个账号，余额和订单看不到，这是纯静态站的限制。