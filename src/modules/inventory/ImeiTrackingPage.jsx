import React, { useState, useEffect } from 'react';
import { Table, Input, Button, Modal, Form, Select, Tag, Space, message } from 'antd';
import { Search, ShieldCheck, Plus, CheckCircle, Smartphone, User, FileText, Calendar } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusTag from '../../components/common/StatusTag';
import { dataService } from '../../api/dataService';

const ImeiTrackingPage = () => {
  const [imeis, setImeis] = useState([]);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedImeiDossier, setSelectedImeiDossier] = useState(null);
  const [dossierModalOpen, setDossierModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [imeiList, prodList] = await Promise.all([
      dataService.getImeis(),
      dataService.getProducts(),
    ]);
    setImeis(imeiList || []);
    setProducts(prodList || []);
  };

  const handleCreateImei = async (values) => {
    const prod = products.find((p) => p.product_id === values.product_id);
    await dataService.addImei({
      product_id: values.product_id,
      imei1: values.imei1,
      imei2: values.imei2 || '',
      serial_no: values.serial_no || '',
      color: values.color || 'Default',
      storage: values.storage || 'Standard',
      purchase_invoice_no: values.purchase_invoice_no || 'PUR-MANUAL',
      supplier_name: values.supplier_name || 'Wholesale Supplier',
      warranty_expiry: values.warranty_expiry || '2027-03-01',
    });
    message.success('New device IMEI registered in inventory!');
    setModalOpen(false);
    form.resetFields();
    loadData();
  };

  const openDossier = (record) => {
    setSelectedImeiDossier(record);
    setDossierModalOpen(true);
  };

  const filtered = imeis.filter((i) => {
    const matchSearch =
      i.imei1?.includes(search) ||
      i.imei2?.includes(search) ||
      i.serial_no?.toLowerCase().includes(search.toLowerCase()) ||
      i.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
      i.sale_invoice_no?.toLowerCase().includes(search.toLowerCase());

    const matchStatus = statusFilter === 'ALL' || i.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const columns = [
    {
      title: 'IMEI 1 / Serial',
      dataIndex: 'imei1',
      key: 'imei1',
      render: (imei1, r) => (
        <div>
          <span className="font-mono font-bold text-xs text-indigo-600 dark:text-indigo-400">
            {imei1}
          </span>
          {r.imei2 && <p className="font-mono text-[10px] text-slate-400">IMEI 2: {r.imei2}</p>}
          {r.serial_no && (
            <p className="font-mono text-[10px] text-slate-500">S/N: {r.serial_no}</p>
          )}
        </div>
      ),
    },
    {
      title: 'Device Model',
      dataIndex: 'product_id',
      key: 'product_id',
      render: (pid, r) => {
        const prod = products.find((p) => p.product_id === pid);
        return (
          <div>
            <span className="font-bold text-xs text-slate-800 dark:text-white">
              {prod?.product_name || 'Smartphone Device'}
            </span>
            <p className="text-[10px] text-slate-400">
              {r.color} - {r.storage}
            </p>
          </div>
        );
      },
    },
    {
      title: 'Current Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <StatusTag status={status} />,
    },
    {
      title: 'Inward Inflow',
      key: 'inflow',
      render: (_, r) => (
        <div className="text-xs">
          <span className="text-slate-600 dark:text-slate-300">{r.supplier_name || 'Vendor'}</span>
          <p className="text-[10px] text-slate-400">{r.purchase_invoice_no || '-'}</p>
        </div>
      ),
    },
    {
      title: 'Sales Linkage',
      key: 'sales_link',
      render: (_, r) =>
        r.sale_invoice_no ? (
          <div className="text-xs">
            <span className="font-semibold text-emerald-600">{r.customer_name}</span>
            <p className="text-[10px] text-indigo-500 font-mono">{r.sale_invoice_no}</p>
          </div>
        ) : (
          <span className="text-slate-400 text-xs italic">Unsold (In Counter)</span>
        ),
    },
    {
      title: 'Warranty Ends',
      dataIndex: 'warranty_expiry',
      key: 'warranty_expiry',
      render: (date) => <span className="text-xs text-slate-500">{date || '1 Year Active'}</span>,
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button size="small" onClick={() => openDossier(record)}>
          Full History
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="IMEI & Serial Number Intelligence Hub"
        subtitle="Lookup end-to-end device lifecycle: Purchase Bill -> Store Inventory -> POS Customer Sale -> Warranty."
        breadcrumbs={[{ title: 'Inventory', path: '/inventory/stock' }, { title: 'IMEI Tracker' }]}
        extra={
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => setModalOpen(true)}
            className="gradient-primary border-0 font-bold h-10"
          >
            Inward New IMEI
          </Button>
        }
      />

      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-4">
        {/* Search Bar with Fast Scanner look */}
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <Input
            size="large"
            prefix={<Search size={18} className="text-slate-400 mr-2" />}
            placeholder="Scan or enter 15-digit IMEI, serial number, customer name, or bill no..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xl rounded-xl"
            allowClear
          />

          <Select
            size="large"
            value={statusFilter}
            onChange={setStatusFilter}
            className="w-44"
            options={[
              { value: 'ALL', label: 'All Statuses' },
              { value: 'IN_STOCK', label: 'In Stock Only' },
              { value: 'SOLD', label: 'Sold Only' },
              { value: 'RETURNED', label: 'Returned' },
              { value: 'DAMAGED', label: 'Damaged' },
            ]}
          />
        </div>

        <Table dataSource={filtered} columns={columns} rowKey="imei_id" pagination={{ pageSize: 8 }} />
      </div>

      {/* Inward Modal */}
      <Modal
        title="Inward New Phone / IMEI Device"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleCreateImei} className="pt-2">
          <Form.Item name="product_id" label="Device Model" rules={[{ required: true }]}>
            <Select
              placeholder="Select device model"
              options={products
                .filter((p) => p.is_serial_tracked)
                .map((p) => ({ value: p.product_id, label: p.product_name }))}
            />
          </Form.Item>

          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="imei1" label="Primary IMEI 1 (15 digits)" rules={[{ required: true }]}>
              <Input placeholder="358941..." />
            </Form.Item>

            <Form.Item name="imei2" label="Secondary IMEI 2 (eSIM/Dual SIM)">
              <Input placeholder="358942..." />
            </Form.Item>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Form.Item name="serial_no" label="Serial Number">
              <Input placeholder="SN-..." />
            </Form.Item>

            <Form.Item name="color" label="Color">
              <Input placeholder="Titanium Black" />
            </Form.Item>

            <Form.Item name="storage" label="Storage">
              <Input placeholder="256GB" />
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="supplier_name" label="Supplier / Vendor">
              <Input placeholder="Distributor Name" />
            </Form.Item>

            <Form.Item name="purchase_invoice_no" label="Purchase Invoice #">
              <Input placeholder="PUR-2026-..." />
            </Form.Item>
          </div>

          <Button type="primary" htmlType="submit" block className="h-10 mt-2 font-bold gradient-primary border-0">
            Register Inward Device
          </Button>
        </Form>
      </Modal>

      {/* Full IMEI Dossier Modal */}
      <Modal
        title="Device Lifecycle Dossier"
        open={dossierModalOpen}
        onCancel={() => setDossierModalOpen(false)}
        footer={null}
        width={550}
        destroyOnClose
      >
        {selectedImeiDossier && (
          <div className="space-y-4 pt-2 text-xs">
            <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-indigo-500 uppercase">Primary IMEI</span>
                <h3 className="text-base font-mono font-black text-indigo-950 dark:text-indigo-200">
                  {selectedImeiDossier.imei1}
                </h3>
                {selectedImeiDossier.imei2 && (
                  <p className="font-mono text-slate-500 text-[11px]">
                    IMEI 2: {selectedImeiDossier.imei2}
                  </p>
                )}
              </div>
              <StatusTag status={selectedImeiDossier.status} />
            </div>

            {/* Timeline View */}
            <div className="space-y-3 relative pl-6 border-l-2 border-slate-200 dark:border-slate-800 ml-3">
              {/* Event 1: Purchase */}
              <div className="relative">
                <span className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
                <h5 className="font-bold text-slate-800 dark:text-white">Inward Received</h5>
                <p className="text-slate-500">
                  Received on {selectedImeiDossier.inward_date || '2026-02-10'} from {selectedImeiDossier.supplier_name} under bill {selectedImeiDossier.purchase_invoice_no}.
                </p>
              </div>

              {/* Event 2: Sale */}
              <div className="relative">
                <span
                  className={`absolute -left-[31px] top-0 w-4 h-4 rounded-full border-2 border-white dark:border-slate-900 ${
                    selectedImeiDossier.sale_invoice_no ? 'bg-indigo-500' : 'bg-slate-300'
                  }`}
                />
                <h5 className="font-bold text-slate-800 dark:text-white">Customer Sale Checkout</h5>
                {selectedImeiDossier.sale_invoice_no ? (
                  <p className="text-slate-500">
                    Billed to <strong>{selectedImeiDossier.customer_name}</strong> on {selectedImeiDossier.sold_date} under Invoice <strong>{selectedImeiDossier.sale_invoice_no}</strong>.
                  </p>
                ) : (
                  <p className="text-slate-400 italic">Device is currently unsold and available in store display counter.</p>
                )}
              </div>

              {/* Event 3: Warranty */}
              <div className="relative">
                <span className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-purple-500 border-2 border-white dark:border-slate-900" />
                <h5 className="font-bold text-slate-800 dark:text-white">Manufacturer Warranty</h5>
                <p className="text-slate-500">
                  Authorized 1-year brand replacement warranty valid until {selectedImeiDossier.warranty_expiry}.
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ImeiTrackingPage;
