import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Modal, Form, Tag, message } from 'antd';
import { Landmark, Plus, QrCode, CreditCard, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import { dataService } from '../../api/dataService';

const BankRegisterPage = () => {
  const [bankAccounts, setBankAccounts] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadBanks();
  }, []);

  const loadBanks = async () => {
    const data = await dataService.getBankAccounts();
    setBankAccounts(data || []);
  };

  const handleAddBank = async (values) => {
    const newAcc = await dataService.addBankAccount({
      ...values,
      balance: Number(values.balance || 0),
    });
    setBankAccounts((prev) => [...prev, newAcc]);
    setModalOpen(false);
    form.resetFields();
    message.success('Bank account added to register');
  };

  const totalBankBalance = bankAccounts.reduce((sum, b) => sum + Number(b.balance || 0), 0);

  const columns = [
    {
      title: 'Bank & Account Type',
      dataIndex: 'bank_name',
      key: 'bank_name',
      render: (name, r) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Landmark size={20} />
          </div>
          <div>
            <span className="font-bold text-xs text-slate-800 dark:text-white">{name}</span>
            <p className="text-[10px] text-slate-400">{r.account_type}</p>
          </div>
        </div>
      ),
    },
    {
      title: 'Account Number',
      dataIndex: 'account_number',
      key: 'account_number',
      render: (acc) => <span className="font-mono text-xs">{acc}</span>,
    },
    {
      title: 'IFSC Code',
      dataIndex: 'ifsc',
      key: 'ifsc',
      render: (ifsc) => <span className="font-mono text-xs text-indigo-500">{ifsc}</span>,
    },
    {
      title: 'Branch',
      dataIndex: 'branch',
      key: 'branch',
      render: (b) => <span className="text-xs text-slate-500">{b}</span>,
    },
    {
      title: 'Ledger Balance',
      dataIndex: 'balance',
      key: 'balance',
      render: (bal) => (
        <span className="font-extrabold text-sm text-slate-900 dark:text-white">
          {Number(bal).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'is_primary',
      key: 'is_primary',
      render: (pri) => (
        <Tag color={pri ? 'purple' : 'default'} className="text-[10px] font-bold">
          {pri ? 'PRIMARY MERCHANT' : 'SECONDARY'}
        </Tag>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bank Register & Digital Settlements"
        subtitle="Manage business bank current accounts, UPI QR settlements, card swipes, and RTGS/NEFT transfers."
        breadcrumbs={[{ title: 'Accounts', path: '/accounts/cash-register' }, { title: 'Bank Register' }]}
        extra={
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => setModalOpen(true)}
            className="gradient-primary border-0 font-bold h-10"
          >
            Add Bank Account
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="Total Liquid Bank Balance"
          value={totalBankBalance}
          icon={Landmark}
          gradient="gradient-primary"
        />

        <StatCard
          title="Primary UPI QR Counter"
          value="ICICI Smart Merchant"
          icon={QrCode}
          gradient="gradient-emerald"
        />

        <StatCard
          title="Active Accounts"
          value={bankAccounts.length}
          suffix=" Banks"
          icon={CreditCard}
          gradient="gradient-cyan"
        />
      </div>

      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800">
        <Table dataSource={bankAccounts} columns={columns} rowKey="account_id" pagination={false} />
      </div>

      <Modal
        title="Link New Bank Account"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleAddBank} className="pt-2">
          <Form.Item name="bank_name" label="Bank Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. State Bank of India" />
          </Form.Item>

          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="account_type" label="Account Type" rules={[{ required: true }]}>
              <Input placeholder="Current / CC / OD" />
            </Form.Item>

            <Form.Item name="account_number" label="Account Number" rules={[{ required: true }]}>
              <Input placeholder="Account number" />
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="ifsc" label="IFSC Code" rules={[{ required: true }]}>
              <Input placeholder="SBIN0001234" />
            </Form.Item>

            <Form.Item name="balance" label="Opening Balance" rules={[{ required: true }]}>
              <Input type="number" placeholder="0" />
            </Form.Item>
          </div>

          <Form.Item name="branch" label="Branch Name">
            <Input placeholder="Main Branch" />
          </Form.Item>

          <Button type="primary" htmlType="submit" block className="h-10 mt-2 font-bold gradient-primary border-0">
            Register Bank Account
          </Button>
        </Form>
      </Modal>
    </div>
  );
};

export default BankRegisterPage;
