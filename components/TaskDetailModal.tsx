import React from 'react';
import { Task, TaskStatus } from '../types';
import { X, Clock, Lock, Unlock, ArrowRight } from 'lucide-react';
import { DateTimePicker } from './ui/DateTimePicker';
import { StatusSelector } from './ui/StatusSelector';

interface Props {
  task: Task;
  isOpen: boolean;
  onClose: () => void;
  onSave: (taskId: string, updates: Partial<Task>) => void; // Used as immediate update now
}

export const TaskDetailModal: React.FC<Props> = ({ task, isOpen, onClose, onSave }) => {
  if (!isOpen || !task) return null;

  const handleDateChange = (newDateStr: string) => {
      onSave(task.id, { scheduledStart: newDateStr });
  };

  const handleStatusChange = (newStatus: TaskStatus) => {
      onSave(task.id, { status: newStatus });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-teal-950/20 backdrop-blur-sm p-4 animate-fade-in" onClick={onClose}>
      <div 
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-gray-100 transform transition-all scale-100 relative"
        onClick={(e) => e.stopPropagation()} 
      >
        {/* Decorative Header */}
        <div className="h-2 bg-gradient-to-r from-teal-400 to-blue-500 w-full rounded-t-3xl" />
        
        {/* Close Button */}
        <button 
            onClick={onClose} 
            className="absolute top-4 right-4 p-2 bg-gray-50 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
        >
            <X className="w-4 h-4" />
        </button>

        <div className="p-8">
            {/* Meta */}
            <div className="flex items-center gap-2 mb-4">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                    Tarea #{task.order}
                </span>
                {task.isLocked ? (
                    <div className="flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-600 rounded-full text-[10px] font-bold border border-amber-100">
                        <Lock className="w-3 h-3" /> Fija
                    </div>
                ) : (
                    <div className="flex items-center gap-1 px-2 py-0.5 bg-gray-100 text-gray-400 rounded-full text-[10px] font-bold border border-gray-200">
                        <Unlock className="w-3 h-3" /> Auto
                    </div>
                )}
            </div>

            {/* Title */}
            <h2 className="text-2xl font-black text-gray-900 leading-tight mb-2">
                {task.name}
            </h2>
            <p className="text-sm text-gray-500 font-medium mb-8 flex items-center gap-2">
                <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-600">{task.phase}</span>
                <span className="text-gray-300">•</span>
                <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {task.duration}h
                </span>
            </p>

            {/* Controls */}
            <div className="space-y-6">
                <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                        Estado Actual
                    </label>
                    <StatusSelector 
                        status={task.status} 
                        onChange={handleStatusChange} 
                        className="w-full"
                    />
                </div>

                <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                        Reprogramar Inicio
                    </label>
                    <DateTimePicker 
                        date={task.scheduledStart} 
                        onChange={handleDateChange} 
                        className="w-full"
                    />
                </div>
            </div>

            {/* Info Message */}
            <div className="mt-8 pt-6 border-t border-gray-100 flex items-start gap-3">
                 <div className="p-2 bg-blue-50 text-blue-500 rounded-lg">
                     <ArrowRight className="w-4 h-4" />
                 </div>
                 <div className="text-xs text-gray-500 leading-relaxed">
                     Esta tarea es parte de una cadena secuencial. Modificar su fecha ajustará automáticamente las tareas dependientes.
                 </div>
            </div>
        </div>
      </div>
    </div>
  );
};
