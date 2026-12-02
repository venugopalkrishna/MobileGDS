import React, { useEffect, useState } from 'react';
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
import { useAuth } from '../../context/AuthContext';
import { useAppTheme, THEME_COLORS } from '../../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

const Header = ({ collapsed, setCollapsed }) => {
  const { user, logout } = useAuth();
  const { colorPreset, setColorPreset } = useAppTheme();
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const [unreadCount, setUnreadCount] = useState(3);
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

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
    },
    {
      id: 2,
      title: 'Booking Confirmed',
      desc: 'Advance paid for 2x iPhone 16 Pro Max by Tech Innovations.',
      time: '1h ago',
    },
    {
      id: 3,
      title: 'Cash Register Day Opened',
      desc: 'Opening drawer balance: 25,000 verified.',
      time: '3h ago',
    },
  ];

  return (
    <header className="sticky top-0 z-20 h-16 glass-panel border-b border-slate-200/80 px-4 md:px-6 flex items-center justify-between">
      {/* Left: Hamburger & Quick Search Button */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          title="Toggle Navigation"
        >
          <Menu size={20} />
        </Button>

        {/* Global Quick Search Trigger */}
        <Button
          variant="outline"
          onClick={() => setSearchModalOpen(true)}
          className="hidden sm:flex items-center gap-2 px-3.5 h-9 rounded-xl bg-slate-50/90 text-slate-400 hover:text-brand-700 font-normal text-xs"
        >
          <Search size={14} />
          <span>Search products, IMEI, invoice...</span>
          <kbd className="ml-4 font-mono text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded shadow-xs text-slate-500">
            Ctrl+K
          </kbd>
        </Button>
      </div>

      {/* Right: Mode Badge, Accent Theme Picker, Notifications, Fullscreen, User Profile */}
      <div className="flex items-center gap-2 md:gap-2.5">
        <Tooltip>
          <TooltipTrigger asChild>
            <Badge variant="default" className="gap-1.5 px-2.5 py-1 cursor-default">
              <Database size={13} className="text-brand-600" />
              <span className="hidden md:inline">Local Mode</span>
            </Badge>
          </TooltipTrigger>
          <TooltipContent>
            Running in standalone Local Storage mode (no backend API)
          </TooltipContent>
        </Tooltip>

        {/* Accent Color Picker (via ThemeContext) */}
        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Change Accent Color">
                  <Palette size={18} />
                </Button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent>Theme Accent Color</TooltipContent>
          </Tooltip>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel className="text-[11px] uppercase tracking-wider text-slate-400">
              Accent Theme
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {Object.entries(THEME_COLORS).map(([key, value]) => (
              <DropdownMenuItem
                key={key}
                onClick={() => setColorPreset(key)}
                className="justify-between"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-slate-200"
                    style={{ backgroundColor: value.primary }}
                  />
                  <span className="font-semibold text-slate-700">{value.name}</span>
                </div>
                {colorPreset === key && <Check size={14} className="text-brand-600" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Fullscreen Button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleFullscreen}
              className="hidden md:flex"
              aria-label="Fullscreen"
            >
              <Maximize2 size={18} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Fullscreen</TooltipContent>
        </Tooltip>

        {/* Notification Bell */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 p-3">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
              <h4 className="font-bold text-sm text-slate-800">Store Notifications</h4>
              <Button
                variant="link"
                size="xs"
                onClick={() => setUnreadCount(0)}
                className="text-[11px]"
              >
                Mark read
              </Button>
            </div>
            <div className="space-y-2">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className="p-2.5 rounded-xl hover:bg-brand-50/70 transition-colors border border-slate-100"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">{n.title}</span>
                    <span className="text-[10px] text-slate-400">{n.time}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{n.desc}</p>
                </div>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        {/* User Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="p-0 h-9 w-9 rounded-xl">
              <Avatar className="h-9 w-9 rounded-xl shadow-sm">
                <AvatarFallback className="gradient-primary text-white font-bold text-sm">
                  {user?.username ? user.username.charAt(0).toUpperCase() : 'U'}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>
              <p className="font-bold text-xs text-slate-800">{user?.username}</p>
              <p className="text-[11px] text-slate-400 font-normal capitalize">
                {user?.role} Access
              </p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate('/master/settings')}>
              <ShieldCheck size={14} />
              <span>Store Settings</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={logout}
              className="text-rose-600 focus:text-rose-700 focus:bg-rose-50"
            >
              <LogOut size={14} />
              <span className="font-semibold">Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Global Quick Search Dialog */}
      <Dialog open={searchModalOpen} onOpenChange={setSearchModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Global Search</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 pt-1">
            <Input
              prefix={<Search size={16} className="text-slate-400" />}
              placeholder="Type device name, IMEI, invoice number, or customer..."
              autoFocus
              allowClear
              value={quickQuery}
              onChange={(e) => {
                const val = e.target.value;
                setQuickQuery(val);
                if (val.toLowerCase().includes('inv')) {
                  navigate('/sale/invoices');
                  setSearchModalOpen(false);
                } else if (val.match(/^[0-9]{10,15}$/)) {
                  navigate('/inventory/imei-tracker');
                  setSearchModalOpen(false);
                }
              }}
            />
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'POS Counter', path: '/sale/pos' },
                { label: 'Invoices', path: '/sale/invoices' },
                { label: 'IMEI Tracker', path: '/inventory/imei-tracker' },
                { label: 'Products', path: '/master/products' },
              ].map((quick) => (
                <Button
                  key={quick.path}
                  variant="secondary"
                  size="xs"
                  onClick={() => {
                    navigate(quick.path);
                    setSearchModalOpen(false);
                  }}
                >
                  {quick.label}
                </Button>
              ))}
            </div>
            <div className="text-xs text-slate-400 flex items-center justify-between">
              <span>Tip: Enter an IMEI or &ldquo;inv&rdquo; to jump directly</span>
              <span>Esc to close</span>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
};

export default Header;
