import assert from 'node:assert/strict';
import {
  validatePayload,
  getBudgetStatus,
  computeMonthMetrics,
  computeSixMonthTrend,
  computeTrend,
  computeMonthlyInsights,
  buildTransactionsCSV,
  getPlantStageIndex,
} from './finance.js';

// 1. Backward compatibility with v1 localStorage payload & stale plant points sync
const legacyPayload = {
  version: 1,
  currency: 'IDR',
  accounts: ['Tunai', 'E-Wallet'],
  plant: { points: 99 },
  transactions: [
    {
      id: 'tx_1',
      type: 'expense',
      amount: 45000,
      category: 'Makan & Minum',
      account: 'E-Wallet',
      date: '2026-12-06',
      note: 'Nasi padang',
    },
  ],
};

const migrated = validatePayload(legacyPayload);
assert.equal(migrated.ok, true);
assert.equal(migrated.data.monthlyBudget, 0);
assert.deepEqual(migrated.data.categoryBudgets, {});
assert.equal(migrated.data.plant.points, 1);

// 2. Reject invalid transactions
assert.equal(
  validatePayload({
    transactions: [{ type: 'expense', amount: -500, date: '2026-12-06' }],
  }).ok,
  false
);
assert.equal(
  validatePayload({
    transactions: [{ type: 'income', amount: 1000, date: '2026-02-30' }],
  }).ok,
  false
);

// 3. Budget status thresholds
assert.equal(getBudgetStatus(50000, 0).level, 'unset');
assert.equal(getBudgetStatus(79000, 100000).level, 'safe');
assert.equal(getBudgetStatus(80000, 100000).level, 'warning');
assert.equal(getBudgetStatus(100000, 100000).level, 'exceeded');
assert.equal(getBudgetStatus(120000, 100000).remaining, -20000);

// 4. Month metrics, wallet balances, and alerts
const allTx = [
  { id: '0', type: 'expense', amount: 100000, category: 'Belanja', account: 'Tunai', date: '2026-11-15', note: '' },
  { id: '1', type: 'income', amount: 5000000, category: 'Gaji', account: 'Rekening Bank', date: '2026-12-01', note: '' },
  { id: '2', type: 'expense', amount: 85000, category: 'Makan & Minum', account: 'E-Wallet', date: '2026-12-02', note: 'Kopi, roti' },
];
const decTx = allTx.filter((t) => t.date.startsWith('2026-12'));
const metrics = computeMonthMetrics(
  decTx,
  ['Tunai', 'Rekening Bank', 'E-Wallet'],
  1000000,
  { 'Makan & Minum': 100000 }
);

assert.equal(metrics.income, 5000000);
assert.equal(metrics.expense, 85000);
assert.equal(metrics.balance, 4915000);
assert.equal(metrics.walletBalances.find((w) => w.account === 'Rekening Bank').balance, 5000000);
assert.equal(metrics.walletBalances.find((w) => w.account === 'E-Wallet').balance, -85000);
assert.equal(metrics.alerts.length, 1);
assert.equal(metrics.alerts[0].level, 'warning');

// 5. Six-month trend & monthly insights
const trend = computeSixMonthTrend(allTx, '2026-12');
assert.equal(trend.months.length, 6);
assert.equal(trend.months[0].month, '2026-07');
assert.equal(trend.months[4].expense, 100000);
assert.equal(trend.months[5].income, 5000000);
assert.equal(trend.months[5].expense, 85000);
assert.equal(trend.maxVal, 5000000);

// 5b. Daily (full month) & weekly trend granularity
const dailyTrend = computeTrend(allTx, '2026-12', 'day');
assert.equal(dailyTrend.buckets.length, 31);
assert.equal(dailyTrend.buckets[0].income, 5000000);
assert.equal(dailyTrend.buckets[1].expense, 85000);
const weeklyTrend = computeTrend(allTx, '2026-12', 'week');
assert.equal(weeklyTrend.buckets.length, 4);
assert.equal(weeklyTrend.buckets[0].income, 5000000);
assert.equal(weeklyTrend.buckets[0].expense, 85000);
const monthlyTrend = computeTrend(allTx, '2026-12', 'month');
assert.equal(monthlyTrend.buckets.length, 6);
assert.equal(monthlyTrend.buckets[5].expense, 85000);

const insights = computeMonthlyInsights(allTx, '2026-12', metrics);
assert.equal(insights.prevExpense, 100000);
assert.equal(insights.expenseDeltaPct, -15);
assert.equal(insights.topCategory.category, 'Makan & Minum');
assert.equal(insights.savingRatePct, 98);
assert.ok(insights.dailyAvgExpense > 0);

// 6. CSV escaping & Plant stages
const csv = buildTransactionsCSV([
  { date: '2026-12-02', type: 'expense', category: 'Makan & Minum', account: 'E-Wallet', amount: 85000, note: 'Kopi, "spesial"' },
]);
assert.ok(csv.startsWith('\uFEFFTanggal,Tipe,Kategori,Akun,Nominal,Catatan'));
assert.ok(csv.includes('"Kopi, ""spesial"""'));
assert.equal(getPlantStageIndex(0), 0);
assert.equal(getPlantStageIndex(1), 1);
assert.equal(getPlantStageIndex(10), 4);

console.log('All finance.test.mjs assertions passed.');
