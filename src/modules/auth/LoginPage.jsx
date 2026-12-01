import React, { useState } from 'react';
import { Form, Input, Button, Modal, Select, message } from 'antd';
import { User, Lock, KeyRound, Smartphone, ShieldCheck, Zap, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const LoginPage = () => {
  const { login, register, apiHealth } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showSecondPassword, setShowSecondPassword] = useState(false);
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [registerForm] = Form.useForm();
  const navigate = useNavigate();

  const handleLogin = async (values) => {
    setLoading(true);
    try {
      await login(values.username, values.password, values.secondPassword);
      navigate('/');
    } catch {
      // Message already handled in authService/context
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (values) => {
    try {
      await register(values.username, values.password, values.secondPassword, values.role);
      setRegisterModalOpen(false);
      registerForm.resetFields();
    } catch {
      // handled
    }
  };

  const fillQuickCredentials = (user, pass, pin = '') => {
    form.setFieldsValue({
      username: user,
      password: pass,
      secondPassword: pin,
    });
    if (pin) {
      setShowSecondPassword(true);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Left Showcase Banner */}
      <div className="lg:w-7/12 relative overflow-hidden flex flex-col justify-between p-8 md:p-14 bg-gradient-to-br from-slate-950 via-indigo-950/70 to-slate-900 border-b lg:border-b-0 lg:border-r border-slate-800">
        {/* Ambient Gradient Blobs */}
        <div className="absolute top-0 -left-20 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

        {/* Top Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center text-white shadow-xl shadow-indigo-500/30">
            <Smartphone size={28} className="stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
              NexMobile <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-bold">ERP</span>
            </h1>
            <p className="text-xs text-slate-400">Mobile Shop & Retail Management Architecture</p>
          </div>
        </div>

        {/* Center Pitch & Highlights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 my-12 max-w-xl"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold mb-6">
            <Sparkles size={14} className="text-indigo-400" />
            <span>Powering Next-Gen Smart Mobile Retailing</span>
          </div>

          <h2 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
            High-Speed POS, <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
              IMEI Intelligence & Complete Registers
            </span>
          </h2>

          <p className="mt-4 text-slate-400 text-sm leading-relaxed">
            Fully unified with local .NET 9 minimal API & PostgreSQL backend. Engineered for instant billing, IMEI & Serial lifecycle tracking, multi-payment reconciliations, and automated day books.
          </p>

          {/* Feature Grid */}
          <div className="grid grid-cols-2 gap-4 mt-8">
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800/80">
              <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs mb-1">
                <Zap size={14} /> POS Billing Engine
              </div>
              <p className="text-[11px] text-slate-400">Barcode/IMEI auto-detection with thermal receipt generator.</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800/80">
              <div className="flex items-center gap-2 text-purple-400 font-bold text-xs mb-1">
                <ShieldCheck size={14} /> Complete Registers
              </div>
              <p className="text-[11px] text-slate-400">11 consolidated accounting, stock, and sales ledgers in 1 hub.</p>
            </div>
          </div>
        </motion.div>

        {/* Bottom Connection Status */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 pt-6 border-t border-slate-800/60">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${apiHealth.online ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
            <span>
              {apiHealth.online
                ? 'Connected to .NET 9 API (https://localhost:7001)'
                : 'Demo/Simulation Engine Ready (Local persistence)'}
            </span>
          </div>
          <span>v2.6 Enterprise</span>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="lg:w-5/12 flex items-center justify-center p-6 md:p-12 relative bg-slate-900/40">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md p-8 rounded-3xl dark-glass border border-slate-800 shadow-2xl relative"
        >
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-white tracking-tight">Staff Authentication</h3>
            <p className="text-xs text-slate-400 mt-1">
              Sign in with your credentials to access your terminal.
            </p>
          </div>

          <Form
            form={form}
            layout="vertical"
            onFinish={handleLogin}
            initialValues={{ username: 'admin', password: 'admin123', secondPassword: '1234' }}
            requiredMark={false}
          >
            <Form.Item
              name="username"
              label={<span className="text-xs font-semibold text-slate-300">Username</span>}
              rules={[{ required: true, message: 'Please enter username' }]}
            >
              <Input
                prefix={<User size={16} className="text-slate-500 mr-1" />}
                placeholder="Username (e.g. admin)"
                className="bg-slate-800/70 border-slate-700 text-white placeholder-slate-500 hover:border-indigo-500 focus:border-indigo-500"
              />
            </Form.Item>

            <Form.Item
              name="password"
              label={<span className="text-xs font-semibold text-slate-300">Password</span>}
              rules={[{ required: true, message: 'Please enter password' }]}
            >
              <Input.Password
                prefix={<Lock size={16} className="text-slate-500 mr-1" />}
                placeholder="Password"
                className="bg-slate-800/70 border-slate-700 text-white placeholder-slate-500 hover:border-indigo-500 focus:border-indigo-500"
              />
            </Form.Item>

            {/* Toggle 2nd Password / Security PIN */}
            <div className="mb-3">
              <button
                type="button"
                onClick={() => setShowSecondPassword(!showSecondPassword)}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
              >
                <KeyRound size={13} />
                <span>{showSecondPassword ? 'Hide' : 'Use'} Secondary Security PIN</span>
              </button>
            </div>

            {showSecondPassword && (
              <Form.Item
                name="secondPassword"
                label={<span className="text-xs font-semibold text-slate-300">2nd Security PIN (Optional)</span>}
              >
                <Input.Password
                  prefix={<KeyRound size={16} className="text-slate-500 mr-1" />}
                  placeholder="2nd PIN (Default: 1234)"
                  className="bg-slate-800/70 border-slate-700 text-white placeholder-slate-500 hover:border-indigo-500 focus:border-indigo-500"
                />
              </Form.Item>
            )}

            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              className="mt-2 h-11 gradient-primary border-0 font-bold text-sm shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 hover:opacity-95"
            >
              <span>Sign In to Terminal</span>
              <ArrowRight size={16} />
            </Button>
          </Form>

          {/* Quick Demo Credentials */}
          <div className="mt-6 pt-5 border-t border-slate-800">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">
              Quick Test Credentials:
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillQuickCredentials('admin', 'admin123', '1234')}
                className="px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold hover:bg-indigo-500/20 transition-colors"
              >
                Admin (Full Access)
              </button>
              <button
                type="button"
                onClick={() => fillQuickCredentials('manager', 'manager123')}
                className="px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-semibold hover:bg-purple-500/20 transition-colors"
              >
                Manager
              </button>
              <button
                type="button"
                onClick={() => fillQuickCredentials('cashier', 'cashier123')}
                className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/20 transition-colors"
              >
                Cashier (POS)
              </button>
            </div>
          </div>

          {/* Register Trigger */}
          <div className="mt-4 text-center">
            <button
              onClick={() => setRegisterModalOpen(true)}
              className="text-xs text-slate-400 hover:text-white transition-colors"
            >
              Need a new staff account? <span className="text-indigo-400 font-semibold">Register here</span>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Staff Register Modal */}
      <Modal
        title="Register New Staff / Terminal User"
        open={registerModalOpen}
        onCancel={() => setRegisterModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={registerForm}
          layout="vertical"
          onFinish={handleRegister}
          initialValues={{ role: 'User' }}
          className="pt-2"
        >
          <Form.Item
            name="username"
            label="Username"
            rules={[{ required: true, message: 'Enter username' }]}
          >
            <Input placeholder="Enter username" />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: 'Enter password' }]}
          >
            <Input.Password placeholder="Enter password" />
          </Form.Item>

          <Form.Item name="secondPassword" label="Secondary Security PIN (Optional)">
            <Input.Password placeholder="e.g. 1234" />
          </Form.Item>

          <Form.Item name="role" label="System Role">
            <Select
              options={[
                { value: 'Admin', label: 'Admin (Full Privileges)' },
                { value: 'Manager', label: 'Manager (Inventory & Registers)' },
                { value: 'Cashier', label: 'Cashier (Sales & POS)' },
              ]}
            />
          </Form.Item>

          <Button type="primary" htmlType="submit" block className="h-10 mt-2 font-bold">
            Create User Account
          </Button>
        </Form>
      </Modal>
    </div>
  );
};

export default LoginPage;
