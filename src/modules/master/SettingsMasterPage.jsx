import React, { useState, useEffect } from 'react';
import { Save, Database, RotateCcw } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { dataService } from '../../api/dataService';
import { Button } from '@/components/ui/button';
import { RippleButton } from '@/components/ui/ripple-button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { DataTable } from '@/components/ui/data-table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { toast } from '@/components/ui/sonner';

const SettingsMasterPage = () => {
  const [taxRates, setTaxRates] = useState([]);
  const [formState, setFormState] = useState({
    store_name: '',
    gstin: '',
    phone: '',
    email: '',
    address: '',
    invoice_prefix: '',
    currency_symbol: '',
    tagline: '',
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const [st, tx] = await Promise.all([
      dataService.getStoreSettings(),
      dataService.getTaxRates(),
    ]);
    setTaxRates(tx || []);
    if (st) {
      setFormState({
        store_name: st.store_name || '',
        gstin: st.gstin || '',
        phone: st.phone || '',
        email: st.email || '',
        address: st.address || '',
        invoice_prefix: st.invoice_prefix || '',
        currency_symbol: st.currency_symbol || '',
        tagline: st.tagline || '',
      });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formState.store_name || !formState.gstin || !formState.phone) {
      toast.error('Please fill store name, GSTIN, and phone');
      return;
    }
    await dataService.updateStoreSettings(formState);
    toast.success('Settings and store preferences updated successfully!');
  };

  const handleResetDemoData = async () => {
    await dataService.resetDemoData();
    await loadSettings();
    toast.success('Local demo data restored to defaults!');
  };

  const taxColumns = [
    { title: 'Tax Slab Description', dataIndex: 'name', key: 'name' },
    {
      title: 'Rate (%)',
      dataIndex: 'rate',
      key: 'rate',
      render: (r) => <span className="font-bold text-brand-700">{r}%</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Store & System Configuration"
        subtitle="Business tax profile, receipt print settings, and local browser storage."
        breadcrumbs={[{ title: 'Master', path: '/master/products' }, { title: 'Settings' }]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6 rounded-3xl">
          <h3 className="font-extrabold text-base text-slate-800 mb-4">
            Store Profile & Invoice Header
          </h3>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="set-name">Store / Company Name</Label>
                <Input
                  id="set-name"
                  value={formState.store_name}
                  onChange={(e) => setFormState((s) => ({ ...s, store_name: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="set-gstin">Store GSTIN</Label>
                <Input
                  id="set-gstin"
                  value={formState.gstin}
                  onChange={(e) => setFormState((s) => ({ ...s, gstin: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="set-phone">Contact Mobile</Label>
                <Input
                  id="set-phone"
                  value={formState.phone}
                  onChange={(e) => setFormState((s) => ({ ...s, phone: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="set-email">Contact Email</Label>
                <Input
                  id="set-email"
                  value={formState.email}
                  onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="set-addr">Store Address (Appears on Printed Receipts)</Label>
              <Textarea
                id="set-addr"
                rows={2}
                value={formState.address}
                onChange={(e) => setFormState((s) => ({ ...s, address: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="set-prefix">Invoice Prefix</Label>
                <Input
                  id="set-prefix"
                  placeholder="INV-2026-"
                  value={formState.invoice_prefix}
                  onChange={(e) => setFormState((s) => ({ ...s, invoice_prefix: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="set-curr">Currency Symbol</Label>
                <Input
                  id="set-curr"
                  placeholder="₹"
                  value={formState.currency_symbol}
                  onChange={(e) => setFormState((s) => ({ ...s, currency_symbol: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="set-tag">Tagline</Label>
                <Input
                  id="set-tag"
                  placeholder="Your Gadget Hub"
                  value={formState.tagline}
                  onChange={(e) => setFormState((s) => ({ ...s, tagline: e.target.value }))}
                />
              </div>
            </div>

            <RippleButton type="submit" size="lg" className="px-6">
              <Save size={16} />
              <span>Save Configuration</span>
            </RippleButton>
          </form>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-6 rounded-3xl space-y-3">
            <div className="flex items-center gap-2">
              <Database size={18} className="text-brand-600" />
              <h3 className="font-extrabold text-sm text-slate-900">
                Standalone Local Storage
              </h3>
            </div>

            <p className="text-xs text-slate-500">
              All products, invoices, IMEI logs, and accounting registers are saved locally in your browser without a backend API.
            </p>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
                <span className="font-semibold text-slate-700">
                  Local Persistence Active
                </span>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="xs">
                    <RotateCcw size={12} />
                    <span>Reset Data</span>
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Reset local demo data?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will restore all products, invoices, IMEIs, and store settings back to the initial sample dataset.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleResetDemoData}>Reset</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>

          <div className="glass-card p-6 rounded-3xl">
            <h3 className="font-extrabold text-sm text-slate-900 mb-3">
              GST Tax Slabs
            </h3>
            <DataTable data={taxRates} columns={taxColumns} rowKey="id" compact />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsMasterPage;
