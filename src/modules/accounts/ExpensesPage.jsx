import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Modal, Form, Select, message, Tag } from 'antd';
import { TrendingDown, Plus, DollarSign } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import { dataService } from '../../api/dataService';

const ExpensesPage = () => {
  const [expenses, setExpenses] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    const data = await dataService.getExpenses();
    setExpenses(data || []);
  };

  const handleAddExpense = async (values) => {
    const newExp = await dataService.addExpense({
      ...values,
      amount: Number(values.amount),
    });
    setExpenses((prev) => [newExp, ...prev]);
    setModalOpen(false);
    form.resetFields();
    message.success('Expense recorded and debited from cash/bank!');
  };

  const totalExpense = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const columns = [
    {
      title: 'Date',
      dataIndex: 'expense_date',
      key: 'expense_date',
    },
    {
      title: 'Expense Category',
      dataIndex: 'category',
      key: 'category',
      render: (cat) => <span className="font-bold text-xs text-slate-800 dark:text-white">{cat}</span>,
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (amt) => (
        <span className="font-extrabold text-xs text-rose-500">
          {Number(amt).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Paid To',
      dataIndex: 'paid_to',
      key: 'paid_to',
    },
    {
      title: 'Payment Mode',
      dataIndex: 'payment_mode',
      key: 'payment_mode',
      render: (m) => <Tag color="blue">{m}</Tag>,
    },
    {
      title: 'Bill / Voucher #',
      dataIndex: 'bill_no',
      key: 'bill_no',
      render: (b) => <span className="font-mono text-xs text-indigo-500">{b || '-'}</span>,
    },
    {
      title: 'Notes',
      dataIndex: 'notes',
      key: 'notes',
      render: (n) => <span className="text-xs text-slate-500">{n}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Store Operational Expenses"
        subtitle="Track shop rent, electricity, refreshments, staff incentives, and store maintenance."
        breadcrumbs={[{ title: 'Accounts', path: '/accounts/cash-register' }, { title: 'Expenses' }]}
        extra={
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => setModalOpen(true)}
            className="gradient-primary border-0 font-bold h-10"
          >
            Record Expense
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Month Expenses"
          value={totalExpense}
          icon={TrendingDown}
          gradient="gradient-rose"
        />

        <StatCard
          title="Cash Outflows"
          value={expenses.filter((e) => e.payment_mode === 'Cash').reduce((s, e) => s + e.amount, 0)}
          trendLabel="From counter drawer"
          icon={DollarSign}
          gradient="gradient-amber"
        />

        <StatCard
          title="Digital Expenses"
          value={expenses.filter((e) => e.payment_mode !== 'Cash').reduce((s, e) => s + e.amount, 0)}
          icon={TrendingDown}
          gradient="gradient-cyan"
        />
      </div>

      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800">
        <Table dataSource={expenses} columns={columns} rowKey="expense_id" pagination={{ pageSize: 8 }} />
      </div>

      <Modal
        title="Record New Store Expense"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleAddExpense} className="pt-2">
          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="category" label="Expense Category" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: 'Shop Rent', label: 'Shop Rent' },
                  { value: 'Store Electricity', label: 'Electricity Bill' },
                  { value: 'Internet & Telecom', label: 'Broadband / Telecom' },
                  { value: 'Hospitality & Tea', label: 'Tea, Snacks & Hospitality' },
                  { value: 'Staff Salary & Incentives', label: 'Staff Salary & Incentives' },
                  { value: 'Cleaning & Maintenance', label: 'Cleaning & Maintenance' },
                  { value: 'Marketing & Promotion', label: 'Local Store Ads & Marketing' },
                ]}
              />
            </Form.Item>

            <Form.Item name="amount" label="Amount" rules={[{ required: true }]}>
              <Input type="number" placeholder="Amount" />
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="paid_to" label="Beneficiary / Paid To" rules={[{ required: true }]}>
              <Input placeholder="Vendor name" />
            </Form.Item>

            <Form.Item name="payment_mode" label="Payment Mode" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: 'Cash', label: 'Cash from Drawer' },
                  { value: 'UPI', label: 'Shop UPI' },
                  { value: 'Bank Transfer', label: 'Bank Transfer' },
                ]}
              />
            </Form.Item>
          </div>

          <Form.Item name="bill_no" label="Bill / Receipt Reference">
            <Input placeholder="Receipt or transaction reference" />
          </Form.Item>

          <Form.Item name="notes" label="Notes">
            <Input.TextArea rows={2} placeholder="Expense details" />
          </Form.Item>

          <Button type="primary" htmlType="submit" block className="h-10 mt-2 font-bold gradient-primary border-0">
            Save Expense
          </Button>
        </Form>
      </Modal>
    </div>
  );
};

export default ExpensesPage;
