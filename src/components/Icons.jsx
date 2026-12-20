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

export const PlantSVG = React.memo(function PlantSVG({ stageIndex }) {
  return (
    <svg className="w-[168px] h-[168px] block" viewBox="0 0 200 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g className="plant-water-drops">
        <path className="water-drop water-drop-1" d="M74 34c0 5-4 8-4 8s-4-3-4-8c0-2.5 1.8-4.5 4-4.5s4 2 4 4.5Z" fill="#3B82F6" />
        <path className="water-drop water-drop-2" d="M104 24c0 5-4 8-4 8s-4-3-4-8c0-2.5 1.8-4.5 4-4.5s4 2 4 4.5Z" fill="#60A5FA" />
        <path className="water-drop water-drop-3" d="M132 36c0 5-4 8-4 8s-4-3-4-8c0-2.5 1.8-4.5 4-4.5s4 2 4 4.5Z" fill="#3B82F6" />
      </g>

      {stageIndex === 0 && (
        <g className="plant-canopy">
          <ellipse cx="100" cy="128" rx="9" ry="6" fill="#A16207" />
          <path d="M100 123c0-5 4-8 8-8-1 5-4 8-8 8Z" fill="#10B981" />
        </g>
      )}

      {stageIndex === 1 && (
        <g className="plant-canopy">
          <path d="M100 132V104" stroke="#059669" strokeWidth="4" strokeLinecap="round" />
          <path d="M100 112c-12-2-18-11-18-18 10 0 18 7 18 18Z" fill="#34D399" />
          <path d="M100 107c12-2 18-11 18-18-10 0-18 7-18 18Z" fill="#10B981" />
        </g>
      )}

      {stageIndex === 2 && (
        <g className="plant-canopy">
          <path d="M100 132V82" stroke="#047857" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M100 118c-15-2-23-12-23-21 12 0 21 8 23 21Z" fill="#34D399" />
          <path d="M100 108c15-2 23-12 23-21-12 0-21 8-23 21Z" fill="#10B981" />
          <path d="M100 94c-12-2-19-11-19-18 10 0 17 7 19 18Z" fill="#10B981" />
          <path d="M100 84c11-3 17-12 16-20-9 1-16 8-16 20Z" fill="#34D399" />
        </g>
      )}

      {stageIndex === 3 && (
        <g className="plant-canopy">
          <path d="M100 132V74" stroke="#047857" strokeWidth="5" strokeLinecap="round" />
          <path d="M100 104L82 88" stroke="#047857" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M100 96L118 82" stroke="#047857" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M100 118c-15-2-24-12-24-21 12 0 22 8 24 21Z" fill="#10B981" />
          <path d="M100 110c15-2 24-12 24-21-12 0-22 8-24 21Z" fill="#34D399" />
          <circle cx="80" cy="84" r="9" fill="#F472B6" />
          <circle cx="80" cy="84" r="3.5" fill="#FDE047" />
          <circle cx="120" cy="79" r="9" fill="#FB7185" />
          <circle cx="120" cy="79" r="3.5" fill="#FDE047" />
          <circle cx="100" cy="64" r="10" fill="#F472B6" />
          <circle cx="100" cy="64" r="4" fill="#FDE047" />
        </g>
      )}

      {stageIndex >= 4 && (
        <g className="plant-canopy">
          <path d="M100 132V78" stroke="#92400E" strokeWidth="8" strokeLinecap="round" />
          <path d="M100 96L83 80" stroke="#92400E" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M100 92L117 77" stroke="#92400E" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="100" cy="66" r="28" fill="#10B981" />
          <circle cx="77" cy="79" r="21" fill="#059669" />
          <circle cx="123" cy="79" r="21" fill="#34D399" />
          <circle cx="100" cy="52" r="20" fill="#34D399" />
          <circle cx="80" cy="76" r="6" fill="#EF4444" />
          <circle cx="116" cy="64" r="6" fill="#F59E0B" />
          <circle cx="101" cy="82" r="6" fill="#EF4444" />
          <circle cx="123" cy="84" r="5.5" fill="#F59E0B" />
        </g>
      )}

      <ellipse cx="100" cy="133" rx="34" ry="7" fill="#78350F" />
      <path d="M64 133h72l-9 34H73l-9-34Z" fill="#D97706" />
      <rect x="59" y="128" width="82" height="9" rx="4.5" fill="#F59E0B" />
    </svg>
  );
});
