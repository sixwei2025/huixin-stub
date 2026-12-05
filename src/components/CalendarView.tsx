import React, { useMemo, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, CreditCard, Smartphone } from 'lucide-react';
import { CURRENCY_SYMBOL } from '../data/presets';
import { CurrencyCode, Subscription, Wallet } from '../types';
import {
  WEEKDAYS_ZH,
  clampDay,
  getDaysInMonth,
  isSubActiveInMonth,
  isSubPaidInMonth,
  splitMoneyParts,
  toCNY,
} from '../utils/billing';
import { BrandIcon } from './BrandIcon';

interface CalendarViewProps {
  year: number;
  month: number;
  today: Date;
  onChangeMonth: (year: number, month: number) => void;
  allSubscriptions: Subscription[];
  wallets: Wallet[];
  rates: Record<CurrencyCode, number>;
  onSelectSub: (sub: Subscription) => void;
  onTogglePaid: (subId: string, year: number, month: number) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  year,
  month,
  today,
  onChangeMonth,
  allSubscriptions,
  wallets,
  rates,
  onSelectSub,
  onTogglePaid,
}) => {
  const [viewScope, setViewScope] = useState<'month' | 'year'>('month');
  const [selectedDay, setSelectedDay] = useState<number>(today.getDate());

  const monthSubs = useMemo(
    () =>
      allSubscriptions
        .filter((s) => isSubActiveInMonth(s, year, month))
        .sort((a, b) => a.billingDay - b.billingDay),
    [allSubscriptions, year, month]
  );

  const { totalCNY, paidCNY, pendingCNY } = useMemo(() => {
    let paid = 0;
    let pending = 0;
    for (const s of monthSubs) {
      const cny = toCNY(s.price, s.currency, rates);
      if (isSubPaidInMonth(s, year, month, today)) paid += cny;
      else pending += cny;
    }
    return { totalCNY: paid + pending, paidCNY: paid, pendingCNY: pending };
  }, [monthSubs, rates, year, month, today]);

  const totalParts = splitMoneyParts(totalCNY);

  // 按天分组
  const subsByDay = useMemo(() => {
    const map = new Map<number, Subscription[]>();
    for (const s of monthSubs) {
      const d = clampDay(year, month, s.billingDay);
      const list = map.get(d) || [];
      list.push(s);
      map.set(d, list);
    }
    return map;
  }, [monthSubs, year, month]);

  // 日历网格（周一为一周第一天，贴合中文习惯与参考图）
  const calendarCells = useMemo(() => {
    const firstDay = new Date(year, month - 1, 1).getDay(); // 0=Sun..6=Sat
    const leadingBlanks = (firstDay + 6) % 7;
    const totalDays = getDaysInMonth(year, month);
    const cells: (number | null)[] = [];
    for (let i = 0; i < leadingBlanks; i++) cells.push(null);
    for (let d = 1; d <= totalDays; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [year, month]);

  const prevMonth = () => {
    if (month === 1) onChangeMonth(year - 1, 12);
    else onChangeMonth(year, month - 1);
  };

  const nextMonth = () => {
    if (month === 12) onChangeMonth(year + 1, 1);
    else onChangeMonth(year, month + 1);
  };

  const selectedDaySubs = subsByDay.get(selectedDay) || [];
  const selectedDayTotalCNY = selectedDaySubs.reduce(
    (sum, s) => sum + toCNY(s.price, s.currency, rates),
    0
  );
  const selectedDateObj = new Date(year, month - 1, clampDay(year, month, selectedDay));
  const isTodaySelected =
    year === today.getFullYear() &&
    month === today.getMonth() + 1 &&
    selectedDay === today.getDate();

  // 年视图 12 个月统计
  const yearlyStats = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const m = i + 1;
      const list = allSubscriptions.filter((s) => isSubActiveInMonth(s, year, m));
      const sum = list.reduce((acc, s) => acc + toCNY(s.price, s.currency, rates), 0);
      return { month: m, count: list.length, totalCNY: sum, topIcons: list.slice(0, 4) };
    });
  }, [allSubscriptions, year, rates]);

  const renderTicketRow = (sub: Subscription) => {
    const paid = isSubPaidInMonth(sub, year, month, today);
    const cny = toCNY(sub.price, sub.currency, rates);
    const wallet = wallets.find((w) => w.id === sub.walletId);
    const d = clampDay(year, month, sub.billingDay);
    const wk = WEEKDAYS_ZH[new Date(year, month - 1, d).getDay()];

    return (
      <div
        key={sub.id}
        onClick={() => onSelectSub(sub)}
        className="ticket-row group relative flex items-stretch rounded-[18px] overflow-hidden border border-black/[0.045] hover:border-black/10 transition cursor-pointer"
      >
        {/* 左侧主票面 */}
        <div className="flex-1 min-w-0 px-3.5 py-3 flex items-center gap-3 bg-white">
          <BrandIcon iconKey={sub.iconKey} size={40} brandColor={sub.brandColor} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[14.5px] font-semibold text-[#1C1B1A] truncate">
                {sub.name}
              </span>
              {sub.planNote && (
                <span className="text-[11.5px] text-[#8A837E] truncate hidden sm:inline">
                  · {sub.planNote}
                </span>
              )}
            </div>
            <div className="mt-1 flex items-center gap-2 text-[11.5px] text-[#857E79]">
              <span>
                {month}月{d}日 {wk}
              </span>
              {wallet && (
                <span className="inline-flex items-center gap-1 text-[#4E5A78] bg-[#F3F5FA] px-1.5 py-0.5 rounded-md text-[10.5px] font-medium">
                  {wallet.type === 'app-store' ? (
                    <Smartphone className="w-2.5 h-2.5 text-[#2563EB]" />
                  ) : (
                    <CreditCard className="w-2.5 h-2.5 text-[#4F46E5]" />
                  )}
                  {wallet.region || wallet.name}
                </span>
              )}
            </div>
          </div>

          {/* 已扣邮戳 / 快捷打卡按钮 */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTogglePaid(sub.id, year, month);
            }}
            title={paid ? '点击取消已扣标记' : '点击标记本月已扣'}
            className="shrink-0 mr-1 cursor-pointer"
          >
            {paid ? (
              <div className="paid-stamp w-11 h-11 rounded-full flex items-center justify-center text-[10.5px] font-bold hover:scale-105 transition">
                已扣
              </div>
            ) : (
              <span className="opacity-0 group-hover:opacity-100 inline-flex items-center gap-1 rounded-full bg-[#F4F3F1] hover:bg-[#E7E5E0] px-2.5 py-1 text-[11px] font-medium text-[#57534E] transition">
                <CheckCircle2 className="w-3.5 h-3.5" />
                标已扣
              </span>
            )}
          </button>
        </div>

        {/* 中间撕裂虚线与上下半圆缺口 */}
        <div className="relative w-[1px] border-l border-dashed border-[#D6D1CD] bg-white">
          <span className="absolute -top-2 -left-[7px] w-3.5 h-3.5 rounded-full bg-[#F4F3F1] border border-black/[0.04]" />
          <span className="absolute -bottom-2 -left-[7px] w-3.5 h-3.5 rounded-full bg-[#F4F3F1] border border-black/[0.04]" />
        </div>

        {/* 右侧副券金额 */}
        <div
          className={`w-[106px] shrink-0 px-3 py-3 flex flex-col items-end justify-center ${
            paid ? 'bg-[#E5EEFD]/75' : 'bg-[#F0EFEF]/80'
          }`}
        >
          <div className="font-num text-[15.5px] font-bold text-[#181716]">
            ¥{cny.toFixed(2)}
          </div>
          {sub.currency !== 'CNY' && (
            <div className="font-num text-[11px] text-[#78716C] mt-0.5">
              {CURRENCY_SYMBOL[sub.currency]}
              {sub.price.toFixed(2)}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#F4F3F1]">
      {/* 顶部深石板灰沉浸头（复刻图2质感） */}
      <div className="bg-gradient-to-b from-[#3A3E45] via-[#4A4F57] to-[#747982] text-white px-5 pt-5 pb-16 rounded-b-[30px]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevMonth}
              className="w-7 h-7 rounded-full bg-white/12 hover:bg-white/22 flex items-center justify-center transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h2 className="text-[24px] font-bold tracking-tight">
              {viewScope === 'month' ? `${month}月` : `${year}年`}
            </h2>
            <span className="text-[12px] text-white/65 font-medium">
              {viewScope === 'month' ? `${year}` : '全年总览'}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              className="w-7 h-7 rounded-full bg-white/12 hover:bg-white/22 flex items-center justify-center transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setViewScope(viewScope === 'month' ? 'year' : 'month')}
            className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/24 border border-white/20 text-[13px] font-semibold backdrop-blur-md transition cursor-pointer"
          >
            {viewScope === 'month' ? '年' : '月'}
          </button>
        </div>

        <div className="mt-4 flex items-end justify-between">
          <div>
            <div className="text-[12px] text-white/70">{monthSubs.length} 笔 AI 与数字订阅</div>
            <div className="font-num mt-0.5 flex items-baseline">
              <span className="text-[20px] font-bold mr-0.5">¥</span>
              <span className="text-[32px] font-extrabold leading-none">{totalParts.intPart}</span>
              <span className="text-[17px] font-semibold text-white/80">.{totalParts.decPart}</span>
            </div>
          </div>
          <div className="text-right pb-1">
            <div className="text-[12px] text-white/75 font-num">
              待扣 ¥{pendingCNY.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </div>

      {/* 主体内容区（向上重叠进深色头） */}
      <div className="px-4 -mt-12 pb-6 flex-1 space-y-4">
        {viewScope === 'month' ? (
          <>
            {/* 图标化月日历卡片 */}
            <div className="rounded-[24px] bg-white/88 backdrop-blur-xl p-3.5 shadow-[0_10px_28px_rgba(0,0,0,0.08)] border border-white">
              <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
                {['一', '二', '三', '四', '五', '六', '日'].map((w) => (
                  <div key={w} className="text-[11px] font-semibold text-[#8C8782] py-0.5">
                    {w}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {calendarCells.map((day, idx) => {
                  if (day === null) {
                    return <div key={`blank-${idx}`} className="aspect-square" />;
                  }
                  const daySubs = subsByDay.get(day) || [];
                  const isSelected = day === selectedDay;
                  const isToday =
                    year === today.getFullYear() &&
                    month === today.getMonth() + 1 &&
                    day === today.getDate();

                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      className={`relative aspect-square rounded-[13px] flex items-center justify-center transition cursor-pointer ${
                        daySubs.length > 0
                          ? isSelected
                            ? 'bg-white ring-2 ring-[#1C1B1A]/20 shadow-md scale-[1.04]'
                            : 'bg-white/90 hover:bg-white shadow-sm'
                          : isSelected
                          ? 'bg-[#E5E3DF] text-[#1C1B1A] font-bold'
                          : 'bg-[#ECEBE9]/85 hover:bg-[#E4E2DF] text-[#5B5855]'
                      }`}
                    >
                      {daySubs.length === 0 ? (
                        <span className="font-num text-[13px] font-medium">{day}</span>
                      ) : daySubs.length === 1 ? (
                        <BrandIcon
                          iconKey={daySubs[0].iconKey}
                          size={34}
                          brandColor={daySubs[0].brandColor}
                        />
                      ) : (
                        /* 同日多笔：微倾斜双层叠卡效果 */
                        <div className="relative w-9 h-9 flex items-center justify-center">
                          <div className="absolute -rotate-12 -translate-x-1 -translate-y-0.5 opacity-85 scale-[0.82]">
                            <BrandIcon
                              iconKey={daySubs[1].iconKey}
                              size={32}
                              brandColor={daySubs[1].brandColor}
                            />
                          </div>
                          <div className="relative rotate-3 translate-x-0.5 translate-y-0.5">
                            <BrandIcon
                              iconKey={daySubs[0].iconKey}
                              size={32}
                              brandColor={daySubs[0].brandColor}
                            />
                          </div>
                          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#1C1B1A] text-white text-[9px] font-bold flex items-center justify-center shadow">
                            {daySubs.length}
                          </span>
                        </div>
                      )}

                      {/* 今天 / 选中日底部小红指示杠 */}
                      {(isToday || isSelected) && (
                        <span
                          className={`absolute -bottom-1 left-1/2 -translate-x-1/2 h-[3px] rounded-full ${
                            isToday ? 'w-4 bg-[#E12D39]' : 'w-3 bg-[#1C1B1A]/50'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 选中日票根 */}
            {selectedDaySubs.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <div className="text-[14px] font-bold text-[#292524]">
                    {month}月{selectedDay}日 {WEEKDAYS_ZH[selectedDateObj.getDay()]}
                    {isTodaySelected ? ' · 今天' : ''}
                  </div>
                  <div className="font-num text-[13px] font-semibold text-[#78716C]">
                    ¥{selectedDayTotalCNY.toFixed(2)}
                  </div>
                </div>
                <div className="space-y-2.5">{selectedDaySubs.map(renderTicketRow)}</div>
              </div>
            )}

            {/* 当月全部票根清单 */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between px-1 pt-1">
                <div>
                  <span className="text-[15px] font-bold text-[#1C1917]">{month}月全部账单</span>
                  <span className="ml-2 text-[11.5px] text-[#78716C]">
                    已扣 ¥{paidCNY.toFixed(2)} · 待扣 ¥{pendingCNY.toFixed(2)}
                  </span>
                </div>
                <span className="text-[12px] text-[#78716C]">{monthSubs.length} 笔</span>
              </div>

              {monthSubs.length === 0 ? (
                <div className="rounded-[18px] bg-white/80 py-10 text-center text-[13px] text-[#8C8580]">
                  本月暂无扣款记录
                </div>
              ) : (
                <div className="space-y-2.5">{monthSubs.map(renderTicketRow)}</div>
              )}
            </div>
          </>
        ) : (
          /* 年视图：12 个月总览卡片 */
          <div className="grid grid-cols-3 gap-2.5">
            {yearlyStats.map((item) => {
              const isCurrent = item.month === month;
              return (
                <button
                  key={item.month}
                  type="button"
                  onClick={() => {
                    onChangeMonth(year, item.month);
                    setViewScope('month');
                  }}
                  className={`rounded-[18px] p-3 text-left bg-white border transition hover:-translate-y-0.5 cursor-pointer ${
                    isCurrent
                      ? 'border-[#D96846] ring-2 ring-[#D96846]/15 shadow-md'
                      : 'border-black/[0.05] shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-bold text-[#1C1B1A]">{item.month}月</span>
                    <span className="text-[11px] text-[#8C8580]">{item.count}笔</span>
                  </div>
                  <div className="font-num mt-2 text-[15px] font-extrabold text-[#181716]">
                    ¥{item.totalCNY.toFixed(0)}
                  </div>
                  <div className="mt-2.5 flex items-center -space-x-1.5">
                    {item.topIcons.map((s) => (
                      <div key={s.id} className="ring-2 ring-white rounded-[6px]">
                        <BrandIcon iconKey={s.iconKey} size={18} brandColor={s.brandColor} />
                      </div>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
