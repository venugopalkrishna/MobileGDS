import React, { useState, useEffect } from 'react';
import { Landmark, Plus, CreditCard, QrCode } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import { dataService } from '../../api/dataService';
import { RippleButton } from '@/components/ui/ripple-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from '@/components/ui/sonner';

const BankRegisterPage = () => {
  const [bankAccounts, setBankAccounts] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);

  const [formState, setFormState] = useState({
    bank_name: '',
    account_type: '',
    account_number: '',
    ifsc: '',
    balance: '',
    branch: '',
  });

  useEffect(() => {
    loadBanks();
  }, []);

  const loadBanks = async () => {
    const data = await dataService.getBankAccounts();
    setBankAccounts(data || []);
  };

  const handleAddBank = async (e) => {
    e.preventDefault();
    if (!formState.bank_name || !formState.account_type || !formState.account_number || !formState.ifsc) {
      toast.error('Please fill bank name, account type, number, and IFSC');
      return;
    }
    const newAcc = await dataService.addBankAccount({
      ...formState,
      balance: Number(formState.balance || 0),
    });
    setBankAccounts((prev) => [...prev, newAcc]);
    setModalOpen(false);
    setFormState({
      bank_name: '',
      account_type: '',
      account_number: '',
      ifsc: '',
      balance: '',
      branch: '',
    });
    toast.success('Bank account linked successfully!');
  };

  const totalBankBalance = bankAccounts.reduce((sum, b) => sum + Number(b.balance || 0), 0);

  const columns = [
    {
      title: 'Bank & Account Type',
      dataIndex: 'bank_name',
      key: 'bank_name',
      render: (name, r) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 border border-brand-200 flex items-center justify-center shrink-0">
            <Landmark size={20} />
          </div>
          <div>
            <span className="font-bold text-xs text-slate-800">{name}</span>
            <p className="text-[10px] text-slate-400">{r.account_type}</p>
          </div>
        </div>
      ),
    },
    {
      title: 'Account Number',
      dataIndex: 'account_number',
      key: 'account_number',
      render: (acc) => <span className="font-mono text-xs">{acc}</span>,
    },
    {
      title: 'IFSC Code',
      dataIndex: 'ifsc',
      key: 'ifsc',
      render: (ifsc) => <span className="font-mono text-xs text-brand-600">{ifsc}</span>,
    },
    {
      title: 'Branch',
      dataIndex: 'branch',
      key: 'branch',
      render: (b) => <span className="text-xs text-slate-500">{b}</span>,
    },
    {
      title: 'Ledger Balance',
      dataIndex: 'balance',
      key: 'balance',
      render: (bal) => (
        <span className="font-extrabold text-sm text-slate-900">
          {Number(bal).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'is_primary',
      key: 'is_primary',
      render: (pri) => (
        <Badge variant={pri ? 'default' : 'secondary'} className="text-[10px]">
          {pri ? 'PRIMARY MERCHANT' : 'SECONDARY'}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bank Register & Digital Settlements"
        subtitle="Manage business bank current accounts, UPI QR settlements, card swipes, and RTGS/NEFT transfers."
        breadcrumbs={[{ title: 'Accounts', path: '/accounts/cash-register' }, { title: 'Bank Register' }]}
        extra={
          <RippleButton onClick={() => setModalOpen(true)}>
            <Plus size={16} />
            <span>Add Bank Account</span>
          </RippleButton>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="Total Liquid Bank Balance"
          value={totalBankBalance}
          icon={Landmark}
          gradient="gradient-primary"
        />

        <StatCard
          title="Primary UPI QR Counter"
          value="ICICI Smart Merchant"
          icon={QrCode}
          gradient="gradient-emerald"
        />

        <StatCard
          title="Active Accounts"
          value={bankAccounts.length}
          suffix=" Banks"
          icon={CreditCard}
          gradient="gradient-cyan"
        />
      </div>

      <div className="glass-card p-6 rounded-3xl">
        <DataTable data={bankAccounts} columns={columns} rowKey="account_id" />
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Link New Bank Account</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddBank} className="space-y-3.5 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="bank-name">Bank Name</Label>
              <Input
                id="bank-name"
                placeholder="e.g. State Bank of India"
                value={formState.bank_name}
                onChange={(e) => setFormState((s) => ({ ...s, bank_name: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="bank-type">Account Type</Label>
                <Input
                  id="bank-type"
                  placeholder="Current / CC / OD"
                  value={formState.account_type}
                  onChange={(e) => setFormState((s) => ({ ...s, account_type: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="bank-no">Account Number</Label>
                <Input
                  id="bank-no"
                  placeholder="Account number"
                  value={formState.account_number}
                  onChange={(e) => setFormState((s) => ({ ...s, account_number: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="bank-ifsc">IFSC Code</Label>
                <Input
                  id="bank-ifsc"
                  placeholder="SBIN0001234"
                  value={formState.ifsc}
                  onChange={(e) => setFormState((s) => ({ ...s, ifsc: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="bank-bal">Opening Balance</Label>
                <Input
                  id="bank-bal"
                  type="number"
                  placeholder="0"
                  value={formState.balance}
                  onChange={(e) => setFormState((s) => ({ ...s, balance: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bank-branch">Branch Name</Label>
              <Input
                id="bank-branch"
                placeholder="Main Branch"
                value={formState.branch}
                onChange={(e) => setFormState((s) => ({ ...s, branch: e.target.value }))}
              />
            </div>

            <RippleButton type="submit" className="w-full h-10 font-bold">
              Register Bank Account
            </RippleButton>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BankRegisterPage;
