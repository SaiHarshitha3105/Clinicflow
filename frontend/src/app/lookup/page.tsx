"use client";
import React, { useState, useEffect, useRef } from 'react';
import api from '@/lib/api';
import { useSocket } from '@/context/SocketContext';
import { DoctorStatusBadge } from '@/components/DoctorStatusBadge';
import { EmergencyBanner } from '@/components/EmergencyBanner';
import { Search, Clock, Users, Bell, TrendingUp, TrendingDown, BellRing } from 'lucide-react';
import Image from 'next/image';

function ProgressBar({ status, patientsAhead }: { status: string, patientsAhead: number }) {
  const steps = ['WAITING', 'NEXT', 'CONSULTING', 'COMPLETED'];
  
  let currentStepIndex = 0;
  if (status === 'CONSULTING') currentStepIndex = 2;
  else if (status === 'COMPLETED') currentStepIndex = 3;
  else if (patientsAhead <= 1) currentStepIndex = 1;
  
  return (
    <div className="w-full mt-8 mb-8">
      <div className="flex justify-between mb-2 px-2">
        {steps.map((step, idx) => (
          <span key={step} className={`text-xs font-bold uppercase tracking-wider ${idx <= currentStepIndex ? 'text-blue-600' : 'text-gray-400'}`}>
            {step}
          </span>
        ))}
      </div>
      <div className="h-3 bg-gray-200 rounded-full w-full overflow-hidden flex shadow-inner">
        <div 
          className="h-full bg-blue-600 transition-all duration-1000 ease-in-out" 
          style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
        ></div>
      </div>
    </div>
  );
}

export default function PatientLookup() {
  const { socket } = useSocket();
  const [tokenNumber, setTokenNumber] = useState('');
  const [patientData, setPatientData] = useState<any>(null);
  const [error, setError] = useState('');
  const [emergency, setEmergency] = useState<any>(null);
  
  // Notification state
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [notified, setNotified] = useState(false);
  
  // SMS Notification state
  const [showPhoneInput, setShowPhoneInput] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [smsSubscribed, setSmsSubscribed] = useState(false);
  
  // Time trends
  const prevWaitTimeRef = useRef<number | null>(null);
  const [waitTrend, setWaitTrend] = useState<'UP' | 'DOWN' | 'STABLE'>('STABLE');

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!tokenNumber) return;

    try {
      const res = await api.get(`/patient/token/${tokenNumber}`);
      
      // Calculate trend
      if (prevWaitTimeRef.current !== null && res.data.estimatedWaitTime !== undefined) {
        if (res.data.estimatedWaitTime > prevWaitTimeRef.current) setWaitTrend('UP');
        else if (res.data.estimatedWaitTime < prevWaitTimeRef.current) setWaitTrend('DOWN');
        else setWaitTrend('STABLE');
      }
      prevWaitTimeRef.current = res.data.estimatedWaitTime;
      
      setPatientData(res.data);
      setError('');
    } catch (err: any) {
      setPatientData(null);
      setError(err.response?.data?.message || 'Token not found');
    }
  };

  useEffect(() => {
    if (socket) {
      socket.on('queue_updated', () => {
        if (patientData?.token?.tokenNumber) handleSearch();
      });
      socket.on('doctor_status_changed', () => {
        if (patientData?.token?.tokenNumber) handleSearch();
      });
      socket.on('emergency_alert', (evt) => {
        if (evt.active) setEmergency(evt);
        else setEmergency(null);
      });
    }

    return () => {
      if (socket) {
        socket.off('queue_updated');
        socket.off('doctor_status_changed');
        socket.off('emergency_alert');
      }
    };
  }, [socket, patientData?.token?.tokenNumber]);

  // Handle Notifications
  const handleSmsSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber) return;
    
    try {
      await api.post(`/patient/token/${patientData.token.tokenNumber}/subscribe`, { phoneNumber });
      setSmsSubscribed(true);
      setShowPhoneInput(false);
      
      // Fallback: silently request browser notifications as well
      if ('Notification' in window) {
        Notification.requestPermission().then(perm => {
          if (perm === 'granted') setNotificationsEnabled(true);
        });
      }
    } catch (error) {
      console.error("Failed to subscribe to SMS:", error);
      alert("Failed to setup SMS alerts. Please try again.");
    }
  };

  useEffect(() => {
    if (notificationsEnabled && !notified && patientData) {
      const { patientsAhead, token } = patientData;
      if (token.status === 'CONSULTING') {
        new Notification("It's your turn!", { body: `Token ${token.tokenNumber} is now consulting.` });
        setNotified(true);
      } else if (patientsAhead <= 2 && patientsAhead > 0) {
        new Notification("Get Ready!", { body: `There are only ${patientsAhead} patients ahead of you.` });
        setNotified(true);
      }
    }
  }, [patientData, notificationsEnabled, notified]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-6">
      <div className="w-full max-w-2xl mb-8">
        <div className="flex flex-col items-center mb-8">
          <Image src="/logo.png" alt="ClinicFlow Logo" width={64} height={64} className="mb-4 rounded-xl shadow-sm" />
          <h1 className="text-3xl font-black text-center text-blue-900">Patient Queue Lookup</h1>
        </div>
        
        <form onSubmit={handleSearch} className="flex gap-4 mb-8">
          <input 
            type="text" 
            placeholder="Enter your token number (e.g. A018)" 
            className="flex-1 p-4 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none text-lg"
            value={tokenNumber}
            onChange={(e) => setTokenNumber(e.target.value.toUpperCase())}
          />
          <button 
            type="submit" 
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold flex items-center transition-colors shadow-md"
          >
            <Search className="w-5 h-5 mr-2" />
            Check Status
          </button>
        </form>

        <EmergencyBanner active={emergency?.active} reason={emergency?.reason} estimatedDelay={emergency?.estimatedDelay} />

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl text-center font-medium border border-red-200 mt-4">
            {error}
          </div>
        )}

        {patientData && (
          <div className="bg-white rounded-2xl shadow-lg border p-8 mt-8 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex justify-between items-start mb-4 border-b pb-6">
              <div>
                <p className="text-sm text-gray-500 uppercase tracking-widest font-semibold">Your Token</p>
                <h2 className="text-5xl font-black text-gray-900">{patientData.token.tokenNumber}</h2>
              </div>
              <div className="text-right flex flex-col items-end">
                <p className="text-sm text-gray-500 uppercase tracking-widest font-semibold mb-2">Doctor Status</p>
                <DoctorStatusBadge status={patientData.doctorStatus} />
                
                {!notificationsEnabled && !showPhoneInput && !smsSubscribed && patientData.token.status === 'WAITING' && (
                  <button 
                    onClick={() => setShowPhoneInput(true)}
                    className="mt-4 flex items-center text-sm font-semibold text-blue-600 hover:text-blue-800 bg-blue-50 px-4 py-2 rounded-lg transition-colors border border-blue-100"
                  >
                    <Bell className="w-4 h-4 mr-2" /> Notify Me via SMS
                  </button>
                )}

                {showPhoneInput && (
                  <form onSubmit={handleSmsSubscribe} className="mt-4 flex flex-col items-end animate-in fade-in slide-in-from-top-2">
                    <input 
                      type="tel" 
                      placeholder="Enter mobile number" 
                      className="p-2 border rounded-lg text-sm mb-2 focus:border-blue-500 focus:outline-none w-48 shadow-sm"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      required
                    />
                    <div className="flex space-x-2">
                      <button type="button" onClick={() => setShowPhoneInput(false)} className="text-xs text-gray-500 hover:text-gray-700 px-3 py-1 font-semibold">Cancel</button>
                      <button type="submit" className="text-xs font-bold text-white bg-blue-600 px-4 py-2 rounded-lg hover:bg-blue-700 shadow-sm transition-colors">Subscribe</button>
                    </div>
                  </form>
                )}

                {smsSubscribed && patientData.token.status === 'WAITING' && (
                  <div className="mt-4 flex items-center text-sm font-semibold text-green-600 bg-green-50 px-4 py-2 rounded-lg border border-green-100">
                    <BellRing className="w-4 h-4 mr-2" /> SMS Alerts Active
                  </div>
                )}
              </div>
            </div>

            <ProgressBar status={patientData.token.status} patientsAhead={patientData.patientsAhead} />

            {patientData.token.status === 'CONSULTING' ? (
              <div className="bg-blue-50 border border-blue-200 text-blue-800 p-6 rounded-xl text-center">
                <h3 className="text-2xl font-bold mb-2">It's your turn!</h3>
                <p>Please proceed to the consultation room.</p>
              </div>
            ) : patientData.token.status === 'COMPLETED' ? (
              <div className="bg-green-50 border border-green-200 text-green-800 p-6 rounded-xl text-center">
                <h3 className="text-2xl font-bold mb-2">Consultation Completed</h3>
                <p>Thank you for visiting ClinicFlow.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-6 rounded-xl border flex flex-col justify-center">
                  <div className="flex items-center mb-2">
                    <div className="bg-blue-100 p-3 rounded-full mr-3 text-blue-600">
                      <Users className="w-6 h-6" />
                    </div>
                    <p className="text-gray-500 text-sm font-semibold uppercase tracking-wider">Patients Ahead</p>
                  </div>
                  <p className="text-4xl font-bold text-gray-900 ml-12">{patientData.patientsAhead}</p>
                </div>

                <div className="bg-gray-50 p-6 rounded-xl border flex flex-col justify-center">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <div className="bg-orange-100 p-3 rounded-full mr-3 text-orange-600">
                        <Clock className="w-6 h-6" />
                      </div>
                      <p className="text-gray-500 text-sm font-semibold uppercase tracking-wider">Est. Wait</p>
                    </div>
                    {waitTrend === 'UP' && <TrendingUp className="text-red-500 w-5 h-5" />}
                    {waitTrend === 'DOWN' && <TrendingDown className="text-green-500 w-5 h-5" />}
                  </div>
                  <div className="ml-12">
                    <p className="text-4xl font-bold text-gray-900">{patientData.estimatedWaitTime} <span className="text-lg text-gray-500 font-medium">mins</span></p>
                    {waitTrend === 'UP' && <p className="text-xs text-red-500 mt-1 font-medium">Wait time increased due to delays.</p>}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
