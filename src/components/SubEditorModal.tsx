import React, { useMemo, useState } from 'react';
import { CheckCircle2, ExternalLink, Search, Trash2, X } from 'lucide-react';
import { AI_SERVICE_PRESETS, CATEGORY_META, CURRENCY_NAME } from '../data/presets';
import {
  BillingCycle,
  CurrencyCode,
  ServicePreset,
  Subscription,
  SubscriptionCategory,
  Wallet,
} from '../types';
import { isSubPaidInMonth } from '../utils/billing';
import { BrandIcon } from './BrandIcon';

interface SubEditorModalProps {
  initialSub?: Subscription | null;
  wallets: Wallet[];
  year: number;
  month: number;
  today: Date;
  onClose: () => void;
  onSave: (sub: Omit<Subscription, 'id'>, existingId?: string) => void;
  onDelete?: (id: string) => void;
  onTogglePaid?: (id: string, year: number, month: number) => void;
}

export const SubEditorModal: React.FC<SubEditorModalProps> = ({
  initialSub,
  wallets,
  year,
  month,
  today,
  onClose,
  onSave,
  onDelete,
  onTogglePaid,
}) => {
  const isEdit = Boolean(initialSub);

  const [presetFilter, setPresetFilter] = useState<'all' | SubscriptionCategory>('all');
  const [presetSearch, setPresetSearch] = useState('');

  const [name, setName] = useState(initialSub?.name ?? '');
  const [planNote, setPlanNote] = useState(initialSub?.planNote ?? '');
  const [category, setCategory] = useState<SubscriptionCategory>(initialSub?.category ?? 'llm');
  const [iconKey, setIconKey] = useState(initialSub?.iconKey ?? 'claude');
  const [brandColor, setBrandColor] = useState(initialSub?.brandColor ?? '#C96442');
  const [paperTint, setPaperTint] = useState(initialSub?.paperTint ?? '#FBF0EC');
  const [price, setPrice] = useState(initialSub ? String(initialSub.price) : '20');
  const [currency, setCurrency] = useState<CurrencyCode>(initialSub?.currency ?? 'USD');
  const [cycle, setCycle] = useState<BillingCycle>(initialSub?.cycle ?? 'monthly');
  const [billingDay, setBillingDay] = useState(initialSub ? String(initialSub.billingDay) : String(today.getDate()));
  const [billingMonth, setBillingMonth] = useState(
    initialSub?.billingMonth ? String(initialSub.billingMonth) : String(month)
  );
  const [walletId, setWalletId] = useState(initialSub?.walletId ?? wallets[0]?.id ?? '');
  const [url, setUrl] = useState(initialSub?.url ?? '');
  const [autoRenew, setAutoRenew] = useState(initialSub?.autoRenew ?? true);

  const filteredPresets = useMemo(() => {
    return AI_SERVICE_PRESETS.filter((p) => {
      if (presetFilter !== 'all' && p.category !== presetFilter) return false;
      if (!presetSearch.trim()) return true;
      const q = presetSearch.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [presetFilter, presetSearch]);

  const applyPreset = (p: ServicePreset) => {
    setName(p.name);
    setCategory(p.category);
    setIconKey(p.iconKey);
    setBrandColor(p.brandColor);
    setPaperTint(p.paperTint);
    setPrice(String(p.defaultPrice));
    setCurrency(p.defaultCurrency);
    setCycle(p.defaultCycle);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const parsedPrice = Math.max(0, parseFloat(price) || 0);
    const parsedDay = Math.min(31, Math.max(1, parseInt(billingDay, 10) || 1));
    const parsedMonth = Math.min(12, Math.max(1, parseInt(billingMonth, 10) || month));

    onSave(
      {
        presetId: initialSub?.presetId,
        name: name.trim(),
        planNote: planNote.trim() || undefined,
        category,
        iconKey,
        brandColor,
        paperTint,
        price: parsedPrice,
        currency,
        cycle,
        billingDay: parsedDay,
        billingMonth: cycle === 'monthly' || cycle === 'weekly' ? undefined : parsedMonth,
        billingYear: cycle === 'one-time' ? (initialSub?.billingYear ?? year) : undefined,
        walletId: walletId || wallets[0]?.id || '',
        autoRenew,
        status: initialSub?.status ?? 'active',
        paidMonths: initialSub?.paidMonths ?? [],
        url: url.trim() || undefined,
      },
      initialSub?.id
    );
    onClose();
  };

  const isPaid = initialSub ? isSubPaidInMonth(initialSub, year, month, today) : false;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[560px] max-h-[90vh] overflow-y-auto thin-scrollbar rounded-[28px] bg-[#FAF9F7] shadow-[0_24px_60px_rgba(0,0,0,0.28)] border border-white"
      >
        {/* 顶部标题 */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-[#FAF9F7]/92 backdrop-blur-md border-b border-black/[0.05]">
          <div className="flex items-center gap-2.5">
            <BrandIcon iconKey={iconKey} size={34} brandColor={brandColor} />
            <div>
              <h3 className="text-[16px] font-bold text-[#1C1B1A]">
                {isEdit ? `编辑票根 · ${initialSub?.name}` : '新增 AI 会员票根'}
              </h3>
              <p className="text-[11.5px] text-[#78716C]">
                {isEdit ? '修改金额、扣款日或标记本月扣款状态' : '从 32 个主流 AI 预设中一键选取，或自由填写'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/[0.05] hover:bg-black/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4 text-[#57534E]" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* 新增模式下：32 个 AI 预设快速选择区 */}
          {!isEdit && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-[#8C8580] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={presetSearch}
                    onChange={(e) => setPresetSearch(e.target.value)}
                    placeholder="搜 AI 预设：Claude / Cursor / Manus / 可灵 / OpenRouter..."
                    className="w-full rounded-full bg-white border border-black/[0.07] pl-8 pr-3 py-1.5 text-[12.5px] outline-none focus:border-[#D96846]"
                  />
                </div>
              </div>

              {/* 分类胶囊 */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                <button
                  type="button"
                  onClick={() => setPresetFilter('all')}
                  className={`shrink-0 px-2.5 py-1 rounded-full text-[11.5px] font-medium transition cursor-pointer ${
                    presetFilter === 'all'
                      ? 'bg-[#1C1B1A] text-white'
                      : 'bg-white text-[#57534E] hover:bg-[#EFECE8]'
                  }`}
                >
                  全部 ({AI_SERVICE_PRESETS.length})
                </button>
                {(Object.keys(CATEGORY_META) as SubscriptionCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setPresetFilter(cat)}
                    className={`shrink-0 px-2.5 py-1 rounded-full text-[11.5px] font-medium transition cursor-pointer ${
                      presetFilter === cat
                        ? 'bg-[#1C1B1A] text-white'
                        : 'bg-white text-[#57534E] hover:bg-[#EFECE8]'
                    }`}
                  >
                    {CATEGORY_META[cat].short}
                  </button>
                ))}
              </div>

              {/* 预设网格 */}
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-[168px] overflow-y-auto thin-scrollbar pr-1">
                {filteredPresets.map((p) => {
                  const selected = name === p.name && iconKey === p.iconKey;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPreset(p)}
                      className={`flex items-center gap-2 p-2 rounded-[14px] text-left border transition cursor-pointer ${
                        selected
                          ? 'bg-white border-[#D96846] ring-2 ring-[#D96846]/15 shadow-sm'
                          : 'bg-white/80 hover:bg-white border-black/[0.05]'
                      }`}
                    >
                      <BrandIcon iconKey={p.iconKey} size={26} brandColor={p.brandColor} />
                      <div className="min-w-0">
                        <div className="text-[11.5px] font-semibold text-[#1C1B1A] truncate">
                          {p.name}
                        </div>
                        <div className="font-num text-[10px] text-[#8C8580]">
                          {p.defaultCurrency} {p.defaultPrice}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 编辑模式下：本月扣款状态快捷切换条 */}
          {isEdit && initialSub && onTogglePaid && (
            <div className="rounded-[16px] bg-white border border-black/[0.05] px-4 py-3 flex items-center justify-between">
              <div>
                <div className="text-[13px] font-semibold text-[#1C1B1A]">
                  {year}年{month}月扣款状态
                </div>
                <div className="text-[11.5px] text-[#78716C]">
                  {isPaid ? '已盖「已扣」邮戳，计入本月已扣金额' : '尚未扣款，计入本月待扣与余额预警'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onTogglePaid(initialSub.id, year, month)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition cursor-pointer ${
                  isPaid
                    ? 'bg-[#FEE2E2] text-[#B91C1C] hover:bg-[#FECACA]'
                    : 'bg-[#10B981] text-white hover:bg-[#059669]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isPaid ? '撤回已扣' : '标记本月已扣'}
              </button>
            </div>
          )}

          {/* 票根表单 */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-medium text-[#78716C] mb-1">
                  服务名称 *
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="如 Claude Max 5x"
                  required
                  className="w-full rounded-[12px] bg-white border border-black/[0.08] px-3 py-2 text-[13.5px] outline-none focus:border-[#D96846]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium text-[#78716C] mb-1">
                  账号/套餐备注
                </label>
                <input
                  value={planNote}
                  onChange={(e) => setPlanNote(e.target.value)}
                  placeholder="如 主力号 / @sixwei"
                  className="w-full rounded-[12px] bg-white border border-black/[0.08] px-3 py-2 text-[13.5px] outline-none focus:border-[#D96846]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11.5px] font-medium text-[#78716C] mb-1">金额 *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                  className="w-full rounded-[12px] bg-white border border-black/[0.08] px-3 py-2 text-[13.5px] font-num font-bold outline-none focus:border-[#D96846]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium text-[#78716C] mb-1">币种</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="w-full rounded-[12px] bg-white border border-black/[0.08] px-2.5 py-2 text-[13px] outline-none"
                >
                  {(Object.keys(CURRENCY_NAME) as CurrencyCode[]).map((c) => (
                    <option key={c} value={c}>
                      {c} · {CURRENCY_NAME[c]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11.5px] font-medium text-[#78716C] mb-1">周期</label>
                <select
                  value={cycle}
                  onChange={(e) => setCycle(e.target.value as BillingCycle)}
                  className="w-full rounded-[12px] bg-white border border-black/[0.08] px-2.5 py-2 text-[13px] outline-none"
                >
                  <option value="monthly">按月扣款</option>
                  <option value="yearly">按年扣款</option>
                  <option value="quarterly">按季扣款</option>
                  <option value="weekly">按周扣款</option>
                  <option value="one-time">一次性消费（开卡/KYC/买断）</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11.5px] font-medium text-[#78716C] mb-1">
                  每月扣款日 (1-31)
                </label>
                <input
                  type="number"
                  min="1"
                  max="31"
                  value={billingDay}
                  onChange={(e) => setBillingDay(e.target.value)}
                  className="w-full rounded-[12px] bg-white border border-black/[0.08] px-3 py-2 text-[13.5px] font-num outline-none focus:border-[#D96846]"
                />
              </div>

              {cycle === 'yearly' || cycle === 'quarterly' || cycle === 'one-time' ? (
                <div>
                  <label className="block text-[11.5px] font-medium text-[#78716C] mb-1">
                    扣款月份
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={billingMonth}
                    onChange={(e) => setBillingMonth(e.target.value)}
                    className="w-full rounded-[12px] bg-white border border-black/[0.08] px-3 py-2 text-[13.5px] font-num outline-none"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-[11.5px] font-medium text-[#78716C] mb-1">赛道分类</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as SubscriptionCategory)}
                    className="w-full rounded-[12px] bg-white border border-black/[0.08] px-2.5 py-2 text-[13px] outline-none"
                  >
                    {(Object.keys(CATEGORY_META) as SubscriptionCategory[]).map((cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_META[cat].label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-[11.5px] font-medium text-[#78716C] mb-1">扣款钱包</label>
                <select
                  value={walletId}
                  onChange={(e) => setWalletId(e.target.value)}
                  className="w-full rounded-[12px] bg-white border border-black/[0.08] px-2.5 py-2 text-[13px] outline-none"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 items-end">
              <div className="col-span-2">
                <label className="block text-[11.5px] font-medium text-[#78716C] mb-1">
                  管理/退订页链接（选填）
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://claude.ai/settings/billing"
                    className="flex-1 rounded-[12px] bg-white border border-black/[0.08] px-3 py-2 text-[12.5px] outline-none focus:border-[#D96846]"
                  />
                  {url && (
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-[12px] bg-white border border-black/[0.08] text-[#57534E] hover:text-[#1C1B1A]"
                      title="打开账单页"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-[11.5px] font-medium text-[#78716C] mb-1">
                  主题主色
                </label>
                <div className="flex items-center gap-2 rounded-[12px] bg-white border border-black/[0.08] px-2.5 py-1.5">
                  <input
                    type="color"
                    value={brandColor}
                    onChange={(e) => setBrandColor(e.target.value)}
                    className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                  />
                  <span className="font-num text-[11.5px] text-[#57534E] uppercase">
                    {brandColor}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-black/[0.06]">
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-2 text-[12.5px] text-[#57534E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoRenew}
                    onChange={(e) => setAutoRenew(e.target.checked)}
                    className="rounded accent-[#D96846]"
                  />
                  自动续费
                </label>

                {isEdit && initialSub && onDelete && (
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(initialSub.id);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 text-[12.5px] text-[#DC2626] hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    删除票根
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-full text-[13px] font-medium text-[#78716C] hover:bg-black/[0.05] cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#1C1B1A] hover:bg-[#32302E] text-white text-[13px] font-semibold shadow-sm transition cursor-pointer"
                >
                  {isEdit ? '保存修改' : '放入票夹'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
