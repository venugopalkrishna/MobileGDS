import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Modal, Form, Select, message } from 'antd';
import { RotateCcw, Plus, Search, ShieldCheck } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusTag from '../../components/common/StatusTag';
import { dataService } from '../../api/dataService';

const SalesReturnsPage = () => {
  const [returns, setReturns] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadReturns();
  }, []);

  const loadReturns = async () => {
    const data = await dataService.getSalesReturns();
    setReturns(data || []);
  };

  const handleRecordReturn = async (values) => {
    const newRet = await dataService.addSalesReturn({
      invoice_no: values.invoice_no,
      customer_name: values.customer_name,
      product_name: values.product_name,
      imei: values.imei,
      refund_amount: Number(values.refund_amount),
      reason: values.reason,
    });
    setReturns((prev) => [newRet, ...prev]);
    setModalOpen(false);
    form.resetFields();
    message.success('Return processed! Device IMEI reinstated to In-Stock.');
  };

  const columns = [
    {
      title: 'Return #',
      dataIndex: 'return_no',
      key: 'return_no',
      render: (no) => <span className="font-bold text-rose-600">{no}</span>,
    },
    {
      title: 'Date',
      dataIndex: 'return_date',
      key: 'return_date',
    },
    {
      title: 'Original Invoice',
      dataIndex: 'invoice_no',
      key: 'invoice_no',
      render: (inv) => <span className="font-semibold text-slate-700 dark:text-slate-300">{inv}</span>,
    },
    {
      title: 'Customer',
      dataIndex: 'customer_name',
      key: 'customer_name',
    },
    {
      title: 'Product & Returned IMEI',
      dataIndex: 'product_name',
      key: 'product_name',
      render: (prod, r) => (
        <div>
          <p className="font-bold text-xs">{prod}</p>
          {r.imei && <p className="text-[10px] text-indigo-500 font-mono">IMEI: {r.imei}</p>}
        </div>
      ),
    },
    {
      title: 'Refund Amount',
      dataIndex: 'refund_amount',
      key: 'refund_amount',
      render: (amt) => (
        <span className="font-extrabold text-slate-900 dark:text-white">
          {Number(amt).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Return Reason',
      dataIndex: 'reason',
      key: 'reason',
      render: (txt) => <span className="text-xs text-slate-500">{txt}</span>,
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
        title="Sales Returns & Credit Notes"
        subtitle="Process device returns, warranty replacements, and IMEI re-stocking."
        breadcrumbs={[{ title: 'Sales', path: '/sale/invoices' }, { title: 'Returns' }]}
        extra={
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => setModalOpen(true)}
            className="gradient-rose border-0 font-bold h-10"
          >
            Record Sales Return
          </Button>
        }
      />

      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800">
        <Table dataSource={returns} columns={columns} rowKey="return_id" pagination={{ pageSize: 8 }} />
      </div>

      <Modal
        title="Process Sales Return / Credit Note"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleRecordReturn} className="pt-2">
          <Form.Item name="invoice_no" label="Original Invoice Number" rules={[{ required: true }]}>
            <Input placeholder="e.g. INV-2026-001" />
          </Form.Item>

          <Form.Item name="customer_name" label="Customer Name" rules={[{ required: true }]}>
            <Input placeholder="Customer Name" />
          </Form.Item>

          <Form.Item name="product_name" label="Device / Product Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Samsung Galaxy S25 Ultra" />
          </Form.Item>

          <Form.Item name="imei" label="Returned IMEI / Serial No (Will return to Stock)">
            <Input placeholder="15-digit IMEI number" />
          </Form.Item>

          <Form.Item name="refund_amount" label="Refund / Credit Amount" rules={[{ required: true }]}>
            <Input type="number" placeholder="Refund amount" />
          </Form.Item>

          <Form.Item name="reason" label="Reason for Return" rules={[{ required: true }]}>
            <Input.TextArea rows={2} placeholder="Customer exchange, box unopened, or defective" />
          </Form.Item>

          <Button type="primary" htmlType="submit" block className="h-10 mt-2 font-bold gradient-rose border-0">
            Confirm & Restock Device
          </Button>
        </Form>
      </Modal>
    </div>
  );
};

export default SalesReturnsPage;
