import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Tag, Select, Progress } from 'antd';
import { Boxes, Search, AlertTriangle, ArrowUpDown, Smartphone } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import { dataService } from '../../api/dataService';
import { useNavigate } from 'react-router-dom';

const StockOverviewPage = () => {
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('ALL');
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [prods, brs] = await Promise.all([
      dataService.getProducts(),
      dataService.getBrands(),
    ]);
    setProducts(prods || []);
    setBrands(brs || []);
  };

  const totalStockUnits = products.reduce((sum, p) => sum + Number(p.current_stock || 0), 0);
  const totalValuation = products.reduce(
    (sum, p) => sum + Number(p.purchase_rate || 0) * Number(p.current_stock || 0),
    0
  );
  const lowStockCount = products.filter((p) => p.current_stock <= (p.min_stock_alert || 3)).length;

  const filtered = products.filter((p) => {
    const matchSearch =
      p.product_name.toLowerCase().includes(search.toLowerCase()) ||
      p.model_number?.toLowerCase().includes(search.toLowerCase());
    const matchBrand = selectedBrand === 'ALL' || String(p.brand_id) === String(selectedBrand);
    return matchSearch && matchBrand;
  });

  const columns = [
    {
      title: 'Product / Device',
      dataIndex: 'product_name',
      key: 'product_name',
      render: (name, r) => (
        <div>
          <span className="font-bold text-xs text-slate-800 dark:text-white">{name}</span>
          <p className="text-[10px] text-slate-400 font-mono">{r.model_number}</p>
        </div>
      ),
    },
    {
      title: 'Brand',
      dataIndex: 'brand_id',
      key: 'brand_id',
      render: (id) => {
        const b = brands.find((x) => x.brand_id === id);
        return <span className="font-semibold text-xs">{b?.brand_name || 'Generic'}</span>;
      },
    },
    {
      title: 'Tracking',
      dataIndex: 'is_serial_tracked',
      key: 'is_serial_tracked',
      render: (tracked) => (
        <Tag color={tracked ? 'purple' : 'default'} className="text-[10px] font-bold">
          {tracked ? 'IMEI / SERIAL' : 'STANDARD'}
        </Tag>
      ),
    },
    {
      title: 'Unit Cost',
      dataIndex: 'purchase_rate',
      key: 'purchase_rate',
      render: (cost) => <span className="text-xs">{Number(cost).toLocaleString('en-IN')}</span>,
    },
    {
      title: 'Stock Valuation',
      key: 'valuation',
      render: (_, r) => (
        <span className="font-bold text-xs text-slate-900 dark:text-white">
          {(Number(r.purchase_rate || 0) * Number(r.current_stock || 0)).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Available Stock',
      dataIndex: 'current_stock',
      key: 'current_stock',
      render: (stock, r) => {
        const isLow = stock <= (r.min_stock_alert || 3);
        return (
          <span
            className={`font-black text-xs px-2.5 py-0.5 rounded-full ${
              isLow
                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
            }`}
          >
            {stock} Units
          </span>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live Stock & Inventory Overview"
        subtitle="Current branch stock inventory levels, asset valuation, and replenishment status."
        breadcrumbs={[{ title: 'Inventory', path: '/inventory/stock' }, { title: 'Stock Overview' }]}
        extra={
          <Button
            type="primary"
            onClick={() => navigate('/inventory/imei-tracker')}
            className="gradient-primary border-0 font-bold h-10"
          >
            IMEI Serial Registry
          </Button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Stock Units"
          value={totalStockUnits}
          suffix=" Items"
          icon={Boxes}
          gradient="gradient-primary"
        />

        <StatCard
          title="Total Inventory Asset Valuation"
          value={totalValuation}
          icon={Smartphone}
          gradient="gradient-emerald"
        />

        <StatCard
          title="Critical Reorder Alerts"
          value={lowStockCount}
          suffix=" Products"
          icon={AlertTriangle}
          gradient="gradient-rose"
        />
      </div>

      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <Input
            prefix={<Search size={16} className="text-slate-400 mr-1" />}
            placeholder="Search stock by device model..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-md rounded-xl"
            allowClear
          />

          <Select
            value={selectedBrand}
            onChange={setSelectedBrand}
            className="w-44"
            options={[
              { value: 'ALL', label: 'All Brands' },
              ...brands.map((b) => ({ value: b.brand_id, label: b.brand_name })),
            ]}
          />
        </div>

        <Table dataSource={filtered} columns={columns} rowKey="product_id" pagination={{ pageSize: 8 }} />
      </div>
    </div>
  );
};

export default StockOverviewPage;
