// Enums
export enum ProjectStatus {
  Active = 'Active',
  Paused = 'Paused',
  Completed = 'Completed',
}

export enum TaskStatus {
  NotStarted = 'Not Started',
  InProgress = 'In Progress',
  Done = 'Done',
}

// Data Models
export interface Project {
  id: string;
  name: string;
  clientName: string;
  clientEmail: string;
  driveLink?: string;
  centerAddress?: string;
  launchDate: string; // ISO Date String
  requiresTranslation: boolean;
  status: ProjectStatus;
  createdAt: string;
}

export interface TaskTemplate {
  id: string; // matches csv order usually
  name: string;
  defaultDuration: number; // in hours
  phase: string;
  order: number;
  note?: string;
  marginDays?: number; // Logic for "wait 1 week"
}

export interface Task {
  id: string;
  projectId: string;
  templateId: string; // Reference to original template
  name: string;
  duration: number; // Hours
  scheduledStart: string; // ISO Date Time
  scheduledEnd: string; // ISO Date Time
  status: TaskStatus;
  isLocked: boolean; // If true, auto-scheduler won't move it
  phase: string;
  order: number;
}

// Configuration
export interface WorkConfig {
  hoursPerDay: number; // Default 7
  startHour: number; // Default 9 (9 AM)
}

// For Calendar Logic
export interface CalendarSlot {
  date: string; // YYYY-MM-DD
  usedHours: number;
}

export interface CalendarProvider {
  getAvailability(startDate: Date, days: number): Promise<CalendarSlot[]>;
}