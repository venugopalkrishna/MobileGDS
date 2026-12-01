import axiosClient from './axiosClient';
import { getMockDB, saveMockDB } from './mockData';

// Image catalog helper based on product names / categories
export const getProductImage = (name = '', catName = '') => {
  const n = name.toLowerCase();
  if (n.includes('iphone') || n.includes('apple') && n.includes('pro')) {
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
  // ================= Direct API Endpoints (.NET 9 Minimal API) =================
  async getTableData(table, { page = 1, pageSize = 1000, orderBy, columns } = {}) {
    try {
      const res = await axiosClient.get(`/api/data/${table}`, {
        params: { page, pageSize, orderBy, columns },
      });
      return res.data;
    } catch (err) {
      console.warn(`GET /api/data/${table} returned error:`, err.message);
      return null;
    }
  },

  async getTableDataWhere(table, filters = [], { logic = 'and', page = 1, pageSize = 1000, orderBy, columns } = {}) {
    try {
      const res = await axiosClient.get(`/api/data/${table}/where`, {
        params: { where: filters, logic, page, pageSize, orderBy, columns },
      });
      return res.data;
    } catch (err) {
      console.warn(`GET /api/data/${table}/where returned error:`, err.message);
      return null;
    }
  },

  async getRecordById(schema, table, id) {
    try {
      const res = await axiosClient.get(`/api/${schema}/${table}/${id}`);
      return res.data;
    } catch (err) {
      console.warn(`GET /api/${schema}/${table}/${id} returned error:`, err.message);
      return null;
    }
  },

  async createRecord(schema, table, data) {
    try {
      const res = await axiosClient.post(`/api/${schema}/${table}`, data);
      return res.data;
    } catch (err) {
      console.warn(`POST /api/${schema}/${table} returned error:`, err.message);
      return null;
    }
  },

  async updateRecord(schema, table, id, data) {
    try {
      const res = await axiosClient.put(`/api/${schema}/${table}/${id}`, data);
      return res.data;
    } catch (err) {
      console.warn(`PUT /api/${schema}/${table}/${id} returned error:`, err.message);
      return null;
    }
  },

  async deleteRecord(schema, table, id) {
    try {
      const res = await axiosClient.delete(`/api/${schema}/${table}/${id}`);
      return res.data;
    } catch (err) {
      console.warn(`DELETE /api/${schema}/${table}/${id} returned error:`, err.message);
      return null;
    }
  },

  // ================= DYNAMIC BUSINESS MODULE APIS =================

  // --- 1. PRODUCTS (mst.products + mst.product_variants + inv.inventory_serials + inv.stock_non_serial) ---
  async getProducts() {
    try {
      const [prodRes, variantRes, serialRes, stockRes, catRes, brandRes] = await Promise.all([
        this.getTableData('mst.products'),
        this.getTableData('mst.product_variants'),
        this.getTableData('inv.inventory_serials'),
        this.getTableData('inv.stock_non_serial'),
        this.getTableData('mst.categories'),
        this.getTableData('mst.brands'),
      ]);

      if (prodRes && prodRes.data && prodRes.data.length > 0) {
        const variants = variantRes?.data || [];
        const serials = serialRes?.data || [];
        const nonSerials = stockRes?.data || [];
        const categories = catRes?.data || [];
        const brands = brandRes?.data || [];

        return prodRes.data.map((p) => {
          // Find matching variant (first active or matching product_id)
          const v = variants.find((item) => item.product_id === p.product_id) || {};
          const cat = categories.find((c) => c.category_id === p.category_id);
          const brand = brands.find((b) => b.brand_id === p.brand_id);

          // Calculate current stock dynamically
          let stock = 0;
          if (p.is_serial_tracked) {
            stock = serials.filter(
              (s) => (s.variant_id === v.variant_id || s.variant_id === p.product_id) && s.status === 'IN_STOCK'
            ).length;
          } else {
            const ns = nonSerials.find((s) => s.variant_id === v.variant_id);
            stock = ns ? Number(ns.qty_on_hand || 0) : 15;
          }

          const saleRate = Number(v.sale_price || v.mrp || 0);
          const mrp = Number(v.mrp || v.sale_price || saleRate);
          const purchaseRate = Number(v.last_purchase_price || 0);

          return {
            product_id: p.product_id,
            variant_id: v.variant_id,
            product_name: p.product_name,
            category_id: p.category_id,
            category_name: cat ? cat.category_name : 'Accessories',
            brand_id: p.brand_id,
            brand_name: brand ? brand.brand_name : '',
            model_number: v.sku || p.hsn_code || 'MOD-01',
            mrp: mrp > 0 ? mrp : saleRate,
            sale_rate: saleRate > 0 ? saleRate : 1000,
            purchase_rate: purchaseRate,
            current_stock: stock,
            min_stock_alert: v.reorder_level || 3,
            is_serial_tracked: !!p.is_serial_tracked,
            color: v.color || '',
            storage: v.storage || '',
            ram: v.ram || '',
            tax_rate: 18,
            image: getProductImage(p.product_name, cat?.category_name),
            status: stock > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK',
            hsn_code: p.hsn_code || '',
            is_active: p.is_active !== false,
          };
        });
      }
    } catch (e) {
      console.warn('Live getProducts error, falling back to local dataset:', e);
    }

    const db = getMockDB();
    return db.products;
  },

  async addProduct(product) {
    try {
      const prodRes = await this.createRecord('mst', 'products', {
        category_id: product.category_id || 1,
        brand_id: product.brand_id || 1,
        product_name: product.product_name,
        product_type: product.is_serial_tracked ? 'MOBILE' : 'ACCESSORY',
        is_serial_tracked: !!product.is_serial_tracked,
        hsn_code: product.hsn_code || '85171300',
        tax_rate_id: 4,
        warranty_months: product.warranty_months || 12,
        is_active: true,
      });

      if (prodRes && prodRes.id) {
        // Create variant
        await this.createRecord('mst', 'product_variants', {
          product_id: prodRes.id,
          sku: product.model_number || `${product.product_name.slice(0, 4).toUpperCase()}-V1`,
          color: product.color || 'Standard',
          ram: product.ram || '',
          storage: product.storage || '',
          unit_id: 1,
          mrp: Number(product.mrp || product.sale_rate || 0),
          sale_price: Number(product.sale_rate || 0),
          min_sale_price: Number(product.sale_rate || 0) * 0.95,
          last_purchase_price: Number(product.purchase_rate || 0),
          reorder_level: Number(product.min_stock_alert || 3),
          is_active: true,
        });
      }
    } catch (e) {
      console.warn('Live addProduct error:', e);
    }

    const db = getMockDB();
    const newProduct = {
      product_id: Date.now(),
      ...product,
      current_stock: Number(product.current_stock || 0),
      image: getProductImage(product.product_name),
    };
    db.products.unshift(newProduct);
    saveMockDB(db);
    return newProduct;
  },

  async updateProduct(id, productData) {
    try {
      await this.updateRecord('mst', 'products', id, {
        product_name: productData.product_name,
        category_id: productData.category_id,
        brand_id: productData.brand_id,
        hsn_code: productData.hsn_code,
        is_serial_tracked: productData.is_serial_tracked,
      });
    } catch (e) {
      console.warn('Live updateProduct error:', e);
    }

    const db = getMockDB();
    db.products = db.products.map((p) =>
      p.product_id === id ? { ...p, ...productData } : p
    );
    saveMockDB(db);
    return true;
  },

  async deleteProduct(id) {
    try {
      await this.deleteRecord('mst', 'products', id);
    } catch (e) {
      console.warn('Live deleteProduct error:', e);
    }

    const db = getMockDB();
    db.products = db.products.filter((p) => p.product_id !== id);
    saveMockDB(db);
    return true;
  },

  // --- 2. CATEGORIES (mst.categories) ---
  async getCategories() {
    try {
      const res = await this.getTableData('mst.categories');
      if (res && res.data && res.data.length > 0) return res.data;
    } catch (e) {
      console.warn('Live getCategories error:', e);
    }
    const db = getMockDB();
    return db.categories;
  },

  async addCategory(cat) {
    try {
      await this.createRecord('mst', 'categories', {
        category_name: cat.category_name,
        is_active: true,
      });
    } catch (e) {
      console.warn('Live addCategory error:', e);
    }
    const db = getMockDB();
    const newCat = { category_id: Date.now(), ...cat, is_active: true };
    db.categories.push(newCat);
    saveMockDB(db);
    return newCat;
  },

  // --- 3. BRANDS (mst.brands) ---
  async getBrands() {
    try {
      const res = await this.getTableData('mst.brands');
      if (res && res.data && res.data.length > 0) return res.data;
    } catch (e) {
      console.warn('Live getBrands error:', e);
    }
    const db = getMockDB();
    return db.brands;
  },

  async addBrand(brand) {
    try {
      await this.createRecord('mst', 'brands', {
        brand_name: brand.brand_name,
        is_active: true,
      });
    } catch (e) {
      console.warn('Live addBrand error:', e);
    }
    const db = getMockDB();
    const newBrand = { brand_id: Date.now(), ...brand, is_active: true };
    db.brands.push(newBrand);
    saveMockDB(db);
    return newBrand;
  },

  // --- 4. CUSTOMERS (mst.customers) ---
  async getCustomers() {
    try {
      const res = await this.getTableData('mst.customers');
      if (res && res.data && res.data.length > 0) {
        return res.data.map((c) => ({
          customer_id: c.customer_id,
          id: c.customer_id,
          name: c.customer_name,
          customer_name: c.customer_name,
          phone: c.mobile || '9000000000',
          mobile: c.mobile || '9000000000',
          email: c.email || '',
          gstin: c.gstin || '',
          city: c.city || 'Mumbai',
          credit_limit: Number(c.credit_limit || 25000),
          balance: Number(c.opening_balance || 0),
          loyalty_points: 100,
          is_walk_in: !!c.is_walk_in,
          is_active: c.is_active !== false,
        }));
      }
    } catch (e) {
      console.warn('Live getCustomers error:', e);
    }
    const db = getMockDB();
    return db.customers;
  },

  async addCustomer(cust) {
    try {
      await this.createRecord('mst', 'customers', {
        customer_code: `CUST-${Date.now().toString().slice(-4)}`,
        customer_name: cust.customer_name,
        mobile: cust.mobile || '',
        email: cust.email || '',
        city: cust.city || 'Mumbai',
        credit_limit: Number(cust.credit_limit || 20000),
        opening_balance: 0,
        is_walk_in: !!cust.is_walk_in,
        is_active: true,
      });
    } catch (e) {
      console.warn('Live addCustomer error:', e);
    }
    const db = getMockDB();
    const newCust = {
      customer_id: Date.now(),
      ...cust,
      balance: 0,
      loyalty_points: 100,
    };
    db.customers.push(newCust);
    saveMockDB(db);
    return newCust;
  },

  // --- 5. SUPPLIERS (mst.suppliers) ---
  async getSuppliers() {
    try {
      const res = await this.getTableData('mst.suppliers');
      if (res && res.data && res.data.length > 0) {
        return res.data.map((s) => ({
          supplier_id: s.supplier_id,
          id: s.supplier_id,
          supplier_name: s.supplier_name,
          contact_person: s.contact_person || '',
          phone: s.mobile || '',
          mobile: s.mobile || '',
          email: s.email || '',
          gstin: s.gstin || '',
          city: s.city || 'Mumbai',
          balance: Number(s.opening_balance || 0),
          is_active: s.is_active !== false,
        }));
      }
    } catch (e) {
      console.warn('Live getSuppliers error:', e);
    }
    const db = getMockDB();
    return db.suppliers;
  },

  async addSupplier(sup) {
    try {
      await this.createRecord('mst', 'suppliers', {
        supplier_code: `SUP-${Date.now().toString().slice(-4)}`,
        supplier_name: sup.supplier_name,
        contact_person: sup.contact_person || '',
        mobile: sup.mobile || '',
        email: sup.email || '',
        gstin: sup.gstin || '',
        city: sup.city || '',
        credit_days: 30,
        opening_balance: 0,
        is_active: true,
      });
    } catch (e) {
      console.warn('Live addSupplier error:', e);
    }
    const db = getMockDB();
    const newSup = { supplier_id: Date.now(), ...sup, balance: 0 };
    db.suppliers.push(newSup);
    saveMockDB(db);
    return newSup;
  },

  // --- 6. SALES INVOICES (sal.sales_invoices) ---
  async getSalesInvoices() {
    try {
      const res = await this.getTableData('sal.sales_invoices', { orderBy: 'invoice_date DESC' });
      if (res && res.data && res.data.length > 0) {
        return res.data.map((inv) => ({
          invoice_id: inv.sales_id,
          invoice_no: inv.invoice_no,
          invoice_date: inv.invoice_date ? inv.invoice_date.split('T')[0] : '2026-11-30',
          customer_id: inv.customer_id,
          customer_name: inv.billing_name || 'Walk-in Customer',
          customer_phone: inv.billing_mobile || '9000000000',
          items_count: 1,
          total_amount: Number(inv.sub_total || inv.net_amount || 0),
          sub_total: Number(inv.taxable_amt || inv.sub_total || inv.net_amount || 0),
          tax_amount: Number(inv.cgst_amt || 0) + Number(inv.sgst_amt || 0) + Number(inv.igst_amt || 0),
          discount_amount: Number(inv.discount_amt || 0),
          net_amount: Number(inv.net_amount || 0),
          payment_mode: inv.sales_type === 'CASH' ? 'Cash' : 'UPI',
          status: inv.status || 'POSTED',
        }));
      }
    } catch (e) {
      console.warn('Live getSalesInvoices error:', e);
    }
    const db = getMockDB();
    return db.salesInvoices;
  },

  async createSalesInvoice(invoice) {
    const netAmt = Number(invoice.net_amount || 0);
    const taxableAmt = Number((netAmt / 1.18).toFixed(2));
    const taxAmt = Number((netAmt - taxableAmt).toFixed(2));
    const halfTax = Number((taxAmt / 2).toFixed(2));
    const invNo = `INV-2026-${Date.now().toString().slice(-4)}`;

    try {
      const createRes = await this.createRecord('sal', 'sales_invoices', {
        invoice_no: invNo,
        branch_id: 1,
        financial_year_id: 1,
        location_id: 1,
        invoice_date: new Date().toISOString(),
        customer_id: invoice.customer_id || 1,
        billing_name: invoice.customer_name || 'Walk-in Retail Customer',
        billing_mobile: invoice.customer_phone || '9000000000',
        sales_type: 'RETAIL',
        sub_total: netAmt,
        discount_amt: Number(invoice.discount_amount || 0),
        taxable_amt: taxableAmt,
        cgst_amt: halfTax,
        sgst_amt: halfTax,
        igst_amt: 0.00,
        net_amount: netAmt,
        paid_amount: netAmt,
        payment_status: 'PAID',
        status: 'POSTED',
      });

      if (createRes && createRes.id) {
        // Record payment
        const modeMap = { cash: 1, upi: 2, card: 3, credit: 5 };
        const modeId = modeMap[invoice.payment_mode?.toLowerCase()] || 2;
        await this.createRecord('sal', 'sales_payments', {
          sales_id: createRes.id,
          mode_id: modeId,
          payment_date: new Date().toISOString(),
          amount: netAmt,
          reference_no: `PAY-${Date.now().toString().slice(-6)}`,
          status: 'RECEIVED',
        });

        // Record in cash book if Cash
        if (invoice.payment_mode?.toLowerCase() === 'cash') {
          await this.createRecord('acc', 'cash_book', {
            branch_id: 1,
            mode_id: 1,
            direction: 'IN',
            amount: netAmt,
            ref_type: 'SALE',
            ref_table: 'sal.sales_invoices',
            ref_id: createRes.id,
            narration: `Counter cash sale ${invNo}`,
          });
        }
      }
    } catch (e) {
      console.warn('Live createSalesInvoice error:', e);
    }

    // Keep local sync
    const db = getMockDB();
    const newInv = {
      invoice_id: Date.now(),
      invoice_no: invNo,
      invoice_date: new Date().toISOString().split('T')[0],
      ...invoice,
      status: 'POSTED',
    };
    db.salesInvoices.unshift(newInv);
    saveMockDB(db);
    return newInv;
  },

  // --- 7. PURCHASES (pur.purchase_invoices) ---
  async getPurchases() {
    try {
      const [purRes, supRes] = await Promise.all([
        this.getTableData('pur.purchase_invoices', { orderBy: 'purchase_date DESC' }),
        this.getTableData('mst.suppliers'),
      ]);

      if (purRes && purRes.data && purRes.data.length > 0) {
        const suppliers = supRes?.data || [];
        return purRes.data.map((p) => {
          const sup = suppliers.find((s) => s.supplier_id === p.supplier_id);
          return {
            purchase_id: p.purchase_id,
            bill_no: p.purchase_no,
            bill_date: p.purchase_date,
            supplier_id: p.supplier_id,
            supplier_name: sup ? sup.supplier_name : 'Authorized Supplier',
            supplier_bill_no: p.supplier_invoice_no || `INV-${p.purchase_no}`,
            net_amount: Number(p.net_amount || 0),
            status: p.status || 'POSTED',
          };
        });
      }
    } catch (e) {
      console.warn('Live getPurchases error:', e);
    }
    const db = getMockDB();
    return db.purchases;
  },

  async addPurchase(pur) {
    try {
      const purNo = `PUR-2026-${Date.now().toString().slice(-4)}`;
      const netAmt = Number(pur.net_amount || 0);
      const taxable = Number((netAmt / 1.18).toFixed(2));
      const halfTax = Number(((netAmt - taxable) / 2).toFixed(2));

      await this.createRecord('pur', 'purchase_invoices', {
        purchase_no: purNo,
        branch_id: 1,
        financial_year_id: 1,
        location_id: 1,
        supplier_id: pur.supplier_id || 1,
        supplier_invoice_no: pur.supplier_bill_no || `INV-${Date.now().toString().slice(-4)}`,
        supplier_invoice_date: new Date().toISOString().split('T')[0],
        purchase_date: new Date().toISOString().split('T')[0],
        sub_total: netAmt,
        discount_amt: 0.00,
        taxable_amt: taxable,
        cgst_amt: halfTax,
        sgst_amt: halfTax,
        igst_amt: 0.00,
        net_amount: netAmt,
        paid_amount: netAmt,
        payment_status: 'PAID',
        status: 'POSTED',
      });
    } catch (e) {
      console.warn('Live addPurchase error:', e);
    }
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

  // --- 8. IMEI INVENTORY TRACKING (inv.inventory_serials) ---
  async getImeis() {
    try {
      const [serialRes, variantRes, prodRes, brandRes] = await Promise.all([
        this.getTableData('inv.inventory_serials'),
        this.getTableData('mst.product_variants'),
        this.getTableData('mst.products'),
        this.getTableData('mst.brands'),
      ]);

      if (serialRes && serialRes.data && serialRes.data.length > 0) {
        const variants = variantRes?.data || [];
        const products = prodRes?.data || [];
        const brands = brandRes?.data || [];

        return serialRes.data.map((s) => {
          const v = variants.find((item) => item.variant_id === s.variant_id) || {};
          const p = products.find((prod) => prod.product_id === v.product_id) || {};
          const b = brands.find((brand) => brand.brand_id === p.brand_id);

          return {
            imei_id: s.serial_id,
            serial_id: s.serial_id,
            variant_id: s.variant_id,
            product_id: p.product_id || 1,
            product_name: p.product_name || 'Flagship Smartphone',
            brand: b ? b.brand_name : 'Premium',
            model_number: v.sku || 'MOD-01',
            imei1: s.imei1,
            imei2: s.imei2 || '',
            serial_no: s.serial_no || s.imei1,
            purchase_price: Number(s.cost_price || 0),
            sale_price: Number(v.sale_price || v.mrp || 0),
            status: s.status || 'IN_STOCK',
            inward_date: s.inward_date || '2026-11-20',
          };
        });
      }
    } catch (e) {
      console.warn('Live getImeis error:', e);
    }
    const db = getMockDB();
    return db.imeiInventory;
  },

  async addImei(imeiData) {
    try {
      await this.createRecord('inv', 'inventory_serials', {
        variant_id: imeiData.variant_id || 1,
        location_id: 1,
        imei1: imeiData.imei1,
        imei2: imeiData.imei2 || null,
        serial_no: imeiData.serial_no || imeiData.imei1,
        source_type: 'PURCHASE',
        cost_price: Number(imeiData.purchase_price || 0),
        item_condition: 'NEW',
        status: 'IN_STOCK',
        inward_date: new Date().toISOString().split('T')[0],
      });
    } catch (e) {
      console.warn('Live addImei error:', e);
    }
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
    try {
      await this.updateRecord('inv', 'inventory_serials', id, {
        status: updates.status,
      });
    } catch (e) {
      console.warn('Live updateImei error:', e);
    }
    const db = getMockDB();
    db.imeiInventory = db.imeiInventory.map((i) =>
      i.imei_id === id ? { ...i, ...updates } : i
    );
    saveMockDB(db);
    return true;
  },

  // --- 9. EXPENSES (acc.expenses + acc.expense_heads) ---
  async getExpenses() {
    try {
      const [expRes, headRes] = await Promise.all([
        this.getTableData('acc.expenses', { orderBy: 'expense_date DESC' }),
        this.getTableData('acc.expense_heads'),
      ]);

      if (expRes && expRes.data && expRes.data.length > 0) {
        const heads = headRes?.data || [];
        return expRes.data.map((e) => {
          const head = heads.find((h) => h.expense_head_id === e.expense_head_id);
          return {
            expense_id: e.expense_id,
            expense_date: e.expense_date,
            category: head ? head.head_name : 'General Expense',
            amount: Number(e.amount || 0),
            paid_to: e.paid_to || '',
            bill_no: e.reference_no || '',
            notes: e.remarks || '',
            payment_mode: e.mode_id === 1 ? 'Cash' : 'Bank',
          };
        });
      }
    } catch (e) {
      console.warn('Live getExpenses error:', e);
    }
    const db = getMockDB();
    return db.expenses;
  },

  async addExpense(exp) {
    try {
      const expRes = await this.createRecord('acc', 'expenses', {
        branch_id: 1,
        expense_head_id: exp.category_id || 1,
        expense_date: new Date().toISOString().split('T')[0],
        mode_id: exp.payment_mode?.toLowerCase() === 'cash' ? 1 : 2,
        amount: Number(exp.amount),
        paid_to: exp.paid_to || '',
        reference_no: exp.bill_no || '',
        remarks: exp.notes || '',
      });

      if (exp.payment_mode?.toLowerCase() === 'cash') {
        await this.createRecord('acc', 'cash_book', {
          branch_id: 1,
          mode_id: 1,
          direction: 'OUT',
          amount: Number(exp.amount),
          ref_type: 'EXPENSE',
          ref_table: 'acc.expenses',
          ref_id: expRes?.id || 1,
          narration: `Expense: ${exp.category || 'General'} to ${exp.paid_to}`,
        });
      }
    } catch (e) {
      console.warn('Live addExpense error:', e);
    }
    const db = getMockDB();
    const newExp = {
      expense_id: Date.now(),
      expense_date: new Date().toISOString().split('T')[0],
      ...exp,
    };
    db.expenses.unshift(newExp);
    saveMockDB(db);
    return newExp;
  },

  // --- 10. CASH REGISTER & BOOK (acc.cash_book) ---
  async getCashRegister() {
    try {
      const res = await this.getTableData('acc.cash_book');
      if (res && res.data) {
        let cashIn = 0;
        let cashOut = 0;
        res.data.forEach((entry) => {
          if (entry.direction === 'IN') {
            cashIn += Number(entry.amount || 0);
          } else if (entry.direction === 'OUT') {
            cashOut += Number(entry.amount || 0);
          }
        });
        const opening = 10000;
        return {
          opening_balance: opening,
          cash_in: cashIn,
          cash_out: cashOut,
          closing_balance: opening + cashIn - cashOut,
          drawer_status: 'OPEN',
          last_opened: 'Today, 09:30 AM',
        };
      }
    } catch (e) {
      console.warn('Live getCashRegister error:', e);
    }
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
    try {
      const firmRes = await this.getTableData('utl.firm_details');
      if (firmRes && firmRes.data && firmRes.data.length > 0) {
        const f = firmRes.data[0];
        return [
          {
            account_id: 1,
            bank_name: f.bank_name || 'HDFC Bank Ltd',
            account_no: f.bank_account_no || '50200012345678',
            ifsc: f.ifsc || 'HDFC0000123',
            branch: f.city || 'Linking Road Branch',
            current_balance: 345000,
            is_primary: true,
          },
          {
            account_id: 2,
            bank_name: 'ICICI Bank Current',
            account_no: '001205018899',
            ifsc: 'ICIC0000012',
            branch: 'Bandra West Branch',
            current_balance: 182000,
            is_primary: false,
          },
        ];
      }
    } catch (e) {
      console.warn('Live getBankAccounts error:', e);
    }
    const db = getMockDB();
    return db.bankAccounts;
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
    try {
      const [cashRes, invRes, expRes] = await Promise.all([
        this.getTableData('acc.cash_book'),
        this.getTableData('sal.sales_invoices'),
        this.getTableData('acc.expenses'),
      ]);

      const entries = [];

      // Sales Invoices as DayBook Receipts
      if (invRes && invRes.data) {
        invRes.data.forEach((inv) => {
          entries.push({
            id: `inv-${inv.sales_id}`,
            timestamp: inv.invoice_date ? inv.invoice_date.split('T')[0] : '2026-11-30',
            type: 'RECEIPT',
            voucher_type: 'Sales Invoice',
            ref_no: inv.invoice_no,
            party_name: inv.billing_name || 'Walk-in Customer',
            debit: Number(inv.net_amount || 0),
            credit: 0,
            mode: inv.sales_type === 'CASH' ? 'Cash' : 'UPI',
            narration: `Sale invoice ${inv.invoice_no}`,
          });
        });
      }

      // Expenses as DayBook Payments
      if (expRes && expRes.data) {
        expRes.data.forEach((exp) => {
          entries.push({
            id: `exp-${exp.expense_id}`,
            timestamp: exp.expense_date,
            type: 'PAYMENT',
            voucher_type: 'Expense Voucher',
            ref_no: exp.reference_no || `EXP-${exp.expense_id}`,
            party_name: exp.paid_to || 'General Expense',
            debit: 0,
            credit: Number(exp.amount || 0),
            mode: exp.mode_id === 1 ? 'Cash' : 'Bank',
            narration: exp.remarks || 'Store expense',
          });
        });
      }

      if (entries.length > 0) {
        return entries;
      }
    } catch (e) {
      console.warn('Live getDayBook error:', e);
    }

    const db = getMockDB();
    return db.dayBook;
  },

  async addDayBookEntry(entry) {
    const db = getMockDB();
    const newEntry = {
      id: Date.now(),
      timestamp: new Date().toLocaleDateString('en-GB') + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ...entry,
    };
    db.dayBook.unshift(newEntry);
    saveMockDB(db);
    return newEntry;
  },

  // --- 13. VOUCHERS ---
  async getVouchers() {
    try {
      const [payRes, expRes] = await Promise.all([
        this.getTableData('sal.sales_payments'),
        this.getTableData('acc.expenses'),
      ]);

      const vouchers = [];

      if (payRes && payRes.data) {
        payRes.data.forEach((p) => {
          vouchers.push({
            voucher_id: p.sales_payment_id,
            voucher_no: p.reference_no || `RV-2026-${p.sales_payment_id}`,
            voucher_date: p.payment_date?.split('T')[0] || '2026-11-30',
            voucher_type: 'RECEIPT',
            party_name: 'Customer Payment',
            amount: Number(p.amount || 0),
            payment_mode: p.mode_id === 1 ? 'Cash' : 'UPI',
            notes: `Receipt against invoice #${p.sales_id}`,
          });
        });
      }

      if (expRes && expRes.data) {
        expRes.data.forEach((e) => {
          vouchers.push({
            voucher_id: e.expense_id + 1000,
            voucher_no: e.reference_no || `PV-2026-${e.expense_id}`,
            voucher_date: e.expense_date,
            voucher_type: 'PAYMENT',
            party_name: e.paid_to || 'Vendor',
            amount: Number(e.amount || 0),
            payment_mode: e.mode_id === 1 ? 'Cash' : 'Bank',
            notes: e.remarks || 'Expense payment',
          });
        });
      }

      if (vouchers.length > 0) return vouchers;
    } catch (e) {
      console.warn('Live getVouchers error:', e);
    }

    const db = getMockDB();
    return db.vouchers;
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
    return db.salesOrders;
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
    try {
      const res = await this.getTableData('sal.sales_returns');
      if (res && res.data && res.data.length > 0) return res.data;
    } catch (e) {
      console.warn('Live getSalesReturns error:', e);
    }
    const db = getMockDB();
    return db.salesReturns;
  },

  async addSalesReturn(returnData) {
    try {
      await this.createRecord('sal', 'sales_returns', returnData);
    } catch (e) {
      console.warn('Live addSalesReturn error:', e);
    }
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

  // --- 15. STOCK ADJUSTMENTS (inv.stock_adjustments) ---
  async getStockAdjustments() {
    try {
      const res = await this.getTableData('inv.stock_adjustments');
      if (res && res.data && res.data.length > 0) return res.data;
    } catch (e) {
      console.warn('Live getStockAdjustments error:', e);
    }
    const db = getMockDB();
    return db.stockAdjustments;
  },

  async addStockAdjustment(adj) {
    try {
      await this.createRecord('inv', 'stock_adjustments', {
        adjustment_no: `ADJ-${Date.now().toString().slice(-4)}`,
        branch_id: 1,
        location_id: 1,
        adjustment_date: new Date().toISOString().split('T')[0],
        adjustment_type: adj.adj_type || 'DAMAGE',
        remarks: adj.reason || '',
        status: 'POSTED',
      });
    } catch (e) {
      console.warn('Live addStockAdjustment error:', e);
    }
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

  // --- 16. SERVICE JOB CARDS (svc.service_job_cards) ---
  async getServiceJobCards() {
    try {
      const res = await this.getTableData('svc.service_job_cards');
      if (res && res.data) return res.data;
    } catch (e) {
      console.warn('Live getServiceJobCards error:', e);
    }
    return [];
  },

  // --- 17. TAX RATES & STORE SETTINGS (mst.tax_rates & utl.firm_details) ---
  async getTaxRates() {
    try {
      const res = await this.getTableData('mst.tax_rates');
      if (res && res.data && res.data.length > 0) {
        return res.data.map((t) => ({
          id: t.tax_rate_id,
          tax_rate_id: t.tax_rate_id,
          name: t.tax_name,
          tax_name: t.tax_name,
          rate: Number(t.gst_pct || 0),
          gst_pct: Number(t.gst_pct || 0),
        }));
      }
    } catch (e) {
      console.warn('Live getTaxRates error:', e);
    }
    const db = getMockDB();
    return db.taxRates;
  },

  async getStoreSettings() {
    try {
      const res = await this.getTableData('utl.firm_details');
      if (res && res.data && res.data.length > 0) {
        const f = res.data[0];
        return {
          store_name: f.firm_name || f.legal_name,
          gstin: f.gstin,
          phone: f.phone,
          email: f.email,
          address: `${f.address1 || ''}, ${f.city || ''}`,
          invoice_prefix: 'INV-2026-',
          pan: f.pan,
          bank_name: f.bank_name,
          bank_account_no: f.bank_account_no,
          ifsc: f.ifsc,
          upi_id: f.upi_id,
        };
      }
    } catch (e) {
      console.warn('Live getStoreSettings error:', e);
    }
    const db = getMockDB();
    return db.storeSettings;
  },

  async updateStoreSettings(settings) {
    try {
      await this.updateRecord('utl', 'firm_details', 1, {
        firm_name: settings.store_name,
        gstin: settings.gstin,
        phone: settings.phone,
        email: settings.email,
        address1: settings.address,
      });
    } catch (e) {
      console.warn('Live updateStoreSettings error:', e);
    }
    const db = getMockDB();
    db.storeSettings = { ...db.storeSettings, ...settings };
    saveMockDB(db);
    return db.storeSettings;
  },
};
