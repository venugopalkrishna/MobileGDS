import React, { useState, useEffect } from 'react';
import { Wallet, ArrowDownLeft, ArrowUpRight, Calculator, Save } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import { dataService } from '../../api/dataService';
import { RippleButton } from '@/components/ui/ripple-button';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/sonner';

const CashRegisterPage = () => {
  const [cashRegister, setCashRegister] = useState(null);
  const [denominations, setDenominations] = useState({
    d500: 0,
    d200: 0,
    d100: 0,
    d50: 0,
    d20: 0,
    d10: 0,
  });

  useEffect(() => {
    loadCashData();
  }, []);

  const loadCashData = async () => {
    const data = await dataService.getCashRegister();
    if (data) {
      setCashRegister(data);
      if (data.denomination) {
        setDenominations(data.denomination);
      }
    }
  };

  const handleDenomChange = (key, count) => {
    const val = Math.max(0, parseInt(count, 10) || 0);
    setDenominations((prev) => ({ ...prev, [key]: val }));
  };

  const calculatedTotal =
    denominations.d500 * 500 +
    denominations.d200 * 200 +
    denominations.d100 * 100 +
    denominations.d50 * 50 +
    denominations.d20 * 20 +
    denominations.d10 * 10;

  const handleSaveDenominations = async () => {
    await dataService.updateCashRegister({
      denomination: denominations,
    });
    toast.success('Cash counter denomination counts updated and saved!');
  };

  const expectedBalance = cashRegister?.closing_balance || 36249;
  const discrepancy = calculatedTotal - expectedBalance;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cash Register & Physical Drawer"
        subtitle="Live counter cash book balance, cash sales inflow, drawer expenses, and denomination audit."
        breadcrumbs={[{ title: 'Accounts', path: '/accounts/cash-register' }, { title: 'Cash Register' }]}
        extra={
          <RippleButton onClick={handleSaveDenominations} className="gradient-emerald">
            <Save size={16} />
            <span>Save Drawer Audit</span>
          </RippleButton>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard
          title="Opening Cash Balance"
          value={cashRegister?.opening_balance || 25000}
          icon={Wallet}
          gradient="gradient-primary"
        />

        <StatCard
          title="Cash Sales Inflow (+)"
          value={cashRegister?.cash_in || 13749}
          trend={12.4}
          trendLabel="From counter bills"
          icon={ArrowDownLeft}
          gradient="gradient-cyan"
        />

        <StatCard
          title="Cash Expenses Outflow (-)"
          value={cashRegister?.cash_out || 2500}
          icon={ArrowUpRight}
          gradient="gradient-rose"
        />

        <StatCard
          title="Expected Drawer Balance"
          value={expectedBalance}
          trend={5.8}
          trendLabel="Drawer total"
          icon={Wallet}
          gradient="gradient-emerald"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6 rounded-3xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-extrabold text-base text-slate-800">
                Cash Denomination Calculator & Physical Audit
              </h3>
              <p className="text-xs text-slate-400">
                Count notes in cash drawer to verify zero cash discrepancy.
              </p>
            </div>
            <Calculator size={20} className="text-brand-600" />
          </div>

          <div className="space-y-3">
            {[
              { key: 'd500', note: '500 Notes', multiplier: 500 },
              { key: 'd200', note: '200 Notes', multiplier: 200 },
              { key: 'd100', note: '100 Notes', multiplier: 100 },
              { key: 'd50', note: '50 Notes', multiplier: 50 },
              { key: 'd20', note: '20 Notes', multiplier: 20 },
              { key: 'd10', note: '10 Notes / Coins', multiplier: 10 },
            ].map((d) => (
              <div
                key={d.key}
                className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100"
              >
                <div className="w-36">
                  <span className="font-bold text-xs text-slate-800">{d.note}</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Qty:</span>
                  <Input
                    type="number"
                    value={denominations[d.key]}
                    onChange={(e) => handleDenomChange(d.key, e.target.value)}
                    className="w-24 text-center font-bold h-9"
                  />
                </div>

                <div className="w-32 text-right">
                  <span className="font-extrabold text-xs text-slate-900">
                    = {(denominations[d.key] * d.multiplier).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-6 rounded-3xl flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-extrabold text-base text-slate-800">
              Drawer Reconciliation
            </h3>

            <div className="p-4 rounded-2xl bg-brand-50/70 border border-brand-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Book Balance:</span>
                <span className="font-bold">
                  {expectedBalance.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500">Physical Count Total:</span>
                <span className="font-extrabold text-emerald-600">
                  {calculatedTotal.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between pt-2 border-t border-brand-200 font-bold">
                <span>Discrepancy (Diff):</span>
                <span className={discrepancy === 0 ? 'text-emerald-500' : 'text-rose-500'}>
                  {Math.abs(discrepancy).toLocaleString('en-IN')}
                  {discrepancy === 0 && ' (Exact Match!)'}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400">
              Cash Drawer is reconciled at each cashier shift handover and end of business day.
            </p>
          </div>

          <RippleButton onClick={handleSaveDenominations} className="w-full h-11 gradient-emerald">
            Confirm Shift Close
          </RippleButton>
        </div>
      </div>
    </div>
  );
};

export default CashRegisterPage;
