import React, { useState, useEffect } from 'react';
import { Project, Task } from './types';
import { recalculateSchedule } from './services/scheduler';
import { Dashboard } from './components/Dashboard';
import { ProjectList } from './components/ProjectList';
import { ProjectWizard } from './components/ProjectWizard';
import { GanttChart } from './components/GanttChart';
import { GlobalGantt } from './components/GlobalGantt';
import { ProjectDetail } from './components/ProjectDetail';
import { Layout, Briefcase, Calendar, BarChart2, PieChart } from 'lucide-react';
import { addHours } from 'date-fns';
import { NotificationProvider } from './components/ui/Notifications';
import { TaskDetailModal } from './components/TaskDetailModal';

const AppContent: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showWizard, setShowWizard] = useState(false);
  const [selectedTaskForModal, setSelectedTaskForModal] = useState<Task | null>(null);
  
  // Estado de Navegación
  // 'projects_list' is separate from 'dashboard' now
  const [view, setView] = useState<'dashboard' | 'projects_list' | 'schedule' | 'global_gantt' | 'project_detail'>('dashboard');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  useEffect(() => {
    // Carga inicial de datos si fuera necesario
  }, []);

  const handleCreateProject = (newProject: Project, initialTasks: Task[]) => {
    const updatedProjects = [...projects, newProject];
    const updatedTasksRaw = [...tasks, ...initialTasks];
    const scheduledTasks = recalculateSchedule(updatedProjects, updatedTasksRaw);

    setProjects(updatedProjects);
    setTasks(scheduledTasks);
    setShowWizard(false);
    
    // Redirigir al nuevo proyecto inmediatamente
    setSelectedProjectId(newProject.id);
    setView('project_detail');
  };

  const performTaskUpdate = (taskId: string, updates: Partial<Task>) => {
    let tasksCopy = [...tasks];
    const taskIndex = tasksCopy.findIndex(t => t.id === taskId);
    if (taskIndex === -1) return;

    const originalTask = tasksCopy[taskIndex];
    const updatedTask = { ...originalTask, ...updates };

    if (updates.scheduledStart) {
        updatedTask.scheduledEnd = addHours(new Date(updates.scheduledStart), updatedTask.duration).toISOString();
        updatedTask.isLocked = true;
    }

    tasksCopy[taskIndex] = updatedTask;

    if (updates.scheduledStart) {
        const rescheduledTasks = recalculateSchedule(projects, tasksCopy);
        setTasks(rescheduledTasks);
    } else {
        setTasks(tasksCopy);
    }
  };

  const handleTaskDrop = (taskId: string, newDate: Date) => {
      performTaskUpdate(taskId, { scheduledStart: newDate.toISOString() });
  };

  const handleNavigate = (target: 'dashboard' | 'projects_list' | 'schedule' | 'global_gantt') => {
    setView(target);
    setSelectedProjectId(null);
  };

  const handleProjectSelect = (projectId: string) => {
    setSelectedProjectId(projectId);
    setView('project_detail');
  };

  const selectedProject = projects.find(p => p.id === selectedProjectId);
  const selectedProjectTasks = tasks.filter(t => t.projectId === selectedProjectId);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans flex flex-col md:flex-row h-screen overflow-hidden">
      
      {/* Modal Global */}
      {selectedTaskForModal && (
          <TaskDetailModal 
            task={selectedTaskForModal}
            isOpen={!!selectedTaskForModal}
            onClose={() => setSelectedTaskForModal(null)}
            onSave={(id, updates) => performTaskUpdate(id, updates)}
          />
      )}

      {/* Barra Lateral */}
      <aside className="w-64 bg-teal-950 text-teal-50 flex flex-col shadow-xl z-20">
        <div className="p-6 border-b border-teal-900">
          <h1 className="text-xl font-bold flex items-center gap-2 text-white">
            <Layout className="w-6 h-6 text-teal-400" />
            PTTManager
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => handleNavigate('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium ${
              view === 'dashboard' 
              ? 'bg-teal-800 text-white shadow-inner' 
              : 'hover:bg-teal-900 text-teal-100'
            }`}
          >
            <PieChart className="w-5 h-5" />
            Dashboard
          </button>
          
          <button 
            onClick={() => handleNavigate('projects_list')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium ${
              view === 'projects_list' || view === 'project_detail'
              ? 'bg-teal-800 text-white shadow-inner' 
              : 'hover:bg-teal-900 text-teal-100'
            }`}
          >
            <Briefcase className="w-5 h-5" />
            Proyectos
          </button>

          <button 
            onClick={() => handleNavigate('schedule')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium ${
              view === 'schedule' 
              ? 'bg-teal-800 text-white shadow-inner' 
              : 'hover:bg-teal-900 text-teal-100'
            }`}
          >
            <Calendar className="w-5 h-5" />
            Semanal
          </button>
          <button 
            onClick={() => handleNavigate('global_gantt')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium ${
              view === 'global_gantt' 
              ? 'bg-teal-800 text-white shadow-inner' 
              : 'hover:bg-teal-900 text-teal-100'
            }`}
          >
            <BarChart2 className="w-5 h-5" />
            Gantt Global
          </button>
        </nav>
        <div className="p-4 border-t border-teal-900 bg-teal-950">
          <div className="text-xs text-teal-400 opacity-60">
            v2.1 Edición PTT
          </div>
        </div>
      </aside>

      {/* Contenido Principal */}
      <main className="flex-1 overflow-auto bg-gray-50 relative">
        {view === 'dashboard' && (
          <Dashboard 
            projects={projects} 
            tasks={tasks} 
            onNewProject={() => setShowWizard(true)}
            onProjectSelect={handleProjectSelect}
          />
        )}

        {view === 'projects_list' && (
          <ProjectList
            projects={projects}
            tasks={tasks}
            onNewProject={() => setShowWizard(true)}
            onProjectSelect={handleProjectSelect}
          />
        )}
        
        {view === 'project_detail' && selectedProject && (
          <ProjectDetail 
            project={selectedProject} 
            tasks={selectedProjectTasks} 
            onBack={() => handleNavigate('projects_list')}
            onTaskUpdate={performTaskUpdate}
          />
        )}

        {view === 'schedule' && (
           <div className="p-6 h-full flex flex-col animate-fade-in">
              <GanttChart 
                tasks={tasks} 
                projects={projects} 
                onTaskClick={(t) => setSelectedTaskForModal(t)}
                onTaskDrop={handleTaskDrop}
              />
           </div>
        )}

        {view === 'global_gantt' && (
           <div className="p-6 h-full flex flex-col animate-fade-in">
              <GlobalGantt 
                tasks={tasks} 
                projects={projects} 
                onTaskClick={(t) => setSelectedTaskForModal(t)}
              />
           </div>
        )}
      </main>

      {/* Modales */}
      {showWizard && (
        <ProjectWizard 
          onSave={handleCreateProject} 
          onCancel={() => setShowWizard(false)} 
        />
      )}
    </div>
  );
};

const App: React.FC = () => {
    return (
        <NotificationProvider>
            <AppContent />
        </NotificationProvider>
    )
}

export default App;