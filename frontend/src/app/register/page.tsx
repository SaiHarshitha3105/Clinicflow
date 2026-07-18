"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Lock, Mail, User as UserIcon, UserPlus, Shield } from 'lucide-react';

export default function Register() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'DOCTOR' | 'RECEPTIONIST' | 'SUPERADMIN'>('RECEPTIONIST');
  const [accessCode, setAccessCode] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const payload = { name, email, password, role, accessCode };
        
      const res = await api.post('/auth/register', payload);
      const { token, user } = res.data;
      
      // Save token and user
      localStorage.setItem('clinicflow_token', token);
      localStorage.setItem('clinicflow_user', JSON.stringify(user));

      // Route based on role
      if (user.role === 'SUPERADMIN') {
        router.push('/dashboard/admin');
      } else if (user.role === 'DOCTOR') {
        router.push('/dashboard/doctor');
      } else {
        router.push('/dashboard/reception');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg overflow-hidden">
        <div className="p-8 text-center bg-indigo-600">
          <div className="inline-flex items-center justify-center bg-white p-4 rounded-2xl shadow-sm mb-4">
            <UserPlus className="w-10 h-10 text-indigo-600" />
          </div>
          <h1 className="text-3xl font-black text-white">
            Create an Account
          </h1>
          <p className="text-white/80 mt-2 font-medium">Join ClinicFlow to manage your clinic</p>
        </div>

        <div className="p-8">
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-semibold mb-6 border border-red-100">
              {error}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-gray-50 text-gray-900 font-medium"
                  placeholder="e.g. Dr. John Smith"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-gray-50 text-gray-900 font-medium"
                  placeholder="name@clinic.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="password"
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-gray-50 text-gray-900 font-medium"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center">
                <Shield className="w-4 h-4 mr-2" /> Select Your Role
              </label>
              <div className="grid grid-cols-3 gap-4">
                <div 
                  onClick={() => setRole('RECEPTIONIST')}
                  className={`cursor-pointer p-3 rounded-xl border-2 transition-all text-center font-bold text-sm ${
                    role === 'RECEPTIONIST' 
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700' 
                    : 'border-gray-200 text-gray-500 hover:border-indigo-300'
                  }`}
                >
                  Front Desk
                </div>
                <div 
                  onClick={() => setRole('DOCTOR')}
                  className={`cursor-pointer p-3 rounded-xl border-2 transition-all text-center font-bold text-sm ${
                    role === 'DOCTOR' 
                    ? 'border-purple-600 bg-purple-50 text-purple-700' 
                    : 'border-gray-200 text-gray-500 hover:border-purple-300'
                  }`}
                >
                  Doctor
                </div>
                <div 
                  onClick={() => setRole('SUPERADMIN')}
                  className={`cursor-pointer p-3 rounded-xl border-2 transition-all text-center font-bold text-sm ${
                    role === 'SUPERADMIN' 
                    ? 'border-red-600 bg-red-50 text-red-700' 
                    : 'border-gray-200 text-gray-500 hover:border-red-300'
                  }`}
                >
                  System Admin
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Access Code</label>
              <div className="relative">
                <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-gray-50 text-gray-900 font-bold tracking-widest uppercase"
                  placeholder="Enter your access code"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                />
              </div>
              <p className="text-xs text-gray-500 mt-2 font-medium">For staff, ask your Administrator for your Clinic code. For Admin, enter your system admin code.</p>
            </div>

            <Button type="submit" disabled={isLoading} className={`w-full py-6 text-lg font-bold rounded-xl mt-6 text-white ${role === 'DOCTOR' ? 'bg-purple-600 hover:bg-purple-700' : role === 'SUPERADMIN' ? 'bg-red-600 hover:bg-red-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}>
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </Button>
            
            <div className="mt-6 text-center text-sm font-medium text-gray-500">
              Already have an account?{' '}
              <a href="/login" className="text-indigo-600 hover:text-indigo-800 font-bold underline">
                Sign In
              </a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
