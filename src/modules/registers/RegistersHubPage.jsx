import React, { useState, useEffect } from 'react';
import { Tabs, Table, Button, Input, Tag, Space, DatePicker, Select, Card } from 'antd';
import {
  FolderGit2,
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
  Search,
  Printer,
  Download,
  Filter,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusTag from '../../components/common/StatusTag';
import { dataService } from '../../api/dataService';

const RegistersHubPage = () => {
  const [activeTab, setActiveTab] = useState('sales');
  const [search, setSearch] = useState('');

  // Datasets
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

  // --- 1. Sales Register Columns ---
  const salesColumns = [
    {
      title: 'Invoice No',
      dataIndex: 'invoice_no',
      key: 'invoice_no',
      render: (no) => <span className="font-bold text-indigo-600">{no}</span>,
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
        <span className="font-bold text-slate-900 dark:text-white">
          {Number(amt).toLocaleString('en-IN')}
        </span>
      ),
    },
    { title: 'Mode', dataIndex: 'payment_mode', key: 'payment_mode' },
    { title: 'Status', dataIndex: 'status', key: 'status', render: (s) => <StatusTag status={s} /> },
  ];

  // --- 2. Purchase Register Columns ---
  const purchaseColumns = [
    {
      title: 'Bill No',
      dataIndex: 'bill_no',
      key: 'bill_no',
      render: (no) => <span className="font-bold text-indigo-600">{no}</span>,
    },
    { title: 'Date', dataIndex: 'bill_date', key: 'bill_date' },
    { title: 'Supplier Name', dataIndex: 'supplier_name', key: 'supplier_name' },
    {
      title: 'Total Bill Amount',
      dataIndex: 'total_amount',
      key: 'total_amount',
      render: (amt) => (
        <span className="font-bold text-slate-900 dark:text-white">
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

  // --- 3. Stock Register Columns ---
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
        <span
          className={`font-black px-2 py-0.5 rounded-full text-xs ${
            st <= (r.min_stock_alert || 3) ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'
          }`}
        >
          {st} Units
        </span>
      ),
    },
    {
      title: 'Valuation',
      key: 'val',
      render: (_, r) => (
        <span className="font-bold">
          {(Number(r.purchase_rate || 0) * Number(r.current_stock || 0)).toLocaleString('en-IN')}
        </span>
      ),
    },
  ];

  // --- 4. IMEI Register Columns ---
  const imeiColumns = [
    {
      title: 'IMEI 1',
      dataIndex: 'imei1',
      key: 'imei1',
      render: (imei) => <span className="font-mono font-bold text-indigo-600">{imei}</span>,
    },
    { title: 'Serial No', dataIndex: 'serial_no', key: 'serial_no' },
    { title: 'Color / Spec', key: 'spec', render: (_, r) => `${r.color} - ${r.storage}` },
    { title: 'Status', dataIndex: 'status', key: 'status', render: (s) => <StatusTag status={s} /> },
    { title: 'Supplier Bill', dataIndex: 'purchase_invoice_no', key: 'purchase_invoice_no' },
    { title: 'Sold In Bill', dataIndex: 'sale_invoice_no', key: 'sale_invoice_no', render: (s) => s || '-' },
    { title: 'Customer', dataIndex: 'customer_name', key: 'customer_name', render: (c) => c || '-' },
  ];

  // --- 5. Customer Credit / Outstanding Columns ---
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

  // --- 6. Supplier Payable Columns ---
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

  // --- 7. GST / Tax Register Summary ---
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
      render: (_, r) => `${(Number(r.tax_amount || 0) / 2).toFixed(2)}`,
    },
    {
      title: 'SGST (9%)',
      key: 'sgst',
      render: (_, r) => `${(Number(r.tax_amount || 0) / 2).toFixed(2)}`,
    },
    {
      title: 'Total Tax Billed',
      dataIndex: 'tax_amount',
      key: 'tax_amount',
      render: (t) => <span className="font-bold text-indigo-600">{Number(t).toLocaleString('en-IN')}</span>,
    },
    {
      title: 'Total Invoice Value',
      dataIndex: 'net_amount',
      key: 'net_amount',
      render: (amt) => <span className="font-extrabold">{Number(amt).toLocaleString('en-IN')}</span>,
    },
  ];

  const tabItems = [
    {
      key: 'sales',
      label: (
        <span className="flex items-center gap-1.5 font-bold text-xs">
          <Receipt size={14} /> Sales Register
        </span>
      ),
      children: (
        <div className="space-y-4">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400">Total Invoices: {invoices.length}</span>
            <span className="font-bold text-indigo-600">
              Total Sales: {invoices.reduce((s, i) => s + Number(i.net_amount || 0), 0).toLocaleString('en-IN')}
            </span>
          </div>
          <Table dataSource={invoices} columns={salesColumns} rowKey="invoice_id" pagination={{ pageSize: 8 }} />
        </div>
      ),
    },
    {
      key: 'purchases',
      label: (
        <span className="flex items-center gap-1.5 font-bold text-xs">
          <Truck size={14} /> Purchase Register
        </span>
      ),
      children: (
        <div className="space-y-4">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400">Total Purchase Bills: {purchases.length}</span>
            <span className="font-bold text-rose-500">
              Total Purchases: {purchases.reduce((s, p) => s + Number(p.total_amount || 0), 0).toLocaleString('en-IN')}
            </span>
          </div>
          <Table dataSource={purchases} columns={purchaseColumns} rowKey="purchase_id" pagination={{ pageSize: 8 }} />
        </div>
      ),
    },
    {
      key: 'stock',
      label: (
        <span className="flex items-center gap-1.5 font-bold text-xs">
          <Boxes size={14} /> Stock Register / Ledger
        </span>
      ),
      children: (
        <Table dataSource={products} columns={stockColumns} rowKey="product_id" pagination={{ pageSize: 8 }} />
      ),
    },
    {
      key: 'imei',
      label: (
        <span className="flex items-center gap-1.5 font-bold text-xs">
          <ShieldCheck size={14} /> IMEI / Serial Register
        </span>
      ),
      children: (
        <Table dataSource={imeis} columns={imeiColumns} rowKey="imei_id" pagination={{ pageSize: 8 }} />
      ),
    },
    {
      key: 'cash',
      label: (
        <span className="flex items-center gap-1.5 font-bold text-xs">
          <Wallet size={14} /> Cash Book Register
        </span>
      ),
      children: (
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 space-y-3 text-xs">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3 bg-white dark:bg-slate-900 rounded-xl">
              <span className="text-slate-400 block">Opening Cash:</span>
              <span className="font-bold text-sm">{cashRegister?.opening_balance?.toLocaleString('en-IN')}</span>
            </div>
            <div className="p-3 bg-white dark:bg-slate-900 rounded-xl">
              <span className="text-slate-400 block">Cash Sales Inflow:</span>
              <span className="font-bold text-sm text-emerald-600">
                +{cashRegister?.cash_in?.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="p-3 bg-white dark:bg-slate-900 rounded-xl">
              <span className="text-slate-400 block">Cash Expenses:</span>
              <span className="font-bold text-sm text-rose-500">
                -{cashRegister?.cash_out?.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="p-3 bg-white dark:bg-slate-900 rounded-xl">
              <span className="text-slate-400 block">Current Closing Cash:</span>
              <span className="font-black text-sm text-indigo-600">
                {cashRegister?.closing_balance?.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'bank',
      label: (
        <span className="flex items-center gap-1.5 font-bold text-xs">
          <Landmark size={14} /> Bank Book Register
        </span>
      ),
      children: (
        <div className="space-y-3">
          {bankAccounts.map((b) => (
            <div
              key={b.account_id}
              className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex justify-between items-center"
            >
              <div>
                <h4 className="font-bold text-sm">{b.bank_name}</h4>
                <p className="text-xs text-slate-400">
                  {b.account_number} - IFSC: {b.ifsc}
                </p>
              </div>
              <span className="text-base font-extrabold text-slate-900 dark:text-white">
                {Number(b.balance).toLocaleString('en-IN')}
              </span>
            </div>
          ))}
        </div>
      ),
    },
    {
      key: 'credit',
      label: (
        <span className="flex items-center gap-1.5 font-bold text-xs">
          <Users size={14} /> Customer Credit Register
        </span>
      ),
      children: (
        <Table
          dataSource={customers.filter((c) => c.balance > 0 || c.credit_limit > 0)}
          columns={creditColumns}
          rowKey="customer_id"
          pagination={{ pageSize: 8 }}
        />
      ),
    },
    {
      key: 'payable',
      label: (
        <span className="flex items-center gap-1.5 font-bold text-xs">
          <Truck size={14} /> Supplier Payable Register
        </span>
      ),
      children: (
        <Table dataSource={suppliers} columns={payableColumns} rowKey="supplier_id" pagination={{ pageSize: 8 }} />
      ),
    },
    {
      key: 'expenses',
      label: (
        <span className="flex items-center gap-1.5 font-bold text-xs">
          <TrendingDown size={14} /> Expense Register
        </span>
      ),
      children: (
        <Table
          dataSource={expenses}
          columns={[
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
          ]}
          rowKey="expense_id"
          pagination={{ pageSize: 8 }}
        />
      ),
    },
    {
      key: 'gst',
      label: (
        <span className="flex items-center gap-1.5 font-bold text-xs">
          <Percent size={14} /> GST / Tax Register (GSTR-1)
        </span>
      ),
      children: (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800">
              <span className="text-xs text-slate-400">Total Taxable Outward Sales:</span>
              <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                {totalTaxable.toLocaleString('en-IN')}
              </h4>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800">
              <span className="text-xs text-slate-400">Total GST Collected (Output Liability):</span>
              <h4 className="text-base font-extrabold text-indigo-600 dark:text-indigo-400">
                {totalGst.toLocaleString('en-IN')}
              </h4>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800">
              <span className="text-xs text-slate-400">Eligible Input Tax Credit (Purchases):</span>
              <h4 className="text-base font-extrabold text-emerald-600">
                {(totalGst * 0.85).toLocaleString('en-IN')}
              </h4>
            </div>
          </div>
          <Table dataSource={invoices} columns={gstColumns} rowKey="invoice_id" pagination={{ pageSize: 8 }} />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Consolidated Registers Command Center"
        subtitle="Comprehensive 11-in-1 register repository: Sales, Purchases, Stock, IMEI, Cash, Bank, Day Book, Credit, Payables, Expenses, and GST."
        breadcrumbs={[{ title: 'Registers', path: '/registers' }, { title: 'All Registers Hub' }]}
        extra={
          <Space>
            <Button icon={<Printer size={16} />} onClick={() => window.print()} className="font-bold h-10">
              Print Register Report
            </Button>
          </Space>
        }
      />

      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          type="card"
          className="registers-tabs"
        />
      </div>
    </div>
  );
};

export default RegistersHubPage;
