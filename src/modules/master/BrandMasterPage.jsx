import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Modal, Form, message, Tag } from 'antd';
import { Plus, Tag as TagIcon } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { dataService } from '../../api/dataService';

const BrandMasterPage = () => {
  const [brands, setBrands] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadBrands();
  }, []);

  const loadBrands = async () => {
    const data = await dataService.getBrands();
    setBrands(data || []);
  };

  const handleCreate = async (values) => {
    await dataService.addBrand(values);
    message.success('Brand added');
    setModalOpen(false);
    form.resetFields();
    loadBrands();
  };

  const columns = [
    {
      title: 'Brand',
      dataIndex: 'brand_name',
      key: 'brand_name',
      render: (name, r) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 p-1 flex items-center justify-center shrink-0">
            {r.logo ? (
              <img src={r.logo} alt={name} className="max-h-full max-w-full object-contain" />
            ) : (
              <TagIcon size={16} className="text-slate-400" />
            )}
          </div>
          <span className="font-bold text-sm text-slate-800 dark:text-white">{name}</span>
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
      render: (active) => <Tag color={active ? 'green' : 'default'}>{active ? 'Active' : 'Disabled'}</Tag>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Brand Master"
        subtitle="Manage smartphone and accessory OEM manufacturers (Apple, Samsung, OnePlus, Xiaomi, etc.)."
        breadcrumbs={[{ title: 'Master', path: '/master/products' }, { title: 'Brands' }]}
        extra={
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => setModalOpen(true)}
            className="gradient-primary border-0 font-bold h-10"
          >
            Add Brand
          </Button>
        }
      />

      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800">
        <Table dataSource={brands} columns={columns} rowKey="brand_id" pagination={false} />
      </div>

      <Modal
        title="Add New Brand"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleCreate} className="pt-2">
          <Form.Item name="brand_name" label="Brand Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Nothing / CMF" />
          </Form.Item>

          <Form.Item name="logo" label="Logo Image URL">
            <Input placeholder="https://example.com/logo.png" />
          </Form.Item>

          <Button type="primary" htmlType="submit" block className="h-10 mt-2 font-bold gradient-primary border-0">
            Save Brand Entry
          </Button>
        </Form>
      </Modal>
    </div>
  );
};

export default BrandMasterPage;
