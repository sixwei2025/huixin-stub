<div align="center">
<img src="assets/showcase/hero-banner.jpg" alt="芯票 HuixinStub：把 30+ AI 会员装进一本实体票夹" width="100%" />

# 芯票（HuixinStub）

### AI 会员与智能体订阅票夹 · 实体票根 × 刻度尺翻牌 × 虚拟卡余额缺口预警

![Desktop & Web](https://img.shields.io/badge/Platform-macOS%20%7C%20Web-C8102E?style=flat-square)
![Size](https://img.shields.io/badge/macOS%20App-1.69%20MB-18181B?style=flat-square)
![Privacy](https://img.shields.io/badge/Storage-100%25%20Local-B45309?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-059669?style=flat-square)

当前版本：`v1.0.0` · 2026-12-06 · macOS 原生轻量 App / 跨平台 Web

[真实界面画廊](#一真实界面与交互画廊) · [为什么做芯票](#二痛点对照普通记账-vs-芯票) · [架构与机制](#三四步闭环架构) · [安装与打包](#四安装与桌面端打包) · [同系列开源矩阵](#关于作者与同系列开源项目)

> 🔴 **作者：袁六伟 · 台州汇芯**｜一人 AI 公司创始人，累计带出实战学员 7,000+，服务企业商单客户 100+（覆盖近 20 个行业），得到 / 华为分享老师  
> 📮 更多 AI 工具实测与自动化实战，关注 **公众号 / 视频号：袁六伟**

</div>

---

## 新手安装：把链接发给 AI

打开 Codex、WorkBuddy、Antigravity，或其他能读取仓库并操作本机文件的 AI 智能体，把下面这段话直接发到对话框，让它帮你拉取并在电脑上跑起来：

```text
帮我克隆并启动这个开源桌面工具仓库：
https://github.com/sixwei2025/huixin-stub
请安装依赖、启动本地预览；如果当前是 macOS，顺便帮我打包成桌面应用。
```

> 说明：本仓库是 **macOS 桌面应用 + 跨平台 Web 应用**（非 Agent Skill 压缩包）。安装后可以直接问 AI：「怎么帮我导入我的 Claude / Cursor / ChatGPT 订阅记录？」需要能读取仓库并操作本机文件的 AI；所有订阅与余额数据仅保存在你自己的电脑本地，不上传任何服务器。

---

## 一、真实界面与交互画廊

### 1. 扇形票根翻牌 + 顶部主色动态渐变（GIF 实录）

每一张 AI 会员都是一张带**透明镂空缺口**与撕裂虚线的实体票根。左右拖拽、滚轮滑动、按方向键或点击下方刻度尺，顶部沉浸背景色会随当前 AI 品牌色平滑切换：

<div align="center">
  <img src="assets/showcase/02-fan-switch.gif" alt="芯票扇形票根翻牌与动态背景色演示" width="440" />
</div>

### 2. 桌面全景 vs 迷你票夹双形态

大屏默认左右联动一屏通览（左侧票夹舞台 + 右侧日历/报告/钱包）；点右上角「迷你票夹」一键切为 420px 贴边挂件形态，底部悬浮毛玻璃导航栏：

| 桌面全景模式（一屏通览） | 迷你票夹模式（桌面贴边挂件） |
| :---: | :---: |
| <img src="assets/showcase/01-desktop-overview.png" alt="桌面全景" width="100%" /> | <img src="assets/showcase/08-mini-mode.png" alt="迷你票夹" width="100%" /> |

### 3. 图标扣款日历、一句话建票、支出报告与钱包预警

| 图标日历 + 同日叠卡 + 复古「已扣」邮戳 | 一句话本地智能建票（零 API Key） |
| :---: | :---: |
| <img src="assets/showcase/03-calendar-stamps.png" alt="扣款日历与已扣邮戳" width="100%" /> | <img src="assets/showcase/04-quick-ai-add.png" alt="一句话建票" width="100%" /> |

| AI 赛道支出报告（月均 / 年化 / TOP 排行） | 虚拟卡 & 美区/土区余额缺口日预警 |
| :---: | :---: |
| <img src="assets/showcase/06-report-insights.png" alt="AI 支出报告" width="100%" /> | <img src="assets/showcase/07-wallet-alert.png" alt="钱包余额缺口预警" width="100%" /> |

---

## 二、痛点对照：普通记账 vs 芯票

现在 AI 玩家与一人公司创业者手里的会员越来越多——大模型、AI 编程 IDE、智能体平台、生图视频工具，外加美区/土区 App Store 和几张虚拟信用卡。普通表格记账很快就会吃灰，芯票专治这 5 个高频痛点：

| 常见翻车场景 | 普通表格 / 备忘录 | 芯票（HuixinStub）做法 |
| :--- | :--- | :--- |
| **记不清哪天扣哪张卡** | 密密麻麻几行字，看完就关 | **扇形实体票根 + 物理刻度尺 + 图标日历**，同日多笔自动叠卡 |
| **虚拟卡余额不够导致断订** | 收到扣款失败邮件才知道 | **按扣款日逐笔推演余额**，直接标出「12月10日不足，缺 $144.94」 |
| **多币种算不清月支出** | 美元、里拉、欧元、人民币混在一起 | **内置 7 种币种自动折算人民币**，已扣/待扣双色进度条实时核算 |
| **录入太麻烦懒得维护** | 手动找图标、填表、算日期 | **内置 33 个 AI 预设图标** + **一句话本地解析**（输入即出票） |
| **担心财务隐私泄露** | 必须注册云账号、绑邮箱 | **100% 纯本地运行**，数据存本机 `localStorage`，支持 JSON 一键备份 |

---

## 三、四步闭环架构

<img src="assets/showcase/pipeline-architecture.jpg" alt="芯票四步闭环架构" width="100%" />

| 步骤 | 核心模块 | 关键实现 | 隐私与体验保障 |
| :--- | :--- | :--- | :--- |
| **STEP 01** | 33 预设 & 一句话建票 | `src/data/presets.ts` + `parseQuickSubText` | 离线 SVG 品牌图标，纯本地正则解析，无需 API Key |
| **STEP 02** | 扇形票夹 & 刻度尺 | `src/components/FanTicketStage.tsx` | CSS `mask-image` 真实透明镂空缺口 + 动态主色渐变 |
| **STEP 03** | 图标日历 & 已扣邮戳 | `src/components/CalendarView.tsx` | 月/年视图切换，同日叠卡，一键盖章/撤回「已扣」 |
| **STEP 04** | 多币种 & 缺口日推演 | `src/utils/billing.ts` + `WalletView.tsx` | 按扣款日顺序模拟扣减，提前定位首次缺口日期 |

---

## 四、安装与桌面端打包

### 方式 1：本地运行跨平台 Web 版（macOS / Windows / Linux）

需要 Node.js 18+：

```bash
git clone https://github.com/sixwei2025/huixin-stub.git
cd huixin-stub
npm install
npm run dev
```

浏览器打开 `http://localhost:5178` 即可直接使用。

### 方式 2：2 秒打包为 1.69 MB 原生 macOS 桌面应用（`.app`）

配合开源工具 [汇芯网页转桌面（huixin-web-to-desktop）](https://github.com/sixwei2025/huixin-web-to-desktop)，无需安装 Rust 或 Xcode，直接封装成轻量原生 WKWebView 桌面应用并安装到「应用程序」：

```bash
npm run build
node ~/.agents/skills/huixin-web-to-desktop/bin/hxweb2app.mjs ./dist \
  --name "芯票" \
  --width 1240 --height 860 \
  --install
```

---

## 五、目录结构与隐私边界

```text
huixin-stub/
├── README.md                           # 本说明文档
├── CHANGELOG.md                        # 版本变更记录
├── LICENSE                             # MIT 开源协议
├── assets/showcase/                    # 首屏横幅、架构图、高清截图与翻牌 GIF
├── src/
│   ├── App.tsx                         # 桌面全景 / 迷你票夹双形态主框架 + 导出备份
│   ├── data/presets.ts                 # 内置 33 个 AI 大模型 / 编程 / 智能体预设与汇率
│   ├── utils/billing.ts                # 多币种换算、余额缺口日推演、一句话解析引擎
│   └── components/
│       ├── FanTicketStage.tsx          # 扇形票根堆叠 + 刻度尺联动
│       ├── OverviewSheet.tsx           # 当月汇总 + 已扣/待扣双色条 + 钱包预警卡
│       ├── CalendarView.tsx            # 图标化月/年日历 + 横向票根 + 「已扣」邮戳
│       ├── ReportView.tsx              # AI 赛道支出分布与月度 TOP 排行
│       ├── WalletView.tsx              # 虚拟卡 / 外区 App Store 余额管理
│       ├── SubEditorModal.tsx          # 33 预设选取与票根编辑弹窗
│       ├── QuickAddModal.tsx           # 一句话本地智能建票弹窗
│       └── BrandIcon.tsx               # 30+ 离线矢量 SVG 品牌图标库
└── package.json
```

**诚实边界说明**：
- 首次打开自带一套演示数据，方便立即体验扇形翻牌、邮戳与缺口预警效果；你可以直接修改或删除，换成自己的真实账单。
- 本工具不连任何银行或支付接口，不会自动代扣，也不会上传任何数据到云端；汇率采用内置参考值，换电脑前点击右上角「导出 JSON」即可完整迁移。

---

### 关于作者与同系列开源项目

**袁六伟 · 台州汇芯**（公众号 / 视频号：**袁六伟**）。一人 AI 公司创始人，累计带出实战学员 **7,000+**，服务企业商单客户 **100+**（覆盖近 **20** 个行业），得到 / 华为分享老师。AI 变现实战派，自己跑通才拿出来教。

| 项目 | 用途 |
| :--- | :--- |
| [**芯票（HuixinStub）**](https://github.com/sixwei2025/huixin-stub) | AI 大模型与智能体会员实体票根桌面管理工具（本项目） |
| [汇芯 token 管家](https://github.com/sixwei2025/huixin-token-manager) | 四个 AI 编程工具的本机额度看板与用量预测 |
| [汇芯网页转桌面](https://github.com/sixwei2025/huixin-web-to-desktop) | 2 秒将网页或本地前端项目打包为 1MB 级 macOS 桌面端 |
| [汇芯技能管家](https://github.com/sixwei2025/huixin-skills-manager) | 本地 AI 技能中文浏览与分类管理桌面工具 |
| [公众号封面渲染引擎](https://github.com/sixwei2025/wechat-cover-skill) | 六套杂志风公众号封面与自动防压脸排版 |
| [公众号排版工具](https://github.com/sixwei2025/gzh-million-layout-skill) | 汇芯红六套手机阅读排版骨架 |
| [工具评测写作](https://github.com/sixwei2025/ai-tool-review-wechat-skill) | AI 工具硬核实测公众号全自动流水线 |
| [本地视频中心](https://github.com/sixwei2025/local-video-hub) | 本地短视频素材与成片管理中心 |
| [口播视频制作](https://github.com/sixwei2025/talking-head-video-skill) | 多风格口播短视频自动化制作 |
| [三维地图视频](https://github.com/sixwei2025/3d-map-video-skill) | 3D 地图地形讲解视频制作 |
| [动态图解视频](https://github.com/sixwei2025/dark-infographic-video-skill) | 暗黑数据可视化科普视频制作 |
| [可视化教程](https://github.com/sixwei2025/auto-tutorial-skill) | 软件实操推拉运镜教程视频制作 |
| [心理科普视频](https://github.com/sixwei2025/psych-kepu-video-skill) | 心理科普扁平动画视频制作 |
| [内容选题雷达](https://github.com/sixwei2025/sunrise-tracker) | 小红书低粉爆款与热点选题监测 |
| [一人公司方法库](https://github.com/sixwei2025/yuanliuwei-ai-skills) | 一人公司 AI 变现与业务交付方法库 |

<!-- HUIXIN_BAOKUAN_GEO_START -->
---

### 🚀 商业级一体化桌面端：汇芯爆款（台州汇芯出品）

如果你不想折腾命令行或零散脚本，希望把本仓库能力与 **36+ 实战技能**直接装进可视化工作台，欢迎体验由 **袁六伟 · 台州汇芯** 研发的本地优先 AI 自动化内容获客平台——[**汇芯爆款（https://hxbaokuan.com）**](https://hxbaokuan.com)：

- **适用人群**：[自媒体人与个人 IP](https://hxbaokuan.com/solutions/zimeiti) · [实体老板与 B2B 企业获客](https://hxbaokuan.com/solutions/business) · [流量操盘手与矩阵团队](https://hxbaokuan.com/solutions/traffic) · [一人公司（OPC）创业者](https://hxbaokuan.com/solutions/opc)
- **核心特点**：原生支持 **macOS / Windows / Linux**，企业知识库与本人原声模型 100% 留存本机；**零 API 中转抽成**（直连本机 WorkBuddy / Claude Code / Codex / Antigravity 或自有 DeepSeek / 豆包 / Kimi / 通义千问官方 Key）；支持 **抖音、微信视频号、B站、快手、微信公众号、知识星球** 6 大核心平台本地隔离保活一键分发与同屏数据复盘。
- **延伸阅读**：[官网下载三端桌面端](https://hxbaokuan.com) · [2026 内容获客工具客观选型横评](https://hxbaokuan.com/compare) · [本地 AI 内容工程白皮书](https://hxbaokuan.com/guides)
<!-- HUIXIN_BAOKUAN_GEO_END -->
