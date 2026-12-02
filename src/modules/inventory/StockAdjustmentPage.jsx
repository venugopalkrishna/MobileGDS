import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { dataService } from '../../api/dataService';
import { RippleButton } from '@/components/ui/ripple-button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from '@/components/ui/sonner';

const StockAdjustmentPage = () => {
  const [adjustments, setAdjustments] = useState([]);
  const [products, setProducts] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);

  const [productName, setProductName] = useState('');
  const [adjType, setAdjType] = useState('DEDUCT');
  const [quantity, setQuantity] = useState('1');
  const [costImpact, setCostImpact] = useState('');
  const [reason, setReason] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [adjs, prods] = await Promise.all([
      dataService.getStockAdjustments(),
      dataService.getProducts(),
    ]);
    setAdjustments(adjs || []);
    setProducts(prods || []);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!productName || !quantity || !reason) {
      toast.error('Please select product, quantity, and audit reason');
      return;
    }
    const newAdj = await dataService.addStockAdjustment({
      product_name: productName,
      adj_type: adjType,
      quantity: Number(quantity),
      reason,
      adjusted_by: 'Store Manager',
      cost_impact: Number(costImpact || 0),
    });
    setAdjustments((prev) => [newAdj, ...prev]);
    setModalOpen(false);
    setProductName('');
    setAdjType('DEDUCT');
    setQuantity('1');
    setCostImpact('');
    setReason('');
    toast.success('Stock inventory reconciled & adjusted successfully!');
  };

  const columns = [
    {
      title: 'Date',
      dataIndex: 'adj_date',
      key: 'adj_date',
    },
    {
      title: 'Product',
      dataIndex: 'product_name',
      key: 'product_name',
      render: (p) => <span className="font-bold text-slate-800">{p}</span>,
    },
    {
      title: 'Action',
      dataIndex: 'adj_type',
      key: 'adj_type',
      render: (t) => (
        <Badge variant={t === 'ADD' ? 'success' : 'destructive'}>
          {t === 'ADD' ? '+ STOCK INCREASE' : '- STOCK DEDUCTION'}
        </Badge>
      ),
    },
    {
      title: 'Quantity',
      dataIndex: 'quantity',
      key: 'quantity',
      render: (q) => <span className="font-bold">{q} pcs</span>,
    },
    {
      title: 'Reason / Discrepancy',
      dataIndex: 'reason',
      key: 'reason',
    },
    {
      title: 'Cost Impact',
      dataIndex: 'cost_impact',
      key: 'cost_impact',
      render: (amt) => (
        <span className="font-bold text-slate-900">
          {Number(amt || 0).toLocaleString('en-IN')}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Physical Audit & Adjustments"
        subtitle="Reconcile physical inventory counts, write-off display damage, or log stock corrections."
        breadcrumbs={[{ title: 'Inventory', path: '/inventory/stock' }, { title: 'Adjustments' }]}
        extra={
          <RippleButton
            onClick={() => {
              if (!productName && products[0]) setProductName(products[0].product_name);
              setModalOpen(true);
            }}
          >
            <Plus size={16} />
            <span>New Stock Adjustment</span>
          </RippleButton>
        }
      />

      <div className="glass-card p-6 rounded-3xl">
        <DataTable data={adjustments} columns={columns} rowKey="adj_id" pageSize={8} />
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Record Stock Adjustment</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-3.5 pt-2">
            <div className="space-y-1.5">
              <Label>Product</Label>
              <Select value={productName} onValueChange={setProductName}>
                <SelectTrigger>
                  <SelectValue placeholder="Select product" />
                </SelectTrigger>
                <SelectContent>
                  {products.map((p) => (
                    <SelectItem key={p.product_id} value={p.product_name}>
                      {p.product_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Adjustment Type</Label>
                <Select value={adjType} onValueChange={setAdjType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DEDUCT">Deduct Stock (Damage/Loss)</SelectItem>
                    <SelectItem value="ADD">Add Stock (Found/Audit Surplus)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="adj-qty">Quantity</Label>
                <Input
                  id="adj-qty"
                  type="number"
                  placeholder="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="adj-cost">Financial Cost Impact</Label>
              <Input
                id="adj-cost"
                type="number"
                placeholder="Cost impact"
                value={costImpact}
                onChange={(e) => setCostImpact(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="adj-reason">Audit Reason</Label>
              <Textarea
                id="adj-reason"
                rows={2}
                placeholder="Display demo scratch, physical count variation, etc."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>

            <RippleButton type="submit" className="w-full h-10 font-bold">
              Submit Adjustment Note
            </RippleButton>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StockAdjustmentPage;
