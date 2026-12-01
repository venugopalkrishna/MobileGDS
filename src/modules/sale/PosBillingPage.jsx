import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  CheckCircle,
  Printer,
  CreditCard,
  QrCode,
  DollarSign,
  User,
  Smartphone,
  ShieldCheck,
  Tag,
  Sparkles,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { Input, Button, Select, Modal, message } from 'antd';
import { dataService } from '../../api/dataService';
import confetti from 'canvas-confetti';

const PosBillingPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [availableImeis, setAvailableImeis] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Cart State
  const [cart, setCart] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState(4); // Default: Walk-in
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [discountAmount, setDiscountAmount] = useState(0);

  // Quick Customer Modal
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');

  // Checkout Success Modal
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [completedInvoice, setCompletedInvoice] = useState(null);

  useEffect(() => {
    loadPosData();
  }, []);

  const loadPosData = async () => {
    try {
      const [prods, cats, custs, imeis] = await Promise.all([
        dataService.getProducts(),
        dataService.getCategories(),
        dataService.getCustomers(),
        dataService.getImeis(),
      ]);
      setProducts(prods || []);
      setCategories(cats || []);
      setCustomers(custs || []);
      const walkIn = (custs || []).find((c) => c.is_walk_in) || custs?.[0];
      if (walkIn) setSelectedCustomerId(walkIn.customer_id);
      setAvailableImeis((imeis || []).filter((i) => i.status === 'IN_STOCK'));
    } catch (e) {
      console.error(e);
    }
  };

  // Filtered Products
  const filteredProducts = products.filter((p) => {
    const matchCat =
      selectedCategory === 'ALL' || String(p.category_id) === String(selectedCategory);
    const matchSearch =
      p.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.model_number?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  // Add product to cart
  const addToCart = (product) => {
    if (product.current_stock <= 0) {
      message.warning(`${product.product_name} is currently out of stock!`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product_id === product.product_id);
      if (existing) {
        if (existing.quantity >= product.current_stock) {
          message.warning(`Maximum available stock reached (${product.current_stock})`);
          return prev;
        }
        return prev.map((item) =>
          item.product_id === product.product_id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      // Check if product has IMEIs available
      const imeiForProduct = availableImeis.find((i) => i.product_id === product.product_id);

      return [
        ...prev,
        {
          product_id: product.product_id,
          product_name: product.product_name,
          model_number: product.model_number,
          sale_rate: product.sale_rate,
          tax_rate: product.tax_rate || 18,
          is_serial_tracked: product.is_serial_tracked,
          selected_imei: imeiForProduct ? imeiForProduct.imei1 : '',
          quantity: 1,
          image: product.image,
        },
      ];
    });
  };

  const updateQuantity = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product_id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const updateCartImei = (productId, imei) => {
    setCart((prev) =>
      prev.map((item) =>
        item.product_id === productId ? { ...item, selected_imei: imei } : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.product_id !== productId));
  };

  // Totals Calculation
  const subTotal = cart.reduce((sum, item) => sum + item.sale_rate * item.quantity, 0);
  const taxAmount = (subTotal * 0.18) / 1.18;
  const netAmount = Math.max(0, subTotal - Number(discountAmount || 0));

  // Quick Customer Add
  const handleAddQuickCustomer = async () => {
    if (!newCustomerName || !newCustomerPhone) {
      message.error('Please enter customer name and phone');
      return;
    }
    const newCust = await dataService.addCustomer({
      name: newCustomerName,
      phone: newCustomerPhone,
      email: '',
      address: 'Counter Retail',
      credit_limit: 0,
    });
    setCustomers((prev) => [...prev, newCust]);
    setSelectedCustomerId(newCust.customer_id);
    setCustomerModalOpen(false);
    setNewCustomerName('');
    setNewCustomerPhone('');
    message.success('Customer registered & selected!');
  };

  // Complete Checkout
  const handleCheckout = async () => {
    if (cart.length === 0) {
      message.error('Please add items to cart before checkout');
      return;
    }

    const customer = customers.find((c) => c.customer_id === selectedCustomerId) || {
      name: 'Walk-in Retail Customer',
      phone: '9000000000',
    };

    const invoicePayload = {
      customer_id: selectedCustomerId,
      customer_name: customer.name,
      customer_phone: customer.phone,
      sub_total: subTotal,
      tax_amount: Math.round(taxAmount * 100) / 100,
      discount_amount: Number(discountAmount || 0),
      net_amount: netAmount,
      payment_mode: paymentMode,
      items: cart.map((item) => ({
        product_id: item.product_id,
        product_name: item.product_name,
        imei1: item.selected_imei || '',
        quantity: item.quantity,
        unit_price: item.sale_rate,
        tax_rate: item.tax_rate,
        total_amount: item.sale_rate * item.quantity,
      })),
    };

    try {
      const created = await dataService.createSalesInvoice(invoicePayload);
      setCompletedInvoice(created);
      setCheckoutModalOpen(true);
      setCart([]);
      setDiscountAmount(0);

      // Trigger Confetti!
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });

      message.success('Invoice generated & posted successfully!');
      loadPosData();
    } catch (e) {
      message.error('Checkout failed: ' + e.message);
    }
  };

  return (
    <div className="flex flex-col xl:flex-row gap-6 h-[calc(100vh-140px)] min-h-[750px]">
      {/* Left: Products Browser (65%) */}
      <div className="xl:w-8/12 flex flex-col bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Search & Barcode Scan Bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Input
              size="large"
              prefix={<Search size={18} className="text-slate-400 mr-2" />}
              placeholder="Search phone model, accessory, or scan IMEI barcode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="rounded-xl shadow-xs bg-slate-50 dark:bg-slate-800 dark:text-white dark:border-slate-700"
              allowClear
            />
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setSelectedCategory('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedCategory === 'ALL'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
              }`}
            >
              All Items
            </button>
            {categories.map((cat) => (
              <button
                key={cat.category_id}
                onClick={() => setSelectedCategory(cat.category_id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  selectedCategory === cat.category_id
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {cat.category_name}
              </button>
            ))}
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="flex-1 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 auto-rows-max">
          {filteredProducts.map((p) => {
            const isOutOfStock = p.current_stock <= 0;
            return (
              <motion.div
                key={p.product_id}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.15 }}
                onClick={() => !isOutOfStock && addToCart(p)}
                className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between cursor-pointer select-none relative group ${
                  isOutOfStock
                    ? 'opacity-50 bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 cursor-not-allowed'
                    : 'bg-white dark:bg-slate-800/90 border-slate-200 dark:border-slate-700/80 hover:border-indigo-500 hover:shadow-lg hover:shadow-indigo-500/10'
                }`}
              >
                {/* Stock Tag */}
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isOutOfStock
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400'
                        : p.current_stock <= 3
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                    }`}
                  >
                    {isOutOfStock ? 'Out of Stock' : `${p.current_stock} in stock`}
                  </span>

                  {p.is_serial_tracked && (
                    <span className="text-[10px] font-semibold text-indigo-500 dark:text-indigo-400 flex items-center gap-0.5">
                      <ShieldCheck size={12} /> IMEI
                    </span>
                  )}
                </div>

                {/* Image Placeholder / Icon */}
                <div className="h-24 w-full rounded-xl bg-slate-100 dark:bg-slate-900/60 overflow-hidden mb-2.5 flex items-center justify-center">
                  {p.image ? (
                    <img
                      src={p.image}
                      alt={p.product_name}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <Smartphone size={32} className="text-slate-400" />
                  )}
                </div>

                <div>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1">
                    {p.product_name}
                  </h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">{p.model_number}</p>
                </div>

                <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700/60">
                  <div>
                    <span className="text-xs font-black text-slate-900 dark:text-white">
                      {p.sale_rate.toLocaleString('en-IN')}
                    </span>
                    {p.mrp > p.sale_rate && (
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 line-through ml-1.5">
                        {p.mrp.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                  <div className="w-6 h-6 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <Plus size={14} />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Right: Cart & Checkout Drawer (35%) */}
      <div className="xl:w-4/12 flex flex-col bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm justify-between">
        {/* Customer Select Header */}
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-3">
            <div className="flex items-center gap-2">
              <ShoppingCart size={18} className="text-indigo-600 dark:text-indigo-400" />
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Active Checkout ({cart.length} items)
              </h3>
            </div>
            <button
              onClick={() => setCart([])}
              className="text-xs text-rose-600 dark:text-rose-400 font-bold hover:underline"
            >
              Clear Cart
            </button>
          </div>

          {/* Customer Selector */}
          <div className="flex items-center gap-2 mb-3">
            <Select
              className="flex-1"
              value={selectedCustomerId}
              onChange={setSelectedCustomerId}
              options={customers.map((c) => ({
                value: c.customer_id,
                label: `${c.name} (${c.phone})`,
              }))}
            />
            <Button
              icon={<Plus size={14} />}
              onClick={() => setCustomerModalOpen(true)}
              className="font-bold text-xs"
            >
              New
            </Button>
          </div>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto pr-1 my-2 space-y-2.5 max-h-[360px]">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 text-slate-400">
              <ShoppingCart size={40} className="stroke-1 mb-2 text-slate-300 dark:text-slate-600" />
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Cart is empty</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Click products on left to add to bill</p>
            </div>
          ) : (
            cart.map((item) => {
              const matchedImeis = availableImeis.filter(
                (i) => i.product_id === item.product_id
              );

              return (
                <div
                  key={item.product_id}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 space-y-2"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h5 className="font-bold text-xs text-slate-900 dark:text-white">
                        {item.product_name}
                      </h5>
                      <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                        {item.sale_rate.toLocaleString('en-IN')}
                      </span>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg p-0.5">
                      <button
                        onClick={() => updateQuantity(item.product_id, -1)}
                        className="w-5 h-5 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-rose-500 font-bold"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-xs font-bold w-4 text-center text-slate-900 dark:text-white">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.product_id, 1)}
                        className="w-5 h-5 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-indigo-500 font-bold"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>

                  {/* IMEI Selector if device is serial tracked */}
                  {item.is_serial_tracked && (
                    <div className="flex items-center gap-1.5 pt-1">
                      <ShieldCheck size={13} className="text-indigo-500 dark:text-indigo-400 shrink-0" />
                      <Select
                        size="small"
                        placeholder="Assign IMEI..."
                        className="flex-1 text-[11px]"
                        value={item.selected_imei || undefined}
                        onChange={(val) => updateCartImei(item.product_id, val)}
                        options={matchedImeis.map((i) => ({
                          value: i.imei1,
                          label: `IMEI: ${i.imei1} (${i.color || 'Default'})`,
                        }))}
                      />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Calculation & Payment Mode */}
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
          {/* Payment Mode Selector */}
          <div>
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
              Payment Method:
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {['UPI', 'Cash', 'Card', 'Credit'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setPaymentMode(mode)}
                  className={`py-1.5 rounded-xl font-bold text-xs transition-all ${
                    paymentMode === mode
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Subtotal, Tax, Total */}
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-700 dark:text-slate-300 font-medium">
              <span>Subtotal</span>
              <span className="font-bold text-slate-900 dark:text-white">{subTotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-700 dark:text-slate-300 font-medium">
              <span>GST (Included, 18%)</span>
              <span className="font-bold text-slate-900 dark:text-white">{Math.round(taxAmount).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between items-center text-slate-700 dark:text-slate-300 font-medium">
              <span>Discount</span>
              <Input
                size="small"
                type="number"
                value={discountAmount}
                onChange={(e) => setDiscountAmount(e.target.value)}
                className="w-24 text-right font-bold"
              />
            </div>
            <div className="flex justify-between items-center text-base font-black text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-700">
              <span className="text-slate-900 dark:text-white font-extrabold">Payable Net</span>
              <span className="text-indigo-600 dark:text-indigo-400 font-black text-xl">
                {netAmount.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Checkout CTA */}
          <Button
            type="primary"
            size="large"
            block
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className="h-12 gradient-primary border-0 font-bold text-sm shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2"
          >
            <CheckCircle size={18} />
            <span>Complete Checkout & Print Bill</span>
          </Button>
        </div>
      </div>

      {/* Quick Customer Add Modal */}
      <Modal
        title="Add Customer Quick Entry"
        open={customerModalOpen}
        onCancel={() => setCustomerModalOpen(false)}
        onOk={handleAddQuickCustomer}
        okText="Save & Select"
      >
        <div className="space-y-3 pt-2">
          <Input
            placeholder="Customer Full Name (e.g. Ramesh Patel)"
            value={newCustomerName}
            onChange={(e) => setNewCustomerName(e.target.value)}
          />
          <Input
            placeholder="Mobile Phone (10 digits)"
            value={newCustomerPhone}
            onChange={(e) => setNewCustomerPhone(e.target.value)}
          />
        </div>
      </Modal>

      {/* Printable Invoice Modal */}
      <Modal
        open={checkoutModalOpen}
        onCancel={() => setCheckoutModalOpen(false)}
        footer={null}
        width={650}
        destroyOnClose
      >
        {completedInvoice && (
          <div id="printable-invoice" className="p-4 space-y-4 text-slate-800 bg-white">
            {/* Store Header */}
            <div className="text-center pb-3 border-b border-slate-200">
              <h2 className="text-xl font-extrabold text-slate-900 uppercase tracking-tight">
                NexMobile Technologies
              </h2>
              <p className="text-xs text-slate-500">
                Shop 104-106, High Street Mall, MG Road, Pune | GSTIN: 27AABCM9182P1ZR
              </p>
              <p className="text-xs text-slate-500">Phone: +91 98765 43210</p>
            </div>

            {/* Bill Details */}
            <div className="flex justify-between text-xs pb-2 border-b border-slate-100">
              <div>
                <p>
                  <strong className="text-slate-900">Invoice:</strong> {completedInvoice.invoice_no}
                </p>
                <p>
                  <strong>Date:</strong> {completedInvoice.invoice_date}
                </p>
                <p>
                  <strong>Payment Mode:</strong> {completedInvoice.payment_mode}
                </p>
              </div>
              <div className="text-right">
                <p>
                  <strong className="text-slate-900">Customer:</strong> {completedInvoice.customer_name}
                </p>
                <p>
                  <strong>Phone:</strong> {completedInvoice.customer_phone}
                </p>
              </div>
            </div>

            {/* Items Table */}
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="py-1">Item / IMEI Description</th>
                  <th className="py-1 text-center">Qty</th>
                  <th className="py-1 text-right">Rate</th>
                  <th className="py-1 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {completedInvoice.items?.map((it, idx) => (
                  <tr key={idx} className="border-b border-slate-100">
                    <td className="py-1.5">
                      <p className="font-bold text-slate-900">{it.product_name}</p>
                      {it.imei1 && (
                        <p className="text-[10px] text-slate-500 font-mono">IMEI: {it.imei1}</p>
                      )}
                    </td>
                    <td className="py-1.5 text-center">{it.quantity}</td>
                    <td className="py-1.5 text-right">{Number(it.unit_price).toLocaleString('en-IN')}</td>
                    <td className="py-1.5 text-right font-bold">
                      {Number(it.total_amount).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Total Summary */}
            <div className="flex justify-end pt-2">
              <div className="w-56 space-y-1 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal:</span>
                  <span>{completedInvoice.sub_total?.toLocaleString('en-IN')}</span>
                </div>
                {completedInvoice.discount_amount > 0 && (
                  <div className="flex justify-between text-rose-500">
                    <span>Discount:</span>
                    <span>-{completedInvoice.discount_amount?.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between font-black text-sm text-slate-900 pt-1 border-t border-slate-200">
                  <span>Grand Total:</span>
                  <span>{completedInvoice.net_amount?.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Barcode Simulator & Terms */}
            <div className="pt-4 text-center border-t border-dashed border-slate-300">
              <div className="h-10 mx-auto w-48 bg-slate-900 flex items-center justify-center text-white font-mono tracking-widest text-[11px] rounded">
                *{completedInvoice.invoice_no}*
              </div>
              <p className="text-[10px] text-slate-400 mt-2">
                Goods once sold with registered IMEI carry 1-year brand warranty. Thank you for your business!
              </p>
            </div>

            {/* Print Action */}
            <div className="pt-2 flex justify-end gap-2 no-print">
              <Button icon={<Printer size={16} />} type="primary" onClick={() => window.print()}>
                Print Thermal / A4 Receipt
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PosBillingPage;
