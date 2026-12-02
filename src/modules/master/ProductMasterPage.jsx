import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Smartphone } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { dataService } from '../../api/dataService';
import { Button } from '@/components/ui/button';
import { RippleButton } from '@/components/ui/ripple-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { DataTable } from '@/components/ui/data-table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from '@/components/ui/sonner';

const EMPTY_FORM = {
  product_name: '',
  model_number: '',
  brand_id: '',
  category_id: '',
  purchase_rate: '',
  sale_rate: '',
  mrp: '',
  current_stock: '5',
  min_stock_alert: '3',
  tax_rate: '18',
  is_serial_tracked: true,
};

const ProductMasterPage = () => {
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('ALL');
  const [formState, setFormState] = useState(EMPTY_FORM);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prods, brs, cats] = await Promise.all([
        dataService.getProducts(),
        dataService.getBrands(),
        dataService.getCategories(),
      ]);
      setProducts(prods || []);
      setBrands(brs || []);
      setCategories(cats || []);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formState.product_name || !formState.brand_id || !formState.category_id || !formState.sale_rate) {
      toast.error('Please fill product name, brand, category, and selling price');
      return;
    }
    const payload = {
      ...formState,
      brand_id: Number(formState.brand_id),
      category_id: Number(formState.category_id),
      purchase_rate: Number(formState.purchase_rate || 0),
      sale_rate: Number(formState.sale_rate || 0),
      mrp: Number(formState.mrp || formState.sale_rate || 0),
      current_stock: Number(formState.current_stock || 0),
      min_stock_alert: Number(formState.min_stock_alert || 3),
      tax_rate: Number(formState.tax_rate || 18),
    };
    try {
      if (editingProduct) {
        await dataService.updateProduct(editingProduct.product_id, payload);
        toast.success('Product updated successfully');
      } else {
        await dataService.addProduct(payload);
        toast.success('New product created successfully');
      }
      setModalOpen(false);
      setEditingProduct(null);
      setFormState(EMPTY_FORM);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    await dataService.deleteProduct(id);
    toast.success('Product deleted');
    loadData();
  };

  const openEdit = (record) => {
    setEditingProduct(record);
    setFormState({
      product_name: record.product_name || '',
      model_number: record.model_number || '',
      brand_id: String(record.brand_id || ''),
      category_id: String(record.category_id || ''),
      purchase_rate: String(record.purchase_rate ?? ''),
      sale_rate: String(record.sale_rate ?? ''),
      mrp: String(record.mrp ?? ''),
      current_stock: String(record.current_stock ?? 0),
      min_stock_alert: String(record.min_stock_alert ?? 3),
      tax_rate: String(record.tax_rate ?? 18),
      is_serial_tracked: Boolean(record.is_serial_tracked),
    });
    setModalOpen(true);
  };

  const filtered = products.filter((p) => {
    const matchSearch =
      p.product_name.toLowerCase().includes(search.toLowerCase()) ||
      p.model_number?.toLowerCase().includes(search.toLowerCase());
    const matchBrand = selectedBrand === 'ALL' || String(p.brand_id) === String(selectedBrand);
    return matchSearch && matchBrand;
  });

  const columns = [
    {
      title: 'Product / Device',
      dataIndex: 'product_name',
      key: 'product_name',
      render: (name, r) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
            {r.image ? (
              <img src={r.image} alt={name} className="w-full h-full object-cover" />
            ) : (
              <Smartphone size={20} className="text-slate-400" />
            )}
          </div>
          <div>
            <p className="font-bold text-xs text-slate-800">{name}</p>
            <p className="text-[10px] text-slate-400 font-mono">{r.model_number || 'Standard'}</p>
          </div>
        </div>
      ),
    },
    {
      title: 'Brand & Cat',
      key: 'brand_cat',
      sortable: false,
      render: (_, r) => {
        const brand = brands.find((b) => b.brand_id === r.brand_id)?.brand_name || 'Generic';
        const cat = categories.find((c) => c.category_id === r.category_id)?.category_name || 'Item';
        return (
          <div className="text-xs">
            <span className="font-semibold text-slate-700">{brand}</span>
            <p className="text-[10px] text-slate-400">{cat}</p>
          </div>
        );
      },
    },
    {
      title: 'Tracking',
      dataIndex: 'is_serial_tracked',
      key: 'is_serial_tracked',
      render: (tracked) =>
        tracked ? (
          <Badge variant="default" className="text-[10px]">
            IMEI TRACKED
          </Badge>
        ) : (
          <Badge variant="secondary" className="text-[10px]">
            BATCH
          </Badge>
        ),
    },
    {
      title: 'Purchase Rate',
      dataIndex: 'purchase_rate',
      key: 'purchase_rate',
      render: (amt) => (
        <span className="text-xs text-slate-500">{Number(amt || 0).toLocaleString('en-IN')}</span>
      ),
    },
    {
      title: 'Sale Price',
      dataIndex: 'sale_rate',
      key: 'sale_rate',
      render: (amt, r) => (
        <div>
          <span className="font-extrabold text-xs text-slate-900">
            {Number(amt).toLocaleString('en-IN')}
          </span>
          {r.mrp > amt && (
            <span className="text-[10px] text-slate-400 line-through block">
              MRP: {Number(r.mrp).toLocaleString('en-IN')}
            </span>
          )}
        </div>
      ),
    },
    {
      title: 'Stock',
      dataIndex: 'current_stock',
      key: 'current_stock',
      render: (stock, r) => {
        const isLow = stock <= (r.min_stock_alert || 3);
        return (
          <Badge variant={isLow ? 'destructive' : 'success'} className="text-[11px]">
            {stock} Units
          </Badge>
        );
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      sortable: false,
      render: (_, record) => (
        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="xs" onClick={() => openEdit(record)} aria-label="Edit">
            <Edit2 size={13} />
          </Button>
          <Button
            variant="destructive"
            size="xs"
            onClick={() => handleDelete(record.product_id)}
            aria-label="Delete"
          >
            <Trash2 size={13} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products & Devices Master"
        subtitle="Catalog and configure smartphones, audio, accessories, pricing, and IMEI tracking rules."
        breadcrumbs={[{ title: 'Master', path: '/master/products' }, { title: 'Products' }]}
        extra={
          <RippleButton
            onClick={() => {
              setEditingProduct(null);
              setFormState({
                ...EMPTY_FORM,
                brand_id: brands[0] ? String(brands[0].brand_id) : '',
                category_id: categories[0] ? String(categories[0].category_id) : '',
              });
              setModalOpen(true);
            }}
          >
            <Plus size={16} />
            <span>Add New Product</span>
          </RippleButton>
        }
      />

      <div className="glass-card p-6 rounded-3xl space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <Input
            prefix={<Search size={16} className="text-slate-400" />}
            placeholder="Search product name or model number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-md"
            allowClear
          />

          <Select value={selectedBrand} onValueChange={setSelectedBrand}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by Brand" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Brands</SelectItem>
              {brands.map((b) => (
                <SelectItem key={b.brand_id} value={String(b.brand_id)}>
                  {b.brand_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DataTable
          data={filtered}
          columns={columns}
          rowKey="product_id"
          loading={loading}
          pageSize={8}
        />
      </div>

      {/* Add / Edit Product Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? 'Edit Product' : 'Add New Smartphone / Accessory'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="prod-name">Product Name</Label>
                <Input
                  id="prod-name"
                  placeholder="e.g. iPhone 16 Pro Max"
                  value={formState.product_name}
                  onChange={(e) => setFormState((s) => ({ ...s, product_name: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prod-model">Model / Part Number</Label>
                <Input
                  id="prod-model"
                  placeholder="e.g. A3294 / 256GB"
                  value={formState.model_number}
                  onChange={(e) => setFormState((s) => ({ ...s, model_number: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Brand</Label>
                <Select
                  value={formState.brand_id}
                  onValueChange={(v) => setFormState((s) => ({ ...s, brand_id: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Brand" />
                  </SelectTrigger>
                  <SelectContent>
                    {brands.map((b) => (
                      <SelectItem key={b.brand_id} value={String(b.brand_id)}>
                        {b.brand_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select
                  value={formState.category_id}
                  onValueChange={(v) => setFormState((s) => ({ ...s, category_id: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.category_id} value={String(c.category_id)}>
                        {c.category_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="prod-cost">Purchase Cost</Label>
                <Input
                  id="prod-cost"
                  type="number"
                  placeholder="Cost"
                  value={formState.purchase_rate}
                  onChange={(e) => setFormState((s) => ({ ...s, purchase_rate: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prod-sale">Selling Price</Label>
                <Input
                  id="prod-sale"
                  type="number"
                  placeholder="Sale Price"
                  value={formState.sale_rate}
                  onChange={(e) => setFormState((s) => ({ ...s, sale_rate: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prod-mrp">MRP</Label>
                <Input
                  id="prod-mrp"
                  type="number"
                  placeholder="MRP"
                  value={formState.mrp}
                  onChange={(e) => setFormState((s) => ({ ...s, mrp: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="prod-stock">Opening Stock</Label>
                <Input
                  id="prod-stock"
                  type="number"
                  placeholder="Stock"
                  value={formState.current_stock}
                  onChange={(e) => setFormState((s) => ({ ...s, current_stock: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prod-alert">Low Stock Warning</Label>
                <Input
                  id="prod-alert"
                  type="number"
                  placeholder="3"
                  value={formState.min_stock_alert}
                  onChange={(e) => setFormState((s) => ({ ...s, min_stock_alert: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prod-tax">GST Rate (%)</Label>
                <Input
                  id="prod-tax"
                  type="number"
                  placeholder="18"
                  value={formState.tax_rate}
                  onChange={(e) => setFormState((s) => ({ ...s, tax_rate: e.target.value }))}
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div>
                <span className="font-bold text-xs text-slate-800 block">
                  Track by Unique IMEI / Serial Number
                </span>
                <span className="text-[11px] text-slate-400">
                  Mandatory for mobile phones, optional for accessories.
                </span>
              </div>
              <Switch
                checked={formState.is_serial_tracked}
                onCheckedChange={(checked) =>
                  setFormState((s) => ({ ...s, is_serial_tracked: checked }))
                }
              />
            </div>

            <RippleButton type="submit" className="w-full h-10 font-bold">
              {editingProduct ? 'Save Changes' : 'Create Product Entry'}
            </RippleButton>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProductMasterPage;
