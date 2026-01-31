import React, { useState } from 'react';
import { addDays, format, startOfWeek, isSameDay, parseISO, endOfWeek, setHours, setMinutes } from 'date-fns';
import { Task, Project, TaskStatus } from '../types';
import { ChevronLeft, ChevronRight, Clock, GripVertical, Calendar as CalendarIcon } from 'lucide-react';

interface Props {
  tasks: Task[];
  projects: Project[];
  onTaskClick: (task: Task) => void;
  onTaskDrop: (taskId: string, newDate: Date) => void;
}

const getProjectStyle = (pid: string) => {
  const styles = [
    { border: 'border-teal-200', bg: 'bg-teal-50', text: 'text-teal-900', badge: 'bg-teal-100 text-teal-700' },
    { border: 'border-cyan-200', bg: 'bg-cyan-50', text: 'text-cyan-900', badge: 'bg-cyan-100 text-cyan-700' },
    { border: 'border-sky-200', bg: 'bg-sky-50', text: 'text-sky-900', badge: 'bg-sky-100 text-sky-700' },
    { border: 'border-indigo-200', bg: 'bg-indigo-50', text: 'text-indigo-900', badge: 'bg-indigo-100 text-indigo-700' },
    { border: 'border-slate-200', bg: 'bg-slate-50', text: 'text-slate-900', badge: 'bg-slate-100 text-slate-700' },
    { border: 'border-emerald-200', bg: 'bg-emerald-50', text: 'text-emerald-900', badge: 'bg-emerald-100 text-emerald-700' },
  ];
  const idx = pid.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % styles.length;
  return styles[idx];
};

export const GanttChart: React.FC<Props> = ({ tasks, projects, onTaskClick, onTaskDrop }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  const startOfCurrentWeek = startOfWeek(currentDate, { weekStartsOn: 1 });
  const endOfCurrentWeek = endOfWeek(currentDate, { weekStartsOn: 1 });
  
  const weekDays = Array.from({ length: 5 }).map((_, i) => addDays(startOfCurrentWeek, i));
  const getProjectName = (pid: string) => projects.find(p => p.id === pid)?.name || 'Proyecto';

  const navigateWeek = (direction: 'prev' | 'next') => {
    setCurrentDate(curr => addDays(curr, direction === 'next' ? 7 : -7));
  };

  const getDayName = (date: Date) => {
      const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
      return days[date.getDay()];
  }

  // --- Drag and Drop Handlers ---
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
      e.dataTransfer.setData('text/plain', taskId);
      e.dataTransfer.effectAllowed = 'move';
      setDraggedTaskId(taskId);
  };

  const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault(); // Necessary to allow dropping
      e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetDate: Date) => {
      e.preventDefault();
      const taskId = e.dataTransfer.getData('text/plain');
      setDraggedTaskId(null);
      
      if (taskId) {
        // Find original task to preserve time if possible, or reset to 9AM
        const originalTask = tasks.find(t => t.id === taskId);
        let newDate = targetDate;
        
        if (originalTask) {
            const originalTime = parseISO(originalTask.scheduledStart);
            newDate = setHours(newDate, originalTime.getHours());
            newDate = setMinutes(newDate, originalTime.getMinutes());
        } else {
            newDate = setHours(newDate, 9); // Default 9 AM
        }

        onTaskDrop(taskId, newDate);
      }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      {/* HEADER ESTANDARIZADO (Interno) */}
      <div className="flex items-center justify-between px-6 py-6 border-b border-gray-100 bg-white">
        <div className="flex items-center gap-4">
            <div className="p-3 bg-teal-600 rounded-xl shadow-lg shadow-teal-200">
                <CalendarIcon className="w-6 h-6 text-white" />
            </div>
            <div>
                <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Cronograma Semanal</h2>
                <p className="text-sm text-gray-500">Arrastra y suelta para reprogramar tareas.</p>
            </div>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-gray-50 border border-gray-200 rounded-lg p-0.5">
            <button onClick={() => navigateWeek('prev')} className="p-1.5 hover:bg-white hover:shadow-sm rounded-md transition-all"><ChevronLeft className="w-5 h-5 text-gray-600" /></button>
            <span className="px-4 py-1 text-sm font-bold text-gray-700 min-w-[140px] text-center">
              {format(startOfCurrentWeek, 'MMM d')} - {format(endOfCurrentWeek, 'MMM d')}
            </span>
            <button onClick={() => navigateWeek('next')} className="p-1.5 hover:bg-white hover:shadow-sm rounded-md transition-all"><ChevronRight className="w-5 h-5 text-gray-600" /></button>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-auto bg-gray-50/30">
        <div className="grid grid-cols-5 h-full divide-x divide-gray-200">
          {weekDays.map((day) => {
            const dateKey = format(day, 'yyyy-MM-dd');
            const dayTasks = tasks.filter(t => isSameDay(parseISO(t.scheduledStart), day))
                                  .sort((a,b) => parseISO(a.scheduledStart).getTime() - parseISO(b.scheduledStart).getTime());
            const isToday = isSameDay(day, new Date());

            return (
              <div 
                key={dateKey} 
                className={`flex flex-col h-full min-h-[600px] transition-colors ${isToday ? 'bg-white' : ''}`}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, day)}
              >
                {/* Cabecera Día */}
                <div className={`p-4 text-center border-b border-gray-100 ${isToday ? 'bg-teal-50/50' : ''}`}>
                  <div className={`text-xs font-bold uppercase tracking-wider mb-1 ${isToday ? 'text-teal-600' : 'text-gray-400'}`}>{getDayName(day)}</div>
                  <div className={`text-2xl font-black ${isToday ? 'text-teal-700' : 'text-gray-800'}`}>{format(day, 'd')}</div>
                </div>

                {/* Contenedor Tareas */}
                <div className="flex-1 p-3 space-y-3 overflow-y-auto custom-scrollbar">
                  {dayTasks.map(task => {
                    const style = getProjectStyle(task.projectId);
                    return (
                      <div 
                        key={task.id} 
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        onClick={() => onTaskClick(task)}
                        className={`
                            relative rounded-xl border p-4 shadow-sm transition-all hover:shadow-lg hover:-translate-y-1 group bg-white cursor-pointer active:cursor-grabbing
                            ${task.status === TaskStatus.Done ? 'opacity-60 grayscale-[0.5]' : ''}
                            ${draggedTaskId === task.id ? 'opacity-50 ring-2 ring-teal-400 rotate-2 scale-95' : ''}
                        `}
                      >
                         <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-gray-300 cursor-grab">
                             <GripVertical className="w-4 h-4" />
                         </div>

                         {/* Badge Proyecto */}
                         <div className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide mb-2 ${style.badge}`}>
                            {getProjectName(task.projectId)}
                         </div>

                         {/* Nombre Tarea */}
                         <div className={`text-sm font-bold leading-snug text-gray-800 mb-3 whitespace-normal break-words`}>
                           {task.name}
                         </div>

                         {/* Footer */}
                         <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-2">
                            <div className="flex items-center text-xs text-gray-500 font-medium gap-1">
                                <Clock className="w-3 h-3" />
                                <span>{format(parseISO(task.scheduledStart), 'HH:mm')}</span>
                                <span className="text-gray-300">•</span>
                                <span>{task.duration}h</span>
                            </div>
                            
                            {/* Dot estado */}
                            <div title={task.status} className={`w-2.5 h-2.5 rounded-full border-2 border-white shadow-sm 
                                ${task.status === TaskStatus.Done ? 'bg-teal-500' : 
                                  task.status === TaskStatus.InProgress ? 'bg-blue-500' : 'bg-gray-300'}`}>
                            </div>
                         </div>
                      </div>
                    );
                  })}
                  {dayTasks.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-32 opacity-20 pointer-events-none">
                        <div className="w-12 h-1 bg-gray-400 rounded-full mb-2"></div>
                        <div className="w-8 h-1 bg-gray-400 rounded-full"></div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
