import React, { useMemo } from 'react';
import { ExamEvent } from '../types';
import { EVENT_COLORS, EVENT_LABELS } from '../constants';
import { MapPin, Calendar, Layers } from 'lucide-react';

interface ListViewProps {
  events: ExamEvent[];
  onEventClick: (event: ExamEvent) => void;
}

const ListView: React.FC<ListViewProps> = ({ events, onEventClick }) => {
  const groupedEvents = useMemo<{ [key: string]: ExamEvent[] }>(() => {
    const groups: { [key: string]: ExamEvent[] } = {};
    
    // Sort events by date
    const sorted = [...events].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    sorted.forEach(event => {
      const date = new Date(event.date);
      const key = date.toLocaleString('default', { month: 'long', year: 'numeric' });
      if (!groups[key]) groups[key] = [];
      groups[key].push(event);
    });

    return groups;
  }, [events]);

  return (
    <div className="flex flex-col h-full bg-white shadow-sm rounded-2xl border border-gray-200 overflow-hidden">
        <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <Layers className="text-brand-600" size={20} />
                All Scheduled Exams
            </h2>
            <span className="text-xs font-bold text-gray-500 bg-gray-200 px-2 py-1 rounded-full">
                {events.length} Total
            </span>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-8 custom-scrollbar bg-gray-50/50">
            {Object.entries(groupedEvents).length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-2">
                    <Calendar size={48} className="opacity-20" />
                    <p>No exams found matching your filters.</p>
                </div>
            ) : (
                Object.entries(groupedEvents).map(([month, monthEvents]) => (
                    <div key={month} className="relative">
                        <div className="sticky top-0 z-10 flex items-center gap-4 mb-4">
                            <h3 className="text-sm font-black text-gray-700 uppercase tracking-widest bg-gray-100/90 backdrop-blur px-3 py-1 rounded-full shadow-sm border border-gray-200">
                                {month}
                            </h3>
                            <div className="h-px flex-1 bg-gray-200"></div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 pl-2">
                            {monthEvents.map(event => (
                                <div 
                                    key={event.id}
                                    onClick={() => onEventClick(event)}
                                    className="cursor-pointer group relative flex flex-col gap-2 p-4 rounded-xl border border-gray-200 bg-white hover:border-brand-400 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
                                >
                                    <div className="flex justify-between items-start">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${EVENT_COLORS[event.eventType]}`}>
                                            {EVENT_LABELS[event.eventType]}
                                        </span>
                                    </div>
                                    
                                    <div className="flex items-start gap-2 mt-1">
                                        <div className="flex flex-col items-center justify-center bg-gray-100 rounded-lg p-1.5 min-w-[44px] shrink-0 border border-gray-200">
                                            <span className="text-[10px] font-bold text-gray-500 uppercase">{new Date(event.date).toLocaleString('default', { month: 'short' })}</span>
                                            <span className="text-lg font-black text-gray-800 leading-none">{new Date(event.date).getDate()}</span>
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold text-gray-900 group-hover:text-brand-600 leading-snug line-clamp-2">
                                                {event.examName}
                                            </h4>
                                            <p className="text-[10px] text-gray-500 mt-0.5 line-clamp-1">{event.conductingBody}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="mt-3 pt-3 border-t border-dashed border-gray-100 flex items-center justify-between text-xs text-gray-500">
                                        <span className="flex items-center gap-1 font-medium bg-gray-50 px-1.5 py-0.5 rounded">
                                            <MapPin size={10} /> {event.state}
                                        </span>
                                        <span className="font-bold text-[10px] bg-brand-50 text-brand-700 px-1.5 py-0.5 rounded uppercase tracking-wider">
                                            {event.category}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))
            )}
        </div>
    </div>
  );
};

export default ListView;