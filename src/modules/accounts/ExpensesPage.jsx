import React, { useState, useEffect } from 'react';
import { TrendingDown, Plus, DollarSign } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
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

const ExpensesPage = () => {
  const [expenses, setExpenses] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);

  const [category, setCategory] = useState('Shop Rent');
  const [amount, setAmount] = useState('');
  const [paidTo, setPaidTo] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [billNo, setBillNo] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    const data = await dataService.getExpenses();
    setExpenses(data || []);
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!category || !amount || !paidTo) {
      toast.error('Please fill category, amount, and beneficiary');
      return;
    }
    const newExp = await dataService.addExpense({
      category,
      amount: Number(amount),
      paid_to: paidTo,
      payment_mode: paymentMode,
      bill_no: billNo,
      notes,
    });
    setExpenses((prev) => [newExp, ...prev]);
    setModalOpen(false);
    setAmount('');
    setPaidTo('');
    setBillNo('');
    setNotes('');
    toast.success('Expense recorded and debited from cash/bank!');
  };

  const totalExpense = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const columns = [
    {
      title: 'Date',
      dataIndex: 'expense_date',
      key: 'expense_date',
    },
    {
      title: 'Expense Category',
      dataIndex: 'category',
      key: 'category',
      render: (cat) => <span className="font-bold text-xs text-slate-800">{cat}</span>,
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (amt) => (
        <span className="font-extrabold text-xs text-rose-500">
          {Number(amt).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Paid To',
      dataIndex: 'paid_to',
      key: 'paid_to',
    },
    {
      title: 'Payment Mode',
      dataIndex: 'payment_mode',
      key: 'payment_mode',
      render: (m) => <Badge variant="default">{m}</Badge>,
    },
    {
      title: 'Bill / Voucher #',
      dataIndex: 'bill_no',
      key: 'bill_no',
      render: (b) => <span className="font-mono text-xs text-brand-600">{b || '-'}</span>,
    },
    {
      title: 'Notes',
      dataIndex: 'notes',
      key: 'notes',
      render: (n) => <span className="text-xs text-slate-500">{n}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Store Operational Expenses"
        subtitle="Track shop rent, electricity, refreshments, staff incentives, and store maintenance."
        breadcrumbs={[{ title: 'Accounts', path: '/accounts/cash-register' }, { title: 'Expenses' }]}
        extra={
          <RippleButton onClick={() => setModalOpen(true)}>
            <Plus size={16} />
            <span>Record Expense</span>
          </RippleButton>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Month Expenses"
          value={totalExpense}
          icon={TrendingDown}
          gradient="gradient-rose"
        />

        <StatCard
          title="Cash Outflows"
          value={expenses.filter((e) => e.payment_mode === 'Cash').reduce((s, e) => s + e.amount, 0)}
          trendLabel="From counter drawer"
          icon={DollarSign}
          gradient="gradient-amber"
        />

        <StatCard
          title="Digital Expenses"
          value={expenses.filter((e) => e.payment_mode !== 'Cash').reduce((s, e) => s + e.amount, 0)}
          icon={TrendingDown}
          gradient="gradient-cyan"
        />
      </div>

      <div className="glass-card p-6 rounded-3xl">
        <DataTable data={expenses} columns={columns} rowKey="expense_id" pageSize={8} />
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Record New Store Expense</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddExpense} className="space-y-3.5 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Expense Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Shop Rent">Shop Rent</SelectItem>
                    <SelectItem value="Store Electricity">Electricity Bill</SelectItem>
                    <SelectItem value="Internet & Telecom">Broadband / Telecom</SelectItem>
                    <SelectItem value="Hospitality & Tea">Tea, Snacks & Hospitality</SelectItem>
                    <SelectItem value="Staff Salary & Incentives">Staff Salary & Incentives</SelectItem>
                    <SelectItem value="Cleaning & Maintenance">Cleaning & Maintenance</SelectItem>
                    <SelectItem value="Marketing & Promotion">Local Store Ads & Marketing</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="exp-amt">Amount</Label>
                <Input
                  id="exp-amt"
                  type="number"
                  placeholder="Amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="exp-paid">Beneficiary / Paid To</Label>
                <Input
                  id="exp-paid"
                  placeholder="Vendor name"
                  value={paidTo}
                  onChange={(e) => setPaidTo(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Payment Mode</Label>
                <Select value={paymentMode} onValueChange={setPaymentMode}>
                  <SelectTrigger>
                    <SelectValue placeholder="Mode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cash">Cash from Drawer</SelectItem>
                    <SelectItem value="UPI">Shop UPI</SelectItem>
                    <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="exp-bill">Bill / Receipt Reference</Label>
              <Input
                id="exp-bill"
                placeholder="Receipt or transaction reference"
                value={billNo}
                onChange={(e) => setBillNo(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="exp-notes">Notes</Label>
              <Textarea
                id="exp-notes"
                rows={2}
                placeholder="Expense details"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <RippleButton type="submit" className="w-full h-10 font-bold">
              Save Expense
            </RippleButton>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ExpensesPage;
