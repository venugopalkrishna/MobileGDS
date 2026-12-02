import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusTag from '../../components/common/StatusTag';
import { dataService } from '../../api/dataService';
import { RippleButton } from '@/components/ui/ripple-button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { DataTable } from '@/components/ui/data-table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from '@/components/ui/sonner';

const SalesReturnsPage = () => {
  const [returns, setReturns] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);

  const [invoiceNo, setInvoiceNo] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [productName, setProductName] = useState('');
  const [imei, setImei] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const [reason, setReason] = useState('');

  useEffect(() => {
    loadReturns();
  }, []);

  const loadReturns = async () => {
    const data = await dataService.getSalesReturns();
    setReturns(data || []);
  };

  const handleRecordReturn = async (e) => {
    e.preventDefault();
    if (!invoiceNo || !customerName || !productName || !refundAmount || !reason) {
      toast.error('Please fill all required return fields');
      return;
    }
    const newRet = await dataService.addSalesReturn({
      invoice_no: invoiceNo,
      customer_name: customerName,
      product_name: productName,
      imei,
      refund_amount: Number(refundAmount),
      reason,
    });
    setReturns((prev) => [newRet, ...prev]);
    setModalOpen(false);
    setInvoiceNo('');
    setCustomerName('');
    setProductName('');
    setImei('');
    setRefundAmount('');
    setReason('');
    toast.success('Return processed! Device IMEI reinstated to In-Stock.');
  };

  const columns = [
    {
      title: 'Return #',
      dataIndex: 'return_no',
      key: 'return_no',
      render: (no) => <span className="font-bold text-rose-600">{no}</span>,
    },
    {
      title: 'Date',
      dataIndex: 'return_date',
      key: 'return_date',
    },
    {
      title: 'Original Invoice',
      dataIndex: 'invoice_no',
      key: 'invoice_no',
      render: (inv) => <span className="font-semibold text-slate-700">{inv}</span>,
    },
    {
      title: 'Customer',
      dataIndex: 'customer_name',
      key: 'customer_name',
    },
    {
      title: 'Product & Returned IMEI',
      dataIndex: 'product_name',
      key: 'product_name',
      render: (prod, r) => (
        <div>
          <p className="font-bold text-xs">{prod}</p>
          {r.imei && <p className="text-[10px] text-brand-600 font-mono">IMEI: {r.imei}</p>}
        </div>
      ),
    },
    {
      title: 'Refund Amount',
      dataIndex: 'refund_amount',
      key: 'refund_amount',
      render: (amt) => (
        <span className="font-extrabold text-slate-900">
          {Number(amt).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Return Reason',
      dataIndex: 'reason',
      key: 'reason',
      render: (txt) => <span className="text-xs text-slate-500">{txt}</span>,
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
        title="Sales Returns & Credit Notes"
        subtitle="Process device returns, warranty replacements, and IMEI re-stocking."
        breadcrumbs={[{ title: 'Sales', path: '/sale/invoices' }, { title: 'Returns' }]}
        extra={
          <RippleButton
            onClick={() => setModalOpen(true)}
            className="gradient-rose border-0 font-bold"
          >
            <Plus size={16} />
            <span>Record Sales Return</span>
          </RippleButton>
        }
      />

      <div className="glass-card p-6 rounded-3xl">
        <DataTable data={returns} columns={columns} rowKey="return_id" pageSize={8} />
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Process Sales Return / Credit Note</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleRecordReturn} className="space-y-3.5 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="ret-inv">Original Invoice Number</Label>
              <Input
                id="ret-inv"
                placeholder="e.g. INV-2026-001"
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ret-cust">Customer Name</Label>
              <Input
                id="ret-cust"
                placeholder="Customer Name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ret-prod">Device / Product Name</Label>
              <Input
                id="ret-prod"
                placeholder="e.g. Samsung Galaxy S25 Ultra"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ret-imei">Returned IMEI / Serial No (Will return to Stock)</Label>
              <Input
                id="ret-imei"
                placeholder="15-digit IMEI number"
                value={imei}
                onChange={(e) => setImei(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ret-amt">Refund / Credit Amount</Label>
              <Input
                id="ret-amt"
                type="number"
                placeholder="Refund amount"
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ret-reason">Reason for Return</Label>
              <Textarea
                id="ret-reason"
                rows={2}
                placeholder="Customer exchange, box unopened, or defective"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>

            <RippleButton type="submit" className="w-full h-10 font-bold gradient-rose">
              Confirm & Restock Device
            </RippleButton>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SalesReturnsPage;
