import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Modal, Form, Select, message, Tag } from 'antd';
import { RotateCcw, Plus, AlertCircle } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { dataService } from '../../api/dataService';

const StockAdjustmentPage = () => {
  const [adjustments, setAdjustments] = useState([]);
  const [products, setProducts] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [adjs, prods] = await Promise.all([
      dataService.getStockAdjustments(),
      dataService.getProducts(),
    ]);
    setAdjustments(adjs || []);
    setProducts(prods || []);
  };

  const handleCreate = async (values) => {
    const newAdj = await dataService.addStockAdjustment({
      product_name: values.product_name,
      adj_type: values.adj_type,
      quantity: Number(values.quantity),
      reason: values.reason,
      adjusted_by: 'Store Manager',
      cost_impact: Number(values.cost_impact || 0),
    });
    setAdjustments((prev) => [newAdj, ...prev]);
    setModalOpen(false);
    form.resetFields();
    message.success('Stock inventory reconciled & adjusted successfully!');
  };

  const columns = [
    {
      title: 'Date',
      dataIndex: 'adj_date',
      key: 'adj_date',
    },
    {
      title: 'Product',
      dataIndex: 'product_name',
      key: 'product_name',
      render: (p) => <span className="font-bold text-slate-800 dark:text-white">{p}</span>,
    },
    {
      title: 'Action',
      dataIndex: 'adj_type',
      key: 'adj_type',
      render: (t) => (
        <Tag color={t === 'ADD' ? 'green' : 'red'}>
          {t === 'ADD' ? '+ STOCK INCREASE' : '- STOCK DEDUCTION'}
        </Tag>
      ),
    },
    {
      title: 'Quantity',
      dataIndex: 'quantity',
      key: 'quantity',
      render: (q) => <span className="font-bold">{q} pcs</span>,
    },
    {
      title: 'Reason / Discrepancy',
      dataIndex: 'reason',
      key: 'reason',
    },
    {
      title: 'Cost Impact',
      dataIndex: 'cost_impact',
      key: 'cost_impact',
      render: (amt) => (
        <span className="font-bold text-slate-900 dark:text-white">
          {Number(amt || 0).toLocaleString('en-IN')}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Physical Audit & Adjustments"
        subtitle="Reconcile physical inventory counts, write-off display damage, or log stock corrections."
        breadcrumbs={[{ title: 'Inventory', path: '/inventory/stock' }, { title: 'Adjustments' }]}
        extra={
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => setModalOpen(true)}
            className="gradient-primary border-0 font-bold h-10"
          >
            New Stock Adjustment
          </Button>
        }
      />

      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800">
        <Table dataSource={adjustments} columns={columns} rowKey="adj_id" pagination={{ pageSize: 8 }} />
      </div>

      <Modal
        title="Record Stock Adjustment"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleCreate} className="pt-2">
          <Form.Item name="product_name" label="Product" rules={[{ required: true }]}>
            <Select
              placeholder="Select product"
              options={products.map((p) => ({ value: p.product_name, label: p.product_name }))}
            />
          </Form.Item>

          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="adj_type" label="Adjustment Type" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: 'DEDUCT', label: 'Deduct Stock (Damage/Loss)' },
                  { value: 'ADD', label: 'Add Stock (Found/Audit Surplus)' },
                ]}
              />
            </Form.Item>

            <Form.Item name="quantity" label="Quantity" rules={[{ required: true }]}>
              <Input type="number" placeholder="1" />
            </Form.Item>
          </div>

          <Form.Item name="cost_impact" label="Financial Cost Impact">
            <Input type="number" placeholder="Cost impact" />
          </Form.Item>

          <Form.Item name="reason" label="Audit Reason" rules={[{ required: true }]}>
            <Input.TextArea rows={2} placeholder="Display demo scratch, physical count variation, etc." />
          </Form.Item>

          <Button type="primary" htmlType="submit" block className="h-10 mt-2 font-bold gradient-primary border-0">
            Submit Adjustment Note
          </Button>
        </Form>
      </Modal>
    </div>
  );
};

export default StockAdjustmentPage;
