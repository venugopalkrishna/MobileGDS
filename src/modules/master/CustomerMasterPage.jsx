import React, { useState, useEffect } from 'react';
import { Plus, Search } from 'lucide-react';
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

const CustomerMasterPage = () => {
  const [customers, setCustomers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [gstin, setGstin] = useState('');
  const [creditLimit, setCreditLimit] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    const data = await dataService.getCustomers();
    setCustomers(data || []);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name || !phone) {
      toast.error('Please enter customer name and phone');
      return;
    }
    await dataService.addCustomer({
      name,
      phone,
      email,
      gstin,
      credit_limit: Number(creditLimit || 0),
      address,
    });
    toast.success('Customer registered');
    setModalOpen(false);
    setName('');
    setPhone('');
    setEmail('');
    setGstin('');
    setCreditLimit('');
    setAddress('');
    loadCustomers();
  };

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      c.email?.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    {
      title: 'Customer Name',
      dataIndex: 'name',
      key: 'name',
      render: (n) => <span className="font-bold text-slate-800">{n}</span>,
    },
    {
      title: 'Mobile Phone',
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
      render: (g) => <span className="font-mono text-xs text-brand-600">{g || '-'}</span>,
    },
    {
      title: 'Credit Limit',
      dataIndex: 'credit_limit',
      key: 'credit_limit',
      render: (lim) => (
        <span className="text-xs text-slate-600">
          {Number(lim || 0).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Outstanding Due',
      dataIndex: 'balance',
      key: 'balance',
      render: (bal) => (
        <span
          className={`font-bold text-xs ${
            bal > 0 ? 'text-rose-500' : 'text-emerald-500'
          }`}
        >
          {Number(bal || 0).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Loyalty Points',
      dataIndex: 'loyalty_points',
      key: 'loyalty_points',
      render: (pts) => <span className="text-xs font-semibold text-brand-700">{pts || 0} pts</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Directory Master"
        subtitle="Customer records, contact information, GSTIN, credit limits, and loyalty rewards."
        breadcrumbs={[{ title: 'Master', path: '/master/products' }, { title: 'Customers' }]}
        extra={
          <RippleButton onClick={() => setModalOpen(true)}>
            <Plus size={16} />
            <span>Add Customer</span>
          </RippleButton>
        }
      />

      <div className="glass-card p-6 rounded-3xl space-y-4">
        <Input
          prefix={<Search size={16} className="text-slate-400" />}
          placeholder="Search customer name, mobile, email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md"
          allowClear
        />

        <DataTable data={filtered} columns={columns} rowKey="customer_id" pageSize={8} />
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Register New Customer</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-3.5 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="cust-name">Customer Name</Label>
              <Input
                id="cust-name"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="cust-phone">Mobile Phone</Label>
                <Input
                  id="cust-phone"
                  placeholder="10-digit number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cust-email">Email Address</Label>
                <Input
                  id="cust-email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="cust-gstin">GSTIN (For Business)</Label>
                <Input
                  id="cust-gstin"
                  placeholder="e.g. 27AABCT3518Q1ZV"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cust-credit">Allowed Credit Limit</Label>
                <Input
                  id="cust-credit"
                  type="number"
                  placeholder="e.g. 50000"
                  value={creditLimit}
                  onChange={(e) => setCreditLimit(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-address">Billing Address</Label>
              <Textarea
                id="cust-address"
                rows={2}
                placeholder="Street, City, PIN code"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <RippleButton type="submit" className="w-full h-10 font-bold">
              Save Customer Record
            </RippleButton>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CustomerMasterPage;
