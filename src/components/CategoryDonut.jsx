import React, { useMemo, useState } from 'react';
import { formatIDR } from '../lib/finance';
import { CategoryIcon, getCategoryColor } from './Icons';

const RADIUS = 62;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function CategoryDonut({ categoryRows, totalExpense, privacyMode = false, compact = false }) {
  const [hoveredCat, setHoveredCat] = useState(null);

  const segments = useMemo(() => {
    const spentRows = categoryRows.filter((row) => row.spent > 0);
    const total = totalExpense > 0 ? totalExpense : spentRows.reduce((acc, r) => acc + r.spent, 0);
    if (total <= 0) return [];

    let cumulativePct = 0;
    const gapPx = spentRows.length > 1 ? 2.5 : 0;

    return spentRows.map((row) => {
      const ratio = row.spent / total;
      const rawLength = ratio * CIRCUMFERENCE;
      const dashLength = Math.max(0, rawLength - gapPx);
      const offset = -(cumulativePct * CIRCUMFERENCE);
      cumulativePct += ratio;
      return {
        ...row,
        color: getCategoryColor(row.category),
        dashArray: `${dashLength} ${CIRCUMFERENCE}`,
        dashOffset: offset,
      };
    });
  }, [categoryRows, totalExpense]);

  const activeSegment = segments.find((s) => s.category === hoveredCat) || null;
  const maskValue = (val) => (privacyMode ? 'Rp ••••••' : formatIDR(val));

  if (segments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl bg-[var(--bg-subtle)] px-4 py-6 text-center">
        <div className="relative h-24 w-24">
          <svg viewBox="0 0 160 160" className="h-full w-full" aria-hidden="true">
            <circle
              cx="80"
              cy="80"
              r={RADIUS}
              fill="none"
              stroke="var(--border-strong)"
              strokeWidth="14"
              strokeDasharray="6 6"
              opacity="0.45"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-[0.75rem] font-medium text-[var(--text-secondary)]">
            0%
          </span>
        </div>
        <p className="m-0 text-[0.8125rem] text-[var(--text-secondary)]">
          Belum ada pengeluaran untuk divisualisasikan.
        </p>
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center gap-5 ${compact ? '' : 'sm:flex-row sm:items-center sm:gap-8'}`}>
      <div className={`relative shrink-0 ${compact ? 'h-[156px] w-[156px]' : 'h-[192px] w-[192px]'}`}>
        <svg
          viewBox="0 0 160 160"
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={`Distribusi pengeluaran berdasarkan kategori, total ${formatIDR(totalExpense)}`}
        >
          <circle
            cx="80"
            cy="80"
            r={RADIUS}
            fill="none"
            stroke="var(--bg-subtle)"
            strokeWidth="18"
          />
          {segments.map((seg) => {
            const isHovered = hoveredCat === seg.category;
            const isDimmed = hoveredCat !== null && !isHovered;
            return (
              <circle
                key={seg.category}
                cx="80"
                cy="80"
                r={RADIUS}
                fill="none"
                stroke={seg.color}
                strokeWidth={isHovered ? 22 : 18}
                strokeDasharray={seg.dashArray}
                strokeDashoffset={seg.dashOffset}
                strokeLinecap="butt"
                opacity={isDimmed ? 0.35 : 1}
                className="donut-segment cursor-pointer"
                onMouseEnter={() => setHoveredCat(seg.category)}
                onMouseLeave={() => setHoveredCat(null)}
              />
            );
          })}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
          <span className="max-w-full truncate text-[0.6875rem] font-medium tracking-[0.02em] text-[var(--text-secondary)]">
            {activeSegment ? activeSegment.category : 'Total Keluar'}
          </span>
          <span className={`font-display mt-0.5 font-semibold tracking-[-0.02em] text-[var(--text-primary)] tabular-nums ${compact ? 'text-[0.9375rem]' : 'text-[1.125rem]'}`}>
            {maskValue(activeSegment ? activeSegment.spent : totalExpense)}
          </span>
          {activeSegment && (
            <span
              className="mt-0.5 rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold tabular-nums"
              style={{
                backgroundColor: `${activeSegment.color}1F`,
                color: activeSegment.color,
              }}
            >
              {activeSegment.sharePct}%
            </span>
          )}
        </div>
      </div>

      <ul className={`m-0 grid w-full list-none gap-2 p-0 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
        {segments.slice(0, compact ? 4 : segments.length).map((seg) => {
          const isHovered = hoveredCat === seg.category;
          return (
            <li key={seg.category}>
              <button
                type="button"
                onMouseEnter={() => setHoveredCat(seg.category)}
                onMouseLeave={() => setHoveredCat(null)}
                onFocus={() => setHoveredCat(seg.category)}
                onBlur={() => setHoveredCat(null)}
                className={`flex w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-left transition-all ${
                  isHovered
                    ? 'border-[var(--border-strong)] bg-[var(--bg-subtle)]'
                    : 'border-transparent hover:bg-[var(--bg-row-hover)]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: `${seg.color}1C`,
                      color: seg.color,
                    }}
                    aria-hidden="true"
                  >
                    <CategoryIcon category={seg.category} size={14} />
                  </span>
                  <div className="min-w-0">
                    <span className="block truncate text-[0.8125rem] font-semibold text-[var(--text-primary)]">
                      {seg.category}
                    </span>
                    <span className="block text-[0.75rem] text-[var(--text-secondary)] tabular-nums">
                      {seg.sharePct}%
                    </span>
                  </div>
                </div>
                <span className="shrink-0 text-[0.8125rem] font-semibold text-[var(--text-primary)] tabular-nums">
                  {maskValue(seg.spent)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
