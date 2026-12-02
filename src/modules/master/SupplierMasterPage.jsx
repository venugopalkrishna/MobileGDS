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
import { toast } from '@/components/ui/sonner';

const SupplierMasterPage = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);

  const [supplierName, setSupplierName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [gstin, setGstin] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    const data = await dataService.getSuppliers();
    setSuppliers(data || []);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!supplierName || !phone || !gstin) {
      toast.error('Please enter supplier name, phone, and GSTIN');
      return;
    }
    await dataService.addSupplier({
      supplier_name: supplierName,
      contact_person: contactPerson,
      phone,
      gstin,
      email,
      address,
    });
    toast.success('Supplier / Distributor created');
    setModalOpen(false);
    setSupplierName('');
    setContactPerson('');
    setPhone('');
    setGstin('');
    setEmail('');
    setAddress('');
    loadSuppliers();
  };

  const columns = [
    {
      title: 'Distributor / Supplier',
      dataIndex: 'supplier_name',
      key: 'supplier_name',
      render: (name, r) => (
        <div>
          <span className="font-bold text-slate-800">{name}</span>
          <p className="text-[10px] text-slate-400">Contact: {r.contact_person}</p>
        </div>
      ),
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
      render: (p) => <span className="font-mono text-xs">{p}</span>,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      render: (em) => <span className="text-xs text-slate-500">{em || '-'}</span>,
    },
    {
      title: 'GSTIN',
      dataIndex: 'gstin',
      key: 'gstin',
      render: (g) => <span className="font-mono text-xs text-brand-600">{g}</span>,
    },
    {
      title: 'Payable Balance',
      dataIndex: 'balance',
      key: 'balance',
      render: (bal) => (
        <span className="font-extrabold text-xs text-rose-500">
          {Number(bal || 0).toLocaleString('en-IN')}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Supplier & Distributor Master"
        subtitle="Wholesale vendors, authorized brand distributors, GSTIN, and payable ledgers."
        breadcrumbs={[{ title: 'Master', path: '/master/products' }, { title: 'Suppliers' }]}
        extra={
          <RippleButton onClick={() => setModalOpen(true)}>
            <Plus size={16} />
            <span>Add Supplier</span>
          </RippleButton>
        }
      />

      <div className="glass-card p-6 rounded-3xl">
        <DataTable data={suppliers} columns={columns} rowKey="supplier_id" />
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Supplier / Distributor</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-3.5 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="sup-name">Distributor Company Name</Label>
              <Input
                id="sup-name"
                placeholder="e.g. Apex Electronics Wholesale"
                value={supplierName}
                onChange={(e) => setSupplierName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sup-contact">Contact Person Name</Label>
              <Input
                id="sup-contact"
                placeholder="Representative Name"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="sup-phone">Phone / Mobile</Label>
                <Input
                  id="sup-phone"
                  placeholder="Phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sup-gstin">Vendor GSTIN</Label>
                <Input
                  id="sup-gstin"
                  placeholder="15-digit GSTIN"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sup-email">Email Address</Label>
              <Input
                id="sup-email"
                placeholder="orders@supplier.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sup-address">Warehouse / Office Address</Label>
              <Textarea
                id="sup-address"
                rows={2}
                placeholder="Office address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <RippleButton type="submit" className="w-full h-10 font-bold">
              Save Supplier
            </RippleButton>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SupplierMasterPage;
