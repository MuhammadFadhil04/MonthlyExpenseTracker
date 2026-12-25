import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CATEGORIES,
  PLANT_STAGES,
  buildTransactionsCSV,
  computeMonthMetrics,
  computeMonthlyInsights,
  computeSixMonthTrend,
  createDefaultState,
  formatDateHeader,
  formatIDR,
  formatMonthLabel,
  getCurrentMonthISO,
  getInitialMonth,
  getInitialTab,
  getPlantStageIndex,
  getTodayISO,
  loadState,
  saveState,
  shiftMonth,
  validatePayload,
} from './lib/finance';
import { buildSampleData } from './lib/sampleData';
import {
  AlertTriangleIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  CategoryIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  DropletIcon,
  EditIcon,
  EyeIcon,
  EyeOffIcon,
  HomeIcon,
  LeafIcon,
  ListIcon,
  MoonIcon,
  PieChartIcon,
  PlantSVG,
  PlusIcon,
  SearchIcon,
  SparklesIcon,
  SunIcon,
  TableIcon,
  TrashIcon,
  UploadIcon,
  WalletIcon,
  getCategoryColor,
} from './components/Icons';
import { BudgetCard, BudgetModal } from './components/BudgetCard';
import { CategoryDonut } from './components/CategoryDonut';
import { TransactionModal } from './components/TransactionModal';
import { TrendChartCard } from './components/TrendChartCard';

const TABS = [
  { id: 'ringkasan', label: 'Ringkasan', Icon: HomeIcon },
  { id: 'anggaran', label: 'Anggaran', Icon: PieChartIcon },
  { id: 'riwayat', label: 'Riwayat', Icon: ListIcon },
];

const COLOR_SCHEME_KEY = 'grow_expense_color_scheme';

function getSystemScheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getEffectiveScheme() {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const content = meta?.getAttribute('content');
  if (content === 'light' || content === 'dark') return content;
  return getSystemScheme();
}

export default function App() {
  const [data, setData] = useState(() => loadState());
  const [activeMonth, setActiveMonth] = useState(() => getInitialMonth());
  const [activeTab, setActiveTab] = useState(() => getInitialTab());

  const [privacyMode, setPrivacyMode] = useState(false);

  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterAccount, setFilterAccount] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);

  const [plantAnim, setPlantAnim] = useState({ watering: false, growing: false });
  const [toasts, setToasts] = useState([]);
  const [dataMenuOpen, setDataMenuOpen] = useState(false);

  const importInputRef = useRef(null);
  const plantTimerRef = useRef(null);
  const toastTimersRef = useRef(new Map());
  const tabButtonRefs = useRef({});
  const dataMenuRef = useRef(null);
  const panelRef = useRef(null);

  const maskValue = (val) => (privacyMode ? 'Rp ••••••' : formatIDR(val));

  // Sync theme override across tabs
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== COLOR_SCHEME_KEY) return;
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (!meta) return;
      meta.content = event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : 'light dark';
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const handleToggleTheme = () => {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (!meta) return;
    const current = getEffectiveScheme();
    const target = current === 'dark' ? 'light' : 'dark';
    const system = getSystemScheme();
    try {
      if (target === system) {
        localStorage.removeItem(COLOR_SCHEME_KEY);
        meta.content = 'light dark';
      } else {
        localStorage.setItem(COLOR_SCHEME_KEY, target);
        meta.content = target;
      }
    } catch {
      meta.content = target;
    }
    pushToast(target === 'dark' ? 'Mode Midnight Velvet aktif.' : 'Mode Warm Ivory aktif.');
  };

  // View-transition tab switching with focus routing
  const switchTab = (nextTabId) => {
    if (nextTabId === activeTab) return;
    if (document.startViewTransition) {
      const transition = document.startViewTransition(() => {
        setActiveTab(nextTabId);
      });
      transition.finished.finally(() => {
        panelRef.current?.focus({ preventScroll: true });
      });
    } else {
      setActiveTab(nextTabId);
      requestAnimationFrame(() => panelRef.current?.focus({ preventScroll: true }));
    }
  };

  useEffect(() => {
    if (!dataMenuOpen) return undefined;
    const onPointerDown = (event) => {
      if (dataMenuRef.current && !dataMenuRef.current.contains(event.target)) {
        setDataMenuOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setDataMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [dataMenuOpen]);

  const handleTabKeyDown = (event, currentIdx) => {
    let nextIdx = null;
    if (event.key === 'ArrowRight') nextIdx = (currentIdx + 1) % TABS.length;
    else if (event.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + TABS.length) % TABS.length;
    else if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = TABS.length - 1;
    if (nextIdx === null) return;
    event.preventDefault();
    const nextTabId = TABS[nextIdx].id;
    switchTab(nextTabId);
    tabButtonRefs.current[nextTabId]?.focus();
  };

  useEffect(() => {
    if (!saveState(data)) {
      pushToast('Gagal menyimpan ke penyimpanan lokal browser.', { isError: true });
    }
  }, [data]);

  useEffect(() => {
    const targetHash = `#/${activeMonth}/${activeTab}`;
    if (window.location.hash !== targetHash) {
      history.replaceState(null, '', targetHash);
    }
  }, [activeMonth, activeTab]);

  useEffect(() => () => {
    if (plantTimerRef.current) clearTimeout(plantTimerRef.current);
    for (const timer of toastTimersRef.current.values()) {
      clearTimeout(timer);
    }
    toastTimersRef.current.clear();
  }, []);

  const dismissToast = (id) => {
    const timer = toastTimersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const pushToast = (message, options = {}) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const duration = Number.isFinite(options.duration) ? options.duration : 3200;
    const item = {
      id,
      message,
      isError: Boolean(options.isError),
      actionLabel: options.actionLabel || null,
      onAction: options.onAction || null,
    };
    setToasts((prev) => [...prev.slice(-2), item]);
    const timer = setTimeout(() => dismissToast(id), duration);
    toastTimersRef.current.set(id, timer);
  };

  const triggerPlantAnimation = (isLevelUp) => {
    if (plantTimerRef.current) clearTimeout(plantTimerRef.current);
    setPlantAnim({ watering: false, growing: false });
    requestAnimationFrame(() => {
      setPlantAnim({ watering: true, growing: isLevelUp });
      plantTimerRef.current = setTimeout(() => {
        setPlantAnim({ watering: false, growing: false });
      }, 1000);
    });
  };

  const monthTransactions = useMemo(
    () => data.transactions.filter((tx) => tx.date.startsWith(activeMonth)),
    [data.transactions, activeMonth]
  );

  const metrics = useMemo(
    () => computeMonthMetrics(monthTransactions, data.accounts, data.monthlyBudget, data.categoryBudgets),
    [monthTransactions, data.accounts, data.monthlyBudget, data.categoryBudgets]
  );

  const sixMonthTrend = useMemo(
    () => computeSixMonthTrend(data.transactions, activeMonth),
    [data.transactions, activeMonth]
  );

  const insights = useMemo(
    () => computeMonthlyInsights(data.transactions, activeMonth, metrics),
    [data.transactions, activeMonth, metrics]
  );

  const recentTransactions = useMemo(
    () =>
      [...monthTransactions]
        .sort((a, b) => (a.date !== b.date ? b.date.localeCompare(a.date) : b.id.localeCompare(a.id)))
        .slice(0, 5),
    [monthTransactions]
  );

  const categoryOptions = useMemo(() => {
    const set = new Set([
      ...CATEGORIES.expense,
      ...CATEGORIES.income,
      ...monthTransactions.map((tx) => tx.category),
    ]);
    return Array.from(set).sort();
  }, [monthTransactions]);

  const accountOptions = useMemo(() => {
    const set = new Set([...data.accounts, ...monthTransactions.map((tx) => tx.account)]);
    return Array.from(set);
  }, [data.accounts, monthTransactions]);

  const groupedTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = monthTransactions.filter((tx) => {
      if (filterType !== 'all' && tx.type !== filterType) return false;
      if (filterCategory !== 'all' && tx.category !== filterCategory) return false;
      if (filterAccount !== 'all' && tx.account !== filterAccount) return false;
      if (q) {
        const hay = `${tx.note || ''} ${tx.category} ${tx.account}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.id.localeCompare(a.id);
    });

    const groups = [];
    const map = new Map();
    for (const tx of sorted) {
      if (!map.has(tx.date)) {
        const groupObj = { date: tx.date, items: [], income: 0, expense: 0 };
        map.set(tx.date, groupObj);
        groups.push(groupObj);
      }
      const g = map.get(tx.date);
      g.items.push(tx);
      if (tx.type === 'income') g.income += tx.amount;
      else g.expense += tx.amount;
    }
    return groups;
  }, [monthTransactions, filterType, filterCategory, filterAccount, searchQuery]);

  const hasActiveFilter =
    filterType !== 'all' || filterCategory !== 'all' || filterAccount !== 'all' || searchQuery.trim() !== '';

  const points = data.transactions.length;
  const stageIdx = getPlantStageIndex(points);
  const stage = PLANT_STAGES[stageIdx];
  const plantPct =
    stage.nextTarget !== null
      ? Math.max(0, Math.min(100, Math.round(((points - stage.minPoints) / (stage.nextTarget - stage.minPoints)) * 100)))
      : 100;

  // Ratio bar for income vs expense
  const totalFlow = metrics.income + metrics.expense;
  const incomeSharePct = totalFlow > 0 ? Math.round((metrics.income / totalFlow) * 100) : 50;

  const handleSaveTransaction = (payload) => {
    if (payload.id) {
      setData((prev) => ({
        ...prev,
        transactions: prev.transactions.map((tx) => (tx.id === payload.id ? payload : tx)),
      }));
      setActiveMonth(payload.date.slice(0, 7));
      pushToast('Transaksi berhasil diperbarui.');
      return;
    }

    const prevStageIdx = getPlantStageIndex(data.transactions.length);
    const newTx = {
      ...payload,
      id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    };
    const nextCount = data.transactions.length + 1;
    const nextStageIdx = getPlantStageIndex(nextCount);
    const leveledUp = nextStageIdx > prevStageIdx;

    setData((prev) => ({
      ...prev,
      plant: { points: nextCount },
      transactions: [...prev.transactions, newTx],
    }));
    setActiveMonth(newTx.date.slice(0, 7));
    triggerPlantAnimation(leveledUp);

    if (leveledUp) {
      pushToast(`Selamat! Tanamanmu tumbuh ke tahap ${PLANT_STAGES[nextStageIdx].name}.`);
    } else {
      pushToast('Transaksi tersimpan & tanaman disiram.');
    }
  };

  const handleDeleteTransaction = (txId) => {
    const idx = data.transactions.findIndex((tx) => tx.id === txId);
    if (idx === -1) return;
    const removedTx = data.transactions[idx];

    setData((prev) => {
      const nextTx = prev.transactions.filter((tx) => tx.id !== txId);
      return {
        ...prev,
        plant: { points: nextTx.length },
        transactions: nextTx,
      };
    });

    pushToast('Transaksi dihapus.', {
      actionLabel: 'Urungkan',
      duration: 5000,
      onAction: () => {
        setData((prev) => {
          if (prev.transactions.some((tx) => tx.id === removedTx.id)) return prev;
          const nextTx = [...prev.transactions];
          nextTx.splice(Math.min(idx, nextTx.length), 0, removedTx);
          return {
            ...prev,
            plant: { points: nextTx.length },
            transactions: nextTx,
          };
        });
        pushToast('Transaksi dikembalikan.');
      },
    });
  };

  const handleSaveBudgets = (monthlyBudget, categoryBudgets) => {
    setData((prev) => ({
      ...prev,
      monthlyBudget,
      categoryBudgets,
    }));
    pushToast('Pengaturan anggaran disimpan.');
  };

  const handleLoadSampleData = () => {
    const sample = buildSampleData(activeMonth);
    setData(sample);
    triggerPlantAnimation(true);
    pushToast(`Data contoh dimuat (${sample.transactions.length} transaksi).`);
  };

  const handleResetAllData = () => {
    const prevData = data;
    setData(createDefaultState());
    pushToast('Semua data dikosongkan.', {
      actionLabel: 'Urungkan',
      duration: 5500,
      onAction: () => {
        setData(prevData);
        pushToast('Data sebelumnya dipulihkan.');
      },
    });
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `monthly-expense-tracker-${getTodayISO()}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    pushToast('Data berhasil diekspor ke JSON.');
  };

  const handleExportCSV = () => {
    if (monthTransactions.length === 0) {
      pushToast(`Belum ada transaksi di ${formatMonthLabel(activeMonth)} untuk diekspor.`, { isError: true });
      return;
    }
    const csv = buildTransactionsCSV(monthTransactions);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `transaksi-${activeMonth}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    pushToast(`CSV ${formatMonthLabel(activeMonth)} diunduh.`);
  };

  const handleImportJSON = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const validated = validatePayload(parsed);
        if (!validated.ok) {
          pushToast(validated.error, { isError: true });
          return;
        }
        setData(validated.data);
        triggerPlantAnimation(true);
        pushToast(`Berhasil mengimpor ${validated.data.transactions.length} transaksi.`);
      } catch {
        pushToast('File bukan JSON yang valid.', { isError: true });
      }
    };
    reader.onerror = () => pushToast('Gagal membaca file JSON.', { isError: true });
    reader.readAsText(file);
  };

  const openAddModal = () => {
    setEditingTx(null);
    setTxModalOpen(true);
  };

  const openEditModal = (tx) => {
    setEditingTx(tx);
    setTxModalOpen(true);
  };

  const resetFilters = () => {
    setFilterType('all');
    setFilterCategory('all');
    setFilterAccount('all');
    setSearchQuery('');
  };

  const monthLabel = formatMonthLabel(activeMonth);
  const isCurrentMonth = activeMonth === getCurrentMonthISO();

  const alertBanner = metrics.alerts.length > 0 && (
    <section
      role="status"
      aria-label="Peringatan anggaran"
      className="flex flex-col gap-1.5 rounded-2xl border border-[var(--color-warning)]/60 bg-[var(--color-warning-soft)] px-4 py-3.5 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[0.875rem] font-semibold text-[var(--color-warning-text)]">
          <AlertTriangleIcon />
          <span>Peringatan Anggaran ({metrics.alerts.length})</span>
        </div>
        {activeTab !== 'anggaran' && (
          <button
            type="button"
            onClick={() => switchTab('anggaran')}
            className="min-h-[36px] rounded-lg px-3 text-[0.8125rem] font-semibold text-[var(--color-gold)] hover:bg-[var(--color-gold-soft)]"
          >
            Kelola Anggaran
          </button>
        )}
      </div>
      <ul className="m-0 list-disc pl-5 text-[0.8125rem] text-[var(--text-primary)]">
        {metrics.alerts.map((alert) => (
          <li key={alert.id} className="tabular-nums">
            <span className={alert.level === 'exceeded' ? 'font-semibold text-[var(--color-expense-text)]' : ''}>
              {alert.message}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-[var(--border-on-maroon)] bg-[var(--bg-chrome)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-[var(--color-gold-on-maroon)] ring-1 ring-white/[0.14]">
                <LeafIcon size={18} />
              </span>
              <h1 className="font-display m-0 whitespace-nowrap text-[1.05rem] font-semibold tracking-[-0.015em] text-[var(--text-on-maroon)] sm:text-[1.25rem]">
                <span className="sm:hidden">Expense Tracker</span>
                <span className="hidden sm:inline">Monthly Expense Tracker</span>
              </h1>
            </div>

            <nav className="hidden items-center gap-1 lg:flex" role="tablist" aria-label="Navigasi utama">
              {TABS.map(({ id, label }, idx) => {
                const selected = activeTab === id;
                return (
                  <button
                    key={id}
                    ref={(el) => {
                      tabButtonRefs.current[id] = el;
                    }}
                    id={`tab-${id}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`panel-${id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => switchTab(id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`relative rounded-lg px-3.5 py-2 text-[0.875rem] transition-colors ${
                      selected
                        ? 'font-semibold text-[var(--color-gold-on-maroon)]'
                        : 'font-medium text-[var(--text-on-maroon-muted)] hover:bg-white/[0.06] hover:text-[var(--text-on-maroon)]'
                    }`}
                  >
                    {label}
                    {selected && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-[var(--color-gold-on-maroon)]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Privacy Mask Toggle */}
            <button
              type="button"
              id="privacy-toggle-btn"
              onClick={() => setPrivacyMode((p) => !p)}
              aria-pressed={privacyMode}
              aria-label={privacyMode ? 'Tampilkan nominal uang' : 'Sembunyikan nominal uang'}
              title={privacyMode ? 'Tampilkan nominal' : 'Mode Privasi'}
              className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl text-[var(--text-on-maroon-muted)] transition-colors hover:bg-white/[0.1] hover:text-[var(--text-on-maroon)]"
            >
              {privacyMode ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
            </button>

            {/* Theme Toggle (Pure CSS icon switching via meta[name=color-scheme]) */}
            <button
              type="button"
              id="theme-toggle-btn"
              onClick={handleToggleTheme}
              aria-label="Ganti tema tampilan"
              title="Ganti tema Light / Dark"
              className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl text-[var(--text-on-maroon-muted)] transition-colors hover:bg-white/[0.1] hover:text-[var(--text-on-maroon)]"
            >
              <span className="theme-icon-to-dark">
                <MoonIcon size={17} />
              </span>
              <span className="theme-icon-to-light">
                <SunIcon size={17} />
              </span>
            </button>

            {/* Mobile Data Menu */}
            <div ref={dataMenuRef} className="relative lg:hidden">
              <button
                type="button"
                id="mobile-data-menu-btn"
                aria-haspopup="menu"
                aria-expanded={dataMenuOpen}
                onClick={() => setDataMenuOpen((open) => !open)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--color-ivory-btn-bg)] px-3 text-[0.8125rem] font-semibold text-[var(--color-ivory-btn-text)] shadow-sm hover:bg-[var(--color-ivory-btn-hover)]"
              >
                <DownloadIcon />
                <span>Data</span>
              </button>

              {dataMenuOpen && (
                <div
                  role="menu"
                  aria-label="Opsi data dan cadangan"
                  className="absolute right-0 z-40 mt-2 flex w-52 flex-col gap-1 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5 shadow-[var(--shadow-float)]"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setDataMenuOpen(false);
                      handleLoadSampleData();
                    }}
                    className="inline-flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3 text-left text-[0.875rem] font-medium text-[var(--color-gold)] hover:bg-[var(--color-gold-soft)]"
                  >
                    <SparklesIcon size={16} />
                    <span>Muat Data Contoh</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setDataMenuOpen(false);
                      handleExportJSON();
                    }}
                    className="inline-flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3 text-left text-[0.875rem] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    <DownloadIcon />
                    <span>Ekspor JSON</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setDataMenuOpen(false);
                      handleExportCSV();
                    }}
                    className="inline-flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3 text-left text-[0.875rem] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    <TableIcon />
                    <span>Ekspor CSV</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setDataMenuOpen(false);
                      importInputRef.current?.click();
                    }}
                    className="inline-flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3 text-left text-[0.875rem] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    <UploadIcon />
                    <span>Impor JSON</span>
                  </button>
                  {data.transactions.length > 0 && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setDataMenuOpen(false);
                        handleResetAllData();
                      }}
                      className="inline-flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3 text-left text-[0.875rem] font-medium text-[var(--color-expense-text)] hover:bg-[var(--color-expense-soft)]"
                    >
                      <TrashIcon />
                      <span>Kosongkan Data</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Desktop Primary CTA */}
            <button
              type="button"
              id="desktop-add-btn"
              onClick={openAddModal}
              className="motion-press hidden min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-[var(--color-ivory-btn-bg)] px-4 text-[0.875rem] font-semibold text-[var(--color-ivory-btn-text)] shadow-sm transition-all hover:bg-[var(--color-ivory-btn-hover)] active:scale-[0.98] lg:inline-flex"
            >
              <PlusIcon size={16} />
              <span>Catat Transaksi</span>
            </button>
          </div>
        </div>

        {/* Sub-bar: Month Navigator & Desktop Data Tools */}
        <div className="border-t border-[var(--border-on-maroon)] bg-[var(--bg-subbar)]">
          <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6 lg:py-2">
            <nav className="flex w-full items-center justify-between gap-1 lg:w-auto lg:justify-start" aria-label="Pilih bulan">
              <button
                type="button"
                id="prev-month-btn"
                onClick={() => setActiveMonth((m) => shiftMonth(m, -1))}
                aria-label="Bulan sebelumnya"
                title="Bulan sebelumnya"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[var(--text-on-maroon-muted)] hover:bg-white/[0.1] hover:text-[var(--text-on-maroon)] lg:min-h-[32px] lg:min-w-[32px]"
              >
                <ChevronLeftIcon />
              </button>
              <div className="flex items-center gap-2">
                <span id="current-month-label" className="min-w-[132px] px-1.5 text-center text-[0.875rem] font-semibold text-[var(--text-on-maroon)] tabular-nums">
                  {monthLabel}
                </span>
                {!isCurrentMonth && (
                  <button
                    type="button"
                    onClick={() => setActiveMonth(getCurrentMonthISO())}
                    className="min-h-[36px] rounded-lg px-2.5 text-[0.8125rem] font-semibold text-[var(--color-gold-on-maroon)] hover:bg-white/[0.1] lg:min-h-[30px]"
                  >
                    Bulan Ini
                  </button>
                )}
              </div>
              <button
                type="button"
                id="next-month-btn"
                onClick={() => setActiveMonth((m) => shiftMonth(m, 1))}
                aria-label="Bulan berikutnya"
                title="Bulan berikutnya"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[var(--text-on-maroon-muted)] hover:bg-white/[0.1] hover:text-[var(--text-on-maroon)] lg:min-h-[32px] lg:min-w-[32px]"
              >
                <ChevronRightIcon />
              </button>
            </nav>

            <div className="hidden items-center gap-1.5 lg:inline-flex">
              <button
                type="button"
                id="load-sample-btn"
                onClick={handleLoadSampleData}
                title="Muat transaksi contoh untuk melihat fitur lengkap"
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-white/[0.14] bg-white/[0.08] px-2.5 text-[0.78rem] font-medium text-[var(--color-gold-on-maroon)] transition-colors hover:bg-white/[0.14]"
              >
                <SparklesIcon size={14} />
                <span>Data Contoh</span>
              </button>
              <span className="mx-0.5 h-4 w-px bg-white/[0.16]" aria-hidden="true" />
              <button
                type="button"
                onClick={handleExportJSON}
                title="Ekspor cadangan data JSON"
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2.5 text-[0.78rem] font-medium text-[var(--text-on-maroon-muted)] transition-colors hover:bg-white/[0.1] hover:text-[var(--text-on-maroon)]"
              >
                <DownloadIcon />
                <span>JSON</span>
              </button>
              <button
                type="button"
                onClick={handleExportCSV}
                title="Ekspor transaksi bulan aktif ke CSV"
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2.5 text-[0.78rem] font-medium text-[var(--text-on-maroon-muted)] transition-colors hover:bg-white/[0.1] hover:text-[var(--text-on-maroon)]"
              >
                <TableIcon />
                <span>CSV</span>
              </button>
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                title="Impor data JSON"
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2.5 text-[0.78rem] font-medium text-[var(--text-on-maroon-muted)] transition-colors hover:bg-white/[0.1] hover:text-[var(--text-on-maroon)]"
              >
                <UploadIcon />
                <span>Impor</span>
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportJSON}
                hidden
              />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1180px] flex-col gap-5 px-4 pt-5 pb-32 sm:px-6 lg:pt-6 lg:pb-14">
        <div
          ref={panelRef}
          tabIndex={-1}
          role="tabpanel"
          id={`panel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
          className="active-panel-vt flex flex-col gap-5 outline-none"
        >
          {activeTab === 'ringkasan' && (
            <>
              {/* Hero Financial Pulse Card */}
              <section
                aria-label="Ringkasan keuangan bulanan"
                className="ledger-card panel-enter overflow-hidden"
              >
                <div className="grid grid-cols-1 divide-y divide-[var(--border-subtle)] lg:grid-cols-[1.3fr_1fr] lg:divide-x lg:divide-y-0">
                  <div className="flex flex-col justify-between gap-4 p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[0.8125rem] font-medium text-[var(--text-secondary)]">
                        Sisa Saldo · {monthLabel}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[0.72rem] font-semibold ${
                          metrics.balance > 0
                            ? 'bg-[var(--color-income-soft)] text-[var(--color-income-text)]'
                            : metrics.balance < 0
                              ? 'bg-[var(--color-expense-soft)] text-[var(--color-expense-text)]'
                              : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {metrics.balance > 0 ? 'Arus Kas Surplus' : metrics.balance < 0 ? 'Arus Kas Defisit' : 'Seimbang'}
                      </span>
                    </div>

                    <div>
                      <p
                        id="summary-balance-value"
                        className={`font-display m-0 text-[2.35rem] leading-[1.08] font-medium tracking-[-0.025em] tabular-nums sm:text-[2.75rem] ${
                          metrics.balance > 0
                            ? 'text-[var(--color-income-text)]'
                            : metrics.balance < 0
                              ? 'text-[var(--color-expense-text)]'
                              : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {maskValue(metrics.balance)}
                      </p>

                      {/* Cashflow Proportion Bar */}
                      <div className="mt-3 flex flex-col gap-1.5">
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]" aria-hidden="true">
                          <div className="flex h-full w-full">
                            <div
                              className="h-full bg-[var(--color-income)] transition-[width] duration-500"
                              style={{ width: `${totalFlow > 0 ? incomeSharePct : 0}%` }}
                            />
                            <div
                              className="h-full bg-[var(--color-expense)] transition-[width] duration-500"
                              style={{ width: `${totalFlow > 0 ? 100 - incomeSharePct : 0}%` }}
                            />
                          </div>
                        </div>
                        <div className="flex justify-between text-[0.72rem] font-medium text-[var(--text-secondary)] tabular-nums">
                          <span>{totalFlow > 0 ? `${incomeSharePct}% pemasukan` : 'Belum ada arus kas bulan ini'}</span>
                          <span>{totalFlow > 0 ? `${100 - incomeSharePct}% pengeluaran` : ''}</span>
                        </div>
                      </div>
                    </div>

                    {/* Wallet Chips */}
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" aria-label="Arus kas per dompet bulan aktif">
                      {metrics.walletBalances.map((w) => (
                        <div
                          key={w.account}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/65 px-3 py-2 sm:flex-col sm:items-start sm:gap-0.5"
                        >
                          <span className="inline-flex items-center gap-1.5 text-[0.72rem] font-medium text-[var(--text-secondary)]">
                            <WalletIcon size={13} />
                            <span>{w.account}</span>
                          </span>
                          <strong
                            className={`text-[0.875rem] font-semibold tabular-nums ${
                              w.balance > 0
                                ? 'text-[var(--color-income-text)]'
                                : w.balance < 0
                                  ? 'text-[var(--color-expense-text)]'
                                  : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {maskValue(w.balance)}
                          </strong>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Income & Expense Tiles */}
                  <div className="grid grid-cols-2 divide-x divide-[var(--border-subtle)]">
                    <div className="flex flex-col justify-center gap-2 p-4 sm:p-6">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-income-soft)] text-[var(--color-income-text)]" aria-hidden="true">
                        <ArrowUpIcon size={18} />
                      </span>
                      <span className="text-[0.8125rem] font-medium text-[var(--text-secondary)]">Total Pemasukan</span>
                      <p id="summary-income-value" className="font-display m-0 text-[1.3rem] font-medium tracking-[-0.02em] text-[var(--color-income-text)] tabular-nums sm:text-[1.8rem]">
                        {maskValue(metrics.income)}
                      </p>
                      <span className="text-[0.72rem] text-[var(--text-muted)] tabular-nums">
                        {monthTransactions.filter((t) => t.type === 'income').length} transaksi
                      </span>
                    </div>

                    <div className="flex flex-col justify-center gap-2 p-4 sm:p-6">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-expense-soft)] text-[var(--color-expense-text)]" aria-hidden="true">
                        <ArrowDownIcon size={18} />
                      </span>
                      <span className="text-[0.8125rem] font-medium text-[var(--text-secondary)]">Total Pengeluaran</span>
                      <p id="summary-expense-value" className="font-display m-0 text-[1.3rem] font-medium tracking-[-0.02em] text-[var(--color-expense-text)] tabular-nums sm:text-[1.8rem]">
                        {maskValue(metrics.expense)}
                      </p>
                      <span className="text-[0.72rem] text-[var(--text-muted)] tabular-nums">
                        {monthTransactions.filter((t) => t.type === 'expense').length} transaksi
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {alertBanner}

              <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
                {/* Left Column: Botanical Plant Gamification + Compact Category Donut */}
                <div className="flex flex-col gap-5">
                  <section
                    className="ledger-card ledger-card-interactive panel-enter stagger-1 p-5 sm:p-6"
                    aria-labelledby="plant-heading"
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <h2 id="plant-heading" className="font-display m-0 whitespace-nowrap text-[1.2rem] font-medium tracking-[-0.015em]">
                        Tanaman Keuangan
                      </h2>
                      <span
                        id="plant-stage-badge"
                        className="shrink-0 whitespace-nowrap rounded-full bg-[var(--color-income-soft)] px-2.5 py-0.5 text-[0.72rem] font-semibold text-[var(--color-income-text)] tabular-nums"
                      >
                        Tahap {stageIdx + 1}/5
                      </span>
                    </div>

                    <button
                      type="button"
                      id="plant-stage-visual"
                      onClick={() => {
                        triggerPlantAnimation(true);
                        pushToast(`Tanamanmu berada di tahap ${stage.name} (${points} poin).`);
                      }}
                      aria-label="Visual tanaman interaktif, klik untuk menyiram dan menyapa tanaman"
                      className={`motion-press group relative mb-3.5 flex min-h-[208px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 p-3 transition-all hover:border-[var(--color-gold)]/45 active:scale-[0.985] ${
                        plantAnim.watering ? 'is-watering' : ''
                      } ${plantAnim.growing ? 'is-growing' : ''}`}
                    >
                      <PlantSVG stageIndex={stageIdx} />
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface)]/90 px-2.5 py-0.5 text-[0.6875rem] font-medium text-[var(--text-secondary)] opacity-85 transition-opacity group-hover:opacity-100">
                        <DropletIcon size={11} />
                        <span>Klik untuk menyiram</span>
                      </span>
                    </button>

                    <p className="m-0 mb-3.5 text-[0.875rem] leading-relaxed text-[var(--text-secondary)]">{stage.desc}</p>

                    <div className="mb-4 flex flex-col gap-1.5">
                      <div className="flex justify-between gap-2 text-[0.78rem] text-[var(--text-secondary)] tabular-nums">
                        <span id="plant-points-label" className="font-semibold text-[var(--text-primary)]">
                          {points} transaksi tercatat
                        </span>
                        <span id="plant-progress-text">
                          {stage.nextTarget !== null ? `${points} / ${stage.nextTarget} menuju ${stage.nextName}` : 'Tahap Maksimal'}
                        </span>
                      </div>
                      <div
                        id="plant-progress-bar"
                        role="progressbar"
                        aria-label="Progres pertumbuhan tanaman"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={plantPct}
                        className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]"
                      >
                        <div
                          className="progress-bar-fill h-full rounded-full bg-[var(--color-income)] transition-[width] duration-500"
                          style={{ width: `${plantPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Connected Stage Stepper */}
                    <ol className="m-0 grid list-none grid-cols-5 gap-1 border-t border-[var(--border-subtle)] p-0 pt-3.5" aria-label="Tahapan pertumbuhan tanaman">
                      {['Benih', 'Tunas', 'Muda', 'Berbunga', 'Berbuah'].map((label, idx) => {
                        const isActive = idx === stageIdx;
                        const isReached = idx < stageIdx;
                        return (
                          <li key={label} className="flex flex-col items-center gap-1 text-center">
                            <span
                              className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[0.6875rem] font-bold transition-colors ${
                                isActive
                                  ? 'bg-[var(--color-gold)] text-[var(--text-on-accent)] ring-4 ring-[var(--color-gold-soft)]'
                                  : isReached
                                    ? 'bg-[var(--color-income)] text-white'
                                    : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                              }`}
                            >
                              {isReached ? <CheckIcon size={12} /> : idx + 1}
                            </span>
                            <span
                              className={`text-[0.6875rem] ${
                                isActive
                                  ? 'font-semibold text-[var(--color-gold)]'
                                  : isReached
                                    ? 'font-medium text-[var(--color-income-text)]'
                                    : 'text-[var(--text-muted)]'
                              }`}
                            >
                              {label}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  </section>

                  {/* Compact Expense Mix Card */}
                  {metrics.expense > 0 && (
                    <section className="ledger-card panel-enter stagger-2 p-5 sm:p-6" aria-labelledby="mix-heading">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <h2 id="mix-heading" className="font-display m-0 text-[1.15rem] font-medium tracking-[-0.015em]">
                          Porsi Pengeluaran
                        </h2>
                        <button
                          type="button"
                          onClick={() => switchTab('anggaran')}
                          className="min-h-[34px] rounded-lg px-2.5 text-[0.78rem] font-semibold text-[var(--color-gold)] hover:bg-[var(--color-gold-soft)]"
                        >
                          Detail
                        </button>
                      </div>
                      <CategoryDonut
                        categoryRows={metrics.categoryRows}
                        totalExpense={metrics.expense}
                        privacyMode={privacyMode}
                        compact
                      />
                    </section>
                  )}
                </div>

                {/* Right Column: Trend Chart + Recent Transactions */}
                <div className="flex min-w-0 flex-col gap-5">
                  <div className="panel-enter stagger-2">
                    <TrendChartCard
                      transactions={data.transactions}
                      trend={sixMonthTrend}
                      insights={insights}
                      activeMonth={activeMonth}
                      onSelectMonth={(m) => setActiveMonth(m)}
                      privacyMode={privacyMode}
                    />
                  </div>

                  <section className="ledger-card panel-enter stagger-3 p-5 sm:p-6" aria-labelledby="recent-heading">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <h2 id="recent-heading" className="font-display m-0 text-[1.25rem] font-medium tracking-[-0.015em]">
                        Transaksi Terbaru
                      </h2>
                      <button
                        type="button"
                        onClick={() => switchTab('riwayat')}
                        className="min-h-[38px] rounded-lg px-3 text-[0.8125rem] font-semibold text-[var(--color-gold)] hover:bg-[var(--color-gold-soft)]"
                      >
                        Lihat Semua
                      </button>
                    </div>

                    {recentTransactions.length === 0 ? (
                      <div className="flex flex-col items-center gap-3 rounded-2xl bg-[var(--bg-subtle)]/75 px-5 py-8 text-center">
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-surface)] text-[var(--color-gold)] shadow-xs">
                          <LeafIcon size={24} />
                        </span>
                        <div className="flex flex-col gap-1">
                          <p className="m-0 text-[0.95rem] font-semibold text-[var(--text-primary)]">
                            Belum ada transaksi di {monthLabel}
                          </p>
                          <p className="m-0 max-w-[38ch] text-[0.8125rem] text-[var(--text-secondary)]">
                            Catat transaksi pertamamu atau muat data contoh untuk langsung melihat grafik tren dan anggaran interaktif.
                          </p>
                        </div>
                        <div className="flex flex-wrap justify-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={openAddModal}
                            className="motion-press inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--color-accent)] px-4 text-[0.8125rem] font-semibold text-[var(--text-on-accent)] hover:bg-[var(--color-accent-hover)] active:scale-[0.98]"
                          >
                            <PlusIcon size={15} />
                            <span>Catat Transaksi</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleLoadSampleData}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-[0.8125rem] font-semibold text-[var(--color-gold)] hover:bg-[var(--color-gold-soft)]"
                          >
                            <SparklesIcon size={14} />
                            <span>Muat Data Contoh</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <ul className="m-0 flex list-none flex-col divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] p-0">
                        {recentTransactions.map((tx) => {
                          const catColor = getCategoryColor(tx.category);
                          return (
                            <li
                              key={tx.id}
                              className="flex items-center justify-between gap-3 rounded-lg px-1 py-3 transition-colors hover:bg-[var(--bg-row-hover)]"
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <span
                                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                                  style={{
                                    backgroundColor: `${catColor}1A`,
                                    color: catColor,
                                  }}
                                  aria-hidden="true"
                                >
                                  <CategoryIcon category={tx.category} size={18} />
                                </span>
                                <div className="min-w-0">
                                  <span className="block truncate text-[0.9375rem] font-medium text-[var(--text-primary)]">
                                    {tx.note || tx.category}
                                  </span>
                                  <span className="block truncate text-[0.78rem] text-[var(--text-secondary)] tabular-nums">
                                    {tx.category} · {tx.date} · {tx.account}
                                  </span>
                                </div>
                              </div>
                              <span
                                className={`shrink-0 text-[0.9375rem] font-semibold tabular-nums ${
                                  tx.type === 'income' ? 'text-[var(--color-income-text)]' : 'text-[var(--color-expense-text)]'
                                }`}
                              >
                                {tx.type === 'income' ? '+' : '-'}
                                {maskValue(tx.amount)}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </section>
                </div>
              </div>
            </>
          )}

          {activeTab === 'anggaran' && (
            <div className="panel-enter flex flex-col gap-5">
              {alertBanner}
              <BudgetCard
                metrics={metrics}
                onOpenBudgetModal={() => setBudgetModalOpen(true)}
                privacyMode={privacyMode}
              />
            </div>
          )}

          {activeTab === 'riwayat' && (
            <section className="ledger-card panel-enter p-5 sm:p-6" aria-labelledby="history-heading">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 id="history-heading" className="font-display m-0 text-[1.25rem] font-medium tracking-[-0.015em]">
                    Riwayat Transaksi ({monthTransactions.length})
                  </h2>
                  <p className="m-0 mt-0.5 text-[0.8125rem] text-[var(--text-secondary)]">
                    Semua catatan keuangan untuk {monthLabel}, dikelompokkan per tanggal.
                  </p>
                </div>
              </div>

              {/* Filters */}
              <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 p-3.5" aria-label="Filter transaksi">
                <div className="relative">
                  <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--text-secondary)]">
                    <SearchIcon />
                  </span>
                  <input
                    type="search"
                    id="search-tx-input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari catatan, kategori, atau dompet..."
                    aria-label="Cari transaksi"
                    className="min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pr-3 pl-10 text-[0.875rem] focus:border-[var(--color-gold)] focus:shadow-[0_0_0_3px_var(--color-gold-soft)] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter tipe transaksi">
                    {[
                      { key: 'all', label: 'Semua', count: monthTransactions.length },
                      { key: 'expense', label: 'Pengeluaran', count: monthTransactions.filter((t) => t.type === 'expense').length },
                      { key: 'income', label: 'Pemasukan', count: monthTransactions.filter((t) => t.type === 'income').length },
                    ].map((chip) => {
                      const active = filterType === chip.key;
                      return (
                        <button
                          key={chip.key}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setFilterType(chip.key)}
                          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 text-[0.8125rem] transition-colors ${
                            active
                              ? 'border-transparent bg-[var(--color-accent)] font-semibold text-[var(--text-on-accent)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <span>{chip.label}</span>
                          <span className="text-[0.72rem] opacity-75 tabular-nums">{chip.count}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      id="filter-category"
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      aria-label="Filter kategori"
                      className="min-h-[38px] flex-[1_1_130px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[0.8125rem]"
                    >
                      <option value="all">Semua Kategori</option>
                      {categoryOptions.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                    <select
                      id="filter-account"
                      value={filterAccount}
                      onChange={(e) => setFilterAccount(e.target.value)}
                      aria-label="Filter akun atau dompet"
                      className="min-h-[38px] flex-[1_1_120px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[0.8125rem]"
                    >
                      <option value="all">Semua Akun</option>
                      {accountOptions.map((acc) => (
                        <option key={acc} value={acc}>{acc}</option>
                      ))}
                    </select>
                    {hasActiveFilter && (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="min-h-[38px] rounded-xl px-2.5 text-[0.8125rem] font-semibold text-[var(--color-gold)] hover:bg-[var(--color-gold-soft)]"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-5">
                {groupedTransactions.length === 0 ? (
                  <div className="flex flex-col items-center gap-2.5 rounded-2xl bg-[var(--bg-subtle)]/75 px-4 py-8 text-center text-[var(--text-secondary)]">
                    <p className="m-0 text-[0.9375rem] font-semibold text-[var(--text-primary)]">
                      {monthTransactions.length === 0
                        ? `Belum ada transaksi di ${monthLabel}`
                        : 'Tidak ada transaksi yang cocok dengan filter'}
                    </p>
                    <p className="m-0 max-w-[34ch] text-[0.8125rem]">
                      {monthTransactions.length === 0
                        ? 'Tekan tombol Catat Transaksi untuk mencatat pemasukan atau pengeluaran pertamamu.'
                        : 'Ubah kata kunci pencarian, kategori, akun, atau tipe transaksi.'}
                    </p>
                    {monthTransactions.length === 0 && (
                      <button
                        type="button"
                        onClick={openAddModal}
                        className="mt-1 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--color-accent)] px-4 text-[0.8125rem] font-semibold text-[var(--text-on-accent)] hover:bg-[var(--color-accent-hover)]"
                      >
                        <PlusIcon size={15} />
                        <span>Catat Transaksi</span>
                      </button>
                    )}
                  </div>
                ) : (
                  groupedTransactions.map((group) => (
                    <div key={group.date} className="flex flex-col gap-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                        <h3 className="m-0 text-[0.8125rem] font-semibold text-[var(--color-gold)] tabular-nums">
                          {formatDateHeader(group.date)}
                        </h3>
                        <div className="flex items-center gap-3 text-[0.75rem] font-medium tabular-nums">
                          {group.income > 0 && (
                            <span className="text-[var(--color-income-text)]">+{maskValue(group.income)}</span>
                          )}
                          {group.expense > 0 && (
                            <span className="text-[var(--color-expense-text)]">-{maskValue(group.expense)}</span>
                          )}
                        </div>
                      </div>
                      <ul className="m-0 flex list-none flex-col divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] p-0">
                        {group.items.map((tx) => {
                          const catColor = getCategoryColor(tx.category);
                          return (
                            <li
                              key={tx.id}
                              className="flex flex-wrap items-start justify-between gap-2.5 rounded-lg px-1 py-3 transition-colors hover:bg-[var(--bg-row-hover)] sm:flex-nowrap sm:items-center sm:gap-3"
                            >
                              <div className="flex min-w-0 w-full flex-1 items-center gap-3 sm:w-auto">
                                <span
                                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                                  style={{
                                    backgroundColor: `${catColor}1A`,
                                    color: catColor,
                                  }}
                                  aria-hidden="true"
                                >
                                  <CategoryIcon category={tx.category} size={18} />
                                </span>
                                <div className="flex min-w-0 flex-col gap-0.5">
                                  <span className="line-clamp-2 break-words text-[0.9375rem] font-medium text-[var(--text-primary)] sm:line-clamp-1 sm:truncate">
                                    {tx.note || tx.category}
                                  </span>
                                  <span className="truncate text-[0.8125rem] text-[var(--text-secondary)]">
                                    {tx.category} · {tx.account}
                                  </span>
                                </div>
                              </div>

                              <div className="flex w-full shrink-0 items-center justify-between gap-2.5 pt-1 sm:w-auto sm:justify-end sm:pt-0">
                                <span
                                  className={`text-[0.9375rem] font-semibold tabular-nums sm:text-right ${
                                    tx.type === 'income' ? 'text-[var(--color-income-text)]' : 'text-[var(--color-expense-text)]'
                                  }`}
                                >
                                  {tx.type === 'income' ? '+' : '-'}
                                  {maskValue(tx.amount)}
                                </span>
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => openEditModal(tx)}
                                    aria-label={`Edit transaksi ${tx.note || tx.category}`}
                                    title="Edit transaksi"
                                    className="tx-action-btn inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-action-hover)] hover:text-[var(--text-primary)] lg:h-[34px] lg:w-[34px]"
                                  >
                                    <EditIcon />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteTransaction(tx.id)}
                                    aria-label={`Hapus transaksi ${tx.note || tx.category}`}
                                    title="Hapus transaksi"
                                    className="tx-action-btn inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--color-expense-soft)] hover:text-[var(--color-expense-text)] lg:h-[34px] lg:w-[34px]"
                                  >
                                    <TrashIcon />
                                  </button>
                                </div>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Mobile Floating Action Button */}
      <button
        type="button"
        id="fab-add-btn"
        onClick={openAddModal}
        aria-label="Tambah transaksi baru"
        className="motion-press fixed right-4 bottom-20 z-30 inline-flex h-14 w-14 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--color-ivory-btn-bg)] text-[var(--color-ivory-btn-text)] shadow-[var(--shadow-float)] transition-transform hover:bg-[var(--color-ivory-btn-hover)] active:scale-95 lg:hidden"
      >
        <PlusIcon size={24} />
      </button>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi bawah mobile"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-[var(--border-on-maroon)] bg-[var(--bg-bottom-nav)] backdrop-blur-xl lg:hidden"
      >
        {TABS.map(({ id, label, Icon }) => {
          const selected = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => switchTab(id)}
              aria-current={selected ? 'page' : undefined}
              className={`flex min-h-[60px] flex-col items-center justify-center gap-1 border-t-2 px-2 py-1.5 text-[0.75rem] transition-colors ${
                selected
                  ? 'border-[var(--color-gold-on-maroon)] bg-white/[0.06] font-semibold text-[var(--color-gold-on-maroon)]'
                  : 'border-transparent font-medium text-[var(--text-on-maroon-muted)]'
              }`}
            >
              <Icon />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <TransactionModal
        isOpen={txModalOpen}
        editingTx={editingTx}
        activeMonth={activeMonth}
        accounts={data.accounts}
        onSave={handleSaveTransaction}
        onClose={() => setTxModalOpen(false)}
      />

      <BudgetModal
        isOpen={budgetModalOpen}
        monthlyBudget={data.monthlyBudget}
        categoryBudgets={data.categoryBudgets}
        onSave={handleSaveBudgets}
        onClose={() => setBudgetModalOpen(false)}
      />

      {/* Toast Stack */}
      <div className="pointer-events-none fixed right-4 bottom-[148px] left-4 z-[60] flex flex-col items-center gap-2 lg:bottom-6" aria-live="polite" aria-atomic="true">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`toast-item pointer-events-auto inline-flex max-w-[440px] items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-[0.875rem] font-medium shadow-[var(--shadow-float)] ${
              toast.isError
                ? 'bg-[var(--color-expense-solid)] text-white'
                : 'border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
            }`}
          >
            <span>{toast.message}</span>
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                onClick={() => {
                  dismissToast(toast.id);
                  toast.onAction();
                }}
                className="min-h-[32px] shrink-0 rounded-lg bg-[var(--color-accent)] px-2.5 py-1 text-[0.8125rem] font-bold text-[var(--text-on-accent)] hover:bg-[var(--color-accent-hover)]"
              >
                {toast.actionLabel}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
