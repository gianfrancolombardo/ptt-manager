import React from 'react';

// --- Badge Component ---
interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'neutral' | 'info' | 'error';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'neutral', className = '' }) => {
  const styles = {
    success: 'bg-teal-50 text-teal-700 border-teal-100',
    warning: 'bg-amber-50 text-amber-700 border-amber-100',
    info: 'bg-blue-50 text-blue-700 border-blue-100',
    error: 'bg-red-50 text-red-700 border-red-100',
    neutral: 'bg-gray-50 text-gray-600 border-gray-100',
  };

  return (
    <span className={`px-2.5 py-0.5 inline-flex items-center text-xs font-bold rounded-full border ${styles[variant]} ${className}`}>
      {children}
    </span>
  );
};

// --- Avatar Component ---
interface AvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Avatar: React.FC<AvatarProps> = ({ name, size = 'md' }) => {
  const initials = name
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const sizeClasses = {
    sm: 'w-6 h-6 text-[10px]',
    md: 'w-8 h-8 text-xs',
    lg: 'w-10 h-10 text-sm',
  };

  // Generador determinístico de colores
  const colors = [
    'bg-teal-100 text-teal-700',
    'bg-blue-100 text-blue-700',
    'bg-cyan-100 text-cyan-700',
    'bg-indigo-100 text-indigo-700',
    'bg-violet-100 text-violet-700',
  ];
  const colorIndex = name.length % colors.length;

  return (
    <div className={`flex items-center justify-center rounded-full font-bold ring-2 ring-white shadow-sm ${sizeClasses[size]} ${colors[colorIndex]}`}>
      {initials}
    </div>
  );
};

// --- Status Dot ---
export const StatusDot: React.FC<{ status: string }> = ({ status }) => {
    const color = status === 'Done' ? 'bg-teal-500' : status === 'In Progress' ? 'bg-blue-500' : 'bg-gray-300';
    return (
        <div className={`w-2.5 h-2.5 rounded-full ${color} ring-1 ring-white shadow-sm`} title={status} />
    )
}