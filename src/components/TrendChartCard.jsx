import React, { useEffect, useMemo, useRef, useState } from 'react';
import { computeTrend, formatIDR } from '../lib/finance';
import { ChevronLeftIcon, ChevronRightIcon, TrendingUpIcon } from './Icons';

const GRANULARITY_OPTIONS = [
  { id: 'day', label: 'Harian', heading: 'Tren Harian & Insight', ariaLabel: 'Grafik tren pemasukan dan pengeluaran harian sebulan penuh' },
  { id: 'week', label: 'Mingguan', heading: 'Tren Mingguan & Insight', ariaLabel: 'Grafik tren pemasukan dan pengeluaran mingguan' },
  { id: 'month', label: 'Bulanan', heading: 'Tren 6 Bulan & Insight', ariaLabel: 'Grafik tren pemasukan dan pengeluaran 6 bulan' },
];

export function TrendChartCard({ transactions = [], trend, insights, activeMonth, onSelectMonth, privacyMode = false }) {
  const [granularity, setGranularity] = useState('month');
  const [hoveredKey, setHoveredKey] = useState(null);
  const [selectedKey, setSelectedKey] = useState(null);
  const scrollRef = useRef(null);
  const itemRefs = useRef(new Map());

  const maskValue = (val) => (privacyMode ? 'Rp ••••••' : formatIDR(val));

  const activeTrend = useMemo(() => {
    if (granularity === 'month' && trend?.buckets) {
      return trend;
    }
    return computeTrend(transactions, activeMonth, granularity);
  }, [transactions, trend, activeMonth, granularity]);

  const buckets = activeTrend.buckets || activeTrend.months || [];
  const meta = GRANULARITY_OPTIONS.find((opt) => opt.id === granularity) || GRANULARITY_OPTIONS[2];

  const defaultKey = useMemo(() => {
    if (granularity === 'month') return activeMonth;
    if (granularity === 'day') {
      const todayBucket = buckets.find((b) => b.isToday);
      if (todayBucket) return todayBucket.key;
      const lastWithData = [...buckets].reverse().find((b) => b.income > 0 || b.expense > 0);
      if (lastWithData) return lastWithData.key;
      return buckets[0]?.key;
    }
    const lastWithData = [...buckets].reverse().find((b) => b.income > 0 || b.expense > 0);
    return (lastWithData || buckets[0])?.key;
  }, [granularity, activeMonth, buckets]);

  const focusedKey = hoveredKey || selectedKey || defaultKey;
  const focusedBucket = buckets.find((b) => (b.key || b.month) === focusedKey) || buckets[0];

  useEffect(() => {
    if (granularity !== 'day' || !scrollRef.current || !defaultKey) return;
    const targetEl = itemRefs.current.get(defaultKey);
    if (targetEl) {
      const container = scrollRef.current;
      const left = targetEl.offsetLeft - container.clientWidth / 2 + targetEl.offsetWidth / 2;
      container.scrollTo({ left: Math.max(0, left), behavior: 'auto' });
    }
  }, [granularity, activeMonth, defaultKey]);

  const scrollDays = (direction) => {
    if (!scrollRef.current) return;
    const step = Math.max(180, Math.round(scrollRef.current.clientWidth * 0.72));
    scrollRef.current.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const handleGranularityChange = (next) => {
    setGranularity(next);
    setHoveredKey(null);
    setSelectedKey(null);
  };

  let deltaText = 'Belum ada pembanding';
  let deltaTone = 'text-[var(--text-secondary)]';
  if (insights.expenseDeltaPct !== null) {
    if (insights.expenseDeltaPct > 0) {
      deltaText = `↑ ${insights.expenseDeltaPct}%`;
      deltaTone = 'text-[var(--color-expense-text)]';
    } else if (insights.expenseDeltaPct < 0) {
      deltaText = `↓ ${Math.abs(insights.expenseDeltaPct)}%`;
      deltaTone = 'text-[var(--color-income-text)]';
    } else {
      deltaText = 'Stabil (0%)';
    }
  }

  return (
    <section
      className="ledger-card ledger-card-interactive min-w-0 overflow-hidden p-5 sm:p-6"
      aria-labelledby="trend-heading"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--color-gold-soft)] text-[var(--color-gold)]"
            aria-hidden="true"
          >
            <TrendingUpIcon />
          </span>
          <div>
            <h2 id="trend-heading" className="font-display m-0 text-[1.25rem] font-medium leading-tight tracking-[-0.015em]">
              {meta.heading}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5"
            role="group"
            aria-label="Rentang grafik pengeluaran"
          >
            {GRANULARITY_OPTIONS.map((opt) => {
              const active = opt.id === granularity;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleGranularityChange(opt.id)}
                  aria-pressed={active}
                  className={`min-h-[34px] rounded-[9px] px-3 text-[0.75rem] font-semibold transition-all sm:min-h-[29px] ${
                    active
                      ? 'bg-[var(--color-accent)] text-[var(--text-on-accent)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Insight Strip */}
      <div className="mb-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--border-subtle)] sm:grid-cols-4">
        <div className="bg-[var(--bg-surface)] px-3.5 py-2.5">
          <span className="block text-[0.72rem] font-medium text-[var(--text-secondary)]">Rata-rata Harian</span>
          <span className="mt-0.5 block text-[0.9375rem] font-semibold text-[var(--text-primary)] tabular-nums">
            {maskValue(insights.dailyAvgExpense)}
          </span>
        </div>

        <div className="bg-[var(--bg-surface)] px-3.5 py-2.5">
          <span className="block text-[0.72rem] font-medium text-[var(--text-secondary)]">vs Bulan Lalu</span>
          <span className={`mt-0.5 block text-[0.9375rem] font-semibold tabular-nums ${deltaTone}`}>
            {deltaText}
          </span>
        </div>

        <div className="bg-[var(--bg-surface)] px-3.5 py-2.5">
          <span className="block text-[0.72rem] font-medium text-[var(--text-secondary)]">Kategori Terbesar</span>
          <span className="mt-0.5 block truncate text-[0.9375rem] font-semibold text-[var(--color-gold)]">
            {insights.topCategory ? insights.topCategory.category : '—'}
          </span>
        </div>

        <div className="bg-[var(--bg-surface)] px-3.5 py-2.5">
          <span className="block text-[0.72rem] font-medium text-[var(--text-secondary)]">Rasio Tabungan</span>
          <span
            className={`mt-0.5 block text-[0.9375rem] font-semibold tabular-nums ${
              insights.savingRatePct === null
                ? 'text-[var(--text-secondary)]'
                : insights.savingRatePct >= 20
                  ? 'text-[var(--color-income-text)]'
                  : insights.savingRatePct < 0
                    ? 'text-[var(--color-expense-text)]'
                    : 'text-[var(--color-gold)]'
            }`}
          >
            {insights.savingRatePct !== null ? `${insights.savingRatePct}%` : '—'}
          </span>
        </div>
      </div>

      {/* Focused Bucket Readout + Legend */}
      {focusedBucket && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--bg-subtle)]/75 px-3.5 py-2 text-[0.8125rem] tabular-nums">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[var(--color-gold)]">
              {focusedBucket.fullLabel || focusedBucket.label}
            </span>
            {granularity === 'day' && (
              <div className="inline-flex items-center gap-1" role="group" aria-label="Geser grafik harian">
                <button
                  type="button"
                  onClick={() => scrollDays(-1)}
                  aria-label="Geser hari ke kiri"
                  title="Geser ke kiri"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <ChevronLeftIcon />
                </button>
                <button
                  type="button"
                  onClick={() => scrollDays(1)}
                  aria-label="Geser hari ke kanan"
                  title="Geser ke kanan"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <ChevronRightIcon />
                </button>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5 text-[var(--color-income-text)]">
              <span className="h-2 w-2 rounded-full bg-[var(--color-income)]" aria-hidden="true" />
              <span className="font-medium">Masuk {maskValue(focusedBucket.income)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--color-expense-text)]">
              <span className="h-2 w-2 rounded-full bg-[var(--color-expense)]" aria-hidden="true" />
              <span className="font-medium">Keluar {maskValue(focusedBucket.expense)}</span>
            </span>
            <span
              className={`hidden font-semibold sm:inline ${
                focusedBucket.net > 0
                  ? 'text-[var(--color-income-text)]'
                  : focusedBucket.net < 0
                    ? 'text-[var(--color-expense-text)]'
                    : 'text-[var(--text-secondary)]'
              }`}
            >
              Net {focusedBucket.net > 0 ? '+' : ''}
              {maskValue(focusedBucket.net)}
            </span>
          </div>
        </div>
      )}

      {/* Interactive Bar Chart */}
      <div
        ref={granularity === 'day' ? scrollRef : null}
        className={
          granularity === 'day'
            ? 'trend-scroll flex w-full max-w-full snap-x snap-proximity gap-1 overflow-x-auto pb-2'
            : `grid gap-1.5 sm:gap-2 ${granularity === 'week' ? 'grid-cols-4' : 'grid-cols-6'}`
        }
        role="group"
        aria-label={meta.ariaLabel}
      >
        {buckets.map((bucket) => {
          const key = bucket.key || bucket.month;
          const isActive = granularity === 'month' ? key === activeMonth : key === focusedKey;
          const incomePct = bucket.income > 0 ? Math.max(8, Math.round((bucket.income / activeTrend.maxVal) * 100)) : 0;
          const expensePct = bucket.expense > 0 ? Math.max(8, Math.round((bucket.expense / activeTrend.maxVal) * 100)) : 0;
          const incH = Math.round((incomePct / 100) * 86);
          const expH = Math.round((expensePct / 100) * 86);

          return (
            <button
              key={key}
              ref={(el) => {
                if (el) itemRefs.current.set(key, el);
                else itemRefs.current.delete(key);
              }}
              type="button"
              onClick={() => {
                if (granularity === 'month') onSelectMonth(key);
                else setSelectedKey(key);
              }}
              onMouseEnter={() => setHoveredKey(key)}
              onMouseLeave={() => setHoveredKey(null)}
              onFocus={() => setHoveredKey(key)}
              onBlur={() => setHoveredKey(null)}
              aria-pressed={isActive}
              aria-label={`${bucket.fullLabel || bucket.label}: pemasukan ${formatIDR(bucket.income)}, pengeluaran ${formatIDR(bucket.expense)}`}
              className={`flex min-h-[146px] flex-col items-center justify-end gap-1.5 rounded-xl border px-0.5 py-2.5 transition-all sm:px-1.5 ${
                granularity === 'day' ? 'w-[46px] shrink-0 snap-center sm:w-[48px]' : ''
              } ${
                isActive
                  ? 'border-[var(--color-gold)]/50 bg-[var(--color-gold-soft)] shadow-xs'
                  : 'border-transparent hover:bg-[var(--bg-subtle)]/80'
              }`}
            >
              <svg className="h-[96px] w-full max-w-[46px] overflow-visible" viewBox="0 0 44 96" aria-hidden="true">
                {/* Subtle dashed grid guides */}
                <line x1="0" y1="8" x2="44" y2="8" stroke="var(--border-subtle)" strokeWidth="0.75" strokeDasharray="2 3" />
                <line x1="0" y1="51" x2="44" y2="51" stroke="var(--border-subtle)" strokeWidth="0.75" strokeDasharray="2 3" />
                <line x1="0" y1="94" x2="44" y2="94" stroke="var(--border-strong)" strokeWidth="1" opacity="0.55" />

                {/* Income Bar */}
                <rect
                  x="7"
                  y={94 - incH}
                  width="12"
                  height={incH}
                  rx="3.5"
                  fill="var(--color-income)"
                  opacity={isActive ? 1 : 0.82}
                  className="trend-bar-rect"
                />
                {/* Expense Bar */}
                <rect
                  x="25"
                  y={94 - expH}
                  width="12"
                  height={expH}
                  rx="3.5"
                  fill="var(--color-expense)"
                  opacity={isActive ? 1 : 0.82}
                  className="trend-bar-rect"
                />
              </svg>
              <span className="flex flex-col items-center leading-tight">
                {granularity === 'day' && bucket.subLabel && (
                  <span className="text-[0.625rem] font-medium text-[var(--text-secondary)]">
                    {bucket.subLabel}
                  </span>
                )}
                <span
                  className={`whitespace-nowrap text-[0.6875rem] tabular-nums sm:text-[0.75rem] ${
                    isActive ? 'font-bold text-[var(--color-gold)]' : 'font-medium text-[var(--text-secondary)]'
                  }`}
                >
                  {bucket.label}
                </span>
                {bucket.isToday && (
                  <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]" aria-hidden="true" />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
