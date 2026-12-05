import React, { useMemo, useRef } from 'react';
import { Bot, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { CURRENCY_SYMBOL } from '../data/presets';
import { CurrencyCode, Subscription, Wallet } from '../types';
import {
  buildNotchColor,
  clampDay,
  getCountdownInfo,
  getDaysInMonth,
  isSubPaidInMonth,
  splitMoneyParts,
  toCNY,
} from '../utils/billing';
import { BrandIcon } from './BrandIcon';

interface FanTicketStageProps {
  subscriptions: Subscription[];
  activeSubId: string | null;
  onSelectSub: (id: string) => void;
  onOpenDetail: (sub: Subscription) => void;
  onOpenAdd: () => void;
  onOpenQuickAI: () => void;
  year: number;
  month: number;
  today: Date;
  rates: Record<CurrencyCode, number>;
  wallets: Wallet[];
}

export const FanTicketStage: React.FC<FanTicketStageProps> = ({
  subscriptions,
  activeSubId,
  onSelectSub,
  onOpenDetail,
  onOpenAdd,
  onOpenQuickAI,
  year,
  month,
  today,
  rates,
  wallets,
}) => {
  const dragStartX = useRef<number | null>(null);

  // 按扣款日排序
  const ordered = useMemo(() => {
    return [...subscriptions].sort((a, b) => a.billingDay - b.billingDay || a.name.localeCompare(b.name));
  }, [subscriptions]);

  const activeIndex = useMemo(() => {
    if (ordered.length === 0) return -1;
    const idx = ordered.findIndex((s) => s.id === activeSubId);
    return idx >= 0 ? idx : 0;
  }, [ordered, activeSubId]);

  const activeSub = activeIndex >= 0 ? ordered[activeIndex] : null;
  const daysInMonth = getDaysInMonth(year, month);

  const goPrev = () => {
    if (ordered.length <= 1) return;
    const nextIdx = (activeIndex - 1 + ordered.length) % ordered.length;
    onSelectSub(ordered[nextIdx].id);
  };

  const goNext = () => {
    if (ordered.length <= 1) return;
    const nextIdx = (activeIndex + 1) % ordered.length;
    onSelectSub(ordered[nextIdx].id);
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaX) > 22) {
      if (e.deltaX > 0) goNext();
      else goPrev();
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (dx > 36) goPrev();
    else if (dx < -36) goNext();
  };

  const countdown = activeSub
    ? getCountdownInfo(activeSub.billingDay, year, month, today)
    : { label: '暂无订阅', weekdayText: `${year}年${month}月`, dateText: '' };

  const activeCNY = activeSub ? toCNY(activeSub.price, activeSub.currency, rates) : 0;
  const cnyParts = splitMoneyParts(activeCNY);
  const origSymbol = activeSub ? CURRENCY_SYMBOL[activeSub.currency] : '';
  const activePaid = activeSub ? isSubPaidInMonth(activeSub, year, month, today) : false;
  const activeWallet = activeSub ? wallets.find((w) => w.id === activeSub.walletId) : null;
  const notchBg = activeSub ? buildNotchColor(activeSub.brandColor) : '#7D4E3A';

  // 扇形可见卡片：前后最多各 3 张
  const fanSlots = useMemo(() => {
    if (ordered.length === 0) return [];
    const offsets = [-3, -2, -1, 1, 2, 3, 0];
    const seen = new Set<string>();
    const result: { sub: Subscription; offset: number }[] = [];

    for (const offset of offsets) {
      if (ordered.length <= Math.abs(offset) && offset !== 0) continue;
      const idx = (activeIndex + offset + ordered.length * 10) % ordered.length;
      const sub = ordered[idx];
      if (!sub) continue;
      if (offset !== 0 && sub.id === ordered[activeIndex]?.id) continue;
      if (seen.has(sub.id)) continue;
      seen.add(sub.id);
      result.push({ sub, offset });
    }
    return result;
  }, [ordered, activeIndex]);

  // 刻度尺：以当前选中票根的扣款日为中心，左右展示 4 天
  const activeDay = activeSub ? clampDay(year, month, activeSub.billingDay) : today.getDate();
  const rulerDays = useMemo(() => {
    const arr: number[] = [];
    for (let d = activeDay - 4; d <= activeDay + 4; d++) {
      arr.push(d);
    }
    return arr;
  }, [activeDay]);

  const subsByDay = useMemo(() => {
    const map = new Map<number, Subscription[]>();
    for (const s of ordered) {
      const d = clampDay(year, month, s.billingDay);
      const list = map.get(d) || [];
      list.push(s);
      map.set(d, list);
    }
    return map;
  }, [ordered, year, month]);

  return (
    <div
      className="relative select-none px-5 pt-5 pb-4 text-white"
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      {/* 顶部栏：倒计时 + AI快捷建票 + 新增 */}
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[28px] font-bold tracking-tight leading-tight drop-shadow-sm">
            {countdown.label}
          </div>
          <div className="mt-0.5 text-[13px] font-medium text-white/75 flex items-center gap-2">
            <span>{countdown.weekdayText}</span>
            {activeWallet && (
              <span className="inline-flex items-center rounded-full bg-white/15 px-2 py-0.5 text-[11px] text-white/90 backdrop-blur-sm">
                {activeWallet.name}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenQuickAI}
            title="一句话智能建票"
            className="w-10 h-10 rounded-full bg-white/16 hover:bg-white/25 border border-white/25 backdrop-blur-md flex items-center justify-center transition active:scale-95 cursor-pointer"
          >
            <Bot className="w-[19px] h-[19px] text-white" />
          </button>
          <button
            type="button"
            onClick={onOpenAdd}
            title="新增 AI 订阅"
            className="w-10 h-10 rounded-full bg-white/16 hover:bg-white/25 border border-white/25 backdrop-blur-md flex items-center justify-center transition active:scale-95 cursor-pointer"
          >
            <Plus className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      {/* 扇形票根舞台 */}
      <div className="relative h-[248px] mt-3 flex items-center justify-center">
        {ordered.length === 0 ? (
          <button
            type="button"
            onClick={onOpenAdd}
            className="w-[210px] h-[240px] rounded-[24px] border-2 border-dashed border-white/40 bg-white/10 hover:bg-white/16 flex flex-col items-center justify-center gap-2 text-white/85 transition cursor-pointer"
          >
            <Plus className="w-8 h-8" />
            <span className="text-sm font-medium">添加第一张 AI 会员票根</span>
          </button>
        ) : (
          <>
            {/* 左右切换微按钮（桌面鼠标点按也很顺手） */}
            {ordered.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="上一张票根"
                  className="absolute left-0 z-30 w-8 h-8 rounded-full bg-black/15 hover:bg-black/28 text-white/85 flex items-center justify-center backdrop-blur-sm transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="下一张票根"
                  className="absolute right-0 z-30 w-8 h-8 rounded-full bg-black/15 hover:bg-black/28 text-white/85 flex items-center justify-center backdrop-blur-sm transition cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}

            {/* 扇形卡片堆叠 */}
            {fanSlots.map(({ sub, offset }) => {
              const isCenter = offset === 0;
              const abs = Math.abs(offset);
              const rotate = offset * 8.5;
              const translateX = offset * 34;
              const translateY = abs * 9;
              const scale = 1 - abs * 0.055;
              const zIndex = 20 - abs * 3;
              const opacity = isCenter ? 1 : Math.max(0.68, 1 - abs * 0.12);

              if (!isCenter) {
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => onSelectSub(sub.id)}
                    style={{
                      transform: `translateX(${translateX}px) translateY(${translateY}px) rotate(${rotate}deg) scale(${scale})`,
                      zIndex,
                      opacity,
                      backgroundColor: sub.paperTint || '#FAF7F5',
                    }}
                    className="ticket-notch-v absolute w-[188px] h-[224px] rounded-[22px] shadow-[0_12px_28px_rgba(0,0,0,0.22)] border border-white/60 transition-all duration-300 ease-out hover:brightness-105 cursor-pointer"
                    title={`${sub.name} · ${month}月${sub.billingDay}日`}
                  />
                );
              }

              return (
                <div
                  key={sub.id}
                  onClick={() => onOpenDetail(sub)}
                  style={{
                    zIndex: 25,
                    ['--notch-bg' as string]: notchBg,
                    background: `linear-gradient(180deg, #FFFFFF 0%, ${sub.paperTint || '#FBF3EF'} 100%)`,
                  }}
                  className="ticket-paper ticket-notch-v relative w-[200px] h-[234px] rounded-[24px] px-5 py-4 flex flex-col items-center justify-between text-[#1C1B1A] transition-all duration-300 cursor-pointer hover:-translate-y-0.5"
                >
                  {/* 已扣复古邮戳 */}
                  {activePaid && (
                    <div className="paid-stamp absolute top-3.5 right-3.5 w-10 h-10 rounded-full flex items-center justify-center text-[10px] font-bold pointer-events-none">
                      已扣
                    </div>
                  )}

                  {/* 上半区：图标 + 服务名 + 日期 */}
                  <div className="flex flex-col items-center text-center mt-1">
                    <div className="p-1.5 rounded-[18px] bg-white shadow-[0_6px_18px_rgba(0,0,0,0.09)]">
                      <BrandIcon iconKey={sub.iconKey} size={54} brandColor={sub.brandColor} />
                    </div>
                    <div className="mt-3 text-[16px] font-bold tracking-tight text-[#1C1B1A] line-clamp-1">
                      {sub.name}
                    </div>
                    <div className="mt-0.5 text-[12px] font-medium text-[#7C7570]">
                      {countdown.dateText} {countdown.weekdayText.split(' · ')[0]}
                    </div>
                  </div>

                  {/* 中间虚线撕裂口 */}
                  <div className="w-full border-t-[1.5px] border-dashed border-[#D8CECA]/85 my-1" />

                  {/* 下半区：金额主副显示 */}
                  <div className="flex flex-col items-center pb-0.5">
                    <div className="font-num flex items-baseline text-[#171615]">
                      <span className="text-[17px] font-bold mr-0.5">¥</span>
                      <span className="text-[28px] font-extrabold tracking-tight leading-none">
                        {cnyParts.intPart}
                      </span>
                      <span className="text-[15px] font-bold text-[#3D3936]">
                        .{cnyParts.decPart}
                      </span>
                    </div>
                    <div className="font-num mt-1 text-[12px] font-medium text-[#8C837E]">
                      {sub.currency === 'CNY'
                        ? sub.planNote || '人民币直扣'
                        : `${origSymbol}${sub.price.toFixed(2)}`}
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* 底部精密日期刻度尺 + 红色中心指针 */}
      <div className="relative mt-2 pt-2 pb-1">
        {/* 红色中心指针 */}
        <div className="pointer-events-none absolute left-1/2 -top-1 -translate-x-1/2 flex flex-col items-center z-20">
          <div className="w-[2.5px] h-7 rounded-full bg-[#E12D39] shadow-[0_0_8px_rgba(225,45,57,0.65)]" />
        </div>

        {/* 刻度行 */}
        <div className="flex items-end justify-between px-1">
          {rulerDays.map((d, idx) => {
            const valid = d >= 1 && d <= daysInMonth;
            const isCurrent = d === activeDay;
            const daySubs = valid ? subsByDay.get(d) || [] : [];
            const hasSub = daySubs.length > 0;

            return (
              <div key={`${d}-${idx}`} className="flex-1 flex flex-col items-center">
                {/* 刻度线 */}
                <div className="w-full flex items-end justify-between px-0.5 h-5">
                  <span className="w-[1px] h-2 bg-white/25 rounded-full" />
                  <span className="w-[1px] h-2 bg-white/25 rounded-full" />
                  <span
                    className={`w-[1.5px] rounded-full transition-all ${
                      isCurrent
                        ? 'h-4 bg-transparent'
                        : hasSub
                        ? 'h-3.5 bg-white/75'
                        : 'h-3 bg-white/40'
                    }`}
                  />
                  <span className="w-[1px] h-2 bg-white/25 rounded-full" />
                  <span className="w-[1px] h-2 bg-white/25 rounded-full" />
                </div>

                {/* 日期数字（有订阅可点选跳转） */}
                <button
                  type="button"
                  disabled={!valid || !hasSub}
                  onClick={() => {
                    if (daySubs[0]) onSelectSub(daySubs[0].id);
                  }}
                  className={`font-num mt-1 text-[12px] leading-none transition flex flex-col items-center gap-0.5 ${
                    !valid
                      ? 'opacity-0 pointer-events-none'
                      : isCurrent
                      ? 'text-white font-bold scale-110'
                      : hasSub
                      ? 'text-white/90 font-semibold hover:text-white cursor-pointer'
                      : 'text-white/45 font-normal cursor-default'
                  }`}
                >
                  <span>{valid ? d : ''}</span>
                  <span
                    className={`w-1 h-1 rounded-full ${
                      hasSub && !isCurrent ? 'bg-white/85' : 'bg-transparent'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
