"use client";
import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { DesktopSidebar } from '@/components/DesktopSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { User, Bell, Settings as SettingsIcon, Save } from 'lucide-react';

export default function DoctorSettingsPage() {
  const [profile, setProfile] = useState({ name: 'Dr. Smith', specialty: 'General Physician' });
  const [autoSave, setAutoSave] = useState(true);
  const [desktopNotifications, setDesktopNotifications] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    api.get('/doctor/status').then(res => {
      if (res.data) {
        setProfile({
          name: res.data.name || 'Dr. Smith',
          specialty: res.data.specialty || 'General Physician'
        });
      }
    });
  }, []);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await api.put('/doctor/profile', profile);
      
      // Update local storage so sidebar reflects it
      const userStr = localStorage.getItem('clinicflow_user');
      if (userStr) {
        const user = JSON.parse(userStr);
        user.name = profile.name;
        localStorage.setItem('clinicflow_user', JSON.stringify(user));
        
        // Dispatch custom event for sidebar to pick up
        window.dispatchEvent(new Event('storage'));
      }
      
      alert('Settings saved successfully!');
    } catch (e) {
      alert('Failed to save settings');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      <DesktopSidebar role="DOCTOR" />
      
      <div className="flex-1 lg:ml-64 p-4 lg:p-8 mt-16 lg:mt-0">
        <header className="mb-8">
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">My Settings</h1>
          <p className="text-gray-500 font-medium mt-1">Manage your clinical preferences and account details</p>
        </header>

        <div className="max-w-4xl space-y-6">
          <Card className="shadow-sm rounded-3xl border-none ring-1 ring-gray-200">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100 p-6 rounded-t-3xl">
              <CardTitle className="text-xl font-bold flex items-center text-gray-800">
                <User className="w-5 h-5 mr-3 text-blue-500" /> Professional Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Display Name</label>
                  <input 
                    type="text" 
                    value={profile.name}
                    onChange={(e) => setProfile({...profile, name: e.target.value})}
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-semibold text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Specialty</label>
                  <input 
                    type="text" 
                    value={profile.specialty}
                    onChange={(e) => setProfile({...profile, specialty: e.target.value})}
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-semibold text-gray-900"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm rounded-3xl border-none ring-1 ring-gray-200">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100 p-6 rounded-t-3xl">
              <CardTitle className="text-xl font-bold flex items-center text-gray-800">
                <SettingsIcon className="w-5 h-5 mr-3 text-indigo-500" /> Application Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="flex items-center justify-between pb-6 border-b border-gray-100">
                <div>
                  <div className="font-bold text-gray-900 text-lg flex items-center">
                    <Save className="w-5 h-5 mr-2 text-green-500" /> Auto-Save Clinical Data
                  </div>
                  <p className="text-sm text-gray-500 font-medium mt-1">Automatically save notes and labs when clicking 'Finish Consultation'.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={autoSave} onChange={() => setAutoSave(!autoSave)} className="sr-only peer" />
                  <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-green-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-gray-900 text-lg flex items-center">
                    <Bell className="w-5 h-5 mr-2 text-indigo-500" /> Desktop Notifications
                  </div>
                  <p className="text-sm text-gray-500 font-medium mt-1">Receive browser popups when the Receptionist calls the next patient.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={desktopNotifications} onChange={() => setDesktopNotifications(!desktopNotifications)} className="sr-only peer" />
                  <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>
            </CardContent>
          </Card>

          <div className="pt-4">
            <Button onClick={handleSave} disabled={isLoading} className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-8 py-6">
              {isLoading ? 'Saving...' : 'Save All Preferences'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
