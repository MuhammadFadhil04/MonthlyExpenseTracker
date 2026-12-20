import React, { useEffect, useRef, useState } from 'react';
import { CATEGORIES, formatIDR } from '../lib/finance';
import { CloseIcon, SlidersIcon } from './Icons';

function getStatusTone(level) {
  if (level === 'exceeded') {
    return {
      pillBg: 'bg-[var(--color-expense-soft)] text-[var(--color-expense-text)]',
      barBg: 'bg-[var(--color-expense)]',
      label: 'Melebihi Batas',
    };
  }
  if (level === 'warning') {
    return {
      pillBg: 'bg-[var(--color-warning-soft)] text-[var(--color-warning-text)]',
      barBg: 'bg-[var(--color-warning)]',
      label: 'Mendekati Batas',
    };
  }
  return {
    pillBg: 'bg-[var(--color-income-soft)] text-[var(--color-income-text)]',
    barBg: 'bg-[var(--color-accent)]',
    label: 'Aman',
  };
}

export function BudgetCard({ metrics, onOpenBudgetModal }) {
  const { overallBudget, categoryRows, expense } = metrics;
  const overallTone = getStatusTone(overallBudget.level);

  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]" aria-labelledby="budget-heading">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="budget-heading" className="font-display m-0 text-[1.25rem] font-medium tracking-[-0.015em]">
          Anggaran &amp; Pengeluaran
        </h2>
        <button
          type="button"
          onClick={onOpenBudgetModal}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-[0.8125rem] font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-gold)] lg:min-h-[36px]"
        >
          <SlidersIcon />
          <span>Atur Anggaran</span>
        </button>
      </div>

      {overallBudget.limit > 0 ? (
        <div className="mb-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-[0.8125rem] font-semibold text-[var(--text-primary)]">Anggaran Bulanan</span>
            <span className={`rounded-full px-2.5 py-0.5 text-[0.75rem] font-semibold tabular-nums ${overallTone.pillBg}`}>
              {overallTone.label} · {overallBudget.pct}%
            </span>
          </div>
          <div className="mb-2 flex items-baseline justify-between gap-2 text-[0.8125rem] text-[var(--text-secondary)] tabular-nums">
            <span>{formatIDR(overallBudget.spent)} / {formatIDR(overallBudget.limit)}</span>
            <span className={overallBudget.remaining < 0 ? 'font-semibold text-[var(--color-expense-text)]' : ''}>
              {overallBudget.remaining >= 0
                ? `Sisa ${formatIDR(overallBudget.remaining)}`
                : `Lebih ${formatIDR(Math.abs(overallBudget.remaining))}`}
            </span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]"
            role="progressbar"
            aria-label="Progres anggaran bulanan"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(100, overallBudget.pct)}
          >
            <div
              className={`progress-bar-fill h-full rounded-full transition-[width] duration-300 ${overallTone.barBg}`}
              style={{ width: `${Math.min(100, overallBudget.pct)}%` }}
            />
          </div>
        </div>
      ) : (
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
          <span className="text-[0.8125rem] text-[var(--text-secondary)]">
            Atur batas anggaran bulanan untuk pantau pengeluaran.
          </span>
          <button
            type="button"
            onClick={onOpenBudgetModal}
            className="min-h-[44px] min-w-[44px] shrink-0 rounded-lg px-3 text-[0.8125rem] font-semibold text-[var(--color-gold)] hover:bg-[var(--color-gold-soft)] lg:min-h-[36px]"
          >
            Atur
          </button>
        </div>
      )}

      <div className="mb-2.5 flex items-baseline justify-between text-[0.8125rem] text-[var(--text-secondary)]">
        <span>Per Kategori</span>
        <span className="tabular-nums">Total {formatIDR(expense)}</span>
      </div>

      {categoryRows.length === 0 ? (
        <div className="flex flex-col items-center gap-1.5 rounded-xl bg-[var(--bg-subtle)] px-4 py-6 text-center text-[var(--text-secondary)]">
          <p className="m-0 text-[0.9375rem] font-semibold text-[var(--text-primary)]">Belum ada pengeluaran bulan ini</p>
          <p className="m-0 max-w-[34ch] text-[0.8125rem]">
            Pengeluaran dan status anggaran per kategori akan tampil di sini.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {categoryRows.map((row) => {
            const hasLimit = row.limit > 0;
            const tone = getStatusTone(row.budget.level);
            const widthPct = hasLimit ? Math.min(100, row.budget.pct) : row.sharePct;

            return (
              <div key={row.category} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-2 text-[0.875rem]">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate font-medium text-[var(--text-primary)]">{row.category}</span>
                    {hasLimit && row.budget.level !== 'safe' && (
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold tabular-nums ${tone.pillBg}`}>
                        {row.budget.pct}%
                      </span>
                    )}
                  </div>
                  <span className="shrink-0 text-[0.8125rem] text-[var(--text-secondary)] tabular-nums">
                    {hasLimit
                      ? `${formatIDR(row.spent)} / ${formatIDR(row.limit)}`
                      : `${formatIDR(row.spent)} (${row.sharePct}%)`}
                  </span>
                </div>
                <div
                  className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]"
                  role="progressbar"
                  aria-label={`Progres kategori ${row.category}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={widthPct}
                >
                  <div
                    className={`progress-bar-fill h-full rounded-full transition-[width] duration-300 ${hasLimit ? tone.barBg : 'bg-[var(--color-accent)]'}`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function BudgetModal({ isOpen, monthlyBudget, categoryBudgets, onSave, onClose }) {
  const [totalInput, setTotalInput] = useState('');
  const [catInputs, setCatInputs] = useState({});
  const [error, setError] = useState('');
  const dialogRef = useRef(null);
  const firstInputRef = useRef(null);
  const lastFocusedRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    lastFocusedRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setTotalInput(monthlyBudget > 0 ? String(monthlyBudget) : '');
    const nextCats = {};
    for (const cat of CATEGORIES.expense) {
      nextCats[cat] = categoryBudgets?.[cat] > 0 ? String(categoryBudgets[cat]) : '';
    }
    setCatInputs(nextCats);
    setError('');
    setTimeout(() => firstInputRef.current?.focus(), 0);
  }, [isOpen, monthlyBudget, categoryBudgets]);

  const handleClose = () => {
    onClose();
    if (lastFocusedRef.current && document.contains(lastFocusedRef.current)) {
      lastFocusedRef.current.focus();
    }
    lastFocusedRef.current = null;
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        handleClose();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusables = Array.from(
        dialogRef.current.querySelectorAll('button:not([disabled]), input:not([disabled])')
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    const total = totalInput.trim() === '' ? 0 : Number(totalInput);
    if (!Number.isFinite(total) || total < 0) {
      setError('Anggaran bulanan total harus berupa angka 0 atau lebih.');
      return;
    }

    const nextCategoryBudgets = {};
    for (const cat of CATEGORIES.expense) {
      const raw = (catInputs[cat] || '').trim();
      if (raw === '') continue;
      const num = Number(raw);
      if (!Number.isFinite(num) || num < 0) {
        setError(`Anggaran kategori ${cat} tidak valid.`);
        return;
      }
      if (num > 0) {
        nextCategoryBudgets[cat] = Math.round(num);
      }
    }

    onSave(Math.round(total), nextCategoryBudgets);
    handleClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--bg-backdrop)] p-0 sm:items-center sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="budget-modal-title"
        className="max-h-[92vh] w-full max-w-[520px] overflow-y-auto rounded-t-2xl border border-[var(--border-strong)] bg-[var(--bg-modal)] px-[18px] pt-5 pb-6 shadow-[var(--shadow-float)] sm:rounded-2xl sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="budget-modal-title" className="font-display m-0 text-[1.25rem] font-medium">Atur Anggaran Bulanan</h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup pengaturan anggaran"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] lg:min-h-[36px] lg:min-w-[36px]"
          >
            <CloseIcon />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="budget-total-input" className="text-[0.8125rem] font-semibold">
              Anggaran Bulanan Total (Rp)
            </label>
            <input
              ref={firstInputRef}
              id="budget-total-input"
              type="number"
              min="0"
              step="any"
              inputMode="numeric"
              placeholder="Contoh: 3000000 (kosongkan jika nonaktif)"
              value={totalInput}
              onChange={(e) => setTotalInput(e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'budget-form-error' : undefined}
              className="min-h-[44px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-[0.9375rem] tabular-nums focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-soft)] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[0.8125rem] font-semibold text-[var(--text-primary)]">
              Batas per Kategori Pengeluaran <span className="font-normal text-[var(--text-secondary)]">(opsional)</span>
            </span>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {CATEGORIES.expense.map((cat) => (
                <div key={cat} className="flex flex-col gap-1">
                  <label htmlFor={`budget-cat-${cat}`} className="text-[0.75rem] font-medium text-[var(--text-secondary)]">
                    {cat}
                  </label>
                  <input
                    id={`budget-cat-${cat}`}
                    type="number"
                    min="0"
                    step="any"
                    inputMode="numeric"
                    placeholder="Tanpa batas"
                    value={catInputs[cat] || ''}
                    onChange={(e) => setCatInputs((prev) => ({ ...prev, [cat]: e.target.value }))}
                    className="min-h-[44px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-[0.875rem] tabular-nums focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-soft)] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {error && (
            <p id="budget-form-error" role="alert" className="m-0 rounded-lg bg-[var(--color-expense-soft)] px-3 py-2.5 text-[0.8125rem] font-medium text-[var(--color-expense-text)]">
              {error}
            </p>
          )}

          <div className="mt-1 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleClose}
              className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 text-[0.875rem] font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="motion-press min-h-[44px] rounded-xl bg-[var(--color-accent)] px-3.5 text-[0.875rem] font-semibold text-white hover:bg-[var(--color-accent-hover)] active:scale-[0.98]"
            >
              Simpan Anggaran
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
