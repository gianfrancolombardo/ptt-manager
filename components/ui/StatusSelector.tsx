import React, { useState, useRef, useEffect } from 'react';
import { TaskStatus } from '../../types';
import { StatusDot } from '../Shared';
import { ChevronDown } from 'lucide-react';

interface Props {
  status: TaskStatus;
  onChange: (newStatus: TaskStatus) => void;
  className?: string;
}

export const StatusSelector: React.FC<Props> = ({ status, onChange, className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (s: TaskStatus) => {
    onChange(s);
    setIsOpen(false);
  };

  const getLabel = (s: TaskStatus) => {
      switch(s) {
          case TaskStatus.Done: return 'Hecho';
          case TaskStatus.InProgress: return 'En Curso';
          case TaskStatus.NotStarted: return 'Pendiente';
          default: return s;
      }
  };

  const getColorClass = (s: TaskStatus) => {
     switch(s) {
         case TaskStatus.Done: return 'bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100';
         case TaskStatus.InProgress: return 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100';
         default: return 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100';
     }
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold transition-all w-full justify-between ${getColorClass(status)}`}
      >
        <div className="flex items-center gap-2">
            <StatusDot status={status} />
            {getLabel(status)}
        </div>
        <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full mt-1 left-0 z-50 bg-white rounded-xl shadow-xl border border-gray-100 py-1 w-full min-w-[140px] animate-fade-in overflow-hidden">
           {Object.values(TaskStatus).map((s) => (
               <button
                 key={s}
                 onClick={() => handleSelect(s)}
                 className={`w-full text-left px-4 py-2.5 text-xs font-bold flex items-center gap-2 hover:bg-gray-50 transition-colors
                    ${s === status ? 'text-teal-600 bg-teal-50/50' : 'text-gray-600'}
                 `}
               >
                   <StatusDot status={s} />
                   {getLabel(s)}
               </button>
           ))}
        </div>
      )}
    </div>
  );
};
