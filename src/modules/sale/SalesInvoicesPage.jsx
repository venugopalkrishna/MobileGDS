import React, { useState, useEffect } from 'react';
import { Search, Eye, Printer, ShoppingCart } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusTag from '../../components/common/StatusTag';
import { dataService } from '../../api/dataService';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { RippleButton } from '@/components/ui/ripple-button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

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
      render: (no) => <span className="font-bold text-brand-700">{no}</span>,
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
          <p className="font-semibold text-xs text-slate-800">{name}</p>
          <p className="text-[10px] text-slate-400">{r.customer_phone}</p>
        </div>
      ),
    },
    {
      title: 'Items',
      dataIndex: 'items',
      key: 'items',
      render: (items) => (
        <span className="text-xs text-slate-600">
          {items?.map((i) => i.product_name).join(', ') || '1 Device'}
        </span>
      ),
    },
    {
      title: 'Payment Mode',
      dataIndex: 'payment_mode',
      key: 'payment_mode',
      render: (mode) => <Badge variant="default">{mode}</Badge>,
    },
    {
      title: 'Net Amount',
      dataIndex: 'net_amount',
      key: 'net_amount',
      render: (amt) => (
        <span className="font-extrabold text-slate-900">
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
      sortable: false,
      render: (_, record) => (
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="xs"
            onClick={() => {
              setSelectedInvoice(record);
              setDrawerOpen(true);
            }}
          >
            <Eye size={13} />
            <span>View</span>
          </Button>
          <Button
            variant="outline"
            size="xs"
            onClick={() => {
              setSelectedInvoice(record);
              setDrawerOpen(true);
              setTimeout(() => window.print(), 300);
            }}
            aria-label="Print invoice"
          >
            <Printer size={13} />
          </Button>
        </div>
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
          <RippleButton onClick={() => navigate('/sale/pos')}>
            <ShoppingCart size={16} />
            <span>New POS Checkout</span>
          </RippleButton>
        }
      />

      <div className="glass-card p-6 rounded-3xl space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 justify-between items-center">
          <Input
            prefix={<Search size={16} className="text-slate-400" />}
            placeholder="Search invoice number, customer name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-md"
            allowClear
          />

          <div className="text-xs text-slate-500 font-semibold flex items-center gap-2">
            <span>Total Invoices: {filtered.length}</span>
          </div>
        </div>

        <DataTable
          data={filtered}
          columns={columns}
          rowKey="invoice_id"
          loading={loading}
          pageSize={8}
        />
      </div>

      {/* Invoice Details Sheet */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent>
          <SheetHeader className="flex flex-row items-center justify-between space-y-0">
            <SheetTitle>Invoice: {selectedInvoice?.invoice_no}</SheetTitle>
            <Button variant="outline" size="xs" onClick={() => window.print()}>
              <Printer size={14} />
              <span>Print</span>
            </Button>
          </SheetHeader>

          {selectedInvoice && (
            <div className="space-y-4 pt-4 text-xs text-slate-700">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Customer Name:</span>
                  <span className="font-bold text-slate-900">
                    {selectedInvoice.customer_name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Phone:</span>
                  <span>{selectedInvoice.customer_phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date:</span>
                  <span>{selectedInvoice.invoice_date}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Payment Mode:</span>
                  <Badge variant="default">{selectedInvoice.payment_mode}</Badge>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-sm text-slate-900 mb-2">
                  Purchased Items
                </h4>
                <div className="space-y-2">
                  {selectedInvoice.items?.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl border border-slate-200 flex justify-between items-center"
                    >
                      <div>
                        <p className="font-bold text-slate-800">
                          {item.product_name}
                        </p>
                        {item.imei1 && (
                          <p className="text-[11px] text-brand-600 font-mono">IMEI: {item.imei1}</p>
                        )}
                        <p className="text-[10px] text-slate-400">Qty: {item.quantity}</p>
                      </div>
                      <span className="font-bold text-slate-900">
                        {Number(item.total_amount).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-brand-50/70 border border-brand-200 space-y-1.5">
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
                <div className="flex justify-between font-extrabold text-sm text-brand-700 pt-2 border-t border-brand-200">
                  <span>Grand Total:</span>
                  <span>{Number(selectedInvoice.net_amount).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default SalesInvoicesPage;
