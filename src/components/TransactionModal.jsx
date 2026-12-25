import React, { useEffect, useRef, useState } from 'react';
import { CATEGORIES, formatIDR, getTodayISO, isValidDateISO } from '../lib/finance';
import { closeTopLayer } from '../lib/dialog';
import { CategoryIcon, CloseIcon, DropletIcon, getCategoryColor } from './Icons';

const QUICK_AMOUNTS = [10000, 25000, 50000, 100000, 250000];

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
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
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

      if (!dialog.open) {
        dialog.showModal();
      }
      setTimeout(() => amountInputRef.current?.focus(), 20);
    } else if (dialog.open) {
      closeTopLayer(dialog);
    }
  }, [isOpen, editingTx, activeMonth, accounts]);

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
    <dialog
      ref={dialogRef}
      id="tx-modal"
      aria-labelledby="tx-modal-title"
      className="app-dialog"
      onCancel={handleCancel}
      onClick={(e) => {
        if (e.target === dialogRef.current) handleClose();
      }}
    >
      <div className="px-5 pt-5 pb-6 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 id="tx-modal-title" className="font-display m-0 text-[1.35rem] font-medium tracking-[-0.015em]">
              {editingTx ? 'Edit Transaksi' : 'Catat Transaksi'}
            </h2>
            {!editingTx && (
              <p className="m-0 mt-0.5 inline-flex items-center gap-1 text-[0.75rem] font-medium text-[var(--color-income-text)]">
                <DropletIcon size={12} />
                <span>Setiap transaksi menyiram tanaman keuanganmu</span>
              </p>
            )}
          </div>
          <button
            type="button"
            id="tx-modal-close"
            onClick={handleClose}
            aria-label="Tutup form"
            className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] lg:min-h-[36px] lg:min-w-[36px]"
          >
            <CloseIcon />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          {/* Type segmented toggle */}
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--bg-subtle)] p-1" role="group" aria-label="Tipe transaksi">
            <button
              type="button"
              aria-pressed={type === 'expense'}
              onClick={() => handleTypeSwitch('expense')}
              className={`min-h-[40px] rounded-lg text-[0.875rem] font-semibold transition-all ${
                type === 'expense'
                  ? 'bg-[var(--bg-surface-elevated)] text-[var(--color-expense-text)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              aria-pressed={type === 'income'}
              onClick={() => handleTypeSwitch('income')}
              className={`min-h-[40px] rounded-lg text-[0.875rem] font-semibold transition-all ${
                type === 'income'
                  ? 'bg-[var(--bg-surface-elevated)] text-[var(--color-income-text)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Pemasukan
            </button>
          </div>

          {/* Hero Amount Input */}
          <div className="flex flex-col gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-3.5">
            <div className="flex items-center justify-between">
              <label htmlFor="tx-amount" className="text-[0.75rem] font-semibold text-[var(--text-secondary)]">
                Nominal (IDR)
              </label>
              <span
                className={`text-[0.8125rem] font-semibold tabular-nums ${
                  type === 'income' ? 'text-[var(--color-income-text)]' : 'text-[var(--color-expense-text)]'
                }`}
              >
                {Number.isFinite(previewAmount) && previewAmount > 0 ? formatIDR(previewAmount) : 'Rp 0'}
              </span>
            </div>
            <input
              ref={amountInputRef}
              id="tx-amount"
              type="number"
              min="1"
              step="any"
              inputMode="numeric"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'tx-form-error' : undefined}
              className="font-display min-h-[48px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 py-2 text-[1.5rem] font-semibold tracking-[-0.02em] text-[var(--text-primary)] tabular-nums focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-soft)] focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5">
              {QUICK_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleQuickAdd(val)}
                  className="min-h-[32px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 text-[0.75rem] font-semibold text-[var(--text-secondary)] tabular-nums transition-colors hover:border-[var(--color-gold)] hover:text-[var(--text-primary)]"
                >
                  +{val / 1000}rb
                </button>
              ))}
              {amount && (
                <button
                  type="button"
                  onClick={() => setAmount('')}
                  className="min-h-[32px] rounded-lg px-2.5 text-[0.75rem] font-semibold text-[var(--color-expense-text)] hover:bg-[var(--color-expense-soft)]"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Category Quick Chips + Accessible Select */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="tx-category" className="text-[0.8125rem] font-semibold">Kategori</label>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pilih kategori cepat">
              {categoryOptions.map((cat) => {
                const active = cat === category;
                const col = getCategoryColor(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    aria-pressed={active}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 text-[0.75rem] font-medium transition-all ${
                      active
                        ? 'border-transparent font-semibold text-white shadow-xs'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                    style={active ? { backgroundColor: col } : undefined}
                  >
                    <CategoryIcon category={cat} size={13} />
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>
            {/* Kept synchronized for standard select workflows & assistive tech */}
            <select
              id="tx-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="tx-account" className="text-[0.8125rem] font-semibold">Akun / Dompet</label>
              <select
                id="tx-account"
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                required
                className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-[0.9375rem] focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-soft)] focus:outline-none"
              >
                {accountOptions.map((acc) => (
                  <option key={acc} value={acc}>{acc}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="tx-date" className="text-[0.8125rem] font-semibold">Tanggal</label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-[0.9375rem] tabular-nums focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-soft)] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="tx-note" className="text-[0.8125rem] font-semibold">
              Catatan <span className="font-normal text-[var(--text-secondary)]">(opsional)</span>
            </label>
            <input
              id="tx-note"
              type="text"
              maxLength={120}
              placeholder="Contoh: Kopi susu, makan siang, bayar listrik..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-[0.9375rem] focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-soft)] focus:outline-none"
            />
          </div>

          {error && (
            <p id="tx-form-error" role="alert" className="m-0 rounded-xl bg-[var(--color-expense-soft)] px-3.5 py-2.5 text-[0.8125rem] font-medium text-[var(--color-expense-text)]">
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
              className={`motion-press min-h-[44px] rounded-xl px-3.5 text-[0.875rem] font-semibold transition-colors active:scale-[0.98] ${
                type === 'income'
                  ? 'bg-[var(--color-income)] text-white hover:opacity-90'
                  : 'bg-[var(--color-accent)] text-[var(--text-on-accent)] hover:bg-[var(--color-accent-hover)]'
              }`}
            >
              {editingTx ? 'Perbarui Transaksi' : 'Simpan Transaksi'}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
