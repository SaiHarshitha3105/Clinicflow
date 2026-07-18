import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Users, BarChart3, Settings, LogOut, HeartPulse, Menu, X, Search } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';

export const DesktopSidebar = ({ role }: { role: 'RECEPTIONIST' | 'DOCTOR' }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [userName, setUserName] = useState('');

  React.useEffect(() => {
    const userStr = localStorage.getItem('clinicflow_user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setUserName(user.name);
      } catch (e) {}
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('clinicflow_token');
    localStorage.removeItem('clinicflow_user');
    router.push('/login');
  };

  const menuItems = role === 'DOCTOR' 
    ? [
        { name: 'Consultation Room', icon: HeartPulse, path: '/dashboard/doctor' },
        { name: 'My Analytics', icon: BarChart3, path: '/dashboard/doctor/analytics' },
        { name: 'Settings', icon: Settings, path: '/dashboard/doctor/settings' }
      ]
    : [
        { name: 'Queue Management', icon: Users, path: '/dashboard/reception' },
        { name: 'Patient Records', icon: Search, path: '/dashboard/reception/history' },
        { name: 'Billing', icon: BarChart3, path: '/dashboard/reception/billing' },
        { name: 'Settings', icon: Settings, path: '/dashboard/reception/settings' }
      ];

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-4 z-40">
        <div className="flex items-center space-x-2">
          <div className="bg-white p-1 rounded-lg">
            <Image src="/logo.png" alt="Logo" width={24} height={24} />
          </div>
          <h1 className="text-xl font-black tracking-tight text-white">ClinicFlow</h1>
        </div>
        <button onClick={() => setIsMobileOpen(true)} className="text-white p-2">
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Content */}
      <div className={`w-64 bg-gray-900 text-white min-h-screen flex flex-col fixed left-0 top-0 bottom-0 shadow-2xl z-50 transition-transform duration-300 ease-in-out ${
        isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="p-6 flex items-center justify-between border-b border-gray-800">
          <div className="flex items-center space-x-3">
            <div className="bg-white p-2 rounded-xl">
              <Image src="/logo.png" alt="Logo" width={32} height={32} />
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white">ClinicFlow</h1>
          </div>
          <button onClick={() => setIsMobileOpen(false)} className="lg:hidden text-gray-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="px-6 py-4 border-b border-gray-800 bg-gray-800/50">
          <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Logged in as</div>
          <div className="font-medium text-blue-400">{userName || (role === 'DOCTOR' ? 'Doctor' : 'Receptionist')}</div>
        </div>

        <nav className="flex-1 p-4 space-y-2 mt-4 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link 
                key={item.name} 
                href={item.path}
                onClick={() => setIsMobileOpen(false)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-bold">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <Button onClick={handleLogout} variant="ghost" className="w-full justify-start text-gray-400 hover:text-red-400 hover:bg-red-400/10 transition-colors">
            <LogOut className="w-5 h-5 mr-3" />
            <span className="font-bold">Sign Out</span>
          </Button>
        </div>
      </div>
    </>
  );
};
