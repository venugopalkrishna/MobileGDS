import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Table, message, Popconfirm } from 'antd';
import { Save, Database, RotateCcw } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { dataService } from '../../api/dataService';

const SettingsMasterPage = () => {
  const [settings, setSettings] = useState(null);
  const [taxRates, setTaxRates] = useState([]);
  const [form] = Form.useForm();

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const [st, tx] = await Promise.all([
      dataService.getStoreSettings(),
      dataService.getTaxRates(),
    ]);
    setSettings(st);
    setTaxRates(tx || []);
    if (st) {
      form.setFieldsValue(st);
    }
  };

  const handleSave = async (values) => {
    await dataService.updateStoreSettings(values);
    message.success('Settings and store preferences updated successfully!');
  };

  const handleResetDemoData = async () => {
    await dataService.resetDemoData();
    await loadSettings();
    message.success('Local demo data restored to defaults!');
  };

  const taxColumns = [
    { title: 'Tax Slab Description', dataIndex: 'name', key: 'name' },
    {
      title: 'Rate (%)',
      dataIndex: 'rate',
      key: 'rate',
      render: (r) => <span className="font-bold text-indigo-600">{r}%</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Store & System Configuration"
        subtitle="Business tax profile, receipt print settings, and local browser storage."
        breadcrumbs={[{ title: 'Master', path: '/master/products' }, { title: 'Settings' }]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Form: Store Profile & Receipt Settings */}
        <div className="lg:col-span-2 glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800">
          <h3 className="font-extrabold text-base text-slate-800 dark:text-white mb-4">
            Store Profile & Invoice Header
          </h3>

          <Form form={form} layout="vertical" onFinish={handleSave}>
            <div className="grid grid-cols-2 gap-3">
              <Form.Item name="store_name" label="Store / Company Name" rules={[{ required: true }]}>
                <Input />
              </Form.Item>

              <Form.Item name="gstin" label="Store GSTIN" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Form.Item name="phone" label="Contact Mobile" rules={[{ required: true }]}>
                <Input />
              </Form.Item>

              <Form.Item name="email" label="Contact Email">
                <Input />
              </Form.Item>
            </div>

            <Form.Item name="address" label="Store Address (Appears on Printed Receipts)">
              <Input.TextArea rows={2} />
            </Form.Item>

            <div className="grid grid-cols-3 gap-3">
              <Form.Item name="invoice_prefix" label="Invoice Prefix">
                <Input placeholder="INV-2026-" />
              </Form.Item>

              <Form.Item name="currency_symbol" label="Currency Symbol">
                <Input placeholder="" />
              </Form.Item>

              <Form.Item name="tagline" label="Tagline">
                <Input placeholder="Your Gadget Hub" />
              </Form.Item>
            </div>

            <Button
              type="primary"
              htmlType="submit"
              icon={<Save size={16} />}
              className="gradient-primary border-0 font-bold h-11 px-6 mt-2"
            >
              Save Configuration
            </Button>
          </Form>
        </div>

        {/* Right: Local Storage & Tax Slabs */}
        <div className="space-y-6">
          {/* Local Storage Card */}
          <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-2">
              <Database size={18} className="text-indigo-600 dark:text-indigo-400" />
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Standalone Local Storage
              </h3>
            </div>

            <p className="text-xs text-slate-500">
              All products, invoices, IMEI logs, and accounting registers are saved locally in your browser without a backend API.
            </p>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Local Persistence Active
                </span>
              </div>
              <Popconfirm
                title="Reset all local data to initial sample state?"
                onConfirm={handleResetDemoData}
                okText="Reset"
                cancelText="Cancel"
              >
                <Button size="small" icon={<RotateCcw size={12} />}>
                  Reset Data
                </Button>
              </Popconfirm>
            </div>
          </div>

          {/* Tax Rates Master Table */}
          <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white mb-3">
              GST Tax Slabs
            </h3>
            <Table
              dataSource={taxRates}
              columns={taxColumns}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsMasterPage;
