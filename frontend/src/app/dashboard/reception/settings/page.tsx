"use client";
import React, { useState } from 'react';
import { DesktopSidebar } from '@/components/DesktopSidebar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Settings, Bell, Monitor, Lock, Trash2, Database } from 'lucide-react';

export default function SettingsPage() {
  const [smsEnabled, setSmsEnabled] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [clinicName, setClinicName] = useState('City Health Clinic');
  
  const handleSave = () => {
    alert('Settings saved successfully!');
  };

  const handleReset = () => {
    const confirm = window.confirm("Are you sure you want to reset the queue? This deletes all completed tokens for the day.");
    if (confirm) {
      alert("Queue has been reset for the new day.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      <DesktopSidebar role="RECEPTIONIST" />
      
      <div className="flex-1 lg:ml-64 p-4 lg:p-8 mt-16 lg:mt-0">
        <header className="mb-8">
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Clinic Settings</h1>
          <p className="text-gray-500 font-medium mt-1">Configure clinic operations and system preferences</p>
        </header>

        <div className="max-w-4xl space-y-6">
          
          <Card className="shadow-sm rounded-3xl border-none ring-1 ring-gray-200 overflow-hidden">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100 p-6">
              <CardTitle className="text-xl font-bold flex items-center text-gray-800">
                <Settings className="w-5 h-5 mr-3 text-blue-500" /> General Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Clinic Display Name</label>
                <input 
                  type="text" 
                  value={clinicName}
                  onChange={(e) => setClinicName(e.target.value)}
                  className="w-full max-w-md p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-semibold"
                />
                <p className="text-xs text-gray-500 mt-2">This name appears on the Public TV Display.</p>
              </div>
              
              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <div>
                  <div className="font-bold text-gray-900 text-lg flex items-center">
                    <Bell className="w-5 h-5 mr-2 text-indigo-500" /> Automated SMS Alerts
                  </div>
                  <p className="text-sm text-gray-500 font-medium mt-1">Send SMS to patients when their token is called.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={smsEnabled} onChange={() => setSmsEnabled(!smsEnabled)} className="sr-only peer" />
                  <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <div>
                  <div className="font-bold text-gray-900 text-lg flex items-center">
                    <Monitor className="w-5 h-5 mr-2 text-green-500" /> Auto-Refresh Queue Data
                  </div>
                  <p className="text-sm text-gray-500 font-medium mt-1">Automatically pull changes from the doctor's room.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={autoRefresh} onChange={() => setAutoRefresh(!autoRefresh)} className="sr-only peer" />
                  <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-green-600"></div>
                </label>
              </div>

              <div className="pt-6">
                <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-8 py-6">
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm rounded-3xl border-none ring-1 ring-red-200 bg-red-50/30 overflow-hidden">
            <CardHeader className="bg-red-50 border-b border-red-100 p-6">
              <CardTitle className="text-xl font-bold flex items-center text-red-800">
                <Lock className="w-5 h-5 mr-3 text-red-500" /> Danger Zone
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-gray-900 text-lg flex items-center">
                    <Database className="w-5 h-5 mr-2 text-red-500" /> End of Day Queue Reset
                  </div>
                  <p className="text-sm text-gray-600 font-medium mt-1">Archive today's queue and reset the token counter back to A001.</p>
                </div>
                <Button onClick={handleReset} variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 font-bold px-6 py-6 rounded-xl">
                  <Trash2 className="w-4 h-4 mr-2" /> Reset Queue
                </Button>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
