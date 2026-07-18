import React from 'react';
import { cn } from '@/lib/utils';

interface QueueCardProps {
  tokenNumber: string;
  patientName?: string;
  status: string;
  isCurrent?: boolean;
}

export const QueueCard: React.FC<QueueCardProps> = ({ tokenNumber, patientName, status, isCurrent = false }) => {
  return (
    <div className={cn(
      "p-6 rounded-xl border shadow-sm flex flex-col items-center justify-center transition-all",
      isCurrent ? "bg-blue-600 text-white border-blue-700 scale-105 shadow-blue-200 shadow-lg" : "bg-white text-gray-800 hover:bg-gray-50"
    )}>
      <div className={cn("text-sm font-semibold tracking-widest uppercase mb-1", isCurrent ? "text-blue-100" : "text-gray-500")}>
        {isCurrent ? "Current Patient" : "Waiting"}
      </div>
      <div className={cn("text-5xl font-black tracking-tight mb-2", isCurrent ? "text-white" : "text-gray-900")}>
        {tokenNumber}
      </div>
      <div className={cn("text-lg font-bold truncate max-w-full uppercase tracking-wider", isCurrent ? "text-blue-50" : "text-gray-600")}>
        {patientName || "Walk-in Patient"}
      </div>
    </div>
  );
};
