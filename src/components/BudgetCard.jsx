import React, { useEffect, useRef, useState } from 'react';
import { CATEGORIES, formatIDR } from '../lib/finance';
import { closeTopLayer } from '../lib/dialog';
import { CategoryIcon, CloseIcon, SlidersIcon, getCategoryColor } from './Icons';
import { CategoryDonut } from './CategoryDonut';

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
    barBg: 'bg-[var(--color-income)]',
    label: 'Aman',
  };
}

export function BudgetCard({ metrics, onOpenBudgetModal, privacyMode = false }) {
  const { overallBudget, categoryRows, expense } = metrics;
  const overallTone = getStatusTone(overallBudget.level);
  const maskValue = (val) => (privacyMode ? 'Rp ••••••' : formatIDR(val));

  return (
    <div className="flex flex-col gap-5">
      {/* Expense Distribution Donut Card */}
      <section className="ledger-card p-5 sm:p-6" aria-labelledby="donut-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="donut-heading" className="font-display m-0 text-[1.25rem] font-medium tracking-[-0.015em]">
              Distribusi Pengeluaran
            </h2>
            <p className="m-0 mt-0.5 text-[0.8125rem] text-[var(--text-secondary)]">
              Arahkan kursor atau pilih kategori untuk melihat rincian porsi.
            </p>
          </div>
          <span className="rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-[0.75rem] font-semibold text-[var(--text-primary)] tabular-nums">
            Total {maskValue(expense)}
          </span>
        </div>

        <CategoryDonut
          categoryRows={categoryRows}
          totalExpense={expense}
          privacyMode={privacyMode}
        />
      </section>

      {/* Budget Progress Card */}
      <section className="ledger-card p-5 sm:p-6" aria-labelledby="budget-heading">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 id="budget-heading" className="font-display m-0 text-[1.25rem] font-medium tracking-[-0.015em]">
              Anggaran &amp; Batas Kategori
            </h2>
            <p className="m-0 mt-0.5 text-[0.8125rem] text-[var(--text-secondary)]">
              Pantau realisasi belanja bulanan agar tetap dalam koridor aman.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenBudgetModal}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 text-[0.8125rem] font-semibold text-[var(--text-primary)] transition-all hover:border-[var(--color-gold)] hover:bg-[var(--bg-subtle-strong)] lg:min-h-[38px]"
          >
            <SlidersIcon />
            <span>Atur Anggaran</span>
          </button>
        </div>

        {overallBudget.limit > 0 ? (
          <div className="mb-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/65 p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[0.875rem] font-semibold text-[var(--text-primary)]">Anggaran Bulanan Total</span>
              <span className={`rounded-full px-2.5 py-0.5 text-[0.75rem] font-semibold tabular-nums ${overallTone.pillBg}`}>
                {overallTone.label} · {overallBudget.pct}%
              </span>
            </div>
            <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2 text-[0.8125rem] text-[var(--text-secondary)] tabular-nums">
              <span className="font-medium text-[var(--text-primary)]">
                {maskValue(overallBudget.spent)} / {maskValue(overallBudget.limit)}
              </span>
              <span className={overallBudget.remaining < 0 ? 'font-semibold text-[var(--color-expense-text)]' : 'font-medium'}>
                {overallBudget.remaining >= 0
                  ? `Sisa ${maskValue(overallBudget.remaining)}`
                  : `Lebih ${maskValue(Math.abs(overallBudget.remaining))}`}
              </span>
            </div>
            <div
              className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]"
              role="progressbar"
              aria-label="Progres anggaran bulanan"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.min(100, overallBudget.pct)}
            >
              <div
                className={`progress-bar-fill h-full rounded-full transition-[width] duration-500 ${overallTone.barBg}`}
                style={{ width: `${Math.min(100, overallBudget.pct)}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)]/50 px-4 py-3.5">
            <span className="text-[0.8125rem] text-[var(--text-secondary)]">
              Belum ada batas anggaran bulanan. Tetapkan target untuk mengaktifkan peringatan otomatis.
            </span>
            <button
              type="button"
              onClick={onOpenBudgetModal}
              className="min-h-[38px] shrink-0 rounded-lg bg-[var(--color-accent)] px-3.5 text-[0.8125rem] font-semibold text-[var(--text-on-accent)] hover:bg-[var(--color-accent-hover)]"
            >
              Tetapkan Target
            </button>
          </div>
        )}

        <div className="mb-3 flex items-baseline justify-between text-[0.8125rem] font-medium text-[var(--text-secondary)]">
          <span>Rincian per Kategori</span>
          <span className="tabular-nums">{categoryRows.length} kategori aktif</span>
        </div>

        {categoryRows.length === 0 ? (
          <div className="flex flex-col items-center gap-1.5 rounded-xl bg-[var(--bg-subtle)] px-4 py-7 text-center text-[var(--text-secondary)]">
            <p className="m-0 text-[0.9375rem] font-semibold text-[var(--text-primary)]">Belum ada pengeluaran bulan ini</p>
            <p className="m-0 max-w-[34ch] text-[0.8125rem]">
              Pengeluaran dan status anggaran per kategori akan tampil di sini.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3.5">
            {categoryRows.map((row) => {
              const hasLimit = row.limit > 0;
              const tone = getStatusTone(row.budget.level);
              const widthPct = hasLimit ? Math.min(100, row.budget.pct) : row.sharePct;
              const catColor = getCategoryColor(row.category);

              return (
                <div key={row.category} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2 text-[0.875rem]">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                        style={{
                          backgroundColor: `${catColor}1A`,
                          color: catColor,
                        }}
                        aria-hidden="true"
                      >
                        <CategoryIcon category={row.category} size={14} />
                      </span>
                      <span className="truncate font-semibold text-[var(--text-primary)]">{row.category}</span>
                      {hasLimit && row.budget.level !== 'safe' && (
                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold tabular-nums ${tone.pillBg}`}>
                          {row.budget.pct}%
                        </span>
                      )}
                    </div>
                    <span className="shrink-0 text-[0.8125rem] font-medium text-[var(--text-secondary)] tabular-nums">
                      {hasLimit
                        ? `${maskValue(row.spent)} / ${maskValue(row.limit)}`
                        : `${maskValue(row.spent)} (${row.sharePct}%)`}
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
                      className="progress-bar-fill h-full rounded-full transition-[width] duration-500"
                      style={{
                        width: `${widthPct}%`,
                        backgroundColor: hasLimit && row.budget.level !== 'safe'
                          ? row.budget.level === 'exceeded'
                            ? 'var(--color-expense)'
                            : 'var(--color-warning)'
                          : catColor,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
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
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      lastFocusedRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setTotalInput(monthlyBudget > 0 ? String(monthlyBudget) : '');
      const nextCats = {};
      for (const cat of CATEGORIES.expense) {
        nextCats[cat] = categoryBudgets?.[cat] > 0 ? String(categoryBudgets[cat]) : '';
      }
      setCatInputs(nextCats);
      setError('');

      if (!dialog.open) {
        dialog.showModal();
      }
      setTimeout(() => firstInputRef.current?.focus(), 20);
    } else if (dialog.open) {
      closeTopLayer(dialog);
    }
  }, [isOpen, monthlyBudget, categoryBudgets]);

  const handleClose = async () => {
    const dialog = dialogRef.current;
    if (dialog && dialog.open) {
      await closeTopLayer(dialog);
    }
    onClose();
    if (lastFocusedRef.current && document.contains(lastFocusedRef.current)) {
      lastFocusedRef.current.focus();
    }
    lastFocusedRef.current = null;
  };

  const handleCancel = (event) => {
    event.preventDefault();
    handleClose();
  };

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
    <dialog
      ref={dialogRef}
      id="budget-modal"
      aria-labelledby="budget-modal-title"
      className="app-dialog"
      onCancel={handleCancel}
      onClick={(e) => {
        if (e.target === dialogRef.current) handleClose();
      }}
    >
      <div className="px-5 pt-5 pb-6 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="budget-modal-title" className="font-display m-0 text-[1.35rem] font-medium tracking-[-0.015em]">
            Atur Anggaran Bulanan
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup pengaturan anggaran"
            className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] lg:min-h-[36px] lg:min-w-[36px]"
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
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-[0.9375rem] tabular-nums focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-soft)] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[0.8125rem] font-semibold text-[var(--text-primary)]">
              Batas per Kategori Pengeluaran <span className="font-normal text-[var(--text-secondary)]">(opsional)</span>
            </span>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {CATEGORIES.expense.map((cat) => (
                <div key={cat} className="flex flex-col gap-1">
                  <label htmlFor={`budget-cat-${cat}`} className="flex items-center gap-1.5 text-[0.75rem] font-medium text-[var(--text-secondary)]">
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{ backgroundColor: getCategoryColor(cat) }}
                      aria-hidden="true"
                    />
                    <span>{cat}</span>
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
                    className="min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-[0.875rem] tabular-nums focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-soft)] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {error && (
            <p id="budget-form-error" role="alert" className="m-0 rounded-xl bg-[var(--color-expense-soft)] px-3.5 py-2.5 text-[0.8125rem] font-medium text-[var(--color-expense-text)]">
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
              className="motion-press min-h-[44px] rounded-xl bg-[var(--color-accent)] px-3.5 text-[0.875rem] font-semibold text-[var(--text-on-accent)] hover:bg-[var(--color-accent-hover)] active:scale-[0.98]"
            >
              Simpan Anggaran
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
