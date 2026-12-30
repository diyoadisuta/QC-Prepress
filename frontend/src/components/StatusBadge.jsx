import React from 'react';

export function StatusBadge({ status, className = '' }) {
  const s = String(status || 'PENDING').toUpperCase();
  let cls =
    'bg-blue-500/12 text-blue-600 dark:text-blue-400 border-blue-500/25';

  if (s === 'PASS' || s === 'APPROVED' || s === 'RESOLVED') {
    cls = 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/25';
  } else if (
    s === 'FAIL' ||
    s === 'REJECTED' ||
    s === 'REVISION_REQUIRED' ||
    s === 'CRITICAL' ||
    s === 'OPEN'
  ) {
    cls = 'bg-rose-500/12 text-rose-700 dark:text-rose-400 border-rose-500/25';
  } else if (
    s === 'WARN' ||
    s.startsWith('WAITING') ||
    s === 'MAJOR' ||
    s === 'APPROVED_WITH_NOTE'
  ) {
    cls = 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30';
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${cls} ${className}`}
    >
      {s}
    </span>
  );
}
