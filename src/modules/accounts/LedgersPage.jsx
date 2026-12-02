import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import { dataService } from '../../api/dataService';
import { Label } from '@/components/ui/label';
import { DataTable } from '@/components/ui/data-table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const LedgersPage = () => {
  const [partyType, setPartyType] = useState('CUSTOMER');
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [selectedPartyId, setSelectedPartyId] = useState('1');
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
    if (cust?.length > 0) {
      setSelectedPartyId(String(cust[0].customer_id));
    }
  };

  const parties = partyType === 'CUSTOMER' ? customers : suppliers;
  const activeParty = parties.find(
    (p) => String(partyType === 'CUSTOMER' ? p.customer_id : p.supplier_id) === String(selectedPartyId)
  );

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
      render: (r) => <span className="font-bold text-xs text-brand-700">{r}</span>,
    },
    {
      title: 'Transaction Details',
      dataIndex: 'narration',
      key: 'narration',
      render: (n) => <span className="text-xs text-slate-700">{n}</span>,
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

      <div className="glass-card p-6 rounded-3xl space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="w-full sm:w-52 space-y-1.5">
            <Label>Account Head:</Label>
            <Select
              value={partyType}
              onValueChange={(val) => {
                setPartyType(val);
                const first = val === 'CUSTOMER' ? customers[0]?.customer_id : suppliers[0]?.supplier_id;
                if (first != null) setSelectedPartyId(String(first));
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Account Head" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CUSTOMER">Customers (Debtors)</SelectItem>
                <SelectItem value="SUPPLIER">Suppliers (Creditors)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1 space-y-1.5">
            <Label>Select Ledger Account:</Label>
            <Select value={selectedPartyId} onValueChange={setSelectedPartyId}>
              <SelectTrigger>
                <SelectValue placeholder="Select Ledger Account" />
              </SelectTrigger>
              <SelectContent>
                {parties.map((p) => {
                  const id = partyType === 'CUSTOMER' ? p.customer_id : p.supplier_id;
                  return (
                    <SelectItem key={id} value={String(id)}>
                      {partyType === 'CUSTOMER' ? `${p.name} (${p.phone})` : p.supplier_name}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        </div>

        {activeParty && (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-sm text-slate-900">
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

        <DataTable data={partyEntries} columns={columns} rowKey="id" />
      </div>
    </div>
  );
};

export default LedgersPage;
