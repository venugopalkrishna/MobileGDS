import React, { useState, useEffect } from 'react';
import { Search, Plus } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusTag from '../../components/common/StatusTag';
import { dataService } from '../../api/dataService';
import { Button } from '@/components/ui/button';
import { RippleButton } from '@/components/ui/ripple-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DataTable } from '@/components/ui/data-table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from '@/components/ui/sonner';

const ImeiTrackingPage = () => {
  const [imeis, setImeis] = useState([]);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedImeiDossier, setSelectedImeiDossier] = useState(null);
  const [dossierModalOpen, setDossierModalOpen] = useState(false);

  const [formState, setFormState] = useState({
    product_id: '',
    imei1: '',
    imei2: '',
    serial_no: '',
    color: '',
    storage: '',
    supplier_name: '',
    purchase_invoice_no: '',
  });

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

  const handleCreateImei = async (e) => {
    e.preventDefault();
    if (!formState.product_id || !formState.imei1) {
      toast.error('Please select device model and enter primary IMEI 1');
      return;
    }
    await dataService.addImei({
      product_id: Number(formState.product_id),
      imei1: formState.imei1,
      imei2: formState.imei2 || '',
      serial_no: formState.serial_no || '',
      color: formState.color || 'Default',
      storage: formState.storage || 'Standard',
      purchase_invoice_no: formState.purchase_invoice_no || 'PUR-MANUAL',
      supplier_name: formState.supplier_name || 'Wholesale Supplier',
      warranty_expiry: '2027-03-01',
    });
    toast.success('New device IMEI registered in inventory!');
    setModalOpen(false);
    setFormState({
      product_id: '',
      imei1: '',
      imei2: '',
      serial_no: '',
      color: '',
      storage: '',
      supplier_name: '',
      purchase_invoice_no: '',
    });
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
          <span className="font-mono font-bold text-xs text-brand-700">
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
            <span className="font-bold text-xs text-slate-800">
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
      sortable: false,
      render: (_, r) => (
        <div className="text-xs">
          <span className="text-slate-600">{r.supplier_name || 'Vendor'}</span>
          <p className="text-[10px] text-slate-400">{r.purchase_invoice_no || '-'}</p>
        </div>
      ),
    },
    {
      title: 'Sales Linkage',
      key: 'sales_link',
      sortable: false,
      render: (_, r) =>
        r.sale_invoice_no ? (
          <div className="text-xs">
            <span className="font-semibold text-emerald-600">{r.customer_name}</span>
            <p className="text-[10px] text-brand-600 font-mono">{r.sale_invoice_no}</p>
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
      sortable: false,
      render: (_, record) => (
        <Button variant="outline" size="xs" onClick={() => openDossier(record)}>
          Full History
        </Button>
      ),
    },
  ];

  const serialTrackedProducts = products.filter((p) => p.is_serial_tracked);

  return (
    <div className="space-y-6">
      <PageHeader
        title="IMEI & Serial Number Intelligence Hub"
        subtitle="Lookup end-to-end device lifecycle: Purchase Bill -> Store Inventory -> POS Customer Sale -> Warranty."
        breadcrumbs={[{ title: 'Inventory', path: '/inventory/stock' }, { title: 'IMEI Tracker' }]}
        extra={
          <RippleButton
            onClick={() => {
              setFormState((s) => ({
                ...s,
                product_id: serialTrackedProducts[0] ? String(serialTrackedProducts[0].product_id) : '',
              }));
              setModalOpen(true);
            }}
          >
            <Plus size={16} />
            <span>Inward New IMEI</span>
          </RippleButton>
        }
      />

      <div className="glass-card p-6 rounded-3xl space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <Input
            prefix={<Search size={16} className="text-slate-400" />}
            placeholder="Scan or enter 15-digit IMEI, serial number, customer name, or bill no..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xl"
            allowClear
          />

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Statuses</SelectItem>
              <SelectItem value="IN_STOCK">In Stock Only</SelectItem>
              <SelectItem value="SOLD">Sold Only</SelectItem>
              <SelectItem value="RETURNED">Returned</SelectItem>
              <SelectItem value="DAMAGED">Damaged</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <DataTable data={filtered} columns={columns} rowKey="imei_id" pageSize={8} />
      </div>

      {/* Inward Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Inward New Phone / IMEI Device</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateImei} className="space-y-3.5 pt-2">
            <div className="space-y-1.5">
              <Label>Device Model</Label>
              <Select
                value={formState.product_id}
                onValueChange={(v) => setFormState((s) => ({ ...s, product_id: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select device model" />
                </SelectTrigger>
                <SelectContent>
                  {serialTrackedProducts.map((p) => (
                    <SelectItem key={p.product_id} value={String(p.product_id)}>
                      {p.product_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="imei-1">Primary IMEI 1 (15 digits)</Label>
                <Input
                  id="imei-1"
                  placeholder="358941..."
                  value={formState.imei1}
                  onChange={(e) => setFormState((s) => ({ ...s, imei1: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="imei-2">Secondary IMEI 2</Label>
                <Input
                  id="imei-2"
                  placeholder="358942..."
                  value={formState.imei2}
                  onChange={(e) => setFormState((s) => ({ ...s, imei2: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="imei-sn">Serial Number</Label>
                <Input
                  id="imei-sn"
                  placeholder="SN-..."
                  value={formState.serial_no}
                  onChange={(e) => setFormState((s) => ({ ...s, serial_no: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="imei-color">Color</Label>
                <Input
                  id="imei-color"
                  placeholder="Titanium Silver"
                  value={formState.color}
                  onChange={(e) => setFormState((s) => ({ ...s, color: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="imei-storage">Storage</Label>
                <Input
                  id="imei-storage"
                  placeholder="256GB"
                  value={formState.storage}
                  onChange={(e) => setFormState((s) => ({ ...s, storage: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="imei-sup">Supplier / Vendor</Label>
                <Input
                  id="imei-sup"
                  placeholder="Distributor Name"
                  value={formState.supplier_name}
                  onChange={(e) => setFormState((s) => ({ ...s, supplier_name: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="imei-pur">Purchase Invoice #</Label>
                <Input
                  id="imei-pur"
                  placeholder="PUR-2026-..."
                  value={formState.purchase_invoice_no}
                  onChange={(e) => setFormState((s) => ({ ...s, purchase_invoice_no: e.target.value }))}
                />
              </div>
            </div>

            <RippleButton type="submit" className="w-full h-10 font-bold">
              Register Inward Device
            </RippleButton>
          </form>
        </DialogContent>
      </Dialog>

      {/* Full IMEI Dossier Dialog */}
      <Dialog open={dossierModalOpen} onOpenChange={setDossierModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Device Lifecycle Dossier</DialogTitle>
          </DialogHeader>
          {selectedImeiDossier && (
            <div className="space-y-4 pt-2 text-xs">
              <div className="p-4 rounded-2xl bg-brand-50 border border-brand-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-brand-700 uppercase">Primary IMEI</span>
                  <h3 className="text-base font-mono font-black text-slate-900">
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

              <div className="space-y-3 relative pl-6 border-l-2 border-slate-200 ml-3">
                <div className="relative">
                  <span className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white" />
                  <h5 className="font-bold text-slate-800">Inward Received</h5>
                  <p className="text-slate-500">
                    Received on {selectedImeiDossier.inward_date || '2026-02-10'} from {selectedImeiDossier.supplier_name} under bill {selectedImeiDossier.purchase_invoice_no}.
                  </p>
                </div>

                <div className="relative">
                  <span
                    className={`absolute -left-[31px] top-0 w-4 h-4 rounded-full border-2 border-white ${
                      selectedImeiDossier.sale_invoice_no ? 'bg-brand-600' : 'bg-slate-300'
                    }`}
                  />
                  <h5 className="font-bold text-slate-800">Customer Sale Checkout</h5>
                  {selectedImeiDossier.sale_invoice_no ? (
                    <p className="text-slate-500">
                      Billed to <strong>{selectedImeiDossier.customer_name}</strong> on {selectedImeiDossier.sold_date} under Invoice <strong>{selectedImeiDossier.sale_invoice_no}</strong>.
                    </p>
                  ) : (
                    <p className="text-slate-400 italic">Device is currently unsold and available in store display counter.</p>
                  )}
                </div>

                <div className="relative">
                  <span className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-brand-400 border-2 border-white" />
                  <h5 className="font-bold text-slate-800">Manufacturer Warranty</h5>
                  <p className="text-slate-500">
                    Authorized 1-year brand replacement warranty valid until {selectedImeiDossier.warranty_expiry}.
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ImeiTrackingPage;
