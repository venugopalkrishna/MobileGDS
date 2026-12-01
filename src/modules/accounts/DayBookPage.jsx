import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Select, Tag, Space } from 'antd';
import { BookOpen, Search, ArrowDownLeft, ArrowUpRight, Printer, Download } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { dataService } from '../../api/dataService';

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
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
              : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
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
          <span className="font-bold text-xs text-indigo-600 dark:text-indigo-400">{ref}</span>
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
          <span className="font-bold text-xs text-slate-800 dark:text-white">{party}</span>
          <p className="text-[10px] text-slate-500 line-clamp-1">{r.narration}</p>
        </div>
      ),
    },
    {
      title: 'Payment Mode',
      dataIndex: 'mode',
      key: 'mode',
      render: (m) => <Tag color="blue">{m}</Tag>,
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
          <Button icon={<Printer size={16} />} onClick={() => window.print()} className="font-bold h-10">
            Print Daily Journal
          </Button>
        }
      />

      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-4">
        {/* Filter & Summary Header */}
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <Input
            prefix={<Search size={16} className="text-slate-400 mr-1" />}
            placeholder="Search party, narration, or voucher number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-md rounded-xl"
            allowClear
          />

          <div className="flex items-center gap-3">
            <Select
              value={filterType}
              onChange={setFilterType}
              className="w-36"
              options={[
                { value: 'ALL', label: 'All Transactions' },
                { value: 'RECEIPT', label: 'Receipts (In)' },
                { value: 'PAYMENT', label: 'Payments (Out)' },
              ]}
            />
          </div>
        </div>

        <Table dataSource={filtered} columns={columns} rowKey="id" pagination={{ pageSize: 8 }} />

        {/* Total Debit / Credit Footer Summary */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs font-bold gap-3">
          <span className="text-slate-500">Day Total Summary:</span>
          <div className="flex items-center gap-6">
            <span className="text-emerald-600">
              Total Inflow (Debit): {totalDebit.toLocaleString('en-IN')}
            </span>
            <span className="text-rose-500">
              Total Outflow (Credit): {totalCredit.toLocaleString('en-IN')}
            </span>
            <span className="text-slate-900 dark:text-white">
              Net Shift Difference: {(totalDebit - totalCredit).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DayBookPage;
