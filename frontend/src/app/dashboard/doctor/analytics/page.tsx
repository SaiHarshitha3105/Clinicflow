"use client";
import React, { useEffect, useState } from 'react';
import api from '@/lib/api';
import { DesktopSidebar } from '@/components/DesktopSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Clock, Activity, CalendarDays, TrendingUp } from 'lucide-react';

export default function DoctorAnalyticsPage() {
  const [analytics, setAnalytics] = useState({ patientsSeen: 0, avgDurationMs: 0 });
  const [completedTokens, setCompletedTokens] = useState<any[]>([]);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [analyticsRes, queueRes] = await Promise.all([
          api.get('/queue/analytics/today'),
          api.get('/queue')
        ]);
        setAnalytics(analyticsRes.data);
        
        // Extract completed tokens from queue for today's history
        const completed = queueRes.data.filter((t: any) => t.status === 'COMPLETED');
        setCompletedTokens(completed);
      } catch (error) {
        console.error("Failed to fetch analytics", error);
      }
    };
    fetchAnalytics();
  }, []);

  const formatDuration = (ms: number) => {
    if (!ms) return '0m 0s';
    const m = Math.floor(ms / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    return `${m}m ${s}s`;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      <DesktopSidebar role="DOCTOR" />
      
      <div className="flex-1 lg:ml-64 p-4 lg:p-8 mt-16 lg:mt-0">
        <header className="mb-8">
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">My Analytics</h1>
          <p className="text-gray-500 font-medium mt-1">Track your daily consultation metrics and performance</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="shadow-sm rounded-3xl border-none ring-1 ring-gray-200">
            <CardContent className="p-6 flex items-center">
              <div className="bg-blue-100 p-4 rounded-2xl mr-4">
                <Users className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <div className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Patients Seen Today</div>
                <div className="text-4xl font-black text-gray-900">{analytics.patientsSeen}</div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm rounded-3xl border-none ring-1 ring-gray-200">
            <CardContent className="p-6 flex items-center">
              <div className="bg-indigo-100 p-4 rounded-2xl mr-4">
                <Clock className="w-8 h-8 text-indigo-600" />
              </div>
              <div>
                <div className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Avg. Consultation Time</div>
                <div className="text-4xl font-black text-gray-900">{formatDuration(analytics.avgDurationMs)}</div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm rounded-3xl border-none ring-1 ring-gray-200">
            <CardContent className="p-6 flex items-center">
              <div className="bg-green-100 p-4 rounded-2xl mr-4">
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <div className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Efficiency Score</div>
                <div className="text-4xl font-black text-gray-900">94%</div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Patient Breakdown List */}
          <Card className="shadow-sm rounded-3xl border-none ring-1 ring-gray-200 h-[500px] flex flex-col">
            <CardHeader className="bg-white border-b border-gray-100 p-6 rounded-t-3xl">
              <CardTitle className="text-xl font-bold flex items-center text-gray-800">
                <CalendarDays className="w-5 h-5 mr-2 text-blue-500" /> Today's Consultations
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-y-auto flex-1">
              {completedTokens.length > 0 ? (
                <ul className="divide-y divide-gray-100">
                  {completedTokens.map(token => (
                    <li key={token._id} className="p-5 flex justify-between items-center hover:bg-gray-50 transition-colors">
                      <div>
                        <div className="font-black text-lg text-gray-900">{token.tokenNumber}</div>
                        <div className="text-sm font-semibold text-gray-500">{token.patientName || 'Walk-in'}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Duration</div>
                        <div className="font-bold text-blue-700">
                          {token.consultationStartTime 
                            ? formatDuration(new Date(token.updatedAt).getTime() - new Date(token.consultationStartTime).getTime())
                            : '--'}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-400 font-medium italic p-8">
                  No completed consultations today yet.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Stats Chart Placeholder */}
          <Card className="shadow-sm rounded-3xl border-none ring-1 ring-gray-200 flex flex-col">
            <CardHeader className="bg-white border-b border-gray-100 p-6 rounded-t-3xl">
              <CardTitle className="text-xl font-bold flex items-center text-gray-800">
                <Activity className="w-5 h-5 mr-2 text-green-500" /> Clinical Action Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 flex-1 flex flex-col items-center justify-center">
               <div className="w-full space-y-6">
                 {/* Mock Progress Bars */}
                 <div>
                   <div className="flex justify-between mb-2">
                     <span className="font-bold text-gray-700">Lab Prescriptions Given</span>
                     <span className="font-black text-indigo-600">
                       {completedTokens.filter(t => t.labRequests?.length > 0).length} / {completedTokens.length}
                     </span>
                   </div>
                   <div className="w-full bg-gray-100 rounded-full h-3">
                     <div className="bg-indigo-500 h-3 rounded-full" style={{ width: completedTokens.length ? `${(completedTokens.filter(t => t.labRequests?.length > 0).length / completedTokens.length) * 100}%` : '0%' }}></div>
                   </div>
                 </div>

                 <div>
                   <div className="flex justify-between mb-2">
                     <span className="font-bold text-gray-700">Follow-Ups Requested</span>
                     <span className="font-black text-purple-600">
                       {completedTokens.filter(t => t.followUpNeeded).length} / {completedTokens.length}
                     </span>
                   </div>
                   <div className="w-full bg-gray-100 rounded-full h-3">
                     <div className="bg-purple-500 h-3 rounded-full" style={{ width: completedTokens.length ? `${(completedTokens.filter(t => t.followUpNeeded).length / completedTokens.length) * 100}%` : '0%' }}></div>
                   </div>
                 </div>

                 <div>
                   <div className="flex justify-between mb-2">
                     <span className="font-bold text-gray-700">Notes Logged</span>
                     <span className="font-black text-green-600">
                       {completedTokens.filter(t => t.consultationNotes && t.consultationNotes.length > 0).length} / {completedTokens.length}
                     </span>
                   </div>
                   <div className="w-full bg-gray-100 rounded-full h-3">
                     <div className="bg-green-500 h-3 rounded-full" style={{ width: completedTokens.length ? `${(completedTokens.filter(t => t.consultationNotes && t.consultationNotes.length > 0).length / completedTokens.length) * 100}%` : '0%' }}></div>
                   </div>
                 </div>

               </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
