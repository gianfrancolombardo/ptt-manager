import React, { useState, useMemo } from 'react';
import { Project, Task, TaskStatus } from '../types';
import { differenceInCalendarDays, addDays, parseISO, format } from 'date-fns';
import { ArrowLeft, Calendar, LayoutList, List, CheckCircle2, CircleDashed, Timer, Tag, Hourglass, FolderOpen, Mail, Link as LinkIcon, Globe, Hash } from 'lucide-react';
import { useNotification } from './ui/Notifications';
import { Badge, Avatar } from './Shared';
import { DateTimePicker } from './ui/DateTimePicker';
import { StatusSelector } from './ui/StatusSelector';

interface Props {
  project: Project;
  tasks: Task[];
  onBack: () => void;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
}

export const ProjectDetail: React.FC<Props> = ({ project, tasks, onBack, onTaskUpdate }) => {
  const [viewMode, setViewMode] = useState<'list' | 'gantt'>('list');
  const { notify } = useNotification();

  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => new Date(a.scheduledStart).getTime() - new Date(b.scheduledStart).getTime());
  }, [tasks]);

  // Métricas
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === TaskStatus.Done).length;
  const inProgressTasks = tasks.filter(t => t.status === TaskStatus.InProgress).length;
  const notStartedTasks = tasks.filter(t => t.status === TaskStatus.NotStarted).length;
  const totalHours = tasks.reduce((acc, t) => acc + t.duration, 0);
  const completedHours = tasks.filter(t => t.status === TaskStatus.Done).reduce((acc, t) => acc + t.duration, 0);
  const progressPercent = totalHours > 0 ? Math.round((completedHours / totalHours) * 100) : 0;

  const translateProjectStatus = (status: string) => {
      if(status === 'Active') return 'Activo';
      if(status === 'Paused') return 'Pausado';
      if(status === 'Completed') return 'Completado';
      return status;
  }

  // Handle Updates Directly
  const handleInlineUpdate = (taskId: string, updates: Partial<Task>) => {
      onTaskUpdate(taskId, updates);
      
      const taskName = tasks.find(t => t.id === taskId)?.name;
      if (updates.scheduledStart) {
          notify(`"${taskName}" reprogramada`, 'success');
      } else if (updates.status) {
          // Status updates are quieter or use a simpler sound/toast
          // notify(`"${taskName}" actualizada`, 'info'); 
      }
  };

  // Lógica Gantt
  const ganttDates = useMemo(() => {
    if (sortedTasks.length === 0) return null;
    const start = parseISO(sortedTasks[0].scheduledStart);
    const end = parseISO(sortedTasks[sortedTasks.length - 1].scheduledEnd);
    return {
        start: addDays(start, -1),
        end: addDays(end, 5),
        totalDays: differenceInCalendarDays(addDays(end, 5), addDays(start, -1))
    };
  }, [sortedTasks]);


  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-fade-in">
      
      {/* HEADER ESTANDARIZADO */}
      <div className="flex flex-col gap-6">
        <button 
          onClick={onBack}
          className="self-start flex items-center gap-2 text-gray-500 hover:text-teal-700 transition-colors text-sm font-semibold group"
        >
          <div className="bg-white border border-gray-200 p-1 rounded-lg group-hover:border-teal-400 transition-colors">
              <ArrowLeft className="w-4 h-4" />
          </div>
          Volver
        </button>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
             <div className="flex items-center gap-4">
                <div className="p-3 bg-teal-600 rounded-xl shadow-lg shadow-teal-200">
                    <FolderOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{project.name}</h1>
                    <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                        <span className="flex items-center gap-2">
                            <Avatar name={project.clientName} size="sm" /> 
                            {project.clientName}
                        </span>
                        <span className="flex items-center gap-1.5 bg-gray-100 px-2 py-0.5 rounded-lg border border-gray-200 text-xs">
                            <Calendar className="w-3.5 h-3.5 text-gray-400" /> 
                            {project.launchDate}
                        </span>
                    </div>
                </div>
            </div>
            <div className="flex items-center gap-3">
                <Badge variant="success" className="text-sm px-4 py-1.5 shadow-sm">
                    {translateProjectStatus(project.status)}
                </Badge>
            </div>
        </div>

        {/* INFO DETALLADA DEL PROYECTO */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-5 bg-white rounded-xl border border-gray-200 shadow-sm text-sm">
            <div className="flex items-center gap-3 text-gray-600">
                <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
                    <Mail className="w-4 h-4 text-teal-600" />
                </div>
                <div className="flex flex-col overflow-hidden">
                    <span className="text-[10px] font-bold uppercase text-gray-400">Email Cliente</span>
                    <span className="font-medium truncate select-all" title={project.clientEmail}>{project.clientEmail || 'No registrado'}</span>
                </div>
            </div>
            <div className="flex items-center gap-3 text-gray-600">
                <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
                    <LinkIcon className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex flex-col overflow-hidden">
                    <span className="text-[10px] font-bold uppercase text-gray-400">Carpeta Drive</span>
                    {project.driveLink ? (
                        <a href={project.driveLink} target="_blank" rel="noreferrer" className="font-medium text-blue-600 hover:underline truncate">
                            Abrir Carpeta
                        </a>
                    ) : (
                        <span className="font-medium text-gray-400">Sin enlace</span>
                    )}
                </div>
            </div>
            <div className="flex items-center gap-3 text-gray-600">
                <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
                    <Globe className="w-4 h-4 text-indigo-600" />
                </div>
                <div className="flex flex-col">
                    <span className="text-[10px] font-bold uppercase text-gray-400">Traducción</span>
                    <span className="font-medium">
                        {project.requiresTranslation ? 'Requerida (Multi-idioma)' : 'No requerida'}
                    </span>
                </div>
            </div>
            <div className="flex items-center gap-3 text-gray-600">
                <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
                    <Hash className="w-4 h-4 text-gray-500" />
                </div>
                <div className="flex flex-col">
                    <span className="text-[10px] font-bold uppercase text-gray-400">ID Proyecto</span>
                    <span className="font-medium font-mono text-xs">{project.id.split('_')[1] || project.id}</span>
                </div>
            </div>
        </div>
      </div>

      {/* Cool Cards (Métricas) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Progreso */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between h-32 relative overflow-hidden group hover:border-teal-200 transition-colors">
            <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <CheckCircle2 className="w-24 h-24 text-teal-600" />
            </div>
            <p className="text-sm font-bold text-gray-400 uppercase tracking-wider z-10">Progreso General</p>
            <div className="z-10">
                <p className="text-3xl font-black text-teal-600">{progressPercent}%</p>
                <div className="w-full bg-gray-100 h-1.5 rounded-full mt-2">
                    <div className="bg-teal-500 h-1.5 rounded-full" style={{width: `${progressPercent}%`}}></div>
                </div>
            </div>
        </div>

        {/* Contador Tareas */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between h-32 hover:border-blue-200 transition-colors">
             <div className="flex justify-between items-start">
                 <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Total Tareas</p>
                 <List className="w-5 h-5 text-gray-300" />
             </div>
             <div className="flex items-baseline gap-2">
                <p className="text-3xl font-black text-gray-800">{totalTasks}</p>
                <span className="text-sm text-gray-500">entregables</span>
             </div>
        </div>

        {/* Desglose */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between h-32 hover:border-orange-200 transition-colors">
             <div className="flex justify-between items-start">
                 <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Estado</p>
                 <CircleDashed className="w-5 h-5 text-gray-300" />
             </div>
             <div className="flex gap-4 text-sm font-medium">
                 <div className="text-center">
                    <span className="block text-xl font-bold text-gray-800">{notStartedTasks}</span>
                    <span className="text-xs text-gray-400">Pend.</span>
                 </div>
                 <div className="text-center border-l pl-4">
                    <span className="block text-xl font-bold text-blue-600">{inProgressTasks}</span>
                    <span className="text-xs text-gray-400">Activas</span>
                 </div>
                 <div className="text-center border-l pl-4">
                    <span className="block text-xl font-bold text-teal-600">{completedTasks}</span>
                    <span className="text-xs text-gray-400">Listas</span>
                 </div>
             </div>
        </div>

        {/* Tiempo */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between h-32 hover:border-violet-200 transition-colors">
             <div className="flex justify-between items-start">
                 <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Horas Est.</p>
                 <Timer className="w-5 h-5 text-gray-300" />
             </div>
             <div className="flex items-baseline gap-2">
                <p className="text-3xl font-black text-gray-800">{totalHours}</p>
                <span className="text-sm text-gray-500">hrs total</span>
             </div>
        </div>
      </div>

      {/* Selector de Vista */}
      <div className="flex items-center gap-2 border-b border-gray-200">
        <button 
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-bold border-b-2 transition-colors ${viewMode === 'list' ? 'border-teal-500 text-teal-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
            <LayoutList className="w-4 h-4" /> Vista Lista
        </button>
        <button 
            onClick={() => setViewMode('gantt')}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-bold border-b-2 transition-colors ${viewMode === 'gantt' ? 'border-teal-500 text-teal-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
            <Calendar className="w-4 h-4" /> Vista Cronograma
        </button>
      </div>

      {/* Área de Contenido */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden min-h-[500px]">
        
        {/* VISTA DE LISTA */}
        {viewMode === 'list' && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider w-12">#</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Tarea</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Fase</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider w-56">Programación</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Duración</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider w-40">Estado</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {sortedTasks.map((task) => (
                  <tr key={task.id} className="hover:bg-teal-50/20 group transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400 font-medium">
                      {task.order}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-gray-900">{task.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
                        <Tag className="w-3 h-3 text-gray-400" />
                        {task.phase}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      <DateTimePicker 
                        date={task.scheduledStart}
                        onChange={(newDate) => handleInlineUpdate(task.id, { scheduledStart: newDate })}
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                      <div className="flex items-center gap-1.5">
                        <Hourglass className="w-3.5 h-3.5 text-gray-300" />
                        {task.duration}h
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <StatusSelector 
                           status={task.status}
                           onChange={(newStatus) => handleInlineUpdate(task.id, { status: newStatus })}
                        />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* VISTA GANTT */}
        {viewMode === 'gantt' && ganttDates && (
            <div className="p-6 overflow-x-auto">
                <div className="relative min-w-[800px]">
                    {/* Fechas Cabecera */}
                    <div className="flex border-b border-gray-200 pb-2 mb-4">
                         {Array.from({length: Math.min(ganttDates.totalDays, 30)}).map((_, i) => { // Limit render for perf
                             const d = addDays(ganttDates.start, i);
                             const dayName = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'][d.getDay()];
                             return (
                                 <div key={i} className="flex-1 text-center border-r border-gray-100 last:border-0">
                                     <div className="text-[10px] text-gray-400 uppercase font-bold">{dayName}</div>
                                     <div className="text-xs font-bold text-gray-700">{format(d, 'd')}</div>
                                 </div>
                             )
                         })}
                    </div>

                    {/* Barras */}
                    <div className="space-y-3 relative">
                         <div className="absolute inset-0 flex pointer-events-none">
                            {Array.from({length: Math.min(ganttDates.totalDays, 30)}).map((_, i) => (
                                <div key={i} className="flex-1 border-r border-gray-50 h-full"></div>
                            ))}
                         </div>

                         {sortedTasks.map(task => {
                             const start = parseISO(task.scheduledStart);
                             const diffStart = differenceInCalendarDays(start, ganttDates.start);
                             const widthDays = Math.max((task.duration / 7), 0.5); 
                             
                             const leftPct = (diffStart / ganttDates.totalDays) * 100;
                             const widthPct = (widthDays / ganttDates.totalDays) * 100;

                             if (leftPct > 100 || leftPct < 0) return null;

                             return (
                                 <div key={task.id} className="relative h-8 w-full flex items-center group">
                                     <div 
                                        className={`absolute h-6 rounded-md shadow-sm border text-xs flex items-center px-2 whitespace-nowrap overflow-hidden transition-all hover:z-10 hover:shadow-lg cursor-pointer
                                            ${task.status === 'Done' ? 'bg-teal-200 border-teal-300 text-teal-900' : 
                                              task.status === 'In Progress' ? 'bg-blue-200 border-blue-300 text-blue-900' :
                                              'bg-gray-200 border-gray-300 text-gray-700'}
                                        `}
                                        style={{ left: `${leftPct}%`, width: `${Math.max(widthPct, 2)}%` }}
                                        title={`${task.name} (${task.duration}h)`}
                                     >
                                         <span className="font-semibold truncate">{task.name}</span>
                                     </div>
                                 </div>
                             )
                         })}
                    </div>
                </div>
                <div className="text-center text-xs text-gray-400 mt-8 italic">
                    Mostrando cronograma relativo a la fecha de inicio del proyecto.
                </div>
            </div>
        )}
      </div>
    </div>
  );
};
