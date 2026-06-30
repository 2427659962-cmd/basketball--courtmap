# COURTFINDER 长期运营指南

把 Demo 变成**真正可用产品**的完整路线图。

---

## 当前架构

```
用户手机 / 浏览器
       ↓
  React 前端 (Vite)
       ↓
  Supabase（数据库 + 匿名登录 + 实时同步）
       ↓
  可选：Vercel 部署 / Capacitor 打包 App
```

### 已实现（代码已接入）

| 功能 | 说明 |
|------|------|
| 球场数据 | 从 Supabase 读取，未配置时回退本地 mock |
| 真实打卡 | 写入 `check_ins`，4 小时自动过期 |
| 实时人数 | 监听 `check_ins` 表变化，全站同步 |
| 提交球场 | 写入 `courts` 表，持久保存 |
| 接波 | `pickup_games` + 参与者，支持加入/发起 |
| 匿名用户 | 每台设备自动注册，后续可升级手机号登录 |

---

## 第一步：创建 Supabase 项目（15 分钟）

1. 打开 [supabase.com](https://supabase.com) → **New project**
2. 进入 **Authentication → Providers** → 开启 **Anonymous Sign-Ins**
3. 进入 **SQL Editor** → 粘贴运行 `supabase/schema.sql`
4. 进入 **Project Settings → API**，复制：
   - Project URL
   - `anon` public key
   - `service_role` key（仅用于 seed，不要提交到 Git）

5. 复制 `.env.example` 为 `.env.local`：

```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbG...
SUPABASE_SERVICE_ROLE_KEY=eyJhbG...
```

6. 导入种子数据：

```powershell
npm run db:seed
```

7. 启动开发：

```powershell
npm run dev
```

顶部若连接成功，地图数据来自云端；打卡人数会跨设备实时更新。

---

## 第二步：部署上线（1 天）

### 前端托管（推荐 Vercel）

1. [vercel.com](https://vercel.com) → Import GitHub 仓库
2. Framework: **Vite**
3. Environment Variables 添加：
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy

### 自定义域名（可选）

在 Vercel / 域名服务商绑定 `courtfinder.cn` 等。

---

## 第三步：打包成 App（1–2 周）

```powershell
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npx cap init COURTFINDER com.courtfinder.app --web-dir dist
npx cap add android
npx cap sync
npx cap open android
```

需要：
- Google Play 开发者账号（$25）
- Apple 开发者账号（$99/年，若上 iOS）
- 隐私政策页面（说明位置、打卡数据用途）
- App 图标与启动页

---

## 第四步：产品化迭代（按优先级）

### P0 — 必须有（运营前）

- [x] 后端数据库
- [x] 真实打卡 + 实时人数
- [x] 用户提交球场持久化
- [ ] **手机号 / 微信登录**（替换匿名用户，防刷）
- [ ] **球场审核后台**（用户提交的 pending 球场）
- [ ] **隐私政策 + 用户协议** 页面
- [ ] **Vercel 生产部署**

### P1 — 体验提升

- [ ] GPS 定位：打开 App 自动定位到当前城市/附近球场
- [ ] 推送通知：接波满员提醒（需 Capacitor + FCM）
- [ ] 球场照片上传到 Supabase Storage
- [ ] 分享球场链接（深度链接）

### P2 — 增长与变现

- [ ] 球场主认领 / 付费置顶
- [ ] 活动赛事报名
- [ ] 数据看板（日活、热门球场）
- [ ] 小程序版（微信生态）

---

## 数据库表说明

| 表 | 用途 |
|----|------|
| `courts` | 球场基础信息 |
| `check_ins` | 打卡记录，驱动「在场人数」 |
| `pickup_games` | 接波房间 |
| `pickup_participants` | 接波参与者 |

---

## 费用预估（早期）

| 服务 | 免费额度 | 预估 |
|------|----------|------|
| Supabase | 500MB 数据库、5万 MAU | 初期免费 |
| Vercel |  hobby 个人项目 | 免费 |
| 域名 | — | ~¥50/年 |
| App 上架 | — | Google $25 + Apple $99/年 |

---

## 常见问题

**Q: 不配置 Supabase 能用吗？**  
A: 可以，会自动使用本地 mock 数据，但打卡/提交刷新后丢失。

**Q: 如何防止恶意刷打卡？**  
A: 下一步接入手机号验证 + 同一用户限一个活跃打卡 + 速率限制（Supabase Edge Function）。

**Q: 如何管理用户提交的球场？**  
A: 在 Supabase Dashboard → Table Editor → `courts`，筛选 `status = pending` 改为 `approved`。

---

## 推荐执行顺序

```
本周  → Supabase 配置 + db:seed + 本地验证
下周  → Vercel 部署 + 分享给球友内测
第3周 → 手机号登录 + 球场审核
第4周 → Capacitor Android 内测包
```

需要我继续帮你做其中某一步（例如 Vercel 配置、手机号登录、GPS 定位），直接说即可。
