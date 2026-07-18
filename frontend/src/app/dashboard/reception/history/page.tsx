"use client";
import React, { useEffect, useState } from 'react';
import api from '@/lib/api';
import { DesktopSidebar } from '@/components/DesktopSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, FileText, Check, Calendar, User, Phone, Activity, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PatientRecordsPage() {
  const [records, setRecords] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      const res = await api.get('/queue/records');
      setRecords(res.data);
    } catch (error) {
      console.error('Error fetching records:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredRecords = records.filter(r => 
    (r.patientName && r.patientName.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (r.phoneNumber && r.phoneNumber.includes(searchQuery)) ||
    (r.tokenNumber && r.tokenNumber.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      <DesktopSidebar role="RECEPTIONIST" />
      
      <div className="flex-1 lg:ml-64 p-4 lg:p-8 mt-16 lg:mt-0 overflow-x-hidden">
        <header className="flex flex-col md:flex-row md:justify-between md:items-center bg-white p-6 rounded-3xl shadow-sm border border-gray-200 mb-8 space-y-4 md:space-y-0">
          <div>
            <h1 className="text-2xl lg:text-3xl font-black text-gray-900 tracking-tight">Patient Records</h1>
            <p className="text-gray-500 font-medium text-sm lg:text-base">Search and view historical consultation data.</p>
          </div>
        </header>

        <Card className="shadow-sm rounded-3xl border-none ring-1 ring-gray-200">
          <CardHeader className="bg-white rounded-t-3xl border-b p-6 sticky top-0 z-10">
            <div className="relative max-w-xl">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-gray-50/50 font-medium transition-all"
                placeholder="Search by patient name, phone, or token..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-12 text-center text-gray-400 font-bold">Loading records...</div>
            ) : filteredRecords.length === 0 ? (
              <div className="p-12 text-center">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">No records found</h3>
                <p className="text-gray-500">There are no historical records matching your search.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50/50">
                    <tr className="border-b border-gray-200">
                      <th className="py-4 px-6 font-bold text-gray-500 uppercase tracking-wider text-xs">Date</th>
                      <th className="py-4 px-6 font-bold text-gray-500 uppercase tracking-wider text-xs">Patient</th>
                      <th className="py-4 px-6 font-bold text-gray-500 uppercase tracking-wider text-xs">Token</th>
                      <th className="py-4 px-6 font-bold text-gray-500 uppercase tracking-wider text-xs">Payment</th>
                      <th className="py-4 px-6 font-bold text-gray-500 uppercase tracking-wider text-xs text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRecords.map(record => (
                      <tr key={record._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="py-4 px-6 font-medium text-gray-900 whitespace-nowrap">
                          {new Date(record.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td className="py-4 px-6">
                          <div className="font-bold text-gray-900">{record.patientName || 'Unknown Patient'}</div>
                          {record.phoneNumber && <div className="text-sm text-gray-500">{record.phoneNumber}</div>}
                        </td>
                        <td className="py-4 px-6 font-black text-gray-700">{record.tokenNumber}</td>
                        <td className="py-4 px-6">
                          {record.paymentStatus === 'PAID' ? (
                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold">
                              <Check className="w-3 h-3 mr-1" /> Paid (${record.amount}) {record.paymentMethod && `via ${record.paymentMethod}`}
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold">
                              Unpaid (${record.amount})
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <Button 
                            onClick={() => setSelectedRecord(record)}
                            variant="outline" size="sm" className="font-bold text-blue-600 border-blue-200 hover:bg-blue-50"
                          >
                            View Details
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Record Details Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-2xl animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-gray-900">Consultation Details</h2>
              <button onClick={() => setSelectedRecord(null)} className="text-gray-400 hover:text-gray-600 bg-gray-100 p-2 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <div className="flex items-center text-gray-500 text-sm font-bold uppercase tracking-wider mb-2"><User className="w-4 h-4 mr-2" /> Patient</div>
                <div className="text-xl font-black text-gray-900">{selectedRecord.patientName || 'Unknown Patient'}</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <div className="flex items-center text-gray-500 text-sm font-bold uppercase tracking-wider mb-2"><Calendar className="w-4 h-4 mr-2" /> Date</div>
                <div className="text-xl font-black text-gray-900">
                  {new Date(selectedRecord.createdAt).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                </div>
              </div>
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <div className="flex items-center text-gray-500 text-sm font-bold uppercase tracking-wider mb-2"><FileText className="w-4 h-4 mr-2" /> Token Info</div>
                <div className="text-xl font-black text-blue-600 mb-1">{selectedRecord.tokenNumber}</div>
                <div className="text-sm font-bold text-gray-600">
                  Payment: {selectedRecord.paymentStatus === 'PAID' ? <span className="text-green-600">Paid (${selectedRecord.amount}) {selectedRecord.paymentMethod && `via ${selectedRecord.paymentMethod}`}</span> : <span className="text-red-600">Unpaid (${selectedRecord.amount})</span>}
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-gray-500 uppercase tracking-wider text-sm mb-3">Consultation Notes</h3>
              <div className="bg-blue-50/50 border border-blue-100 p-5 rounded-2xl text-gray-800 leading-relaxed min-h-[100px]">
                {selectedRecord.consultationNotes ? selectedRecord.consultationNotes : <span className="text-gray-400 italic">No notes recorded for this session.</span>}
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
