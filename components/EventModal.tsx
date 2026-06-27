import React, { useState, useMemo } from 'react';
import { ExamEvent } from '../types';
import { EVENT_LABELS, EVENT_COLORS, MOCK_EVENTS } from '../constants';
import { X, Calendar, MapPin, ExternalLink, Bot, Loader2, Globe, Users, Layers, Info, CheckCircle2, PlusCircle } from 'lucide-react';
import { checkLatestExamUpdates } from '../services/geminiService';
import { getGoogleCalendarUrl } from '../utils/calendarUtils';

interface EventModalProps {
  event: ExamEvent;
  onClose: () => void;
  allEvents?: ExamEvent[];
}

const EventModal: React.FC<EventModalProps> = ({ event, onClose, allEvents = MOCK_EVENTS }) => {
  const [loading, setLoading] = useState(false);
  const [aiUpdate, setAiUpdate] = useState<{ text: string, links: string[] } | null>(null);

  const handleCheckUpdates = async () => {
    setLoading(true);
    const result = await checkLatestExamUpdates(event.examName);
    setAiUpdate(result);
    setLoading(false);
  };

  const seriesTimeline = useMemo(() => {
    if (!event.series) return [];
    return allEvents
      .filter(e => e.series === event.series)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [event.series, allEvents]);

  const googleCalUrl = useMemo(() => getGoogleCalendarUrl(event), [event]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl animate-fade-in flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="relative border-b p-6 flex-shrink-0">
          <button 
            onClick={onClose}
            className="absolute right-4 top-4 rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
          
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase border shadow-sm ${EVENT_COLORS[event.eventType]}`}>
              {EVENT_LABELS[event.eventType]}
            </span>
            <span className="rounded-full bg-gray-100 border border-gray-200 px-2.5 py-1 text-[10px] font-bold text-gray-600 uppercase tracking-wider">
              {event.category}
            </span>
            {event.vacancyCount && (
              <span className="rounded-full bg-blue-50 border border-blue-200 px-2.5 py-1 text-[10px] font-bold text-blue-700 flex items-center gap-1 uppercase tracking-wider">
                <Users size={12} />
                {event.vacancyCount.toLocaleString()} Posts
              </span>
            )}
          </div>
          
          <h2 className="text-xl font-extrabold text-gray-900 leading-tight">{event.examName}</h2>
          
          {event.series && (
            <div className="flex items-center gap-1.5 mt-2 text-brand-700 bg-brand-50 w-fit px-2 py-0.5 rounded border border-brand-100">
              <Layers size={14} className="opacity-70" />
              <p className="text-[10px] font-black uppercase tracking-widest">{event.series}</p>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar">
          
          {/* Action Buttons Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
             {event.link && (
              <a 
                href={event.link}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl border border-brand-200 bg-brand-600 px-4 py-3 text-sm font-bold text-white hover:bg-brand-700 transition-all shadow-md active:scale-95 group"
              >
                <Globe size={18} />
                Official Portal
              </a>
            )}
            <a 
              href={googleCalUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all shadow-md active:scale-95 group"
            >
              <PlusCircle size={18} className="text-blue-600" />
              Add to Google Cal
            </a>
          </div>

          {/* Series Timeline */}
          {seriesTimeline.length > 0 && (
            <div className="space-y-3">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <CheckCircle2 size={12} /> Recruitment Cycle Timeline
              </p>
              <div className="space-y-2">
                {seriesTimeline.map((item) => (
                  <div 
                    key={item.id} 
                    className={`flex items-center justify-between p-2 rounded-lg border text-xs ${item.id === event.id ? 'bg-brand-50 border-brand-200 font-bold' : 'bg-white border-gray-100 opacity-60'}`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${EVENT_COLORS[item.eventType].split(' ')[0]}`} />
                      <span>{EVENT_LABELS[item.eventType]}</span>
                    </div>
                    <span className="text-gray-500">{new Date(item.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 flex gap-3">
             <Info size={18} className="text-gray-400 shrink-0 mt-0.5" />
             <p className="text-sm text-gray-700 leading-relaxed italic">
               {event.description || "Refer to the official notification for comprehensive eligibility criteria and exam pattern."}
             </p>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="flex items-start gap-3">
              <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                <Calendar size={18} />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Target Date</p>
                <p className="text-sm font-bold text-gray-900">
                  {new Date(event.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="bg-orange-50 p-2 rounded-lg text-orange-600">
                <MapPin size={18} />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Jurisdiction</p>
                <p className="text-sm font-bold text-gray-900">{event.state}</p>
              </div>
            </div>
          </div>

          {/* AI Feature Section */}
          <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-5 shadow-inner">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5 text-blue-800">
                <Bot size={22} className="text-blue-600" />
                <span className="text-sm font-extrabold tracking-tight">AI Live Status</span>
              </div>
              {!aiUpdate && !loading && (
                <button 
                  onClick={handleCheckUpdates}
                  className="text-[11px] bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-all font-bold shadow-md active:scale-95"
                >
                  Verify Now
                </button>
              )}
            </div>
            
            {loading && (
              <div className="flex flex-col items-center justify-center gap-3 py-6 text-blue-600">
                <Loader2 className="animate-spin" size={28} />
                <p className="text-xs font-bold animate-pulse text-center">Checking latest NTA/UPSC gazettes...</p>
              </div>
            )}

            {aiUpdate && (
              <div className="animate-fade-in">
                <div className="text-sm text-gray-700 mb-4 leading-relaxed whitespace-pre-wrap border-l-4 border-blue-200 pl-4 bg-white/40 py-2">
                  {aiUpdate.text}
                </div>
                {aiUpdate.links.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Citations</p>
                    <div className="flex flex-col gap-1.5">
                      {aiUpdate.links.slice(0, 3).map((link, idx) => (
                        <a 
                          key={idx} 
                          href={link} 
                          target="_blank" 
                          rel="noreferrer"
                          className="flex items-center gap-2 text-[11px] text-blue-600 hover:text-blue-800 font-bold transition-colors truncate bg-white/60 p-2 rounded-lg border border-blue-50"
                        >
                          <ExternalLink size={12} className="shrink-0" /> 
                          <span className="truncate">{link}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="p-4 bg-gray-50 text-center border-t">
          <p className="text-[10px] text-gray-400 font-medium italic">Refer to SARCAL for more details.</p>
        </div>
      </div>
    </div>
  );
};

export default EventModal;