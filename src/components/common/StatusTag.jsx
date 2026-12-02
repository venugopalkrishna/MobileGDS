import React from 'react';

const STATUS_CONFIGS = {
  POSTED: { bg: 'bg-brand-50 text-brand-700 border-brand-200', dot: 'bg-brand-600', label: 'Posted' },
  CONFIRMED: { bg: 'bg-brand-50 text-brand-700 border-brand-200', dot: 'bg-brand-600', label: 'Confirmed' },
  IN_STOCK: { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500', label: 'In Stock' },
  SOLD: { bg: 'bg-sky-50 text-sky-700 border-sky-200', dot: 'bg-sky-500', label: 'Sold' },
  RETURNED: { bg: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500', label: 'Returned' },
  DAMAGED: { bg: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500', label: 'Damaged' },
  RECEIVED: { bg: 'bg-teal-50 text-teal-700 border-teal-200', dot: 'bg-teal-500', label: 'Received' },
  PROCESSED: { bg: 'bg-brand-50 text-brand-700 border-brand-200', dot: 'bg-brand-600', label: 'Processed' },
  ACTIVE: { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500', label: 'Active' },
  INACTIVE: { bg: 'bg-slate-100 text-slate-600 border-slate-200', dot: 'bg-slate-400', label: 'Inactive' },
  LOW_STOCK: { bg: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500', label: 'Low Stock' },
};

const StatusTag = ({ status }) => {
  const normalized = (status || '').toUpperCase().replace(/\s+/g, '_');
  const config = STATUS_CONFIGS[normalized] || {
    bg: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-400',
    label: status || 'Unknown',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.bg}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
};

export default StatusTag;
