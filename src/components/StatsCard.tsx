import type { ReactNode } from 'react';

interface StatsCardProps {
  value: number;
  label: string;
  icon?: ReactNode;
  className?: string;
}

export function StatsCard({ value, label, icon, className = '' }: StatsCardProps) {
  return (
    <div className={`bg-white border border-gray-200 rounded-lg p-6 text-center transition-all duration-150 hover:shadow-md ${className}`}>
      {icon && (
        <div className="flex justify-center mb-3">
          {icon}
        </div>
      )}
      <div className="text-3xl font-bold text-gray-900 mb-2">
        {value}
      </div>
      <div className="text-sm text-gray-600">
        {label}
      </div>
    </div>
  );
}
