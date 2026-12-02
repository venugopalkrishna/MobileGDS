import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  CheckCircle,
  Printer,
  Smartphone,
  ShieldCheck,
} from 'lucide-react';
import { dataService } from '../../api/dataService';
import confetti from 'canvas-confetti';
import { Button } from '@/components/ui/button';
import { RippleButton } from '@/components/ui/ripple-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from '@/components/ui/sonner';

const PosBillingPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [availableImeis, setAvailableImeis] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Cart State
  const [cart, setCart] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('4');
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [discountAmount, setDiscountAmount] = useState(0);

  // Quick Customer Dialog
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');

  // Checkout Success Dialog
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
      if (walkIn) setSelectedCustomerId(String(walkIn.customer_id));
      setAvailableImeis((imeis || []).filter((i) => i.status === 'IN_STOCK'));
    } catch (e) {
      console.error(e);
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchCat =
      selectedCategory === 'ALL' || String(p.category_id) === String(selectedCategory);
    const matchSearch =
      p.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.model_number?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const addToCart = (product) => {
    if (product.current_stock <= 0) {
      toast.warning(`${product.product_name} is currently out of stock!`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product_id === product.product_id);
      if (existing) {
        if (existing.quantity >= product.current_stock) {
          toast.warning(`Maximum available stock reached (${product.current_stock})`);
          return prev;
        }
        return prev.map((item) =>
          item.product_id === product.product_id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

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

  const subTotal = cart.reduce((sum, item) => sum + item.sale_rate * item.quantity, 0);
  const taxAmount = (subTotal * 0.18) / 1.18;
  const netAmount = Math.max(0, subTotal - Number(discountAmount || 0));

  const handleAddQuickCustomer = async (e) => {
    e.preventDefault();
    if (!newCustomerName || !newCustomerPhone) {
      toast.error('Please enter customer name and phone');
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
    setSelectedCustomerId(String(newCust.customer_id));
    setCustomerModalOpen(false);
    setNewCustomerName('');
    setNewCustomerPhone('');
    toast.success('Customer registered & selected!');
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.error('Please add items to cart before checkout');
      return;
    }

    const customer = customers.find(
      (c) => String(c.customer_id) === String(selectedCustomerId)
    ) || {
      name: 'Walk-in Retail Customer',
      phone: '9000000000',
    };

    const invoicePayload = {
      customer_id: Number(selectedCustomerId) || 4,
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

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });

      toast.success('Invoice generated & posted successfully!');
      loadPosData();
    } catch (e) {
      toast.error('Checkout failed: ' + e.message);
    }
  };

  return (
    <div className="flex flex-col xl:flex-row gap-6 h-[calc(100vh-140px)] min-h-[750px]">
      {/* Left: Products Browser (65%) */}
      <div className="xl:w-8/12 flex flex-col bg-white rounded-3xl p-5 border border-slate-200 shadow-sm overflow-hidden">
        {/* Search & Category Tabs Bar */}
        <div className="flex flex-col gap-3 mb-4">
          <div className="relative flex-1">
            <Input
              prefix={<Search size={18} className="text-slate-400" />}
              placeholder="Search phone model, accessory, or scan IMEI barcode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-50"
              allowClear
            />
          </div>

          {/* Category Filter Tabs (shadcn Tabs) */}
          <Tabs
            value={String(selectedCategory)}
            onValueChange={(val) => setSelectedCategory(val)}
            className="w-full"
          >
            <TabsList className="w-full justify-start overflow-x-auto flex-nowrap">
              <TabsTrigger value="ALL" className="whitespace-nowrap">
                All Items
              </TabsTrigger>
              {categories.map((cat) => (
                <TabsTrigger
                  key={cat.category_id}
                  value={String(cat.category_id)}
                  className="whitespace-nowrap"
                >
                  {cat.category_name}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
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
                    ? 'opacity-50 bg-slate-100 border-slate-200 cursor-not-allowed'
                    : 'bg-white border-slate-200 hover:border-brand-500 hover:shadow-lg'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isOutOfStock
                        ? 'bg-rose-100 text-rose-700'
                        : p.current_stock <= 3
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-brand-50 text-brand-700 border border-brand-200'
                    }`}
                  >
                    {isOutOfStock ? 'Out of Stock' : `${p.current_stock} in stock`}
                  </span>

                  {p.is_serial_tracked && (
                    <span className="text-[10px] font-semibold text-brand-700 flex items-center gap-0.5">
                      <ShieldCheck size={12} className="text-brand-600" /> IMEI
                    </span>
                  )}
                </div>

                <div className="h-24 w-full rounded-xl bg-slate-50 overflow-hidden mb-2.5 flex items-center justify-center">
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
                  <h4 className="font-bold text-xs text-slate-900 line-clamp-1">
                    {p.product_name}
                  </h4>
                  <p className="text-[10px] text-slate-500">{p.model_number}</p>
                </div>

                <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-100">
                  <div>
                    <span className="text-xs font-black text-slate-900">
                      {p.sale_rate.toLocaleString('en-IN')}
                    </span>
                    {p.mrp > p.sale_rate && (
                      <span className="text-[10px] text-slate-400 line-through ml-1.5">
                        {p.mrp.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                  <div className="w-6 h-6 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center group-hover:bg-brand-600 group-hover:text-white transition-colors">
                    <Plus size={14} />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Right: Cart & Checkout Drawer (35%) */}
      <div className="xl:w-4/12 flex flex-col bg-white rounded-3xl p-5 border border-slate-200 shadow-sm justify-between">
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3">
            <div className="flex items-center gap-2">
              <ShoppingCart size={18} className="text-brand-600" />
              <h3 className="font-extrabold text-sm text-slate-900">
                Active Checkout ({cart.length} items)
              </h3>
            </div>
            <Button
              variant="link"
              size="xs"
              onClick={() => setCart([])}
              className="text-rose-600"
            >
              Clear Cart
            </Button>
          </div>

          <div className="flex items-center gap-2 mb-3">
            <Select value={selectedCustomerId} onValueChange={setSelectedCustomerId}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Select customer" />
              </SelectTrigger>
              <SelectContent>
                {customers.map((c) => (
                  <SelectItem key={c.customer_id} value={String(c.customer_id)}>
                    {c.name} ({c.phone})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <RippleButton
              variant="outline"
              size="default"
              onClick={() => setCustomerModalOpen(true)}
            >
              <Plus size={14} />
              <span>New</span>
            </RippleButton>
          </div>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto pr-1 my-2 space-y-2.5 max-h-[360px]">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 text-slate-400">
              <ShoppingCart size={40} className="stroke-1 mb-2 text-slate-300" />
              <p className="text-xs font-bold text-slate-700">Cart is empty</p>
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
                  className="p-3 rounded-2xl bg-brand-50/40 border border-brand-200/70 space-y-2"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h5 className="font-bold text-xs text-slate-900">
                        {item.product_name}
                      </h5>
                      <span className="text-xs font-extrabold text-brand-700">
                        {item.sale_rate.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-0.5">
                      <Button
                        variant="ghost"
                        size="xs"
                        className="h-6 w-6 p-0 text-slate-600 hover:text-rose-600"
                        onClick={() => updateQuantity(item.product_id, -1)}
                      >
                        <Minus size={12} />
                      </Button>
                      <span className="text-xs font-bold w-5 text-center text-slate-900">
                        {item.quantity}
                      </span>
                      <Button
                        variant="ghost"
                        size="xs"
                        className="h-6 w-6 p-0 text-slate-600 hover:text-brand-700"
                        onClick={() => updateQuantity(item.product_id, 1)}
                      >
                        <Plus size={12} />
                      </Button>
                    </div>
                  </div>

                  {item.is_serial_tracked && matchedImeis.length > 0 && (
                    <div className="flex items-center gap-1.5 pt-1">
                      <ShieldCheck size={13} className="text-brand-600 shrink-0" />
                      <Select
                        value={item.selected_imei || matchedImeis[0]?.imei1}
                        onValueChange={(val) => updateCartImei(item.product_id, val)}
                      >
                        <SelectTrigger className="h-8 text-[11px]">
                          <SelectValue placeholder="Assign IMEI..." />
                        </SelectTrigger>
                        <SelectContent>
                          {matchedImeis.map((i) => (
                            <SelectItem key={i.imei1} value={i.imei1}>
                              IMEI: {i.imei1} ({i.color || 'Default'})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Calculation & Payment Mode */}
        <div className="pt-3 border-t border-slate-200 space-y-3">
          <div>
            <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1.5">
              Payment Method:
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {['UPI', 'Cash', 'Card', 'Credit'].map((mode) => (
                <RippleButton
                  key={mode}
                  variant={paymentMode === mode ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setPaymentMode(mode)}
                >
                  {mode}
                </RippleButton>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-700 font-medium">
              <span>Subtotal</span>
              <span className="font-bold text-slate-900">{subTotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-700 font-medium">
              <span>GST (Included, 18%)</span>
              <span className="font-bold text-slate-900">{Math.round(taxAmount).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between items-center text-slate-700 font-medium">
              <span>Discount</span>
              <Input
                type="number"
                value={discountAmount}
                onChange={(e) => setDiscountAmount(e.target.value)}
                className="w-24 h-8 text-right font-bold text-xs"
              />
            </div>
            <div className="flex justify-between items-center text-base font-black text-slate-900 pt-2 border-t border-slate-200">
              <span className="text-slate-900 font-extrabold">Payable Net</span>
              <span className="text-brand-700 font-black text-xl">
                {netAmount.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <RippleButton
            size="lg"
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className="w-full h-12 text-sm shadow-lg"
          >
            <CheckCircle size={18} />
            <span>Complete Checkout & Print Bill</span>
          </RippleButton>
        </div>
      </div>

      {/* Quick Customer Add Dialog */}
      <Dialog open={customerModalOpen} onOpenChange={setCustomerModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Customer Quick Entry</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddQuickCustomer} className="space-y-3 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="quick-cust-name">Customer Full Name</Label>
              <Input
                id="quick-cust-name"
                placeholder="e.g. Ramesh Patel"
                value={newCustomerName}
                onChange={(e) => setNewCustomerName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="quick-cust-phone">Mobile Phone</Label>
              <Input
                id="quick-cust-phone"
                placeholder="Mobile Phone (10 digits)"
                value={newCustomerPhone}
                onChange={(e) => setNewCustomerPhone(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCustomerModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save & Select</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Printable Invoice Dialog */}
      <Dialog open={checkoutModalOpen} onOpenChange={setCheckoutModalOpen}>
        <DialogContent className="max-w-2xl">
          {completedInvoice && (
            <div id="printable-invoice" className="p-2 space-y-4 text-slate-800 bg-white">
              <div className="text-center pb-3 border-b border-slate-200">
                <h2 className="text-xl font-extrabold text-slate-900 uppercase tracking-tight">
                  NexMobile Technologies
                </h2>
                <p className="text-xs text-slate-500">
                  Shop 104-106, High Street Mall, MG Road, Pune | GSTIN: 27AABCM9182P1ZR
                </p>
                <p className="text-xs text-slate-500">Phone: +91 98765 43210</p>
              </div>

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

              <div className="pt-4 text-center border-t border-dashed border-slate-300">
                <div className="h-10 mx-auto w-48 bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-700 font-mono tracking-widest text-[11px] rounded">
                  *{completedInvoice.invoice_no}*
                </div>
                <p className="text-[10px] text-slate-400 mt-2">
                  Goods once sold with registered IMEI carry 1-year brand warranty. Thank you for your business!
                </p>
              </div>

              <div className="pt-2 flex justify-end gap-2 no-print">
                <RippleButton onClick={() => window.print()}>
                  <Printer size={16} />
                  <span>Print Thermal / A4 Receipt</span>
                </RippleButton>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PosBillingPage;
