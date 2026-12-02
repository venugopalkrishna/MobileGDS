import React, { useState, useEffect } from 'react';
import {
  Receipt,
  Truck,
  Boxes,
  ShieldCheck,
  Wallet,
  Landmark,
  BookOpen,
  Users,
  TrendingDown,
  Percent,
  Printer,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusTag from '../../components/common/StatusTag';
import { dataService } from '../../api/dataService';
import { RippleButton } from '@/components/ui/ripple-button';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const RegistersHubPage = () => {
  const [activeTab, setActiveTab] = useState('sales');

  const [invoices, setInvoices] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [products, setProducts] = useState([]);
  const [imeis, setImeis] = useState([]);
  const [cashRegister, setCashRegister] = useState(null);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [dayBook, setDayBook] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    loadAllRegistersData();
  }, []);

  const loadAllRegistersData = async () => {
    try {
      const [inv, pur, prod, imei, cash, banks, db, cust, sup, exp] = await Promise.all([
        dataService.getSalesInvoices(),
        dataService.getPurchases(),
        dataService.getProducts(),
        dataService.getImeis(),
        dataService.getCashRegister(),
        dataService.getBankAccounts(),
        dataService.getDayBook(),
        dataService.getCustomers(),
        dataService.getSuppliers(),
        dataService.getExpenses(),
      ]);
      setInvoices(inv || []);
      setPurchases(pur || []);
      setProducts(prod || []);
      setImeis(imei || []);
      setCashRegister(cash);
      setBankAccounts(banks || []);
      setDayBook(db || []);
      setCustomers(cust || []);
      setSuppliers(sup || []);
      setExpenses(exp || []);
    } catch (e) {
      console.error(e);
    }
  };

  const salesColumns = [
    {
      title: 'Invoice No',
      dataIndex: 'invoice_no',
      key: 'invoice_no',
      render: (no) => <span className="font-bold text-brand-700">{no}</span>,
    },
    { title: 'Date', dataIndex: 'invoice_date', key: 'invoice_date' },
    { title: 'Customer', dataIndex: 'customer_name', key: 'customer_name' },
    {
      title: 'Taxable Subtotal',
      dataIndex: 'sub_total',
      key: 'sub_total',
      render: (amt) => `${Number(amt).toLocaleString('en-IN')}`,
    },
    {
      title: 'GST Amount',
      dataIndex: 'tax_amount',
      key: 'tax_amount',
      render: (amt) => `${Number(amt).toLocaleString('en-IN')}`,
    },
    {
      title: 'Net Amount',
      dataIndex: 'net_amount',
      key: 'net_amount',
      render: (amt) => (
        <span className="font-bold text-slate-900">
          {Number(amt).toLocaleString('en-IN')}
        </span>
      ),
    },
    { title: 'Mode', dataIndex: 'payment_mode', key: 'payment_mode' },
    { title: 'Status', dataIndex: 'status', key: 'status', render: (s) => <StatusTag status={s} /> },
  ];

  const purchaseColumns = [
    {
      title: 'Bill No',
      dataIndex: 'bill_no',
      key: 'bill_no',
      render: (no) => <span className="font-bold text-brand-700">{no}</span>,
    },
    { title: 'Date', dataIndex: 'bill_date', key: 'bill_date' },
    { title: 'Supplier Name', dataIndex: 'supplier_name', key: 'supplier_name' },
    {
      title: 'Total Bill Amount',
      dataIndex: 'total_amount',
      key: 'total_amount',
      render: (amt) => (
        <span className="font-bold text-slate-900">
          {Number(amt).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Paid',
      dataIndex: 'paid_amount',
      key: 'paid_amount',
      render: (amt) => <span className="text-emerald-600 font-semibold">{Number(amt).toLocaleString('en-IN')}</span>,
    },
    {
      title: 'Balance Payable',
      dataIndex: 'balance_amount',
      key: 'balance_amount',
      render: (amt) => <span className="font-bold text-rose-500">{Number(amt).toLocaleString('en-IN')}</span>,
    },
    { title: 'Status', dataIndex: 'status', key: 'status', render: (s) => <StatusTag status={s} /> },
  ];

  const stockColumns = [
    { title: 'Product Name', dataIndex: 'product_name', key: 'product_name' },
    { title: 'Model', dataIndex: 'model_number', key: 'model_number' },
    {
      title: 'Unit Cost',
      dataIndex: 'purchase_rate',
      key: 'purchase_rate',
      render: (amt) => `${Number(amt).toLocaleString('en-IN')}`,
    },
    {
      title: 'Current Stock Balance',
      dataIndex: 'current_stock',
      key: 'current_stock',
      render: (st, r) => (
        <Badge variant={st <= (r.min_stock_alert || 3) ? 'destructive' : 'success'}>
          {st} Units
        </Badge>
      ),
    },
    {
      title: 'Valuation',
      key: 'val',
      sortable: false,
      render: (_, r) => (
        <span className="font-bold">
          {(Number(r.purchase_rate || 0) * Number(r.current_stock || 0)).toLocaleString('en-IN')}
        </span>
      ),
    },
  ];

  const imeiColumns = [
    {
      title: 'IMEI 1',
      dataIndex: 'imei1',
      key: 'imei1',
      render: (imei) => <span className="font-mono font-bold text-brand-700">{imei}</span>,
    },
    { title: 'Serial No', dataIndex: 'serial_no', key: 'serial_no' },
    { title: 'Color / Spec', key: 'spec', sortable: false, render: (_, r) => `${r.color} - ${r.storage}` },
    { title: 'Status', dataIndex: 'status', key: 'status', render: (s) => <StatusTag status={s} /> },
    { title: 'Supplier Bill', dataIndex: 'purchase_invoice_no', key: 'purchase_invoice_no' },
    { title: 'Sold In Bill', dataIndex: 'sale_invoice_no', key: 'sale_invoice_no', render: (s) => s || '-' },
    { title: 'Customer', dataIndex: 'customer_name', key: 'customer_name', render: (c) => c || '-' },
  ];

  const dayBookColumns = [
    { title: 'Time', dataIndex: 'timestamp', key: 'timestamp' },
    { title: 'Ref #', dataIndex: 'ref_no', key: 'ref_no', render: (r) => <span className="font-bold text-brand-700">{r}</span> },
    { title: 'Type', dataIndex: 'type', key: 'type' },
    { title: 'Party', dataIndex: 'party_name', key: 'party_name' },
    { title: 'Debit', dataIndex: 'debit', key: 'debit', render: (d) => (d > 0 ? <span className="text-emerald-600 font-bold">{Number(d).toLocaleString('en-IN')}</span> : '-') },
    { title: 'Credit', dataIndex: 'credit', key: 'credit', render: (c) => (c > 0 ? <span className="text-rose-500 font-bold">{Number(c).toLocaleString('en-IN')}</span> : '-') },
  ];

  const creditColumns = [
    { title: 'Customer Name', dataIndex: 'name', key: 'name' },
    { title: 'Mobile Phone', dataIndex: 'phone', key: 'phone' },
    {
      title: 'Credit Limit',
      dataIndex: 'credit_limit',
      key: 'credit_limit',
      render: (lim) => `${Number(lim).toLocaleString('en-IN')}`,
    },
    {
      title: 'Current Outstanding',
      dataIndex: 'balance',
      key: 'balance',
      render: (bal) => (
        <span className={`font-bold ${bal > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
          {Number(bal).toLocaleString('en-IN')}
        </span>
      ),
    },
  ];

  const payableColumns = [
    { title: 'Distributor / Supplier', dataIndex: 'supplier_name', key: 'supplier_name' },
    { title: 'Contact Phone', dataIndex: 'phone', key: 'phone' },
    { title: 'GSTIN', dataIndex: 'gstin', key: 'gstin' },
    {
      title: 'Payable Due Amount',
      dataIndex: 'balance',
      key: 'balance',
      render: (bal) => (
        <span className="font-bold text-rose-500">
          {Number(bal).toLocaleString('en-IN')}
        </span>
      ),
    },
  ];

  const expenseColumns = [
    { title: 'Date', dataIndex: 'expense_date', key: 'expense_date' },
    { title: 'Category', dataIndex: 'category', key: 'category' },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (a) => `${Number(a).toLocaleString('en-IN')}`,
    },
    { title: 'Paid To', dataIndex: 'paid_to', key: 'paid_to' },
    { title: 'Mode', dataIndex: 'payment_mode', key: 'payment_mode' },
  ];

  const totalTaxable = invoices.reduce((sum, i) => sum + Number(i.sub_total || 0), 0);
  const totalGst = invoices.reduce((sum, i) => sum + Number(i.tax_amount || 0), 0);

  const gstColumns = [
    { title: 'Invoice Number', dataIndex: 'invoice_no', key: 'invoice_no' },
    { title: 'Date', dataIndex: 'invoice_date', key: 'invoice_date' },
    { title: 'Customer', dataIndex: 'customer_name', key: 'customer_name' },
    {
      title: 'Taxable Value',
      dataIndex: 'sub_total',
      key: 'sub_total',
      render: (amt) => `${Number(amt).toLocaleString('en-IN')}`,
    },
    {
      title: 'CGST (9%)',
      key: 'cgst',
      sortable: false,
      render: (_, r) => `${(Number(r.tax_amount || 0) / 2).toFixed(2)}`,
    },
    {
      title: 'SGST (9%)',
      key: 'sgst',
      sortable: false,
      render: (_, r) => `${(Number(r.tax_amount || 0) / 2).toFixed(2)}`,
    },
    {
      title: 'Total Tax Billed',
      dataIndex: 'tax_amount',
      key: 'tax_amount',
      render: (t) => <span className="font-bold text-brand-700">{Number(t).toLocaleString('en-IN')}</span>,
    },
    {
      title: 'Total Invoice Value',
      dataIndex: 'net_amount',
      key: 'net_amount',
      render: (amt) => <span className="font-extrabold">{Number(amt).toLocaleString('en-IN')}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Consolidated Registers Command Center"
        subtitle="Comprehensive 11-in-1 register repository: Sales, Purchases, Stock, IMEI, Cash, Bank, Day Book, Credit, Payables, Expenses, and GST."
        breadcrumbs={[{ title: 'Registers', path: '/registers' }, { title: 'All Registers Hub' }]}
        extra={
          <RippleButton variant="outline" onClick={() => window.print()}>
            <Printer size={16} />
            <span>Print Register Report</span>
          </RippleButton>
        }
      />

      <div className="glass-card p-6 rounded-3xl">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full justify-start">
            <TabsTrigger value="sales"><Receipt size={14} /> Sales</TabsTrigger>
            <TabsTrigger value="purchases"><Truck size={14} /> Purchase</TabsTrigger>
            <TabsTrigger value="stock"><Boxes size={14} /> Stock</TabsTrigger>
            <TabsTrigger value="imei"><ShieldCheck size={14} /> IMEI</TabsTrigger>
            <TabsTrigger value="cash"><Wallet size={14} /> Cash Book</TabsTrigger>
            <TabsTrigger value="bank"><Landmark size={14} /> Bank Book</TabsTrigger>
            <TabsTrigger value="daybook"><BookOpen size={14} /> Day Book</TabsTrigger>
            <TabsTrigger value="credit"><Users size={14} /> Customer Credit</TabsTrigger>
            <TabsTrigger value="payable"><Truck size={14} /> Supplier Payable</TabsTrigger>
            <TabsTrigger value="expenses"><TrendingDown size={14} /> Expenses</TabsTrigger>
            <TabsTrigger value="gst"><Percent size={14} /> GST / Tax</TabsTrigger>
          </TabsList>

          <TabsContent value="sales" className="space-y-4">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Total Invoices: {invoices.length}</span>
              <span className="font-bold text-brand-700">
                Total Sales: {invoices.reduce((s, i) => s + Number(i.net_amount || 0), 0).toLocaleString('en-IN')}
              </span>
            </div>
            <DataTable data={invoices} columns={salesColumns} rowKey="invoice_id" pageSize={8} />
          </TabsContent>

          <TabsContent value="purchases" className="space-y-4">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Total Purchase Bills: {purchases.length}</span>
              <span className="font-bold text-rose-500">
                Total Purchases: {purchases.reduce((s, p) => s + Number(p.total_amount || 0), 0).toLocaleString('en-IN')}
              </span>
            </div>
            <DataTable data={purchases} columns={purchaseColumns} rowKey="purchase_id" pageSize={8} />
          </TabsContent>

          <TabsContent value="stock">
            <DataTable data={products} columns={stockColumns} rowKey="product_id" pageSize={8} />
          </TabsContent>

          <TabsContent value="imei">
            <DataTable data={imeis} columns={imeiColumns} rowKey="imei_id" pageSize={8} />
          </TabsContent>

          <TabsContent value="cash">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-3 text-xs">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 bg-white rounded-xl border border-slate-100">
                  <span className="text-slate-400 block">Opening Cash:</span>
                  <span className="font-bold text-sm">{cashRegister?.opening_balance?.toLocaleString('en-IN')}</span>
                </div>
                <div className="p-3 bg-white rounded-xl border border-slate-100">
                  <span className="text-slate-400 block">Cash Sales Inflow:</span>
                  <span className="font-bold text-sm text-emerald-600">
                    +{cashRegister?.cash_in?.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-3 bg-white rounded-xl border border-slate-100">
                  <span className="text-slate-400 block">Cash Expenses:</span>
                  <span className="font-bold text-sm text-rose-500">
                    -{cashRegister?.cash_out?.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-3 bg-white rounded-xl border border-slate-100">
                  <span className="text-slate-400 block">Current Closing Cash:</span>
                  <span className="font-black text-sm text-brand-700">
                    {cashRegister?.closing_balance?.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="bank">
            <div className="space-y-3">
              {bankAccounts.map((b) => (
                <div
                  key={b.account_id}
                  className="p-4 rounded-2xl border border-slate-200 flex justify-between items-center bg-white"
                >
                  <div>
                    <h4 className="font-bold text-sm">{b.bank_name}</h4>
                    <p className="text-xs text-slate-400">
                      {b.account_number} - IFSC: {b.ifsc}
                    </p>
                  </div>
                  <span className="text-base font-extrabold text-slate-900">
                    {Number(b.balance).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="daybook">
            <DataTable data={dayBook} columns={dayBookColumns} rowKey="id" pageSize={8} />
          </TabsContent>

          <TabsContent value="credit">
            <DataTable
              data={customers.filter((c) => c.balance > 0 || c.credit_limit > 0)}
              columns={creditColumns}
              rowKey="customer_id"
              pageSize={8}
            />
          </TabsContent>

          <TabsContent value="payable">
            <DataTable data={suppliers} columns={payableColumns} rowKey="supplier_id" pageSize={8} />
          </TabsContent>

          <TabsContent value="expenses">
            <DataTable data={expenses} columns={expenseColumns} rowKey="expense_id" pageSize={8} />
          </TabsContent>

          <TabsContent value="gst" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-xs text-slate-400">Total Taxable Outward Sales:</span>
                <h4 className="text-base font-extrabold text-slate-900">
                  {totalTaxable.toLocaleString('en-IN')}
                </h4>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-xs text-slate-400">Total GST Collected (Output Liability):</span>
                <h4 className="text-base font-extrabold text-brand-700">
                  {totalGst.toLocaleString('en-IN')}
                </h4>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-xs text-slate-400">Eligible Input Tax Credit (Purchases):</span>
                <h4 className="text-base font-extrabold text-emerald-600">
                  {(totalGst * 0.85).toLocaleString('en-IN')}
                </h4>
              </div>
            </div>
            <DataTable data={invoices} columns={gstColumns} rowKey="invoice_id" pageSize={8} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default RegistersHubPage;
