import React, { useState } from 'react';
import {
  Menu,
  Bell,
  Search,
  Database,
  Palette,
  LogOut,
  ShieldCheck,
  Maximize2,
  Check,
} from 'lucide-react';
import { Dropdown, Badge, Popover, Tooltip, Modal, Input } from 'antd';
import { useAuth } from '../../context/AuthContext';
import { useAppTheme, THEME_COLORS } from '../../context/ThemeContext';
import { useNavigate } from 'react-router-dom';

const Header = ({ collapsed, setCollapsed }) => {
  const { user, logout } = useAuth();
  const { colorPreset, setColorPreset } = useAppTheme();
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
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
        <h4 className="font-bold text-sm text-slate-800">Store Notifications</h4>
        <span className="text-[11px] text-brand-700 font-semibold cursor-pointer">Mark read</span>
      </div>
      <div className="space-y-2">
        {notifications.map((n) => (
          <div
            key={n.id}
            className="p-2.5 rounded-xl hover:bg-brand-50/70 transition-colors border border-slate-100"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">
                {n.title}
              </span>
              <span className="text-[10px] text-slate-400">{n.time}</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">{n.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );

  const themeMenuItems = Object.entries(THEME_COLORS).map(([key, value]) => ({
    key,
    label: (
      <div className="flex items-center justify-between gap-3 min-w-[130px]">
        <div className="flex items-center gap-2">
          <span
            className="w-3.5 h-3.5 rounded-full border border-slate-200"
            style={{ backgroundColor: value.primary }}
          />
          <span className="text-xs font-semibold text-slate-700">{value.name}</span>
        </div>
        {colorPreset === key && <Check size={13} className="text-brand-600" />}
      </div>
    ),
    onClick: () => setColorPreset(key),
  }));

  const userMenuItems = [
    {
      key: 'user-header',
      label: (
        <div className="px-1 py-1">
          <p className="font-bold text-xs text-slate-800">{user?.username}</p>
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
    <header className="sticky top-0 z-20 h-16 glass-panel border-b border-slate-200/80 px-4 md:px-6 flex items-center justify-between">
      {/* Left: Hamburger & Quick Search Button */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-xl text-slate-600 hover:bg-brand-50 hover:text-brand-700 transition-colors"
          title="Toggle Navigation"
        >
          <Menu size={20} />
        </button>

        {/* Global Quick Search Bar */}
        <button
          onClick={() => setSearchModalOpen(true)}
          className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-50/90 text-slate-400 hover:text-slate-600 border border-slate-200/80 hover:border-brand-200 transition-all text-xs"
        >
          <Search size={14} />
          <span>Search products, IMEI, invoice...</span>
          <kbd className="ml-4 font-mono text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded shadow-xs">
            Ctrl+K
          </kbd>
        </button>
      </div>

      {/* Right: Mode Badge, Accent Theme Picker, Notifications, Fullscreen, User Profile */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Standalone Local Storage status badge */}
        <Tooltip title="Running in standalone Local Storage mode (no backend API)">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border bg-brand-50 text-brand-700 border-brand-200">
            <Database size={13} className="text-brand-600" />
            <span className="hidden md:inline">Local Mode</span>
          </div>
        </Tooltip>

        {/* Accent Color Picker (via ThemeContext) */}
        <Dropdown menu={{ items: themeMenuItems }} placement="bottomRight" trigger={['click']}>
          <button
            className="p-2 rounded-xl text-slate-600 hover:bg-brand-50 hover:text-brand-700 transition-colors"
            title="Change Accent Color"
          >
            <Palette size={18} />
          </button>
        </Dropdown>

        {/* Fullscreen Button */}
        <button
          onClick={handleFullscreen}
          className="hidden md:flex p-2 rounded-xl text-slate-600 hover:bg-brand-50 hover:text-brand-700 transition-colors"
          title="Fullscreen"
        >
          <Maximize2 size={18} />
        </button>

        {/* Notification Bell */}
        <Popover content={notificationContent} trigger="click" placement="bottomRight">
          <button className="p-2 rounded-xl text-slate-600 hover:bg-brand-50 hover:text-brand-700 transition-colors relative">
            <Badge count={notifications.length} size="small" offset={[2, -2]}>
              <Bell size={18} className="text-slate-600" />
            </Badge>
          </button>
        </Popover>

        {/* User Dropdown */}
        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
          <div className="flex items-center gap-2 pl-2 cursor-pointer select-none">
            <div className="w-9 h-9 rounded-xl gradient-primary text-white flex items-center justify-center font-bold text-sm shadow-sm">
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
