import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Select, Drawer, Tag, Modal, Space } from 'antd';
import { Search, Eye, Printer, Plus, Download, FileText, ShoppingCart } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusTag from '../../components/common/StatusTag';
import { dataService } from '../../api/dataService';
import { useNavigate } from 'react-router-dom';

const SalesInvoicesPage = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadInvoices();
  }, []);

  const loadInvoices = async () => {
    setLoading(true);
    try {
      const data = await dataService.getSalesInvoices();
      setInvoices(data || []);
    } finally {
      setLoading(false);
    }
  };

  const filtered = invoices.filter(
    (inv) =>
      inv.invoice_no?.toLowerCase().includes(search.toLowerCase()) ||
      inv.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
      inv.customer_phone?.includes(search)
  );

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
      title: 'Customer',
      dataIndex: 'customer_name',
      key: 'customer_name',
      render: (name, r) => (
        <div>
          <p className="font-semibold text-xs text-slate-800 dark:text-slate-200">{name}</p>
          <p className="text-[10px] text-slate-400">{r.customer_phone}</p>
        </div>
      ),
    },
    {
      title: 'Items',
      dataIndex: 'items',
      key: 'items',
      render: (items) => (
        <span className="text-xs text-slate-600 dark:text-slate-300">
          {items?.map((i) => i.product_name).join(', ') || '1 Device'}
        </span>
      ),
    },
    {
      title: 'Payment Mode',
      dataIndex: 'payment_mode',
      key: 'payment_mode',
      render: (mode) => <Tag color="blue">{mode}</Tag>,
    },
    {
      title: 'Net Amount',
      dataIndex: 'net_amount',
      key: 'net_amount',
      render: (amt) => (
        <span className="font-extrabold text-slate-900 dark:text-white">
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
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<Eye size={13} />}
            onClick={() => {
              setSelectedInvoice(record);
              setDrawerOpen(true);
            }}
          >
            View
          </Button>
          <Button
            size="small"
            icon={<Printer size={13} />}
            onClick={() => {
              setSelectedInvoice(record);
              setDrawerOpen(true);
              setTimeout(() => window.print(), 300);
            }}
          />
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales Invoices Register"
        subtitle="Complete chronological billing registry with line items and customer records."
        breadcrumbs={[{ title: 'Sales', path: '/sale/invoices' }, { title: 'Invoices' }]}
        extra={
          <Button
            type="primary"
            icon={<ShoppingCart size={16} />}
            onClick={() => navigate('/sale/pos')}
            className="gradient-primary border-0 font-bold h-10"
          >
            New POS Checkout
          </Button>
        }
      />

      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-4">
        {/* Search & Filter Header */}
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <Input
            prefix={<Search size={16} className="text-slate-400 mr-1" />}
            placeholder="Search invoice number, customer name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-md rounded-xl"
            allowClear
          />

          <div className="text-xs text-slate-400 flex items-center gap-2">
            <span>Total Invoices: {filtered.length}</span>
          </div>
        </div>

        <Table
          dataSource={filtered}
          columns={columns}
          rowKey="invoice_id"
          loading={loading}
          pagination={{ pageSize: 8 }}
          className="overflow-x-auto"
        />
      </div>

      {/* Invoice Details Drawer */}
      <Drawer
        title={`Invoice Details: ${selectedInvoice?.invoice_no}`}
        placement="right"
        width={500}
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        extra={
          <Button icon={<Printer size={14} />} onClick={() => window.print()}>
            Print
          </Button>
        }
      >
        {selectedInvoice && (
          <div className="space-y-4 text-xs text-slate-700 dark:text-slate-300">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Invoice Number:</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {selectedInvoice.invoice_no}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Date:</span>
                <span>{selectedInvoice.invoice_date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Customer:</span>
                <span className="font-semibold">{selectedInvoice.customer_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Phone:</span>
                <span>{selectedInvoice.customer_phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Payment Mode:</span>
                <Tag color="blue">{selectedInvoice.payment_mode}</Tag>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-2">
                Purchased Items
              </h4>
              <div className="space-y-2">
                {selectedInvoice.items?.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex justify-between items-center"
                  >
                    <div>
                      <p className="font-bold text-slate-800 dark:text-slate-200">
                        {item.product_name}
                      </p>
                      {item.imei1 && (
                        <p className="text-[11px] text-indigo-500 font-mono">IMEI: {item.imei1}</p>
                      )}
                      <p className="text-[10px] text-slate-400">Qty: {item.quantity}</p>
                    </div>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {Number(item.total_amount).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 space-y-1.5">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>{Number(selectedInvoice.sub_total).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax (GST 18%):</span>
                <span>{Number(selectedInvoice.tax_amount).toLocaleString('en-IN')}</span>
              </div>
              {selectedInvoice.discount_amount > 0 && (
                <div className="flex justify-between text-rose-500">
                  <span>Discount:</span>
                  <span>-{Number(selectedInvoice.discount_amount).toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between font-extrabold text-sm text-indigo-600 dark:text-indigo-400 pt-2 border-t border-indigo-200 dark:border-indigo-800">
                <span>Grand Total:</span>
                <span>{Number(selectedInvoice.net_amount).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default SalesInvoicesPage;
