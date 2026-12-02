import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from '@/components/ui/sonner';

const VouchersPage = () => {
  const [vouchers, setVouchers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);

  const [voucherType, setVoucherType] = useState('PAYMENT');
  const [partyType, setPartyType] = useState('SUPPLIER');
  const [partyName, setPartyName] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('Bank Transfer (RTGS/NEFT)');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadVouchers();
  }, []);

  const loadVouchers = async () => {
    const data = await dataService.getVouchers();
    setVouchers(data || []);
  };

  const handleCreateVoucher = async (e) => {
    e.preventDefault();
    if (!partyName || !amount) {
      toast.error('Please enter party name and voucher amount');
      return;
    }
    const newV = await dataService.addVoucher({
      voucher_type: voucherType,
      party_type: partyType,
      party_name: partyName,
      amount: Number(amount),
      payment_mode: paymentMode,
      notes,
    });
    setVouchers((prev) => [newV, ...prev]);
    setModalOpen(false);
    setPartyName('');
    setAmount('');
    setNotes('');
    toast.success('Voucher recorded and logged into Day Book!');
  };

  const columns = [
    {
      title: 'Voucher #',
      dataIndex: 'voucher_no',
      key: 'voucher_no',
      render: (no, r) => (
        <span
          className={`font-bold text-xs ${
            r.voucher_type === 'RECEIPT' ? 'text-emerald-600' : 'text-rose-600'
          }`}
        >
          {no}
        </span>
      ),
    },
    {
      title: 'Date',
      dataIndex: 'voucher_date',
      key: 'voucher_date',
    },
    {
      title: 'Type',
      dataIndex: 'voucher_type',
      key: 'voucher_type',
      render: (t) => (
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
            t === 'RECEIPT'
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-rose-50 text-rose-700'
          }`}
        >
          {t} VOUCHER
        </span>
      ),
    },
    {
      title: 'Party Name',
      dataIndex: 'party_name',
      key: 'party_name',
      render: (name, r) => (
        <div>
          <span className="font-bold text-xs text-slate-800">{name}</span>
          <p className="text-[10px] text-slate-400 capitalize">{r.party_type}</p>
        </div>
      ),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (amt, r) => (
        <span
          className={`font-black text-xs ${
            r.voucher_type === 'RECEIPT' ? 'text-emerald-600' : 'text-rose-500'
          }`}
        >
          {Number(amt).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Payment Mode',
      dataIndex: 'payment_mode',
      key: 'payment_mode',
    },
    {
      title: 'Reference / Narration',
      dataIndex: 'notes',
      key: 'notes',
      render: (txt) => <span className="text-xs text-slate-500">{txt || '-'}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment & Receipt Vouchers"
        subtitle="Record vendor payments, customer receipts, advance bookings, and journal entries."
        breadcrumbs={[{ title: 'Accounts', path: '/accounts/cash-register' }, { title: 'Vouchers' }]}
        extra={
          <RippleButton onClick={() => setModalOpen(true)}>
            <Plus size={16} />
            <span>Create Voucher</span>
          </RippleButton>
        }
      />

      <div className="glass-card p-6 rounded-3xl">
        <DataTable data={vouchers} columns={columns} rowKey="voucher_id" pageSize={8} />
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Accounting Voucher</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateVoucher} className="space-y-3.5 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Voucher Nature</Label>
                <Select value={voucherType} onValueChange={setVoucherType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Nature" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PAYMENT">Payment Voucher (Outward)</SelectItem>
                    <SelectItem value="RECEIPT">Receipt Voucher (Inward)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Party Category</Label>
                <Select value={partyType} onValueChange={setPartyType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SUPPLIER">Supplier / Vendor</SelectItem>
                    <SelectItem value="CUSTOMER">Customer</SelectItem>
                    <SelectItem value="EXPENSE">Expense Account</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="v-party">Party / Beneficiary Name</Label>
              <Input
                id="v-party"
                placeholder="e.g. Supreme Mobile Distributors"
                value={partyName}
                onChange={(e) => setPartyName(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="v-amt">Amount</Label>
                <Input
                  id="v-amt"
                  type="number"
                  placeholder="Voucher Amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Payment Channel</Label>
                <Select value={paymentMode} onValueChange={setPaymentMode}>
                  <SelectTrigger>
                    <SelectValue placeholder="Channel" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Bank Transfer (RTGS/NEFT)">Bank Transfer</SelectItem>
                    <SelectItem value="UPI QR">UPI QR</SelectItem>
                    <SelectItem value="Cash">Cash in Hand</SelectItem>
                    <SelectItem value="Cheque">Cheque</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="v-notes">Narration / Reason</Label>
              <Textarea
                id="v-notes"
                rows={2}
                placeholder="Bill clearance or advance settlement"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <RippleButton type="submit" className="w-full h-10 font-bold">
              Post Voucher Entry
            </RippleButton>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VouchersPage;
