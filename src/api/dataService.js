import { getMockDB, saveMockDB, resetMockDB } from './mockData';

// Image catalog helper based on product names / categories
export const getProductImage = (name = '') => {
  const n = name.toLowerCase();
  if (n.includes('iphone') || (n.includes('apple') && n.includes('pro'))) {
    return 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&auto=format&fit=crop&q=60';
  }
  if (n.includes('s24') || n.includes('s25') || n.includes('galaxy') || n.includes('samsung')) {
    return 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=500&auto=format&fit=crop&q=60';
  }
  if (n.includes('oneplus') && (n.includes('13') || n.includes('phone') || n.includes('5g'))) {
    return 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&auto=format&fit=crop&q=60';
  }
  if (n.includes('airpods') || (n.includes('apple') && n.includes('audio'))) {
    return 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=500&auto=format&fit=crop&q=60';
  }
  if (n.includes('buds') || n.includes('tws') || n.includes('earphone')) {
    return 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&auto=format&fit=crop&q=60';
  }
  if (n.includes('charger') || n.includes('adapter') || n.includes('20w') || n.includes('usb')) {
    return 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=500&auto=format&fit=crop&q=60';
  }
  if (n.includes('case') || n.includes('cover') || n.includes('protection')) {
    return 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=500&auto=format&fit=crop&q=60';
  }
  if (n.includes('watch') || n.includes('colorfit') || n.includes('wearable')) {
    return 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=500&auto=format&fit=crop&q=60';
  }
  if (n.includes('jio') || n.includes('feature')) {
    return 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=500&auto=format&fit=crop&q=60';
  }
  return 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&auto=format&fit=crop&q=60';
};

export const dataService = {
  // --- 1. PRODUCTS ---
  async getProducts() {
    const db = getMockDB();
    return db.products || [];
  },

  async addProduct(product) {
    const db = getMockDB();
    const newProduct = {
      product_id: Date.now(),
      ...product,
      current_stock: Number(product.current_stock || 0),
      min_stock_alert: Number(product.min_stock_alert || 3),
      mrp: Number(product.mrp || product.sale_rate || 0),
      sale_rate: Number(product.sale_rate || 0),
      purchase_rate: Number(product.purchase_rate || 0),
      image: product.image || getProductImage(product.product_name),
    };
    db.products.unshift(newProduct);
    saveMockDB(db);
    return newProduct;
  },

  async updateProduct(id, productData) {
    const db = getMockDB();
    db.products = db.products.map((p) =>
      p.product_id === id ? { ...p, ...productData } : p
    );
    saveMockDB(db);
    return true;
  },

  async deleteProduct(id) {
    const db = getMockDB();
    db.products = db.products.filter((p) => p.product_id !== id);
    saveMockDB(db);
    return true;
  },

  // --- 2. CATEGORIES ---
  async getCategories() {
    const db = getMockDB();
    return db.categories || [];
  },

  async addCategory(cat) {
    const db = getMockDB();
    const newCat = { category_id: Date.now(), ...cat, is_active: true };
    db.categories.push(newCat);
    saveMockDB(db);
    return newCat;
  },

  // --- 3. BRANDS ---
  async getBrands() {
    const db = getMockDB();
    return db.brands || [];
  },

  async addBrand(brand) {
    const db = getMockDB();
    const newBrand = {
      brand_id: Date.now(),
      ...brand,
      is_active: true,
      created_at: new Date().toISOString().split('T')[0],
    };
    db.brands.push(newBrand);
    saveMockDB(db);
    return newBrand;
  },

  // --- 4. CUSTOMERS ---
  async getCustomers() {
    const db = getMockDB();
    return (db.customers || []).map((c) => ({
      ...c,
      name: c.name || c.customer_name || 'Customer',
      customer_name: c.customer_name || c.name || 'Customer',
      phone: c.phone || c.mobile || '',
      mobile: c.mobile || c.phone || '',
    }));
  },

  async addCustomer(cust) {
    const db = getMockDB();
    const name = cust.name || cust.customer_name || 'Customer';
    const phone = cust.phone || cust.mobile || '';
    const newCust = {
      customer_id: Date.now(),
      ...cust,
      name,
      customer_name: name,
      phone,
      mobile: phone,
      credit_limit: Number(cust.credit_limit || 0),
      balance: Number(cust.balance || 0),
      loyalty_points: Number(cust.loyalty_points ?? 100),
    };
    db.customers.push(newCust);
    saveMockDB(db);
    return newCust;
  },

  // --- 5. SUPPLIERS ---
  async getSuppliers() {
    const db = getMockDB();
    return (db.suppliers || []).map((s) => ({
      ...s,
      phone: s.phone || s.mobile || '',
      mobile: s.mobile || s.phone || '',
    }));
  },

  async addSupplier(sup) {
    const db = getMockDB();
    const phone = sup.phone || sup.mobile || '';
    const newSup = {
      supplier_id: Date.now(),
      ...sup,
      phone,
      mobile: phone,
      balance: Number(sup.balance || 0),
    };
    db.suppliers.push(newSup);
    saveMockDB(db);
    return newSup;
  },

  // --- 6. SALES INVOICES ---
  async getSalesInvoices() {
    const db = getMockDB();
    return db.salesInvoices || [];
  },

  async createSalesInvoice(invoice) {
    const db = getMockDB();
    const invNo = `INV-2026-${String((db.salesInvoices?.length || 0) + 1).padStart(3, '0')}`;
    const today = new Date().toISOString().split('T')[0];

    const newInv = {
      invoice_id: Date.now(),
      invoice_no: invNo,
      invoice_date: today,
      ...invoice,
      status: 'POSTED',
    };
    db.salesInvoices.unshift(newInv);

    // Update product stock and IMEI statuses locally
    if (Array.isArray(invoice.items)) {
      invoice.items.forEach((item) => {
        const qty = Number(item.quantity || 1);
        db.products = db.products.map((p) =>
          p.product_id === item.product_id
            ? { ...p, current_stock: Math.max(0, Number(p.current_stock || 0) - qty) }
            : p
        );
        if (item.imei1) {
          db.imeiInventory = db.imeiInventory.map((imei) =>
            imei.imei1 === item.imei1
              ? {
                  ...imei,
                  status: 'SOLD',
                  sold_date: today,
                  invoice_no: invNo,
                  customer_name: invoice.customer_name || 'Walk-in Retail Customer',
                }
              : imei
          );
        }
      });
    }

    // Update cash register if paid via Cash
    const netAmt = Number(invoice.net_amount || 0);
    if (invoice.payment_mode?.toLowerCase() === 'cash' && db.cashRegister) {
      db.cashRegister.cash_in = Number(db.cashRegister.cash_in || 0) + netAmt;
      db.cashRegister.closing_balance =
        Number(db.cashRegister.opening_balance || 0) +
        db.cashRegister.cash_in -
        Number(db.cashRegister.cash_out || 0);
    }

    // Add entry to Day Book
    db.dayBook.unshift({
      id: Date.now() + 1,
      timestamp:
        new Date().toLocaleDateString('en-GB') +
        ' ' +
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'RECEIPT',
      voucher_type: 'Sales Invoice',
      ref_no: invNo,
      party_name: invoice.customer_name || 'Walk-in Retail Customer',
      debit: netAmt,
      credit: 0,
      mode: invoice.payment_mode || 'Cash',
      narration: `Sale invoice ${invNo}`,
    });

    saveMockDB(db);
    return newInv;
  },

  // --- 7. PURCHASES ---
  async getPurchases() {
    const db = getMockDB();
    return db.purchases || [];
  },

  async addPurchase(pur) {
    const db = getMockDB();
    const newPur = {
      purchase_id: Date.now(),
      bill_no: `PUR-2026-${String(db.purchases.length + 103).padStart(3, '0')}`,
      bill_date: new Date().toISOString().split('T')[0],
      ...pur,
      status: 'RECEIVED',
    };
    db.purchases.unshift(newPur);
    saveMockDB(db);
    return newPur;
  },

  // --- 8. IMEI INVENTORY TRACKING ---
  async getImeis() {
    const db = getMockDB();
    return db.imeiInventory || [];
  },

  async addImei(imeiData) {
    const db = getMockDB();
    const newImei = {
      imei_id: Date.now(),
      ...imeiData,
      status: 'IN_STOCK',
      inward_date: new Date().toISOString().split('T')[0],
    };
    db.imeiInventory.unshift(newImei);
    saveMockDB(db);
    return newImei;
  },

  async updateImei(id, updates) {
    const db = getMockDB();
    db.imeiInventory = db.imeiInventory.map((i) =>
      i.imei_id === id ? { ...i, ...updates } : i
    );
    saveMockDB(db);
    return true;
  },

  // --- 9. EXPENSES ---
  async getExpenses() {
    const db = getMockDB();
    return db.expenses || [];
  },

  async addExpense(exp) {
    const db = getMockDB();
    const amount = Number(exp.amount || 0);
    const newExp = {
      expense_id: Date.now(),
      expense_date: new Date().toISOString().split('T')[0],
      ...exp,
      amount,
    };
    db.expenses.unshift(newExp);

    if (exp.payment_mode?.toLowerCase() === 'cash' && db.cashRegister) {
      db.cashRegister.cash_out = Number(db.cashRegister.cash_out || 0) + amount;
      db.cashRegister.closing_balance =
        Number(db.cashRegister.opening_balance || 0) +
        Number(db.cashRegister.cash_in || 0) -
        db.cashRegister.cash_out;
    }

    db.dayBook.unshift({
      id: Date.now() + 1,
      timestamp:
        new Date().toLocaleDateString('en-GB') +
        ' ' +
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'PAYMENT',
      voucher_type: 'Expense Voucher',
      ref_no: exp.bill_no || `EXP-${Date.now().toString().slice(-4)}`,
      party_name: exp.paid_to || 'General Expense',
      debit: 0,
      credit: amount,
      mode: exp.payment_mode || 'Cash',
      narration: exp.notes || exp.category || 'Store expense',
    });

    saveMockDB(db);
    return newExp;
  },

  // --- 10. CASH REGISTER & BOOK ---
  async getCashRegister() {
    const db = getMockDB();
    return db.cashRegister;
  },

  async updateCashRegister(data) {
    const db = getMockDB();
    db.cashRegister = { ...db.cashRegister, ...data };
    saveMockDB(db);
    return db.cashRegister;
  },

  // --- 11. BANK ACCOUNTS & REGISTER ---
  async getBankAccounts() {
    const db = getMockDB();
    return db.bankAccounts || [];
  },

  async addBankAccount(acc) {
    const db = getMockDB();
    const newAcc = { account_id: Date.now(), ...acc, is_primary: false };
    db.bankAccounts.push(newAcc);
    saveMockDB(db);
    return newAcc;
  },

  // --- 12. DAY BOOK ---
  async getDayBook() {
    const db = getMockDB();
    return db.dayBook || [];
  },

  async addDayBookEntry(entry) {
    const db = getMockDB();
    const newEntry = {
      id: Date.now(),
      timestamp:
        new Date().toLocaleDateString('en-GB') +
        ' ' +
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ...entry,
    };
    db.dayBook.unshift(newEntry);
    saveMockDB(db);
    return newEntry;
  },

  // --- 13. VOUCHERS ---
  async getVouchers() {
    const db = getMockDB();
    return db.vouchers || [];
  },

  async addVoucher(voucher) {
    const db = getMockDB();
    const prefix = voucher.voucher_type === 'PAYMENT' ? 'PV-2026-' : 'RV-2026-';
    const newVoucher = {
      voucher_id: Date.now(),
      voucher_no: `${prefix}${String(db.vouchers.length + 42).padStart(3, '0')}`,
      voucher_date: new Date().toISOString().split('T')[0],
      ...voucher,
    };
    db.vouchers.unshift(newVoucher);
    saveMockDB(db);
    return newVoucher;
  },

  // --- 14. SALES ORDERS & RETURNS ---
  async getSalesOrders() {
    const db = getMockDB();
    return db.salesOrders || [];
  },

  async addSalesOrder(order) {
    const db = getMockDB();
    const newOrder = {
      order_id: Date.now(),
      order_no: `SO-2026-${String(db.salesOrders.length + 90).padStart(3, '0')}`,
      order_date: new Date().toISOString().split('T')[0],
      ...order,
      status: 'CONFIRMED',
    };
    db.salesOrders.unshift(newOrder);
    saveMockDB(db);
    return newOrder;
  },

  async getSalesReturns() {
    const db = getMockDB();
    return db.salesReturns || [];
  },

  async addSalesReturn(returnData) {
    const db = getMockDB();
    const newReturn = {
      return_id: Date.now(),
      return_no: `SR-2026-${String(db.salesReturns.length + 5).padStart(3, '0')}`,
      return_date: new Date().toISOString().split('T')[0],
      ...returnData,
      status: 'PROCESSED',
    };
    db.salesReturns.unshift(newReturn);
    saveMockDB(db);
    return newReturn;
  },

  // --- 15. STOCK ADJUSTMENTS ---
  async getStockAdjustments() {
    const db = getMockDB();
    return db.stockAdjustments || [];
  },

  async addStockAdjustment(adj) {
    const db = getMockDB();
    const newAdj = {
      adj_id: Date.now(),
      adj_date: new Date().toISOString().split('T')[0],
      ...adj,
    };
    db.stockAdjustments.unshift(newAdj);
    saveMockDB(db);
    return newAdj;
  },

  // --- 16. SERVICE JOB CARDS ---
  async getServiceJobCards() {
    const db = getMockDB();
    return db.serviceJobCards || [];
  },

  // --- 17. TAX RATES & STORE SETTINGS ---
  async getTaxRates() {
    const db = getMockDB();
    return db.taxRates || [];
  },

  async getStoreSettings() {
    const db = getMockDB();
    return db.storeSettings;
  },

  async updateStoreSettings(settings) {
    const db = getMockDB();
    db.storeSettings = { ...db.storeSettings, ...settings };
    saveMockDB(db);
    return db.storeSettings;
  },

  // --- 18. LOCAL DATABASE RESET ---
  async resetDemoData() {
    return resetMockDB();
  },
};
