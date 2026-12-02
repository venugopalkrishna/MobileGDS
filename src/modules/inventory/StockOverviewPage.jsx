import React, { useState, useEffect } from 'react';
import { Boxes, Search, AlertTriangle, Smartphone } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import { dataService } from '../../api/dataService';
import { useNavigate } from 'react-router-dom';
import { RippleButton } from '@/components/ui/ripple-button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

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
          <span className="font-bold text-xs text-slate-800">{name}</span>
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
        <Badge variant={tracked ? 'default' : 'secondary'} className="text-[10px]">
          {tracked ? 'IMEI / SERIAL' : 'STANDARD'}
        </Badge>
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
      sortable: false,
      render: (_, r) => (
        <span className="font-bold text-xs text-slate-900">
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
          <Badge variant={isLow ? 'destructive' : 'success'} className="text-[11px]">
            {stock} Units
          </Badge>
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
          <RippleButton onClick={() => navigate('/inventory/imei-tracker')}>
            IMEI Serial Registry
          </RippleButton>
        }
      />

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

      <div className="glass-card p-6 rounded-3xl space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <Input
            prefix={<Search size={16} className="text-slate-400" />}
            placeholder="Search stock by device model..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-md"
            allowClear
          />

          <Select value={selectedBrand} onValueChange={setSelectedBrand}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="All Brands" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Brands</SelectItem>
              {brands.map((b) => (
                <SelectItem key={b.brand_id} value={String(b.brand_id)}>
                  {b.brand_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DataTable data={filtered} columns={columns} rowKey="product_id" pageSize={8} />
      </div>
    </div>
  );
};

export default StockOverviewPage;
