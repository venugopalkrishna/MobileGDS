import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import { dataService } from '../../api/dataService';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { DataTable } from '@/components/ui/data-table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const CustomerHistoryPage = () => {
  const [customers, setCustomers] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('1');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [cust, inv] = await Promise.all([
      dataService.getCustomers(),
      dataService.getSalesInvoices(),
    ]);
    setCustomers(cust || []);
    setInvoices(inv || []);
    if (cust && cust.length > 0) {
      setSelectedCustomerId(String(cust[0].customer_id));
    }
  };

  const selectedCustomer = customers.find(
    (c) => String(c.customer_id) === String(selectedCustomerId)
  );
  const customerInvoices = invoices.filter(
    (i) => String(i.customer_id) === String(selectedCustomerId)
  );
  const totalSpend = customerInvoices.reduce((sum, i) => sum + Number(i.net_amount || 0), 0);

  const columns = [
    {
      title: 'Invoice #',
      dataIndex: 'invoice_no',
      key: 'invoice_no',
      render: (no) => <span className="font-bold text-brand-700">{no}</span>,
    },
    {
      title: 'Date',
      dataIndex: 'invoice_date',
      key: 'invoice_date',
    },
    {
      title: 'Device / Purchased Items',
      dataIndex: 'items',
      key: 'items',
      render: (items) => (
        <span className="text-xs text-slate-700">
          {items?.map((i) => i.product_name).join(', ') || '1 Item'}
        </span>
      ),
    },
    {
      title: 'Payment Mode',
      dataIndex: 'payment_mode',
      key: 'payment_mode',
      render: (m) => <Badge variant="default">{m}</Badge>,
    },
    {
      title: 'Total Billed',
      dataIndex: 'net_amount',
      key: 'net_amount',
      render: (amt) => (
        <span className="font-extrabold text-slate-900">
          {Number(amt).toLocaleString('en-IN')}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Sales History & Statement"
        subtitle="Lookup complete purchase logs, loyalty points, and device warranties for any client."
        breadcrumbs={[{ title: 'Sales', path: '/sale/invoices' }, { title: 'Customer History' }]}
      />

      <div className="glass-card p-6 rounded-3xl space-y-4">
        <div className="max-w-md space-y-1.5">
          <Label>Select Customer Profile:</Label>
          <Select value={selectedCustomerId} onValueChange={setSelectedCustomerId}>
            <SelectTrigger>
              <SelectValue placeholder="Select customer" />
            </SelectTrigger>
            <SelectContent>
              {customers.map((c) => (
                <SelectItem key={c.customer_id} value={String(c.customer_id)}>
                  {c.name} - {c.phone}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {selectedCustomer && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-3">
              <Avatar className="w-12 h-12 rounded-2xl border border-brand-200">
                <AvatarFallback className="rounded-2xl bg-brand-50 text-brand-700 font-bold text-lg">
                  {selectedCustomer.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h4 className="font-bold text-sm text-slate-900">
                  {selectedCustomer.name}
                </h4>
                <p className="text-xs text-slate-400">{selectedCustomer.phone}</p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[11px] text-slate-400 font-semibold block">Total Invoices</span>
              <span className="text-lg font-extrabold text-slate-900">
                {customerInvoices.length} Bills
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-brand-50/50 border border-brand-200/70">
              <span className="text-[11px] text-slate-400 font-semibold block">Total Lifetime Spend</span>
              <span className="text-lg font-extrabold text-brand-700">
                {totalSpend.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[11px] text-slate-400 font-semibold block">Loyalty Points</span>
              <span className="text-lg font-extrabold text-emerald-600">
                {selectedCustomer.loyalty_points || 0} Pts
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="glass-card p-6 rounded-3xl">
        <h3 className="font-extrabold text-base text-slate-900 mb-4">
          Itemized Purchases
        </h3>
        <DataTable data={customerInvoices} columns={columns} rowKey="invoice_id" />
      </div>
    </div>
  );
};

export default CustomerHistoryPage;
