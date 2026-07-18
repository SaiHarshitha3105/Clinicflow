"use client";
import React, { useEffect, useState, useRef } from 'react';
import { useSocket } from '@/context/SocketContext';
import api from '@/lib/api';
import { QueueCard } from '@/components/QueueCard';
import { DoctorStatusBadge } from '@/components/DoctorStatusBadge';
import { EmergencyBanner } from '@/components/EmergencyBanner';
import { LiveClock } from '@/components/LiveClock';
import { Ticker } from '@/components/Ticker';
import { HealthTips } from '@/components/HealthTips';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';

export default function PublicDisplay() {
  const { socket, isConnected } = useSocket();
  const [tokens, setTokens] = useState<any[]>([]);
  const [doctorStatus, setDoctorStatus] = useState('AVAILABLE');
  const [emergency, setEmergency] = useState<any>(null);
  
  // Track the previous consulting token to trigger audio only when it changes
  const prevTokenRef = useRef<string | null>(null);

  const fetchData = async () => {
    try {
      const [queueRes, doctorRes] = await Promise.all([
        api.get('/queue'),
        api.get('/doctor/status')
      ]);
      setTokens(queueRes.data);
      setDoctorStatus(doctorRes.data?.status || 'AVAILABLE');
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchData();

    if (socket) {
      socket.on('queue_updated', fetchData);
      socket.on('doctor_status_changed', (doc) => setDoctorStatus(doc.status));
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
  }, [socket]);

  const currentToken = tokens.find(t => t.status === 'CONSULTING');
  const waitingTokens = tokens.filter(t => t.status === 'WAITING');

  // Audio Announcement Logic
  useEffect(() => {
    if (currentToken && currentToken.tokenNumber !== prevTokenRef.current) {
      prevTokenRef.current = currentToken.tokenNumber;
      
      const pName = currentToken.patientName ? `, ${currentToken.patientName}` : '';
      const text = `Token number ${currentToken.tokenNumber}${pName}, please proceed to the doctor.`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1.1;
      
      // Attempt to play subtle chime first
      try {
        const audio = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
        audio.volume = 0.5;
        audio.play().then(() => {
          setTimeout(() => window.speechSynthesis.speak(utterance), 1000);
        }).catch(() => {
          // If audio fails (e.g., browser autoplay policy), just speak
          window.speechSynthesis.speak(utterance);
        });
      } catch (e) {
        window.speechSynthesis.speak(utterance);
      }
    }
  }, [currentToken]);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-white p-6 shadow-md flex items-center justify-between border-b z-20 relative">
        <div className="flex items-center space-x-4">
          <Image src="/logo.png" alt="ClinicFlow" width={56} height={56} className="rounded-xl shadow-md" />
          <div>
            <h1 className="text-4xl font-black text-blue-900 tracking-tight leading-none">ClinicFlow</h1>
            <span className="text-sm font-semibold text-gray-500 uppercase tracking-widest mt-1 block">Patient Status Board</span>
          </div>
        </div>
        <div className="flex items-center space-x-8">
          <div className="text-right flex flex-col items-end">
            <DoctorStatusBadge status={doctorStatus} className="text-xl px-8 py-2 mb-2" />
            <span className="text-xs font-bold text-gray-400 uppercase">Live Sync {isConnected ? '🟢' : '🔴'}</span>
          </div>
          <div className="h-16 w-px bg-gray-200"></div>
          <LiveClock />
        </div>
      </header>

      {/* Emergency Banner */}
      <div className="z-30 relative">
        <EmergencyBanner active={emergency?.active} reason={emergency?.reason} estimatedDelay={emergency?.estimatedDelay} />
      </div>

      {/* Main Content */}
      <main className="flex-1 p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 z-10 relative">
        
        {/* Left Col: Current & Health Tips */}
        <div className="lg:col-span-5 flex flex-col space-y-8">
          <motion.div 
            layoutId="current-consulting"
            className="bg-white rounded-3xl shadow-xl border p-10 text-center flex-1 flex flex-col justify-center relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-2 bg-blue-600"></div>
            <h2 className="text-3xl font-bold text-gray-500 mb-8 uppercase tracking-widest">Now Consulting</h2>
            
            <AnimatePresence mode="wait">
              {currentToken ? (
                <motion.div
                  key={currentToken.tokenNumber}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 1.1, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <QueueCard tokenNumber={currentToken.tokenNumber} patientName={currentToken.patientName} status={currentToken.status} isCurrent={true} />
                  
                  <motion.div 
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="mt-8 text-blue-600 font-bold text-xl uppercase tracking-widest"
                  >
                    Please proceed to room
                  </motion.div>
                </motion.div>
              ) : (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-gray-400 text-2xl italic py-10"
                >
                  Doctor is preparing...
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          <div className="h-[200px]">
            <HealthTips />
          </div>
        </div>

        {/* Right Col: Waiting Queue */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl shadow-xl border p-10 h-full flex flex-col relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-teal-500"></div>
            
            <div className="flex items-center justify-between mb-8 border-b pb-6">
              <h2 className="text-3xl font-bold text-gray-800 uppercase tracking-widest">Upcoming Queue</h2>
              <span className="text-xl font-bold bg-teal-50 text-teal-700 px-6 py-2 rounded-full border border-teal-100 shadow-sm">
                Waiting: {waitingTokens.length}
              </span>
            </div>
            
            <motion.div layout className="grid grid-cols-2 gap-6 flex-1 content-start">
              <AnimatePresence>
                {waitingTokens.slice(0, 8).map((token) => (
                  <motion.div
                    key={token._id}
                    layout
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  >
                    <QueueCard tokenNumber={token.tokenNumber} patientName={token.patientName} status={token.status} />
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {waitingTokens.length === 0 && (
                <div className="col-span-full text-center text-gray-400 text-2xl italic py-20">
                  No patients waiting
                </div>
              )}
            </motion.div>
            
            {waitingTokens.length > 8 && (
              <div className="mt-8 text-center text-gray-500 font-bold text-xl bg-gray-50 py-4 rounded-xl">
                + {waitingTokens.length - 8} more patients waiting
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer Ticker */}
      <Ticker messages={["Welcome to ClinicFlow", "Please keep your phones on silent", "Masks are recommended in the waiting area", "Please have your insurance card ready"]} />
    </div>
  );
}
