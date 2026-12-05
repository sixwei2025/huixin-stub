import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Bot,
  CalendarDays,
  Download,
  LayoutList,
  Monitor,
  Plus,
  Search,
  Smartphone,
  Upload,
  Wallet as WalletIcon,
  X,
} from 'lucide-react';
import { CalendarView } from './components/CalendarView';
import { FanTicketStage } from './components/FanTicketStage';
import { OverviewSheet } from './components/OverviewSheet';
import { QuickAddModal } from './components/QuickAddModal';
import { ReportView } from './components/ReportView';
import { SubEditorModal } from './components/SubEditorModal';
import { WalletView } from './components/WalletView';
import { BrandIcon } from './components/BrandIcon';
import {
  DEFAULT_RATES,
  INITIAL_WALLETS,
  buildInitialSubscriptions,
} from './data/presets';
import { ActiveTab, CurrencyCode, Subscription, Wallet } from './types';
import {
  buildAmbientGradient,
  computeWalletForecasts,
  getYearMonthKey,
  isSubActiveInMonth,
  toCNY,
} from './utils/billing';

const STORAGE_KEY = 'ai_sub_ticket_state_v1';

interface PersistedState {
  subscriptions: Subscription[];
  wallets: Wallet[];
  rates: Record<CurrencyCode, number>;
  layoutMode: 'desktop' | 'mini';
}

function loadInitialState(today: Date): PersistedState {
  const ym = getYearMonthKey(today.getFullYear(), today.getMonth() + 1);
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (Array.isArray(parsed.subscriptions) && Array.isArray(parsed.wallets)) {
        return {
          subscriptions: parsed.subscriptions,
          wallets: parsed.wallets,
          rates: { ...DEFAULT_RATES, ...(parsed.rates || {}) },
          layoutMode: parsed.layoutMode === 'mini' ? 'mini' : 'desktop',
        };
      }
    }
  } catch {
    // ignore storage read error
  }
  return {
    subscriptions: buildInitialSubscriptions(ym),
    wallets: INITIAL_WALLETS,
    rates: DEFAULT_RATES,
    layoutMode: 'desktop',
  };
}

export default function App() {
  const today = useMemo(() => new Date(), []);
  const [state, setState] = useState<PersistedState>(() => loadInitialState(today));

  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [desktopRightTab, setDesktopRightTab] = useState<'calendar' | 'report' | 'wallet'>('calendar');
  const [activeSubId, setActiveSubId] = useState<string | null>(null);

  const [editorSub, setEditorSub] = useState<Subscription | null | 'new'>(null);
  const [showQuickAI, setShowQuickAI] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // 持久化到 localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota error
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2400);
  };

  // 当前月份生效订阅
  const monthSubs = useMemo(() => {
    return state.subscriptions
      .filter((s) => isSubActiveInMonth(s, year, month))
      .sort((a, b) => a.billingDay - b.billingDay || a.name.localeCompare(b.name));
  }, [state.subscriptions, year, month]);

  // 默认选中离今天最近的一笔待扣订阅（比如 Claude Max 5x）
  useEffect(() => {
    if (monthSubs.length === 0) {
      setActiveSubId(null);
      return;
    }
    if (!activeSubId || !monthSubs.some((s) => s.id === activeSubId)) {
      const todayDate = today.getDate();
      const upcoming = monthSubs.find((s) => s.billingDay >= todayDate) || monthSubs[0];
      setActiveSubId(upcoming.id);
    }
  }, [monthSubs, activeSubId, today]);

  const activeSub = useMemo(
    () => monthSubs.find((s) => s.id === activeSubId) || monthSubs[0] || null,
    [monthSubs, activeSubId]
  );

  // 键盘快捷键：左右翻票根 + Cmd/Ctrl+K 搜索
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowSearch((v) => !v);
        return;
      }
      if (editorSub || showQuickAI || showSearch) return;
      if (monthSubs.length <= 1) return;
      const idx = monthSubs.findIndex((s) => s.id === activeSub?.id);
      if (e.key === 'ArrowLeft') {
        const next = (idx - 1 + monthSubs.length) % monthSubs.length;
        setActiveSubId(monthSubs[next].id);
      } else if (e.key === 'ArrowRight') {
        const next = (idx + 1) % monthSubs.length;
        setActiveSubId(monthSubs[next].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [monthSubs, activeSub, editorSub, showQuickAI, showSearch]);

  // 钱包余额缺口推演
  const walletForecasts = useMemo(
    () =>
      computeWalletForecasts(
        state.wallets,
        state.subscriptions,
        year,
        month,
        state.rates,
        today
      ),
    [state.wallets, state.subscriptions, year, month, state.rates, today]
  );

  // CRUD 操作
  const handleSaveSub = (subData: Omit<Subscription, 'id'>, existingId?: string) => {
    if (existingId) {
      setState((prev) => ({
        ...prev,
        subscriptions: prev.subscriptions.map((s) =>
          s.id === existingId ? { ...subData, id: existingId } : s
        ),
      }));
      showToast(`已更新「${subData.name}」`);
    } else {
      const newId = `sub-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        subscriptions: [...prev.subscriptions, { ...subData, id: newId }],
      }));
      setActiveSubId(newId);
      showToast(`已将「${subData.name}」放入票夹`);
    }
  };

  const handleDeleteSub = (id: string) => {
    setState((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.filter((s) => s.id !== id),
    }));
    showToast('已删除该订阅票根');
  };

  const handleTogglePaid = (subId: string, y: number, m: number) => {
    const ym = getYearMonthKey(y, m);
    setState((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((s) => {
        if (s.id !== subId) return s;
        const exists = s.paidMonths.includes(ym);
        return {
          ...s,
          paidMonths: exists ? s.paidMonths.filter((k) => k !== ym) : [...s.paidMonths, ym],
        };
      }),
    }));
  };

  const handleUpdateWalletBalance = (walletId: string, newBalance: number) => {
    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) => (w.id === walletId ? { ...w, balance: newBalance } : w)),
    }));
    showToast('余额已更新，预警已重新推演');
  };

  const handleAddWallet = (wallet: Omit<Wallet, 'id'>) => {
    setState((prev) => ({
      ...prev,
      wallets: [...prev.wallets, { ...wallet, id: `w-${Date.now()}` }],
    }));
    showToast(`已添加卡片「${wallet.name}」`);
  };

  const handleDeleteWallet = (walletId: string) => {
    setState((prev) => {
      const remaining = prev.wallets.filter((w) => w.id !== walletId);
      const fallbackId = remaining[0]?.id || '';
      return {
        ...prev,
        wallets: remaining,
        subscriptions: prev.subscriptions.map((s) =>
          s.walletId === walletId ? { ...s, walletId: fallbackId } : s
        ),
      };
    });
    showToast('已删除该支付卡片');
  };

  // 导入导出 JSON 备份
  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-sub-ticket-backup-${getYearMonthKey(year, month)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('已导出本地 JSON 备份');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<PersistedState>;
        if (Array.isArray(parsed.subscriptions) && Array.isArray(parsed.wallets)) {
          setState((prev) => ({
            ...prev,
            subscriptions: parsed.subscriptions!,
            wallets: parsed.wallets!,
            rates: { ...DEFAULT_RATES, ...(parsed.rates || {}) },
          }));
          showToast('备份导入成功');
        } else {
          showToast('文件格式不匹配');
        }
      } catch {
        showToast('JSON 解析失败');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const ambientBg = useMemo(
    () => buildAmbientGradient(activeSub?.brandColor || '#C96442'),
    [activeSub?.brandColor]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return state.subscriptions;
    return state.subscriptions.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.planNote || '').toLowerCase().includes(q)
    );
  }, [state.subscriptions, searchQuery]);

  const isMini = state.layoutMode === 'mini';

  return (
    <div className="min-h-screen bg-[#ECEAE6] text-[#1C1B1A] flex flex-col">
      {/* 顶部极简桌面控制栏 */}
      <header className="h-12 px-4 sm:px-6 flex items-center justify-between bg-white/80 backdrop-blur-xl border-b border-black/[0.06] sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-[9px] bg-gradient-to-br from-[#D96846] to-[#B84624] text-white font-bold text-[13px] flex items-center justify-center shadow-sm">
            票
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-[14.5px] font-bold tracking-tight text-[#1C1B1A]">
              AI 订阅票夹
            </span>
            <span className="text-[11px] font-medium text-[#8C8580] hidden sm:inline">
              SubTicket · 专为 AI 大模型与智能体会员打造
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* 快捷搜索 */}
          <button
            type="button"
            onClick={() => setShowSearch(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.04] hover:bg-black/[0.08] px-3 py-1.5 text-[12px] text-[#57534E] transition cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">搜索订阅</span>
            <kbd className="hidden md:inline text-[10px] bg-white px-1.5 py-0.5 rounded text-[#8C8580] border border-black/[0.06]">
              ⌘K
            </kbd>
          </button>

          {/* 桌面全景 / 迷你票夹模式切换 */}
          <div className="hidden lg:flex items-center rounded-full bg-black/[0.045] p-0.5">
            <button
              type="button"
              onClick={() => setState((p) => ({ ...p, layoutMode: 'desktop' }))}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-semibold transition cursor-pointer ${
                !isMini ? 'bg-white text-[#1C1B1A] shadow-xs' : 'text-[#78716C]'
              }`}
            >
              <Monitor className="w-3 h-3" />
              桌面全景
            </button>
            <button
              type="button"
              onClick={() => setState((p) => ({ ...p, layoutMode: 'mini' }))}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-semibold transition cursor-pointer ${
                isMini ? 'bg-white text-[#1C1B1A] shadow-xs' : 'text-[#78716C]'
              }`}
            >
              <Smartphone className="w-3 h-3" />
              迷你票夹
            </button>
          </div>

          {/* 备份导入导出 */}
          <button
            type="button"
            onClick={handleExport}
            title="导出 JSON 备份"
            className="w-8 h-8 rounded-full hover:bg-black/[0.06] flex items-center justify-center text-[#57534E] transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="导入 JSON 备份"
            className="w-8 h-8 rounded-full hover:bg-black/[0.06] flex items-center justify-center text-[#57534E] transition cursor-pointer"
          >
            <Upload className="w-4 h-4" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImport}
          />

          <button
            type="button"
            onClick={() => setEditorSub('new')}
            className="inline-flex items-center gap-1 rounded-full bg-[#1C1B1A] hover:bg-[#32302E] text-white px-3 py-1.5 text-[12px] font-semibold transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">新票根</span>
          </button>
        </div>
      </header>

      {/* 主体：桌面全景双栏 vs 迷你票夹单栏 */}
      <main className="flex-1 flex items-start justify-center p-3 sm:p-5">
        {!isMini ? (
          /* === 桌面全景模式（大屏左右联动，小屏自动退化为单栏） === */
          <div className="w-full max-w-[1160px] grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-5 items-start">
            {/* 左列：沉浸式动态色票夹舞台 + 概览仪表盘（1:1 复刻图1） */}
            <section
              style={{ background: ambientBg }}
              className="rounded-[34px] overflow-hidden shadow-[0_22px_50px_-14px_rgba(24,18,14,0.28)] border border-white/30 transition-[background] duration-500 lg:sticky lg:top-16"
            >
              <FanTicketStage
                subscriptions={monthSubs}
                activeSubId={activeSub?.id ?? null}
                onSelectSub={setActiveSubId}
                onOpenDetail={(sub) => setEditorSub(sub)}
                onOpenAdd={() => setEditorSub('new')}
                onOpenQuickAI={() => setShowQuickAI(true)}
                year={year}
                month={month}
                today={today}
                rates={state.rates}
                wallets={state.wallets}
              />

              <div className="px-3 pb-3">
                <OverviewSheet
                  month={month}
                  year={year}
                  today={today}
                  monthSubs={monthSubs}
                  rates={state.rates}
                  forecasts={walletForecasts}
                  onClickWallet={() => setDesktopRightTab('wallet')}
                  onJumpToCalendar={() => setDesktopRightTab('calendar')}
                />
              </div>
            </section>

            {/* 右列：日历 / 报告 / 钱包多视图面板（1:1 复刻图2 + 报告 + 钱包） */}
            <section className="rounded-[34px] overflow-hidden bg-[#F4F3F1] shadow-[0_18px_42px_-16px_rgba(0,0,0,0.14)] border border-white min-h-[760px] flex flex-col">
              {/* 右侧顶部分段切换栏 */}
              <div className="px-4 py-3 bg-white/85 backdrop-blur-md border-b border-black/[0.05] flex items-center justify-between">
                <div className="flex items-center gap-1 bg-[#F1F0ED] p-1 rounded-full">
                  {(
                    [
                      { key: 'calendar', label: '扣款日历', icon: CalendarDays },
                      { key: 'report', label: '支出报告', icon: BarChart3 },
                      { key: 'wallet', label: '钱包预警', icon: WalletIcon },
                    ] as const
                  ).map(({ key, label, icon: Icon }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setDesktopRightTab(key)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold transition cursor-pointer ${
                        desktopRightTab === key
                          ? 'bg-white text-[#1C1B1A] shadow-xs'
                          : 'text-[#78716C] hover:text-[#1C1B1A]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowQuickAI(true)}
                  className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#C96442] bg-[#FDF0EB] hover:bg-[#FADFD4] px-3 py-1.5 rounded-full transition cursor-pointer"
                >
                  <Bot className="w-3.5 h-3.5" />
                  一句话建票
                </button>
              </div>

              <div className="flex-1">
                {desktopRightTab === 'calendar' && (
                  <CalendarView
                    year={year}
                    month={month}
                    today={today}
                    onChangeMonth={(y, m) => {
                      setYear(y);
                      setMonth(m);
                    }}
                    allSubscriptions={state.subscriptions}
                    wallets={state.wallets}
                    rates={state.rates}
                    onSelectSub={(sub) => {
                      setActiveSubId(sub.id);
                      setEditorSub(sub);
                    }}
                    onTogglePaid={handleTogglePaid}
                  />
                )}
                {desktopRightTab === 'report' && (
                  <ReportView
                    subscriptions={state.subscriptions}
                    rates={state.rates}
                    onSelectSub={(sub) => setEditorSub(sub)}
                  />
                )}
                {desktopRightTab === 'wallet' && (
                  <WalletView
                    month={month}
                    forecasts={walletForecasts}
                    rates={state.rates}
                    onUpdateWalletBalance={handleUpdateWalletBalance}
                    onAddWallet={handleAddWallet}
                    onDeleteWallet={handleDeleteWallet}
                  />
                )}
              </div>
            </section>
          </div>
        ) : (
          /* === 迷你票夹模式（1:1 复刻参考图单手机形态 + 底部悬浮毛玻璃 Dock） === */
          <div className="relative w-full max-w-[420px] h-[calc(100vh-84px)] min-h-[700px] max-h-[840px] rounded-[42px] overflow-hidden shadow-[0_28px_70px_-14px_rgba(20,16,12,0.34)] border-[5px] border-white/85 bg-[#F4F3F1] flex flex-col">
            <div className="flex-1 overflow-y-auto no-scrollbar pb-24">
              {activeTab === 'overview' && (
                <div
                  style={{ background: ambientBg }}
                  className="min-h-full transition-[background] duration-500 pb-4"
                >
                  <FanTicketStage
                    subscriptions={monthSubs}
                    activeSubId={activeSub?.id ?? null}
                    onSelectSub={setActiveSubId}
                    onOpenDetail={(sub) => setEditorSub(sub)}
                    onOpenAdd={() => setEditorSub('new')}
                    onOpenQuickAI={() => setShowQuickAI(true)}
                    year={year}
                    month={month}
                    today={today}
                    rates={state.rates}
                    wallets={state.wallets}
                  />
                  <div className="px-3">
                    <OverviewSheet
                      month={month}
                      year={year}
                      today={today}
                      monthSubs={monthSubs}
                      rates={state.rates}
                      forecasts={walletForecasts}
                      onClickWallet={() => setActiveTab('wallet')}
                      onJumpToCalendar={() => setActiveTab('calendar')}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'calendar' && (
                <CalendarView
                  year={year}
                  month={month}
                  today={today}
                  onChangeMonth={(y, m) => {
                    setYear(y);
                    setMonth(m);
                  }}
                  allSubscriptions={state.subscriptions}
                  wallets={state.wallets}
                  rates={state.rates}
                  onSelectSub={(sub) => setEditorSub(sub)}
                  onTogglePaid={handleTogglePaid}
                />
              )}

              {activeTab === 'report' && (
                <ReportView
                  subscriptions={state.subscriptions}
                  rates={state.rates}
                  onSelectSub={(sub) => setEditorSub(sub)}
                />
              )}

              {activeTab === 'wallet' && (
                <WalletView
                  month={month}
                  forecasts={walletForecasts}
                  rates={state.rates}
                  onUpdateWalletBalance={handleUpdateWalletBalance}
                  onAddWallet={handleAddWallet}
                  onDeleteWallet={handleDeleteWallet}
                />
              )}
            </div>

            {/* 底部悬浮毛玻璃导航 Dock（完全复刻参考图底部胶囊 + 独立圆搜索按钮） */}
            <div className="absolute bottom-3 left-0 right-0 px-4 pointer-events-none flex items-center gap-2.5 justify-center z-30">
              <nav className="pointer-events-auto glass-dock flex-1 rounded-full px-2 py-1.5 flex items-center justify-around">
                {(
                  [
                    { key: 'overview', label: '概览', icon: LayoutList },
                    { key: 'calendar', label: '日历', icon: CalendarDays },
                    { key: 'report', label: '报告', icon: BarChart3 },
                    { key: 'wallet', label: '钱包', icon: WalletIcon },
                  ] as const
                ).map(({ key, label, icon: Icon }) => {
                  const active = activeTab === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveTab(key)}
                      className={`flex flex-col items-center justify-center px-3.5 py-1 rounded-full transition cursor-pointer ${
                        active ? 'bg-[#E5EEFD]/90 text-[#2563EB]' : 'text-[#44403C]'
                      }`}
                    >
                      <Icon className="w-[18px] h-[18px]" />
                      <span className="text-[10px] font-semibold mt-0.5">{label}</span>
                    </button>
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={() => setShowSearch(true)}
                aria-label="搜索订阅"
                className="pointer-events-auto glass-dock w-12 h-12 rounded-full flex items-center justify-center text-[#1C1B1A] hover:scale-105 transition cursor-pointer shrink-0"
              >
                <Search className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* 新增 / 编辑弹窗 */}
      {editorSub && (
        <SubEditorModal
          initialSub={editorSub === 'new' ? null : editorSub}
          wallets={state.wallets}
          year={year}
          month={month}
          today={today}
          onClose={() => setEditorSub(null)}
          onSave={handleSaveSub}
          onDelete={handleDeleteSub}
          onTogglePaid={handleTogglePaid}
        />
      )}

      {/* 一句话智能建票弹窗 */}
      {showQuickAI && (
        <QuickAddModal
          wallets={state.wallets}
          rates={state.rates}
          onClose={() => setShowQuickAI(false)}
          onConfirm={(sub) => handleSaveSub(sub)}
        />
      )}

      {/* 全局搜索弹窗 */}
      {showSearch && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-start justify-center pt-20 p-4"
          onClick={() => setShowSearch(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] rounded-[24px] bg-white shadow-2xl overflow-hidden border border-black/[0.06]"
          >
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-black/[0.06]">
              <Search className="w-4 h-4 text-[#8C8580]" />
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索已订阅的 AI 会员名称或备注..."
                className="flex-1 text-[14px] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowSearch(false)}
                className="p-1 rounded-full hover:bg-black/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4 text-[#78716C]" />
              </button>
            </div>
            <div className="max-h-[340px] overflow-y-auto thin-scrollbar p-2 space-y-1">
              {searchResults.length === 0 ? (
                <div className="py-8 text-center text-[13px] text-[#8C8580]">
                  没有找到匹配的订阅票根
                </div>
              ) : (
                searchResults.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setActiveSubId(s.id);
                      setShowSearch(false);
                      setEditorSub(s);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-[14px] hover:bg-[#F5F4F2] text-left transition cursor-pointer"
                  >
                    <BrandIcon iconKey={s.iconKey} size={34} brandColor={s.brandColor} />
                    <div className="flex-1 min-w-0">
                      <div className="text-[13.5px] font-semibold text-[#1C1B1A] truncate">
                        {s.name}
                      </div>
                      <div className="text-[11.5px] text-[#8C8580]">
                        每月 {s.billingDay} 日扣款 {s.planNote ? `· ${s.planNote}` : ''}
                      </div>
                    </div>
                    <div className="font-num text-[13.5px] font-bold text-[#1C1B1A]">
                      ¥{toCNY(s.price, s.currency, state.rates).toFixed(2)}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* 轻提示 Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#1C1B1A]/92 text-white px-4 py-2 text-[12.5px] font-medium shadow-lg backdrop-blur-md">
          {toast}
        </div>
      )}
    </div>
  );
}
