"use client";
import React, { useEffect, useState } from 'react';
import api from '@/lib/api';
import { DesktopSidebar } from '@/components/DesktopSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CreditCard, Banknote, Smartphone, Check, Search, DollarSign } from 'lucide-react';
import { useSocket } from '@/context/SocketContext';
import QRCode from 'react-qr-code';

export default function BillingPage() {
  const [tokens, setTokens] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedToken, setSelectedToken] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'CARD' | 'UPI'>('UPI');
  const [isLoading, setIsLoading] = useState(false);
  const { socket } = useSocket();

  const fetchTokens = async () => {
    try {
      const res = await api.get('/queue');
      setTokens(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchTokens();
    if (socket) {
      socket.on('queue_updated', fetchTokens);
    }
    return () => {
      if (socket) socket.off('queue_updated');
    };
  }, [socket]);

  const unpaidTokens = tokens.filter(t => t.paymentStatus === 'UNPAID');
  const paidTokens = tokens.filter(t => t.paymentStatus === 'PAID');

  const filteredUnpaid = unpaidTokens.filter(t => 
    t.tokenNumber.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (t.patientName && t.patientName.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const processPayment = async () => {
    if (!selectedToken) return;
    setIsLoading(true);
    try {
      await api.put(`/queue/token/${selectedToken._id}/payment`, {
        paymentStatus: 'PAID',
        paymentMethod
      });
      setSelectedToken(null);
      fetchTokens();
    } catch (e) {
      console.error('Failed to process payment');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      <DesktopSidebar role="RECEPTIONIST" />
      
      <div className="flex-1 lg:ml-64 p-4 lg:p-8 mt-16 lg:mt-0 overflow-x-hidden">
        <header className="mb-8">
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Billing & Payments</h1>
          <p className="text-gray-500 font-medium mt-1">Manage patient payments and checkouts</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Patient List */}
          <div className="lg:col-span-8 space-y-6">
            <Card className="shadow-sm rounded-3xl border-none ring-1 ring-gray-200 bg-white">
              <CardHeader className="bg-white border-b border-gray-100 p-6 rounded-t-3xl">
                <div className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0">
                  <CardTitle className="text-xl font-bold flex items-center text-gray-800">
                    <CreditCard className="w-5 h-5 mr-3 text-indigo-500" /> Pending Payments
                  </CardTitle>
                  <div className="relative w-full md:w-64">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input 
                      type="text"
                      placeholder="Search patient..."
                      className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50/50">
                        <th className="py-4 px-6 font-bold text-gray-500 uppercase tracking-wider text-xs">Token</th>
                        <th className="py-4 px-6 font-bold text-gray-500 uppercase tracking-wider text-xs">Patient</th>
                        <th className="py-4 px-6 font-bold text-gray-500 uppercase tracking-wider text-xs">Due Amount</th>
                        <th className="py-4 px-6 font-bold text-gray-500 uppercase tracking-wider text-xs text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredUnpaid.map(token => (
                        <tr key={token._id} className="hover:bg-blue-50/30 transition-colors">
                          <td className="py-4 px-6 font-black text-gray-900">{token.tokenNumber}</td>
                          <td className="py-4 px-6">
                            <div className="font-semibold text-gray-800">{token.patientName || 'Walk-in'}</div>
                            {token.labRequests?.length > 0 && (
                              <div className="text-xs text-indigo-600 font-bold mt-1">Includes Lab Fees</div>
                            )}
                          </td>
                          <td className="py-4 px-6 font-black text-red-600">${token.amount || 0}</td>
                          <td className="py-4 px-6 text-right">
                            <Button onClick={() => setSelectedToken(token)} className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-6">
                              Collect Payment
                            </Button>
                          </td>
                        </tr>
                      ))}
                      {filteredUnpaid.length === 0 && (
                        <tr>
                          <td colSpan={4} className="py-16 text-center text-gray-400 font-medium">
                            No pending payments found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm rounded-3xl border-none ring-1 ring-gray-200">
              <CardHeader className="bg-white rounded-t-3xl border-b border-gray-100 p-6">
                <CardTitle className="text-lg font-bold flex items-center text-gray-800">
                  <Check className="w-5 h-5 mr-2 text-green-500" /> Settled Today
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="p-4 grid grid-cols-2 md:grid-cols-3 gap-4">
                  {paidTokens.map(token => (
                    <div key={token._id} className="border border-green-100 bg-green-50/30 p-4 rounded-2xl flex items-center justify-between">
                      <div>
                        <div className="font-black text-gray-900">{token.tokenNumber}</div>
                        <div className="text-xs font-bold text-gray-500">{token.patientName || 'Walk-in'}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-black text-green-700">${token.amount || 0}</div>
                        <div className="text-[10px] font-black text-green-600 uppercase tracking-widest">{token.paymentMethod || 'PAID'}</div>
                      </div>
                    </div>
                  ))}
                  {paidTokens.length === 0 && (
                    <div className="col-span-3 py-8 text-center text-gray-400 font-medium">No payments settled yet today.</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Pane: Checkout Sidebar */}
          <div className="lg:col-span-4">
            {selectedToken ? (
              <Card className="shadow-2xl rounded-3xl border-none ring-1 ring-blue-200 bg-white sticky top-8 overflow-hidden">
                <div className="h-2 w-full bg-blue-600"></div>
                <CardHeader className="p-6 border-b border-gray-100 bg-gray-50/50">
                  <CardTitle className="text-xl font-black text-gray-900">Checkout Process</CardTitle>
                  <div className="text-sm font-medium text-gray-500">Token {selectedToken.tokenNumber} - {selectedToken.patientName || 'Walk-in'}</div>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  
                  <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center">
                    <div className="text-sm font-bold text-red-400 uppercase tracking-widest mb-1">Total Due</div>
                    <div className="text-5xl font-black text-red-600">${selectedToken.amount || 0}</div>
                  </div>

                  <div className="pt-2">
                    <label className="block text-sm font-bold text-gray-700 mb-3 uppercase tracking-wider">Select Payment Method</label>
                    <div className="grid grid-cols-1 gap-3">
                      <button 
                        onClick={() => setPaymentMethod('CASH')}
                        className={`flex items-center p-4 rounded-2xl border-2 transition-all ${paymentMethod === 'CASH' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}
                      >
                        <Banknote className={`w-6 h-6 mr-3 ${paymentMethod === 'CASH' ? 'text-green-600' : 'text-gray-400'}`} />
                        <span className={`font-bold ${paymentMethod === 'CASH' ? 'text-green-800' : 'text-gray-600'}`}>Cash Payment</span>
                      </button>
                      <button 
                        onClick={() => setPaymentMethod('CARD')}
                        className={`flex items-center p-4 rounded-2xl border-2 transition-all ${paymentMethod === 'CARD' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}
                      >
                        <CreditCard className={`w-6 h-6 mr-3 ${paymentMethod === 'CARD' ? 'text-blue-600' : 'text-gray-400'}`} />
                        <span className={`font-bold ${paymentMethod === 'CARD' ? 'text-blue-800' : 'text-gray-600'}`}>Card (Swipe/Tap)</span>
                      </button>
                      <button 
                        onClick={() => setPaymentMethod('UPI')}
                        className={`flex items-center p-4 rounded-2xl border-2 transition-all ${paymentMethod === 'UPI' ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-gray-300'}`}
                      >
                        <Smartphone className={`w-6 h-6 mr-3 ${paymentMethod === 'UPI' ? 'text-purple-600' : 'text-gray-400'}`} />
                        <span className={`font-bold ${paymentMethod === 'UPI' ? 'text-purple-800' : 'text-gray-600'}`}>UPI / Online Transfer</span>
                      </button>
                    </div>
                  </div>

                  {paymentMethod === 'UPI' && (
                    <div className="bg-purple-50 border border-purple-100 rounded-2xl p-6 flex flex-col items-center justify-center space-y-4 animate-in zoom-in duration-300">
                      <div className="text-sm font-bold text-purple-600 uppercase tracking-widest text-center">Scan to Pay via UPI</div>
                      <div className="bg-white p-4 rounded-2xl shadow-sm border border-purple-100">
                        <QRCode 
                          value={`upi://pay?pa=clinicflow@upi&pn=ClinicFlow&am=${selectedToken.amount || 0}&cu=INR`} 
                          size={160} 
                          fgColor="#4c1d95" // purple-900
                        />
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-purple-500 font-bold uppercase mb-1">Hospital UPI ID</div>
                        <div className="text-lg font-black text-purple-900 font-mono tracking-tight bg-purple-100 px-4 py-2 rounded-xl">clinicflow@upi</div>
                      </div>
                    </div>
                  )}

                  <div className="pt-4 space-y-3 border-t border-gray-100">
                    <Button 
                      onClick={processPayment} 
                      disabled={isLoading}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white text-lg py-7 rounded-2xl font-black shadow-lg"
                    >
                      Confirm & Settle
                    </Button>
                    <Button 
                      onClick={() => setSelectedToken(null)} 
                      variant="ghost"
                      className="w-full text-gray-500 hover:text-gray-700 font-bold"
                    >
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="bg-gray-100 rounded-3xl border border-dashed border-gray-300 h-64 flex flex-col items-center justify-center text-center p-6">
                <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                  <DollarSign className="w-8 h-8 text-gray-300" />
                </div>
                <h3 className="text-xl font-bold text-gray-400 mb-1">Select a patient</h3>
                <p className="text-gray-400 font-medium text-sm">Click "Collect Payment" from the list to process checkout.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
