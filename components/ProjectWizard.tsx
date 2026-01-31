import React, { useState } from 'react';
import { Project, ProjectStatus, TaskStatus } from '../types';
import { INITIAL_TEMPLATES } from '../constants';
import { useNotification } from './ui/Notifications';
import { Rocket, Save } from 'lucide-react';
import { DateTimePicker } from './ui/DateTimePicker';

interface Props {
  onSave: (project: Project, tasks: any[]) => void;
  onCancel: () => void;
}

export const ProjectWizard: React.FC<Props> = ({ onSave, onCancel }) => {
  const { notify } = useNotification();
  const [formData, setFormData] = useState({
    name: '',
    clientName: '',
    clientEmail: '',
    launchDate: new Date().toISOString(), // Usamos ISO completo para el DateTimePicker
    requiresTranslation: false,
    driveLink: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newProjectId = `proj_${Date.now()}`;
    
    const newProject: Project = {
      id: newProjectId,
      name: formData.name,
      clientName: formData.clientName,
      clientEmail: formData.clientEmail,
      driveLink: formData.driveLink,
      launchDate: formData.launchDate,
      requiresTranslation: formData.requiresTranslation,
      status: ProjectStatus.Active,
      createdAt: new Date().toISOString(),
    };

    const translationIds = ['t17', 't18', 't19', 't5']; 
    
    const tasksToCreate = INITIAL_TEMPLATES
      .filter(tpl => {
        if (!formData.requiresTranslation && translationIds.includes(tpl.id)) return false;
        return true;
      })
      .map(tpl => ({
        id: `task_${newProjectId}_${tpl.id}`,
        projectId: newProjectId,
        templateId: tpl.id,
        name: tpl.name,
        duration: tpl.defaultDuration,
        status: TaskStatus.NotStarted,
        isLocked: false,
        phase: tpl.phase,
        order: tpl.order,
        scheduledStart: new Date().toISOString(),
        scheduledEnd: new Date().toISOString(),
      }));

    onSave(newProject, tasksToCreate);
    notify(`Proyecto "${newProject.name}" creado exitosamente!`, 'success');
  };

  const inputClass = "mt-1 block w-full rounded-lg border-gray-300 bg-gray-50 text-gray-900 shadow-sm border p-2.5 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:bg-white transition-all";
  const labelClass = "block text-sm font-bold text-gray-700 mb-1";

  return (
    <div className="fixed inset-0 bg-teal-950/40 flex items-center justify-center p-4 z-50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-gray-100 transform transition-all scale-100">
        <div className="bg-teal-600 px-6 py-5 flex items-center gap-3 rounded-t-2xl">
          <div className="p-2 bg-teal-500/50 rounded-lg">
             <Rocket className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-white">Nuevo Proyecto</h2>
            <p className="text-teal-100 text-xs">Configura los parámetros del Plan de Movilidad.</p>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div>
            <label className={labelClass}>Nombre del Proyecto</label>
            <input 
              required
              type="text" 
              placeholder="Ej. Plan de Movilidad Sostenible 2025"
              className={inputClass}
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>Nombre Cliente</label>
              <input 
                required
                type="text" 
                className={inputClass}
                value={formData.clientName}
                onChange={e => setFormData({...formData, clientName: e.target.value})}
              />
            </div>
            <div>
              <label className={labelClass}>Email Cliente</label>
              <input 
                type="email" 
                className={inputClass}
                value={formData.clientEmail}
                onChange={e => setFormData({...formData, clientEmail: e.target.value})}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Enlace a Drive (Carpeta)</label>
            <input 
              type="url" 
              placeholder="https://drive.google.com/..."
              className={inputClass}
              value={formData.driveLink}
              onChange={e => setFormData({...formData, driveLink: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-5 items-end">
            <div>
              <label className={labelClass}>Fecha Lanzamiento</label>
              <DateTimePicker 
                date={formData.launchDate}
                onChange={(newDate) => setFormData({...formData, launchDate: newDate})}
                className="w-full mt-1"
              />
            </div>
            
            {/* Switch de Traducción */}
            <div className="flex items-center h-[42px] bg-gray-50 rounded-lg px-3 border border-gray-300 shadow-sm mt-1">
                <button
                    type="button"
                    role="switch"
                    aria-checked={formData.requiresTranslation}
                    onClick={() => setFormData({...formData, requiresTranslation: !formData.requiresTranslation})}
                    className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 ${
                        formData.requiresTranslation ? 'bg-teal-600' : 'bg-gray-300'
                    }`}
                >
                    <span
                        aria-hidden="true"
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            formData.requiresTranslation ? 'translate-x-5' : 'translate-x-0'
                        }`}
                    />
                </button>
                <span 
                    className="ml-3 text-sm font-bold text-gray-700 cursor-pointer select-none"
                    onClick={() => setFormData({...formData, requiresTranslation: !formData.requiresTranslation})}
                >
                    Traducción
                </span>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-6 border-t mt-4">
            <button 
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 text-sm font-bold text-gray-600 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 hover:text-gray-800 transition-colors"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="px-6 py-2.5 text-sm font-bold text-white bg-teal-600 rounded-xl hover:bg-teal-700 shadow-lg shadow-teal-200 transition-all transform hover:-translate-y-0.5 flex items-center gap-2"
            >
              <Save className="w-4 h-4" /> Generar Plan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
