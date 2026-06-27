
import React, { useMemo } from 'react';
import { ExamEvent } from '../types';
import EventBadge from './EventBadge';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';

interface CalendarViewProps {
  currentDate: Date;
  onMonthChange: (date: Date) => void;
  events: ExamEvent[];
  onEventClick: (event: ExamEvent) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ currentDate, onMonthChange, events, onEventClick }) => {
  const daysInMonth = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    
    const days = [];
    
    // Padding for start of month
    const startPadding = firstDayOfMonth.getDay();
    for (let i = 0; i < startPadding; i++) {
      days.push(null);
    }

    // Days of current month
    for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
      days.push(new Date(year, month, i));
    }
    
    return days;
  }, [currentDate]);

  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const getEventsForDay = (date: Date | null) => {
    if (!date) return [];
    const d = date.getDate().toString().padStart(2, '0');
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const y = date.getFullYear();
    const dateStr = `${y}-${m}-${d}`;
    return events.filter(e => e.date === dateStr);
  };

  const isToday = (date: Date | null) => {
    if (!date) return false;
    const today = new Date();
    return date.getDate() === today.getDate() && 
           date.getMonth() === today.getMonth() && 
           date.getFullYear() === today.getFullYear();
  };

  return (
    <div className="flex h-full flex-col bg-white shadow-sm rounded-2xl border border-gray-200 overflow-hidden select-none">
      {/* Calendar Header */}
      <div className="flex items-center justify-between border-b px-6 py-5 bg-gradient-to-r from-gray-50 to-white flex-shrink-0">
        <div className="flex items-center gap-3">
          <CalendarIcon className="text-brand-600" size={24} />
          <h2 className="text-xl font-extrabold text-gray-900 tracking-tight">{monthName}</h2>
        </div>
        <div className="flex gap-2.5">
          <button 
            onClick={() => onMonthChange(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))} 
            className="rounded-xl border bg-white p-2.5 hover:bg-gray-50 text-gray-600 transition-all shadow-sm active:scale-90"
            title="Previous Month"
          >
            <ChevronLeft size={20} />
          </button>
          <button 
            onClick={() => onMonthChange(new Date())}
            className="px-4 py-2 text-xs font-bold text-brand-700 bg-brand-50 border border-brand-100 rounded-xl hover:bg-brand-100 transition-colors shadow-sm"
          >
            Today
          </button>
          <button 
            onClick={() => onMonthChange(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))} 
            className="rounded-xl border bg-white p-2.5 hover:bg-gray-50 text-gray-600 transition-all shadow-sm active:scale-90"
            title="Next Month"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 border-b bg-gray-50/80 flex-shrink-0">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="py-2.5 text-center text-[10px] font-black uppercase tracking-widest text-gray-400">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid Container - Enabled Vertical Scrolling */}
      <div className="flex-1 overflow-y-auto overflow-x-auto custom-scrollbar bg-gray-200">
        <div className="grid grid-cols-7 auto-rows-fr gap-px min-h-full min-w-[600px] lg:min-w-0 pb-px">
          {daysInMonth.map((date, index) => {
            const dayEvents = getEventsForDay(date);
            const isCurrentToday = isToday(date);
            
            return (
              <div 
                key={index} 
                className={`min-h-[120px] bg-white p-1.5 relative hover:bg-brand-50/20 transition-all flex flex-col ${!date ? 'bg-gray-50/50' : ''}`}
              >
                {date && (
                  <>
                    <div className="flex justify-end mb-1 shrink-0">
                      <span className={`
                        text-xs font-black w-7 h-7 flex items-center justify-center rounded-full transition-all
                        ${isCurrentToday ? 'bg-brand-600 text-white ring-4 ring-brand-100 shadow-md' : 'text-gray-400'}
                      `}>
                        {date.getDate()}
                      </span>
                    </div>
                    {/* Internal Events Area */}
                    <div className="flex-1 space-y-1 relative pr-0.5">
                      {dayEvents.map(event => (
                        <EventBadge key={event.id} event={event} onClick={onEventClick} />
                      ))}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Helper Footer */}
      <div className="px-4 py-2 border-t bg-gray-50 text-[10px] text-gray-400 font-medium flex justify-between items-center flex-shrink-0">
        <span>Displaying {events.length} filtered events</span>
        <div className="flex gap-3">
          <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-brand-600" /> Today</div>
          <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-400" /> Deadline</div>
        </div>
      </div>
    </div>
  );
};

export default CalendarView;
