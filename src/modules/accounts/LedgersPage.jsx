import React, { useState, useEffect } from 'react';
import { Table, Select, Tag } from 'antd';
import { FileSpreadsheet, User, Truck } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { dataService } from '../../api/dataService';

const LedgersPage = () => {
  const [partyType, setPartyType] = useState('CUSTOMER');
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [selectedPartyId, setSelectedPartyId] = useState(1);
  const [dayBook, setDayBook] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [cust, sup, db] = await Promise.all([
      dataService.getCustomers(),
      dataService.getSuppliers(),
      dataService.getDayBook(),
    ]);
    setCustomers(cust || []);
    setSuppliers(sup || []);
    setDayBook(db || []);
  };

  const parties = partyType === 'CUSTOMER' ? customers : suppliers;
  const activeParty = parties.find(
    (p) => (partyType === 'CUSTOMER' ? p.customer_id : p.supplier_id) === selectedPartyId
  );

  // Filter day book entries matching active party name
  const partyEntries = dayBook.filter((e) =>
    activeParty?.name
      ? e.party_name?.toLowerCase().includes(activeParty.name.toLowerCase())
      : activeParty?.supplier_name
      ? e.party_name?.toLowerCase().includes(activeParty.supplier_name.toLowerCase())
      : false
  );

  const columns = [
    {
      title: 'Date / Time',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (t) => <span className="font-mono text-xs">{t}</span>,
    },
    {
      title: 'Voucher Ref',
      dataIndex: 'ref_no',
      key: 'ref_no',
      render: (r) => <span className="font-bold text-xs text-indigo-600">{r}</span>,
    },
    {
      title: 'Transaction Details',
      dataIndex: 'narration',
      key: 'narration',
      render: (n) => <span className="text-xs text-slate-700 dark:text-slate-300">{n}</span>,
    },
    {
      title: 'Debit',
      dataIndex: 'debit',
      key: 'debit',
      render: (d) =>
        d > 0 ? (
          <span className="font-bold text-xs text-emerald-600">
            {Number(d).toLocaleString('en-IN')}
          </span>
        ) : (
          '-'
        ),
    },
    {
      title: 'Credit',
      dataIndex: 'credit',
      key: 'credit',
      render: (c) =>
        c > 0 ? (
          <span className="font-bold text-xs text-rose-500">
            {Number(c).toLocaleString('en-IN')}
          </span>
        ) : (
          '-'
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Party Statements & Account Ledgers"
        subtitle="Individual debtor & creditor running statements for customers and wholesale distributors."
        breadcrumbs={[{ title: 'Accounts', path: '/accounts/cash-register' }, { title: 'Ledgers' }]}
      />

      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="w-48">
            <label className="text-xs font-bold text-slate-500 mb-1 block">Account Head:</label>
            <Select
              className="w-full"
              value={partyType}
              onChange={(val) => {
                setPartyType(val);
                setSelectedPartyId(val === 'CUSTOMER' ? customers[0]?.customer_id : suppliers[0]?.supplier_id);
              }}
              options={[
                { value: 'CUSTOMER', label: 'Customers (Debtors)' },
                { value: 'SUPPLIER', label: 'Suppliers (Creditors)' },
              ]}
            />
          </div>

          <div className="flex-1">
            <label className="text-xs font-bold text-slate-500 mb-1 block">Select Ledger Account:</label>
            <Select
              className="w-full"
              value={selectedPartyId}
              onChange={setSelectedPartyId}
              options={parties.map((p) => ({
                value: partyType === 'CUSTOMER' ? p.customer_id : p.supplier_id,
                label: partyType === 'CUSTOMER' ? `${p.name} (${p.phone})` : p.supplier_name,
              }))}
            />
          </div>
        </div>

        {activeParty && (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                {partyType === 'CUSTOMER' ? activeParty.name : activeParty.supplier_name}
              </h4>
              <p className="text-xs text-slate-400">
                {activeParty.phone || activeParty.contact_person}
              </p>
            </div>

            <div className="text-right">
              <span className="text-[11px] text-slate-400 font-semibold block">Current Running Balance</span>
              <span
                className={`font-black text-lg ${
                  activeParty.balance > 0 ? 'text-rose-500' : 'text-emerald-500'
                }`}
              >
                {Number(activeParty.balance || 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        )}

        <Table dataSource={partyEntries} columns={columns} rowKey="id" pagination={false} />
      </div>
    </div>
  );
};

export default LedgersPage;
