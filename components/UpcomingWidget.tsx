import React, { useMemo } from 'react';
import { ExamEvent } from '../types';
import { EVENT_LABELS, EVENT_COLORS } from '../constants';
import { Clock } from 'lucide-react';

interface UpcomingWidgetProps {
  events: ExamEvent[];
  days: number;
  onEventClick: (event: ExamEvent) => void;
}

const UpcomingWidget: React.FC<UpcomingWidgetProps> = ({ events, days, onEventClick }) => {
  const upcomingEvents = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(today);
    target.setDate(today.getDate() + days);

    return events
      .filter(e => {
        const d = new Date(e.date);
        return d >= today && d <= target;
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [events, days]);

  const title = useMemo(() => {
    if (days >= 30) {
       const months = Math.round(days / 30);
       return `Next ${months} Month${months > 1 ? 's' : ''}`;
    }
    return `Next ${days} Days`;
  }, [days]);

  return (
    <div className="bg-white rounded-xl border shadow-sm p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-800 flex items-center gap-2">
          <Clock size={18} className="text-brand-600" />
          {title}
        </h3>
        <span className="text-xs font-medium bg-brand-50 text-brand-700 px-2 py-1 rounded-full">
          {upcomingEvents.length} Events
        </span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-1">
        {upcomingEvents.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">
            No events scheduled soon.
          </div>
        ) : (
          upcomingEvents.map(event => (
            <div 
              key={event.id}
              onClick={() => onEventClick(event)}
              className="group flex flex-col gap-1 p-3 rounded-lg border border-gray-100 bg-gray-50 hover:bg-white hover:shadow-md hover:border-brand-200 transition-all cursor-pointer"
            >
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-gray-400">
                   {new Date(event.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${EVENT_COLORS[event.eventType]}`}>
                  {EVENT_LABELS[event.eventType]}
                </span>
              </div>
              <h4 className="text-sm font-semibold text-gray-800 group-hover:text-brand-700 line-clamp-2">
                {event.examName}
              </h4>
              <p className="text-xs text-gray-500 truncate">{event.state} • {event.category}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default UpcomingWidget;