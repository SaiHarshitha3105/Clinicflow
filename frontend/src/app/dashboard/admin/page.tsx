"use client";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Building, Users, LogOut, Plus, Trash2, Copy, Check } from 'lucide-react';
import Image from 'next/image';

export default function AdminDashboard() {
  const router = useRouter();
  const [clinics, setClinics] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  
  const [newClinicName, setNewClinicName] = useState('');
  const [newClinicAddress, setNewClinicAddress] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    fetchClinics();
  }, []);

  const fetchClinics = async () => {
    try {
      const res = await api.get('/admin/clinics');
      setClinics(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateClinic = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await api.post('/admin/clinics', { name: newClinicName, address: newClinicAddress });
      setNewClinicName('');
      setNewClinicAddress('');
      setShowCreate(false);
      fetchClinics();
    } catch (error) {
      alert("Failed to create clinic");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteClinic = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this clinic and ALL of its users? This cannot be undone.')) {
      try {
        await api.delete(`/admin/clinics/${id}`);
        fetchClinics();
      } catch (error) {
        alert("Failed to delete clinic");
      }
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(text);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleLogout = () => {
    localStorage.removeItem('clinicflow_token');
    localStorage.removeItem('clinicflow_user');
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-gray-900 text-white shadow-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-4">
              <div className="bg-red-600 p-2 rounded-xl shadow-lg shadow-red-500/20">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-black tracking-tight flex items-center">
                  ClinicFlow <span className="text-red-500 ml-2">SuperAdmin</span>
                </h1>
                <p className="text-gray-400 text-sm font-medium">Multi-Tenant Platform Management</p>
              </div>
            </div>
            <Button onClick={handleLogout} variant="ghost" className="text-gray-400 hover:text-white hover:bg-white/10">
              <LogOut className="w-5 h-5 mr-2" />
              <span className="font-bold">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        
        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex items-center space-x-6">
            <div className="bg-blue-50 p-4 rounded-2xl">
              <Building className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <p className="text-gray-500 font-bold text-sm uppercase tracking-widest mb-1">Total Clinics</p>
              <h3 className="text-4xl font-black text-gray-900">{clinics.length}</h3>
            </div>
          </div>
          
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex items-center space-x-6">
            <div className="bg-purple-50 p-4 rounded-2xl">
              <Users className="w-8 h-8 text-purple-600" />
            </div>
            <div>
              <p className="text-gray-500 font-bold text-sm uppercase tracking-widest mb-1">Total Platform Staff</p>
              <h3 className="text-4xl font-black text-gray-900">
                {clinics.reduce((acc, curr) => acc + (curr.staffCount || 0), 0)}
              </h3>
            </div>
          </div>

          <div className="md:col-start-3">
            <Button 
              onClick={() => setShowCreate(!showCreate)}
              className="w-full h-full bg-red-600 hover:bg-red-700 text-white rounded-3xl shadow-lg shadow-red-600/20 text-lg font-bold flex items-center justify-center transition-all"
            >
              <Plus className="w-6 h-6 mr-2" /> Register New Clinic
            </Button>
          </div>
        </div>

        {/* Create Form */}
        {showCreate && (
          <Card className="mb-12 border-red-100 shadow-xl rounded-3xl overflow-hidden ring-1 ring-red-50">
            <div className="h-2 w-full bg-gradient-to-r from-red-500 to-orange-500"></div>
            <CardHeader className="bg-white border-b border-gray-50 p-8">
              <CardTitle className="text-2xl font-black text-gray-900">Register a New Clinic</CardTitle>
              <p className="text-gray-500 font-medium">This will generate a unique 6-character access code for their staff to join.</p>
            </CardHeader>
            <CardContent className="p-8 bg-gray-50/50">
              <form onSubmit={handleCreateClinic} className="space-y-6 max-w-2xl">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Clinic Name</label>
                  <input
                    required
                    type="text"
                    className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:outline-none font-medium"
                    placeholder="e.g. City General Hospital"
                    value={newClinicName}
                    onChange={(e) => setNewClinicName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Clinic Address / Branch</label>
                  <input
                    type="text"
                    className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:outline-none font-medium"
                    placeholder="e.g. 123 Main St, New York, NY"
                    value={newClinicAddress}
                    onChange={(e) => setNewClinicAddress(e.target.value)}
                  />
                </div>
                <div className="flex space-x-4 pt-4">
                  <Button type="submit" disabled={isLoading} className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-xl font-bold">
                    {isLoading ? 'Creating...' : 'Create Clinic'}
                  </Button>
                  <Button type="button" onClick={() => setShowCreate(false)} variant="outline" className="px-8 py-4 rounded-xl font-bold">
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Clinics Grid */}
        <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center">
          <Building className="w-6 h-6 mr-3 text-red-500" /> Active Clinics
        </h2>
        
        {clinics.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {clinics.map(clinic => (
              <Card key={clinic._id} className="rounded-3xl border-gray-200 shadow-sm hover:shadow-xl transition-all duration-300 group overflow-hidden bg-white relative">
                <CardContent className="p-0">
                  <div className="p-8">
                    <div className="flex justify-between items-start mb-6">
                      <div className="bg-gray-100 p-3 rounded-xl">
                        <Building className="w-6 h-6 text-gray-600" />
                      </div>
                      <button 
                        onClick={() => handleDeleteClinic(clinic._id)}
                        className="text-gray-300 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                        title="Delete Clinic"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                    
                    <h3 className="text-xl font-black text-gray-900 mb-2 truncate" title={clinic.name}>{clinic.name}</h3>
                    <p className="text-gray-500 text-sm font-medium mb-6 line-clamp-2 h-10">{clinic.address || 'No address provided'}</p>
                    
                    <div className="bg-red-50 p-4 rounded-2xl border border-red-100 mb-6 flex items-center justify-between">
                      <div>
                        <p className="text-red-800 text-xs font-bold uppercase tracking-widest mb-1">Access Code</p>
                        <p className="text-red-600 font-mono font-black text-xl tracking-widest">{clinic.accessCode}</p>
                      </div>
                      <button 
                        onClick={() => copyToClipboard(clinic.accessCode)}
                        className="bg-white text-red-600 p-2 rounded-lg shadow-sm hover:bg-red-600 hover:text-white transition-colors border border-red-100"
                        title="Copy Access Code"
                      >
                        {copiedCode === clinic.accessCode ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                      </button>
                    </div>

                    <div className="flex items-center text-sm font-bold text-gray-600 pt-6 border-t border-gray-100">
                      <Users className="w-4 h-4 mr-2" />
                      {clinic.staffCount} Registered Staff
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-16 text-center border border-dashed border-gray-300">
            <Building className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-black text-gray-900 mb-2">No Clinics Found</h3>
            <p className="text-gray-500 font-medium max-w-md mx-auto">There are no clinics registered on the platform yet. Click the "Register New Clinic" button above to get started.</p>
          </div>
        )}
        
      </main>
    </div>
  );
}
