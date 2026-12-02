import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { dataService } from '../../api/dataService';
import { RippleButton } from '@/components/ui/ripple-button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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

const CategoryMasterPage = () => {
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    const data = await dataService.getCategories();
    setCategories(data || []);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!categoryName || !code) {
      toast.error('Please enter category name and code');
      return;
    }
    await dataService.addCategory({ category_name: categoryName, code, description });
    toast.success('Category created');
    setModalOpen(false);
    setCategoryName('');
    setCode('');
    setDescription('');
    loadCategories();
  };

  const columns = [
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
      render: (c) => <span className="font-mono text-xs font-bold text-brand-700">{c}</span>,
    },
    {
      title: 'Category Name',
      dataIndex: 'category_name',
      key: 'category_name',
      render: (name) => <span className="font-bold text-slate-800">{name}</span>,
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (desc) => <span className="text-xs text-slate-500">{desc}</span>,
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
        title="Category Master"
        subtitle="Organize product lines: Smartphones, Keypad Phones, Audio, Chargers, Protection, and Wearables."
        breadcrumbs={[{ title: 'Master', path: '/master/products' }, { title: 'Categories' }]}
        extra={
          <RippleButton onClick={() => setModalOpen(true)}>
            <Plus size={16} />
            <span>Add Category</span>
          </RippleButton>
        }
      />

      <div className="glass-card p-6 rounded-3xl">
        <DataTable data={categories} columns={columns} rowKey="category_id" />
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Category</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="cat-name">Category Name</Label>
              <Input
                id="cat-name"
                placeholder="e.g. Tablets & iPads"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cat-code">Category Code</Label>
              <Input
                id="cat-code"
                placeholder="e.g. CAT-TAB"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cat-desc">Description</Label>
              <Textarea
                id="cat-desc"
                rows={2}
                placeholder="Brief description of product category"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <RippleButton type="submit" className="w-full h-10 font-bold">
              Save Category
            </RippleButton>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CategoryMasterPage;
