import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  ShoppingCart,
  Receipt,
  Database,
  Boxes,
  BookOpen,
  FolderGit2,
  ChevronDown,
  Smartphone,
  Tag,
  Users,
  Truck,
  RotateCcw,
  Sparkles,
  ClipboardList,
  Wallet,
  Landmark,
  FileSpreadsheet,
  AlertTriangle,
  History,
  TrendingDown,
  Layers,
  Search,
  DollarSign,
  Settings,
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '../../context/AuthContext';

const NAV_SECTIONS = [
  {
    title: 'MAIN',
    items: [
      {
        path: '/',
        label: 'Dashboard',
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: 'SALES MODULE',
    items: [
      {
        path: '/sale/pos',
        label: 'POS Billing Counter',
        icon: ShoppingCart,
        badge: 'HOT',
        badgeColor: '#ec4899',
      },
      {
        path: '/sale/invoices',
        label: 'Sales Invoices',
        icon: Receipt,
      },
      {
        path: '/sale/orders',
        label: 'Orders & Bookings',
        icon: ClipboardList,
      },
      {
        path: '/sale/returns',
        label: 'Sales Returns',
        icon: RotateCcw,
      },
      {
        path: '/sale/customer-history',
        label: 'Customer History',
        icon: History,
      },
    ],
  },
  {
    title: 'MASTER MODULE',
    items: [
      {
        path: '/master/products',
        label: 'Products & Devices',
        icon: Smartphone,
      },
      {
        path: '/master/categories',
        label: 'Categories',
        icon: Layers,
      },
      {
        path: '/master/brands',
        label: 'Brands',
        icon: Tag,
      },
      {
        path: '/master/customers',
        label: 'Customers',
        icon: Users,
      },
      {
        path: '/master/suppliers',
        label: 'Suppliers',
        icon: Truck,
      },
      {
        path: '/master/settings',
        label: 'Store & Tax Settings',
        icon: Settings,
      },
    ],
  },
  {
    title: 'INVENTORY MODULE',
    items: [
      {
        path: '/inventory/stock',
        label: 'Live Stock Inventory',
        icon: Boxes,
      },
      {
        path: '/inventory/imei-tracker',
        label: 'IMEI / Serial Tracker',
        icon: Search,
        badge: 'PRO',
        badgeColor: 'var(--brand-primary)',
      },
      {
        path: '/inventory/adjustments',
        label: 'Stock Adjustments',
        icon: RotateCcw,
      },
      {
        path: '/inventory/low-stock',
        label: 'Low Stock Alerts',
        icon: AlertTriangle,
        badge: '!',
        badgeColor: '#ef4444',
      },
    ],
  },
  {
    title: 'ACCOUNTS REGISTER',
    items: [
      {
        path: '/accounts/cash-register',
        label: 'Cash Register',
        icon: Wallet,
      },
      {
        path: '/accounts/bank-register',
        label: 'Bank Accounts',
        icon: Landmark,
      },
      {
        path: '/accounts/day-book',
        label: 'Day Book (Daily Journal)',
        icon: BookOpen,
      },
      {
        path: '/accounts/vouchers',
        label: 'Payment & Receipt Vouchers',
        icon: DollarSign,
      },
      {
        path: '/accounts/expenses',
        label: 'Expenses Tracker',
        icon: TrendingDown,
      },
      {
        path: '/accounts/ledgers',
        label: 'Party Ledgers',
        icon: FileSpreadsheet,
      },
    ],
  },
  {
    title: 'REGISTERS HUB',
    items: [
      {
        path: '/registers',
        label: 'All Registers (11 In 1)',
        icon: FolderGit2,
        badge: 'ALL',
        badgeColor: '#10b981',
      },
    ],
  },
];

const Sidebar = ({ collapsed }) => {
  const location = useLocation();
  const { user } = useAuth();
  const [hoveredPath, setHoveredPath] = useState(null);

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 80 : 256 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="fixed left-0 top-0 bottom-0 z-30 flex flex-col bg-white border-r border-slate-200/80 text-slate-600 shadow-[4px_0_24px_-12px_rgba(15,23,42,0.06)] overflow-hidden"
    >
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100 bg-white">
        <div className="flex items-center gap-3 overflow-hidden">
          <motion.div
            whileHover={{ scale: 1.08, rotate: -4 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white shadow-md shrink-0 cursor-pointer"
          >
            <Smartphone size={22} className="stroke-[2.5]" />
          </motion.div>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-1.5">
                NexMobile
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
                  ERP
                </span>
              </h2>
              <p className="text-[11px] text-slate-400 font-medium">Smart Retail Suite</p>
            </motion.div>
          )}
        </div>
      </div>

      {/* Quick Launch POS Button */}
      <div className="p-3">
        <motion.div
          whileHover={{ scale: 1.02, y: -1 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.18, ease: 'easeInOut' }}
        >
          <NavLink
            to="/sale/pos"
            className={({ isActive }) =>
              `flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl font-bold text-xs uppercase tracking-wider text-white shadow-md transition-all duration-200 ease-in-out ${
                isActive
                  ? 'gradient-primary ring-2 ring-brand-200 shadow-lg'
                  : 'gradient-primary hover:opacity-95 hover:shadow-lg'
              }`
            }
          >
            <ShoppingCart size={17} strokeWidth={2.5} />
            {!collapsed && <span>Open POS Counter</span>}
          </NavLink>
        </motion.div>
      </div>

      {/* Navigation Links Scroll Container */}
      <div
        className="flex-1 overflow-y-auto px-3 py-2 space-y-5"
        onMouseLeave={() => setHoveredPath(null)}
      >
        {NAV_SECTIONS.map((section, idx) => (
          <div key={idx} className="space-y-1">
            {!collapsed && (
              <h4 className="px-3 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                {section.title}
              </h4>
            )}
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              const isHovered = hoveredPath === item.path && !isActive;

              const content = (
                <motion.div
                  whileHover={{ x: collapsed ? 0 : 4 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.18, ease: 'easeInOut' }}
                  onMouseEnter={() => setHoveredPath(item.path)}
                  className="relative"
                >
                  <NavLink
                    to={item.path}
                    className={`relative flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-colors duration-200 ease-in-out group ${
                      isActive
                        ? 'text-white'
                        : 'text-slate-600 hover:text-brand-700'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="sidebar-active-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-xl gradient-primary shadow-md"
                        aria-hidden="true"
                      />
                    )}
                    {isHovered && (
                      <motion.span
                        layoutId="sidebar-hover-pill"
                        transition={{ duration: 0.18, ease: 'easeInOut' }}
                        className="absolute inset-0 rounded-xl bg-brand-50/90 border border-brand-200/60"
                        aria-hidden="true"
                      />
                    )}
                    <Icon
                      size={18}
                      className={`relative z-10 shrink-0 transition-transform duration-200 ease-in-out group-hover:scale-110 ${
                        isActive
                          ? 'text-white'
                          : 'text-slate-400 group-hover:text-brand-600'
                      }`}
                    />
                    {!collapsed && (
                      <span className="relative z-10 truncate flex-1">{item.label}</span>
                    )}
                    {!collapsed && item.badge && (
                      <span
                        style={{ backgroundColor: item.badgeColor }}
                        className="relative z-10 text-[9px] font-black text-white px-1.5 py-0.5 rounded-full shadow-sm transition-transform duration-200 group-hover:scale-105"
                      >
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                </motion.div>
              );

              return collapsed ? (
                <Tooltip key={item.path}>
                  <TooltipTrigger asChild>{content}</TooltipTrigger>
                  <TooltipContent side="right">{item.label}</TooltipContent>
                </Tooltip>
              ) : (
                <React.Fragment key={item.path}>{content}</React.Fragment>
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer User Info */}
      <div className="p-3 border-t border-slate-100 bg-brand-50/40">
        <motion.div
          whileHover={{ y: -1 }}
          transition={{ duration: 0.18, ease: 'easeInOut' }}
          className="flex items-center gap-3 p-2 rounded-xl bg-white border border-slate-200/70 hover:border-brand-200 shadow-xs transition-colors duration-200"
        >
          <Avatar className="w-8 h-8 rounded-lg border border-brand-200 shrink-0">
            <AvatarFallback className="rounded-lg bg-brand-50 text-brand-700 font-bold text-xs uppercase">
              {user?.username ? user.username.charAt(0) : 'A'}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-slate-800 truncate leading-tight">
                {user?.username || 'Administrator'}
              </p>
              <p className="text-[10px] text-slate-400 font-medium truncate">
                Role: {user?.role || 'Admin'}
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
