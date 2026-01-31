import React from 'react';
import { Project, Task, TaskStatus } from '../types';
import { Clock, BarChart3, CheckCircle2, AlertTriangle, Layout, ArrowRight, PieChart, Zap, Rocket, AlertOctagon, Layers, Activity, Users } from 'lucide-react';
import { format, parseISO, isPast, isToday, startOfWeek, endOfWeek, isWithinInterval, differenceInDays } from 'date-fns';
import { es } from 'date-fns/locale';

interface Props {
  projects: Project[];
  tasks: Task[];
  onNewProject: () => void;
  onProjectSelect: (id: string) => void;
}

export const Dashboard: React.FC<Props> = ({ projects, tasks, onNewProject, onProjectSelect }) => {
  
  // --- CÁLCULOS AVANZADOS ---

  // 1. Velocidad Semanal
  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
  
  const tasksThisWeek = tasks.filter(t => {
      const date = parseISO(t.scheduledStart);
      return isWithinInterval(date, { start: weekStart, end: weekEnd });
  });
  
  const weeklyHoursTotal = tasksThisWeek.reduce((acc, t) => acc + t.duration, 0);
  const weeklyHoursDone = tasksThisWeek
      .filter(t => t.status === TaskStatus.Done)
      .reduce((acc, t) => acc + t.duration, 0);
  
  const weeklyVelocity = weeklyHoursTotal > 0 ? Math.round((weeklyHoursDone / weeklyHoursTotal) * 100) : 0;

  // 2. Próximo Lanzamiento
  const nextProject = projects
      .filter(p => p.status === 'Active' && !isPast(parseISO(p.launchDate)))
      .sort((a, b) => parseISO(a.launchDate).getTime() - parseISO(b.launchDate).getTime())[0];
  
  const daysToLaunch = nextProject ? differenceInDays(parseISO(nextProject.launchDate), now) : 0;

  // 3. Cuellos de Botella
  const bottlenecks = tasks.filter(t => 
      t.status !== TaskStatus.Done && 
      isPast(parseISO(t.scheduledEnd)) && 
      !isToday(parseISO(t.scheduledEnd))
  );

  // 4. Foco Actual
  const phaseDistribution = tasks
      .filter(t => t.status !== TaskStatus.Done)
      .reduce((acc, t) => {
          acc[t.phase] = (acc[t.phase] || 0) + t.duration;
          return acc;
      }, {} as Record<string, number>);
  
  const topPhase = Object.entries(phaseDistribution).sort((a, b) => Number(b[1]) - Number(a[1]))[0];

  // 5. Tasa de Finalización Global
  const totalTasksCount = tasks.length;
  const globalCompletionRate = totalTasksCount > 0 
    ? Math.round((tasks.filter(t => t.status === TaskStatus.Done).length / totalTasksCount) * 100) 
    : 0;

  // 6. Clientes Activos
  const activeClientsCount = new Set(projects.filter(p => p.status === 'Active').map(p => p.clientName)).size;

  // Upcoming Tasks
  const upcomingTasks = tasks
    .filter(t => t.status !== TaskStatus.Done)
    .sort((a, b) => parseISO(a.scheduledStart).getTime() - parseISO(b.scheduledStart).getTime())
    .slice(0, 5);

  const getProjectName = (pid: string) => projects.find(p => p.id === pid)?.name || 'Desconocido';

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-fade-in">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
            <div className="p-3 bg-teal-600 rounded-xl shadow-lg shadow-teal-200">
                <PieChart className="w-6 h-6 text-white" />
            </div>
            <div>
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Panel de Control</h1>
                <p className="text-sm text-gray-500">Resumen ejecutivo y prioridades del día.</p>
            </div>
        </div>
        
        <button 
            onClick={onNewProject}
            className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white px-5 py-2.5 rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5"
        >
            <Layout className="w-4 h-4" />
            <span className="font-bold text-sm">Nuevo Proyecto</span>
        </button>
      </div>

      {/* --- GRID DE TARJETAS (6 CARDS) --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* CARD 1: Velocidad Semanal */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:border-violet-200 transition-colors">
            <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-violet-50 text-violet-600 rounded-lg">
                    <Zap className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Velocidad Semanal</span>
            </div>
            <div className="flex items-end gap-2 mb-2">
                <span className="text-4xl font-black text-gray-900">{weeklyVelocity}%</span>
            </div>
            <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-1000 ${weeklyVelocity >= 100 ? 'bg-green-500' : 'bg-violet-500'}`} style={{ width: `${Math.min(weeklyVelocity, 100)}%` }}></div>
            </div>
            <p className="mt-3 text-xs text-gray-400">
                <strong className="text-gray-700">{Math.round(weeklyHoursDone)}h</strong> de {Math.round(weeklyHoursTotal)}h planificadas
            </p>
        </div>

        {/* CARD 2: Próximo Lanzamiento */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:border-teal-200 transition-colors">
             <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity pointer-events-none">
                 <Rocket className="w-32 h-32 text-teal-900" />
             </div>
             <div className="flex justify-between items-start mb-4 relative z-10">
                <div className="p-2 bg-teal-50 text-teal-600 rounded-lg">
                    <Rocket className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Próximo Hito</span>
            </div>
            {nextProject ? (
                <>
                    <div className="flex items-baseline gap-1 relative z-10">
                        <span className="text-4xl font-black text-gray-900">{daysToLaunch}</span>
                        <span className="text-sm font-bold text-gray-500">días</span>
                    </div>
                    <p className="text-sm font-bold text-teal-700 mt-1 truncate relative z-10">{nextProject.name}</p>
                </>
            ) : (
                <div className="h-full flex items-center text-gray-400 text-sm italic">Sin lanzamientos próximos</div>
            )}
        </div>

        {/* CARD 3: Cuellos de Botella */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:border-rose-200 transition-colors">
            <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
                    <AlertOctagon className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Tareas Atrasadas</span>
            </div>
            <div className="flex items-end gap-2 mb-2">
                <span className="text-4xl font-black text-gray-900">{bottlenecks.length}</span>
                <span className="text-xs text-gray-500 font-medium mb-1.5">críticas</span>
            </div>
            {bottlenecks.length > 0 ? (
                <div className="text-xs text-rose-600 bg-rose-50 px-2 py-1 rounded inline-block truncate max-w-full">
                     Atención requerida
                </div>
            ) : (
                <p className="text-xs text-green-600 font-medium mt-1">¡Todo al día!</p>
            )}
        </div>

        {/* CARD 4: Foco / Fase Actual */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:border-blue-200 transition-colors">
            <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <Layers className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Carga Principal</span>
            </div>
            {topPhase ? (
                <>
                    <h3 className="text-lg font-black text-gray-900 leading-tight min-h-[3rem] flex items-center">
                        {topPhase[0]}
                    </h3>
                    <div className="mt-1 flex items-center gap-2">
                         <div className="flex-1 bg-gray-100 h-1.5 rounded-full">
                             <div className="bg-blue-500 h-1.5 rounded-full" style={{width: '75%'}}></div>
                         </div>
                         <span className="text-xs font-bold text-gray-500">{topPhase[1]}h</span>
                    </div>
                </>
            ) : (
                <p className="text-gray-400 text-sm mt-4">Sin datos de carga.</p>
            )}
        </div>

        {/* CARD 5: Tasa de Finalización */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:border-indigo-200 transition-colors">
            <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                    <Activity className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Avance Global</span>
            </div>
            <div className="flex items-end gap-2 mb-2">
                <span className="text-4xl font-black text-gray-900">{globalCompletionRate}%</span>
                <span className="text-xs text-gray-500 font-medium mb-1.5">completado</span>
            </div>
             <p className="mt-3 text-xs text-gray-400">
                Sobre el total de tareas en cartera.
            </p>
        </div>

        {/* CARD 6: Clientes Activos */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:border-amber-200 transition-colors">
            <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                    <Users className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Clientes Activos</span>
            </div>
            <div className="flex items-end gap-2 mb-2">
                <span className="text-4xl font-black text-gray-900">{activeClientsCount}</span>
                <span className="text-xs text-gray-500 font-medium mb-1.5">empresas</span>
            </div>
             <p className="mt-3 text-xs text-gray-400">
                Con proyectos en curso actualmente.
            </p>
        </div>

      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Upcoming Tasks */}
          <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-amber-500" /> Próximas Entregas
                  </h3>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                  {upcomingTasks.length > 0 ? (
                      <div className="divide-y divide-gray-100">
                          {upcomingTasks.map(task => {
                              const date = parseISO(task.scheduledStart);
                              const isLate = isPast(date) && !isToday(date);
                              
                              return (
                                  <div 
                                    key={task.id} 
                                    className="p-5 hover:bg-gray-50 transition-colors flex items-center justify-between cursor-pointer group"
                                    onClick={() => onProjectSelect(task.projectId)}
                                  >
                                      <div className="flex items-start gap-4">
                                          {/* Date Box */}
                                          <div className={`flex flex-col items-center justify-center w-14 h-14 rounded-xl border flex-shrink-0
                                              ${isLate ? 'bg-red-50 border-red-100 text-red-600' : 
                                                isToday(date) ? 'bg-teal-50 border-teal-100 text-teal-600' : 'bg-gray-50 border-gray-200 text-gray-500'}
                                          `}>
                                              <span className="text-[10px] font-bold uppercase">{format(date, 'MMM', {locale: es})}</span>
                                              <span className="text-xl font-black">{format(date, 'd')}</span>
                                          </div>
                                          
                                          <div>
                                              <h4 className="font-bold text-gray-900 text-base mb-1 group-hover:text-teal-700 transition-colors">{task.name}</h4>
                                              <div className="flex items-center gap-2 text-xs text-gray-500">
                                                  <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-600 font-medium">
                                                      {getProjectName(task.projectId)}
                                                  </span>
                                                  <span>•</span>
                                                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {task.duration}h</span>
                                              </div>
                                          </div>
                                      </div>
                                      
                                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                          <button className="text-gray-400 hover:text-teal-600">
                                              <ArrowRight className="w-5 h-5" />
                                          </button>
                                      </div>
                                  </div>
                              )
                          })}
                      </div>
                  ) : (
                      <div className="p-10 text-center text-gray-500">
                          <CheckCircle2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                          <p>No hay tareas pendientes próximas.</p>
                      </div>
                  )}
              </div>
          </div>

          {/* Right Column: Project Health / Summary */}
          <div className="space-y-6">
              <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-gray-400" /> Estado Cartera
              </h3>
              
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                   <div className="space-y-6">
                        <div>
                            <div className="flex justify-between text-sm mb-2">
                                <span className="font-medium text-gray-600">Proyectos Activos</span>
                                <span className="font-bold text-gray-900">{projects.filter(p => p.status === 'Active').length}</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2">
                                <div className="bg-teal-500 h-2 rounded-full" style={{ width: `${(projects.filter(p => p.status === 'Active').length / (projects.length || 1)) * 100}%` }}></div>
                            </div>
                        </div>
                        
                        <div>
                            <div className="flex justify-between text-sm mb-2">
                                <span className="font-medium text-gray-600">Proyectos Completados</span>
                                <span className="font-bold text-gray-900">{projects.filter(p => p.status === 'Completed').length}</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2">
                                <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${(projects.filter(p => p.status === 'Completed').length / (projects.length || 1)) * 100}%` }}></div>
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between text-sm mb-2">
                                <span className="font-medium text-gray-600">Proyectos Pausados</span>
                                <span className="font-bold text-gray-900">{projects.filter(p => p.status === 'Paused').length}</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2">
                                <div className="bg-amber-400 h-2 rounded-full" style={{ width: `${(projects.filter(p => p.status === 'Paused').length / (projects.length || 1)) * 100}%` }}></div>
                            </div>
                        </div>
                   </div>

                   <div className="mt-8 pt-6 border-t border-gray-100">
                       <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Actividad Reciente</h4>
                       <div className="space-y-4">
                           {projects.slice(0, 3).map(p => (
                               <div key={p.id} className="flex items-center gap-3 text-sm">
                                   <div className="w-2 h-2 rounded-full bg-teal-500"></div>
                                   <span className="text-gray-600 truncate flex-1">Proyecto <strong>{p.name}</strong> actualizado.</span>
                                   <span className="text-xs text-gray-400">Hoy</span>
                               </div>
                           ))}
                           {projects.length === 0 && <span className="text-xs text-gray-400">Sin actividad.</span>}
                       </div>
                   </div>
              </div>
          </div>
      </div>
    </div>
  );
};
