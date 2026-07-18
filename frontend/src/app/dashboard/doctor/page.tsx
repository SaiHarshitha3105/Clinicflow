"use client";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useSocket } from '@/context/SocketContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Play, LogOut, Clock, Activity, FileText, Check, AlertTriangle } from 'lucide-react';
import Image from 'next/image';
import { DesktopSidebar } from '@/components/DesktopSidebar';

export default function DoctorDashboard() {
  const router = useRouter();
  const { socket } = useSocket();
  const [tokens, setTokens] = useState<any[]>([]);
  const [doctorStatus, setDoctorStatus] = useState('AVAILABLE');
  const [isLoading, setIsLoading] = useState(false);
  const [notes, setNotes] = useState('');
  const [history, setHistory] = useState<any[]>([]);
  
  // Power features state
  const [labRequests, setLabRequests] = useState<string[]>([]);
  const [followUpNeeded, setFollowUpNeeded] = useState(false);
  const [analytics, setAnalytics] = useState({ patientsSeen: 0, avgDurationMs: 0 });
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  
  // Timer state
  const [elapsedTime, setElapsedTime] = useState('00:00');

  const fetchData = async () => {
    try {
      const [queueRes, doctorRes, analyticsRes] = await Promise.all([
        api.get('/queue'),
        api.get('/doctor/status'),
        api.get('/queue/analytics/today')
      ]);
      setTokens(queueRes.data);
      setDoctorStatus(doctorRes.data?.status || 'AVAILABLE');
      setAnalytics(analyticsRes.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchData();
    if (socket) {
      socket.on('queue_updated', fetchData);
      socket.on('doctor_status_changed', (doc) => setDoctorStatus(doc.status));
    }
    return () => {
      if (socket) {
        socket.off('queue_updated');
        socket.off('doctor_status_changed');
      }
    };
  }, [socket]);

  const currentToken = tokens.find(t => t.status === 'CONSULTING');
  const waitingTokens = tokens.filter(t => t.status === 'WAITING');
  const todayLabTokens = tokens.filter(t => t.labRequests && t.labRequests.length > 0);

  // Update timer every second
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (currentToken && currentToken.consultationStartTime) {
      const start = new Date(currentToken.consultationStartTime).getTime();
      interval = setInterval(() => {
        const now = new Date().getTime();
        const diff = now - start;
        const minutes = Math.floor(diff / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);
        setElapsedTime(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      }, 1000);
    } else {
      setElapsedTime('00:00');
    }
    
    // Auto-populate clinical fields when current token changes
    if (currentToken) {
      setNotes(currentToken.consultationNotes || '');
      setLabRequests(currentToken.labRequests || []);
      setFollowUpNeeded(currentToken.followUpNeeded || false);
    } else {
      setNotes('');
      setLabRequests([]);
      setFollowUpNeeded(false);
      setHistory([]);
    }

    // Fetch history
    if (currentToken && currentToken.phoneNumber) {
      api.get(`/queue/history/${encodeURIComponent(currentToken.phoneNumber)}`)
        .then(res => setHistory(res.data))
        .catch(err => console.error('Failed to fetch history', err));
    }

    return () => clearInterval(interval);
  }, [currentToken]);

  const finishConsultation = async () => {
    if (!currentToken) return;
    setIsLoading(true);
    // Save clinical data automatically before finishing
    await api.put(`/queue/token/${currentToken._id}/clinical`, { 
      consultationNotes: notes,
      labRequests,
      followUpNeeded
    });
    await api.put(`/queue/token/${currentToken._id}/status`, { status: 'COMPLETED' });
    setIsLoading(false);
    fetchData(); // Refresh analytics
  };

  const saveClinicalData = async () => {
    if (!currentToken) return;
    setIsLoading(true);
    try {
      await api.put(`/queue/token/${currentToken._id}/clinical`, { 
        consultationNotes: notes,
        labRequests,
        followUpNeeded
      });
      alert('Clinical data saved successfully!');
    } catch (error) {
      console.error(error);
      alert('Failed to save data');
    } finally {
      setIsLoading(false);
    }
  };

  const sendAlert = async (message: string) => {
    try {
      await api.post('/queue/alerts', { message });
      setIsAlertOpen(false);
    } catch (error) {
      console.error('Failed to send alert');
    }
  };

  const toggleLab = (lab: string) => {
    setLabRequests(prev => prev.includes(lab) ? prev.filter(l => l !== lab) : [...prev, lab]);
  };

  const updateDoctorStatus = async (status: string) => {
    setIsLoading(true);
    await api.put('/doctor/status', { status });
    setIsLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('clinicflow_token');
    localStorage.removeItem('clinicflow_user');
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      <DesktopSidebar role="DOCTOR" />
      
      <div className="flex-1 lg:ml-64 p-4 lg:p-8 mt-16 lg:mt-0">
        {/* Desktop Header */}
        <header className="flex flex-col md:flex-row md:justify-between md:items-center bg-white p-6 rounded-3xl shadow-sm border border-gray-200 mb-8 space-y-4 md:space-y-0">
          <div>
            <h1 className="text-2xl lg:text-3xl font-black text-gray-900 tracking-tight">Clinical Workstation</h1>
            <p className="text-gray-500 font-medium text-sm lg:text-base">Manage your active consultations and clinical data</p>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6 w-full md:w-auto">
            <div className="relative">
              <Button onClick={() => setIsAlertOpen(!isAlertOpen)} variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 font-bold">
                <AlertTriangle className="w-5 h-5 mr-2" /> Send Alert
              </Button>
              {isAlertOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
                  <div className="p-3 text-xs font-bold text-gray-400 uppercase tracking-widest bg-gray-50 border-b">Ping Reception</div>
                  <button onClick={() => sendAlert('Need Nurse Assistance in Room')} className="w-full text-left px-4 py-3 text-sm font-semibold hover:bg-gray-50 border-b">Need Nurse Assistance</button>
                  <button onClick={() => sendAlert('Running 15 mins behind schedule')} className="w-full text-left px-4 py-3 text-sm font-semibold hover:bg-gray-50 border-b">Running 15 mins behind</button>
                  <button onClick={() => sendAlert('Ready for next patient')} className="w-full text-left px-4 py-3 text-sm font-semibold hover:bg-gray-50">Ready for next patient</button>
                </div>
              )}
            </div>

            <div className="hidden sm:block h-8 w-px bg-gray-200"></div>

            <div className="flex items-center bg-gray-50 px-4 py-3 rounded-xl border border-gray-200 w-full sm:w-auto justify-between sm:justify-start">
              <span className="font-semibold text-gray-600 uppercase tracking-widest text-sm mr-2">My Status</span>
              <select 
                className="border-none bg-transparent font-bold text-gray-900 focus:ring-0 cursor-pointer"
                value={doctorStatus}
                onChange={(e) => updateDoctorStatus(e.target.value)}
                disabled={isLoading}
              >
                <option value="AVAILABLE">🟢 Available</option>
                <option value="CONSULTING">🔵 Consulting</option>
                <option value="DELAYED">🟠 Delayed</option>
                <option value="NOT_AVAILABLE">🔴 Break / Unavailable</option>
              </select>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Active Consultation Room */}
          <div className="lg:col-span-8 space-y-6">
            <Card className="shadow-xl rounded-3xl border-none ring-1 ring-blue-100 bg-white overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-2 bg-blue-600"></div>
              <CardContent className="p-8">
                {currentToken ? (
                  <div className="flex flex-col h-full space-y-8">
                    <div className="flex flex-col md:flex-row md:justify-between md:items-start space-y-4 md:space-y-0">
                      <div>
                        <h2 className="text-sm font-bold text-blue-600 uppercase tracking-widest mb-1">Current Patient</h2>
                        <div className="text-5xl lg:text-7xl font-black text-gray-900 tracking-tighter">{currentToken.tokenNumber}</div>
                        <div className="text-xl lg:text-2xl font-semibold text-gray-600 mt-2">{currentToken.patientName || 'Walk-in Patient'}</div>
                      </div>
                      
                      <div className="flex flex-col items-end">
                        <div className="bg-blue-50 text-blue-700 px-6 py-4 rounded-2xl border border-blue-100 flex items-center shadow-inner">
                          <Clock className="w-6 h-6 mr-3 text-blue-500 animate-pulse" />
                          <div className="text-4xl font-mono font-bold tracking-tight">{elapsedTime}</div>
                        </div>
                        <span className="text-xs text-gray-400 font-medium uppercase mt-2 mr-2 tracking-widest">Elapsed Time</span>
                      </div>
                    </div>

                    <div className="flex-1 space-y-6">
                      {/* Consultation Notes */}
                      <div>
                        <label className="flex items-center text-sm font-bold text-gray-700 mb-3 uppercase tracking-wider">
                          <FileText className="w-4 h-4 mr-2" /> Clinical Notes & Prescriptions
                        </label>
                        <textarea 
                          className="w-full h-48 p-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none font-medium text-gray-800"
                          placeholder="Type clinical notes, symptoms, or prescriptions here..."
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                        ></textarea>
                      </div>

                      {/* Lab Toggles & Actions */}
                      <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
                        <h3 className="text-sm font-bold text-gray-600 uppercase tracking-widest mb-4">Post-Consultation Actions</h3>
                        <div className="flex flex-wrap gap-4">
                          {['Blood Test', 'X-Ray', 'MRI', 'Urine Test'].map(lab => (
                            <label key={lab} className="flex items-center space-x-2 bg-white px-4 py-2 rounded-xl border border-gray-200 cursor-pointer hover:border-blue-300 transition-colors">
                              <input type="checkbox" checked={labRequests.includes(lab)} onChange={() => toggleLab(lab)} className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4" />
                            <span className="font-bold text-gray-700">{lab}</span>
                          </label>
                        ))}
                      </div>
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <label className="flex items-center space-x-2 bg-purple-50 px-4 py-3 rounded-xl border border-purple-200 cursor-pointer hover:border-purple-400 transition-colors w-full sm:w-auto">
                          <input type="checkbox" checked={followUpNeeded} onChange={(e) => setFollowUpNeeded(e.target.checked)} className="rounded text-purple-600 focus:ring-purple-500 w-5 h-5" />
                          <span className="font-bold text-purple-800">Requires Follow-up Booking</span>
                        </label>
                      </div>
                    </div>

                      <div className="flex justify-end mt-4">
                        <Button onClick={saveClinicalData} disabled={isLoading} variant="outline" className="text-blue-600 border-blue-200 hover:bg-blue-50 font-bold px-8">
                          Save Progress
                        </Button>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-gray-100">
                      <Button onClick={finishConsultation} disabled={isLoading} className="w-full bg-green-600 hover:bg-green-700 text-white text-xl py-8 rounded-2xl shadow-lg font-black tracking-wide flex items-center justify-center transition-transform active:scale-[0.98]">
                        <Check className="mr-3 h-6 w-6" /> Finish Consultation
                      </Button>
                    </div>

                    {/* Patient Medical History */}
                    {currentToken.phoneNumber && (
                      <div className="pt-8 border-t border-gray-100">
                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                          <Activity className="w-5 h-5 mr-2 text-blue-500" /> Past Medical History
                        </h3>
                        {history.length > 0 ? (
                          <div className="space-y-4">
                            {history.map(visit => (
                              <div key={visit._id} className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                                <div className="text-sm font-bold text-gray-500 mb-2">
                                  {new Date(visit.createdAt).toLocaleDateString()} - Token {visit.tokenNumber}
                                </div>
                                <p className="text-gray-800 font-medium whitespace-pre-wrap">{visit.consultationNotes}</p>
                                {visit.labRequests && visit.labRequests.length > 0 && (
                                  <div className="mt-3 flex flex-wrap gap-2">
                                    {visit.labRequests.map((lab: string) => {
                                      const isCompleted = visit.completedLabs?.includes(lab);
                                      return (
                                        <span key={lab} className={`text-xs font-bold px-2 py-1 rounded border flex items-center ${isCompleted ? 'bg-green-50 text-green-700 border-green-200' : 'bg-orange-50 text-orange-700 border-orange-200'}`}>
                                          {isCompleted ? <Check className="w-3 h-3 mr-1" /> : <Clock className="w-3 h-3 mr-1" />}
                                          {lab}
                                        </span>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="bg-gray-50 p-6 rounded-xl border border-dashed border-gray-300 text-center text-gray-500 font-medium">
                            No past medical history found for this phone number.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="py-32 flex flex-col items-center justify-center text-center">
                    <div className="bg-gray-50 p-6 rounded-full mb-6">
                      <Activity className="w-16 h-16 text-gray-300" />
                    </div>
                    <h2 className="text-3xl font-black text-gray-400 mb-2">Room is Empty</h2>
                    <p className="text-gray-400 font-medium text-lg">Waiting for the receptionist to call the next patient...</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Upcoming Queue Sidebar & Analytics */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Daily Analytics Widget */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-indigo-600 p-6 rounded-3xl shadow-lg text-white">
                <div className="text-indigo-200 text-xs font-bold uppercase tracking-widest mb-2">Patients Seen</div>
                <div className="text-4xl font-black">{analytics.patientsSeen}</div>
              </div>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
                <div className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">Avg Time</div>
                <div className="text-3xl font-black text-gray-800">
                  {Math.floor(analytics.avgDurationMs / 60000)}m {Math.floor((analytics.avgDurationMs % 60000) / 1000)}s
                </div>
              </div>
            </div>

            {/* Today's Lab Results Widget */}
            {todayLabTokens.length > 0 && (
              <Card className="shadow-sm rounded-3xl border-none ring-1 ring-blue-200 bg-blue-50/30">
                <CardHeader className="bg-blue-50/50 rounded-t-3xl border-b border-blue-100 py-4">
                  <CardTitle className="text-lg font-bold text-blue-900 flex items-center">
                    <Activity className="w-5 h-5 mr-2 text-blue-600" /> Today's Lab Results
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <ul className="divide-y divide-blue-100">
                    {todayLabTokens.map(token => (
                      <li key={token._id} className="p-4 hover:bg-blue-50/50 transition-colors">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-bold text-gray-900">{token.patientName || `Token ${token.tokenNumber}`}</span>
                          <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">{token.tokenNumber}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {token.labRequests?.map((lab: string) => {
                            const isCompleted = token.completedLabs?.includes(lab);
                            return (
                              <span key={lab} className={`text-xs font-bold px-2 py-1 rounded border flex items-center ${isCompleted ? 'bg-green-100 text-green-800 border-green-200' : 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                                {isCompleted ? <Check className="w-3 h-3 mr-1 text-green-600" /> : <Clock className="w-3 h-3 mr-1 text-gray-400" />}
                                {lab}
                              </span>
                            );
                          })}
                        </div>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            <Card className="shadow-sm rounded-3xl border-none ring-1 ring-gray-200 bg-white flex flex-col" style={{ minHeight: '400px' }}>
              <CardHeader className="bg-gray-50/50 rounded-t-3xl border-b border-gray-100 py-6">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-xl font-bold text-gray-800">Waiting Room</CardTitle>
                  <span className="bg-blue-100 text-blue-800 text-sm font-black px-3 py-1 rounded-full">{waitingTokens.length}</span>
                </div>
              </CardHeader>
              <CardContent className="p-0 overflow-y-auto flex-1">
                {waitingTokens.length > 0 ? (
                  <ul className="divide-y divide-gray-100">
                    {waitingTokens.map((token, idx) => (
                      <li key={token._id} className="p-6 hover:bg-gray-50 transition-colors flex items-center justify-between">
                        <div className="flex items-center">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm mr-4 ${idx === 0 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                            {idx + 1}
                          </div>
                          <div>
                            <div className="font-black text-lg text-gray-900">{token.tokenNumber}</div>
                            <div className="text-sm font-semibold text-gray-500">{token.patientName || 'Walk-in'}</div>
                          </div>
                        </div>
                        <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                          {idx === 0 ? 'Next' : 'Waiting'}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="p-12 text-center text-gray-400 font-medium italic">
                    The waiting room is empty.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </div>
  );
}
