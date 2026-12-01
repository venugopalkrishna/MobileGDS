import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

const StatCard = ({
  title,
  value,
  prefix = '',
  suffix = '',
  trend = null,
  trendLabel = 'vs last week',
  icon: Icon,
  gradient = 'gradient-primary',
  delay = 0,
}) => {
  const isPositive = trend >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="glass-card rounded-2xl p-5 relative overflow-hidden group border border-slate-200/80 dark:border-slate-800"
    >
      {/* Background soft glow on hover */}
      <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-indigo-500/5 group-hover:bg-indigo-500/10 blur-xl transition-all" />

      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
            {title}
          </p>
          <h3 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">
            {prefix}
            {typeof value === 'number' ? value.toLocaleString('en-IN') : value}
            {suffix}
          </h3>
        </div>

        {Icon && (
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-md ${gradient} transform group-hover:scale-110 transition-transform duration-300`}
          >
            <Icon size={22} strokeWidth={2.2} />
          </div>
        )}
      </div>

      {trend !== null && (
        <div className="mt-4 flex items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-full ${
              isPositive
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400'
                : 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400'
            }`}
          >
            {isPositive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {isPositive ? `+${trend}%` : `${trend}%`}
          </span>
          <span className="text-slate-400 dark:text-slate-500 font-medium">{trendLabel}</span>
        </div>
      )}
    </motion.div>
  );
};

export default StatCard;
