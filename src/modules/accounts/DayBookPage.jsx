import React, { useState, useEffect } from 'react';
import { Search, ArrowDownLeft, ArrowUpRight, Printer } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { dataService } from '../../api/dataService';
import { RippleButton } from '@/components/ui/ripple-button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const DayBookPage = () => {
  const [dayBook, setDayBook] = useState([]);
  const [filterType, setFilterType] = useState('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadDayBook();
  }, []);

  const loadDayBook = async () => {
    const data = await dataService.getDayBook();
    setDayBook(data || []);
  };

  const filtered = dayBook.filter((item) => {
    const matchType = filterType === 'ALL' || item.type === filterType;
    const matchSearch =
      item.party_name?.toLowerCase().includes(search.toLowerCase()) ||
      item.narration?.toLowerCase().includes(search.toLowerCase()) ||
      item.ref_no?.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  const totalDebit = filtered.reduce((sum, i) => sum + Number(i.debit || 0), 0);
  const totalCredit = filtered.reduce((sum, i) => sum + Number(i.credit || 0), 0);

  const columns = [
    {
      title: 'Time & Date',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (t) => <span className="font-mono text-xs">{t}</span>,
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type) => (
        <span
          className={`inline-flex items-center gap-1 font-bold text-[10px] px-2 py-0.5 rounded-full ${
            type === 'RECEIPT'
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-rose-50 text-rose-700'
          }`}
        >
          {type === 'RECEIPT' ? <ArrowDownLeft size={11} /> : <ArrowUpRight size={11} />}
          {type}
        </span>
      ),
    },
    {
      title: 'Voucher / Ref #',
      dataIndex: 'ref_no',
      key: 'ref_no',
      render: (ref, r) => (
        <div>
          <span className="font-bold text-xs text-brand-700">{ref}</span>
          <p className="text-[10px] text-slate-400">{r.voucher_type}</p>
        </div>
      ),
    },
    {
      title: 'Party / Account Head',
      dataIndex: 'party_name',
      key: 'party_name',
      render: (party, r) => (
        <div>
          <span className="font-bold text-xs text-slate-800">{party}</span>
          <p className="text-[10px] text-slate-500 line-clamp-1">{r.narration}</p>
        </div>
      ),
    },
    {
      title: 'Payment Mode',
      dataIndex: 'mode',
      key: 'mode',
      render: (m) => <Badge variant="default">{m}</Badge>,
    },
    {
      title: 'Debit (In)',
      dataIndex: 'debit',
      key: 'debit',
      render: (amt) =>
        amt > 0 ? (
          <span className="font-extrabold text-xs text-emerald-600">
            {Number(amt).toLocaleString('en-IN')}
          </span>
        ) : (
          <span className="text-slate-300">-</span>
        ),
    },
    {
      title: 'Credit (Out)',
      dataIndex: 'credit',
      key: 'credit',
      render: (amt) =>
        amt > 0 ? (
          <span className="font-extrabold text-xs text-rose-500">
            {Number(amt).toLocaleString('en-IN')}
          </span>
        ) : (
          <span className="text-slate-300">-</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Day Book (Daily Financial Journal)"
        subtitle="Chronological real-time ledger of every debit and credit transaction executed in the store."
        breadcrumbs={[{ title: 'Accounts', path: '/accounts/cash-register' }, { title: 'Day Book' }]}
        extra={
          <RippleButton variant="outline" onClick={() => window.print()}>
            <Printer size={16} />
            <span>Print Daily Journal</span>
          </RippleButton>
        }
      />

      <div className="glass-card p-6 rounded-3xl space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <Input
            prefix={<Search size={16} className="text-slate-400" />}
            placeholder="Search party, narration, or voucher number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-md"
            allowClear
          />

          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="All Transactions" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Transactions</SelectItem>
              <SelectItem value="RECEIPT">Receipts (In)</SelectItem>
              <SelectItem value="PAYMENT">Payments (Out)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <DataTable data={filtered} columns={columns} rowKey="id" pageSize={8} />

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs font-bold gap-3">
          <span className="text-slate-500">Day Total Summary:</span>
          <div className="flex items-center gap-6">
            <span className="text-emerald-600">
              Total Inflow (Debit): {totalDebit.toLocaleString('en-IN')}
            </span>
            <span className="text-rose-500">
              Total Outflow (Credit): {totalCredit.toLocaleString('en-IN')}
            </span>
            <span className="text-slate-900">
              Net Shift Difference: {(totalDebit - totalCredit).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DayBookPage;
