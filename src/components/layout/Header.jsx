import React, { useState } from 'react';
import {
  Menu,
  Moon,
  Sun,
  Bell,
  Search,
  Server,
  Database,
  Palette,
  LogOut,
  User,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  Maximize2,
} from 'lucide-react';
import { Dropdown, Badge, Popover, Tooltip, Modal, Input } from 'antd';
import { useAuth } from '../../context/AuthContext';
import { useAppTheme, THEME_COLORS } from '../../context/ThemeContext';
import { useNavigate } from 'react-router-dom';

const Header = ({ collapsed, setCollapsed }) => {
  const { user, logout, isMockMode, toggleDataSource, apiHealth } = useAuth();
  const { isDarkMode, toggleDarkMode, colorPreset, setColorPreset } = useAppTheme();
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const navigate = useNavigate();

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const notifications = [
    {
      id: 1,
      title: 'Low Stock Warning',
      desc: 'Apple 20W Power Adapter is below reorder level (2 left).',
      time: '10m ago',
      type: 'warning',
    },
    {
      id: 2,
      title: 'Booking Confirmed',
      desc: 'Advance paid for 2x iPhone 16 Pro Max by Tech Innovations.',
      time: '1h ago',
      type: 'success',
    },
    {
      id: 3,
      title: 'Cash Register Day Opened',
      desc: 'Opening drawer balance: 25,000 verified.',
      time: '3h ago',
      type: 'info',
    },
  ];

  const notificationContent = (
    <div className="w-80 p-2">
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
        <h4 className="font-bold text-sm text-slate-800 dark:text-white">Store Notifications</h4>
        <span className="text-[11px] text-indigo-500 font-semibold cursor-pointer">Mark read</span>
      </div>
      <div className="space-y-2">
        {notifications.map((n) => (
          <div
            key={n.id}
            className="p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors border border-slate-100 dark:border-slate-800/80"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {n.title}
              </span>
              <span className="text-[10px] text-slate-400">{n.time}</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{n.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );

  const themeMenuItems = Object.entries(THEME_COLORS).map(([key, value]) => ({
    key,
    label: (
      <div className="flex items-center gap-2">
        <span
          className="w-3.5 h-3.5 rounded-full"
          style={{ backgroundColor: value.primary }}
        />
        <span className="text-xs font-semibold">{value.name}</span>
      </div>
    ),
    onClick: () => setColorPreset(key),
  }));

  const userMenuItems = [
    {
      key: 'user-header',
      label: (
        <div className="px-1 py-1">
          <p className="font-bold text-xs text-slate-800 dark:text-white">{user?.username}</p>
          <p className="text-[11px] text-slate-400 capitalize">{user?.role} Access</p>
        </div>
      ),
      disabled: true,
    },
    { type: 'divider' },
    {
      key: 'settings',
      icon: <ShieldCheck size={14} />,
      label: 'Store Settings',
      onClick: () => navigate('/master/settings'),
    },
    {
      key: 'logout',
      icon: <LogOut size={14} className="text-rose-500" />,
      label: <span className="text-rose-600 font-semibold">Logout</span>,
      onClick: logout,
    },
  ];

  return (
    <header className="sticky top-0 z-20 h-16 glass-panel border-b border-slate-200/80 dark:border-slate-800 px-4 md:px-6 flex items-center justify-between">
      {/* Left: Hamburger & Quick Search Button */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Toggle Navigation"
        >
          <Menu size={20} />
        </button>

        {/* Global Quick Search Bar */}
        <button
          onClick={() => setSearchModalOpen(true)}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 border border-slate-200/60 dark:border-slate-700/60 transition-all text-xs"
        >
          <Search size={14} />
          <span>Search products, IMEI, invoice...</span>
          <kbd className="ml-4 font-mono text-[10px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 rounded shadow-xs">
            Ctrl+K
          </kbd>
        </button>
      </div>

      {/* Right: API Mode, Themes, Notifications, Fullscreen, User Profile */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Backend API status toggle badge */}
        <Tooltip
          title={
            isMockMode
              ? 'Click to switch to live .NET 9 API (https://localhost:7001)'
              : 'Connected to .NET 9 backend! Click to use simulated mock storage.'
          }
        >
          <button
            onClick={toggleDataSource}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border transition-all ${
              isMockMode
                ? 'bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-700'
                : 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-700'
            }`}
          >
            {isMockMode ? (
              <>
                <Database size={13} className="text-amber-500 animate-pulse" />
                <span className="hidden md:inline">Demo DB</span>
              </>
            ) : (
              <>
                <Server size={13} className="text-emerald-500" />
                <span className="hidden md:inline">.NET 9 API</span>
              </>
            )}
          </button>
        </Tooltip>

        {/* Color Palette Picker */}
        <Dropdown menu={{ items: themeMenuItems }} placement="bottomRight" trigger={['click']}>
          <button className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <Palette size={18} />
          </button>
        </Dropdown>

        {/* Dark / Light Toggle */}
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Toggle Light/Dark Theme"
        >
          {isDarkMode ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} />}
        </button>

        {/* Fullscreen Button */}
        <button
          onClick={handleFullscreen}
          className="hidden md:flex p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Fullscreen"
        >
          <Maximize2 size={18} />
        </button>

        {/* Notification Bell */}
        <Popover content={notificationContent} trigger="click" placement="bottomRight">
          <button className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative">
            <Badge count={notifications.length} size="small" offset={[2, -2]}>
              <Bell size={18} className="text-slate-600 dark:text-slate-300" />
            </Badge>
          </button>
        </Popover>

        {/* User Dropdown */}
        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
          <div className="flex items-center gap-2 pl-2 cursor-pointer select-none">
            <div className="w-9 h-9 rounded-xl gradient-primary text-white flex items-center justify-center font-bold text-sm shadow-md">
              {user?.username ? user.username.charAt(0).toUpperCase() : 'U'}
            </div>
          </div>
        </Dropdown>
      </div>

      {/* Global Quick Search Modal */}
      <Modal
        title="Global Search"
        open={searchModalOpen}
        onCancel={() => setSearchModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <div className="pt-2 space-y-3">
          <Input
            prefix={<Search size={16} className="text-slate-400" />}
            placeholder="Type device name, IMEI, invoice number, or customer name..."
            autoFocus
            size="large"
            onChange={(e) => {
              if (e.target.value.toLowerCase().includes('inv')) {
                navigate('/sale/invoices');
                setSearchModalOpen(false);
              } else if (e.target.value.match(/^[0-9]{10,15}$/)) {
                navigate('/inventory/imei-tracker');
                setSearchModalOpen(false);
              }
            }}
          />
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Tip: Enter an IMEI to jump to IMEI tracker</span>
            <span>Esc to close</span>
          </div>
        </div>
      </Modal>
    </header>
  );
};

export default Header;
