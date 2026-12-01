import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Modal, Form, Select, DatePicker, message, Space } from 'antd';
import { Plus, Search, ClipboardList, CheckCircle } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusTag from '../../components/common/StatusTag';
import { dataService } from '../../api/dataService';

const SalesOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [ord, cust] = await Promise.all([
      dataService.getSalesOrders(),
      dataService.getCustomers(),
    ]);
    setOrders(ord || []);
    setCustomers(cust || []);
  };

  const handleCreateOrder = async (values) => {
    const cust = customers.find((c) => c.customer_id === values.customer_id);
    const newOrd = await dataService.addSalesOrder({
      customer_id: values.customer_id,
      customer_name: cust?.name || 'Customer',
      expected_delivery: values.expected_delivery ? values.expected_delivery.format('YYYY-MM-DD') : '2026-03-10',
      total_amount: Number(values.total_amount),
      advance_paid: Number(values.advance_paid || 0),
      balance_due: Number(values.total_amount) - Number(values.advance_paid || 0),
      items: [{ product_name: values.item_description, quantity: 1, rate: Number(values.total_amount) }],
    });
    setOrders((prev) => [newOrd, ...prev]);
    setModalOpen(false);
    form.resetFields();
    message.success('Sales order & preorder booking created!');
  };

  const columns = [
    {
      title: 'Order #',
      dataIndex: 'order_no',
      key: 'order_no',
      render: (no) => <span className="font-bold text-indigo-600">{no}</span>,
    },
    {
      title: 'Date',
      dataIndex: 'order_date',
      key: 'order_date',
    },
    {
      title: 'Customer',
      dataIndex: 'customer_name',
      key: 'customer_name',
      render: (name) => <span className="font-semibold text-slate-800 dark:text-slate-200">{name}</span>,
    },
    {
      title: 'Pre-ordered Device / Notes',
      dataIndex: 'items',
      key: 'items',
      render: (items) => (
        <span className="text-xs text-slate-600 dark:text-slate-400">
          {items?.map((i) => `${i.product_name} (x${i.quantity})`).join(', ')}
        </span>
      ),
    },
    {
      title: 'Total Amount',
      dataIndex: 'total_amount',
      key: 'total_amount',
      render: (amt) => (
        <span className="font-bold text-slate-900 dark:text-white">
          {Number(amt).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Advance Paid',
      dataIndex: 'advance_paid',
      key: 'advance_paid',
      render: (amt) => (
        <span className="font-semibold text-emerald-600">
          {Number(amt).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Balance Due',
      dataIndex: 'balance_due',
      key: 'balance_due',
      render: (amt) => (
        <span className="font-bold text-rose-500">
          {Number(amt).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (s) => <StatusTag status={s} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales Orders & Device Bookings"
        subtitle="Manage customer preorder bookings, upcoming phone launches, and advance receipts."
        breadcrumbs={[{ title: 'Sales', path: '/sale/invoices' }, { title: 'Orders & Bookings' }]}
        extra={
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => setModalOpen(true)}
            className="gradient-primary border-0 font-bold h-10"
          >
            Create Booking Order
          </Button>
        }
      />

      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800">
        <Table dataSource={orders} columns={columns} rowKey="order_id" pagination={{ pageSize: 8 }} />
      </div>

      <Modal
        title="Create Customer Preorder Booking"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleCreateOrder} className="pt-2">
          <Form.Item name="customer_id" label="Customer" rules={[{ required: true }]}>
            <Select
              placeholder="Select customer"
              options={customers.map((c) => ({ value: c.customer_id, label: `${c.name} (${c.phone})` }))}
            />
          </Form.Item>

          <Form.Item name="item_description" label="Device Model / Color / Storage" rules={[{ required: true }]}>
            <Input placeholder="e.g. iPhone 16 Pro Max 256GB Desert Titanium" />
          </Form.Item>

          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="total_amount" label="Expected Price" rules={[{ required: true }]}>
              <Input type="number" placeholder="139900" />
            </Form.Item>

            <Form.Item name="advance_paid" label="Advance Token" rules={[{ required: true }]}>
              <Input type="number" placeholder="25000" />
            </Form.Item>
          </div>

          <Form.Item name="expected_delivery" label="Expected Delivery Date">
            <DatePicker className="w-full" />
          </Form.Item>

          <Button type="primary" htmlType="submit" block className="h-10 mt-2 font-bold gradient-primary border-0">
            Confirm & Save Booking
          </Button>
        </Form>
      </Modal>
    </div>
  );
};

export default SalesOrdersPage;
