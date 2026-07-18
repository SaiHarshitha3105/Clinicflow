"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Link from 'next/link';
import { Activity, Shield, Mail, Lock, Building, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const payload = { email, password, accessCode };
        
      const res = await api.post('/auth/login', payload);
      const { token, user } = res.data;
      
      // Save token (mock auth flow)
      localStorage.setItem('clinicflow_token', token);
      localStorage.setItem('clinicflow_user', JSON.stringify(user));

      // Route based on role
      if (user.role === 'SUPERADMIN') {
        router.push('/dashboard/admin');
      } else if (user.role === 'DOCTOR') {
        router.push('/dashboard/doctor');
      } else if (user.role === 'RECEPTIONIST') {
        router.push('/dashboard/reception');
      } else {
        router.push('/dashboard/reception');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid login credentials');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 font-sans text-slate-900">
      
      {/* Left Panel - Branding & Info */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 text-white relative overflow-hidden flex-col justify-between p-16">
        {/* Abstract Background Design */}
        <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3 opacity-10 pointer-events-none">
          <Building className="w-[800px] h-[800px]" />
        </div>
        <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/4 w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[120px]"></div>

        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center space-x-3 mb-16 hover:opacity-80 transition-opacity">
            <div className="bg-white p-2 rounded flex items-center justify-center">
              <Activity className="w-6 h-6 text-slate-900" />
            </div>
            <span className="text-2xl font-bold tracking-tight">ClinicFlow Enterprise</span>
          </Link>

          <h1 className="text-4xl xl:text-5xl font-bold leading-tight mb-6">
            Secure, centralized clinical management.
          </h1>
          <p className="text-lg text-slate-300 leading-relaxed max-w-lg mb-12">
            Access your clinic's customized operating system. Ensure you have your 6-character access code provided by your administrator.
          </p>

          <div className="space-y-6">
            <div className="flex items-center space-x-4">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
              <p className="text-slate-300 font-medium">End-to-End Encrypted Data</p>
            </div>
            <div className="flex items-center space-x-4">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
              <p className="text-slate-300 font-medium">Strict Tenant Isolation</p>
            </div>
            <div className="flex items-center space-x-4">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
              <p className="text-slate-300 font-medium">HIPAA Compliant Infrastructure</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-sm text-slate-500">
          © {new Date().getFullYear()} ClinicFlow Solutions Inc. All rights reserved.
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-24 relative bg-white">
        
        {/* Mobile Header */}
        <div className="absolute top-8 left-8 lg:hidden flex items-center space-x-3">
          <div className="bg-slate-900 p-2 rounded flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">ClinicFlow</span>
        </div>

        <div className="w-full max-w-md">
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-slate-900 mb-3">Welcome Back</h2>
            <p className="text-slate-500 font-medium">Sign in to your account to continue.</p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded border border-red-200 mb-8 flex items-center text-sm font-semibold shadow-sm">
              <Shield className="w-5 h-5 mr-3 shrink-0" />
              {error}
            </div>
          )}



          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="email"
                  required
                  className="w-full pl-11 pr-4 py-3 border border-slate-300 rounded focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none bg-white text-slate-900 font-medium transition-all"
                  placeholder="name@clinic.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="password"
                  required
                  className="w-full pl-11 pr-4 py-3 border border-slate-300 rounded focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none bg-white text-slate-900 font-medium transition-all"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-sm font-bold text-slate-700 mb-2">Access Code</label>
              <div className="relative group">
                <Building className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="text"
                  required
                  className="w-full pl-11 pr-4 py-3 border border-slate-300 rounded focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none bg-slate-50 text-slate-900 font-bold tracking-widest uppercase transition-all"
                  placeholder="Enter access code"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                />
              </div>
            </div>

            <Button type="submit" disabled={isLoading} className="w-full py-6 text-base font-bold rounded bg-blue-700 hover:bg-blue-800 mt-6 text-white shadow-md transition-all">
              {isLoading ? 'Authenticating...' : 'Sign In'}
            </Button>
            
            <p className="text-center mt-8 text-sm font-medium text-slate-500">
              New to ClinicFlow Enterprise?{' '}
              <Link href="/register" className="text-blue-600 font-bold hover:underline">
                Register Clinic
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
