import React from 'react';
import { AlertTriangle, CreditCard, ShieldCheck, Smartphone } from 'lucide-react';
import { CURRENCY_SYMBOL } from '../data/presets';
import { CurrencyCode, Subscription, Wallet } from '../types';
import {
  WalletForecast,
  formatMoney,
  isSubPaidInMonth,
  splitMoneyParts,
  toCNY,
} from '../utils/billing';

interface OverviewSheetProps {
  month: number;
  year: number;
  today: Date;
  monthSubs: Subscription[];
  rates: Record<CurrencyCode, number>;
  forecasts: WalletForecast[];
  onClickWallet: (wallet: Wallet) => void;
  onJumpToCalendar: () => void;
}

const WALLET_CARD_STYLE: Record<Wallet['theme'], string> = {
  'deep-blue': 'bg-gradient-to-br from-[#354E9E] via-[#2B408B] to-[#1F3070] text-white',
  lavender: 'bg-gradient-to-br from-[#F3F6FF] via-[#EAE8FA] to-[#E6E0F8] text-[#1A1C24] border border-white/80',
  emerald: 'bg-gradient-to-br from-[#0F766E] to-[#115E59] text-white',
  charcoal: 'bg-gradient-to-br from-[#27272A] to-[#18181B] text-white',
  amber: 'bg-gradient-to-br from-[#FFF7ED] to-[#FFEDD5] text-[#431407] border border-orange-200/70',
  rose: 'bg-gradient-to-br from-[#BE123C] to-[#881337] text-white',
};

export const OverviewSheet: React.FC<OverviewSheetProps> = ({
  month,
  year,
  today,
  monthSubs,
  rates,
  forecasts,
  onClickWallet,
  onJumpToCalendar,
}) => {
  let paidCNY = 0;
  let pendingCNY = 0;
  let weekPendingCNY = 0;
  let weekPendingCount = 0;

  const todayDate = today.getDate();

  for (const sub of monthSubs) {
    const cny = toCNY(sub.price, sub.currency, rates);
    const paid = isSubPaidInMonth(sub, year, month, today);
    if (paid) {
      paidCNY += cny;
    } else {
      pendingCNY += cny;
      const diff = sub.billingDay - todayDate;
      if (diff >= 0 && diff <= 7) {
        weekPendingCNY += cny;
        weekPendingCount += 1;
      }
    }
  }

  const totalCNY = paidCNY + pendingCNY;
  const totalParts = splitMoneyParts(totalCNY);
  const paidRatio = totalCNY > 0 ? Math.min(72, Math.max(28, (paidCNY / totalCNY) * 100)) : 50;

  const shortageWallets = forecasts.filter((f) => f.isShortage);
  const totalShortageCNY = shortageWallets.reduce(
    (sum, f) => sum + Math.abs(f.projectedBalanceCNY),
    0
  );

  return (
    <div className="rounded-[28px] bg-white/92 backdrop-blur-xl px-4 pt-3 pb-5 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] border border-white/75">
      {/* 顶部抓手 */}
      <div className="w-10 h-1 rounded-full bg-black/12 mx-auto mb-3" />

      {/* 当月总计 */}
      <div className="flex items-end justify-between px-1">
        <div>
          <div className="text-[12px] font-medium text-[#7C7570]">{month}月预计总支出</div>
          <div className="font-num mt-0.5 flex items-baseline text-[#181716]">
            <span className="text-[19px] font-bold mr-0.5">¥</span>
            <span className="text-[31px] font-extrabold tracking-tight leading-none">
              {totalParts.intPart}
            </span>
            <span className="text-[17px] font-bold text-[#44403C]">.{totalParts.decPart}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onJumpToCalendar}
          className="text-[13px] font-medium text-[#7C7570] hover:text-[#181716] transition pb-1 cursor-pointer"
        >
          {monthSubs.length} 笔 ›
        </button>
      </div>

      {/* 已扣 / 待扣双色票根进度条 */}
      <div className="mt-3.5 relative flex items-stretch h-[56px] rounded-[16px] overflow-hidden border border-black/[0.04]">
        {/* 左侧已扣 */}
        <div
          style={{ width: `${paidRatio}%` }}
          className="relative bg-[#DEE6FB] px-3.5 py-2 flex flex-col justify-center transition-all duration-500"
        >
          <span className="text-[11px] font-medium text-[#4F5D85]">已扣</span>
          <span className="font-num text-[15px] font-bold text-[#1E2949] leading-tight">
            ¥{paidCNY.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        {/* 右侧待扣斜纹 */}
        <div className="flex-1 bg-pending-stripes px-3.5 py-2 flex flex-col justify-center items-end border-l border-dashed border-black/12">
          <span className="text-[11px] font-medium text-[#78716C]">待扣</span>
          <span className="font-num text-[15px] font-bold text-[#1C1917] leading-tight">
            ¥{pendingCNY.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        {/* 左右半圆票根缺口 */}
        <div className="pointer-events-none absolute top-1/2 -left-2 -translate-y-1/2 w-4 h-4 rounded-full bg-white/95" />
        <div className="pointer-events-none absolute top-1/2 -right-2 -translate-y-1/2 w-4 h-4 rounded-full bg-white/95" />
      </div>

      {/* 支付钱包余额预警双列卡片 */}
      <div className="mt-3.5 grid grid-cols-2 gap-2.5">
        {forecasts.slice(0, 2).map((fc) => {
          const isDark =
            fc.wallet.theme === 'deep-blue' ||
            fc.wallet.theme === 'emerald' ||
            fc.wallet.theme === 'charcoal' ||
            fc.wallet.theme === 'rose';

          const displayVal = fc.isShortage && fc.wallet.balance <= 0 ? fc.projectedBalance : fc.wallet.balance;
          const parts = splitMoneyParts(displayVal);
          const sym = CURRENCY_SYMBOL[fc.wallet.currency];
          const balCNY = toCNY(displayVal, fc.wallet.currency, rates);

          return (
            <button
              key={fc.wallet.id}
              type="button"
              onClick={() => onClickWallet(fc.wallet)}
              className={`rounded-[18px] p-3.5 text-left transition hover:-translate-y-0.5 shadow-[0_6px_18px_rgba(0,0,0,0.06)] cursor-pointer ${WALLET_CARD_STYLE[fc.wallet.theme]}`}
            >
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center ${
                    isDark ? 'bg-white/18' : 'bg-[#2563EB] text-white'
                  }`}
                >
                  {fc.wallet.type === 'app-store' ? (
                    <Smartphone className="w-3 h-3" />
                  ) : (
                    <CreditCard className="w-3 h-3" />
                  )}
                </span>
                <span className="text-[12.5px] font-semibold truncate">{fc.wallet.name}</span>
              </div>

              <div className="font-num mt-4 flex items-baseline">
                <span className="text-[13px] font-bold mr-0.5">
                  {parts.sign}
                  {sym}
                </span>
                <span className="text-[22px] font-extrabold leading-none">{parts.intPart}</span>
                <span className="text-[12px] font-semibold opacity-80">.{parts.decPart}</span>
              </div>

              <div
                className={`mt-1 text-[11px] truncate ${
                  isDark ? 'text-white/75' : 'text-[#646977]'
                }`}
              >
                {fc.isShortage && fc.firstShortageDay
                  ? `¥${Math.round(Math.abs(balCNY))}，${month}月${fc.firstShortageDay}日不足`
                  : `约 ¥${Math.round(balCNY)} · 余额充足`}
              </div>
            </button>
          );
        })}
      </div>

      {/* 底部两张紧凑汇总卡：本周待扣 + 缺口预警 */}
      <div className="mt-2.5 grid grid-cols-2 gap-2.5">
        <div className="rounded-[16px] bg-[#FAF9F7] border border-black/[0.04] px-3.5 py-2.5 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-[#78716C]">未来 7 天待扣</div>
            <div className="font-num mt-0.5 text-[15px] font-bold text-[#1C1917]">
              ¥{weekPendingCNY.toFixed(0)}
            </div>
          </div>
          <span className="rounded-full bg-[#EFECE8] px-2 py-0.5 text-[11px] font-semibold text-[#57534E]">
            {weekPendingCount} 笔
          </span>
        </div>

        <div
          className={`rounded-[16px] px-3.5 py-2.5 flex items-center justify-between border ${
            shortageWallets.length > 0
              ? 'bg-[#FFF5F5] border-[#FECACA]'
              : 'bg-[#F0FDF4] border-[#BBF7D0]'
          }`}
        >
          <div>
            <div
              className={`text-[11px] font-medium ${
                shortageWallets.length > 0 ? 'text-[#B91C1C]' : 'text-[#15803D]'
              }`}
            >
              {shortageWallets.length > 0
                ? `${shortageWallets.length} 张卡待补缺口`
                : '全部卡片充足'}
            </div>
            <div
              className={`font-num mt-0.5 text-[15px] font-bold ${
                shortageWallets.length > 0 ? 'text-[#991B1B]' : 'text-[#166534]'
              }`}
            >
              {shortageWallets.length > 0 ? formatMoney(totalShortageCNY, 'CNY') : '安全'}
            </div>
          </div>
          {shortageWallets.length > 0 ? (
            <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0" />
          )}
        </div>
      </div>
    </div>
  );
};
