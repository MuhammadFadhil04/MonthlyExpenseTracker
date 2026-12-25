import React from 'react';

export function LeafIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21V10" />
      <path d="M12 10c0-4.5 3.5-7 7-7 0 4.5-2.5 7-7 7Z" />
      <path d="M12 14c0-3.8-3-6-6-6 0 3.8 2.2 6 6 6Z" />
    </svg>
  );
}

export function ChevronLeftIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

export function ChevronRightIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

export function DownloadIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

export function UploadIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

export function TableIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <line x1="3" y1="9" x2="21" y2="9" />
      <line x1="9" y1="21" x2="9" y2="9" />
    </svg>
  );
}

export function HomeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
    </svg>
  );
}

export function PieChartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
      <path d="M22 12A10 10 0 0 0 12 2v10z" />
    </svg>
  );
}

export function ListIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  );
}

export function TrendingUpIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  );
}

export function PlusIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

export function ArrowUpIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="5 12 12 5 19 12" />
    </svg>
  );
}

export function ArrowDownIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19" />
      <polyline points="19 12 12 19 5 12" />
    </svg>
  );
}

export function EditIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

export function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export function SlidersIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="4" y1="21" x2="4" y2="14" />
      <line x1="4" y1="10" x2="4" y2="3" />
      <line x1="12" y1="21" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12" y2="3" />
      <line x1="20" y1="21" x2="20" y2="16" />
      <line x1="20" y1="12" x2="20" y2="3" />
      <line x1="1" y1="14" x2="7" y2="14" />
      <line x1="9" y1="8" x2="15" y2="8" />
      <line x1="17" y1="16" x2="23" y2="16" />
    </svg>
  );
}

export function AlertTriangleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

export function EyeIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function EyeOffIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
      <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
      <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
      <path d="m2 2 20 20" />
    </svg>
  );
}

export function SunIcon({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  );
}

export function MoonIcon({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

export function SparklesIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
    </svg>
  );
}

export function WalletIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
      <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
    </svg>
  );
}

export function DropletIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
    </svg>
  );
}

export function CheckIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export const CATEGORY_COLORS = {
  'Makan & Minum': '#C2410C',
  Transportasi: '#0284C7',
  'Tagihan & Utilitas': '#B45309',
  Belanja: '#9D174D',
  Kesehatan: '#059669',
  Hiburan: '#D97706',
  Pendidikan: '#4D7C0F',
  Gaji: '#047857',
  Bonus: '#0D9488',
  'Usaha / Freelance': '#0F766E',
  Investasi: '#15803D',
  Hadiah: '#BE123C',
  Lainnya: '#7C5863',
};

export function getCategoryColor(category) {
  return CATEGORY_COLORS[category] || '#7C5863';
}

export function CategoryIcon({ category, size = 16 }) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
  };

  switch (category) {
    case 'Makan & Minum':
      return (
        <svg {...props}>
          <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
          <path d="M7 2v20" />
          <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
        </svg>
      );
    case 'Transportasi':
      return (
        <svg {...props}>
          <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2-4H8L6 10l-2.5 1.1C2.7 11.3 2 12.1 2 13v3c0 .6.4 1 1 1h2" />
          <circle cx="7" cy="17" r="2" />
          <path d="M9 17h6" />
          <circle cx="17" cy="17" r="2" />
        </svg>
      );
    case 'Tagihan & Utilitas':
      return (
        <svg {...props}>
          <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
      );
    case 'Belanja':
      return (
        <svg {...props}>
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      );
    case 'Kesehatan':
      return (
        <svg {...props}>
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
      );
    case 'Hiburan':
      return (
        <svg {...props}>
          <rect width="20" height="15" x="2" y="7" rx="2" />
          <polyline points="17 2 12 7 7 2" />
        </svg>
      );
    case 'Pendidikan':
      return (
        <svg {...props}>
          <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
        </svg>
      );
    case 'Gaji':
      return (
        <svg {...props}>
          <rect width="20" height="12" x="2" y="6" rx="2" />
          <circle cx="12" cy="12" r="2" />
          <path d="M6 12h.01M18 12h.01" />
        </svg>
      );
    case 'Bonus':
    case 'Hadiah':
      return (
        <svg {...props}>
          <rect x="3" y="8" width="18" height="4" rx="1" />
          <path d="M12 8v13" />
          <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
          <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
        </svg>
      );
    case 'Usaha / Freelance':
      return (
        <svg {...props}>
          <rect width="20" height="14" x="2" y="7" rx="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      );
    case 'Investasi':
      return (
        <svg {...props}>
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <path d="M12 2 2 7l10 5 10-5-10-5Z" />
          <path d="m2 17 10 5 10-5" />
          <path d="m2 12 10 5 10-5" />
        </svg>
      );
  }
}

export const PlantSVG = React.memo(function PlantSVG({ stageIndex }) {
  const skyColors = [
    ['#F5EDE2', '#E8DAC8'], // Seed: warm morning linen
    ['#EEF5EE', '#DCEADE'], // Sprout: soft dew sage
    ['#E8F4EB', '#CEE5D5'], // Young: fresh garden light
    ['#FDF0E6', '#F4DFD1'], // Blooming: golden hour apricot
    ['#FBF3DE', '#EFDFB9'], // Fruiting: lush sunlit harvest
  ];
  const [skyTop, skyBot] = skyColors[Math.min(stageIndex, 4)];

  return (
    <svg
      className="block h-[182px] w-[204px]"
      viewBox="0 0 200 182"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="plantHalo" cx="50%" cy="46%" r="54%">
          <stop offset="0%" stopColor={skyTop} stopOpacity="1" />
          <stop offset="100%" stopColor={skyBot} stopOpacity="0.65" />
        </radialGradient>
        <linearGradient id="potBody" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#B4532A" />
          <stop offset="32%" stopColor="#D97343" />
          <stop offset="70%" stopColor="#C25E32" />
          <stop offset="100%" stopColor="#8A3818" />
        </linearGradient>
        <linearGradient id="potRim" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#C66135" />
          <stop offset="30%" stopColor="#EA8A5B" />
          <stop offset="72%" stopColor="#D16B3E" />
          <stop offset="100%" stopColor="#9A411E" />
        </linearGradient>
        <linearGradient id="soilGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#5D3722" />
          <stop offset="100%" stopColor="#3B2012" />
        </linearGradient>
        <linearGradient id="leafLight" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="55%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <linearGradient id="leafDeep" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#065F46" />
        </linearGradient>
        <linearGradient id="trunkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#6B3A1E" />
          <stop offset="45%" stopColor="#9A5C35" />
          <stop offset="100%" stopColor="#5A2F16" />
        </linearGradient>
        <radialGradient id="fruitRed" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FCA5A5" />
          <stop offset="42%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#881337" />
        </radialGradient>
        <radialGradient id="fruitGold" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="45%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>
      </defs>

      {/* Soft botanical conservatory backdrop */}
      <circle cx="100" cy="86" r="72" fill="url(#plantHalo)" />
      {/* Sunbeam arc */}
      <circle cx="100" cy="86" r="60" stroke="#C68B2C" strokeOpacity="0.14" strokeWidth="1" strokeDasharray="3 5" />

      {/* Gentle ambient sunlit motes */}
      <circle className="plant-pollen" cx="56" cy="58" r="2.2" fill="#D9A760" />
      <circle className="plant-pollen plant-pollen-2" cx="146" cy="48" r="1.8" fill="#D9A760" />
      <circle className="plant-pollen plant-pollen-3" cx="136" cy="96" r="1.5" fill="#10B981" />

      {/* Ground shadow under pot */}
      <ellipse cx="100" cy="171" rx="36" ry="5" fill="#2A0C14" fillOpacity="0.16" />

      {/* Watering droplets */}
      <g className="plant-water-drops">
        <path className="water-drop water-drop-1" d="M72 34c0 5-4 8-4 8s-4-3-4-8c0-2.5 1.8-4.5 4-4.5s4 2 4 4.5Z" fill="#38BDF8" />
        <path className="water-drop water-drop-2" d="M102 22c0 5.5-4.2 8.5-4.2 8.5s-4.2-3-4.2-8.5c0-2.6 1.9-4.7 4.2-4.7s4.2 2.1 4.2 4.7Z" fill="#0EA5E9" />
        <path className="water-drop water-drop-3" d="M132 36c0 5-4 8-4 8s-4-3-4-8c0-2.5 1.8-4.5 4-4.5s4 2 4 4.5Z" fill="#38BDF8" />
        <path className="water-drop water-drop-4" d="M88 44c0 3.8-3 6-3 6s-3-2.2-3-6c0-1.9 1.4-3.4 3-3.4s3 1.5 3 3.4Z" fill="#7DD3FC" />
      </g>

      {/* Water ripple on soil */}
      <ellipse className="water-ripple" cx="100" cy="133" rx="22" ry="5" stroke="#38BDF8" strokeWidth="1.8" fill="none" />

      {/* Golden sparkle bursts on interaction/growth */}
      <g className="plant-sparkle">
        <path d="M62 72l2.2 5.2L69.5 79l-5.3 1.8L62 86l-2.2-5.2L54.5 79l5.3-1.8Z" fill="#F59E0B" />
        <path d="M140 62l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8Z" fill="#F59E0B" />
        <path d="M100 28l1.6 3.8 3.8 1.6-3.8 1.6-1.6 3.8-1.6-3.8-3.8-1.6 3.8-1.6Z" fill="#FDE047" />
      </g>

      {/* Back soil mound */}
      <ellipse cx="100" cy="132" rx="34" ry="7.5" fill="url(#soilGrad)" />

      {/* Stage 0: Benih */}
      {stageIndex === 0 && (
        <g className="plant-canopy">
          <ellipse cx="100" cy="127" rx="10" ry="6.5" transform="rotate(-12 100 127)" fill="#9A5C35" />
          <path d="M94 125c3-2 7-2 11 0" stroke="#D9A760" strokeWidth="1.2" strokeOpacity="0.6" strokeLinecap="round" />
          <path d="M101 122c0-7 5-11 11-11-1.5 6.5-5.5 10.5-11 11Z" fill="url(#leafLight)" />
        </g>
      )}

      {/* Stage 1: Tunas */}
      {stageIndex === 1 && (
        <g className="plant-canopy">
          <path d="M100 132C100 118 98 110 100 98" stroke="#059669" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M99 112C85 110 78 100 77 90c11.5 1 20.5 9.5 22 22Z" fill="url(#leafLight)" />
          <path d="M98 111c-8-4-14-10-18-17" stroke="#ECFDF5" strokeWidth="1" strokeOpacity="0.45" strokeLinecap="round" />
          <path d="M100 106c13-2 20-11 21-20-11 1-19.5 9-21 20Z" fill="url(#leafDeep)" />
          <path d="M101 105c7.5-3.5 13-9.5 16.5-15.5" stroke="#ECFDF5" strokeWidth="1" strokeOpacity="0.4" strokeLinecap="round" />
        </g>
      )}

      {/* Stage 2: Tanaman Muda */}
      {stageIndex === 2 && (
        <g className="plant-canopy">
          <path d="M100 132C100 112 99 95 100 74" stroke="#047857" strokeWidth="4.6" strokeLinecap="round" />
          <path d="M100 120c-16-2-25-13-26-24 13.5 1 24 10 26 24Z" fill="url(#leafLight)" />
          <path d="M100 112c16-2 25-13 26-24-13.5 1-24 10-26 24Z" fill="url(#leafDeep)" />
          <path d="M100 98c-14-2-21-12-22-21 11.5 1 20 8.5 22 21Z" fill="url(#leafDeep)" />
          <path d="M100 88c13-3 20-12 19-21-10.5 1.5-18 9-19 21Z" fill="url(#leafLight)" />
          <path d="M100 76c-4-9-2-16 4-21 4.5 6.5 3 15-4 21Z" fill="url(#leafLight)" />
          <path d="M99 119c-9-4.5-16-12-20-19" stroke="#ECFDF5" strokeWidth="1" strokeOpacity="0.42" strokeLinecap="round" />
          <path d="M101 111c9-4.5 16-12 20-19" stroke="#ECFDF5" strokeWidth="1" strokeOpacity="0.4" strokeLinecap="round" />
        </g>
      )}

      {/* Stage 3: Berbunga */}
      {stageIndex === 3 && (
        <g className="plant-canopy">
          <path d="M100 132C100 108 100 88 100 66" stroke="#065F46" strokeWidth="5.2" strokeLinecap="round" />
          <path d="M100 104C90 98 84 91 76 84" stroke="#065F46" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M100 97C110 90 116 84 125 78" stroke="#065F46" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M100 120c-17-2-27-13-28-24 14 1 25.5 10 28 24Z" fill="url(#leafDeep)" />
          <path d="M100 113c17-2 27-13 28-24-14 1-25.5 10-28 24Z" fill="url(#leafLight)" />
          <path d="M99 95c-10-4-14-12-13-19 8.5 2 13 9.5 13 19Z" fill="url(#leafLight)" />
          <path d="M101 87c10-4 14-11 13-18-8.5 2-13 9-13 18Z" fill="url(#leafDeep)" />

          {/* Left Rose Blossom */}
          <g transform="translate(75 81)">
            <circle cx="0" cy="-6" r="5" fill="#F472B6" />
            <circle cx="6" cy="-2" r="5" fill="#FB7185" />
            <circle cx="3.8" cy="5" r="5" fill="#F472B6" />
            <circle cx="-3.8" cy="5" r="5" fill="#FB7185" />
            <circle cx="-6" cy="-2" r="5" fill="#F472B6" />
            <circle cx="0" cy="0" r="3.8" fill="#FDE047" />
          </g>

          {/* Right Rose Blossom */}
          <g transform="translate(125 75)">
            <circle cx="0" cy="-5.5" r="4.8" fill="#FB7185" />
            <circle cx="5.5" cy="-1.8" r="4.8" fill="#F472B6" />
            <circle cx="3.5" cy="4.8" r="4.8" fill="#FDA4AF" />
            <circle cx="-3.5" cy="4.8" r="4.8" fill="#FB7185" />
            <circle cx="-5.5" cy="-1.8" r="4.8" fill="#F472B6" />
            <circle cx="0" cy="0" r="3.6" fill="#FDE047" />
          </g>

          {/* Crown Golden-Rose Blossom */}
          <g transform="translate(100 56)">
            <circle cx="0" cy="-7" r="6" fill="#F43F5E" fillOpacity="0.88" />
            <circle cx="6.8" cy="-2.2" r="6" fill="#FB7185" />
            <circle cx="4.2" cy="5.8" r="6" fill="#F472B6" />
            <circle cx="-4.2" cy="5.8" r="6" fill="#FB7185" />
            <circle cx="-6.8" cy="-2.2" r="6" fill="#F43F5E" fillOpacity="0.88" />
            <circle cx="0" cy="0" r="4.4" fill="#FDE047" />
            <circle cx="0" cy="0" r="2" fill="#D97706" />
          </g>
        </g>
      )}

      {/* Stage 4: Pohon Berbuah */}
      {stageIndex >= 4 && (
        <g className="plant-canopy">
          {/* Trunk & roots */}
          <path d="M93 132C94 114 96 98 96 78h8c0 20 2 36 3 54Z" fill="url(#trunkGrad)" />
          <path d="M98 98C88 92 80 86 74 79" stroke="#6B3A1E" strokeWidth="4.8" strokeLinecap="round" />
          <path d="M102 94C112 88 120 82 127 75" stroke="#6B3A1E" strokeWidth="4.8" strokeLinecap="round" />

          {/* Layered lush canopy */}
          <circle cx="72" cy="80" r="23" fill="#047857" />
          <circle cx="128" cy="79" r="23" fill="#065F46" />
          <circle cx="100" cy="52" r="24" fill="#10B981" />
          <circle cx="84" cy="64" r="22" fill="#059669" />
          <circle cx="116" cy="64" r="22" fill="#34D399" />
          <circle cx="100" cy="73" r="26" fill="url(#leafLight)" />
          <circle cx="100" cy="48" r="16" fill="#6EE7B7" fillOpacity="0.45" />

          {/* Subtle golden & crimson fruits */}
          <g>
            <circle cx="78" cy="76" r="6.8" fill="url(#fruitRed)" />
            <circle cx="76" cy="74" r="1.8" fill="#FEE2E2" fillOpacity="0.8" />
          </g>
          <g>
            <circle cx="118" cy="60" r="6.5" fill="url(#fruitGold)" />
            <circle cx="116" cy="58" r="1.8" fill="#FEF9C3" fillOpacity="0.85" />
          </g>
          <g>
            <circle cx="100" cy="82" r="6.8" fill="url(#fruitGold)" />
            <circle cx="98" cy="80" r="1.8" fill="#FEF9C3" fillOpacity="0.85" />
          </g>
          <g>
            <circle cx="124" cy="82" r="6" fill="url(#fruitRed)" />
            <circle cx="122" cy="80" r="1.5" fill="#FEE2E2" fillOpacity="0.8" />
          </g>
          <g>
            <circle cx="95" cy="50" r="5.6" fill="url(#fruitRed)" />
            <circle cx="93.5" cy="48.5" r="1.4" fill="#FEE2E2" fillOpacity="0.8" />
          </g>
        </g>
      )}

      {/* Terracotta Ceramic Pot */}
      <path d="M64 134h72l-8.5 34.5a3 3 0 0 1-2.9 2.3H75.4a3 3 0 0 1-2.9-2.3L64 134Z" fill="url(#potBody)" />
      {/* Rim under-shadow */}
      <path d="M65.5 137.5h69l-1 4h-67l-1-4Z" fill="#5A220D" fillOpacity="0.28" />
      {/* Glossy vertical ceramic highlight */}
      <path d="M77 141h6l3 24h-5.5L77 141Z" fill="#FFF7ED" fillOpacity="0.22" />
      {/* Pot Rim */}
      <rect x="59" y="128" width="82" height="9.5" rx="4.75" fill="url(#potRim)" />
      <rect x="65" y="130" width="28" height="2.2" rx="1.1" fill="#FFEDD5" fillOpacity="0.38" />
      {/* Brass emblem band */}
      <line x1="72" y1="156" x2="128" y2="156" stroke="#F0D3A0" strokeOpacity="0.38" strokeWidth="1.5" />
    </svg>
  );
});
