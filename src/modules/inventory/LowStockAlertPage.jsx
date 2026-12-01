import React, { useState, useEffect } from 'react';
import { Table, Button, Tag, message } from 'antd';
import { AlertTriangle, ShoppingBag, Truck } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { dataService } from '../../api/dataService';
import { useNavigate } from 'react-router-dom';

const LowStockAlertPage = () => {
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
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

  const lowStockProducts = products.filter(
    (p) => p.current_stock <= (p.min_stock_alert || 3)
  );

  const columns = [
    {
      title: 'Device / Accessory',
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
      title: 'Current Available Stock',
      dataIndex: 'current_stock',
      key: 'current_stock',
      render: (st) => (
        <span className="font-black text-rose-500 bg-rose-50 dark:bg-rose-950/40 px-2.5 py-1 rounded-full text-xs">
          {st} Units Remaining
        </span>
      ),
    },
    {
      title: 'Reorder Threshold',
      dataIndex: 'min_stock_alert',
      key: 'min_stock_alert',
      render: (min) => <span className="font-semibold text-slate-600">{min || 3} Units</span>,
    },
    {
      title: 'Unit Cost',
      dataIndex: 'purchase_rate',
      key: 'purchase_rate',
      render: (c) => <span>{Number(c).toLocaleString('en-IN')}</span>,
    },
    {
      title: 'Action',
      key: 'act',
      render: (_, r) => (
        <Button
          size="small"
          type="primary"
          onClick={() => {
            message.info(`Created Purchase Requisition for ${r.product_name}`);
          }}
          className="text-xs font-bold"
        >
          Draft Purchase PO
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Low Stock & Reorder Alerts"
        subtitle="Critical stock levels requiring immediate replenishment from distributors."
        breadcrumbs={[{ title: 'Inventory', path: '/inventory/stock' }, { title: 'Low Stock' }]}
      />

      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-4">
        {lowStockProducts.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <p className="font-bold text-emerald-500 text-sm">All products are healthy in stock!</p>
            <p className="text-xs">No items currently below minimum threshold.</p>
          </div>
        ) : (
          <Table dataSource={lowStockProducts} columns={columns} rowKey="product_id" pagination={false} />
        )}
      </div>
    </div>
  );
};

export default LowStockAlertPage;
