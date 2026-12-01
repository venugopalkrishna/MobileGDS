import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Modal, Form, Select, message } from 'antd';
import { DollarSign, Plus, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { dataService } from '../../api/dataService';

const VouchersPage = () => {
  const [vouchers, setVouchers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadVouchers();
  }, []);

  const loadVouchers = async () => {
    const data = await dataService.getVouchers();
    setVouchers(data || []);
  };

  const handleCreateVoucher = async (values) => {
    const newV = await dataService.addVoucher({
      ...values,
      amount: Number(values.amount),
    });
    setVouchers((prev) => [newV, ...prev]);
    setModalOpen(false);
    form.resetFields();
    message.success('Voucher recorded and logged into Day Book!');
  };

  const columns = [
    {
      title: 'Voucher #',
      dataIndex: 'voucher_no',
      key: 'voucher_no',
      render: (no, r) => (
        <span
          className={`font-bold text-xs ${
            r.voucher_type === 'RECEIPT' ? 'text-emerald-600' : 'text-rose-600'
          }`}
        >
          {no}
        </span>
      ),
    },
    {
      title: 'Date',
      dataIndex: 'voucher_date',
      key: 'voucher_date',
    },
    {
      title: 'Type',
      dataIndex: 'voucher_type',
      key: 'voucher_type',
      render: (t) => (
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
            t === 'RECEIPT'
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
              : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
          }`}
        >
          {t} VOUCHER
        </span>
      ),
    },
    {
      title: 'Party Name',
      dataIndex: 'party_name',
      key: 'party_name',
      render: (name, r) => (
        <div>
          <span className="font-bold text-xs text-slate-800 dark:text-white">{name}</span>
          <p className="text-[10px] text-slate-400 capitalize">{r.party_type}</p>
        </div>
      ),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (amt, r) => (
        <span
          className={`font-black text-xs ${
            r.voucher_type === 'RECEIPT' ? 'text-emerald-600' : 'text-rose-500'
          }`}
        >
          {Number(amt).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Payment Mode',
      dataIndex: 'payment_mode',
      key: 'payment_mode',
    },
    {
      title: 'Reference / Narration',
      dataIndex: 'notes',
      key: 'notes',
      render: (txt) => <span className="text-xs text-slate-500">{txt || '-'}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment & Receipt Vouchers"
        subtitle="Record vendor payments, customer receipts, advance bookings, and journal entries."
        breadcrumbs={[{ title: 'Accounts', path: '/accounts/cash-register' }, { title: 'Vouchers' }]}
        extra={
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => setModalOpen(true)}
            className="gradient-primary border-0 font-bold h-10"
          >
            Create Voucher
          </Button>
        }
      />

      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800">
        <Table dataSource={vouchers} columns={columns} rowKey="voucher_id" pagination={{ pageSize: 8 }} />
      </div>

      <Modal
        title="Create New Accounting Voucher"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleCreateVoucher} className="pt-2">
          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="voucher_type" label="Voucher Nature" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: 'PAYMENT', label: 'Payment Voucher (Outward)' },
                  { value: 'RECEIPT', label: 'Receipt Voucher (Inward)' },
                ]}
              />
            </Form.Item>

            <Form.Item name="party_type" label="Party Category" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: 'SUPPLIER', label: 'Supplier / Vendor' },
                  { value: 'CUSTOMER', label: 'Customer' },
                  { value: 'EXPENSE', label: 'Expense Account' },
                ]}
              />
            </Form.Item>
          </div>

          <Form.Item name="party_name" label="Party / Beneficiary Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Supreme Mobile Distributors" />
          </Form.Item>

          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="amount" label="Amount" rules={[{ required: true }]}>
              <Input type="number" placeholder="Voucher Amount" />
            </Form.Item>

            <Form.Item name="payment_mode" label="Payment Channel" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: 'Bank Transfer (RTGS/NEFT)', label: 'Bank Transfer' },
                  { value: 'UPI QR', label: 'UPI QR' },
                  { value: 'Cash', label: 'Cash in Hand' },
                  { value: 'Cheque', label: 'Cheque' },
                ]}
              />
            </Form.Item>
          </div>

          <Form.Item name="notes" label="Narration / Reason">
            <Input.TextArea rows={2} placeholder="Bill clearance or advance settlement" />
          </Form.Item>

          <Button type="primary" htmlType="submit" block className="h-10 mt-2 font-bold gradient-primary border-0">
            Post Voucher Entry
          </Button>
        </Form>
      </Modal>
    </div>
  );
};

export default VouchersPage;
