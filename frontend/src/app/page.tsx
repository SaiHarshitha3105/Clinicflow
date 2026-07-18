import Link from 'next/link';
import Image from 'next/image';
import { Monitor, Search, Users, BarChart3, Activity, Building } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Navbar */}
      <header className="w-full px-4 lg:px-8 py-4 lg:py-6 flex flex-col md:flex-row justify-between items-center border-b border-gray-100 bg-white/80 backdrop-blur-md sticky top-0 z-50 space-y-4 md:space-y-0">
        <div className="flex items-center space-x-3">
          <Image src="/logo.png" alt="ClinicFlow Logo" width={40} height={40} className="rounded-lg shadow-sm" />
          <span className="text-2xl font-black text-blue-900 tracking-tight">ClinicFlow</span>
        </div>
        <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 w-full md:w-auto">
          <Link href="/login" className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition-all hover:scale-105 text-center">
            Staff Login
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col lg:flex-row items-center max-w-[1600px] mx-auto w-full px-8 py-24 gap-16">
        <div className="flex-1 space-y-8">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-50 text-blue-700 font-bold text-sm tracking-wide">
            <span className="w-2 h-2 rounded-full bg-blue-600 mr-2 animate-pulse"></span>
            Real-Time Clinical Operations
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-gray-900 leading-[1.1] tracking-tight">
            The modern operating system for your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">clinic.</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-500 leading-relaxed font-medium max-w-2xl">
            Seamlessly manage patient queues, track live vitals, and handle automated TV announcements in one beautiful interface.
          </p>
          <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 pt-4">
            <Link href="/display" className="w-full sm:w-auto px-8 py-4 bg-gray-900 hover:bg-gray-800 text-white text-lg font-bold rounded-2xl shadow-xl transition-all hover:scale-105 flex items-center justify-center">
              <Monitor className="w-5 h-5 mr-2" /> Open Public Display
            </Link>
            <Link href="/lookup" className="w-full sm:w-auto px-8 py-4 bg-white border-2 border-gray-200 hover:border-gray-300 text-gray-900 text-lg font-bold rounded-2xl transition-all flex items-center justify-center">
              <Search className="w-5 h-5 mr-2" /> Patient Lookup
            </Link>
          </div>
        </div>

        <div className="flex-1 relative">
          {/* Abstract Floating UI Elements */}
          <div className="relative w-full h-[500px] flex items-center justify-center perspective-[1000px]">
            {/* Background Glow */}
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-400/20 to-purple-500/20 blur-[100px] rounded-full"></div>
            
            {/* Center Core */}
            <div className="relative z-20 w-32 h-32 bg-white rounded-full shadow-[0_0_40px_rgba(37,99,235,0.3)] border-4 border-white flex items-center justify-center z-20 animate-[pulse_3s_ease-in-out_infinite]">
              <div className="w-24 h-24 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-full flex items-center justify-center">
                <Activity className="w-10 h-10 text-white" />
              </div>
            </div>

            {/* Orbiting Card 1 - Top Left */}
            <div className="absolute top-12 left-0 z-30 animate-[bounce_4s_ease-in-out_infinite]">
              <div className="bg-white/80 backdrop-blur-xl p-4 rounded-2xl shadow-xl border border-white/50 w-48 transform -rotate-6">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="p-2 bg-blue-100 rounded-lg"><Building className="w-4 h-4 text-blue-600" /></div>
                  <span className="font-bold text-gray-800 text-sm">City Hospital</span>
                </div>
                <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                  <div className="w-3/4 h-full bg-blue-500 rounded-full"></div>
                </div>
              </div>
            </div>

            {/* Orbiting Card 2 - Top Right */}
            <div className="absolute top-24 right-0 z-10 animate-[bounce_5s_ease-in-out_infinite_0.5s]">
              <div className="bg-white/80 backdrop-blur-xl p-4 rounded-2xl shadow-xl border border-white/50 w-48 transform rotate-6">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="p-2 bg-purple-100 rounded-lg"><Users className="w-4 h-4 text-purple-600" /></div>
                  <span className="font-bold text-gray-800 text-sm">Downtown Clinic</span>
                </div>
                <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                  <div className="w-1/2 h-full bg-purple-500 rounded-full"></div>
                </div>
              </div>
            </div>

            {/* Orbiting Card 3 - Bottom Center */}
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-30 animate-[bounce_6s_ease-in-out_infinite_1s]">
              <div className="bg-white/90 backdrop-blur-xl p-5 rounded-3xl shadow-2xl border border-white/50 w-64 transform -rotate-2 flex items-center justify-between">
                <div>
                  <div className="text-2xl font-black text-gray-900 mb-1">68%</div>
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-wider leading-tight">of people visit clinics</div>
                </div>
                <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center shrink-0 ml-4">
                  <BarChart3 className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>
            
            {/* Connecting Lines (Decorative) */}
            <svg className="absolute inset-0 w-full h-full z-0 pointer-events-none opacity-20" viewBox="0 0 400 400">
              <path d="M200,200 L100,100" stroke="#3b82f6" strokeWidth="2" strokeDasharray="5,5" fill="none" />
              <path d="M200,200 L300,120" stroke="#8b5cf6" strokeWidth="2" strokeDasharray="5,5" fill="none" />
              <path d="M200,200 L200,320" stroke="#22c55e" strokeWidth="2" strokeDasharray="5,5" fill="none" />
            </svg>
          </div>
        </div>
      </main>
    </div>
  );
}
