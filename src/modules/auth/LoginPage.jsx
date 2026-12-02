import React, { useState } from 'react';
import { User, Lock, KeyRound, Smartphone, ShieldCheck, Zap, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { RippleButton } from '@/components/ui/ripple-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from '@/components/ui/sonner';

const LoginPage = () => {
  const { login, register } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showSecondPassword, setShowSecondPassword] = useState(false);
  const [registerModalOpen, setRegisterModalOpen] = useState(false);

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [secondPassword, setSecondPassword] = useState('1234');

  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regSecondPassword, setRegSecondPassword] = useState('');
  const [regRole, setRegRole] = useState('Cashier');

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      toast.error('Please enter username and password');
      return;
    }
    setLoading(true);
    try {
      await login(username, password, secondPassword);
      navigate('/');
    } catch {
      // Handled in AuthContext
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!regUsername.trim() || !regPassword) {
      toast.error('Please enter username and password');
      return;
    }
    try {
      await register(regUsername, regPassword, regSecondPassword, regRole);
      setRegisterModalOpen(false);
      setRegUsername('');
      setRegPassword('');
      setRegSecondPassword('');
      setRegRole('Cashier');
    } catch {
      // Handled in AuthContext
    }
  };

  const fillQuickCredentials = (u, p, pin = '') => {
    setUsername(u);
    setPassword(p);
    setSecondPassword(pin);
    setShowSecondPassword(Boolean(pin));
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#f8faf5] text-slate-800 font-sans selection:bg-brand-500 selection:text-white">
      {/* Left Showcase Banner */}
      <div className="lg:w-7/12 relative overflow-hidden flex flex-col justify-between p-8 md:p-14 bg-gradient-to-br from-white via-brand-50 to-brand-100/70 border-b lg:border-b-0 lg:border-r border-brand-200/70">
        {/* Soft Ambient Gradient Orbs */}
        <div className="absolute top-0 -left-20 w-96 h-96 bg-brand-400/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[480px] h-[480px] bg-brand-200/35 rounded-full blur-3xl pointer-events-none" />

        {/* Top Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center text-white shadow-lg">
            <Smartphone size={28} className="stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 flex items-center gap-2">
              NexMobile{' '}
              <Badge variant="default" className="text-xs">
                ERP
              </Badge>
            </h1>
            <p className="text-xs text-slate-500">
              Mobile Shop & Retail Management Architecture
            </p>
          </div>
        </div>

        {/* Center Pitch & Highlights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 my-12 max-w-xl"
        >
          <Badge variant="default" className="gap-1.5 px-3 py-1.5 text-xs mb-6">
            <Sparkles size={14} className="text-brand-600" />
            <span>Powering Next-Gen Smart Mobile Retailing</span>
          </Badge>

          <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            High-Speed POS, <br />
            <span className="text-brand-600">
              IMEI Intelligence & Complete Registers
            </span>
          </h2>

          <p className="mt-4 text-slate-600 text-sm leading-relaxed">
            Standalone retail suite with persistent local storage. Engineered for instant billing, IMEI & Serial lifecycle tracking, multi-payment reconciliations, and automated day books.
          </p>

          {/* Feature Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
            <div className="p-4 rounded-2xl bg-white/95 border border-brand-200/70 shadow-sm">
              <div className="flex items-center gap-2 text-brand-700 font-bold text-xs mb-1">
                <Zap size={14} className="text-brand-600" /> POS Billing Engine
              </div>
              <p className="text-[11px] text-slate-500">
                Barcode/IMEI auto-detection with thermal receipt generator.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/95 border border-brand-200/70 shadow-sm">
              <div className="flex items-center gap-2 text-brand-700 font-bold text-xs mb-1">
                <ShieldCheck size={14} className="text-brand-600" /> Complete Registers
              </div>
              <p className="text-[11px] text-slate-500">
                11 consolidated accounting, stock, and sales ledgers in 1 hub.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Bottom Connection Status */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-500 pt-6 border-t border-brand-200/70">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
            <span>Standalone Local Engine Ready (Browser persistence)</span>
          </div>
          <span>v2.6 Enterprise</span>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="lg:w-5/12 flex items-center justify-center p-6 md:p-12 relative bg-[#f8faf5]">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md p-8 rounded-3xl light-glass shadow-xl relative"
        >
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
              Staff Authentication
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Sign in with your credentials to access your terminal.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="login-username">Username</Label>
              <Input
                id="login-username"
                prefix={<User size={16} className="text-slate-400" />}
                placeholder="Username (e.g. admin)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="login-password">Password</Label>
              <Input
                id="login-password"
                type="password"
                prefix={<Lock size={16} className="text-slate-400" />}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div>
              <Button
                type="button"
                variant="link"
                size="xs"
                onClick={() => setShowSecondPassword(!showSecondPassword)}
                className="gap-1.5 text-xs"
              >
                <KeyRound size={13} />
                <span>{showSecondPassword ? 'Hide' : 'Use'} Secondary Security PIN</span>
              </Button>
            </div>

            {showSecondPassword && (
              <div className="space-y-1.5">
                <Label htmlFor="login-pin">2nd Security PIN (Optional)</Label>
                <Input
                  id="login-pin"
                  type="password"
                  prefix={<KeyRound size={16} className="text-slate-400" />}
                  placeholder="2nd PIN (Default: 1234)"
                  value={secondPassword}
                  onChange={(e) => setSecondPassword(e.target.value)}
                />
              </div>
            )}

            <RippleButton
              type="submit"
              disabled={loading}
              size="lg"
              className="w-full mt-2 shadow-md"
            >
              <span>{loading ? 'Signing in...' : 'Sign In to Terminal'}</span>
              <ArrowRight size={16} />
            </RippleButton>
          </form>

          {/* Quick Demo Credentials */}
          <div className="mt-6 pt-5 border-t border-slate-200/80">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">
              Quick Test Credentials:
            </p>
            <div className="flex flex-wrap gap-2">
              <RippleButton
                variant="secondary"
                size="xs"
                onClick={() => fillQuickCredentials('admin', 'admin123', '1234')}
              >
                Admin (Full Access)
              </RippleButton>
              <RippleButton
                variant="outline"
                size="xs"
                className="bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                onClick={() => fillQuickCredentials('manager', 'manager123')}
              >
                Manager
              </RippleButton>
              <RippleButton
                variant="outline"
                size="xs"
                className="bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100"
                onClick={() => fillQuickCredentials('cashier', 'cashier123')}
              >
                Cashier (POS)
              </RippleButton>
            </div>
          </div>

          {/* Register Trigger */}
          <div className="mt-4 text-center">
            <Button
              variant="link"
              size="xs"
              onClick={() => setRegisterModalOpen(true)}
              className="text-slate-500 hover:text-slate-800 no-underline"
            >
              Need a new staff account? <span className="text-brand-700 font-semibold ml-1">Register here</span>
            </Button>
          </div>
        </motion.div>
      </div>

      {/* Staff Register Dialog */}
      <Dialog open={registerModalOpen} onOpenChange={setRegisterModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Register New Staff / Terminal User</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleRegister} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="reg-username">Username</Label>
              <Input
                id="reg-username"
                placeholder="Enter username"
                value={regUsername}
                onChange={(e) => setRegUsername(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-password">Password</Label>
              <Input
                id="reg-password"
                type="password"
                placeholder="Enter password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-pin">Secondary Security PIN (Optional)</Label>
              <Input
                id="reg-pin"
                type="password"
                placeholder="e.g. 1234"
                value={regSecondPassword}
                onChange={(e) => setRegSecondPassword(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label>System Role</Label>
              <Select value={regRole} onValueChange={setRegRole}>
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Admin">Admin (Full Privileges)</SelectItem>
                  <SelectItem value="Manager">Manager (Inventory & Registers)</SelectItem>
                  <SelectItem value="Cashier">Cashier (Sales & POS)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <RippleButton type="submit" className="w-full h-10 font-bold">
              Create User Account
            </RippleButton>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LoginPage;
