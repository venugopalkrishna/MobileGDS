import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusTag from '../../components/common/StatusTag';
import { dataService } from '../../api/dataService';
import { RippleButton } from '@/components/ui/ripple-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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

const SalesOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);

  const [customerId, setCustomerId] = useState('');
  const [itemDescription, setItemDescription] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [advancePaid, setAdvancePaid] = useState('');
  const [expectedDelivery, setExpectedDelivery] = useState('2026-03-10');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [ord, cust] = await Promise.all([
      dataService.getSalesOrders(),
      dataService.getCustomers(),
    ]);
    setOrders(ord || []);
    setCustomers(cust || []);
    if (cust?.length > 0 && !customerId) {
      setCustomerId(String(cust[0].customer_id));
    }
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    if (!customerId || !itemDescription || !totalAmount) {
      toast.error('Please fill customer, device description, and expected price');
      return;
    }
    const cust = customers.find((c) => String(c.customer_id) === String(customerId));
    const newOrd = await dataService.addSalesOrder({
      customer_id: Number(customerId),
      customer_name: cust?.name || 'Customer',
      expected_delivery: expectedDelivery || '2026-03-10',
      total_amount: Number(totalAmount),
      advance_paid: Number(advancePaid || 0),
      balance_due: Number(totalAmount) - Number(advancePaid || 0),
      items: [{ product_name: itemDescription, quantity: 1, rate: Number(totalAmount) }],
    });
    setOrders((prev) => [newOrd, ...prev]);
    setModalOpen(false);
    setItemDescription('');
    setTotalAmount('');
    setAdvancePaid('');
    toast.success('Sales order & preorder booking created!');
  };

  const columns = [
    {
      title: 'Order #',
      dataIndex: 'order_no',
      key: 'order_no',
      render: (no) => <span className="font-bold text-brand-700">{no}</span>,
    },
    {
      title: 'Date',
      dataIndex: 'order_date',
      key: 'order_date',
    },
    {
      title: 'Customer',
      dataIndex: 'customer_name',
      key: 'customer_name',
      render: (name) => <span className="font-semibold text-slate-800">{name}</span>,
    },
    {
      title: 'Pre-ordered Device / Notes',
      dataIndex: 'items',
      key: 'items',
      render: (items) => (
        <span className="text-xs text-slate-600">
          {items?.map((i) => `${i.product_name} (x${i.quantity})`).join(', ')}
        </span>
      ),
    },
    {
      title: 'Total Amount',
      dataIndex: 'total_amount',
      key: 'total_amount',
      render: (amt) => (
        <span className="font-bold text-slate-900">
          {Number(amt).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Advance Paid',
      dataIndex: 'advance_paid',
      key: 'advance_paid',
      render: (amt) => (
        <span className="font-semibold text-emerald-600">
          {Number(amt).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Balance Due',
      dataIndex: 'balance_due',
      key: 'balance_due',
      render: (amt) => (
        <span className="font-bold text-rose-500">
          {Number(amt).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (s) => <StatusTag status={s} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales Orders & Device Bookings"
        subtitle="Manage customer preorder bookings, upcoming phone launches, and advance receipts."
        breadcrumbs={[{ title: 'Sales', path: '/sale/invoices' }, { title: 'Orders & Bookings' }]}
        extra={
          <RippleButton onClick={() => setModalOpen(true)}>
            <Plus size={16} />
            <span>Create Booking Order</span>
          </RippleButton>
        }
      />

      <div className="glass-card p-6 rounded-3xl">
        <DataTable data={orders} columns={columns} rowKey="order_id" pageSize={8} />
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create Customer Preorder Booking</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateOrder} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label>Customer</Label>
              <Select value={customerId} onValueChange={setCustomerId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((c) => (
                    <SelectItem key={c.customer_id} value={String(c.customer_id)}>
                      {c.name} ({c.phone})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="order-desc">Device Model / Color / Storage</Label>
              <Input
                id="order-desc"
                placeholder="e.g. iPhone 16 Pro Max 256GB Desert Titanium"
                value={itemDescription}
                onChange={(e) => setItemDescription(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="order-total">Expected Price</Label>
                <Input
                  id="order-total"
                  type="number"
                  placeholder="139900"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="order-advance">Advance Token</Label>
                <Input
                  id="order-advance"
                  type="number"
                  placeholder="25000"
                  value={advancePaid}
                  onChange={(e) => setAdvancePaid(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="order-date">Expected Delivery Date</Label>
              <Input
                id="order-date"
                type="date"
                value={expectedDelivery}
                onChange={(e) => setExpectedDelivery(e.target.value)}
              />
            </div>

            <RippleButton type="submit" className="w-full h-10 font-bold">
              Confirm & Save Booking
            </RippleButton>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SalesOrdersPage;
