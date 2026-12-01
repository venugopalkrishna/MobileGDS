# NexMobile ERP - Mobile Shop & Retail Management Suite

A modern, high-performance, enterprise-grade Frontend for Mobile Retail Stores built with **React (JavaScript)**, **Ant Design 5**, **Material UI (MUI v6)**, **Tailwind CSS**, and **Framer Motion**, architected specifically to connect with the local **.NET 9 Minimal API (`MobileShop.Api`)** backend.

---

## 🌟 Key Architecture & Features

### 1. Unified Tech Stack
- **Framework**: React 18 (JavaScript) + Vite
- **UI Libraries**:
  - **Ant Design 5**: High-density data tables, form validations, drawers, modals, tags, tabs.
  - **Material UI (MUI v6)**: Theme tokens, badges, chips, sliders, avatars.
- **Animations**: **Framer Motion** for smooth page transitions, interactive stat card hovering, spring animations, and **canvas-confetti** celebration on POS checkout.
- **Styling**: Tailwind CSS + Custom Glassmorphism design tokens (`.glass-card`, `.glass-panel`, `.dark-glass`, custom gradients).
- **Icons**: Lucide React & Ant Design Icons.
- **Charts**: Recharts (Weekly Revenue Trajectory Area Chart, Brand Volume Donut Chart).

### 2. Dual-Mode Backend Integration (.NET 9 API + Smart Offline Simulator)
- **Primary Backend**: `MobileShop.Api` running on `http://localhost:5000` (or `https://localhost:7001`).
- **Endpoints Connected**:
  - `POST /api/auth/login`: Accepts `username`, `password`, and optional `secondPassword`. Returns JWT `accessToken` and `refreshToken`.
  - `POST /api/auth/refresh`: Automatic silent token rotation via Axios interceptor.
  - `POST /api/auth/register`: User onboarding.
  - `POST /api/auth/revoke`: Revokes refresh token on logout.
  - `GET /api/data/{table}` & `GET /api/data/{table}/where`: Paged, sortable universal data queries.
  - `POST / PUT / DELETE /api/{schema}/{table}`: Direct schema-table CRUD.
- **Offline / Standalone Fallback**: When the local .NET 9 API or PostgreSQL is offline, the app automatically runs in **Demo Mode** with persistent `localStorage` simulation so you can explore, test, create invoices, track IMEIs, and audit registers immediately.
- **Live Mode Toggle**: A status badge in the header lets you switch between Live .NET 9 API and Simulated Demo Mode at any time.

---

## 📱 Modules Breakdown

### 🛒 1. Sale Module
- **POS Billing Counter (`/sale/pos`)**:
  - Barcode / IMEI scanner input
  - Category filter pills (All, Smartphones, Audio, Chargers, Wearables, Cases)
  - Interactive device grid with stock status & instant cart addition
  - Customer selector + Quick "+ New Customer" inline modal
  - Unique IMEI assignment dropdown for serial-tracked mobile phones
  - Multi-payment options (UPI QR, Cash, Card, Credit)
  - Instant printable thermal receipt modal with barcode visual & confetti celebration!
- **Sales Invoices (`/sale/invoices`)**: List of all billed invoices, search, view details drawer, and print receipt.
- **Orders & Bookings (`/sale/orders`)**: Preorder quotations and upcoming flagship phone booking deposits.
- **Sales Returns (`/sale/returns`)**: Credit notes and automatic IMEI re-instatement back to available stock.
- **Customer History (`/sale/customer-history`)**: Detailed purchase timeline and warranty status for any customer.

### 🏛️ 2. Master Module
- **Products & Devices (`/master/products`)**: Smartphone & accessory catalog with IMEI tracking toggle, MRP, purchase cost, sale price, and reorder levels.
- **Categories (`/master/categories`)**: Category line organizer (Smartphones, Audio, Chargers, Wearables, Cases, Feature Phones).
- **Brands (`/master/brands`)**: OEM manufacturer directory (Apple, Samsung, OnePlus, Xiaomi, Vivo, Realme, Motorola, Google).
- **Customers (`/master/customers`)**: Customer database with phone numbers, billing address, GSTIN, credit limits, and loyalty points.
- **Suppliers (`/master/suppliers`)**: Wholesale vendors, distributors, GSTIN, and payable ledgers.
- **Store & Tax Settings (`/master/settings`)**: Store information, invoice header branding, GST slabs (0%, 5%, 12%, 18%, 28%), and API Base URL configuration.

### 📦 3. Inventory Module
- **Live Stock Inventory (`/inventory/stock`)**: Stock counts across models and brands, total asset valuation, and stock status tags.
- **IMEI / Serial Number Tracker (`/inventory/imei-tracker`)**: Dedicated device intelligence hub! Search any 15-digit IMEI or serial number to inspect its complete lifecycle dossier (Purchase Inward -> Store Stock -> Customer Sale Bill -> 1-Year Warranty). Includes "+ Inward New IMEI" modal.
- **Stock Physical Audit & Adjustments (`/inventory/adjustments`)**: Discrepancy reconciliation (Display unit damage, audit surplus, theft write-offs).
- **Low Stock Alerts (`/inventory/low-stock`)**: Proactive replenishment notifications with 1-click purchase order requisition drafting.

### 💼 4. Accounts Register Module
- **Cash Register (`/accounts/cash-register`)**: Live cash drawer monitoring, opening cash, counter cash sales inflow, cash expenses outflow, and **Denomination Breakdown Calculator** (₹500, ₹200, ₹100, ₹50, ₹20, ₹10) with automatic physical audit reconciliation.
- **Bank Register (`/accounts/bank-register`)**: Business bank accounts, UPI QR merchant settlements, card swipe reconciliations, and liquid balance tracking.
- **Day Book (`/accounts/day-book`)**: Chronological master financial journal of every single debit and credit transaction executed in the store.
- **Payment & Receipt Vouchers (`/accounts/vouchers`)**: Vendor payments and customer receipts.
- **Expenses Manager (`/accounts/expenses`)**: Categorized shop operating expenses (Rent, electricity, broadband, tea/snacks, staff salaries).
- **Party Ledgers (`/accounts/ledgers`)**: Running statements for individual customers and distributors.

### 📚 5. Registers Hub (11-in-1 Consolidated Command Center) (`/registers`)
Centralized command center consolidating **all 11 registers** into one tabbed interface:
1. **Sales Register**
2. **Purchase Register**
3. **Stock Register / Ledger**
4. **IMEI / Serial Register**
5. **Cash Book Register**
6. **Bank Book Register**
7. **Day Book Register**
8. **Customer Credit / Outstanding Register**
9. **Supplier Payable Register**
10. **Expense Register**
11. **GST / Tax Register (GSTR-1 Summary & Input Tax Credit)**

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: v18+ (tested on Node v22)
- **Visual Studio Code**

### 2. Run in Development Mode
```bash
# In c:\Users\madhu\Documents\MobileShopFrontend
npm run dev
```
The application will launch on:
👉 **`http://localhost:5173`**

### 3. Open in Visual Studio Code
The repository is fully configured with `.vscode/settings.json`. Simply open this folder:
```bash
code .
```

### 4. Authentication Credentials
You can sign in using default .NET 9 API seed credentials or the quick demo buttons on the login screen:
- **Username**: `admin`
- **Password**: `admin123`
- **Secondary PIN**: `1234`
*(Other test accounts: `manager` / `manager123`, `cashier` / `cashier123`)*

---

## 🎨 Theme Customization
- **Dark / Light Mode**: Instant toggle in top header.
- **Color Presets**: Choose between **Indigo Sleek**, **Ocean Cyan**, **Emerald Luxe**, **Royal Violet**, and **Crimson Rose** from the palette dropdown. Both Ant Design and Material UI components synchronize in real-time.
