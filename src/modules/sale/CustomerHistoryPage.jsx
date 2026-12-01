import React, { useState, useEffect } from 'react';
import { Table, Card, Select, Input, Tag, Avatar } from 'antd';
import { User, Phone, Mail, ShoppingCart, Award, Clock } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { dataService } from '../../api/dataService';

const CustomerHistoryPage = () => {
  const [customers, setCustomers] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState(1);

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
      setSelectedCustomerId(cust[0].customer_id);
    }
  };

  const selectedCustomer = customers.find((c) => c.customer_id === selectedCustomerId);
  const customerInvoices = invoices.filter((i) => i.customer_id === selectedCustomerId);
  const totalSpend = customerInvoices.reduce((sum, i) => sum + Number(i.net_amount || 0), 0);

  const columns = [
    {
      title: 'Invoice #',
      dataIndex: 'invoice_no',
      key: 'invoice_no',
      render: (no) => <span className="font-bold text-indigo-600">{no}</span>,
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
        <span className="text-xs text-slate-700 dark:text-slate-300">
          {items?.map((i) => i.product_name).join(', ') || '1 Item'}
        </span>
      ),
    },
    {
      title: 'Payment Mode',
      dataIndex: 'payment_mode',
      key: 'payment_mode',
      render: (m) => <Tag color="blue">{m}</Tag>,
    },
    {
      title: 'Total Billed',
      dataIndex: 'net_amount',
      key: 'net_amount',
      render: (amt) => (
        <span className="font-extrabold text-slate-900 dark:text-white">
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

      {/* Customer Selector Card */}
      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-4">
        <div className="max-w-md">
          <label className="text-xs font-bold text-slate-500 mb-1.5 block">Select Customer Profile:</label>
          <Select
            className="w-full"
            size="large"
            value={selectedCustomerId}
            onChange={setSelectedCustomerId}
            options={customers.map((c) => ({
              value: c.customer_id,
              label: `${c.name} - ${c.phone}`,
            }))}
          />
        </div>

        {selectedCustomer && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-lg">
                {selectedCustomer.name.charAt(0)}
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                  {selectedCustomer.name}
                </h4>
                <p className="text-xs text-slate-400">{selectedCustomer.phone}</p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-[11px] text-slate-400 font-semibold block">Total Invoices</span>
              <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                {customerInvoices.length} Bills
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-[11px] text-slate-400 font-semibold block">Total Lifetime Spend</span>
              <span className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400">
                {totalSpend.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-[11px] text-slate-400 font-semibold block">Loyalty Points</span>
              <span className="text-lg font-extrabold text-emerald-600">
                {selectedCustomer.loyalty_points || 0} Pts
              </span>
            </div>
          </div>
        )}
      </div>

      {/* History Invoices Table */}
      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800">
        <h3 className="font-extrabold text-base text-slate-900 dark:text-white mb-4">
          Itemized Purchases
        </h3>
        <Table
          dataSource={customerInvoices}
          columns={columns}
          rowKey="invoice_id"
          pagination={false}
        />
      </div>
    </div>
  );
};

export default CustomerHistoryPage;
