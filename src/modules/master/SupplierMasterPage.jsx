import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Modal, Form, message } from 'antd';
import { Plus, Search, Truck } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { dataService } from '../../api/dataService';

const SupplierMasterPage = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    const data = await dataService.getSuppliers();
    setSuppliers(data || []);
  };

  const handleCreate = async (values) => {
    await dataService.addSupplier(values);
    message.success('Supplier / Distributor created');
    setModalOpen(false);
    form.resetFields();
    loadSuppliers();
  };

  const columns = [
    {
      title: 'Distributor / Supplier',
      dataIndex: 'supplier_name',
      key: 'supplier_name',
      render: (name, r) => (
        <div>
          <span className="font-bold text-slate-800 dark:text-white">{name}</span>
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
      render: (e) => <span className="text-xs text-slate-500">{e || '-'}</span>,
    },
    {
      title: 'GSTIN',
      dataIndex: 'gstin',
      key: 'gstin',
      render: (g) => <span className="font-mono text-xs text-indigo-500">{g}</span>,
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
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => setModalOpen(true)}
            className="gradient-primary border-0 font-bold h-10"
          >
            Add Supplier
          </Button>
        }
      />

      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800">
        <Table dataSource={suppliers} columns={columns} rowKey="supplier_id" pagination={false} />
      </div>

      <Modal
        title="Add New Supplier / Distributor"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleCreate} className="pt-2">
          <Form.Item name="supplier_name" label="Distributor Company Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Apex Electronics Wholesale" />
          </Form.Item>

          <Form.Item name="contact_person" label="Contact Person Name">
            <Input placeholder="Representative Name" />
          </Form.Item>

          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="phone" label="Phone / Mobile" rules={[{ required: true }]}>
              <Input placeholder="Phone number" />
            </Form.Item>

            <Form.Item name="gstin" label="Vendor GSTIN" rules={[{ required: true }]}>
              <Input placeholder="15-digit GSTIN" />
            </Form.Item>
          </div>

          <Form.Item name="email" label="Email Address">
            <Input placeholder="orders@supplier.com" />
          </Form.Item>

          <Form.Item name="address" label="Warehouse / Office Address">
            <Input.TextArea rows={2} placeholder="Office address" />
          </Form.Item>

          <Button type="primary" htmlType="submit" block className="h-10 mt-2 font-bold gradient-primary border-0">
            Save Supplier
          </Button>
        </Form>
      </Modal>
    </div>
  );
};

export default SupplierMasterPage;
