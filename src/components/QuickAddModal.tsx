import React, { useMemo, useState } from 'react';
import { Bot, Sparkles, X } from 'lucide-react';
import { CURRENCY_SYMBOL } from '../data/presets';
import { CurrencyCode, Subscription, Wallet } from '../types';
import { parseQuickSubText, toCNY } from '../utils/billing';
import { BrandIcon } from './BrandIcon';

interface QuickAddModalProps {
  wallets: Wallet[];
  rates: Record<CurrencyCode, number>;
  onClose: () => void;
  onConfirm: (sub: Omit<Subscription, 'id'>) => void;
}

const EXAMPLES = [
  '每月10号 Claude Max $124.99 用Plasma卡',
  '15号 Cursor Pro 20美元 美区',
  '每月22号 Perplexity Pro $20 Plasma',
  '8号 即梦 AI 69元 支付宝',
];

export const QuickAddModal: React.FC<QuickAddModalProps> = ({
  wallets,
  rates,
  onClose,
  onConfirm,
}) => {
  const [text, setText] = useState('');

  const parsed = useMemo(() => parseQuickSubText(text, wallets), [text, wallets]);

  const handleConfirm = () => {
    if (!parsed) return;
    onConfirm({
      presetId: parsed.preset?.id,
      name: parsed.name,
      category: parsed.preset?.category ?? 'llm',
      iconKey: parsed.preset?.iconKey ?? parsed.name.slice(0, 1),
      brandColor: parsed.preset?.brandColor ?? '#C96442',
      paperTint: parsed.preset?.paperTint ?? '#FBF0EC',
      price: parsed.price,
      currency: parsed.currency,
      cycle: parsed.cycle,
      billingDay: parsed.billingDay,
      walletId: parsed.walletId || wallets[0]?.id || '',
      autoRenew: true,
      status: 'active',
      paidMonths: [],
    });
    onClose();
  };

  const matchedWallet = wallets.find((w) => w.id === parsed?.walletId);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] rounded-[28px] bg-[#FAF9F7] shadow-[0_24px_60px_rgba(0,0,0,0.28)] border border-white overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-black/[0.05]">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-[#1C1B1A] text-white flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-[15.5px] font-bold text-[#1C1B1A]">一句话智能建票</h3>
              <p className="text-[11px] text-[#78716C]">纯本地极速解析，支持中英文、币种与卡名</p>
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

        <div className="p-5 space-y-4">
          <textarea
            rows={3}
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && parsed) {
                handleConfirm();
              }
            }}
            placeholder="例如：每月10号 Claude Max $124.99 用Plasma卡"
            className="w-full rounded-[16px] bg-white border border-black/[0.08] p-3.5 text-[14px] outline-none focus:border-[#D96846] resize-none"
          />

          {/* 示例快捷点选 */}
          <div className="flex flex-wrap gap-1.5">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setText(ex)}
                className="text-[11px] px-2.5 py-1 rounded-full bg-white hover:bg-[#EFECE8] border border-black/[0.05] text-[#57534E] transition cursor-pointer"
              >
                {ex}
              </button>
            ))}
          </div>

          {/* 实时解析票根预览 */}
          {parsed && (
            <div className="rounded-[20px] bg-white p-4 border border-black/[0.06] shadow-sm flex items-center gap-3.5">
              <BrandIcon
                iconKey={parsed.preset?.iconKey ?? parsed.name.slice(0, 1)}
                size={46}
                brandColor={parsed.preset?.brandColor ?? '#C96442'}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[15px] font-bold text-[#1C1B1A] truncate">
                    {parsed.name}
                  </span>
                  <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[#FDF0EB] text-[#C96442] font-semibold">
                    {parsed.cycle === 'yearly' ? '年付' : '月付'}
                  </span>
                </div>
                <div className="text-[12px] text-[#78716C] mt-0.5">
                  每月 {parsed.billingDay} 日扣款 · {matchedWallet?.name || '默认卡片'}
                </div>
              </div>
              <div className="text-right font-num">
                <div className="text-[16px] font-extrabold text-[#1C1B1A]">
                  ¥{toCNY(parsed.price, parsed.currency, rates).toFixed(2)}
                </div>
                {parsed.currency !== 'CNY' && (
                  <div className="text-[11px] text-[#8C8580]">
                    {CURRENCY_SYMBOL[parsed.currency]}
                    {parsed.price}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-[#8C8580]">⌘ + Enter 快捷确认</span>
            <button
              type="button"
              disabled={!parsed}
              onClick={handleConfirm}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#1C1B1A] hover:bg-[#32302E] disabled:opacity-40 text-white text-[13px] font-semibold transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              生成票根入夹
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
