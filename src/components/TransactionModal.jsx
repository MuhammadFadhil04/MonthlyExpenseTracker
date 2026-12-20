import React, { useEffect, useRef, useState } from 'react';
import { CATEGORIES, formatIDR, getTodayISO, isValidDateISO } from '../lib/finance';
import { CloseIcon } from './Icons';

const QUICK_AMOUNTS = [10000, 25000, 50000, 100000];

export function TransactionModal({ isOpen, editingTx, activeMonth, accounts, onSave, onClose }) {
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES.expense[0]);
  const [account, setAccount] = useState(accounts[0] || 'Tunai');
  const [date, setDate] = useState(getTodayISO());
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const dialogRef = useRef(null);
  const amountInputRef = useRef(null);
  const lastFocusedRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    lastFocusedRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    if (editingTx) {
      setType(editingTx.type);
      setAmount(String(editingTx.amount));
      setCategory(editingTx.category);
      setAccount(editingTx.account);
      setDate(editingTx.date);
      setNote(editingTx.note || '');
    } else {
      setType('expense');
      setAmount('');
      setCategory(CATEGORIES.expense[0]);
      setAccount(accounts[0] || 'Tunai');
      const today = getTodayISO();
      setDate(today.startsWith(activeMonth) ? today : `${activeMonth}-01`);
      setNote('');
    }
    setError('');
    setTimeout(() => amountInputRef.current?.focus(), 0);
  }, [isOpen, editingTx, activeMonth, accounts]);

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
        dialogRef.current.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled])')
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

  const categoryOptions = [...CATEGORIES[type]];
  if (category && !categoryOptions.includes(category)) {
    categoryOptions.push(category);
  }

  const accountOptions = [...accounts];
  if (account && !accountOptions.includes(account)) {
    accountOptions.push(account);
  }

  const handleTypeSwitch = (nextType) => {
    setType(nextType);
    if (!CATEGORIES[nextType].includes(category)) {
      setCategory(CATEGORIES[nextType][0]);
    }
  };

  const handleQuickAdd = (delta) => {
    const current = Number(amount);
    const base = Number.isFinite(current) && current > 0 ? current : 0;
    setAmount(String(base + delta));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Masukkan nominal yang valid lebih dari 0.');
      amountInputRef.current?.focus();
      return;
    }
    if (!isValidDateISO(date)) {
      setError('Tanggal harus berformat valid (YYYY-MM-DD).');
      return;
    }
    if (!category.trim() || !account.trim()) {
      setError('Kategori dan akun wajib dipilih.');
      return;
    }

    onSave({
      id: editingTx?.id || null,
      type,
      amount: Math.round(numericAmount),
      category: category.trim(),
      account: account.trim(),
      date,
      note: note.trim().slice(0, 120),
    });
    handleClose();
  };

  const previewAmount = Number(amount);

  return (
    <div
      id="tx-modal"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--bg-backdrop)] p-0 sm:items-center sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tx-modal-title"
        className="max-h-[92vh] w-full max-w-[520px] overflow-y-auto rounded-t-2xl border border-[var(--border-strong)] bg-[var(--bg-modal)] px-[18px] pt-5 pb-6 shadow-[var(--shadow-float)] sm:rounded-2xl sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="tx-modal-title" className="font-display m-0 text-[1.25rem] font-medium">
            {editingTx ? 'Edit Transaksi' : 'Catat Transaksi'}
          </h2>
          <button
            type="button"
            id="tx-modal-close"
            onClick={handleClose}
            aria-label="Tutup form"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] lg:min-h-[36px] lg:min-w-[36px]"
          >
            <CloseIcon />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5" noValidate>
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--bg-subtle)] p-1" role="group" aria-label="Tipe transaksi">
            <button
              type="button"
              aria-pressed={type === 'expense'}
              onClick={() => handleTypeSwitch('expense')}
              className={`min-h-[40px] rounded-lg text-[0.875rem] font-semibold transition-colors ${
                type === 'expense'
                  ? 'bg-[var(--bg-modal)] text-[var(--color-expense-text)] shadow-[var(--shadow-card)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              aria-pressed={type === 'income'}
              onClick={() => handleTypeSwitch('income')}
              className={`min-h-[40px] rounded-lg text-[0.875rem] font-semibold transition-colors ${
                type === 'income'
                  ? 'bg-[var(--bg-modal)] text-[var(--color-income-text)] shadow-[var(--shadow-card)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Pemasukan
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="tx-amount" className="text-[0.8125rem] font-semibold">Nominal (Rp)</label>
            <input
              ref={amountInputRef}
              id="tx-amount"
              type="number"
              min="1"
              step="any"
              inputMode="numeric"
              placeholder="Contoh: 45000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'tx-form-error' : undefined}
              className="min-h-[44px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-[0.9375rem] tabular-nums focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-soft)] focus:outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[0.8125rem] text-[var(--text-secondary)] tabular-nums">
                {Number.isFinite(previewAmount) && previewAmount > 0 ? formatIDR(previewAmount) : 'Rp 0'}
              </span>
              <div className="flex flex-wrap gap-2">
                {QUICK_AMOUNTS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleQuickAdd(val)}
                    className="min-h-[36px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-[0.75rem] font-semibold text-[var(--text-secondary)] tabular-nums hover:border-[var(--color-accent)] hover:text-[var(--text-primary)] sm:min-h-[32px]"
                  >
                    +{val / 1000}rb
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="tx-category" className="text-[0.8125rem] font-semibold">Kategori</label>
              <select
                id="tx-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="min-h-[44px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-[0.9375rem] focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-soft)] focus:outline-none"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="tx-account" className="text-[0.8125rem] font-semibold">Akun / Dompet</label>
              <select
                id="tx-account"
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                required
                className="min-h-[44px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-[0.9375rem] focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-soft)] focus:outline-none"
              >
                {accountOptions.map((acc) => (
                  <option key={acc} value={acc}>{acc}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="tx-date" className="text-[0.8125rem] font-semibold">Tanggal</label>
            <input
              id="tx-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="min-h-[44px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-[0.9375rem] tabular-nums focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-soft)] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="tx-note" className="text-[0.8125rem] font-semibold">
              Catatan <span className="font-normal text-[var(--text-secondary)]">(opsional)</span>
            </label>
            <input
              id="tx-note"
              type="text"
              maxLength={120}
              placeholder="Contoh: Makan siang, bayar listrik..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-[0.9375rem] focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-soft)] focus:outline-none"
            />
          </div>

          {error && (
            <p id="tx-form-error" role="alert" className="m-0 rounded-lg bg-[var(--color-expense-soft)] px-3 py-2.5 text-[0.8125rem] font-medium text-[var(--color-expense-text)]">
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
              {editingTx ? 'Perbarui Transaksi' : 'Simpan Transaksi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
