import { AI_SERVICE_PRESETS, CURRENCY_SYMBOL } from '../data/presets';
import { CurrencyCode, ServicePreset, Subscription, Wallet } from '../types';

export const WEEKDAYS_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

export function getYearMonthKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function clampDay(year: number, month: number, day: number): number {
  return Math.min(Math.max(1, day), getDaysInMonth(year, month));
}

export function toCNY(amount: number, currency: CurrencyCode, rates: Record<CurrencyCode, number>): number {
  const rate = rates[currency] ?? 1;
  return amount * rate;
}

export function fromCNY(cnyAmount: number, targetCurrency: CurrencyCode, rates: Record<CurrencyCode, number>): number {
  const rate = rates[targetCurrency] ?? 1;
  if (rate <= 0) return cnyAmount;
  return cnyAmount / rate;
}

export function splitMoneyParts(amount: number): { sign: string; intPart: string; decPart: string } {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  const fixed = abs.toFixed(2);
  const [rawInt, decPart] = fixed.split('.');
  const intPart = Number(rawInt).toLocaleString('en-US');
  return { sign, intPart, decPart };
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const sym = CURRENCY_SYMBOL[currency] || '';
  const { sign, intPart, decPart } = splitMoneyParts(amount);
  return `${sign}${sym}${intPart}.${decPart}`;
}

export function isSubActiveInMonth(sub: Subscription, year: number, month: number): boolean {
  if (sub.status !== 'active') return false;
  if (sub.cycle === 'one-time') {
    const y = sub.billingYear ?? year;
    const m = sub.billingMonth ?? 1;
    return y === year && m === month;
  }
  if (sub.cycle === 'yearly') {
    return (sub.billingMonth ?? 1) === month;
  }
  if (sub.cycle === 'quarterly') {
    const startMonth = sub.billingMonth ?? 1;
    return (month - startMonth + 12) % 3 === 0;
  }
  return true;
}

export function getMonthlyEquivalentCNY(sub: Subscription, rates: Record<CurrencyCode, number>): number {
  if (sub.cycle === 'one-time') return 0;
  const cny = toCNY(sub.price, sub.currency, rates);
  if (sub.cycle === 'yearly') return cny / 12;
  if (sub.cycle === 'quarterly') return cny / 3;
  if (sub.cycle === 'weekly') return cny * 4.33;
  return cny;
}

export function isSubPaidInMonth(sub: Subscription, year: number, month: number, today: Date): boolean {
  const ym = getYearMonthKey(year, month);
  if (sub.paidMonths.includes(ym)) return true;
  // 若查询的是过去月份，默认视为已扣
  const curY = today.getFullYear();
  const curM = today.getMonth() + 1;
  if (year < curY || (year === curY && month < curM)) {
    return true;
  }
  return false;
}

export function getCountdownInfo(
  billingDay: number,
  year: number,
  month: number,
  today: Date
): { diffDays: number; label: string; dateText: string; weekdayText: string } {
  const day = clampDay(year, month, billingDay);
  const target = new Date(year, month - 1, day);
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diffDays = Math.round((target.getTime() - base.getTime()) / (1000 * 60 * 60 * 24));
  const weekday = WEEKDAYS_ZH[target.getDay()];
  const dateText = `${month}月${day}日`;

  let label = '';
  if (diffDays === 0) label = '今天扣款';
  else if (diffDays === 1) label = '明天';
  else if (diffDays > 1) label = `${diffDays} 天后`;
  else if (diffDays === -1) label = '昨天';
  else label = `${Math.abs(diffDays)} 天前`;

  return {
    diffDays,
    label,
    dateText,
    weekdayText: `${weekday} · ${dateText}`,
  };
}

export interface WalletForecast {
  wallet: Wallet;
  pendingCount: number;
  pendingTotalInWalletCurrency: number;
  pendingTotalCNY: number;
  projectedBalance: number; // 扣完本月待扣后的结余（负数表示缺口）
  projectedBalanceCNY: number;
  isShortage: boolean;
  firstShortageDay: number | null;
  firstShortageSubName: string | null;
}

export function computeWalletForecasts(
  wallets: Wallet[],
  subs: Subscription[],
  year: number,
  month: number,
  rates: Record<CurrencyCode, number>,
  today: Date
): WalletForecast[] {
  return wallets.map((wallet) => {
    const pendingSubs = subs
      .filter(
        (s) =>
          s.walletId === wallet.id &&
          isSubActiveInMonth(s, year, month) &&
          !isSubPaidInMonth(s, year, month, today)
      )
      .sort((a, b) => a.billingDay - b.billingDay);

    let runningBalance = wallet.balance;
    let firstShortageDay: number | null = null;
    let firstShortageSubName: string | null = null;
    let pendingTotalInWalletCurrency = 0;
    let pendingTotalCNY = 0;

    for (const sub of pendingSubs) {
      const subCNY = toCNY(sub.price, sub.currency, rates);
      const subInWalletCur =
        sub.currency === wallet.currency ? sub.price : fromCNY(subCNY, wallet.currency, rates);
      pendingTotalCNY += subCNY;
      pendingTotalInWalletCurrency += subInWalletCur;
      runningBalance -= subInWalletCur;
      if (runningBalance < 0 && firstShortageDay === null) {
        firstShortageDay = clampDay(year, month, sub.billingDay);
        firstShortageSubName = sub.name;
      }
    }

    const projectedBalance = runningBalance;
    const projectedBalanceCNY = toCNY(projectedBalance, wallet.currency, rates);

    return {
      wallet,
      pendingCount: pendingSubs.length,
      pendingTotalInWalletCurrency,
      pendingTotalCNY,
      projectedBalance,
      projectedBalanceCNY,
      isShortage: projectedBalance < 0,
      firstShortageDay,
      firstShortageSubName,
    };
  });
}

// 颜色变暗/混色工具，用于顶部沉浸背景随当前票根动态渐变
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 196, g: 100, b: 66 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

export function buildAmbientGradient(brandColor: string): string {
  const { r, g, b } = hexToRgb(brandColor);
  const darkTop = `rgb(${Math.round(r * 0.42)}, ${Math.round(g * 0.36)}, ${Math.round(b * 0.34)})`;
  const midGlow = `rgb(${Math.round(r * 0.72)}, ${Math.round(g * 0.56)}, ${Math.round(b * 0.48)})`;
  const warmBottom = `rgb(${Math.min(255, Math.round(r * 0.92 + 52))}, ${Math.min(255, Math.round(g * 0.78 + 56))}, ${Math.min(255, Math.round(b * 0.72 + 58))})`;
  return `linear-gradient(180deg, ${darkTop} 0%, ${midGlow} 48%, ${warmBottom} 100%)`;
}

export function buildNotchColor(brandColor: string): string {
  const { r, g, b } = hexToRgb(brandColor);
  return `rgb(${Math.round(r * 0.68)}, ${Math.round(g * 0.52)}, ${Math.round(b * 0.45)})`;
}

// 一句话智能解析建票（纯本地正则 + 32 预设库匹配）
export interface QuickParseResult {
  preset?: ServicePreset;
  name: string;
  price: number;
  currency: CurrencyCode;
  billingDay: number;
  cycle: 'monthly' | 'yearly';
  walletId?: string;
}

export function parseQuickSubText(text: string, wallets: Wallet[]): QuickParseResult | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();

  // 1. 匹配预设服务
  let matchedPreset: ServicePreset | undefined;
  for (const p of AI_SERVICE_PRESETS) {
    if (
      lower.includes(p.name.toLowerCase()) ||
      p.keywords.some((kw) => lower.includes(kw.toLowerCase()))
    ) {
      matchedPreset = p;
      break;
    }
  }

  // 2. 识别币种与价格
  let currency: CurrencyCode = matchedPreset?.defaultCurrency ?? 'USD';
  let price = matchedPreset?.defaultPrice ?? 20;

  const usdMatch = trimmed.match(/\$\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*(?:美元|美金|刀|usd)/i);
  const cnyMatch = trimmed.match(/[¥￥]\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*(?:元|块|人民币|cny|rmb)/i);
  const eurMatch = trimmed.match(/€\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*(?:欧元|eur)/i);
  const tryMatch = trimmed.match(/₺\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*(?:里拉|try)/i);
  const hkdMatch = trimmed.match(/hk\$\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*(?:港币|hkd)/i);

  if (usdMatch) {
    currency = 'USD';
    price = parseFloat(usdMatch[1] || usdMatch[2]);
  } else if (cnyMatch) {
    currency = 'CNY';
    price = parseFloat(cnyMatch[1] || cnyMatch[2]);
  } else if (eurMatch) {
    currency = 'EUR';
    price = parseFloat(eurMatch[1] || eurMatch[2]);
  } else if (tryMatch) {
    currency = 'TRY';
    price = parseFloat(tryMatch[1] || tryMatch[2]);
  } else if (hkdMatch) {
    currency = 'HKD';
    price = parseFloat(hkdMatch[1] || hkdMatch[2]);
  } else {
    const anyNum = trimmed.match(/(?:^|\s)(\d+(?:\.\d+)?)(?:\s|$)/);
    if (anyNum) price = parseFloat(anyNum[1]);
  }

  // 3. 识别扣款日
  let billingDay = new Date().getDate();
  const dayMatch = trimmed.match(/(?:每月|每?月|(\d{1,2})月)?\s*(\d{1,2})\s*[号日]/);
  if (dayMatch) {
    const d = parseInt(dayMatch[2], 10);
    if (d >= 1 && d <= 31) billingDay = d;
  }

  // 4. 识别周期
  const cycle: 'monthly' | 'yearly' = /年付|每年|包年|yearly|year/i.test(trimmed) ? 'yearly' : 'monthly';

  // 5. 匹配钱包
  let walletId = wallets[0]?.id;
  for (const w of wallets) {
    const wTokens = [w.name, w.region || ''].filter(Boolean);
    if (wTokens.some((t) => lower.includes(t.toLowerCase().slice(0, 2)))) {
      walletId = w.id;
      break;
    }
  }
  if (/plasma/i.test(trimmed)) {
    const w = wallets.find((x) => /plasma/i.test(x.name));
    if (w) walletId = w.id;
  } else if (/美区|美国/i.test(trimmed)) {
    const w = wallets.find((x) => /美/i.test(x.name));
    if (w) walletId = w.id;
  } else if (/土区|土耳其/i.test(trimmed)) {
    const w = wallets.find((x) => /土/i.test(x.name));
    if (w) walletId = w.id;
  } else if (/支付宝/i.test(trimmed)) {
    const w = wallets.find((x) => /支付宝/i.test(x.name));
    if (w) walletId = w.id;
  }

  const name = matchedPreset
    ? matchedPreset.name
    : trimmed.replace(/每月|每年|\d+[号日]|[$¥￥€₺]\d+(?:\.\d+)?|\d+(?:\.\d+)?(?:美元|元|块|刀)/gi, '').trim() || '自定义 AI 订阅';

  return {
    preset: matchedPreset,
    name,
    price,
    currency,
    billingDay,
    cycle,
    walletId,
  };
}
