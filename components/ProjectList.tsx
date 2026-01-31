import React, { useState } from 'react';
import { Project, Task } from '../types';
import { Calendar, ArrowRight, Users, Briefcase, Plus, Search, Filter } from 'lucide-react';
import { Avatar, Badge } from './Shared';

interface Props {
  projects: Project[];
  tasks: Task[];
  onNewProject: () => void;
  onProjectSelect: (id: string) => void;
}

export const ProjectList: React.FC<Props> = ({ projects, tasks, onNewProject, onProjectSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const getProgress = (pid: string) => {
    const pTasks = tasks.filter(t => t.projectId === pid);
    if (pTasks.length === 0) return 0;
    const done = pTasks.filter(t => t.status === 'Done').reduce((acc, t) => acc + t.duration, 0);
    const total = pTasks.reduce((acc, t) => acc + t.duration, 0);
    return Math.round((done / total) * 100);
  };

  const getStatusVariant = (status: string) => {
      switch(status) {
          case 'Active': return 'success';
          case 'Completed': return 'info';
          case 'Paused': return 'warning';
          default: return 'neutral';
      }
  }

  const translateStatus = (status: string) => {
    const map: Record<string, string> = {
      'Active': 'Activo',
      'Completed': 'Completado',
      'Paused': 'Pausado'
    };
    return map[status] || status;
  }

  // Filtrado
  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.clientName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6 h-full flex flex-col">
      
      {/* HEADER ESTANDARIZADO */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
            <div className="p-3 bg-teal-600 rounded-xl shadow-lg shadow-teal-200">
                <Briefcase className="w-6 h-6 text-white" />
            </div>
            <div>
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Cartera de Proyectos</h1>
                <p className="text-sm text-gray-500">Gestiona el inventario, clientes y estados.</p>
            </div>
        </div>
        <button 
          onClick={onNewProject}
          className="bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-lg shadow-teal-200 transition-all transform hover:-translate-y-0.5"
        >
          <Plus className="w-5 h-5" />
          <span className="font-bold">Nuevo Proyecto</span>
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex gap-4">
          <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Buscar por nombre o cliente..." 
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
          </div>
          <button className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-600 font-bold text-sm flex items-center gap-2 hover:bg-gray-50">
              <Filter className="w-4 h-4" /> Filtros
          </button>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex-1 flex flex-col">
        <div className="overflow-auto flex-1">
            <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50 sticky top-0 z-10">
                <tr>
                <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Proyecto</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">
                    <div className="flex items-center gap-1"><Users className="w-3 h-3" /> Cliente</div>
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Lanzamiento</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Estado</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Avance</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-400 uppercase tracking-wider">Acción</th>
                </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-50">
                {filteredProjects.map((project) => {
                const progress = getProgress(project.id);
                return (
                    <tr 
                    key={project.id} 
                    className="hover:bg-teal-50/30 transition-colors cursor-pointer group"
                    onClick={() => onProjectSelect(project.id)}
                    >
                    <td className="px-8 py-5 whitespace-nowrap">
                        <div className="text-base font-bold text-gray-900 group-hover:text-teal-700 transition-colors">{project.name}</div>
                        <div className="text-xs text-gray-400 mt-1 font-mono">ID: {project.id.slice(-6)}</div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                            <Avatar name={project.clientName} size="sm" />
                            <div>
                                <div className="text-sm font-medium text-gray-700">{project.clientName}</div>
                                <div className="text-xs text-gray-400">{project.clientEmail}</div>
                            </div>
                        </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-600 bg-gray-100 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200">
                            <Calendar className="w-3.5 h-3.5 text-gray-400" />
                            {project.launchDate}
                        </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                        <Badge variant={getStatusVariant(project.status)}>
                            {translateStatus(project.status)}
                        </Badge>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap align-middle">
                        <div className="flex items-center gap-3">
                            <div className="w-full bg-gray-100 rounded-full h-1.5 max-w-[100px]">
                            <div className="bg-teal-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                            </div>
                            <span className="text-xs font-bold text-gray-600">{progress}%</span>
                        </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-right text-sm font-medium">
                        <button 
                        className="text-gray-400 hover:text-teal-600 transition-colors p-2 rounded-full hover:bg-teal-50"
                        title="Ver Detalles"
                        >
                        <ArrowRight className="w-5 h-5" />
                        </button>
                    </td>
                    </tr>
                );
                })}
            </tbody>
            </table>
            {filteredProjects.length === 0 && (
            <div className="p-20 text-center text-gray-500 flex flex-col items-center">
                <div className="bg-gray-100 p-6 rounded-full mb-4">
                    <Search className="w-10 h-10 text-gray-300" />
                </div>
                <p className="mb-4 text-lg font-medium">No se encontraron proyectos.</p>
                {searchTerm && <button onClick={() => setSearchTerm('')} className="text-teal-600 font-bold hover:underline">Limpiar búsqueda</button>}
            </div>
            )}
        </div>
      </div>
    </div>
  );
};
