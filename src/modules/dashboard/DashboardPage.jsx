import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShoppingCart,
  AlertTriangle,
  Smartphone,
  ArrowRight,
  Search,
  Wallet,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import StatCard from '../../components/common/StatCard';
import StatusTag from '../../components/common/StatusTag';
import { dataService } from '../../api/dataService';
import { useAppTheme } from '../../context/ThemeContext';
import { Button } from '@/components/ui/button';
import { RippleButton } from '@/components/ui/ripple-button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { DataTable } from '@/components/ui/data-table';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const SALES_TREND_DATA = [
  { day: 'Mon', sales: 48000, orders: 4 },
  { day: 'Tue', sales: 72000, orders: 6 },
  { day: 'Wed', sales: 61000, orders: 5 },
  { day: 'Thu', sales: 94000, orders: 8 },
  { day: 'Fri', sales: 115000, orders: 9 },
  { day: 'Sat', sales: 168000, orders: 14 },
  { day: 'Sun', sales: 143748, orders: 11 },
];

const BRAND_SHARE_DATA = [
  { name: 'Apple', value: 48, color: '#65a30d' },
  { name: 'Samsung', value: 34, color: '#0ea5e9' },
  { name: 'OnePlus', value: 18, color: '#10b981' },
];

const DashboardPage = () => {
  const navigate = useNavigate();
  const { activeColor } = useAppTheme();
  const [invoices, setInvoices] = useState([]);
  const [products, setProducts] = useState([]);
  const [imeis, setImeis] = useState([]);
  const [cashRegister, setCashRegister] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [invData, prodData, imeiData, cashData] = await Promise.all([
          dataService.getSalesInvoices(),
          dataService.getProducts(),
          dataService.getImeis(),
          dataService.getCashRegister(),
        ]);
        setInvoices(invData || []);
        setProducts(prodData || []);
        setImeis(imeiData || []);
        setCashRegister(cashData);
      } catch (e) {
        console.error('Failed to load dashboard data:', e);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  const totalRevenue = invoices.reduce((sum, inv) => sum + Number(inv.net_amount || 0), 0);
  const inStockDevices = imeis.filter((i) => i.status === 'IN_STOCK').length;
  const lowStockCount = products.filter((p) => p.current_stock <= (p.min_stock_alert || 3)).length;

  const salesTrendData = React.useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const map = {};
    days.forEach((d) => (map[d] = { day: d, sales: 0, orders: 0 }));
    if (invoices && invoices.length > 0) {
      invoices.forEach((inv) => {
        const d = new Date(inv.invoice_date);
        const dayIdx = isNaN(d.getDay()) ? 0 : (d.getDay() + 6) % 7;
        const dayName = days[dayIdx];
        if (map[dayName]) {
          map[dayName].sales += Number(inv.net_amount || 0);
          map[dayName].orders += 1;
        }
      });
      return Object.values(map);
    }
    return SALES_TREND_DATA;
  }, [invoices]);

  const brandShareData = React.useMemo(() => {
    if (products && products.length > 0) {
      const brandCounts = {};
      products.forEach((p) => {
        const b = p.brand_name || 'Other';
        brandCounts[b] = (brandCounts[b] || 0) + (p.current_stock || 1);
      });
      const colors = [activeColor.primary, '#10b981', '#0ea5e9', '#f59e0b', '#8b5cf6'];
      const total = Object.values(brandCounts).reduce((a, b) => a + b, 0) || 1;
      return Object.entries(brandCounts).slice(0, 5).map(([name, count], i) => ({
        name,
        value: Math.round((count / total) * 100),
        color: colors[i % colors.length],
      }));
    }
    return BRAND_SHARE_DATA;
  }, [products, activeColor.primary]);

  const invoiceColumns = [
    {
      title: 'Invoice No',
      dataIndex: 'invoice_no',
      key: 'invoice_no',
      render: (text) => (
        <span className="font-bold text-xs text-brand-700">{text}</span>
      ),
    },
    {
      title: 'Customer',
      dataIndex: 'customer_name',
      key: 'customer_name',
      render: (name, record) => (
        <div>
          <p className="font-semibold text-xs text-slate-800">{name}</p>
          <p className="text-[10px] text-slate-400">{record.customer_phone}</p>
        </div>
      ),
    },
    {
      title: 'Amount',
      dataIndex: 'net_amount',
      key: 'net_amount',
      render: (amount) => (
        <span className="font-extrabold text-xs text-slate-900">
          {Number(amount).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Mode',
      dataIndex: 'payment_mode',
      key: 'payment_mode',
      render: (mode) => (
        <Badge variant="default" className="text-[10px] rounded-md">
          {mode}
        </Badge>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <StatusTag status={status} />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Action Buttons */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 glass-card p-6 rounded-3xl">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Store Command Dashboard
            </h1>
            <Badge variant="default">Live Terminal</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time sales performance, stock balances, IMEI registry, and cash book metrics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <RippleButton
            size="lg"
            onClick={() => navigate('/sale/pos')}
            className="shadow-md"
          >
            <ShoppingCart size={18} />
            <span>Launch POS Counter</span>
          </RippleButton>

          <RippleButton
            variant="outline"
            size="lg"
            onClick={() => navigate('/inventory/imei-tracker')}
          >
            <Search size={16} />
            <span>IMEI Lookup</span>
          </RippleButton>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Today's Sales"
          value={totalRevenue}
          trend={14.2}
          icon={ShoppingCart}
          gradient="gradient-primary"
          delay={0.1}
        />

        <StatCard
          title="Cash in Drawer"
          value={cashRegister?.closing_balance ?? 10000}
          trend={5.8}
          trendLabel="vs opening"
          icon={Wallet}
          gradient="gradient-emerald"
          delay={0.2}
        />

        <StatCard
          title="In-Stock IMEIs"
          value={inStockDevices}
          suffix=" Devices"
          trend={0}
          trendLabel="Ready for sale"
          icon={Smartphone}
          gradient="gradient-cyan"
          delay={0.3}
        />

        <StatCard
          title="Low Stock Alerts"
          value={lowStockCount}
          suffix=" Models"
          trend={-12.5}
          trendLabel="Needs reorder"
          icon={AlertTriangle}
          gradient="gradient-rose"
          delay={0.4}
        />
      </div>

      {/* Charts Section: Sales Analytics + Brand Share */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="lg:col-span-2 glass-card p-6 rounded-3xl"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-extrabold text-base text-slate-800">
                Revenue & Sales Trajectory
              </h3>
              <p className="text-xs text-slate-400">Daily billed turnover across all payment modes</p>
            </div>
            <Badge variant="default" className="rounded-lg px-2.5 py-1">
              This Week
            </Badge>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesTrendData}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={activeColor.primary} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={activeColor.primary} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.6} />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => `${val / 1000}k`}
                />
                <ChartTooltip
                  formatter={(val) => [`${Number(val).toLocaleString('en-IN')}`, 'Sales']}
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 10px 25px -5px rgba(0,0,0,0.08)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke={activeColor.primary}
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#salesGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="glass-card p-6 rounded-3xl flex flex-col justify-between"
        >
          <div>
            <h3 className="font-extrabold text-base text-slate-800">
              Brand Market Share
            </h3>
            <p className="text-xs text-slate-400">Share of volume in sales revenue</p>
          </div>

          <div className="h-44 my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={brandShareData}
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {brandShareData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <ChartTooltip formatter={(val) => [`${val}%`, 'Share']} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            {brandShareData.map((b) => (
              <div key={b.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: b.color }} />
                  <span className="font-semibold text-slate-700">{b.name}</span>
                </div>
                <span className="font-bold text-slate-900">{b.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom Grid: Recent Invoices + Inventory Watchlist */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6 rounded-3xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-extrabold text-base text-slate-800">
                Recent Sales Invoices
              </h3>
              <p className="text-xs text-slate-400">Latest completed customer checkout receipts</p>
            </div>
            <Button
              variant="link"
              onClick={() => navigate('/sale/invoices')}
              className="text-xs"
            >
              <span>View All</span>
              <ArrowRight size={14} />
            </Button>
          </div>

          <DataTable
            data={invoices.slice(0, 5)}
            columns={invoiceColumns}
            rowKey="invoice_id"
            loading={loading}
            compact
          />
        </div>

        <div className="glass-card p-6 rounded-3xl flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-base text-slate-800">
              Inventory Watchlist
            </h3>
            <p className="text-xs text-slate-400">Stock health across popular models</p>

            <div className="mt-5 space-y-4">
              {products.slice(0, 4).map((p) => {
                const percent = Math.min(100, Math.round((p.current_stock / 10) * 100));
                const isLow = p.current_stock <= (p.min_stock_alert || 3);

                return (
                  <div key={p.product_id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 truncate max-w-[170px]">
                        {p.product_name}
                      </span>
                      <span
                        className={`font-extrabold text-xs ${
                          isLow ? 'text-rose-500' : 'text-brand-600'
                        }`}
                      >
                        {p.current_stock} in stock
                      </span>
                    </div>
                    <Progress
                      value={percent}
                      indicatorStyle={{
                        backgroundColor: isLow ? '#f43f5e' : activeColor.primary,
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <RippleButton
            variant="secondary"
            onClick={() => navigate('/registers')}
            className="mt-6 w-full"
          >
            Open All Registers Hub (11-in-1)
          </RippleButton>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
