"use client";
import React, { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useSocket } from '@/context/SocketContext';
import { DoctorStatusBadge } from '@/components/DoctorStatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Play, AlertTriangle, UserPlus, Bell, Search, X, Check, Users, Clock, LogOut, Plus, Filter } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { DesktopSidebar } from '@/components/DesktopSidebar';

export default function ReceptionDashboard() {
  const router = useRouter();
  const { socket } = useSocket();
  const [tokens, setTokens] = useState<any[]>([]);
  const [doctorStatus, setDoctorStatus] = useState('AVAILABLE');
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMissedModalOpen, setIsMissedModalOpen] = useState(false);
  const [newPatient, setNewPatient] = useState({ name: '', phone: '', amount: 500, paymentStatus: 'UNPAID', paymentMethod: 'CASH' });
  
  // Alert State
  const [alertMessage, setAlertMessage] = useState<{ message: string; timestamp: Date } | null>(null);

  const fetchData = async () => {
    try {
      const [queueRes, doctorRes] = await Promise.all([
        api.get('/queue'),
        api.get('/doctor/status')
      ]);
      setTokens(queueRes.data);
      setDoctorStatus(doctorRes.data?.status || 'AVAILABLE');
      setEmergencyActive(doctorRes.data?.status === 'EMERGENCY');
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchData();
    if (socket) {
      socket.on('queue_updated', fetchData);
      socket.on('doctor_status_changed', (doc) => {
        setDoctorStatus(doc.status);
        setEmergencyActive(doc.status === 'EMERGENCY');
      });
      socket.on('silent_alert', (data) => {
        setAlertMessage({ message: data.message, timestamp: new Date(data.timestamp) });
        setTimeout(() => setAlertMessage(null), 15000);
      });
    }
    return () => {
      if (socket) {
        socket.off('queue_updated');
        socket.off('doctor_status_changed');
        socket.off('silent_alert');
      }
    };
  }, [socket]);

  const generateToken = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await api.post('/queue/token', { 
      patientName: newPatient.name,
      phoneNumber: newPatient.phone,
      amount: newPatient.amount,
      paymentStatus: newPatient.paymentStatus,
      paymentMethod: newPatient.paymentStatus === 'PAID' ? newPatient.paymentMethod : undefined
    });
    setNewPatient({ name: '', phone: '', amount: 500, paymentStatus: 'UNPAID', paymentMethod: 'CASH' });
    setIsModalOpen(false);
    setIsLoading(false);
  };

  const callNext = async () => {
    setIsLoading(true);
    await api.post('/queue/next');
    setIsLoading(false);
  };
  
  const updateTokenStatus = async (id: string, status: string) => {
    setIsLoading(true);
    await api.put(`/queue/token/${id}/status`, { status });
    setIsLoading(false);
  };

  const updatePaymentStatus = async (id: string, paymentStatus: string, paymentMethod?: string) => {
    setIsLoading(true);
    await api.put(`/queue/token/${id}/payment`, { paymentStatus, paymentMethod });
    setIsLoading(false);
  };

  const updateDoctorStatus = async (status: string) => {
    setIsLoading(true);
    await api.put('/doctor/status', { status });
    setIsLoading(false);
  };

  const toggleLabStatus = async (id: string, labName: string, currentlyCompleted: boolean) => {
    setIsLoading(true);
    await api.put(`/queue/token/${id}/lab`, { labName, completed: !currentlyCompleted });
    setIsLoading(false);
  };

  const toggleFollowUp = async (id: string, currentlyBooked: boolean) => {
    setIsLoading(true);
    await api.put(`/queue/token/${id}/followup`, { booked: !currentlyBooked });
    setIsLoading(false);
  };

  const toggleEmergency = async () => {
    setIsLoading(true);
    if (emergencyActive) {
      await api.post('/emergency/end');
    } else {
      await api.post('/emergency/start', { reason: 'Critical Case', estimatedDelay: 30 });
    }
    setIsLoading(false);
  };

  const broadcastDelay = async () => {
    await api.post('/notifications', { title: 'Doctor Delayed', message: 'The doctor is running 15 minutes late.', type: 'ALERT' });
    alert('Notification sent!');
  };

  const handleLogout = () => {
    localStorage.removeItem('clinicflow_token');
    localStorage.removeItem('clinicflow_user');
    router.push('/login');
  };

  const currentToken = tokens.find(t => t.status === 'CONSULTING');
  const waitingTokens = tokens.filter(t => t.status === 'WAITING');
  const missedTokens = tokens.filter(t => t.status === 'MISSED');
  const actionRequiredTokens = tokens.filter(t => t.status === 'COMPLETED' && (t.followUpNeeded || (t.labRequests && t.labRequests.length > (t.completedLabs ? t.completedLabs.length : 0))));
  
  const filteredTokens = waitingTokens.filter(t => 
    t.tokenNumber.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (t.patientName && t.patientName.toLowerCase().includes(searchQuery.toLowerCase()))
  );
  
  // Analytics Mock Data based on current tokens
  const totalToday = tokens.length;
  const avgWait = waitingTokens.length > 0 ? waitingTokens.length * 15 : 0;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      <DesktopSidebar role="RECEPTIONIST" />
      
      <div className="flex-1 lg:ml-64 p-4 lg:p-8 mt-16 lg:mt-0 overflow-x-hidden">
        
        {/* Incoming Alert Banner */}
        {alertMessage && (
          <div className="bg-red-600 text-white p-4 rounded-2xl shadow-xl mb-8 flex justify-between items-center animate-in slide-in-from-top-4 border-2 border-red-500">
            <div className="flex items-center">
              <div className="bg-red-700 p-3 rounded-xl mr-4">
                <AlertTriangle className="h-8 w-8 text-red-100" />
              </div>
              <div>
                <div className="font-black text-xl text-red-50">Alert from Doctor</div>
                <div className="text-red-100 font-medium text-lg">{alertMessage.message}</div>
              </div>
            </div>
            <button onClick={() => setAlertMessage(null)} className="p-3 hover:bg-red-700 rounded-xl transition-colors"><X className="w-6 h-6" /></button>
          </div>
        )}

        <header className="flex flex-col md:flex-row md:justify-between md:items-center bg-white p-6 rounded-3xl shadow-sm border border-gray-200 mb-8 space-y-4 md:space-y-0">
          <div>
            <h1 className="text-2xl lg:text-3xl font-black text-gray-900 tracking-tight">Front Desk Dashboard</h1>
            <p className="text-gray-500 font-medium text-sm lg:text-base">Manage patient flow and doctor availability</p>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4 w-full md:w-auto">
            <Button onClick={toggleEmergency} variant={emergencyActive ? "destructive" : "outline"} className={`font-bold w-full sm:w-auto ${!emergencyActive ? 'text-red-600 border-red-200 hover:bg-red-50' : ''}`}>
              <AlertTriangle className="w-5 h-5 mr-2" /> 
              {emergencyActive ? 'End Emergency' : 'Declare Emergency'}
            </Button>
            <Button onClick={() => setIsModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white font-bold w-full sm:w-auto">
              <Plus className="w-5 h-5 mr-2" /> New Patient
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center space-x-4">
            <div className="bg-blue-100 p-4 rounded-full text-blue-600"><Users size={28} /></div>
            <div>
              <p className="text-sm text-gray-500 font-bold uppercase tracking-wider">Total Patients</p>
              <p className="text-3xl font-black text-gray-900">{totalToday}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center space-x-4">
            <div className="bg-orange-100 p-4 rounded-full text-orange-600"><Clock size={28} /></div>
            <div>
              <p className="text-sm text-gray-500 font-bold uppercase tracking-wider">Avg Wait Time</p>
              <p className="text-3xl font-black text-gray-900">{avgWait} <span className="text-base text-gray-500">mins</span></p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center space-x-4">
            <div className="bg-green-100 p-4 rounded-full text-green-600"><Check size={28} /></div>
            <div>
              <p className="text-sm text-gray-500 font-bold uppercase tracking-wider">Currently Waiting</p>
              <p className="text-3xl font-black text-gray-900">{waitingTokens.length}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <Card className="shadow-sm rounded-2xl border-none ring-1 ring-gray-200">
              <CardHeader className="bg-gray-50/50 rounded-t-2xl border-b flex flex-row items-center justify-between">
                <CardTitle className="text-xl">Now Consulting</CardTitle>
                <div className="flex items-center space-x-4 bg-white px-4 py-2 rounded-xl border">
                    <span className="font-semibold text-gray-600 uppercase tracking-widest text-xs">Doctor Status</span>
                    <DoctorStatusBadge status={doctorStatus} />
                    <select 
                    className="border-none bg-white font-bold rounded-lg p-1 text-xs ml-2 shadow-sm focus:ring-2 focus:ring-blue-500"
                    value={doctorStatus}
                    onChange={(e) => updateDoctorStatus(e.target.value)}
                    disabled={isLoading}
                    >
                    <option value="AVAILABLE">Available</option>
                    <option value="CONSULTING">Consulting</option>
                    <option value="DELAYED">Delayed</option>
                    <option value="NOT_AVAILABLE">Not Available</option>
                    </select>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="text-center p-8 bg-blue-50 rounded-xl border border-blue-100 h-full flex flex-col justify-center">
                  <div className="text-6xl font-black text-blue-700">
                    {currentToken ? currentToken.tokenNumber : '--'}
                  </div>
                  <p className="text-sm text-blue-500 font-bold uppercase tracking-widest mt-4">
                    {currentToken ? currentToken.patientName || 'Walk-in Patient' : 'Awaiting Patient'}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm rounded-2xl border-none ring-1 ring-gray-200 flex flex-col min-h-[400px]">
              <CardHeader className="bg-gray-50/50 rounded-t-2xl border-b p-0">
                 <div className="p-4 border-b border-gray-100 bg-white sticky top-0 z-10 flex space-x-2">
                  <div className="relative flex-1">
                    <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input 
                      type="text"
                      placeholder="Search patient name or token..."
                      className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <Button variant="outline" className="px-3 rounded-xl border-gray-200 text-gray-600">
                    <Filter className="w-5 h-5" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0 flex-1 overflow-hidden flex flex-col">
                <div className="overflow-x-auto flex-1">
                  <table className="w-full text-left min-w-[600px]">
                    <thead className="bg-gray-50/50 sticky top-0 z-10">
                      <tr className="border-b bg-white">
                        <th className="py-4 px-6 font-bold text-gray-500 uppercase tracking-wider text-xs">Token</th>
                        <th className="py-4 px-6 font-bold text-gray-500 uppercase tracking-wider text-xs">Patient Name</th>
                        <th className="py-4 px-6 font-bold text-gray-500 uppercase tracking-wider text-xs">Payment</th>
                        <th className="py-4 px-6 font-bold text-gray-500 uppercase tracking-wider text-xs text-right">Manage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTokens.map(token => (
                        <tr key={token._id} className="border-b hover:bg-gray-50 transition-colors">
                          <td className="py-4 px-6 font-black text-lg">{token.tokenNumber}</td>
                          <td className="py-4 px-6 font-semibold text-gray-700">{token.patientName || 'Walk-in Patient'}</td>
                          <td className="py-4 px-6 text-gray-500 text-sm">
                            {token.paymentStatus === 'PAID' ? (
                              <span className="text-green-600 font-bold flex items-center">
                                Paid (${token.amount}) {token.paymentMethod && <span className="ml-1 text-xs bg-green-100 px-2 py-0.5 rounded-md uppercase">{token.paymentMethod}</span>}
                              </span>
                            ) : (
                              <div className="flex flex-col space-y-1">
                                <span className="text-red-600 font-bold">Unpaid (${token.amount})</span>
                                <select 
                                  className="text-xs bg-gray-50 border border-gray-200 rounded p-1 font-bold text-gray-600 outline-none"
                                  onChange={(e) => { if(e.target.value) updatePaymentStatus(token._id, 'PAID', e.target.value); }}
                                  defaultValue=""
                                >
                                  <option value="" disabled>Mark Paid via...</option>
                                  <option value="CASH">Cash</option>
                                  <option value="CARD">Card</option>
                                  <option value="UPI">UPI</option>
                                </select>
                              </div>
                            )}
                          </td>
                          <td className="py-4 px-6 text-right space-x-2">
                            <Button onClick={() => updateTokenStatus(token._id, 'MISSED')} variant="outline" size="sm" className="text-orange-600 border-orange-200 hover:bg-orange-50 font-bold">Missed</Button>
                            <Button onClick={() => updateTokenStatus(token._id, 'CANCELLED')} variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50 font-bold">Cancel</Button>
                          </td>
                        </tr>
                      ))}
                      {filteredTokens.length === 0 && (
                        <tr>
                          <td colSpan={4} className="py-12 text-center text-gray-400 font-medium text-lg">No patients found in queue</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <Card className="shadow-sm rounded-2xl border-none ring-1 ring-gray-200">
              <CardHeader className="bg-gray-50/50 rounded-t-2xl border-b">
                <CardTitle className="text-xl">Quick Controls</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 pt-6">
                <Button onClick={callNext} disabled={isLoading || waitingTokens.length === 0} className="w-full bg-green-600 hover:bg-green-700 text-white text-lg py-6 rounded-xl shadow-md justify-start px-6">
                  <Play className="mr-3 h-5 w-5" /> Call Next
                </Button>
                <Button onClick={() => setIsMissedModalOpen(true)} className="w-full bg-orange-100 hover:bg-orange-200 text-orange-800 text-lg py-6 rounded-xl shadow-sm border border-orange-200 font-bold justify-start px-6">
                  <Users className="mr-3 h-5 w-5" /> Missed Patients ({missedTokens.length})
                </Button>
              </CardContent>
            </Card>

            <Card className="shadow-sm rounded-2xl border-none ring-1 ring-purple-200 bg-purple-50/10">
              <CardHeader className="bg-purple-50/50 rounded-t-2xl border-b border-purple-100">
                <CardTitle className="text-lg text-purple-900 flex items-center">
                  <Check className="w-5 h-5 mr-2 text-purple-600" /> Patient Checkout Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {actionRequiredTokens.length > 0 ? (
                  <ul className="divide-y divide-purple-100">
                    {actionRequiredTokens.map((token) => (
                      <li key={token._id} className="p-4 hover:bg-purple-50">
                        <div className="font-bold text-gray-900">{token.patientName || 'Walk-in'} <span className="text-purple-600 text-sm">(Token {token.tokenNumber})</span></div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {token.followUpNeeded && (
                            <button 
                              onClick={() => toggleFollowUp(token._id, !!token.followUpBooked)}
                              disabled={isLoading}
                              className={`text-xs font-black px-3 py-1.5 rounded-lg border flex items-center transition-all ${token.followUpBooked ? 'bg-green-100 text-green-700 border-green-200' : 'bg-purple-100 text-purple-700 border-purple-200 hover:bg-purple-200'}`}
                            >
                              {token.followUpBooked && <Check className="w-3 h-3 mr-1" />}
                              {token.followUpBooked ? 'Follow-up Booked' : 'Book Follow-up'}
                            </button>
                          )}
                          {token.labRequests?.map((lab: string) => {
                            const isCompleted = token.completedLabs?.includes(lab);
                            return (
                              <button 
                                key={lab} 
                                onClick={() => toggleLabStatus(token._id, lab, isCompleted)}
                                disabled={isLoading}
                                className={`text-xs font-black px-3 py-1.5 rounded-lg border flex items-center transition-all ${isCompleted ? 'bg-green-100 text-green-700 border-green-200' : 'bg-indigo-100 text-indigo-700 border-indigo-200 hover:bg-indigo-200'}`}
                              >
                                {isCompleted && <Check className="w-3 h-3 mr-1" />}
                                {lab} {isCompleted ? 'Completed' : 'Pending'}
                              </button>
                            );
                          })}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="p-8 text-center text-gray-400 font-medium text-sm">No pending checkouts required today.</div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {isMissedModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-3xl animate-in fade-in zoom-in duration-200 max-h-[80vh] flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-orange-800 flex items-center"><Users className="mr-2" /> Missed Patients</h2>
              <button onClick={() => setIsMissedModalOpen(false)} className="text-gray-400 hover:text-gray-600 bg-gray-100 p-2 rounded-full transition-colors"><X size={20} /></button>
            </div>
            
            <div className="overflow-y-auto flex-1 pr-2">
              {missedTokens.length === 0 ? (
                <div className="text-center py-12 text-gray-400 font-medium text-lg bg-gray-50 rounded-2xl border border-dashed">
                  No missed patients today. Great!
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b bg-orange-50/50 sticky top-0">
                      <th className="py-4 px-6 font-bold text-orange-600 uppercase tracking-wider text-xs rounded-tl-xl">Token</th>
                      <th className="py-4 px-6 font-bold text-gray-500 uppercase tracking-wider text-xs">Patient Info</th>
                      <th className="py-4 px-6 font-bold text-gray-500 uppercase tracking-wider text-xs">Payment</th>
                      <th className="py-4 px-6 font-bold text-gray-500 uppercase tracking-wider text-xs text-right rounded-tr-xl">Manage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {missedTokens.map(token => (
                      <tr key={token._id} className="border-b hover:bg-orange-50/50 transition-colors">
                        <td className="py-4 px-6 font-black text-lg text-orange-900">{token.tokenNumber}</td>
                        <td className="py-4 px-6">
                          <div className="font-semibold text-gray-800">{token.patientName || 'Walk-in Patient'}</div>
                          {token.phoneNumber && <div className="text-sm text-gray-500">{token.phoneNumber}</div>}
                        </td>
                        <td className="py-4 px-6">
                          {token.paymentStatus === 'PAID' ? (
                            <div className="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold">
                              <Check className="w-3 h-3 mr-1" /> Paid (${token.amount}) {token.paymentMethod && <span className="ml-1 uppercase text-green-800 bg-green-200 px-1 rounded">{token.paymentMethod}</span>}
                            </div>
                          ) : (
                            <div className="flex items-center space-x-2">
                              <div className="inline-flex items-center px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold">
                                Unpaid (${token.amount})
                              </div>
                              <select 
                                className="text-xs bg-white border border-gray-200 rounded p-1 font-bold text-gray-600 outline-none"
                                onChange={(e) => { if(e.target.value) updatePaymentStatus(token._id, 'PAID', e.target.value); }}
                                defaultValue=""
                              >
                                <option value="" disabled>Mark Paid...</option>
                                <option value="CASH">Cash</option>
                                <option value="CARD">Card</option>
                                <option value="UPI">UPI</option>
                              </select>
                            </div>
                          )}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <Button 
                            onClick={() => { updateTokenStatus(token._id, 'WAITING'); setIsMissedModalOpen(false); }} 
                            variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50 font-bold"
                          >
                            Recall to Queue
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Patient Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-gray-900">Add New Patient</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 bg-gray-100 p-2 rounded-full transition-colors"><X size={20} /></button>
            </div>
            <form onSubmit={generateToken}>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Patient Name</label>
                  <input 
                    type="text" 
                    required
                    className="w-full p-4 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-gray-50 text-gray-900 font-medium"
                    placeholder="e.g. John Doe"
                    value={newPatient.name}
                    onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
                  />
                </div>
                <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Patient Phone Number (For SMS)</label>
                <input
                  type="tel"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-gray-50"
                  placeholder="+1 (555) 000-0000"
                  value={newPatient.phone}
                  onChange={e => setNewPatient({...newPatient, phone: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Consultation Fee ($)</label>
                  <input
                    type="number"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-gray-50"
                    value={newPatient.amount}
                    onChange={e => setNewPatient({...newPatient, amount: Number(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Payment Status</label>
                  <select
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-gray-50 font-bold"
                    value={newPatient.paymentStatus}
                    onChange={e => setNewPatient({...newPatient, paymentStatus: e.target.value as 'PAID'|'UNPAID'})}
                  >
                    <option value="UNPAID">🔴 Unpaid</option>
                    <option value="PAID">🟢 Paid Upfront</option>
                  </select>
                </div>
                {newPatient.paymentStatus === 'PAID' && (
                  <div className="col-span-2">
                    <label className="block text-sm font-bold text-gray-700 mb-2">Payment Method</label>
                    <div className="flex space-x-3">
                      {['CASH', 'CARD', 'UPI'].map(method => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setNewPatient({...newPatient, paymentMethod: method})}
                          className={`flex-1 py-2 border rounded-xl font-bold transition-all ${newPatient.paymentMethod === method ? 'bg-blue-600 text-white border-blue-600 shadow-md' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              </div>
              <div className="mt-8 flex space-x-3">
                <Button type="button" onClick={() => setIsModalOpen(false)} variant="outline" className="flex-1 py-6 rounded-xl font-bold border-2">Cancel</Button>
                <Button type="submit" disabled={isLoading} className="flex-1 bg-blue-600 hover:bg-blue-700 py-6 rounded-xl font-bold text-white shadow-md">Generate Token</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
