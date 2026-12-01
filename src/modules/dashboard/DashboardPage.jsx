import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Boxes,
  AlertTriangle,
  Smartphone,
  ArrowRight,
  Plus,
  Receipt,
  Search,
  Wallet,
  Clock,
} from 'lucide-react';
import { Button, Tag, Progress, Table } from 'antd';
import { useNavigate } from 'react-router-dom';
import StatCard from '../../components/common/StatCard';
import StatusTag from '../../components/common/StatusTag';
import { dataService } from '../../api/dataService';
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
  { name: 'Apple', value: 48, color: '#6366f1' },
  { name: 'Samsung', value: 34, color: '#3b82f6' },
  { name: 'OnePlus', value: 18, color: '#ec4899' },
];

const DashboardPage = () => {
  const navigate = useNavigate();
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

  // Dynamic Sales Trend based on live database invoices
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

  // Dynamic Brand Share based on live database products & stock
  const brandShareData = React.useMemo(() => {
    if (products && products.length > 0) {
      const brandCounts = {};
      products.forEach((p) => {
        const b = p.brand_name || 'Other';
        brandCounts[b] = (brandCounts[b] || 0) + (p.current_stock || 1);
      });
      const colors = ['#6366f1', '#3b82f6', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4'];
      const total = Object.values(brandCounts).reduce((a, b) => a + b, 0) || 1;
      return Object.entries(brandCounts).slice(0, 5).map(([name, count], i) => ({
        name,
        value: Math.round((count / total) * 100),
        color: colors[i % colors.length],
      }));
    }
    return BRAND_SHARE_DATA;
  }, [products]);

  const invoiceColumns = [
    {
      title: 'Invoice No',
      dataIndex: 'invoice_no',
      key: 'invoice_no',
      render: (text) => (
        <span className="font-bold text-xs text-indigo-600 dark:text-indigo-400">{text}</span>
      ),
    },
    {
      title: 'Customer',
      dataIndex: 'customer_name',
      key: 'customer_name',
      render: (name, record) => (
        <div>
          <p className="font-semibold text-xs text-slate-800 dark:text-slate-200">{name}</p>
          <p className="text-[10px] text-slate-400">{record.customer_phone}</p>
        </div>
      ),
    },
    {
      title: 'Amount',
      dataIndex: 'net_amount',
      key: 'net_amount',
      render: (amount) => (
        <span className="font-extrabold text-xs text-slate-900 dark:text-white">
          {Number(amount).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Mode',
      dataIndex: 'payment_mode',
      key: 'payment_mode',
      render: (mode) => (
        <Tag color="geekblue" className="text-[10px] font-semibold rounded-md">
          {mode}
        </Tag>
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
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Store Command Dashboard
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
              Live Terminal
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time sales performance, stock balances, IMEI registry, and cash book metrics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            type="primary"
            size="large"
            icon={<ShoppingCart size={18} />}
            onClick={() => navigate('/sale/pos')}
            className="gradient-primary border-0 font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-2 h-11"
          >
            Launch POS Counter
          </Button>

          <Button
            size="large"
            icon={<Search size={16} />}
            onClick={() => navigate('/inventory/imei-tracker')}
            className="font-semibold text-xs h-11"
          >
            IMEI Lookup
          </Button>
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
        {/* Weekly Revenue Curve */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="lg:col-span-2 glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-extrabold text-base text-slate-800 dark:text-white">
                Revenue & Sales Trajectory
              </h3>
              <p className="text-xs text-slate-400">Daily billed turnover across all payment modes</p>
            </div>
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-1 rounded-lg">
              This Week
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesTrendData}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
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
                    boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#6366f1"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#salesGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Brand Volume Share Donut */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between"
        >
          <div>
            <h3 className="font-extrabold text-base text-slate-800 dark:text-white">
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

          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            {brandShareData.map((b) => (
              <div key={b.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: b.color }} />
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{b.name}</span>
                </div>
                <span className="font-bold text-slate-900 dark:text-white">{b.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom Grid: Recent Invoices + Top Selling Phones */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Invoices Table */}
        <div className="lg:col-span-2 glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-extrabold text-base text-slate-800 dark:text-white">
                Recent Sales Invoices
              </h3>
              <p className="text-xs text-slate-400">Latest completed customer checkout receipts</p>
            </div>
            <Button
              type="link"
              onClick={() => navigate('/sale/invoices')}
              className="font-bold text-xs flex items-center gap-1 text-indigo-600 dark:text-indigo-400 p-0"
            >
              <span>View All</span>
              <ArrowRight size={14} />
            </Button>
          </div>

          <Table
            dataSource={invoices.slice(0, 5)}
            columns={invoiceColumns}
            rowKey="invoice_id"
            pagination={false}
            size="small"
            className="overflow-x-auto"
          />
        </div>

        {/* Top Models & Inventory Alert Tracker */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-base text-slate-800 dark:text-white">
              Inventory Watchlist
            </h3>
            <p className="text-xs text-slate-400">Stock health across popular models</p>

            <div className="mt-5 space-y-4">
              {products.slice(0, 4).map((p) => {
                const percent = Math.min(100, Math.round((p.current_stock / 10) * 100));
                const isLow = p.current_stock <= (p.min_stock_alert || 3);

                return (
                  <div key={p.product_id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-[170px]">
                        {p.product_name}
                      </span>
                      <span
                        className={`font-extrabold text-xs ${
                          isLow ? 'text-rose-500' : 'text-emerald-500'
                        }`}
                      >
                        {p.current_stock} in stock
                      </span>
                    </div>
                    <Progress
                      percent={percent}
                      status={isLow ? 'exception' : 'normal'}
                      showInfo={false}
                      strokeColor={isLow ? '#f43f5e' : '#6366f1'}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <Button
            block
            onClick={() => navigate('/registers')}
            className="mt-6 font-bold text-xs h-10 border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400"
          >
            Open All Registers Hub (11-in-1)
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
