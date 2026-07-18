import React from 'react';
import { cn } from '@/lib/utils';

interface DoctorStatusBadgeProps {
  status: string;
  className?: string;
}

export const DoctorStatusBadge: React.FC<DoctorStatusBadgeProps> = ({ status, className }) => {
  const statusConfig: Record<string, { label: string, color: string }> = {
    'AVAILABLE': { label: 'Available', color: 'bg-green-100 text-green-800 border-green-300' },
    'CONSULTING': { label: 'Consulting', color: 'bg-blue-100 text-blue-800 border-blue-300' },
    'DELAYED': { label: 'Delayed', color: 'bg-orange-100 text-orange-800 border-orange-300' },
    'EMERGENCY': { label: 'Emergency', color: 'bg-red-100 text-red-800 border-red-300' },
    'NOT_AVAILABLE': { label: 'Not Available', color: 'bg-gray-100 text-gray-800 border-gray-300' },
    'CLOSED': { label: 'Clinic Closed', color: 'bg-gray-800 text-white border-gray-900' }
  };

  const config = statusConfig[status] || statusConfig['NOT_AVAILABLE'];

  return (
    <div className={cn("px-4 py-2 rounded-full border text-sm font-bold shadow-sm inline-flex items-center justify-center", config.color, className)}>
      <span className="mr-2 h-2 w-2 rounded-full bg-current"></span>
      {config.label}
    </div>
  );
};
