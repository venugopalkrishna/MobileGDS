import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Modal, Form, Select, Switch, Space, Tag, message } from 'antd';
import { Plus, Search, Edit2, Trash2, Smartphone, ShieldCheck, Filter } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { dataService } from '../../api/dataService';

const ProductMasterPage = () => {
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('ALL');
  const [form] = Form.useForm();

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

  const handleSave = async (values) => {
    try {
      if (editingProduct) {
        await dataService.updateProduct(editingProduct.product_id, values);
        message.success('Product updated successfully');
      } else {
        await dataService.addProduct(values);
        message.success('New product created successfully');
      }
      setModalOpen(false);
      setEditingProduct(null);
      form.resetFields();
      loadData();
    } catch (e) {
      message.error(e.message);
    }
  };

  const handleDelete = async (id) => {
    await dataService.deleteProduct(id);
    message.success('Product deleted');
    loadData();
  };

  const openEdit = (record) => {
    setEditingProduct(record);
    form.setFieldsValue(record);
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
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 flex items-center justify-center">
            {r.image ? (
              <img src={r.image} alt={name} className="w-full h-full object-cover" />
            ) : (
              <Smartphone size={20} className="text-slate-400" />
            )}
          </div>
          <div>
            <p className="font-bold text-xs text-slate-800 dark:text-white">{name}</p>
            <p className="text-[10px] text-slate-400 font-mono">{r.model_number || 'Standard'}</p>
          </div>
        </div>
      ),
    },
    {
      title: 'Brand & Cat',
      key: 'brand_cat',
      render: (_, r) => {
        const brand = brands.find((b) => b.brand_id === r.brand_id)?.brand_name || 'Generic';
        const cat = categories.find((c) => c.category_id === r.category_id)?.category_name || 'Item';
        return (
          <div className="text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">{brand}</span>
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
          <Tag color="purple" className="text-[10px] font-bold">
            IMEI TRACKED
          </Tag>
        ) : (
          <Tag color="default" className="text-[10px]">
            BATCH
          </Tag>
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
          <span className="font-extrabold text-xs text-slate-900 dark:text-white">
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
          <span
            className={`font-black text-xs px-2 py-0.5 rounded-full ${
              isLow
                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
            }`}
          >
            {stock} Units
          </span>
        );
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<Edit2 size={13} />} onClick={() => openEdit(record)} />
          <Button
            size="small"
            danger
            icon={<Trash2 size={13} />}
            onClick={() => handleDelete(record.product_id)}
          />
        </Space>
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
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => {
              setEditingProduct(null);
              form.resetFields();
              form.setFieldsValue({
                is_serial_tracked: true,
                product_type: 'MOBILE',
                tax_rate: 18,
                current_stock: 5,
                min_stock_alert: 3,
              });
              setModalOpen(true);
            }}
            className="gradient-primary border-0 font-bold h-10"
          >
            Add New Product
          </Button>
        }
      />

      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <Input
            prefix={<Search size={16} className="text-slate-400 mr-1" />}
            placeholder="Search product name or model number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-md rounded-xl"
            allowClear
          />

          <Select
            value={selectedBrand}
            onChange={setSelectedBrand}
            className="w-44"
            options={[
              { value: 'ALL', label: 'All Brands' },
              ...brands.map((b) => ({ value: b.brand_id, label: b.brand_name })),
            ]}
          />
        </div>

        <Table
          dataSource={filtered}
          columns={columns}
          rowKey="product_id"
          loading={loading}
          pagination={{ pageSize: 8 }}
          className="overflow-x-auto"
        />
      </div>

      {/* Add / Edit Product Modal */}
      <Modal
        title={editingProduct ? 'Edit Product' : 'Add New Smartphone / Accessory'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={650}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleSave} className="pt-2">
          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="product_name" label="Product Name" rules={[{ required: true }]}>
              <Input placeholder="e.g. iPhone 16 Pro Max" />
            </Form.Item>

            <Form.Item name="model_number" label="Model / Part Number">
              <Input placeholder="e.g. A3294 / 256GB" />
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="brand_id" label="Brand" rules={[{ required: true }]}>
              <Select
                placeholder="Select Brand"
                options={brands.map((b) => ({ value: b.brand_id, label: b.brand_name }))}
              />
            </Form.Item>

            <Form.Item name="category_id" label="Category" rules={[{ required: true }]}>
              <Select
                placeholder="Select Category"
                options={categories.map((c) => ({ value: c.category_id, label: c.category_name }))}
              />
            </Form.Item>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Form.Item name="purchase_rate" label="Purchase Cost" rules={[{ required: true }]}>
              <Input type="number" placeholder="Cost" />
            </Form.Item>

            <Form.Item name="sale_rate" label="Selling Price" rules={[{ required: true }]}>
              <Input type="number" placeholder="Sale Price" />
            </Form.Item>

            <Form.Item name="mrp" label="MRP" rules={[{ required: true }]}>
              <Input type="number" placeholder="MRP" />
            </Form.Item>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Form.Item name="current_stock" label="Opening Stock">
              <Input type="number" placeholder="Stock" />
            </Form.Item>

            <Form.Item name="min_stock_alert" label="Low Stock Warning Level">
              <Input type="number" placeholder="3" />
            </Form.Item>

            <Form.Item name="tax_rate" label="GST Rate (%)">
              <Input type="number" placeholder="18" />
            </Form.Item>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between mb-4">
            <div>
              <span className="font-bold text-xs text-slate-800 dark:text-white block">
                Track by Unique IMEI / Serial Number
              </span>
              <span className="text-[11px] text-slate-400">
                Mandatory for mobile phones, optional for accessories.
              </span>
            </div>
            <Form.Item name="is_serial_tracked" valuePropName="checked" noStyle>
              <Switch />
            </Form.Item>
          </div>

          <Button type="primary" htmlType="submit" block className="h-10 font-bold gradient-primary border-0">
            {editingProduct ? 'Save Changes' : 'Create Product Entry'}
          </Button>
        </Form>
      </Modal>
    </div>
  );
};

export default ProductMasterPage;
