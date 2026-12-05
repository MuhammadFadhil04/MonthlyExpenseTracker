(() => {
  'use strict';

  const STORAGE_KEY = 'grow_expense_data_v1';
  const LEGACY_STORAGE_KEY = 'expense_tracker_v1';
  const THEME_STORAGE_KEY = 'grow_expense_theme_v1';

  const DEFAULT_ACCOUNTS = ['Tunai', 'Rekening Bank', 'E-Wallet'];

  const CATEGORIES = {
    expense: [
      'Makan & Minum',
      'Transportasi',
      'Tagihan & Utilitas',
      'Belanja',
      'Kesehatan',
      'Hiburan',
      'Pendidikan',
      'Lainnya'
    ],
    income: [
      'Gaji',
      'Bonus',
      'Usaha / Freelance',
      'Investasi',
      'Hadiah',
      'Lainnya'
    ]
  };

  const PLANT_STAGES = [
    {
      name: 'Benih',
      badge: 'Tahap 1/5 · Benih',
      minPoints: 0,
      nextTarget: 1,
      nextName: 'Tunas',
      desc: 'Catat transaksi pertama untuk menyiram benih dan mulai menumbuhkan tanamanmu.'
    },
    {
      name: 'Tunas',
      badge: 'Tahap 2/5 · Tunas',
      minPoints: 1,
      nextTarget: 3,
      nextName: 'Tanaman Muda',
      desc: 'Tunas hijau mulai muncul! Terus catat transaksi agar batang semakin kuat.'
    },
    {
      name: 'Tanaman Muda',
      badge: 'Tahap 3/5 · Tanaman Muda',
      minPoints: 3,
      nextTarget: 6,
      nextName: 'Berbunga',
      desc: 'Daun-daun segar bermekaran. Kebiasaan mencatatmu mulai berakar kuat.'
    },
    {
      name: 'Berbunga',
      badge: 'Tahap 4/5 · Berbunga',
      minPoints: 6,
      nextTarget: 10,
      nextName: 'Pohon Berbuah',
      desc: 'Kuntum bunga bermekaran indah! Sedikit lagi menuju panen pertama.'
    },
    {
      name: 'Pohon Berbuah',
      badge: 'Tahap 5/5 · Pohon Berbuah',
      minPoints: 10,
      nextTarget: null,
      nextName: null,
      desc: 'Luar biasa! Pohon keuanganmu berbuah lebat. Pertahankan konsistensi setiap bulan.'
    }
  ];

  const idrFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });

  const monthFormatter = new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric'
  });

  const dateGroupFormatter = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const dom = {
    prevMonthBtn: document.getElementById('prev-month-btn'),
    nextMonthBtn: document.getElementById('next-month-btn'),
    todayMonthBtn: document.getElementById('today-month-btn'),
    currentMonthLabel: document.getElementById('current-month-label'),
    summaryPeriodBadge: document.getElementById('summary-period-badge'),
    summaryBalanceValue: document.getElementById('summary-balance-value'),
    summaryIncomeValue: document.getElementById('summary-income-value'),
    summaryExpenseValue: document.getElementById('summary-expense-value'),
    plantStageBadge: document.getElementById('plant-stage-badge'),
    plantStageVisual: document.getElementById('plant-stage-visual'),
    plantStageDesc: document.getElementById('plant-stage-desc'),
    plantPointsLabel: document.getElementById('plant-points-label'),
    plantProgressText: document.getElementById('plant-progress-text'),
    plantProgressBar: document.getElementById('plant-progress-bar'),
    plantProgressFill: document.getElementById('plant-progress-fill'),
    plantMilestones: document.getElementById('plant-milestones'),
    categoryTotalLabel: document.getElementById('category-total-label'),
    categoryBreakdownList: document.getElementById('category-breakdown-list'),
    filterTypeButtons: Array.from(document.querySelectorAll('.filter-chip[data-filter-type]')),
    filterCategory: document.getElementById('filter-category'),
    filterAccount: document.getElementById('filter-account'),
    resetFiltersBtn: document.getElementById('reset-filters-btn'),
    transactionList: document.getElementById('transaction-list'),
    desktopAddBtn: document.getElementById('desktop-add-btn'),
    fabAddBtn: document.getElementById('fab-add-btn'),
    exportJsonBtn: document.getElementById('export-json-btn'),
    importJsonBtn: document.getElementById('import-json-btn'),
    importJsonInput: document.getElementById('import-json-input'),
    themeToggleBtn: document.getElementById('theme-toggle-btn'),
    txModal: document.getElementById('tx-modal'),
    txModalTitle: document.getElementById('tx-modal-title'),
    txModalClose: document.getElementById('tx-modal-close'),
    txForm: document.getElementById('tx-form'),
    txId: document.getElementById('tx-id'),
    typeOptions: Array.from(document.querySelectorAll('.type-option[data-type]')),
    txAmount: document.getElementById('tx-amount'),
    txAmountPreview: document.getElementById('tx-amount-preview'),
    txCategory: document.getElementById('tx-category'),
    txAccount: document.getElementById('tx-account'),
    txDate: document.getElementById('tx-date'),
    txNote: document.getElementById('tx-note'),
    txFormError: document.getElementById('tx-form-error'),
    txCancelBtn: document.getElementById('tx-cancel-btn'),
    txSubmitBtn: document.getElementById('tx-submit-btn'),
    toastContainer: document.getElementById('toast-container')
  };

  let state = createDefaultState();
  let activeMonth = getInitialMonth();
  let filters = {
    type: 'all',
    category: 'all',
    account: 'all'
  };
  let formType = 'expense';
  let plantAnimationTimer = null;
  let lastRenderedPlantStage = -1;
  let lastFocusedBeforeModal = null;

  function createDefaultState() {
    return {
      version: 1,
      currency: 'IDR',
      accounts: [...DEFAULT_ACCOUNTS],
      plant: { points: 0 },
      transactions: []
    };
  }

  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getCurrentMonthISO() {
    return getTodayISO().slice(0, 7);
  }

  function isValidMonthISO(monthStr) {
    return typeof monthStr === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(monthStr);
  }

  function isValidDateISO(dateStr) {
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

  function getInitialMonth() {
    const match = window.location.hash.match(/^#\/(\d{4}-\d{2})$/);
    if (match && isValidMonthISO(match[1])) {
      return match[1];
    }
    return getCurrentMonthISO();
  }

  function formatCurrency(amount) {
    return idrFormatter.format(Math.round(amount));
  }

  function formatMonthLabel(monthStr) {
    const [y, m] = monthStr.split('-').map(Number);
    const date = new Date(y, m - 1, 1);
    const formatted = monthFormatter.format(date);
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }

  function formatDateHeader(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    const formatted = dateGroupFormatter.format(date);
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }

  function shiftMonth(monthStr, delta) {
    const [y, m] = monthStr.split('-').map(Number);
    const date = new Date(y, m - 1 + delta, 1);
    const ny = date.getFullYear();
    const nm = String(date.getMonth() + 1).padStart(2, '0');
    return `${ny}-${nm}`;
  }

  function normalizeTransaction(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const type = raw.type === 'income' || raw.type === 'expense' ? raw.type : null;
    const amount = Number(raw.amount);
    if (!type || !Number.isFinite(amount) || amount <= 0) return null;
    if (!isValidDateISO(raw.date)) return null;

    const category = typeof raw.category === 'string' && raw.category.trim()
      ? raw.category.trim().slice(0, 60)
      : 'Lainnya';
    const account = typeof raw.account === 'string' && raw.account.trim()
      ? raw.account.trim().slice(0, 40)
      : DEFAULT_ACCOUNTS[0];
    const note = typeof raw.note === 'string' ? raw.note.trim().slice(0, 120) : '';
    const id = typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim()
      : `tx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    return { id, type, amount, category, account, date: raw.date, note };
  }

  function validateImportedPayload(payload) {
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
          error: `Transaksi ke-${i + 1} tidak valid (periksa nominal, tipe, dan tanggal YYYY-MM-DD).`
        };
      }
      normalizedTx.push(item);
    }

    const accounts = Array.isArray(payload.accounts) && payload.accounts.length > 0
      ? payload.accounts
          .filter((acc) => typeof acc === 'string' && acc.trim())
          .map((acc) => acc.trim().slice(0, 40))
      : [...DEFAULT_ACCOUNTS];

    const points = normalizedTx.length;

    return {
      ok: true,
      data: {
        version: 1,
        currency: 'IDR',
        accounts: accounts.length > 0 ? accounts : [...DEFAULT_ACCOUNTS],
        plant: { points },
        transactions: normalizedTx
      }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const result = validateImportedPayload(parsed);
      if (result.ok) {
        return result.data;
      }
    } catch (_err) {
      // Abaikan data korup dan mulai dengan state default yang aman
    }
    return createDefaultState();
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      showToast('Gagal menyimpan ke penyimpanan lokal browser.', true);
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (_err) {
      // Abaikan jika localStorage diblokir
    }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(THEME_STORAGE_KEY);
    } catch (_err) {
      saved = null;
    }
    if (saved === 'light' || saved === 'dark') {
      applyTheme(saved);
      return;
    }
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(prefersDark ? 'dark' : 'light');
  }

  function getPlantStageIndex(points) {
    let idx = 0;
    for (let i = 0; i < PLANT_STAGES.length; i += 1) {
      if (points >= PLANT_STAGES[i].minPoints) {
        idx = i;
      }
    }
    return idx;
  }

  function renderPlantSVG(stageIndex) {
    let plantBody = '';

    if (stageIndex === 0) {
      plantBody = `
        <g class="plant-canopy">
          <ellipse cx="100" cy="128" rx="9" ry="6" fill="#A16207"/>
          <path d="M100 123c0-5 4-8 8-8-1 5-4 8-8 8Z" fill="#10B981"/>
        </g>
      `;
    } else if (stageIndex === 1) {
      plantBody = `
        <g class="plant-canopy">
          <path d="M100 132V104" stroke="#059669" stroke-width="4" stroke-linecap="round"/>
          <path d="M100 112c-12-2-18-11-18-18 10 0 18 7 18 18Z" fill="#34D399"/>
          <path d="M100 107c12-2 18-11 18-18-10 0-18 7-18 18Z" fill="#10B981"/>
        </g>
      `;
    } else if (stageIndex === 2) {
      plantBody = `
        <g class="plant-canopy">
          <path d="M100 132V82" stroke="#047857" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M100 118c-15-2-23-12-23-21 12 0 21 8 23 21Z" fill="#34D399"/>
          <path d="M100 108c15-2 23-12 23-21-12 0-21 8-23 21Z" fill="#10B981"/>
          <path d="M100 94c-12-2-19-11-19-18 10 0 17 7 19 18Z" fill="#10B981"/>
          <path d="M100 84c11-3 17-12 16-20-9 1-16 8-16 20Z" fill="#34D399"/>
        </g>
      `;
    } else if (stageIndex === 3) {
      plantBody = `
        <g class="plant-canopy">
          <path d="M100 132V74" stroke="#047857" stroke-width="5" stroke-linecap="round"/>
          <path d="M100 104L82 88" stroke="#047857" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M100 96L118 82" stroke="#047857" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M100 118c-15-2-24-12-24-21 12 0 22 8 24 21Z" fill="#10B981"/>
          <path d="M100 110c15-2 24-12 24-21-12 0-22 8-24 21Z" fill="#34D399"/>
          <circle cx="80" cy="84" r="9" fill="#F472B6"/>
          <circle cx="80" cy="84" r="3.5" fill="#FDE047"/>
          <circle cx="120" cy="79" r="9" fill="#FB7185"/>
          <circle cx="120" cy="79" r="3.5" fill="#FDE047"/>
          <circle cx="100" cy="64" r="10" fill="#F472B6"/>
          <circle cx="100" cy="64" r="4" fill="#FDE047"/>
        </g>
      `;
    } else {
      plantBody = `
        <g class="plant-canopy">
          <path d="M100 132V78" stroke="#92400E" stroke-width="8" stroke-linecap="round"/>
          <path d="M100 96L83 80" stroke="#92400E" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M100 92L117 77" stroke="#92400E" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="100" cy="66" r="28" fill="#10B981"/>
          <circle cx="77" cy="79" r="21" fill="#059669"/>
          <circle cx="123" cy="79" r="21" fill="#34D399"/>
          <circle cx="100" cy="52" r="20" fill="#34D399"/>
          <circle cx="80" cy="76" r="6" fill="#EF4444"/>
          <circle cx="116" cy="64" r="6" fill="#F59E0B"/>
          <circle cx="101" cy="82" r="6" fill="#EF4444"/>
          <circle cx="123" cy="84" r="5.5" fill="#F59E0B"/>
        </g>
      `;
    }

    return `
      <svg class="plant-svg" viewBox="0 0 200 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g class="plant-water-drops">
          <path class="water-drop water-drop-1" d="M74 34c0 5-4 8-4 8s-4-3-4-8c0-2.5 1.8-4.5 4-4.5s4 2 4 4.5Z" fill="#3B82F6"/>
          <path class="water-drop water-drop-2" d="M104 24c0 5-4 8-4 8s-4-3-4-8c0-2.5 1.8-4.5 4-4.5s4 2 4 4.5Z" fill="#60A5FA"/>
          <path class="water-drop water-drop-3" d="M132 36c0 5-4 8-4 8s-4-3-4-8c0-2.5 1.8-4.5 4-4.5s4 2 4 4.5Z" fill="#3B82F6"/>
        </g>
        ${plantBody}
        <ellipse cx="100" cy="133" rx="34" ry="7" fill="#78350F"/>
        <path d="M64 133h72l-9 34H73l-9-34Z" fill="#D97706"/>
        <rect x="59" y="128" width="82" height="9" rx="4.5" fill="#F59E0B"/>
      </svg>
    `;
  }

  function triggerPlantAnimation(isLevelUp) {
    if (plantAnimationTimer) {
      clearTimeout(plantAnimationTimer);
    }
    dom.plantStageVisual.classList.remove('is-watering', 'is-growing');
    void dom.plantStageVisual.offsetWidth;
    dom.plantStageVisual.classList.add('is-watering');
    if (isLevelUp) {
      dom.plantStageVisual.classList.add('is-growing');
    }
    plantAnimationTimer = setTimeout(() => {
      dom.plantStageVisual.classList.remove('is-watering', 'is-growing');
    }, 1000);
  }

  function getMonthTransactions() {
    return state.transactions.filter((tx) => tx.date.startsWith(activeMonth));
  }

  function renderHeader() {
    dom.currentMonthLabel.textContent = formatMonthLabel(activeMonth);
    dom.summaryPeriodBadge.textContent = formatMonthLabel(activeMonth);
    const isCurrentMonth = activeMonth === getCurrentMonthISO();
    dom.todayMonthBtn.hidden = isCurrentMonth;
  }

  function renderSummary(monthTx) {
    let income = 0;
    let expense = 0;
    for (const tx of monthTx) {
      if (tx.type === 'income') {
        income += tx.amount;
      } else {
        expense += tx.amount;
      }
    }
    const balance = income - expense;

    dom.summaryIncomeValue.textContent = formatCurrency(income);
    dom.summaryExpenseValue.textContent = formatCurrency(expense);
    dom.summaryBalanceValue.textContent = formatCurrency(balance);

    dom.summaryBalanceValue.classList.remove('text-income', 'text-expense');
    if (balance > 0) {
      dom.summaryBalanceValue.classList.add('text-income');
    } else if (balance < 0) {
      dom.summaryBalanceValue.classList.add('text-expense');
    }
  }

  function renderPlant() {
    const points = state.plant.points;
    const stageIdx = getPlantStageIndex(points);
    const stage = PLANT_STAGES[stageIdx];

    dom.plantStageBadge.textContent = stage.badge;
    if (stageIdx !== lastRenderedPlantStage) {
      dom.plantStageVisual.innerHTML = renderPlantSVG(stageIdx);
      lastRenderedPlantStage = stageIdx;
    }
    dom.plantStageDesc.textContent = stage.desc;
    dom.plantPointsLabel.textContent = `${points} transaksi tercatat`;

    let pct = 100;
    if (stage.nextTarget !== null) {
      const span = stage.nextTarget - stage.minPoints;
      const done = points - stage.minPoints;
      pct = Math.max(0, Math.min(100, Math.round((done / span) * 100)));
      dom.plantProgressText.textContent = `${points} / ${stage.nextTarget} menuju ${stage.nextName}`;
    } else {
      dom.plantProgressText.textContent = 'Tahap Maksimal Tercapai';
    }

    dom.plantProgressFill.style.width = `${pct}%`;
    dom.plantProgressBar.setAttribute('aria-valuenow', String(pct));

    const milestoneItems = dom.plantMilestones.querySelectorAll('li[data-stage]');
    milestoneItems.forEach((li) => {
      const idx = Number(li.getAttribute('data-stage'));
      li.classList.toggle('is-active', idx === stageIdx);
      li.classList.toggle('is-reached', idx < stageIdx);
    });
  }

  function renderCategoryBreakdown(monthTx) {
    const expenses = monthTx.filter((tx) => tx.type === 'expense');
    const totalExpense = expenses.reduce((sum, tx) => sum + tx.amount, 0);
    dom.categoryTotalLabel.textContent = formatCurrency(totalExpense);
    dom.categoryBreakdownList.textContent = '';

    if (expenses.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      const title = document.createElement('p');
      title.className = 'empty-state-title';
      title.textContent = 'Belum ada pengeluaran bulan ini';
      const desc = document.createElement('p');
      desc.className = 'empty-state-desc';
      desc.textContent = 'Pengeluaran per kategori akan muncul di sini setelah transaksi dicatat.';
      empty.append(title, desc);
      dom.categoryBreakdownList.appendChild(empty);
      return;
    }

    const totalsByCat = new Map();
    for (const tx of expenses) {
      totalsByCat.set(tx.category, (totalsByCat.get(tx.category) || 0) + tx.amount);
    }

    const sorted = Array.from(totalsByCat.entries()).sort((a, b) => b[1] - a[1]);

    for (const [category, amount] of sorted) {
      const pct = totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0;

      const row = document.createElement('div');
      row.className = 'category-row';

      const top = document.createElement('div');
      top.className = 'category-row-top';

      const nameEl = document.createElement('span');
      nameEl.className = 'category-name';
      nameEl.textContent = category;

      const amountEl = document.createElement('span');
      amountEl.className = 'category-amount tabular-nums';
      amountEl.textContent = `${formatCurrency(amount)} (${pct}%)`;

      top.append(nameEl, amountEl);

      const track = document.createElement('div');
      track.className = 'progress-track';
      const fill = document.createElement('div');
      fill.className = 'category-bar-fill';
      fill.style.width = `${pct}%`;
      track.appendChild(fill);

      row.append(top, track);
      dom.categoryBreakdownList.appendChild(row);
    }
  }

  function populateFilterSelects(monthTx) {
    const categoriesSet = new Set([
      ...CATEGORIES.expense,
      ...CATEGORIES.income,
      ...monthTx.map((tx) => tx.category)
    ]);
    const accountsSet = new Set([
      ...state.accounts,
      ...monthTx.map((tx) => tx.account)
    ]);

    const prevCat = filters.category;
    dom.filterCategory.textContent = '';
    const allCatOpt = document.createElement('option');
    allCatOpt.value = 'all';
    allCatOpt.textContent = 'Semua Kategori';
    dom.filterCategory.appendChild(allCatOpt);
    Array.from(categoriesSet).sort().forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      dom.filterCategory.appendChild(opt);
    });
    dom.filterCategory.value = categoriesSet.has(prevCat) ? prevCat : 'all';
    filters.category = dom.filterCategory.value;

    const prevAcc = filters.account;
    dom.filterAccount.textContent = '';
    const allAccOpt = document.createElement('option');
    allAccOpt.value = 'all';
    allAccOpt.textContent = 'Semua Akun';
    dom.filterAccount.appendChild(allAccOpt);
    Array.from(accountsSet).forEach((acc) => {
      const opt = document.createElement('option');
      opt.value = acc;
      opt.textContent = acc;
      dom.filterAccount.appendChild(opt);
    });
    dom.filterAccount.value = accountsSet.has(prevAcc) ? prevAcc : 'all';
    filters.account = dom.filterAccount.value;

    const hasActiveFilter = filters.type !== 'all' || filters.category !== 'all' || filters.account !== 'all';
    dom.resetFiltersBtn.hidden = !hasActiveFilter;
  }

  function createIconSvg(type) {
    if (type === 'income') {
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>';
    }
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>';
  }

  function renderTransactionList(monthTx) {
    const filtered = monthTx.filter((tx) => {
      if (filters.type !== 'all' && tx.type !== filters.type) return false;
      if (filters.category !== 'all' && tx.category !== filters.category) return false;
      if (filters.account !== 'all' && tx.account !== filters.account) return false;
      return true;
    });

    dom.transactionList.textContent = '';

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      const title = document.createElement('p');
      title.className = 'empty-state-title';
      title.textContent = monthTx.length === 0
        ? `Belum ada transaksi di ${formatMonthLabel(activeMonth)}`
        : 'Tidak ada transaksi yang cocok dengan filter';
      const desc = document.createElement('p');
      desc.className = 'empty-state-desc';
      desc.textContent = monthTx.length === 0
        ? 'Tekan tombol Catat Transaksi untuk mencatat pemasukan atau pengeluaran pertamamu.'
        : 'Ubah pilihan filter kategori, akun, atau tipe transaksi untuk melihat data lainnya.';
      empty.append(title, desc);
      dom.transactionList.appendChild(empty);
      return;
    }

    const sorted = [...filtered].sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.id.localeCompare(a.id);
    });

    const groups = new Map();
    for (const tx of sorted) {
      if (!groups.has(tx.date)) {
        groups.set(tx.date, []);
      }
      groups.get(tx.date).push(tx);
    }

    for (const [dateStr, items] of groups.entries()) {
      const section = document.createElement('div');
      section.className = 'tx-date-group';

      const dateHeader = document.createElement('h3');
      dateHeader.className = 'tx-date-header tabular-nums';
      dateHeader.textContent = formatDateHeader(dateStr);
      section.appendChild(dateHeader);

      const ul = document.createElement('ul');
      ul.className = 'tx-items';

      for (const tx of items) {
        const li = document.createElement('li');
        li.className = 'tx-item';

        const left = document.createElement('div');
        left.className = 'tx-item-left';

        const iconBox = document.createElement('span');
        iconBox.className = `tx-icon ${tx.type === 'income' ? 'tx-icon-income' : 'tx-icon-expense'}`;
        iconBox.innerHTML = createIconSvg(tx.type);

        const textWrap = document.createElement('div');
        textWrap.className = 'tx-text';

        const titleEl = document.createElement('span');
        titleEl.className = 'tx-title';
        titleEl.textContent = tx.note ? tx.note : tx.category;

        const metaEl = document.createElement('span');
        metaEl.className = 'tx-meta';
        metaEl.textContent = `${tx.category} · ${tx.account}`;

        textWrap.append(titleEl, metaEl);
        left.append(iconBox, textWrap);

        const right = document.createElement('div');
        right.className = 'tx-item-right';

        const amountEl = document.createElement('span');
        amountEl.className = `tx-amount tabular-nums ${tx.type === 'income' ? 'text-income' : 'text-expense'}`;
        amountEl.textContent = `${tx.type === 'income' ? '+' : '-'}${formatCurrency(tx.amount)}`;

        const actions = document.createElement('div');
        actions.className = 'tx-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'tx-action-btn';
        editBtn.setAttribute('aria-label', `Edit transaksi ${tx.note || tx.category}`);
        editBtn.title = 'Edit transaksi';
        editBtn.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
        editBtn.addEventListener('click', () => openTransactionModal(tx));

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'tx-action-btn is-delete';
        deleteBtn.setAttribute('aria-label', `Hapus transaksi ${tx.note || tx.category}`);
        deleteBtn.title = 'Hapus transaksi';
        deleteBtn.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';
        deleteBtn.addEventListener('click', () => deleteTransaction(tx.id));

        actions.append(editBtn, deleteBtn);
        right.append(amountEl, actions);

        li.append(left, right);
        ul.appendChild(li);
      }

      section.appendChild(ul);
      dom.transactionList.appendChild(section);
    }
  }

  function renderAll() {
    const monthTx = getMonthTransactions();
    renderHeader();
    renderSummary(monthTx);
    renderPlant();
    renderCategoryBreakdown(monthTx);
    populateFilterSelects(monthTx);
    renderTransactionList(monthTx);
  }

  function renderMonthView() {
    const monthTx = getMonthTransactions();
    renderHeader();
    renderSummary(monthTx);
    renderCategoryBreakdown(monthTx);
    populateFilterSelects(monthTx);
    renderTransactionList(monthTx);
  }

  function renderFilteredTransactions() {
    const hasActiveFilter = filters.type !== 'all' || filters.category !== 'all' || filters.account !== 'all';
    dom.resetFiltersBtn.hidden = !hasActiveFilter;
    renderTransactionList(getMonthTransactions());
  }

  function setFormType(type, selectedCategory = null) {
    formType = type === 'income' ? 'income' : 'expense';
    dom.typeOptions.forEach((btn) => {
      const isSelected = btn.getAttribute('data-type') === formType;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });

    const list = CATEGORIES[formType];
    dom.txCategory.textContent = '';
    list.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      dom.txCategory.appendChild(opt);
    });
    if (selectedCategory && !list.includes(selectedCategory)) {
      const customOpt = document.createElement('option');
      customOpt.value = selectedCategory;
      customOpt.textContent = selectedCategory;
      dom.txCategory.appendChild(customOpt);
    }
    dom.txCategory.value = selectedCategory || list[0];
  }

  function populateAccountSelect(selectedAccount = null) {
    dom.txAccount.textContent = '';
    state.accounts.forEach((acc) => {
      const opt = document.createElement('option');
      opt.value = acc;
      opt.textContent = acc;
      dom.txAccount.appendChild(opt);
    });
    if (selectedAccount && !state.accounts.includes(selectedAccount)) {
      const customOpt = document.createElement('option');
      customOpt.value = selectedAccount;
      customOpt.textContent = selectedAccount;
      dom.txAccount.appendChild(customOpt);
    }
    dom.txAccount.value = selectedAccount || state.accounts[0];
  }

  function updateAmountPreview() {
    const val = Number(dom.txAmount.value);
    dom.txAmountPreview.textContent = Number.isFinite(val) && val > 0 ? formatCurrency(val) : 'Rp 0';
  }

  function showFormError(message) {
    dom.txFormError.textContent = message;
    dom.txFormError.hidden = !message;
  }

  function openTransactionModal(txToEdit = null) {
    lastFocusedBeforeModal = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    showFormError('');
    if (txToEdit) {
      dom.txModalTitle.textContent = 'Edit Transaksi';
      dom.txSubmitBtn.textContent = 'Perbarui Transaksi';
      dom.txId.value = txToEdit.id;
      setFormType(txToEdit.type, txToEdit.category);
      populateAccountSelect(txToEdit.account);
      dom.txAmount.value = String(txToEdit.amount);
      dom.txDate.value = txToEdit.date;
      dom.txNote.value = txToEdit.note || '';
    } else {
      dom.txModalTitle.textContent = 'Catat Transaksi';
      dom.txSubmitBtn.textContent = 'Simpan Transaksi';
      dom.txId.value = '';
      setFormType('expense');
      populateAccountSelect();
      dom.txAmount.value = '';
      const today = getTodayISO();
      dom.txDate.value = today.startsWith(activeMonth) ? today : `${activeMonth}-01`;
      dom.txNote.value = '';
    }

    updateAmountPreview();
    dom.txModal.hidden = false;
    dom.txAmount.focus();
  }

  function closeTransactionModal() {
    dom.txModal.hidden = true;
    showFormError('');
    if (lastFocusedBeforeModal && document.contains(lastFocusedBeforeModal)) {
      lastFocusedBeforeModal.focus();
    }
    lastFocusedBeforeModal = null;
  }

  function getModalFocusableElements() {
    const dialog = dom.txModal.querySelector('.modal-dialog');
    if (!dialog) return [];
    const selector = 'button:not([disabled]):not([hidden]), input:not([type="hidden"]):not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return Array.from(dialog.querySelectorAll(selector)).filter((el) => el.offsetParent !== null);
  }

  function handleModalKeydown(event) {
    if (dom.txModal.hidden) return;
    if (event.key === 'Escape') {
      closeTransactionModal();
      return;
    }
    if (event.key !== 'Tab') return;

    const focusables = getModalFocusableElements();
    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey) {
      if (document.activeElement === first || !dom.txModal.contains(document.activeElement)) {
        event.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !dom.txModal.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
    }
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    const amount = Number(dom.txAmount.value);
    const category = dom.txCategory.value.trim();
    const account = dom.txAccount.value.trim();
    const date = dom.txDate.value.trim();
    const note = dom.txNote.value.trim().slice(0, 120);
    const editingId = dom.txId.value.trim();

    if (!Number.isFinite(amount) || amount <= 0) {
      showFormError('Masukkan nominal yang valid lebih dari 0.');
      dom.txAmount.focus();
      return;
    }
    if (!isValidDateISO(date)) {
      showFormError('Tanggal harus berformat valid (YYYY-MM-DD).');
      dom.txDate.focus();
      return;
    }
    if (!category || !account) {
      showFormError('Kategori dan akun wajib dipilih.');
      return;
    }

    if (editingId) {
      const idx = state.transactions.findIndex((item) => item.id === editingId);
      if (idx !== -1) {
        state.transactions[idx] = {
          id: editingId,
          type: formType,
          amount,
          category,
          account,
          date,
          note
        };
      }
      saveState();
      activeMonth = date.slice(0, 7);
      syncMonthHash();
      closeTransactionModal();
      renderMonthView();
      showToast('Transaksi berhasil diperbarui.');
      return;
    }

    const prevStageIdx = getPlantStageIndex(state.plant.points);
    const newTx = {
      id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: formType,
      amount,
      category,
      account,
      date,
      note
    };

    state.transactions.push(newTx);
    state.plant.points = state.transactions.length;
    const nextStageIdx = getPlantStageIndex(state.plant.points);
    const leveledUp = nextStageIdx > prevStageIdx;

    saveState();
    activeMonth = date.slice(0, 7);
    syncMonthHash();
    closeTransactionModal();
    renderAll();
    triggerPlantAnimation(leveledUp);

    if (leveledUp) {
      showToast(`Selamat! Tanamanmu tumbuh ke tahap ${PLANT_STAGES[nextStageIdx].name}.`);
    } else {
      showToast('Transaksi tersimpan & tanaman disiram.');
    }
  }

  function deleteTransaction(txId) {
    const idx = state.transactions.findIndex((tx) => tx.id === txId);
    if (idx === -1) return;
    const removedTx = state.transactions[idx];
    state.transactions.splice(idx, 1);
    state.plant.points = state.transactions.length;
    saveState();
    renderAll();
    showToast('Transaksi dihapus.', {
      actionLabel: 'Urungkan',
      duration: 5000,
      onAction: () => {
        const insertAt = Math.min(idx, state.transactions.length);
        state.transactions.splice(insertAt, 0, removedTx);
        state.plant.points = state.transactions.length;
        saveState();
        renderAll();
        showToast('Transaksi dikembalikan.');
      }
    });
  }

  function syncMonthHash() {
    if (window.location.hash !== `#/${activeMonth}`) {
      history.replaceState(null, '', `#/${activeMonth}`);
    }
  }

  function showToast(message, options = {}) {
    const opts = typeof options === 'boolean' ? { isError: options } : options;
    const isError = Boolean(opts.isError);
    const duration = Number.isFinite(opts.duration) ? opts.duration : 3200;

    const toast = document.createElement('div');
    toast.className = isError ? 'toast is-error' : 'toast';

    const textEl = document.createElement('span');
    textEl.textContent = message;
    toast.appendChild(textEl);

    let timerId = null;
    if (opts.actionLabel && typeof opts.onAction === 'function') {
      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = 'toast-undo-btn';
      actionBtn.textContent = opts.actionLabel;
      actionBtn.addEventListener('click', () => {
        if (timerId) clearTimeout(timerId);
        toast.remove();
        opts.onAction();
      });
      toast.appendChild(actionBtn);
    }

    dom.toastContainer.appendChild(toast);

    timerId = setTimeout(() => {
      toast.remove();
    }, duration);
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `monthly-expense-tracker-${getTodayISO()}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    showToast('Data berhasil diekspor ke JSON.');
  }

  function handleImportFile(event) {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const validated = validateImportedPayload(parsed);
        if (!validated.ok) {
          showToast(validated.error, true);
          return;
        }
        state = validated.data;
        saveState();
        renderAll();
        showToast(`Berhasil mengimpor ${state.transactions.length} transaksi.`);
      } catch (_err) {
        showToast('File bukan JSON yang valid.', true);
      }
    };
    reader.onerror = () => {
      showToast('Gagal membaca file JSON.', true);
    };
    reader.readAsText(file);
  }

  function bindEvents() {
    dom.prevMonthBtn.addEventListener('click', () => {
      activeMonth = shiftMonth(activeMonth, -1);
      syncMonthHash();
      renderMonthView();
    });

    dom.nextMonthBtn.addEventListener('click', () => {
      activeMonth = shiftMonth(activeMonth, 1);
      syncMonthHash();
      renderMonthView();
    });

    dom.todayMonthBtn.addEventListener('click', () => {
      activeMonth = getCurrentMonthISO();
      syncMonthHash();
      renderMonthView();
    });

    dom.themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    dom.plantStageVisual.addEventListener('click', () => {
      triggerPlantAnimation(true);
      const stage = PLANT_STAGES[getPlantStageIndex(state.plant.points)];
      showToast(`Tanamanmu berada di tahap ${stage.name} (${state.plant.points} poin).`);
    });

    dom.filterTypeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filters.type = btn.getAttribute('data-filter-type') || 'all';
        dom.filterTypeButtons.forEach((chip) => {
          const active = chip === btn;
          chip.classList.toggle('is-active', active);
          chip.setAttribute('aria-pressed', String(active));
        });
        renderFilteredTransactions();
      });
    });

    dom.filterCategory.addEventListener('change', () => {
      filters.category = dom.filterCategory.value;
      renderFilteredTransactions();
    });

    dom.filterAccount.addEventListener('change', () => {
      filters.account = dom.filterAccount.value;
      renderFilteredTransactions();
    });

    dom.resetFiltersBtn.addEventListener('click', () => {
      filters = { type: 'all', category: 'all', account: 'all' };
      dom.filterTypeButtons.forEach((chip) => {
        const active = chip.getAttribute('data-filter-type') === 'all';
        chip.classList.toggle('is-active', active);
        chip.setAttribute('aria-pressed', String(active));
      });
      dom.filterCategory.value = 'all';
      dom.filterAccount.value = 'all';
      renderFilteredTransactions();
    });

    dom.desktopAddBtn.addEventListener('click', () => openTransactionModal());
    dom.fabAddBtn.addEventListener('click', () => openTransactionModal());
    dom.txModalClose.addEventListener('click', closeTransactionModal);
    dom.txCancelBtn.addEventListener('click', closeTransactionModal);

    dom.txModal.addEventListener('click', (event) => {
      if (event.target === dom.txModal) {
        closeTransactionModal();
      }
    });

    document.addEventListener('keydown', handleModalKeydown);

    dom.typeOptions.forEach((btn) => {
      btn.addEventListener('click', () => {
        setFormType(btn.getAttribute('data-type'));
      });
    });

    dom.txAmount.addEventListener('input', updateAmountPreview);
    dom.txForm.addEventListener('submit', handleFormSubmit);

    dom.exportJsonBtn.addEventListener('click', exportJson);
    dom.importJsonBtn.addEventListener('click', () => dom.importJsonInput.click());
    dom.importJsonInput.addEventListener('change', handleImportFile);
  }

  function init() {
    initTheme();
    state = loadState();
    bindEvents();
    renderAll();
  }

  init();
})();
