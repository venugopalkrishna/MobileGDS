// Initial Mock Database for MobileShop ERP
// Seeded into localStorage for persistent simulation when offline or in demo mode.

export const initialMockState = {
  brands: [
    { brand_id: 1, brand_name: "Apple", logo: "https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg", is_active: true, created_at: "2026-01-10" },
    { brand_id: 2, brand_name: "Samsung", logo: "https://upload.wikimedia.org/wikipedia/commons/2/24/Samsung_Logo.svg", is_active: true, created_at: "2026-01-10" },
    { brand_id: 3, brand_name: "OnePlus", logo: "https://upload.wikimedia.org/wikipedia/commons/f/f8/OnePlus_logo.svg", is_active: true, created_at: "2026-01-11" },
    { brand_id: 4, brand_name: "Xiaomi", logo: "https://upload.wikimedia.org/wikipedia/commons/2/29/Xiaomi_logo.svg", is_active: true, created_at: "2026-01-11" },
    { brand_id: 5, brand_name: "Vivo", logo: "https://upload.wikimedia.org/wikipedia/commons/e/e5/Vivo_mobile_logo.png", is_active: true, created_at: "2026-01-12" },
    { brand_id: 6, brand_name: "Realme", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Realme_logo.svg/1200px-Realme_logo.svg.png", is_active: true, created_at: "2026-01-12" },
    { brand_id: 7, brand_name: "Motorola", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Motorola_new_logo.svg/1280px-Motorola_new_logo.svg.png", is_active: true, created_at: "2026-01-15" },
    { brand_id: 8, brand_name: "Google", logo: "https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg", is_active: true, created_at: "2026-01-15" }
  ],

  categories: [
    { category_id: 1, category_name: "Smartphones", code: "CAT-SP", icon: "Smartphone", description: "Flagship, Mid-range & Budget Smartphones", is_active: true },
    { category_id: 2, category_name: "Audio & TWS", code: "CAT-AUD", icon: "Headphones", description: "Earbuds, Headphones, Bluetooth Speakers", is_active: true },
    { category_id: 3, category_name: "Chargers & Adapters", code: "CAT-CHG", icon: "Zap", description: "Fast PD adapters, wireless charging pads & cables", is_active: true },
    { category_id: 4, category_name: "Smart Wearables", code: "CAT-WR", icon: "Watch", description: "Smartwatches, fitness bands", is_active: true },
    { category_id: 5, category_name: "Cases & Protection", code: "CAT-CASE", icon: "Shield", description: "Tempered glass, silicone and rugged back covers", is_active: true },
    { category_id: 6, category_name: "Feature Phones", code: "CAT-FP", icon: "PhoneCall", description: "Keypad and basic battery-saver phones", is_active: true }
  ],

  products: [
    {
      product_id: 1,
      category_id: 1,
      brand_id: 1,
      product_name: "iPhone 16 Pro Max",
      model_number: "A3294",
      product_type: "MOBILE",
      is_serial_tracked: true,
      tax_rate: 18,
      purchase_rate: 121000,
      mrp: 144900,
      sale_rate: 139900,
      min_stock_alert: 3,
      current_stock: 4,
      image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&auto=format&fit=crop&q=60"
    },
    {
      product_id: 2,
      category_id: 1,
      brand_id: 2,
      product_name: "Samsung Galaxy S25 Ultra",
      model_number: "SM-S928B",
      product_type: "MOBILE",
      is_serial_tracked: true,
      tax_rate: 18,
      purchase_rate: 112000,
      mrp: 134999,
      sale_rate: 129999,
      min_stock_alert: 4,
      current_stock: 6,
      image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500&auto=format&fit=crop&q=60"
    },
    {
      product_id: 3,
      category_id: 1,
      brand_id: 3,
      product_name: "OnePlus 13 5G",
      model_number: "CPH2609",
      product_type: "MOBILE",
      is_serial_tracked: true,
      tax_rate: 18,
      purchase_rate: 59000,
      mrp: 69999,
      sale_rate: 67999,
      min_stock_alert: 5,
      current_stock: 8,
      image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&auto=format&fit=crop&q=60"
    },
    {
      product_id: 4,
      category_id: 2,
      brand_id: 1,
      product_name: "Apple AirPods Pro (2nd Gen)",
      model_number: "MTJV3HN/A",
      product_type: "ACCESSORY",
      is_serial_tracked: true,
      tax_rate: 18,
      purchase_rate: 19500,
      mrp: 24900,
      sale_rate: 22900,
      min_stock_alert: 5,
      current_stock: 9,
      image: "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=500&auto=format&fit=crop&q=60"
    },
    {
      product_id: 5,
      category_id: 3,
      brand_id: 1,
      product_name: "Apple 20W USB-C Power Adapter",
      model_number: "MHJE3HN/A",
      product_type: "ACCESSORY",
      is_serial_tracked: false,
      tax_rate: 18,
      purchase_rate: 1250,
      mrp: 1900,
      sale_rate: 1750,
      min_stock_alert: 10,
      current_stock: 2, // low stock!
      image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=500&auto=format&fit=crop&q=60"
    },
    {
      product_id: 6,
      category_id: 2,
      brand_id: 3,
      product_name: "OnePlus Buds Pro 3",
      model_number: "E512A",
      product_type: "ACCESSORY",
      is_serial_tracked: true,
      tax_rate: 18,
      purchase_rate: 9400,
      mrp: 13999,
      sale_rate: 11999,
      min_stock_alert: 4,
      current_stock: 5,
      image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&auto=format&fit=crop&q=60"
    },
    {
      product_id: 7,
      category_id: 5,
      brand_id: 2,
      product_name: "Galaxy S25 Ultra Clear Case with Kickstand",
      model_number: "EF-QS928C",
      product_type: "ACCESSORY",
      is_serial_tracked: false,
      tax_rate: 18,
      purchase_rate: 1200,
      mrp: 2999,
      sale_rate: 2499,
      min_stock_alert: 6,
      current_stock: 14,
      image: "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=500&auto=format&fit=crop&q=60"
    }
  ],

  imeiInventory: [
    {
      imei_id: 1,
      product_id: 1,
      imei1: "864521063948211",
      imei2: "864521063948212",
      serial_no: "G6TJ8K9L0P",
      color: "Desert Titanium",
      storage: "256GB",
      status: "IN_STOCK", // IN_STOCK, SOLD, RETURNED, DAMAGED
      purchase_invoice_no: "PUR-2026-101",
      supplier_name: "Apple Wholesale India",
      inward_date: "2026-02-10",
      sale_invoice_no: null,
      customer_name: null,
      sold_date: null,
      warranty_expiry: "2027-02-10"
    },
    {
      imei_id: 2,
      product_id: 1,
      imei1: "864521063948213",
      imei2: "864521063948214",
      serial_no: "G6TJ8K9L1Q",
      color: "Natural Titanium",
      storage: "256GB",
      status: "IN_STOCK",
      purchase_invoice_no: "PUR-2026-101",
      supplier_name: "Apple Wholesale India",
      inward_date: "2026-02-10",
      sale_invoice_no: null,
      customer_name: null,
      sold_date: null,
      warranty_expiry: "2027-02-10"
    },
    {
      imei_id: 3,
      product_id: 2,
      imei1: "358941098452109",
      imei2: "358941098452110",
      serial_no: "R5CW10M93P",
      color: "Titanium Black",
      storage: "512GB",
      status: "SOLD",
      purchase_invoice_no: "PUR-2026-102",
      supplier_name: "Supreme Mobile Distributors",
      inward_date: "2026-02-05",
      sale_invoice_no: "INV-2026-001",
      customer_name: "Rajesh Sharma",
      sold_date: "2026-02-28",
      warranty_expiry: "2027-02-28"
    },
    {
      imei_id: 4,
      product_id: 2,
      imei1: "358941098452111",
      imei2: "358941098452112",
      serial_no: "R5CW10M94Q",
      color: "Titanium Gray",
      storage: "256GB",
      status: "IN_STOCK",
      purchase_invoice_no: "PUR-2026-102",
      supplier_name: "Supreme Mobile Distributors",
      inward_date: "2026-02-05",
      sale_invoice_no: null,
      customer_name: null,
      sold_date: null,
      warranty_expiry: "2027-02-05"
    },
    {
      imei_id: 5,
      product_id: 3,
      imei1: "869014059283415",
      imei2: "869014059283416",
      serial_no: "OP13X99201",
      color: "Midnight Black",
      storage: "256GB",
      status: "IN_STOCK",
      purchase_invoice_no: "PUR-2026-103",
      supplier_name: "OnePlus Direct Supply",
      inward_date: "2026-02-15",
      sale_invoice_no: null,
      customer_name: null,
      sold_date: null,
      warranty_expiry: "2027-02-15"
    }
  ],

  customers: [
    {
      customer_id: 1,
      name: "Rajesh Sharma",
      phone: "9876543210",
      email: "rajesh.sharma@example.com",
      address: "Flat 402, Lotus Residency, Mumbai",
      gstin: "",
      credit_limit: 50000,
      balance: 0,
      loyalty_points: 1350
    },
    {
      customer_id: 2,
      name: "Anita Verma",
      phone: "9812345678",
      email: "anita.verma@example.com",
      address: "B-12 Green Park, Pune",
      gstin: "",
      credit_limit: 30000,
      balance: 4500,
      loyalty_points: 450
    },
    {
      customer_id: 3,
      name: "Tech Innovations Solutions",
      phone: "9988776655",
      email: "accounts@techinnovations.in",
      address: "Cyber City, Phase 2, Hinjewadi, Pune",
      gstin: "27AABCT3518Q1ZV",
      credit_limit: 250000,
      balance: 18500,
      loyalty_points: 6200
    },
    {
      customer_id: 4,
      name: "Walk-in Retail Customer",
      phone: "9000000000",
      email: "walkin@mobileshop.com",
      address: "Counter Sale",
      gstin: "",
      credit_limit: 0,
      balance: 0,
      loyalty_points: 0
    }
  ],

  suppliers: [
    {
      supplier_id: 1,
      supplier_name: "Apple Wholesale India Pvt Ltd",
      contact_person: "Vikram Sengupta",
      phone: "022-68994400",
      email: "orders@applewholesalerep.in",
      gstin: "27AAACA9921D1ZT",
      address: "BKC, Bandra East, Mumbai",
      balance: 145000
    },
    {
      supplier_id: 2,
      supplier_name: "Supreme Mobile Distributors",
      contact_person: "Ramesh Jain",
      phone: "9820199482",
      email: "sales@suprememobiles.com",
      gstin: "27AAACS1234Q1Z8",
      address: "Lamington Road, Grant Road, Mumbai",
      balance: 42000
    },
    {
      supplier_id: 3,
      supplier_name: "OnePlus Direct Supply",
      contact_person: "Karan Johar",
      phone: "9833445566",
      email: "karan@oneplusdistribution.in",
      gstin: "27BBCOP9012E1Z3",
      address: "Andheri West, Mumbai",
      balance: 0
    }
  ],

  salesInvoices: [
    {
      invoice_id: 1,
      invoice_no: "INV-2026-001",
      invoice_date: "2026-02-28",
      customer_id: 1,
      customer_name: "Rajesh Sharma",
      customer_phone: "9876543210",
      sub_total: 110168.64,
      tax_amount: 19830.36,
      discount_amount: 0,
      net_amount: 129999.00,
      payment_mode: "UPI + Card",
      status: "POSTED",
      notes: "Samsung S25 Ultra sold with 1 yr manufacturer warranty",
      items: [
        {
          item_id: 1,
          product_id: 2,
          product_name: "Samsung Galaxy S25 Ultra",
          imei1: "358941098452109",
          quantity: 1,
          unit_price: 110168.64,
          tax_rate: 18,
          tax_amount: 19830.36,
          total_amount: 129999.00
        }
      ]
    },
    {
      invoice_id: 2,
      invoice_no: "INV-2026-002",
      invoice_date: "2026-02-28",
      customer_id: 2,
      customer_name: "Anita Verma",
      customer_phone: "9812345678",
      sub_total: 10168.64,
      tax_amount: 1830.36,
      discount_amount: 0,
      net_amount: 11999.00,
      payment_mode: "Cash",
      status: "POSTED",
      notes: "OnePlus Buds Pro 3 sold",
      items: [
        {
          item_id: 2,
          product_id: 6,
          product_name: "OnePlus Buds Pro 3",
          imei1: "SN-OPB3-98210",
          quantity: 1,
          unit_price: 10168.64,
          tax_rate: 18,
          tax_amount: 1830.36,
          total_amount: 11999.00
        }
      ]
    },
    {
      invoice_id: 3,
      invoice_no: "INV-2026-003",
      invoice_date: "2026-03-01",
      customer_id: 4,
      customer_name: "Walk-in Retail Customer",
      customer_phone: "9000000000",
      sub_total: 1483.05,
      tax_amount: 266.95,
      discount_amount: 0,
      net_amount: 1750.00,
      payment_mode: "Cash",
      status: "POSTED",
      notes: "Apple 20W Power adapter",
      items: [
        {
          item_id: 3,
          product_id: 5,
          product_name: "Apple 20W USB-C Power Adapter",
          imei1: "",
          quantity: 1,
          unit_price: 1483.05,
          tax_rate: 18,
          tax_amount: 266.95,
          total_amount: 1750.00
        }
      ]
    }
  ],

  salesOrders: [
    {
      order_id: 1,
      order_no: "SO-2026-089",
      order_date: "2026-03-01",
      customer_id: 3,
      customer_name: "Tech Innovations Solutions",
      expected_delivery: "2026-03-05",
      total_amount: 279800.00,
      advance_paid: 50000.00,
      balance_due: 229800.00,
      status: "CONFIRMED",
      items: [
        { product_name: "iPhone 16 Pro Max (Desert Titanium)", quantity: 2, rate: 139900.00 }
      ]
    }
  ],

  salesReturns: [
    {
      return_id: 1,
      return_no: "SR-2026-004",
      return_date: "2026-02-25",
      invoice_no: "INV-2026-092",
      customer_name: "Kishore Kumar",
      product_name: "OnePlus Buds Pro 3",
      imei: "SN-OPB3-44112",
      refund_amount: 11999.00,
      reason: "Customer exchanged for AirPods Pro 2",
      status: "PROCESSED"
    }
  ],

  purchases: [
    {
      purchase_id: 1,
      bill_no: "PUR-2026-101",
      bill_date: "2026-02-10",
      supplier_id: 1,
      supplier_name: "Apple Wholesale India Pvt Ltd",
      total_amount: 605000.00,
      paid_amount: 460000.00,
      balance_amount: 145000.00,
      status: "RECEIVED"
    },
    {
      purchase_id: 2,
      bill_no: "PUR-2026-102",
      bill_date: "2026-02-05",
      supplier_id: 2,
      supplier_name: "Supreme Mobile Distributors",
      total_amount: 448000.00,
      paid_amount: 406000.00,
      balance_amount: 42000.00,
      status: "RECEIVED"
    }
  ],

  stockAdjustments: [
    {
      adj_id: 1,
      adj_date: "2026-02-20",
      product_name: "Apple 20W USB-C Power Adapter",
      adj_type: "DEDUCT",
      quantity: 1,
      reason: "Box damaged during display demo",
      adjusted_by: "Store Manager",
      cost_impact: 1250.00
    }
  ],

  cashRegister: {
    opening_balance: 25000.00,
    cash_in: 13749.00, // Cash sales
    cash_out: 2500.00, // Cash expenses
    closing_balance: 36249.00,
    denomination: {
      d500: 60,
      d200: 25,
      d100: 12,
      d50: 1,
      d20: 0,
      d10: 0
    }
  },

  bankAccounts: [
    {
      account_id: 1,
      bank_name: "HDFC Bank Ltd",
      account_type: "Current Account",
      account_number: "50200034812349",
      ifsc: "HDFC0000123",
      branch: "MG Road, Pune",
      balance: 482500.00,
      is_primary: true
    },
    {
      account_id: 2,
      bank_name: "ICICI Bank Ltd",
      account_type: "Smart Merchant Current",
      account_number: "001205018392",
      ifsc: "ICIC0000012",
      branch: "Shivajinagar, Pune",
      balance: 195000.00,
      is_primary: false
    }
  ],

  dayBook: [
    {
      id: 1,
      timestamp: "2026-03-01 10:15 AM",
      type: "RECEIPT",
      voucher_type: "Sales Invoice",
      ref_no: "INV-2026-003",
      party_name: "Walk-in Retail Customer",
      debit: 1750.00,
      credit: 0.00,
      mode: "Cash",
      narration: "Sale of Apple 20W USB-C Power Adapter"
    },
    {
      id: 2,
      timestamp: "2026-03-01 11:30 AM",
      type: "PAYMENT",
      voucher_type: "Expense Voucher",
      ref_no: "EXP-2026-018",
      party_name: "Shree Snacks & Coffee",
      debit: 0.00,
      credit: 350.00,
      mode: "Cash",
      narration: "Tea, biscuits & client hospitality"
    },
    {
      id: 3,
      timestamp: "2026-03-01 01:20 PM",
      type: "RECEIPT",
      voucher_type: "Advance Receipt",
      ref_no: "SO-2026-089",
      party_name: "Tech Innovations Solutions",
      debit: 50000.00,
      credit: 0.00,
      mode: "HDFC Bank (NEFT)",
      narration: "Advance against SO-2026-089 for 2x iPhone 16 Pro Max"
    },
    {
      id: 4,
      timestamp: "2026-03-01 03:45 PM",
      type: "PAYMENT",
      voucher_type: "Supplier Payment",
      ref_no: "PV-2026-041",
      party_name: "Supreme Mobile Distributors",
      debit: 0.00,
      credit: 25000.00,
      mode: "ICICI Bank (RTGS)",
      narration: "Part payment towards PUR-2026-102"
    }
  ],

  vouchers: [
    {
      voucher_id: 1,
      voucher_no: "PV-2026-041",
      voucher_date: "2026-03-01",
      voucher_type: "PAYMENT",
      party_type: "SUPPLIER",
      party_name: "Supreme Mobile Distributors",
      amount: 25000.00,
      payment_mode: "Bank Transfer",
      account_name: "ICICI Bank Ltd",
      reference_no: "UTR98320194821",
      notes: "Part payment against invoice PUR-2026-102"
    },
    {
      voucher_id: 2,
      voucher_no: "RV-2026-022",
      voucher_date: "2026-03-01",
      voucher_type: "RECEIPT",
      party_type: "CUSTOMER",
      party_name: "Tech Innovations Solutions",
      amount: 50000.00,
      payment_mode: "NEFT",
      account_name: "HDFC Bank Ltd",
      reference_no: "NEFT20260301004",
      notes: "Advance booking for 2 iPhone 16 Pro Max"
    }
  ],

  expenses: [
    {
      expense_id: 1,
      expense_date: "2026-03-01",
      category: "Hospitality & Tea",
      amount: 350.00,
      payment_mode: "Cash",
      paid_to: "Shree Snacks & Coffee",
      bill_no: "SN-98",
      notes: "Office snacks & tea"
    },
    {
      expense_id: 2,
      expense_date: "2026-02-28",
      category: "Internet & Telecom",
      amount: 1499.00,
      payment_mode: "UPI",
      paid_to: "JioFiber Business",
      bill_no: "JIO-2026-02",
      notes: "Shop 300 Mbps broadband monthly bill"
    },
    {
      expense_id: 3,
      expense_date: "2026-02-27",
      category: "Store Electricity",
      amount: 6840.00,
      payment_mode: "Bank Transfer",
      paid_to: "MSEDCL Electricity Board",
      bill_no: "MSE-98214",
      notes: "Shop air conditioning & display lighting bill"
    },
    {
      expense_id: 4,
      expense_date: "2026-02-25",
      category: "Cleaning & Maintenance",
      amount: 1200.00,
      payment_mode: "Cash",
      paid_to: "Deep Clean Services",
      bill_no: "DC-019",
      notes: "Shop front glass cleaning & dusting"
    }
  ],

  taxRates: [
    { id: 1, name: "Exempted / Zero Tax", rate: 0 },
    { id: 2, name: "GST 5%", rate: 5 },
    { id: 3, name: "GST 12%", rate: 12 },
    { id: 4, name: "GST 18% (Smartphones & Electronics)", rate: 18 },
    { id: 5, name: "GST 28% (Luxury items)", rate: 28 }
  ],

  storeSettings: {
    store_name: "NexMobile Technologies & Gadgets",
    tagline: "Your Ultimate Mobile Experience Hub",
    gstin: "27AABCM9182P1ZR",
    phone: "+91 98765 43210",
    email: "contact@nexmobile.in",
    address: "Shop 104-106, High Street Mall, MG Road, Pune - 411001",
    website: "https://nexmobile.in",
    invoice_prefix: "INV-2026-",
    currency_symbol: "",
    enable_imei_scanner: true,
    thermal_printer_mode: false
  },

  serviceJobCards: []
};

// LocalStorage helpers to manage standalone local database state persistently
const STORAGE_KEY = "nexmobile_erp_db";

export function getMockDB() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      return { ...initialMockState, ...parsed };
    }
  } catch (e) {
    console.error("Failed to read local db from localStorage:", e);
  }
  saveMockDB(initialMockState);
  return initialMockState;
}

export function saveMockDB(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error("Failed to save local db to localStorage:", e);
  }
}

export function resetMockDB() {
  saveMockDB(initialMockState);
  return initialMockState;
}
