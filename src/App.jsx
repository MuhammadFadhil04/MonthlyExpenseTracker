import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CATEGORIES,
  PLANT_STAGES,
  buildTransactionsCSV,
  computeMonthMetrics,
  computeMonthlyInsights,
  computeSixMonthTrend,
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
import {
  AlertTriangleIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  EditIcon,
  HomeIcon,
  LeafIcon,
  ListIcon,
  PieChartIcon,
  PlantSVG,
  PlusIcon,
  SearchIcon,
  TableIcon,
  TrashIcon,
  UploadIcon,
} from './components/Icons';
import { BudgetCard, BudgetModal } from './components/BudgetCard';
import { TransactionModal } from './components/TransactionModal';
import { TrendChartCard } from './components/TrendChartCard';

const TABS = [
  { id: 'ringkasan', label: 'Ringkasan', Icon: HomeIcon },
  { id: 'anggaran', label: 'Anggaran', Icon: PieChartIcon },
  { id: 'riwayat', label: 'Riwayat', Icon: ListIcon },
];

export default function App() {
  const [data, setData] = useState(() => loadState());
  const [activeMonth, setActiveMonth] = useState(() => getInitialMonth());
  const [activeTab, setActiveTab] = useState(() => getInitialTab());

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
    setActiveTab(nextTabId);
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
    setToasts((prev) => [...prev, item]);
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
        const arr = [];
        map.set(tx.date, arr);
        groups.push({ date: tx.date, items: arr });
      }
      map.get(tx.date).push(tx);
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
      className="flex flex-col gap-1.5 rounded-2xl border border-[var(--color-warning)] bg-[var(--color-warning-soft)] px-4 py-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[0.875rem] font-semibold text-[var(--color-warning-text)]">
          <AlertTriangleIcon />
          <span>Peringatan Anggaran ({metrics.alerts.length})</span>
        </div>
        {activeTab !== 'anggaran' && (
          <button
            type="button"
            onClick={() => setActiveTab('anggaran')}
            className="min-h-[40px] rounded-lg px-3 text-[0.8125rem] font-semibold text-[var(--color-gold)] hover:bg-[var(--color-gold-soft)] lg:min-h-[32px]"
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
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-[var(--border-on-maroon)] bg-[var(--bg-chrome)] backdrop-blur-md">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex shrink-0 items-center justify-center text-[var(--color-gold-on-maroon)]">
                <LeafIcon size={20} />
              </span>
              <h1 className="font-display m-0 text-[1.2rem] font-semibold tracking-[-0.015em] text-[var(--text-on-maroon)]">
                Monthly Expense Tracker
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
                    onClick={() => setActiveTab(id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`border-b-2 px-3 py-2 text-[0.875rem] transition-colors ${
                      selected
                        ? 'border-[var(--color-gold-on-maroon)] font-semibold text-[var(--text-on-maroon)]'
                        : 'border-transparent font-medium text-[var(--text-on-maroon-muted)] hover:text-[var(--text-on-maroon)]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div ref={dataMenuRef} className="relative lg:hidden">
            <button
              type="button"
              id="mobile-data-menu-btn"
              aria-haspopup="menu"
              aria-expanded={dataMenuOpen}
              onClick={() => setDataMenuOpen((open) => !open)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--color-ivory-btn-bg)] px-3 text-[0.8125rem] font-semibold text-[var(--color-ivory-btn-text)] shadow-[var(--shadow-card)] hover:bg-[var(--color-ivory-btn-hover)]"
            >
              <DownloadIcon />
              <span>Data</span>
            </button>

            {dataMenuOpen && (
              <div
                role="menu"
                aria-label="Opsi ekspor dan impor data"
                className="absolute right-0 z-40 mt-2 flex w-48 flex-col gap-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5 shadow-[var(--shadow-float)]"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setDataMenuOpen(false);
                    handleExportJSON();
                  }}
                  className="inline-flex min-h-[44px] w-full items-center gap-2.5 rounded-lg px-3 text-left text-[0.875rem] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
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
                  className="inline-flex min-h-[44px] w-full items-center gap-2.5 rounded-lg px-3 text-left text-[0.875rem] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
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
                  className="inline-flex min-h-[44px] w-full items-center gap-2.5 rounded-lg px-3 text-left text-[0.875rem] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  <UploadIcon />
                  <span>Impor JSON</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            id="desktop-add-btn"
            onClick={openAddModal}
            className="motion-press hidden min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-[var(--color-ivory-btn-bg)] px-4 text-[0.875rem] font-semibold text-[var(--color-ivory-btn-text)] shadow-[var(--shadow-card)] hover:bg-[var(--color-ivory-btn-hover)] active:scale-[0.98] lg:inline-flex"
          >
            <PlusIcon size={16} />
            <span>Catat Transaksi</span>
          </button>
        </div>

        <div className="border-t border-[var(--border-on-maroon)] bg-[var(--bg-subbar)]">
          <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6 lg:py-2">
            <nav className="flex w-full items-center justify-between gap-1 lg:w-auto lg:justify-start" aria-label="Pilih bulan">
              <button
                type="button"
                id="prev-month-btn"
                onClick={() => setActiveMonth((m) => shiftMonth(m, -1))}
                aria-label="Bulan sebelumnya"
                title="Bulan sebelumnya"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[var(--text-on-maroon-muted)] hover:bg-white/[0.1] hover:text-[var(--text-on-maroon)] lg:min-h-[34px] lg:min-w-[34px]"
              >
                <ChevronLeftIcon />
              </button>
              <div className="flex items-center gap-2">
                <span id="current-month-label" className="min-w-[126px] px-1.5 text-center text-[0.875rem] font-semibold text-[var(--text-on-maroon)] tabular-nums">
                  {monthLabel}
                </span>
                {!isCurrentMonth && (
                  <button
                    type="button"
                    onClick={() => setActiveMonth(getCurrentMonthISO())}
                    className="min-h-[44px] rounded-lg px-2.5 text-[0.8125rem] font-semibold text-[var(--color-gold-on-maroon)] hover:bg-white/[0.1] lg:min-h-[34px]"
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
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[var(--text-on-maroon-muted)] hover:bg-white/[0.1] hover:text-[var(--text-on-maroon)] lg:min-h-[34px] lg:min-w-[34px]"
              >
                <ChevronRightIcon />
              </button>
            </nav>

            <div className="hidden items-center gap-1.5 lg:inline-flex">
              <button
                type="button"
                onClick={handleExportJSON}
                title="Ekspor cadangan data JSON"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-transparent bg-[var(--color-ivory-btn-bg)] px-2.5 text-[0.8125rem] font-semibold text-[var(--color-ivory-btn-text)] hover:bg-[var(--color-ivory-btn-hover)] lg:min-h-[34px]"
              >
                <DownloadIcon />
                <span>JSON</span>
              </button>
              <button
                type="button"
                onClick={handleExportCSV}
                title="Ekspor transaksi bulan aktif ke CSV"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-transparent bg-[var(--color-ivory-btn-bg)] px-2.5 text-[0.8125rem] font-semibold text-[var(--color-ivory-btn-text)] hover:bg-[var(--color-ivory-btn-hover)] lg:min-h-[34px]"
              >
                <TableIcon />
                <span>CSV</span>
              </button>
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                title="Impor data JSON"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-transparent bg-[var(--color-ivory-btn-bg)] px-2.5 text-[0.8125rem] font-semibold text-[var(--color-ivory-btn-text)] hover:bg-[var(--color-ivory-btn-hover)] lg:min-h-[34px]"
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

      <main className="mx-auto flex max-w-[1160px] flex-col gap-5 px-4 pt-5 pb-32 sm:px-6 lg:pt-6 lg:pb-12">
        <div role="tabpanel" id={`panel-${activeTab}`} aria-labelledby={`tab-${activeTab}`} className="flex flex-col gap-5">
        {activeTab === 'ringkasan' && (
          <>
            <section
              aria-label="Ringkasan keuangan bulanan"
              className="grid grid-cols-1 divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] lg:grid-cols-[1.25fr_1fr] lg:divide-x lg:divide-y-0"
            >
              <div className="flex flex-col justify-between gap-3 p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[0.8125rem] font-medium text-[var(--text-secondary)]">Sisa Saldo · {monthLabel}</span>
                </div>
                <p
                  id="summary-balance-value"
                  className={`font-display m-0 text-[2.25rem] leading-[1.1] font-medium tracking-[-0.02em] tabular-nums sm:text-[2.5rem] ${
                    metrics.balance > 0
                      ? 'text-[var(--color-income-text)]'
                      : metrics.balance < 0
                        ? 'text-[var(--color-expense-text)]'
                        : 'text-[var(--text-primary)]'
                  }`}
                >
                  {formatIDR(metrics.balance)}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] text-[var(--text-secondary)]" aria-label="Arus kas per dompet bulan aktif">
                  {metrics.walletBalances.map((w, i) => (
                    <React.Fragment key={w.account}>
                      {i > 0 && <span aria-hidden="true" className="opacity-40">·</span>}
                      <span>
                        {w.account}{' '}
                        <strong
                          className={`font-semibold tabular-nums ${
                            w.balance > 0
                              ? 'text-[var(--color-income-text)]'
                              : w.balance < 0
                                ? 'text-[var(--color-expense-text)]'
                                : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {formatIDR(w.balance)}
                        </strong>
                      </span>
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 divide-x divide-[var(--border-subtle)]">
                <div className="flex flex-col justify-center gap-1.5 p-4 sm:p-6">
                  <span className="text-[0.8125rem] font-medium text-[var(--text-secondary)]">Total Pemasukan</span>
                  <p id="summary-income-value" className="font-display m-0 text-[1.25rem] font-medium tracking-[-0.015em] text-[var(--color-income-text)] tabular-nums sm:text-[1.75rem]">
                    {formatIDR(metrics.income)}
                  </p>
                </div>

                <div className="flex flex-col justify-center gap-1.5 p-4 sm:p-6">
                  <span className="text-[0.8125rem] font-medium text-[var(--text-secondary)]">Total Pengeluaran</span>
                  <p id="summary-expense-value" className="font-display m-0 text-[1.25rem] font-medium tracking-[-0.015em] text-[var(--color-expense-text)] tabular-nums sm:text-[1.75rem]">
                    {formatIDR(metrics.expense)}
                  </p>
                </div>
              </div>
            </section>

            {alertBanner}

            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[350px_minmax(0,1fr)]">
              <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]" aria-labelledby="plant-heading">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h2 id="plant-heading" className="font-display m-0 text-[1.25rem] font-medium tracking-[-0.015em]">
                    Tanaman Keuangan
                  </h2>
                  <span id="plant-stage-badge" className="rounded-full bg-[var(--color-income-soft)] px-2.5 py-0.5 text-[0.75rem] font-semibold text-[var(--color-income-text)] tabular-nums">
                    {stage.badge}
                  </span>
                </div>

                <button
                  type="button"
                  id="plant-stage-visual"
                  onClick={() => {
                    triggerPlantAnimation(true);
                    pushToast(`Tanamanmu berada di tahap ${stage.name} (${points} poin).`);
                  }}
                  aria-label="Visual tanaman interaktif, klik untuk menyapa tanaman"
                  className={`motion-press mb-3 flex min-h-[188px] w-full items-center justify-center overflow-hidden rounded-xl bg-[radial-gradient(circle_at_50%_62%,rgba(90,22,40,0.08),transparent_72%)] p-3 transition-opacity hover:opacity-95 active:scale-[0.985] ${
                    plantAnim.watering ? 'is-watering' : ''
                  } ${plantAnim.growing ? 'is-growing' : ''}`}
                >
                  <PlantSVG stageIndex={stageIdx} />
                </button>

                <p className="m-0 mb-3 text-[0.875rem] text-[var(--text-secondary)]">{stage.desc}</p>

                <div className="mb-3.5 flex flex-col gap-1.5">
                  <div className="flex justify-between gap-2 text-[0.8125rem] text-[var(--text-secondary)] tabular-nums">
                    <span id="plant-points-label">{points} transaksi tercatat</span>
                    <span id="plant-progress-text">
                      {stage.nextTarget !== null ? `${points} / ${stage.nextTarget} menuju ${stage.nextName}` : 'Tahap Maksimal Tercapai'}
                    </span>
                  </div>
                  <div
                    id="plant-progress-bar"
                    role="progressbar"
                    aria-label="Progres pertumbuhan tanaman"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={plantPct}
                    className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]"
                  >
                    <div
                      className="progress-bar-fill h-full rounded-full bg-[var(--color-income)] transition-[width] duration-300"
                      style={{ width: `${plantPct}%` }}
                    />
                  </div>
                </div>

                <ol className="m-0 grid list-none grid-cols-5 gap-1 border-t border-[var(--border-subtle)] pt-3 p-0" aria-label="Tahapan pertumbuhan tanaman">
                  {['Benih', 'Tunas', 'Muda', 'Berbunga', 'Berbuah'].map((label, idx) => {
                    const isActive = idx === stageIdx;
                    const isReached = idx < stageIdx;
                    return (
                      <li
                        key={label}
                        className={`border-b-2 py-1 text-center text-[0.75rem] ${
                          isActive
                            ? 'border-[var(--color-gold)] font-semibold text-[var(--color-gold)]'
                            : isReached
                              ? 'border-transparent font-medium text-[var(--color-income-text)]'
                              : 'border-transparent font-medium text-[var(--text-secondary)]'
                        }`}
                      >
                        {label}
                      </li>
                    );
                  })}
                </ol>
              </section>

              <div className="flex min-w-0 flex-col gap-5">
                <TrendChartCard
                  transactions={data.transactions}
                  trend={sixMonthTrend}
                  insights={insights}
                  activeMonth={activeMonth}
                  onSelectMonth={(m) => setActiveMonth(m)}
                />

                <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]" aria-labelledby="recent-heading">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h2 id="recent-heading" className="font-display m-0 text-[1.25rem] font-medium tracking-[-0.015em]">
                      Transaksi Terbaru
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('riwayat')}
                      className="min-h-[44px] rounded-lg px-2.5 text-[0.8125rem] font-semibold text-[var(--color-gold)] hover:bg-[var(--color-gold-soft)] lg:min-h-[36px]"
                    >
                      Lihat Semua
                    </button>
                  </div>

                  {recentTransactions.length === 0 ? (
                    <div className="flex flex-col items-center gap-1.5 rounded-xl bg-[var(--bg-subtle)] px-4 py-6 text-center text-[var(--text-secondary)]">
                      <p className="m-0 text-[0.9375rem] font-semibold text-[var(--text-primary)]">
                        Belum ada transaksi di {monthLabel}
                      </p>
                      <p className="m-0 max-w-[34ch] text-[0.8125rem]">
                        Tekan tombol Catat Transaksi untuk mulai mencatat dan menumbuhkan tanamanmu.
                      </p>
                    </div>
                  ) : (
                    <ul className="m-0 flex list-none flex-col divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] p-0">
                      {recentTransactions.map((tx) => (
                        <li
                          key={tx.id}
                          className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-[var(--bg-row-hover)]"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                tx.type === 'income'
                                  ? 'bg-[var(--color-income-soft)] text-[var(--color-income-text)]'
                                  : 'bg-[var(--color-expense-soft)] text-[var(--color-expense-text)]'
                              }`}
                              aria-hidden="true"
                            >
                              {tx.type === 'income' ? <ArrowUpIcon size={15} /> : <ArrowDownIcon size={15} />}
                            </span>
                            <div className="min-w-0">
                              <span className="block truncate text-[0.9375rem] font-medium text-[var(--text-primary)]">
                                {tx.note || tx.category}
                              </span>
                              <span className="block truncate text-[0.8125rem] text-[var(--text-secondary)] tabular-nums">
                                {tx.date} · {tx.account}
                              </span>
                            </div>
                          </div>
                          <span
                            className={`shrink-0 text-[0.9375rem] font-semibold tabular-nums ${
                              tx.type === 'income' ? 'text-[var(--color-income-text)]' : 'text-[var(--color-expense-text)]'
                            }`}
                          >
                            {tx.type === 'income' ? '+' : '-'}
                            {formatIDR(tx.amount)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </div>
          </>
        )}

        {activeTab === 'anggaran' && (
          <div className="flex flex-col gap-5">
            {alertBanner}
            <BudgetCard metrics={metrics} onOpenBudgetModal={() => setBudgetModalOpen(true)} />
          </div>
        )}

        {activeTab === 'riwayat' && (
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]" aria-labelledby="history-heading">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 id="history-heading" className="font-display m-0 text-[1.25rem] font-medium tracking-[-0.015em]">
                Riwayat Transaksi ({monthTransactions.length})
              </h2>
            </div>

            <div className="mb-4 flex flex-col gap-2.5 border-b border-[var(--border-subtle)] pb-4" aria-label="Filter transaksi">
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--text-secondary)]">
                  <SearchIcon />
                </span>
                <input
                  type="search"
                  id="search-tx-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari catatan, kategori, atau dompet..."
                  aria-label="Cari transaksi"
                  className="min-h-[44px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] pr-3 pl-9 text-[0.875rem] focus:border-[var(--color-gold)] focus:shadow-[0_0_0_3px_var(--color-gold-soft)] focus:outline-none lg:min-h-[38px]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter tipe transaksi">
                {[
                  { key: 'all', label: 'Semua' },
                  { key: 'expense', label: 'Pengeluaran' },
                  { key: 'income', label: 'Pemasukan' },
                ].map((chip) => {
                  const active = filterType === chip.key;
                  return (
                    <button
                      key={chip.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFilterType(chip.key)}
                      className={`min-h-[44px] rounded-full border px-3.5 text-[0.8125rem] transition-colors lg:min-h-[36px] ${
                        active
                          ? 'border-[var(--color-accent)] bg-[var(--color-accent)] font-semibold text-[var(--text-on-maroon)]'
                          : 'border-transparent bg-[var(--bg-subtle)] font-medium text-[var(--text-secondary)]'
                      }`}
                    >
                      {chip.label}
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
                  className="min-h-[44px] flex-[1_1_130px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 text-[0.8125rem] lg:min-h-[36px]"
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
                  className="min-h-[44px] flex-[1_1_130px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 text-[0.8125rem] lg:min-h-[36px]"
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
                    className="min-h-[44px] rounded-lg px-2.5 text-[0.8125rem] font-semibold text-[var(--color-gold)] hover:bg-[var(--color-gold-soft)] lg:min-h-[36px]"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-5">
              {groupedTransactions.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-xl bg-[var(--bg-subtle)] px-4 py-7 text-center text-[var(--text-secondary)]">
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
                </div>
              ) : (
                groupedTransactions.map((group) => (
                  <div key={group.date} className="flex flex-col gap-1.5">
                    <h3 className="m-0 text-[0.8125rem] font-semibold text-[var(--color-gold)] tabular-nums">
                      {formatDateHeader(group.date)}
                    </h3>
                    <ul className="m-0 flex list-none flex-col divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] p-0">
                      {group.items.map((tx) => (
                        <li
                          key={tx.id}
                          className="flex flex-wrap items-start justify-between gap-2.5 py-3 transition-colors hover:bg-[var(--bg-row-hover)] sm:flex-nowrap sm:items-center sm:gap-3"
                        >
                          <div className="flex min-w-0 w-full flex-1 items-center gap-3 sm:w-auto">
                            <span
                              className={`inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] ${
                                tx.type === 'income'
                                  ? 'bg-[var(--color-income-soft)] text-[var(--color-income-text)]'
                                  : 'bg-[var(--color-expense-soft)] text-[var(--color-expense-text)]'
                              }`}
                              aria-hidden="true"
                            >
                              {tx.type === 'income' ? <ArrowUpIcon size={18} /> : <ArrowDownIcon size={18} />}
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

                          <div className="flex w-full shrink-0 items-center justify-between gap-2 pt-1.5 sm:w-auto sm:justify-end sm:pt-0">
                            <span
                              className={`text-[0.9375rem] font-semibold tabular-nums sm:text-right ${
                                tx.type === 'income' ? 'text-[var(--color-income-text)]' : 'text-[var(--color-expense-text)]'
                              }`}
                            >
                              {tx.type === 'income' ? '+' : '-'}
                              {formatIDR(tx.amount)}
                            </span>
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditModal(tx)}
                                aria-label={`Edit transaksi ${tx.note || tx.category}`}
                                title="Edit transaksi"
                                className="tx-action-btn inline-flex h-[44px] w-[44px] items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-action-hover)] hover:text-[var(--text-primary)] lg:h-[36px] lg:w-[36px]"
                              >
                                <EditIcon />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteTransaction(tx.id)}
                                aria-label={`Hapus transaksi ${tx.note || tx.category}`}
                                title="Hapus transaksi"
                                className="tx-action-btn inline-flex h-[44px] w-[44px] items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--color-expense-soft)] hover:text-[var(--color-expense-text)] lg:h-[36px] lg:w-[36px]"
                              >
                                <TrashIcon />
                              </button>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>
          </section>
        )}
        </div>
      </main>

      <button
        type="button"
        id="fab-add-btn"
        onClick={openAddModal}
        aria-label="Tambah transaksi baru"
        className="motion-press fixed right-4 bottom-20 z-30 inline-flex h-14 w-14 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--color-ivory-btn-bg)] text-[var(--color-ivory-btn-text)] shadow-[var(--shadow-float)] hover:bg-[var(--color-ivory-btn-hover)] active:scale-95 lg:hidden"
      >
        <PlusIcon size={24} />
      </button>

      <nav
        aria-label="Navigasi bawah mobile"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-[var(--border-on-maroon)] bg-[var(--bg-bottom-nav)] backdrop-blur-md lg:hidden"
      >
        {TABS.map(({ id, label, Icon }) => {
          const selected = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              aria-current={selected ? 'page' : undefined}
              className={`flex min-h-[58px] flex-col items-center justify-center gap-1 border-t-2 px-2 py-1.5 text-[0.75rem] transition-colors ${
                selected
                  ? 'border-[var(--color-gold-on-maroon)] bg-white/[0.08] font-semibold text-[var(--color-gold-on-maroon)]'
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

      <div className="pointer-events-none fixed right-4 bottom-[144px] left-4 z-[60] flex flex-col items-center gap-2 lg:bottom-6" aria-live="polite" aria-atomic="true">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto inline-flex max-w-[440px] items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-[0.875rem] font-medium shadow-[var(--shadow-float)] ${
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
                className="min-h-[32px] shrink-0 rounded-lg bg-[var(--color-accent)] px-2.5 py-1 text-[0.8125rem] font-bold text-[var(--text-on-maroon)] hover:bg-[var(--color-accent-hover)]"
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
