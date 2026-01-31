import React, { useState, useRef, useEffect } from 'react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay, setHours, setMinutes } from 'date-fns';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, Check } from 'lucide-react';
import { es } from 'date-fns/locale';

interface Props {
  date: string; // ISO String
  onChange: (newDate: string) => void;
  className?: string;
}

export const DateTimePicker: React.FC<Props> = ({ date, onChange, className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date(date));
  const [viewDate, setViewDate] = useState(new Date(date)); // Para navegar meses sin cambiar selección
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedDate(new Date(date));
    setViewDate(new Date(date));
  }, [date]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        // Resetear vista al cerrar sin confirmar
        setViewDate(new Date(date));
        setSelectedDate(new Date(date));
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [date]);

  const handleDayClick = (day: Date) => {
    const newDate = setMinutes(setHours(day, selectedDate.getHours()), selectedDate.getMinutes());
    setSelectedDate(newDate);
  };

  const handleTimeChange = (type: 'hours' | 'minutes', value: string) => {
    const num = parseInt(value, 10);
    if (isNaN(num)) return;
    
    let newDate = new Date(selectedDate);
    if (type === 'hours') newDate = setHours(newDate, Math.min(23, Math.max(0, num)));
    if (type === 'minutes') newDate = setMinutes(newDate, Math.min(59, Math.max(0, num)));
    setSelectedDate(newDate);
  };

  const confirmChange = () => {
    onChange(selectedDate.toISOString());
    setIsOpen(false);
  };

  // Generar grid del calendario
  const monthStart = startOfMonth(viewDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const dateFormat = "d";
  const rows = [];
  let days = [];
  let day = startDate;
  let formattedDate = "";

  while (day <= endDate) {
    for (let i = 0; i < 7; i++) {
      formattedDate = format(day, dateFormat);
      const cloneDay = day;
      const isDisabled = !isSameMonth(day, monthStart);
      const isSelected = isSameDay(day, selectedDate);

      days.push(
        <div
          key={day.toString()}
          className={`
            p-2 text-sm text-center cursor-pointer rounded-lg transition-all relative
            ${isDisabled ? "text-gray-300" : "text-gray-700 font-medium hover:bg-teal-50 hover:text-teal-600"}
            ${isSelected ? "bg-teal-600 text-white font-bold hover:bg-teal-700 hover:text-white shadow-md shadow-teal-200" : ""}
          `}
          onClick={() => handleDayClick(cloneDay)}
        >
          {formattedDate}
        </div>
      );
      day = addDays(day, 1);
    }
    rows.push(
      <div className="grid grid-cols-7 gap-1 mb-1" key={day.toString()}>
        {days}
      </div>
    );
    days = [];
  }

  const weekDays = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa', 'Do'];

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {/* Trigger Button */}
      <button 
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-gray-50 border border-gray-300 text-gray-900 shadow-sm rounded-lg px-3 py-2.5 transition-all group w-full min-w-[180px] hover:bg-white hover:border-teal-500 hover:ring-2 hover:ring-teal-500/20"
      >
        <CalendarIcon className="w-4 h-4 text-gray-500 group-hover:text-teal-600 transition-colors" />
        <span className="text-sm font-medium">
          {format(new Date(date), "dd MMM yyyy, HH:mm")}
        </span>
      </button>

      {/* Popover */}
      {isOpen && (
        <div className="absolute top-full mt-2 left-0 z-[100] bg-white rounded-2xl shadow-xl border border-gray-100 p-4 w-[300px] animate-fade-in">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
                <button type="button" onClick={() => setViewDate(subMonths(viewDate, 1))} className="p-1 hover:bg-gray-100 rounded-full text-gray-500">
                    <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="font-bold text-gray-800 capitalize">
                    {format(viewDate, 'MMMM yyyy', { locale: es })}
                </span>
                <button type="button" onClick={() => setViewDate(addMonths(viewDate, 1))} className="p-1 hover:bg-gray-100 rounded-full text-gray-500">
                    <ChevronRight className="w-5 h-5" />
                </button>
            </div>

            {/* Week Days */}
            <div className="grid grid-cols-7 mb-2">
                {weekDays.map(d => (
                    <div key={d} className="text-center text-xs font-bold text-gray-400 uppercase">{d}</div>
                ))}
            </div>

            {/* Calendar Grid */}
            <div className="mb-4 border-b border-gray-100 pb-4">
                {rows}
            </div>

            {/* Time & Action */}
            <div className="flex items-end justify-between gap-3">
                <div className="flex-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Hora
                    </label>
                    <div className="flex items-center gap-1 bg-gray-50 rounded-lg p-1 border border-gray-200">
                        <input 
                            type="number" 
                            className="w-10 bg-transparent text-center font-bold text-sm focus:outline-none"
                            value={format(selectedDate, 'HH')}
                            onChange={(e) => handleTimeChange('hours', e.target.value)}
                            min={0} max={23}
                        />
                        <span className="text-gray-400 font-bold">:</span>
                        <input 
                            type="number" 
                            className="w-10 bg-transparent text-center font-bold text-sm focus:outline-none"
                            value={format(selectedDate, 'mm')}
                            onChange={(e) => handleTimeChange('minutes', e.target.value)}
                            min={0} max={59}
                        />
                    </div>
                </div>
                
                <button 
                    type="button"
                    onClick={confirmChange}
                    className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-md shadow-teal-200 transition-all transform hover:-translate-y-0.5"
                >
                    <Check className="w-4 h-4" /> Aplicar
                </button>
            </div>
            
            <div className="mt-2 text-[10px] text-center text-gray-400 font-medium">
               Al aplicar se recalculará la agenda posterior.
            </div>
        </div>
      )}
    </div>
  );
};
