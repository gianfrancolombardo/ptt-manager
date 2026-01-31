import { TaskTemplate } from './types';

export const WORK_CONFIG = {
  hoursPerDay: 7,
  startHour: 9,
};

// Derived from the provided CSV
export const INITIAL_TEMPLATES: TaskTemplate[] = [
  // Fase: Iniciado Pre-encuesta
  { id: 't1', order: 1, name: 'Reunión de arranque', defaultDuration: 1, phase: 'Iniciado Pre-encuesta', note: 'Pactada con cliente' },
  { id: 't2', order: 2, name: 'Crear calendario de trabajo', defaultDuration: 1.5, phase: 'Iniciado Pre-encuesta' },
  { id: 't3', order: 3, name: 'Buscar logo e imagenes', defaultDuration: 0.5, phase: 'Iniciado Pre-encuesta' },
  { id: 't4', order: 4, name: 'Crear gráficos de comunicación (Canva)', defaultDuration: 1, phase: 'Iniciado Pre-encuesta' },
  { id: 't5', order: 5, name: 'Crear gráficos en idioma extra', defaultDuration: 1, phase: 'Iniciado Pre-encuesta' },
  { id: 't6', order: 6, name: 'Guardar gráficos en Drive', defaultDuration: 1, phase: 'Iniciado Pre-encuesta' },
  { id: 't7', order: 7, name: 'Enviar gráficos y guías', defaultDuration: 0.25, phase: 'Iniciado Pre-encuesta' },
  { id: 't8', order: 8, name: 'Enviar encuesta caracterización', defaultDuration: 0.5, phase: 'Iniciado Pre-encuesta' },
  { id: 't9', order: 9, name: 'Revisión encuesta movilidad', defaultDuration: 1, phase: 'Iniciado Pre-encuesta' },
  { id: 't10', order: 10, name: 'Enviar encuesta movilidad a responsables', defaultDuration: 0.25, phase: 'Iniciado Pre-encuesta' },
  { id: 't11', order: 11, name: 'Análisis de Oferta de Movilidad', defaultDuration: 24, phase: 'Iniciado Pre-encuesta' }, // BIG TASK
  { id: 't12', order: 12, name: 'Editar encuesta basado en cliente', defaultDuration: 2, phase: 'Iniciado Pre-encuesta', marginDays: 7 },
  { id: 't13', order: 13, name: 'Enviar encuesta revisada', defaultDuration: 0.25, phase: 'Iniciado Pre-encuesta' },
  { id: 't14', order: 14, name: 'Recordatorio encuesta caract.', defaultDuration: 0.25, phase: 'Iniciado Pre-encuesta' },
  { id: 't15', order: 15, name: 'Cerrar encuesta caract.', defaultDuration: 0.25, phase: 'Iniciado Pre-encuesta' },
  { id: 't16', order: 16, name: 'Descargar resultados caract.', defaultDuration: 0.25, phase: 'Iniciado Pre-encuesta' },
  { id: 't17', order: 17, name: 'Traducción encuesta', defaultDuration: 1, phase: 'Iniciado Pre-encuesta' },
  { id: 't18', order: 18, name: 'Revisión traducción', defaultDuration: 1, phase: 'Iniciado Pre-encuesta' },
  { id: 't19', order: 19, name: 'Pasar traducción a .po', defaultDuration: 3, phase: 'Iniciado Pre-encuesta' },
  
  // Fase: Encuesta lanzada
  { id: 't20', order: 20, name: 'Lanzar encuesta', defaultDuration: 1, phase: 'Encuesta lanzada' },
  { id: 't21', order: 21, name: 'Enviar participación Week 1', defaultDuration: 0.5, phase: 'Encuesta lanzada', marginDays: 7 },
  { id: 't22', order: 22, name: 'Revisar datos caracterización', defaultDuration: 1, phase: 'Encuesta lanzada' },
  { id: 't23', order: 23, name: 'Enviar participación Week 2', defaultDuration: 0.5, phase: 'Encuesta lanzada', marginDays: 7 },
  { id: 't24', order: 24, name: 'Enviar participación Week 3', defaultDuration: 0.5, phase: 'Encuesta lanzada', marginDays: 7 },
  { id: 't25', order: 25, name: 'Cierre de encuesta', defaultDuration: 0.5, phase: 'Encuesta lanzada', marginDays: 7 },
  { id: 't26', order: 26, name: 'Enviar participación final', defaultDuration: 0.5, phase: 'Encuesta lanzada' },
  { id: 't27', order: 27, name: 'Descargar resultados', defaultDuration: 0.5, phase: 'Encuesta lanzada' },

  // Fase: Redacción
  { id: 't28', order: 28, name: 'Pasar análisis a Doc', defaultDuration: 1, phase: 'Redacción' },
  { id: 't29', order: 29, name: 'Escribir diagnóstico', defaultDuration: 4, phase: 'Redacción' },
  { id: 't30', order: 30, name: 'Limpieza de datos', defaultDuration: 2, phase: 'Redacción' },
  { id: 't31', order: 31, name: 'Análisis y gráficos', defaultDuration: 16, phase: 'Redacción' }, // BIG TASK
  { id: 't32', order: 32, name: 'Generar mapa códigos postales', defaultDuration: 3, phase: 'Redacción' },
  { id: 't33', order: 33, name: 'Escribir resultados', defaultDuration: 24, phase: 'Redacción' }, // BIG TASK
  { id: 't34', order: 34, name: 'Cálculo impactos', defaultDuration: 10, phase: 'Redacción' },
  { id: 't35', order: 35, name: 'Gráficos impactos', defaultDuration: 3, phase: 'Redacción' },
  { id: 't36', order: 36, name: 'Escribir conclusiones y DAFO', defaultDuration: 8, phase: 'Redacción' },
  { id: 't37', order: 37, name: 'Escribir plan de acción', defaultDuration: 12, phase: 'Redacción' },
  { id: 't38', order: 38, name: 'Escribir indicadores y objetivos', defaultDuration: 8, phase: 'Redacción' },

  // Fase: Revisión
  { id: 't39', order: 39, name: 'Enviar PPT finalizado', defaultDuration: 1, phase: 'Revisión' },
  { id: 't40', order: 40, name: 'Reunión de revisión', defaultDuration: 1, phase: 'Revisión', marginDays: 7 },
  { id: 't41', order: 41, name: 'Cambios finales', defaultDuration: 4, phase: 'Revisión' },

  // Fase: Finalizado
  { id: 't42', order: 42, name: 'Entrega final PPT', defaultDuration: 0.5, phase: 'Finalizado' },
  { id: 't43', order: 43, name: 'Traspaso a Ventas', defaultDuration: 1, phase: 'Finalizado' },
];