export type CurrencyCode = 'CNY' | 'USD' | 'EUR' | 'JPY' | 'GBP' | 'HKD' | 'TRY';

export type BillingCycle = 'monthly' | 'yearly' | 'quarterly' | 'weekly' | 'one-time';

export type SubscriptionCategory =
  | 'llm'        // AI 大模型
  | 'coding'     // AI 编程
  | 'agent'      // AI 智能体 & 工作流
  | 'media'      // AI 生图/视频/音频
  | 'proxy'      // 梯子 / 代理节点
  | 'vps'        // VPS / 云服务器
  | 'infra'      // 域名 / CDN / 云盘
  | 'life';      // 流媒体 / 通讯 / 其他

export interface Wallet {
  id: string;
  name: string;
  type: 'virtual-card' | 'app-store' | 'credit-card' | 'alipay' | 'wechat';
  region?: string;        // 如 "美国区" / "土耳其区" / "新加坡"
  currency: CurrencyCode;
  balance: number;        // 当前可用余额（原币种），信用卡可为正数额度或负数待还
  theme: 'deep-blue' | 'lavender' | 'emerald' | 'charcoal' | 'amber' | 'rose';
  note?: string;
}

export interface Subscription {
  id: string;
  presetId?: string;
  name: string;           // 如 "Claude Max 5x"
  planNote?: string;      // 如 "团队号" / "@turingou" / "20x 额度"
  category: SubscriptionCategory;
  iconKey: string;
  brandColor: string;     // 用于动态沉浸背景主色，如 "#C85A32"
  paperTint: string;      // 票根淡淡底色，如 "#FCECE6"
  price: number;          // 原币种金额
  currency: CurrencyCode;
  cycle: BillingCycle;
  billingDay: number;     // 1-31，每月扣款日（年付/一次性则配合 billingMonth）
  billingMonth?: number;  // 1-12，仅年付/季付/一次性使用
  billingYear?: number;   // 仅一次性消费使用，如 2026
  walletId: string;
  autoRenew: boolean;
  status: 'active' | 'paused' | 'cancelled';
  paidMonths: string[];   // 已扣款记录，格式 "YYYY-MM"，如 "2026-12"
  url?: string;
  notes?: string;
}

export interface ServicePreset {
  id: string;
  name: string;
  defaultPlan?: string;
  category: SubscriptionCategory;
  iconKey: string;
  brandColor: string;
  paperTint: string;
  defaultPrice: number;
  defaultCurrency: CurrencyCode;
  defaultCycle: BillingCycle;
  keywords: string[];
}

export type ActiveTab = 'overview' | 'calendar' | 'report' | 'wallet';

export interface AppSettings {
  baseCurrency: CurrencyCode;
  rates: Record<CurrencyCode, number>; // 1 单位该币种 = 多少 CNY
  remindDaysBefore: number;
  layoutMode: 'desktop' | 'mini';
}
