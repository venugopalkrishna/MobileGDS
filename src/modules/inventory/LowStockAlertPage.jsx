import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import { dataService } from '../../api/dataService';
import { RippleButton } from '@/components/ui/ripple-button';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import { toast } from '@/components/ui/sonner';

const LowStockAlertPage = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const prods = await dataService.getProducts();
    setProducts(prods || []);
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
          <span className="font-bold text-xs text-slate-800">{name}</span>
          <p className="text-[10px] text-slate-400 font-mono">{r.model_number}</p>
        </div>
      ),
    },
    {
      title: 'Current Available Stock',
      dataIndex: 'current_stock',
      key: 'current_stock',
      render: (st) => (
        <Badge variant="destructive">
          {st} Units Remaining
        </Badge>
      ),
    },
    {
      title: 'Reorder Threshold',
      dataIndex: 'min_stock_alert',
      key: 'min_stock_alert',
      render: (min) => (
        <span className="font-semibold text-slate-600">{min || 3} Units</span>
      ),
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
      sortable: false,
      render: (_, r) => (
        <RippleButton
          size="xs"
          onClick={() => {
            toast.info(`Created Purchase Requisition for ${r.product_name}`);
          }}
        >
          Draft Purchase PO
        </RippleButton>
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

      <div className="glass-card p-6 rounded-3xl space-y-4">
        {lowStockProducts.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <p className="font-bold text-brand-600 text-sm">All products are healthy in stock!</p>
            <p className="text-xs">No items currently below minimum threshold.</p>
          </div>
        ) : (
          <DataTable data={lowStockProducts} columns={columns} rowKey="product_id" />
        )}
      </div>
    </div>
  );
};

export default LowStockAlertPage;
