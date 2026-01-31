import React, { useState, useMemo } from 'react';
import { addDays, format, startOfWeek, isSameDay, parseISO, differenceInCalendarDays, addMonths, subMonths } from 'date-fns';
import { es } from 'date-fns/locale';
import { Task, Project, TaskStatus } from '../types';
import { ChevronLeft, ChevronRight, ChevronDown, ChevronRight as ChevronRightIcon, Calendar as CalendarIcon, AlertCircle, BarChart2 } from 'lucide-react';
import { Avatar } from './Shared';

interface Props {
  tasks: Task[];
  projects: Project[];
  onTaskClick: (task: Task) => void;
}

// Reutilizamos estilos de colores para consistencia
const getProjectStyle = (pid: string) => {
  const styles = [
    { bar: 'bg-teal-200 border-teal-400 text-teal-900', user: 'bg-teal-100 text-teal-700' },
    { bar: 'bg-blue-200 border-blue-400 text-blue-900', user: 'bg-blue-100 text-blue-700' },
    { bar: 'bg-indigo-200 border-indigo-400 text-indigo-900', user: 'bg-indigo-100 text-indigo-700' },
    { bar: 'bg-violet-200 border-violet-400 text-violet-900', user: 'bg-violet-100 text-violet-700' },
    { bar: 'bg-rose-200 border-rose-400 text-rose-900', user: 'bg-rose-100 text-rose-700' },
    { bar: 'bg-amber-200 border-amber-400 text-amber-900', user: 'bg-amber-100 text-amber-700' },
  ];
  const idx = pid.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % styles.length;
  return styles[idx];
};

export const GlobalGantt: React.FC<Props> = ({ tasks, projects, onTaskClick }) => {
  const [viewStartDate, setViewStartDate] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>(
    projects.reduce((acc, p) => ({ ...acc, [p.id]: true }), {})
  );

  const daysToShow = 30; // Ventana de visualización
  const cellWidth = 40; // Pixeles por día
  
  // Generar array de días para el encabezado
  const calendarDays = useMemo(() => {
    return Array.from({ length: daysToShow }).map((_, i) => addDays(viewStartDate, i));
  }, [viewStartDate]);

  const toggleProject = (pid: string) => {
    setExpandedProjects(prev => ({ ...prev, [pid]: !prev[pid] }));
  };

  const handleNavigate = (direction: 'prev' | 'next') => {
    setViewStartDate(curr => direction === 'next' ? addDays(curr, 7) : addDays(curr, -7));
  };

  const handleToday = () => {
      setViewStartDate(startOfWeek(new Date(), { weekStartsOn: 1 }));
  }

  // Filtrar proyectos activos
  const activeProjects = projects.filter(p => p.status !== 'Completed');

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      
      {/* HEADER ESTANDARIZADO (Interno) */}
      <div className="flex items-center justify-between px-6 py-6 border-b border-gray-100 bg-white z-20">
        <div className="flex items-center gap-4">
            <div className="p-3 bg-teal-600 rounded-xl shadow-lg shadow-teal-200">
                <BarChart2 className="w-6 h-6 text-white" />
            </div>
            <div>
                <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Diagrama Gantt Global</h2>
                <p className="text-sm text-gray-500">Visualiza colisiones entre {activeProjects.length} proyectos activos.</p>
            </div>
        </div>
        
        <div className="flex items-center gap-2">
            <button onClick={handleToday} className="mr-2 text-xs font-bold text-teal-600 hover:bg-teal-50 px-3 py-1.5 rounded-lg transition-colors">
                Hoy
            </button>
            <div className="flex items-center bg-gray-50 border border-gray-200 rounded-lg p-0.5">
                <button onClick={() => handleNavigate('prev')} className="p-1.5 hover:bg-white hover:shadow-sm rounded-md transition-all">
                    <ChevronLeft className="w-5 h-5 text-gray-600" />
                </button>
                <span className="px-4 py-1 text-sm font-bold text-gray-700 min-w-[120px] text-center capitalize">
                {format(viewStartDate, 'MMM yyyy', { locale: es })}
                </span>
                <button onClick={() => handleNavigate('next')} className="p-1.5 hover:bg-white hover:shadow-sm rounded-md transition-all">
                    <ChevronRight className="w-5 h-5 text-gray-600" />
                </button>
            </div>
        </div>
      </div>

      {/* Gantt Container */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Columna Izquierda (Nombres Proyectos) */}
        <div className="w-64 flex-shrink-0 border-r border-gray-200 bg-white overflow-y-auto z-10 custom-scrollbar shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
            <div className="h-10 border-b border-gray-100 bg-gray-50 sticky top-0 z-20 flex items-center px-4 font-bold text-xs text-gray-400 uppercase tracking-wider">
                Proyectos / Tareas
            </div>
            {activeProjects.map(project => (
                <div key={project.id} className="border-b border-gray-50">
                    {/* Project Header Row */}
                    <div 
                        className="px-4 py-3 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() => toggleProject(project.id)}
                    >
                        <div className="flex items-center gap-2 overflow-hidden">
                             {expandedProjects[project.id] ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRightIcon className="w-4 h-4 text-gray-400" />}
                             <div className="truncate">
                                 <div className="font-bold text-sm text-gray-800 truncate" title={project.name}>{project.name}</div>
                                 <div className="text-[10px] text-gray-400 flex items-center gap-1">
                                     <Avatar name={project.clientName} size="sm" /> {project.clientName}
                                 </div>
                             </div>
                        </div>
                    </div>

                    {/* Task Rows (Left) */}
                    {expandedProjects[project.id] && (
                        <div className="bg-gray-50/30">
                            {tasks
                                .filter(t => t.projectId === project.id)
                                .sort((a,b) => parseISO(a.scheduledStart).getTime() - parseISO(b.scheduledStart).getTime())
                                .map(task => (
                                    <div key={task.id} className="h-8 flex items-center px-4 pl-10 border-b border-gray-100/50 hover:bg-teal-50/30 transition-colors group">
                                        <div className="truncate text-xs text-gray-600 font-medium group-hover:text-teal-700 truncate w-full" title={task.name}>
                                            {task.name}
                                        </div>
                                    </div>
                                ))
                            }
                        </div>
                    )}
                </div>
            ))}
        </div>

        {/* Zona Timeline (Derecha) */}
        <div className="flex-1 overflow-x-auto overflow-y-auto custom-scrollbar bg-white relative">
            <div style={{ width: `${daysToShow * cellWidth}px` }}>
                
                {/* Header Fechas */}
                <div className="h-10 border-b border-gray-100 bg-gray-50 flex sticky top-0 z-10">
                    {calendarDays.map((day, i) => {
                        const isWeekend = day.getDay() === 0 || day.getDay() === 6;
                        const isToday = isSameDay(day, new Date());
                        return (
                            <div 
                                key={i} 
                                style={{ width: cellWidth }} 
                                className={`flex-shrink-0 border-r border-gray-100 flex flex-col items-center justify-center text-[10px] 
                                    ${isWeekend ? 'bg-gray-100/50' : ''} 
                                    ${isToday ? 'bg-teal-50 text-teal-700 font-bold border-b-2 border-b-teal-500' : 'text-gray-500'}
                                `}
                            >
                                <span className="uppercase">{format(day, 'EEE', { locale: es })}</span>
                                <span className="font-bold text-xs">{format(day, 'd')}</span>
                            </div>
                        )
                    })}
                </div>

                {/* Grid Body */}
                <div className="relative">
                    {/* Grid Lines Overlay */}
                    <div className="absolute inset-0 flex pointer-events-none z-0 h-full">
                         {calendarDays.map((day, i) => {
                             const isToday = isSameDay(day, new Date());
                             return (
                                <div 
                                    key={i} 
                                    style={{ width: cellWidth }} 
                                    className={`flex-shrink-0 border-r border-gray-50 h-full 
                                        ${isToday ? 'bg-teal-50/20 border-r-teal-100' : ''}
                                    `}
                                >
                                    {isToday && <div className="w-0.5 h-full bg-teal-500/30 mx-auto"></div>}
                                </div>
                             )
                         })}
                    </div>

                    {/* Contenido Proyectos */}
                    {activeProjects.map(project => {
                        const style = getProjectStyle(project.id);
                        const projectTasks = tasks
                            .filter(t => t.projectId === project.id)
                            .sort((a,b) => parseISO(a.scheduledStart).getTime() - parseISO(b.scheduledStart).getTime());

                        return (
                            <div key={project.id} className="border-b border-gray-50 relative z-10">
                                {/* Project Row Spacer (alineado con la izquierda) */}
                                <div className="h-[52px] w-full bg-transparent"></div> 

                                {/* Task Rows */}
                                {expandedProjects[project.id] && projectTasks.map(task => {
                                    const start = parseISO(task.scheduledStart);
                                    // Calcular posición
                                    const diffDays = differenceInCalendarDays(start, viewStartDate);
                                    
                                    const leftPos = diffDays * cellWidth;
                                    const widthVal = Math.max((task.duration / 7) * cellWidth, cellWidth / 2); // Aprox

                                    // Renderizar incluso si está parcialmente fuera
                                    return (
                                        <div key={task.id} className="h-8 w-full border-b border-gray-100/50 relative">
                                            {diffDays + (widthVal/cellWidth) > -5 && diffDays < daysToShow + 5 && (
                                                <div 
                                                    className={`absolute top-1.5 h-5 rounded text-[10px] flex items-center whitespace-nowrap cursor-pointer shadow-sm hover:shadow-md transition-all hover:scale-105 hover:z-20
                                                        ${style.bar} 
                                                        ${task.status === TaskStatus.Done ? 'opacity-50 grayscale' : ''}
                                                    `}
                                                    style={{ left: `${leftPos}px`, width: `${Math.max(widthVal, 4)}px` }}
                                                    onClick={() => onTaskClick(task)}
                                                    title={`${task.name} (${format(start, 'dd/MM HH:mm')})`}
                                                >
                                                    <span className="font-bold px-2 absolute left-0">{task.name}</span>
                                                </div>
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
      </div>
      
      {/* Footer Info */}
      <div className="bg-gray-50 px-6 py-2 border-t border-gray-200 flex items-center gap-4 text-xs text-gray-500">
         <div className="flex items-center gap-1">
             <AlertCircle className="w-3 h-3" />
             <span>Las líneas verticales te ayudan a identificar entregas simultáneas.</span>
         </div>
         <div className="flex items-center gap-1">
             <div className="w-3 h-3 bg-teal-200 rounded border border-teal-400"></div> <span>Tarea Activa</span>
         </div>
         <div className="flex items-center gap-1">
             <div className="w-3 h-3 bg-teal-200 rounded border border-teal-400 opacity-50 grayscale"></div> <span>Tarea Completada</span>
         </div>
      </div>
    </div>
  );
};
