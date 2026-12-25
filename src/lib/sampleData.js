import { DEFAULT_ACCOUNTS, shiftMonth } from './finance';

export function buildSampleData(activeMonth) {
  const prevMonth = shiftMonth(activeMonth, -1);
  const twoMonthsAgo = shiftMonth(activeMonth, -2);
  const threeMonthsAgo = shiftMonth(activeMonth, -3);

  const clampDay = (monthStr, day) => {
    const [y, m] = monthStr.split('-').map(Number);
    const maxDay = new Date(y, m, 0).getDate();
    return `${monthStr}-${String(Math.min(day, maxDay)).padStart(2, '0')}`;
  };

  const transactions = [
    // Current month
    { id: 'demo_1', type: 'income', amount: 8500000, category: 'Gaji', account: 'Rekening Bank', date: clampDay(activeMonth, 1), note: 'Gaji bulanan' },
    { id: 'demo_2', type: 'income', amount: 1750000, category: 'Usaha / Freelance', account: 'E-Wallet', date: clampDay(activeMonth, 12), note: 'Proyek desain UI' },
    { id: 'demo_3', type: 'expense', amount: 1250000, category: 'Tagihan & Utilitas', account: 'Rekening Bank', date: clampDay(activeMonth, 3), note: 'Listrik, internet & air' },
    { id: 'demo_4', type: 'expense', amount: 85000, category: 'Makan & Minum', account: 'E-Wallet', date: clampDay(activeMonth, 5), note: 'Makan siang & kopi susu' },
    { id: 'demo_5', type: 'expense', amount: 420000, category: 'Belanja', account: 'Rekening Bank', date: clampDay(activeMonth, 8), note: 'Belanja kebutuhan dapur' },
    { id: 'demo_6', type: 'expense', amount: 185000, category: 'Transportasi', account: 'E-Wallet', date: clampDay(activeMonth, 10), note: 'Top up kartu commuter & ojek' },
    { id: 'demo_7', type: 'expense', amount: 310000, category: 'Makan & Minum', account: 'Tunai', date: clampDay(activeMonth, 14), note: 'Makan malam keluarga' },
    { id: 'demo_8', type: 'expense', amount: 245000, category: 'Hiburan', account: 'E-Wallet', date: clampDay(activeMonth, 16), note: 'Langganan streaming & bioskop' },
    { id: 'demo_9', type: 'expense', amount: 160000, category: 'Kesehatan', account: 'Tunai', date: clampDay(activeMonth, 19), note: 'Vitamin & apotek' },
    { id: 'demo_10', type: 'expense', amount: 350000, category: 'Pendidikan', account: 'Rekening Bank', date: clampDay(activeMonth, 20), note: 'Buku & kursus online' },
    { id: 'demo_11', type: 'expense', amount: 95000, category: 'Makan & Minum', account: 'E-Wallet', date: clampDay(activeMonth, 22), note: 'Sarapan & roti artisan' },

    // Previous month
    { id: 'demo_p1', type: 'income', amount: 8500000, category: 'Gaji', account: 'Rekening Bank', date: clampDay(prevMonth, 1), note: 'Gaji bulanan' },
    { id: 'demo_p2', type: 'expense', amount: 1200000, category: 'Tagihan & Utilitas', account: 'Rekening Bank', date: clampDay(prevMonth, 4), note: 'Listrik & internet' },
    { id: 'demo_p3', type: 'expense', amount: 980000, category: 'Makan & Minum', account: 'E-Wallet', date: clampDay(prevMonth, 11), note: 'Konsumsi bulanan' },
    { id: 'demo_p4', type: 'expense', amount: 750000, category: 'Belanja', account: 'Rekening Bank', date: clampDay(prevMonth, 15), note: 'Perlengkapan rumah' },
    { id: 'demo_p5', type: 'expense', amount: 420000, category: 'Transportasi', account: 'Tunai', date: clampDay(prevMonth, 20), note: 'BBM & parkir' },

    // 2 months ago
    { id: 'demo_m2_1', type: 'income', amount: 8200000, category: 'Gaji', account: 'Rekening Bank', date: clampDay(twoMonthsAgo, 1), note: 'Gaji bulanan' },
    { id: 'demo_m2_2', type: 'income', amount: 900000, category: 'Bonus', account: 'Rekening Bank', date: clampDay(twoMonthsAgo, 18), note: 'Bonus kuartal' },
    { id: 'demo_m2_3', type: 'expense', amount: 2650000, category: 'Tagihan & Utilitas', account: 'Rekening Bank', date: clampDay(twoMonthsAgo, 5), note: 'Tagihan rutin & servis' },
    { id: 'demo_m2_4', type: 'expense', amount: 1120000, category: 'Makan & Minum', account: 'E-Wallet', date: clampDay(twoMonthsAgo, 14), note: 'Makan luar & kopi' },

    // 3 months ago
    { id: 'demo_m3_1', type: 'income', amount: 8200000, category: 'Gaji', account: 'Rekening Bank', date: clampDay(threeMonthsAgo, 1), note: 'Gaji bulanan' },
    { id: 'demo_m3_2', type: 'expense', amount: 2900000, category: 'Belanja', account: 'Rekening Bank', date: clampDay(threeMonthsAgo, 10), note: 'Belanja bulanan' },
    { id: 'demo_m3_3', type: 'expense', amount: 1400000, category: 'Makan & Minum', account: 'Tunai', date: clampDay(threeMonthsAgo, 19), note: 'Konsumsi rutin' },
  ];

  return {
    version: 1,
    currency: 'IDR',
    monthlyBudget: 4500000,
    categoryBudgets: {
      'Makan & Minum': 1200000,
      'Tagihan & Utilitas': 1500000,
      Belanja: 700000,
      Transportasi: 500000,
      Hiburan: 300000,
    },
    accounts: [...DEFAULT_ACCOUNTS],
    plant: { points: transactions.length },
    transactions,
  };
}
