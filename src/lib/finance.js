export const STORAGE_KEY = 'grow_expense_data_v1';
export const LEGACY_STORAGE_KEY = 'expense_tracker_v1';
export const VALID_TABS = ['ringkasan', 'anggaran', 'riwayat'];

export const DEFAULT_ACCOUNTS = ['Tunai', 'Rekening Bank', 'E-Wallet'];

export const CATEGORIES = {
  expense: [
    'Makan & Minum',
    'Transportasi',
    'Tagihan & Utilitas',
    'Belanja',
    'Kesehatan',
    'Hiburan',
    'Pendidikan',
    'Lainnya',
  ],
  income: [
    'Gaji',
    'Bonus',
    'Usaha / Freelance',
    'Investasi',
    'Hadiah',
    'Lainnya',
  ],
};

export const PLANT_STAGES = [
  {
    name: 'Benih',
    badge: 'Tahap 1/5 · Benih',
    minPoints: 0,
    nextTarget: 1,
    nextName: 'Tunas',
    desc: 'Catat transaksi pertama untuk menyiram benih dan mulai menumbuhkan tanamanmu.',
  },
  {
    name: 'Tunas',
    badge: 'Tahap 2/5 · Tunas',
    minPoints: 1,
    nextTarget: 3,
    nextName: 'Tanaman Muda',
    desc: 'Tunas hijau mulai muncul! Terus catat transaksi agar batang semakin kuat.',
  },
  {
    name: 'Tanaman Muda',
    badge: 'Tahap 3/5 · Tanaman Muda',
    minPoints: 3,
    nextTarget: 6,
    nextName: 'Berbunga',
    desc: 'Daun-daun segar bermekaran. Kebiasaan mencatatmu mulai berakar kuat.',
  },
  {
    name: 'Berbunga',
    badge: 'Tahap 4/5 · Berbunga',
    minPoints: 6,
    nextTarget: 10,
    nextName: 'Pohon Berbuah',
    desc: 'Kuntum bunga bermekaran indah! Sedikit lagi menuju panen pertama.',
  },
  {
    name: 'Pohon Berbuah',
    badge: 'Tahap 5/5 · Pohon Berbuah',
    minPoints: 10,
    nextTarget: null,
    nextName: null,
    desc: 'Luar biasa! Pohon keuanganmu berbuah lebat. Pertahankan konsistensi setiap bulan.',
  },
];

const idrFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const monthFormatter = new Intl.DateTimeFormat('id-ID', {
  month: 'long',
  year: 'numeric',
});

const shortMonthFormatter = new Intl.DateTimeFormat('id-ID', {
  month: 'short',
});

const shortWeekdayFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'short',
});

const dateGroupFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function formatIDR(amount) {
  return idrFormatter.format(Math.round(Number(amount) || 0));
}

export function formatMonthLabel(monthStr) {
  const [y, m] = monthStr.split('-').map(Number);
  const formatted = monthFormatter.format(new Date(y, m - 1, 1));
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function formatShortMonthLabel(monthStr) {
  const [y, m] = monthStr.split('-').map(Number);
  const formatted = shortMonthFormatter.format(new Date(y, m - 1, 1));
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function formatDateHeader(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const formatted = dateGroupFormatter.format(new Date(y, m - 1, d));
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentMonthISO() {
  return getTodayISO().slice(0, 7);
}

export function isValidMonthISO(monthStr) {
  return typeof monthStr === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(monthStr);
}

export function isValidDateISO(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const parsed = new Date(Date.UTC(y, m - 1, d));
  return (
    parsed.getUTCFullYear() === y &&
    parsed.getUTCMonth() === m - 1 &&
    parsed.getUTCDate() === d
  );
}

export function shiftMonth(monthStr, delta) {
  const [y, m] = monthStr.split('-').map(Number);
  const date = new Date(y, m - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function getInitialRoute() {
  if (typeof window === 'undefined') {
    return { month: getCurrentMonthISO(), tab: 'ringkasan' };
  }
  const match = window.location.hash.match(/^#\/(\d{4}-\d{2})(?:\/(ringkasan|anggaran|riwayat))?$/);
  const month = match && isValidMonthISO(match[1]) ? match[1] : getCurrentMonthISO();
  const tab = match && match[2] && VALID_TABS.includes(match[2]) ? match[2] : 'ringkasan';
  return { month, tab };
}

export function getInitialMonth() {
  return getInitialRoute().month;
}

export function getInitialTab() {
  return getInitialRoute().tab;
}

export function createDefaultState() {
  return {
    version: 1,
    currency: 'IDR',
    monthlyBudget: 0,
    categoryBudgets: {},
    accounts: [...DEFAULT_ACCOUNTS],
    plant: { points: 0 },
    transactions: [],
  };
}

export function normalizeTransaction(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const type = raw.type === 'income' || raw.type === 'expense' ? raw.type : null;
  const amount = Number(raw.amount);
  if (!type || !Number.isFinite(amount) || amount <= 0) return null;
  if (!isValidDateISO(raw.date)) return null;

  const category =
    typeof raw.category === 'string' && raw.category.trim()
      ? raw.category.trim().slice(0, 60)
      : 'Lainnya';
  const account =
    typeof raw.account === 'string' && raw.account.trim()
      ? raw.account.trim().slice(0, 40)
      : DEFAULT_ACCOUNTS[0];
  const note = typeof raw.note === 'string' ? raw.note.trim().slice(0, 120) : '';
  const id =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim()
      : `tx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  return { id, type, amount, category, account, date: raw.date, note };
}

export function validatePayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, error: 'Format file JSON tidak valid.' };
  }
  if (!Array.isArray(payload.transactions)) {
    return { ok: false, error: 'File JSON harus memiliki daftar transactions.' };
  }

  const normalizedTx = [];
  for (let i = 0; i < payload.transactions.length; i += 1) {
    const item = normalizeTransaction(payload.transactions[i]);
    if (!item) {
      return {
        ok: false,
        error: `Transaksi ke-${i + 1} tidak valid (periksa nominal, tipe, dan tanggal YYYY-MM-DD).`,
      };
    }
    normalizedTx.push(item);
  }

  const accounts =
    Array.isArray(payload.accounts) && payload.accounts.length > 0
      ? payload.accounts
          .filter((acc) => typeof acc === 'string' && acc.trim())
          .map((acc) => acc.trim().slice(0, 40))
      : [...DEFAULT_ACCOUNTS];

  const budgetNum = Number(payload.monthlyBudget);
  const monthlyBudget = Number.isFinite(budgetNum) && budgetNum >= 0 ? Math.round(budgetNum) : 0;

  const categoryBudgets = {};
  if (payload.categoryBudgets && typeof payload.categoryBudgets === 'object' && !Array.isArray(payload.categoryBudgets)) {
    for (const [cat, val] of Object.entries(payload.categoryBudgets)) {
      const n = Number(val);
      if (typeof cat === 'string' && cat.trim() && Number.isFinite(n) && n > 0) {
        categoryBudgets[cat.trim().slice(0, 60)] = Math.round(n);
      }
    }
  }

  return {
    ok: true,
    data: {
      version: 1,
      currency: 'IDR',
      monthlyBudget,
      categoryBudgets,
      accounts: accounts.length > 0 ? accounts : [...DEFAULT_ACCOUNTS],
      plant: { points: normalizedTx.length },
      transactions: normalizedTx,
    },
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const result = validatePayload(parsed);
    if (result.ok) return result.data;
  } catch {
    // Ignore corrupted storage and fall back to clean defaults
  }
  return createDefaultState();
}

export function saveState(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function getPlantStageIndex(points) {
  let idx = 0;
  for (let i = 0; i < PLANT_STAGES.length; i += 1) {
    if (points >= PLANT_STAGES[i].minPoints) {
      idx = i;
    }
  }
  return idx;
}

export function getBudgetStatus(spent, limit) {
  const safeSpent = Number.isFinite(spent) && spent > 0 ? spent : 0;
  const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : 0;
  if (safeLimit <= 0) {
    return { limit: 0, spent: safeSpent, remaining: 0, pct: 0, level: 'unset' };
  }
  const pct = Math.round((safeSpent / safeLimit) * 100);
  let level = 'safe';
  if (safeSpent >= safeLimit) {
    level = 'exceeded';
  } else if (safeSpent / safeLimit >= 0.8) {
    level = 'warning';
  }
  return {
    limit: safeLimit,
    spent: safeSpent,
    remaining: safeLimit - safeSpent,
    pct,
    level,
  };
}

export function computeMonthMetrics(transactions, accounts, monthlyBudget, categoryBudgets = {}) {
  let income = 0;
  let expense = 0;
  const walletMap = new Map();
  for (const acc of accounts) {
    walletMap.set(acc, 0);
  }
  const spentByCategory = new Map();

  for (const tx of transactions) {
    if (!walletMap.has(tx.account)) {
      walletMap.set(tx.account, 0);
    }
    if (tx.type === 'income') {
      income += tx.amount;
      walletMap.set(tx.account, walletMap.get(tx.account) + tx.amount);
    } else {
      expense += tx.amount;
      walletMap.set(tx.account, walletMap.get(tx.account) - tx.amount);
      spentByCategory.set(tx.category, (spentByCategory.get(tx.category) || 0) + tx.amount);
    }
  }

  const walletBalances = Array.from(walletMap.entries()).map(([account, balance]) => ({
    account,
    balance,
  }));

  const overallBudget = getBudgetStatus(expense, monthlyBudget);

  const allCategories = new Set([
    ...spentByCategory.keys(),
    ...Object.keys(categoryBudgets || {}),
  ]);

  const categoryRows = Array.from(allCategories)
    .map((category) => {
      const spent = spentByCategory.get(category) || 0;
      const limit = Number(categoryBudgets?.[category]) || 0;
      const budget = getBudgetStatus(spent, limit);
      const sharePct = expense > 0 ? Math.round((spent / expense) * 100) : 0;
      return { category, spent, limit, budget, sharePct };
    })
    .filter((row) => row.spent > 0 || row.limit > 0)
    .sort((a, b) => {
      const rank = { exceeded: 3, warning: 2, safe: 1, unset: 0 };
      const diff = rank[b.budget.level] - rank[a.budget.level];
      return diff !== 0 ? diff : b.spent - a.spent;
    });

  const alerts = [];
  if (overallBudget.level === 'exceeded') {
    alerts.push({
      id: 'overall',
      level: 'exceeded',
      message: `Anggaran bulanan melebihi batas ${formatIDR(Math.abs(overallBudget.remaining))} (${overallBudget.pct}%).`,
    });
  } else if (overallBudget.level === 'warning') {
    alerts.push({
      id: 'overall',
      level: 'warning',
      message: `Anggaran bulanan sudah terpakai ${overallBudget.pct}% (sisa ${formatIDR(overallBudget.remaining)}).`,
    });
  }

  for (const row of categoryRows) {
    if (row.budget.level === 'exceeded') {
      alerts.push({
        id: `cat_${row.category}`,
        level: 'exceeded',
        message: `Kategori ${row.category} melebihi batas ${formatIDR(Math.abs(row.budget.remaining))} (${row.budget.pct}%).`,
      });
    } else if (row.budget.level === 'warning') {
      alerts.push({
        id: `cat_${row.category}`,
        level: 'warning',
        message: `Kategori ${row.category} mencapai ${row.budget.pct}% dari anggaran.`,
      });
    }
  }

  return {
    income,
    expense,
    balance: income - expense,
    walletBalances,
    overallBudget,
    categoryRows,
    alerts,
  };
}

export function computeSixMonthTrend(allTransactions, activeMonth) {
  const monthBuckets = new Map();
  const months = [];
  for (let offset = -5; offset <= 0; offset += 1) {
    const month = shiftMonth(activeMonth, offset);
    const bucket = {
      month,
      key: month,
      label: formatShortMonthLabel(month),
      fullLabel: formatMonthLabel(month),
      income: 0,
      expense: 0,
      net: 0,
    };
    monthBuckets.set(month, bucket);
    months.push(bucket);
  }

  for (const tx of allTransactions) {
    const key = tx.date.slice(0, 7);
    const bucket = monthBuckets.get(key);
    if (!bucket) continue;
    if (tx.type === 'income') {
      bucket.income += tx.amount;
    } else {
      bucket.expense += tx.amount;
    }
  }

  let maxVal = 1;
  for (const bucket of months) {
    bucket.net = bucket.income - bucket.expense;
    if (bucket.income > maxVal) maxVal = bucket.income;
    if (bucket.expense > maxVal) maxVal = bucket.expense;
  }

  return { months, buckets: months, maxVal };
}

export function computeTrend(allTransactions, activeMonth, granularity = 'month') {
  if (granularity === 'day') {
    const [y, m] = activeMonth.split('-').map(Number);
    const daysInMonth = new Date(y, m, 0).getDate();
    const todayISO = getTodayISO();

    const bucketMap = new Map();
    const buckets = [];
    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = `${activeMonth}-${String(day).padStart(2, '0')}`;
      const d = new Date(y, m - 1, day);
      const weekday = shortWeekdayFormatter.format(d).replace('.', '');
      const bucket = {
        key: iso,
        label: String(day),
        subLabel: weekday,
        fullLabel: formatDateHeader(iso),
        isToday: iso === todayISO,
        income: 0,
        expense: 0,
        net: 0,
      };
      bucketMap.set(iso, bucket);
      buckets.push(bucket);
    }

    for (const tx of allTransactions) {
      const bucket = bucketMap.get(tx.date);
      if (!bucket) continue;
      if (tx.type === 'income') bucket.income += tx.amount;
      else bucket.expense += tx.amount;
    }

    let maxVal = 1;
    for (const bucket of buckets) {
      bucket.net = bucket.income - bucket.expense;
      if (bucket.income > maxVal) maxVal = bucket.income;
      if (bucket.expense > maxVal) maxVal = bucket.expense;
    }
    return { buckets, maxVal };
  }

  if (granularity === 'week') {
    const [y, m] = activeMonth.split('-').map(Number);
    const lastDay = new Date(y, m, 0).getDate();
    const shortMon = formatShortMonthLabel(activeMonth);
    const ranges = [
      { key: `${activeMonth}-w1`, label: 'M1', fullLabel: `Minggu 1 (1–7 ${shortMon})`, start: 1, end: 7 },
      { key: `${activeMonth}-w2`, label: 'M2', fullLabel: `Minggu 2 (8–14 ${shortMon})`, start: 8, end: 14 },
      { key: `${activeMonth}-w3`, label: 'M3', fullLabel: `Minggu 3 (15–21 ${shortMon})`, start: 15, end: 21 },
      { key: `${activeMonth}-w4`, label: 'M4', fullLabel: `Minggu 4 (22–${lastDay} ${shortMon})`, start: 22, end: lastDay },
    ];
    const buckets = ranges.map((r) => ({ ...r, income: 0, expense: 0, net: 0 }));

    for (const tx of allTransactions) {
      if (!tx.date.startsWith(activeMonth)) continue;
      const day = Number(tx.date.slice(8, 10));
      const idx = day <= 7 ? 0 : day <= 14 ? 1 : day <= 21 ? 2 : 3;
      if (tx.type === 'income') buckets[idx].income += tx.amount;
      else buckets[idx].expense += tx.amount;
    }

    let maxVal = 1;
    for (const bucket of buckets) {
      bucket.net = bucket.income - bucket.expense;
      if (bucket.income > maxVal) maxVal = bucket.income;
      if (bucket.expense > maxVal) maxVal = bucket.expense;
    }
    return { buckets, maxVal };
  }

  const monthly = computeSixMonthTrend(allTransactions, activeMonth);
  return { buckets: monthly.buckets, maxVal: monthly.maxVal };
}

export function computeMonthlyInsights(allTransactions, activeMonth, currentMetrics) {
  const prevMonth = shiftMonth(activeMonth, -1);
  let prevExpense = 0;
  for (const tx of allTransactions) {
    if (tx.type === 'expense' && tx.date.startsWith(prevMonth)) {
      prevExpense += tx.amount;
    }
  }

  const expenseDeltaPct =
    prevExpense > 0
      ? Math.round(((currentMetrics.expense - prevExpense) / prevExpense) * 100)
      : null;

  const [y, m] = activeMonth.split('-').map(Number);
  const daysDivisor =
    activeMonth === getCurrentMonthISO()
      ? new Date().getDate()
      : new Date(y, m, 0).getDate();

  const dailyAvgExpense = Math.round(currentMetrics.expense / Math.max(1, daysDivisor));

  const topCategoryRow = currentMetrics.categoryRows
    .filter((row) => row.spent > 0)
    .sort((a, b) => b.spent - a.spent)[0];
  const topCategory = topCategoryRow
    ? { category: topCategoryRow.category, spent: topCategoryRow.spent }
    : null;

  const savingRatePct =
    currentMetrics.income > 0
      ? Math.round(((currentMetrics.income - currentMetrics.expense) / currentMetrics.income) * 100)
      : null;

  return {
    dailyAvgExpense,
    prevExpense,
    expenseDeltaPct,
    topCategory,
    savingRatePct,
  };
}

function escapeCSVField(value) {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildTransactionsCSV(transactions) {
  const header = ['Tanggal', 'Tipe', 'Kategori', 'Akun', 'Nominal', 'Catatan'];
  const rows = transactions.map((tx) => [
    tx.date,
    tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
    tx.category,
    tx.account,
    tx.amount,
    tx.note || '',
  ]);
  const lines = [header, ...rows].map((row) => row.map(escapeCSVField).join(','));
  return `\uFEFF${lines.join('\r\n')}`;
}
