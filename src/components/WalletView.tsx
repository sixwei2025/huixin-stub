import React, { useState } from 'react';
import { AlertTriangle, Check, CreditCard, Edit3, Plus, ShieldCheck, Smartphone, Trash2 } from 'lucide-react';
import { CURRENCY_NAME, CURRENCY_SYMBOL } from '../data/presets';
import { CurrencyCode, Wallet } from '../types';
import { WalletForecast, splitMoneyParts, toCNY } from '../utils/billing';

interface WalletViewProps {
  month: number;
  forecasts: WalletForecast[];
  rates: Record<CurrencyCode, number>;
  onUpdateWalletBalance: (walletId: string, newBalance: number) => void;
  onAddWallet: (wallet: Omit<Wallet, 'id'>) => void;
  onDeleteWallet: (walletId: string) => void;
}

const THEME_GRADIENT: Record<Wallet['theme'], string> = {
  'deep-blue': 'from-[#364FA1] via-[#2B408B] to-[#1D2D68] text-white',
  lavender: 'from-[#F4F6FF] via-[#EBE8FB] to-[#E3DDF6] text-[#1D1F28] border border-black/[0.06]',
  emerald: 'from-[#0F766E] to-[#115E59] text-white',
  charcoal: 'from-[#2A2C31] to-[#18191C] text-white',
  amber: 'from-[#FFF7ED] to-[#FFEDD5] text-[#431407] border border-orange-200',
  rose: 'from-[#BE123C] to-[#881337] text-white',
};

export const WalletView: React.FC<WalletViewProps> = ({
  month,
  forecasts,
  rates,
  onUpdateWalletBalance,
  onAddWallet,
  onDeleteWallet,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editVal, setEditVal] = useState<string>('');
  const [showAdd, setShowAdd] = useState(false);

  const [newName, setNewName] = useState('');
  const [newRegion, setNewRegion] = useState('美国区');
  const [newCurrency, setNewCurrency] = useState<CurrencyCode>('USD');
  const [newBalance, setNewBalance] = useState('100');
  const [newType, setNewType] = useState<Wallet['type']>('virtual-card');
  const [newTheme, setNewTheme] = useState<Wallet['theme']>('deep-blue');

  const handleSaveBalance = (id: string) => {
    const parsed = parseFloat(editVal);
    if (!Number.isNaN(parsed)) {
      onUpdateWalletBalance(id, parsed);
    }
    setEditingId(null);
  };

  const handleCreateWallet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddWallet({
      name: newName.trim(),
      region: newRegion.trim() || undefined,
      currency: newCurrency,
      balance: parseFloat(newBalance) || 0,
      type: newType,
      theme: newTheme,
    });
    setNewName('');
    setNewBalance('100');
    setShowAdd(false);
  };

  return (
    <div className="p-4 space-y-4 bg-[#F4F3F1] min-h-full">
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="text-[18px] font-bold text-[#1C1B1A]">支付卡片与外区钱包</h2>
          <p className="text-[12px] text-[#78716C] mt-0.5">
            按扣款日自动推演卡内余额，提前预警避免 AI 会员断订
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(!showAdd)}
          className="inline-flex items-center gap-1 rounded-full bg-[#1C1B1A] hover:bg-[#33312F] text-white px-3.5 py-1.5 text-[12.5px] font-semibold transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          添加卡片
        </button>
      </div>

      {/* 新增钱包表单 */}
      {showAdd && (
        <form
          onSubmit={handleCreateWallet}
          className="rounded-[20px] bg-white p-4 shadow-md border border-black/[0.06] space-y-3"
        >
          <div className="text-[13.5px] font-bold text-[#1C1B1A]">新增虚拟卡 / 外区账号</div>
          <div className="grid grid-cols-2 gap-2.5">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="名称，如 WildCard / 招行 Visa"
              className="rounded-[12px] bg-[#F5F4F2] px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-[#D96846]/30"
              required
            />
            <input
              value={newRegion}
              onChange={(e) => setNewRegion(e.target.value)}
              placeholder="地区标签，如 美国区 / 新加坡"
              className="rounded-[12px] bg-[#F5F4F2] px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-[#D96846]/30"
            />
            <select
              value={newCurrency}
              onChange={(e) => setNewCurrency(e.target.value as CurrencyCode)}
              className="rounded-[12px] bg-[#F5F4F2] px-3 py-2 text-[13px] outline-none"
            >
              {(Object.keys(CURRENCY_NAME) as CurrencyCode[]).map((c) => (
                <option key={c} value={c}>
                  {c} · {CURRENCY_NAME[c]}
                </option>
              ))}
            </select>
            <input
              type="number"
              step="0.01"
              value={newBalance}
              onChange={(e) => setNewBalance(e.target.value)}
              placeholder="当前余额"
              className="rounded-[12px] bg-[#F5F4F2] px-3 py-2 text-[13px] font-num outline-none focus:ring-2 focus:ring-[#D96846]/30"
            />
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as Wallet['type'])}
              className="rounded-[12px] bg-[#F5F4F2] px-3 py-2 text-[13px] outline-none"
            >
              <option value="virtual-card">虚拟信用卡</option>
              <option value="app-store">App Store 外区</option>
              <option value="credit-card">实体信用卡</option>
              <option value="alipay">支付宝</option>
              <option value="wechat">微信支付</option>
            </select>
            <select
              value={newTheme}
              onChange={(e) => setNewTheme(e.target.value as Wallet['theme'])}
              className="rounded-[12px] bg-[#F5F4F2] px-3 py-2 text-[13px] outline-none"
            >
              <option value="deep-blue">深海蓝卡面</option>
              <option value="lavender">雾紫玻璃卡面</option>
              <option value="emerald">祖母绿卡面</option>
              <option value="charcoal">曜石黑卡面</option>
              <option value="amber">暖琥珀卡面</option>
              <option value="rose">汇芯红卡面</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-3.5 py-1.5 rounded-full text-[12.5px] text-[#78716C] hover:bg-[#F3F2F0] cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-full bg-[#D96846] hover:bg-[#C35634] text-white text-[12.5px] font-semibold cursor-pointer"
            >
              保存卡片
            </button>
          </div>
        </form>
      )}

      {/* 卡片列表 */}
      <div className="space-y-3">
        {forecasts.map((fc) => {
          const isDark =
            fc.wallet.theme === 'deep-blue' ||
            fc.wallet.theme === 'emerald' ||
            fc.wallet.theme === 'charcoal' ||
            fc.wallet.theme === 'rose';
          const sym = CURRENCY_SYMBOL[fc.wallet.currency];
          const parts = splitMoneyParts(fc.wallet.balance);
          const balCNY = toCNY(fc.wallet.balance, fc.wallet.currency, rates);

          return (
            <div
              key={fc.wallet.id}
              className={`rounded-[22px] bg-gradient-to-br p-4 shadow-[0_8px_24px_rgba(0,0,0,0.08)] ${THEME_GRADIENT[fc.wallet.theme]}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center ${
                      isDark ? 'bg-white/16' : 'bg-[#2563EB] text-white'
                    }`}
                  >
                    {fc.wallet.type === 'app-store' ? (
                      <Smartphone className="w-3.5 h-3.5" />
                    ) : (
                      <CreditCard className="w-3.5 h-3.5" />
                    )}
                  </span>
                  <div>
                    <div className="text-[14.5px] font-bold leading-tight">{fc.wallet.name}</div>
                    <div className={`text-[11px] mt-0.5 ${isDark ? 'text-white/65' : 'text-[#646977]'}`}>
                      {fc.wallet.region || fc.wallet.currency} · {fc.wallet.note || `${fc.pendingCount} 笔本月待扣`}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(fc.wallet.id);
                      setEditVal(String(fc.wallet.balance));
                    }}
                    title="更新余额"
                    className={`p-1.5 rounded-full transition cursor-pointer ${
                      isDark ? 'hover:bg-white/15 text-white/80' : 'hover:bg-black/8 text-[#52525B]'
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  {forecasts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteWallet(fc.wallet.id)}
                      title="删除卡片"
                      className={`p-1.5 rounded-full transition cursor-pointer ${
                        isDark ? 'hover:bg-white/15 text-white/60' : 'hover:bg-black/8 text-[#71717A]'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* 余额显示 / 行内编辑 */}
              <div className="mt-4 flex items-end justify-between">
                {editingId === fc.wallet.id ? (
                  <div className="flex items-center gap-2">
                    <span className="font-num text-[16px] font-bold">{sym}</span>
                    <input
                      type="number"
                      step="0.01"
                      autoFocus
                      value={editVal}
                      onChange={(e) => setEditVal(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveBalance(fc.wallet.id);
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                      className="w-28 rounded-[10px] bg-white/95 text-[#181716] px-2.5 py-1 text-[16px] font-num font-bold outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveBalance(fc.wallet.id)}
                      className="w-8 h-8 rounded-full bg-[#10B981] text-white flex items-center justify-center cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="font-num flex items-baseline">
                      <span className="text-[15px] font-bold mr-0.5">
                        {parts.sign}
                        {sym}
                      </span>
                      <span className="text-[28px] font-extrabold leading-none">{parts.intPart}</span>
                      <span className="text-[14px] font-semibold opacity-80">.{parts.decPart}</span>
                    </div>
                    <div className={`text-[11.5px] mt-0.5 ${isDark ? 'text-white/70' : 'text-[#646977]'}`}>
                      当前折合 ¥{balCNY.toFixed(2)} · 本月待扣 {sym}
                      {fc.pendingTotalInWalletCurrency.toFixed(2)}
                    </div>
                  </div>
                )}

                {/* 预警状态胶囊 */}
                {fc.isShortage ? (
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EF4444]/92 text-white px-3 py-1 text-[11.5px] font-semibold shadow-sm">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {month}月{fc.firstShortageDay}日不足（缺 {sym}
                    {Math.abs(fc.projectedBalance).toFixed(2)}）
                  </div>
                ) : (
                  <div
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${
                      isDark ? 'bg-white/15 text-emerald-200' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    本月充足
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
