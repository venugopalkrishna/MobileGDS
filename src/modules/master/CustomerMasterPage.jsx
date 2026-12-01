import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Modal, Form, message } from 'antd';
import { Plus, Search, Users, Phone, Mail } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { dataService } from '../../api/dataService';

const CustomerMasterPage = () => {
  const [customers, setCustomers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    const data = await dataService.getCustomers();
    setCustomers(data || []);
  };

  const handleCreate = async (values) => {
    await dataService.addCustomer(values);
    message.success('Customer registered');
    setModalOpen(false);
    form.resetFields();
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
      render: (name) => <span className="font-bold text-slate-800 dark:text-white">{name}</span>,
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
      render: (e) => <span className="text-xs text-slate-500">{e || '-'}</span>,
    },
    {
      title: 'GSTIN',
      dataIndex: 'gstin',
      key: 'gstin',
      render: (g) => <span className="font-mono text-xs text-indigo-500">{g || '-'}</span>,
    },
    {
      title: 'Credit Limit',
      dataIndex: 'credit_limit',
      key: 'credit_limit',
      render: (lim) => (
        <span className="text-xs text-slate-600 dark:text-slate-300">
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
      render: (pts) => <span className="text-xs font-semibold text-purple-600">{pts || 0} pts</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Directory Master"
        subtitle="Customer records, contact information, GSTIN, credit limits, and loyalty rewards."
        breadcrumbs={[{ title: 'Master', path: '/master/products' }, { title: 'Customers' }]}
        extra={
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => setModalOpen(true)}
            className="gradient-primary border-0 font-bold h-10"
          >
            Add Customer
          </Button>
        }
      />

      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-4">
        <Input
          prefix={<Search size={16} className="text-slate-400 mr-1" />}
          placeholder="Search customer name, mobile, email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md rounded-xl"
          allowClear
        />

        <Table dataSource={filtered} columns={columns} rowKey="customer_id" pagination={{ pageSize: 8 }} />
      </div>

      <Modal
        title="Register New Customer"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleCreate} className="pt-2">
          <Form.Item name="name" label="Customer Name" rules={[{ required: true }]}>
            <Input placeholder="Full Name" />
          </Form.Item>

          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="phone" label="Mobile Phone" rules={[{ required: true }]}>
              <Input placeholder="10-digit number" />
            </Form.Item>

            <Form.Item name="email" label="Email Address">
              <Input placeholder="name@example.com" />
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="gstin" label="GSTIN (For Business Billing)">
              <Input placeholder="e.g. 27AABCT3518Q1ZV" />
            </Form.Item>

            <Form.Item name="credit_limit" label="Allowed Credit Limit">
              <Input type="number" placeholder="e.g. 50000" />
            </Form.Item>
          </div>

          <Form.Item name="address" label="Billing Address">
            <Input.TextArea rows={2} placeholder="Street, City, PIN code" />
          </Form.Item>

          <Button type="primary" htmlType="submit" block className="h-10 mt-2 font-bold gradient-primary border-0">
            Save Customer Record
          </Button>
        </Form>
      </Modal>
    </div>
  );
};

export default CustomerMasterPage;
