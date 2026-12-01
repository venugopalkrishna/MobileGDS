import React from 'react';
import { motion } from 'framer-motion';
import { Breadcrumb } from 'antd';
import { Link } from 'react-router-dom';

const PageHeader = ({
  title,
  subtitle,
  breadcrumbs = [],
  extra = null,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
    >
      <div>
        {breadcrumbs.length > 0 && (
          <Breadcrumb
            className="mb-1.5 text-xs text-slate-500"
            items={[
              { title: <Link to="/">Home</Link> },
              ...breadcrumbs.map((b) => ({
                title: b.path ? <Link to={b.path}>{b.title}</Link> : b.title,
              })),
            ]}
          />
        )}
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {subtitle}
          </p>
        )}
      </div>

      {extra && <div className="flex items-center gap-3">{extra}</div>}
    </motion.div>
  );
};

export default PageHeader;
