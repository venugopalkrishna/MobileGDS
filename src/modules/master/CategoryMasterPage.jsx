import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Modal, Form, message, Tag } from 'antd';
import { Plus, Search, Layers } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { dataService } from '../../api/dataService';

const CategoryMasterPage = () => {
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    const data = await dataService.getCategories();
    setCategories(data || []);
  };

  const handleCreate = async (values) => {
    await dataService.addCategory(values);
    message.success('Category created');
    setModalOpen(false);
    form.resetFields();
    loadCategories();
  };

  const columns = [
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
      render: (code) => <span className="font-mono text-xs font-bold text-indigo-600">{code}</span>,
    },
    {
      title: 'Category Name',
      dataIndex: 'category_name',
      key: 'category_name',
      render: (name) => <span className="font-bold text-slate-800 dark:text-white">{name}</span>,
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
      render: (active) => <Tag color={active ? 'green' : 'default'}>{active ? 'Active' : 'Disabled'}</Tag>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Category Master"
        subtitle="Organize product lines: Smartphones, Keypad Phones, Audio, Chargers, Protection, and Wearables."
        breadcrumbs={[{ title: 'Master', path: '/master/products' }, { title: 'Categories' }]}
        extra={
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => setModalOpen(true)}
            className="gradient-primary border-0 font-bold h-10"
          >
            Add Category
          </Button>
        }
      />

      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800">
        <Table dataSource={categories} columns={columns} rowKey="category_id" pagination={false} />
      </div>

      <Modal
        title="Add New Category"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleCreate} className="pt-2">
          <Form.Item name="category_name" label="Category Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Tablets & iPads" />
          </Form.Item>

          <Form.Item name="code" label="Category Code" rules={[{ required: true }]}>
            <Input placeholder="e.g. CAT-TAB" />
          </Form.Item>

          <Form.Item name="description" label="Description">
            <Input.TextArea rows={2} placeholder="Brief description of product category" />
          </Form.Item>

          <Button type="primary" htmlType="submit" block className="h-10 mt-2 font-bold gradient-primary border-0">
            Save Category
          </Button>
        </Form>
      </Modal>
    </div>
  );
};

export default CategoryMasterPage;
