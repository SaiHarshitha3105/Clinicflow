import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface EmergencyBannerProps {
  active: boolean;
  reason: string;
  estimatedDelay: number;
}

export const EmergencyBanner: React.FC<EmergencyBannerProps> = ({ active, reason, estimatedDelay }) => {
  if (!active) return null;

  return (
    <div className="bg-red-600 text-white p-6 rounded-xl shadow-lg border border-red-700 flex flex-col md:flex-row items-center justify-between animate-pulse">
      <div className="flex items-center mb-4 md:mb-0">
        <AlertTriangle className="w-10 h-10 mr-4 text-red-200" />
        <div>
          <h3 className="text-xl font-bold uppercase tracking-wide">Emergency Consultation In Progress</h3>
          <p className="text-red-100 mt-1">Reason: {reason}</p>
        </div>
      </div>
      <div className="bg-red-800 bg-opacity-50 p-4 rounded-lg text-center min-w-[200px]">
        <div className="text-sm text-red-200 uppercase tracking-wider mb-1">Expected Delay</div>
        <div className="text-3xl font-black">{estimatedDelay} Minutes</div>
        <div className="text-sm text-red-200 mt-1">Queue Status: Paused</div>
      </div>
    </div>
  );
};
