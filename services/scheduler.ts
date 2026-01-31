import { addDays, addHours, format, getDay, isWeekend, parseISO, startOfDay, isBefore, isSameDay } from 'date-fns';
import { Project, Task, ProjectStatus, WorkConfig } from '../types';
import { WORK_CONFIG } from '../constants';

// --- Helpers ---

// Get next valid workday (skips weekends)
const getNextWorkDay = (date: Date): Date => {
  let next = new Date(date);
  // If it's Saturday (6), add 2 days. If Sunday (0), add 1 day.
  if (getDay(next) === 6) next = addDays(next, 2);
  else if (getDay(next) === 0) next = addDays(next, 1);
  return startOfDay(next);
};

// Check if a specific slot (Day) has capacity
const hasCapacity = (
  dateStr: string,
  usageMap: Map<string, number>,
  durationNeeded: number,
  limit: number
): boolean => {
  const used = usageMap.get(dateStr) || 0;
  // For huge tasks (> daily limit), we assume they consume the WHOLE day if usage is 0,
  // or they just don't fit if usage > 0.
  // Simplified logic: If task > limit, we need a fresh empty day.
  if (durationNeeded > limit) {
    return used === 0; 
  }
  return (used + durationNeeded) <= limit;
};

// --- Core Algorithm ---

export const recalculateSchedule = (
  projects: Project[],
  allTasks: Task[],
  config: WorkConfig = WORK_CONFIG
): Task[] => {
  const updatedTasks = [...allTasks];
  const usageMap = new Map<string, number>(); // Date "YYYY-MM-DD" -> Hours Used

  // 1. Filter Projects
  const activeProjects = projects.filter(p => p.status !== ProjectStatus.Paused && p.status !== ProjectStatus.Completed);
  const activeProjectIds = new Set(activeProjects.map(p => p.id));

  // 2. Identify Locked Tasks (High Priority)
  // We place these first in the usage map, regardless of project status (if we want to respect history)
  // But strictly, we only care about active project future planning. 
  // Let's assume locked tasks in ACTIVE projects are the "Rocks".
  const lockedTasks = updatedTasks.filter(t => t.isLocked && activeProjectIds.has(t.projectId));
  
  lockedTasks.forEach(task => {
    const startDate = parseISO(task.scheduledStart);
    const dateKey = format(startDate, 'yyyy-MM-dd');
    const currentUsage = usageMap.get(dateKey) || 0;
    
    // We assume locked tasks consume their duration on that day (or start day if multi-day)
    // Simplified: Just block the start day's capacity for now to prevent new tasks starting there if full.
    // Ideally, we'd spread usage for multi-day locked tasks.
    let durationToBook = task.duration;
    if (durationToBook > config.hoursPerDay) durationToBook = config.hoursPerDay; // Cap usage per day logic for map
    
    usageMap.set(dateKey, currentUsage + durationToBook);
  });

  // 3. Process Unlocked Tasks per Project
  // We process projects typically by priority or launch date. Let's sort by Launch Date (Soonest first).
  activeProjects.sort((a, b) => new Date(a.launchDate).getTime() - new Date(b.launchDate).getTime());

  activeProjects.forEach(project => {
    const projectTasks = updatedTasks
      .filter(t => t.projectId === project.id && !t.isLocked)
      .sort((a, b) => a.order - b.order);

    // Initial cursor: Start of project or Today, whichever is later (usually)
    // Or if planning ahead, just Start of Project.
    let cursorDate = getNextWorkDay(parseISO(project.launchDate));
    
    // We must respect the end of the LAST locked task if it exists? 
    // Complexity: Locked tasks might be in the middle.
    // Strategy: We iterate tasks in order. If a task is locked, we move cursor to its end.
    // If unlocked, we find a spot starting from cursor.

    // Let's grab ALL tasks for this project (locked and unlocked) to maintain sequence
    const allProjectTasksSorted = updatedTasks
      .filter(t => t.projectId === project.id)
      .sort((a, b) => a.order - b.order);
    
    // Reset cursor for this project logic
    cursorDate = getNextWorkDay(parseISO(project.launchDate));

    for (let i = 0; i < allProjectTasksSorted.length; i++) {
      const task = allProjectTasksSorted[i];

      // Margin Logic (e.g. "wait 1 week")
      // Check previous task
      if (i > 0) {
        const prevTask = allProjectTasksSorted[i-1];
        // If previous task has a template-defined margin (we'd need to look up template, 
        // but let's assume margin logic is handled or stored on task for now. 
        // For MVP, simplistic "sequential" implies end of T1 -> start of T2.
        
        const prevEnd = parseISO(prevTask.scheduledEnd);
        // If the cursor is behind the previous task end, move it up.
        if (isBefore(cursorDate, prevEnd)) {
          cursorDate = getNextWorkDay(prevEnd);
        }
      }

      if (task.isLocked) {
        // Just update cursor to be after this locked task
        const end = parseISO(task.scheduledEnd);
        if (isBefore(cursorDate, end)) {
          cursorDate = getNextWorkDay(end);
        }
        continue; // Skip placement, it's already placed
      }

      // --- PLACEMENT LOGIC FOR UNLOCKED TASK ---
      let placed = false;
      let attempts = 0;
      
      // Find a slot
      while (!placed && attempts < 365) { // Safety break
        cursorDate = getNextWorkDay(cursorDate); // Ensure we are on a workday
        const dateKey = format(cursorDate, 'yyyy-MM-dd');
        
        // Check capacity
        // If task is huge (24h), we need a practically empty day to start
        const needed = task.duration > config.hoursPerDay ? config.hoursPerDay : task.duration;
        
        if (hasCapacity(dateKey, usageMap, needed, config.hoursPerDay)) {
          // FOUND SPOT
          
          // Calculate Start Time (Simulated: 9 AM + UsedHours)
          const dayUsed = usageMap.get(dateKey) || 0;
          const startHourOffset = dayUsed; 
          
          const startDateObj = addHours(startOfDay(cursorDate), config.startHour + startHourOffset);
          
          // Calculate End Time
          // Note: If task is 24h, it spans multiple days.
          // visualEnd is just for the Gantt. 
          // Real duration is task.duration.
          // We will set scheduledEnd simply as startDate + duration (in real time), 
          // even if that goes into night/weekend. The Gantt renderer handles visual spread.
          // BUT, for the *algorithm's* cursor, we need to know when it effectively finishes work hours.
          
          const daysToComplete = Math.ceil(task.duration / config.hoursPerDay);
          
          // Set Task Dates
          task.scheduledStart = startDateObj.toISOString();
          // Approximate end date for Gantt:
          const realEnd = addHours(startDateObj, task.duration); 
          task.scheduledEnd = realEnd.toISOString();

          // Update Usage Map
          // If multi-day, we should technically fill the map for subsequent days.
          // MVP: Fill start day, and if > 1 day, fill subsequent days as "Full".
          usageMap.set(dateKey, dayUsed + needed);

          if (daysToComplete > 1) {
             for(let d=1; d < daysToComplete; d++) {
                 const nextD = addDays(cursorDate, d);
                 // Skip weekends in map filling too?
                 // For simplicity, we just mark the next few physical days. 
                 // A better alg would skip weekends for multi-day blocking.
                 const nextKey = format(nextD, 'yyyy-MM-dd');
                 usageMap.set(nextKey, config.hoursPerDay); 
             }
             // Move cursor to the end of this big task
             cursorDate = addDays(cursorDate, daysToComplete);
          } else {
             // For small tasks, cursor stays on this day, just capacity reduced.
          }

          placed = true;
        } else {
          // No space today, move to next day
          cursorDate = addDays(cursorDate, 1);
        }
        attempts++;
      }
    }
  });

  return updatedTasks;
};