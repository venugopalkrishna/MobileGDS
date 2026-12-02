import React, { useState, useEffect } from 'react';
import { Plus, Tag as TagIcon } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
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

const BrandMasterPage = () => {
  const [brands, setBrands] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [brandName, setBrandName] = useState('');
  const [logo, setLogo] = useState('');

  useEffect(() => {
    loadBrands();
  }, []);

  const loadBrands = async () => {
    const data = await dataService.getBrands();
    setBrands(data || []);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!brandName.trim()) {
      toast.error('Please enter brand name');
      return;
    }
    await dataService.addBrand({ brand_name: brandName, logo });
    toast.success('Brand added');
    setModalOpen(false);
    setBrandName('');
    setLogo('');
    loadBrands();
  };

  const columns = [
    {
      title: 'Brand',
      dataIndex: 'brand_name',
      key: 'brand_name',
      render: (name, r) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-100 p-1 flex items-center justify-center shrink-0">
            {r.logo ? (
              <img src={r.logo} alt={name} className="max-h-full max-w-full object-contain" />
            ) : (
              <TagIcon size={16} className="text-slate-400" />
            )}
          </div>
          <span className="font-bold text-sm text-slate-800">{name}</span>
        </div>
      ),
    },
    {
      title: 'Created Date',
      dataIndex: 'created_at',
      key: 'created_at',
    },
    {
      title: 'Status',
      dataIndex: 'is_active',
      key: 'is_active',
      render: (active) => (
        <Badge variant={active ? 'success' : 'secondary'}>
          {active ? 'Active' : 'Disabled'}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Brand Master"
        subtitle="Manage smartphone and accessory OEM manufacturers (Apple, Samsung, OnePlus, Xiaomi, etc.)."
        breadcrumbs={[{ title: 'Master', path: '/master/products' }, { title: 'Brands' }]}
        extra={
          <RippleButton onClick={() => setModalOpen(true)}>
            <Plus size={16} />
            <span>Add Brand</span>
          </RippleButton>
        }
      />

      <div className="glass-card p-6 rounded-3xl">
        <DataTable data={brands} columns={columns} rowKey="brand_id" />
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Brand</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="brand-name">Brand Name</Label>
              <Input
                id="brand-name"
                placeholder="e.g. Nothing / CMF"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="brand-logo">Logo Image URL</Label>
              <Input
                id="brand-logo"
                placeholder="https://example.com/logo.png"
                value={logo}
                onChange={(e) => setLogo(e.target.value)}
              />
            </div>

            <RippleButton type="submit" className="w-full h-10 font-bold">
              Save Brand Entry
            </RippleButton>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BrandMasterPage;
