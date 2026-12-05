# AI 订阅票夹（SubTicket）

> 🔴 **出品方：袁六伟 · 台州汇芯**｜一人 AI 公司实战派 · 累计带出实战学员 7,000+ · 服务企业商单客户 100+（覆盖近 20 个行业）· 得到 / 华为分享老师  
> 📢 微信公众号 / 视频号：**袁六伟** ｜ 开源主页：[github.com/sixwei2025](https://github.com/sixwei2025)  
> 🏷️ 当前版本：`v1.0.0`（2026-12-05）｜ 开源协议：`MIT`

**专为 AI 大模型、AI 编程工具与智能体会员打造的实体票根风桌面订阅管理工具。**  
把手里越来越多的 Claude Max、ChatGPT Plus/Pro、Cursor、Gemini、Manus、OpenRouter、Midjourney、可灵、即梦，以及美区/土区 Apple ID 和虚拟信用卡，统统装进一本高颜值、纯本地、零焦虑的实体票夹里。

![AI 订阅票夹桌面全景预览](./docs/preview.png)

## 为什么做这个工具？

现在 AI 玩家与一人公司创业者手里的会员越来越多——大模型、AI IDE、智能体平台、生图视频工具，再加上外区 App Store 礼品卡与几张虚拟信用卡，扣款日分散、币种杂，经常遇到：
- 忘了某张 AI 会员的续费日，莫名其妙被多扣一笔；
- 虚拟卡 / 美区余额不够，关键时刻 Claude 或 Cursor 突然断订；
- 账单散落在邮件和不同平台，根本算不清每个月在 AI 上到底花了多少钱。

## 核心亮点

1. **扇形票根堆叠 + 物理刻度尺联动**  
   每笔订阅都是一张带透明镂空缺口与撕裂虚线的实体票根；左右翻牌或点击下方刻度尺，顶部沉浸背景色随当前 AI 品牌主色平滑渐变。
2. **内置 32+ 主流 AI 会员预设与离线 SVG 图标**  
   覆盖 Claude、ChatGPT、Gemini、Perplexity、Grok、DeepSeek、Kimi、Cursor、Windsurf、GitHub Copilot、Manus、OpenRouter、Coze、Dify、n8n、Midjourney、可灵、即梦、ElevenLabs、Suno 等，离线零外链、高分屏锐利清晰。
3. **图标化扣款日历 + 复古「已扣」邮戳**  
   有扣款的日期直接亮出品牌图标（同日多笔自动微斜叠卡 + 角标），支持月/年视图切换；已扣账单可一键盖上复古红色「已扣」圆章。
4. **多币种自动换算 + 虚拟卡/外区余额缺口预警**  
   支持 USD / EUR / JPY / GBP / HKD / TRY → CNY 自动折算，按本月扣款日顺序自动推演每张虚拟卡与外区账号，精确提示「哪张卡会在几月几日余额不足、缺口多少」。
5. **一句话本地智能建票**  
   点右上角机器人图标，直接输入「`每月10号 Claude Max $124.99 用Plasma卡`」，本地毫秒解析生成票根，无需 API Key。
6. **桌面全景 & 迷你票夹双模式 · 纯本地隐私安全**  
   大屏默认左右联动一屏通览，可一键切换为 420px「迷你票夹」贴边模式；所有数据纯本地 `localStorage` 存储，支持 JSON 一键导出备份与导入恢复。

## 快速开始（Web 版）

```bash
git clone https://github.com/sixwei2025/ai-sub-ticket.git
cd ai-sub-ticket
npm install
npm run dev
```

浏览器打开 `http://localhost:5178` 即可使用。

## 打包为 macOS 独立桌面端 `.app`

```bash
npm run build
# 配合汇芯网页转桌面（huixin-web-to-desktop）2 秒出 1MB 级原生 WKWebView 桌面应用：
node ~/.agents/skills/huixin-web-to-desktop/bin/hxweb2app.mjs ./dist \
  --name "AI订阅票夹" \
  --width 1240 --height 860 \
  --install
```

## 技术栈

- React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + Lucide Icons
- 零后端、零云端上传、纯本地数据持久化

## License

MIT © 2026 [袁六伟 · 台州汇芯](https://github.com/sixwei2025)
