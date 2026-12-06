import React, { useMemo } from 'react';
import { Sparkles, TrendingUp } from 'lucide-react';
import { CATEGORY_META } from '../data/presets';
import { CurrencyCode, Subscription, SubscriptionCategory } from '../types';
import { getMonthlyEquivalentCNY, splitMoneyParts, toCNY } from '../utils/billing';
import { BrandIcon } from './BrandIcon';

interface ReportViewProps {
  subscriptions: Subscription[];
  rates: Record<CurrencyCode, number>;
  onSelectSub: (sub: Subscription) => void;
}

export const ReportView: React.FC<ReportViewProps> = ({
  subscriptions,
  rates,
  onSelectSub,
}) => {
  const activeSubs = useMemo(
    () => subscriptions.filter((s) => s.status === 'active'),
    [subscriptions]
  );

  const recurringSubs = useMemo(
    () => activeSubs.filter((s) => s.cycle !== 'one-time'),
    [activeSubs]
  );

  const oneTimeSubs = useMemo(
    () => activeSubs.filter((s) => s.cycle === 'one-time'),
    [activeSubs]
  );

  const oneTimeTotalCNY = useMemo(
    () => oneTimeSubs.reduce((sum, s) => sum + toCNY(s.price, s.currency, rates), 0),
    [oneTimeSubs, rates]
  );

  const monthlyTotal = useMemo(
    () => recurringSubs.reduce((sum, s) => sum + getMonthlyEquivalentCNY(s, rates), 0),
    [recurringSubs, rates]
  );
  const yearlyTotal = monthlyTotal * 12;
  const aiOnlyTotal = useMemo(
    () =>
      recurringSubs
        .filter((s) => ['llm', 'coding', 'agent', 'media'].includes(s.category))
        .reduce((sum, s) => sum + getMonthlyEquivalentCNY(s, rates), 0),
    [recurringSubs, rates]
  );

  const categoryBreakdown = useMemo(() => {
    const totals: Record<SubscriptionCategory, { count: number; amount: number }> = {
      llm: { count: 0, amount: 0 },
      coding: { count: 0, amount: 0 },
      agent: { count: 0, amount: 0 },
      media: { count: 0, amount: 0 },
      proxy: { count: 0, amount: 0 },
      vps: { count: 0, amount: 0 },
      infra: { count: 0, amount: 0 },
      life: { count: 0, amount: 0 },
    };
    for (const s of activeSubs) {
      totals[s.category].count += 1;
      totals[s.category].amount += getMonthlyEquivalentCNY(s, rates);
    }
    return (Object.keys(totals) as SubscriptionCategory[])
      .map((cat) => ({
        category: cat,
        meta: CATEGORY_META[cat],
        count: totals[cat].count,
        amount: totals[cat].amount,
        pct: monthlyTotal > 0 ? (totals[cat].amount / monthlyTotal) * 100 : 0,
      }))
      .filter((x) => x.count > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [activeSubs, rates, monthlyTotal]);

  const topSubs = useMemo(() => {
    return [...activeSubs]
      .sort((a, b) => getMonthlyEquivalentCNY(b, rates) - getMonthlyEquivalentCNY(a, rates))
      .slice(0, 6);
  }, [activeSubs, rates]);

  const monthParts = splitMoneyParts(monthlyTotal);
  const aiPct = monthlyTotal > 0 ? Math.round((aiOnlyTotal / monthlyTotal) * 100) : 0;

  return (
    <div className="p-4 space-y-4 bg-[#F4F3F1] min-h-full">
      {/* 顶部总览卡 */}
      <div className="rounded-[24px] bg-gradient-to-br from-[#23252A] via-[#2D3038] to-[#1A1C20] text-white p-5 shadow-[0_12px_28px_rgba(0,0,0,0.14)]">
        <div className="flex items-center justify-between">
          <span className="text-[12.5px] font-medium text-white/70">折合每月固定订阅成本</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#FDE68A]">
            <Sparkles className="w-3 h-3" />
            AI 占比 {aiPct}%
          </span>
        </div>

        <div className="font-num mt-2 flex items-baseline">
          <span className="text-[20px] font-bold mr-0.5">¥</span>
          <span className="text-[36px] font-extrabold leading-none">{monthParts.intPart}</span>
          <span className="text-[18px] font-semibold text-white/75">.{monthParts.decPart}</span>
          <span className="ml-2 text-[12px] text-white/60">/ 月</span>
        </div>

        <div className="mt-4 pt-3.5 border-t border-white/10 grid grid-cols-3 gap-2">
          <div>
            <div className="text-[11px] text-white/55">预计年化支出</div>
            <div className="font-num mt-0.5 text-[15px] font-bold">
              ¥{Math.round(yearlyTotal).toLocaleString('en-US')}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-white/55">AI 会员月耗</div>
            <div className="font-num mt-0.5 text-[15px] font-bold text-[#FCA5A5]">
              ¥{Math.round(aiOnlyTotal).toLocaleString('en-US')}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-white/55">连续订阅票根</div>
            <div className="font-num mt-0.5 text-[15px] font-bold">{recurringSubs.length} 张</div>
          </div>
        </div>

        {oneTimeTotalCNY > 0 && (
          <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11.5px] text-white/75">
            <span>
              另含一次性投入（不计入月续费）：
              <strong className="font-num text-white ml-1">¥{oneTimeTotalCNY.toFixed(2)}</strong>
            </span>
            <span className="font-num text-[#A7F3D0]">
              按 1 年平摊 ¥{(oneTimeTotalCNY / 12).toFixed(2)}/月
            </span>
          </div>
        )}
      </div>

      {/* 分类构成条形图 */}
      <div className="rounded-[22px] bg-white p-4 shadow-sm border border-black/[0.04]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[14.5px] font-bold text-[#1C1B1A]">AI 与数字订阅赛道分布</h3>
          <span className="text-[11.5px] text-[#8C8580]">按月均折算</span>
        </div>

        {/* 多段堆叠进度条 */}
        <div className="h-3 rounded-full overflow-hidden flex gap-0.5 bg-[#F3F2F0] mb-4">
          {categoryBreakdown.map((item) => (
            <div
              key={item.category}
              style={{ width: `${item.pct}%`, backgroundColor: item.meta.color }}
              className="h-full transition-all duration-500 first:rounded-l-full last:rounded-r-full"
              title={`${item.meta.label}: ${item.pct.toFixed(1)}%`}
            />
          ))}
        </div>

        <div className="space-y-2.5">
          {categoryBreakdown.map((item) => (
            <div key={item.category} className="flex items-center justify-between text-[13px]">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.meta.color }}
                />
                <span className="font-medium text-[#292524]">{item.meta.label}</span>
                <span className="text-[11px] text-[#8C8580]">({item.count} 笔)</span>
              </div>
              <div className="font-num flex items-center gap-2.5">
                <span className="text-[11.5px] text-[#8C8580]">{item.pct.toFixed(1)}%</span>
                <span className="font-bold text-[#1C1B1A] w-[76px] text-right">
                  ¥{item.amount.toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 支出 Top 排行 */}
      <div className="rounded-[22px] bg-white p-4 shadow-sm border border-black/[0.04]">
        <div className="flex items-center gap-1.5 mb-3">
          <TrendingUp className="w-4 h-4 text-[#D96846]" />
          <h3 className="text-[14.5px] font-bold text-[#1C1B1A]">月度开销排行 TOP {topSubs.length}</h3>
        </div>

        <div className="space-y-2.5">
          {topSubs.map((sub, idx) => {
            const mCNY = getMonthlyEquivalentCNY(sub, rates);
            const rawCNY = toCNY(sub.price, sub.currency, rates);
            const ratio = monthlyTotal > 0 ? (mCNY / monthlyTotal) * 100 : 0;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => onSelectSub(sub)}
                className="w-full flex items-center gap-3 p-2 rounded-[14px] hover:bg-[#F7F6F4] transition text-left cursor-pointer"
              >
                <span className="font-num w-5 text-center text-[12px] font-bold text-[#8C8580]">
                  {idx + 1}
                </span>
                <BrandIcon iconKey={sub.iconKey} size={34} brandColor={sub.brandColor} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[13.5px] font-semibold text-[#1C1B1A] truncate">
                      {sub.name}
                    </span>
                    <span className="font-num text-[13.5px] font-bold text-[#1C1B1A]">
                      ¥{rawCNY.toFixed(2)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-[#EFECE8] overflow-hidden">
                    <div
                      style={{ width: `${Math.min(100, ratio * 1.6)}%`, backgroundColor: sub.brandColor }}
                      className="h-full rounded-full"
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
