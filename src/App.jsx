import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider as AntdConfigProvider } from 'antd';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useAppTheme } from './context/ThemeContext';

// Layout
import MainLayout from './components/layout/MainLayout';

// Auth Module
import LoginPage from './modules/auth/LoginPage';

// Dashboard
import DashboardPage from './modules/dashboard/DashboardPage';

// Sale Module
import PosBillingPage from './modules/sale/PosBillingPage';
import SalesInvoicesPage from './modules/sale/SalesInvoicesPage';
import SalesOrdersPage from './modules/sale/SalesOrdersPage';
import SalesReturnsPage from './modules/sale/SalesReturnsPage';
import CustomerHistoryPage from './modules/sale/CustomerHistoryPage';

// Master Module
import ProductMasterPage from './modules/master/ProductMasterPage';
import CategoryMasterPage from './modules/master/CategoryMasterPage';
import BrandMasterPage from './modules/master/BrandMasterPage';
import CustomerMasterPage from './modules/master/CustomerMasterPage';
import SupplierMasterPage from './modules/master/SupplierMasterPage';
import SettingsMasterPage from './modules/master/SettingsMasterPage';

// Inventory Module
import StockOverviewPage from './modules/inventory/StockOverviewPage';
import ImeiTrackingPage from './modules/inventory/ImeiTrackingPage';
import StockAdjustmentPage from './modules/inventory/StockAdjustmentPage';
import LowStockAlertPage from './modules/inventory/LowStockAlertPage';

// Accounts Register Module
import CashRegisterPage from './modules/accounts/CashRegisterPage';
import BankRegisterPage from './modules/accounts/BankRegisterPage';
import DayBookPage from './modules/accounts/DayBookPage';
import VouchersPage from './modules/accounts/VouchersPage';
import ExpensesPage from './modules/accounts/ExpensesPage';
import LedgersPage from './modules/accounts/LedgersPage';

// Registers Hub Module (11-in-1)
import RegistersHubPage from './modules/registers/RegistersHubPage';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8faf5] text-slate-800">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500 font-semibold tracking-wider uppercase">
            Loading NexMobile ERP...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const ThemedApp = () => {
  const { antdThemeConfig, muiThemeConfig } = useAppTheme();

  return (
    <AntdConfigProvider theme={antdThemeConfig}>
      <MuiThemeProvider theme={muiThemeConfig}>
        <CssBaseline />
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            >
              {/* Dashboard */}
              <Route index element={<DashboardPage />} />

              {/* Sale Module */}
              <Route path="sale/pos" element={<PosBillingPage />} />
              <Route path="sale/invoices" element={<SalesInvoicesPage />} />
              <Route path="sale/orders" element={<SalesOrdersPage />} />
              <Route path="sale/returns" element={<SalesReturnsPage />} />
              <Route path="sale/customer-history" element={<CustomerHistoryPage />} />

              {/* Master Module */}
              <Route path="master/products" element={<ProductMasterPage />} />
              <Route path="master/categories" element={<CategoryMasterPage />} />
              <Route path="master/brands" element={<BrandMasterPage />} />
              <Route path="master/customers" element={<CustomerMasterPage />} />
              <Route path="master/suppliers" element={<SupplierMasterPage />} />
              <Route path="master/settings" element={<SettingsMasterPage />} />

              {/* Inventory Module */}
              <Route path="inventory/stock" element={<StockOverviewPage />} />
              <Route path="inventory/imei-tracker" element={<ImeiTrackingPage />} />
              <Route path="inventory/adjustments" element={<StockAdjustmentPage />} />
              <Route path="inventory/low-stock" element={<LowStockAlertPage />} />

              {/* Accounts Register Module */}
              <Route path="accounts/cash-register" element={<CashRegisterPage />} />
              <Route path="accounts/bank-register" element={<BankRegisterPage />} />
              <Route path="accounts/day-book" element={<DayBookPage />} />
              <Route path="accounts/vouchers" element={<VouchersPage />} />
              <Route path="accounts/expenses" element={<ExpensesPage />} />
              <Route path="accounts/ledgers" element={<LedgersPage />} />

              {/* Consolidated Registers Hub */}
              <Route path="registers" element={<RegistersHubPage />} />

              {/* Catch-all redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </MuiThemeProvider>
    </AntdConfigProvider>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <ThemedApp />
      </ThemeProvider>
    </AuthProvider>
  );
}
