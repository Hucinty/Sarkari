import React, { useState } from 'react';
import { FilterState, ExamCategory, Qualification, ExamEvent, EventType } from '../types';
import { STATES_LIST, MOCK_EVENTS, EVENT_LABELS, EVENT_COLORS } from '../constants';
import { Filter, Search, Layers, Sparkles, Download, Mail, CheckCircle, CalendarDays, Clock, History, Calendar, BookmarkCheck } from 'lucide-react';
import { downloadIcs } from '../utils/calendarUtils';

interface FilterSidebarProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  filteredEvents: ExamEvent[];
  allEvents?: ExamEvent[];
  className?: string;
}

const FilterSidebar: React.FC<FilterSidebarProps> = ({ filters, setFilters, filteredEvents, allEvents = MOCK_EVENTS, className }) => {
  const [syncEmail, setSyncEmail] = useState('');
  const [syncSuccess, setSyncSuccess] = useState(false);

  const toggleSelection = <T extends string>(
    current: T[], 
    item: T, 
    key: keyof Pick<FilterState, 'states' | 'categories' | 'qualifications' | 'series' | 'eventTypes'>
  ) => {
    setFilters(prev => {
      const list = prev[key] as T[];
      return {
        ...prev,
        [key]: list.includes(item) 
          ? list.filter(i => i !== item) 
          : [...list, item]
      };
    });
  };

  const handleSync = () => {
    if (!syncEmail || !syncEmail.includes('@')) {
      alert("Please enter a valid email address.");
      return;
    }
    // Simulation: In a real app, this would send to a server to push via Google Calendar API or email ICS
    setSyncSuccess(true);
    setTimeout(() => setSyncSuccess(false), 3000);
    
    // Provide the immediate value of downloading the sync file
    downloadIcs(filteredEvents);
  };

  const availableSeries = Array.from(
    new Set(allEvents.map(e => e.series).filter(Boolean))
  ).sort() as string[];

  return (
    <div className={`bg-white border-r flex flex-col h-full overflow-hidden ${className}`}>
      <div className="p-4 border-b">
        <h2 className="flex items-center gap-2 font-bold text-gray-800">
          <Filter size={20} />
          Filters
        </h2>
      </div>

      <div className="p-4 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            placeholder="Search exam, dept..."
            value={filters.searchQuery}
            onChange={(e) => setFilters(prev => ({ ...prev, searchQuery: e.target.value }))}
            className="w-full rounded-lg border bg-gray-50 pl-9 pr-4 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
        {/* Sync & Export Widget (As requested: Just put your email) */}
        <div className="bg-brand-50 rounded-xl p-4 border border-brand-100 shadow-sm space-y-3">
           <h3 className="text-xs font-black uppercase tracking-widest text-brand-700 flex items-center gap-2">
             <CalendarDays size={14} /> Sync to My Calendar
           </h3>
           <p className="text-[10px] text-brand-600 font-medium leading-tight">
             Enter your email to receive a sync link for the currently filtered <b>{filteredEvents.length}</b> exams.
           </p>
           <div className="flex flex-col gap-2">
             <div className="relative">
               <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 text-brand-400" size={12} />
               <input 
                 type="email" 
                 placeholder="Your email address" 
                 value={syncEmail}
                 onChange={(e) => setSyncEmail(e.target.value)}
                 className="w-full text-[11px] rounded-lg border-brand-200 pl-7 pr-3 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-brand-500"
               />
             </div>
             <button 
               onClick={handleSync}
               disabled={syncSuccess}
               className={`flex items-center justify-center gap-2 w-full py-2 rounded-lg text-xs font-bold transition-all shadow-sm ${syncSuccess ? 'bg-green-500 text-white' : 'bg-brand-600 text-white hover:bg-brand-700 active:scale-95'}`}
             >
               {syncSuccess ? (
                 <><CheckCircle size={14} /> Syncing...</>
               ) : (
                 <><Download size={14} /> Link Calendar</>
               )}
             </button>
           </div>
        </div>

        {/* Timeline Status Filter */}
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
            <Calendar size={14} className="text-brand-500" />
            Timeline Status
          </h3>
          <div className="grid grid-cols-1 gap-1.5 bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => setFilters(prev => ({ ...prev, timeFilter: 'all' }))}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                filters.timeFilter === 'all'
                  ? 'bg-white text-brand-700 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'
              }`}
            >
              <Calendar size={13} />
              All (Past & Future)
            </button>
            <button
              onClick={() => setFilters(prev => ({ ...prev, timeFilter: 'upcoming' }))}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                filters.timeFilter === 'upcoming'
                  ? 'bg-white text-green-700 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'
              }`}
            >
              <Clock size={13} />
              Upcoming Only
            </button>
            <button
              onClick={() => setFilters(prev => ({ ...prev, timeFilter: 'past' }))}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                filters.timeFilter === 'past'
                  ? 'bg-white text-orange-700 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'
              }`}
            >
              <History size={13} />
              Past / Conducted Only
            </button>
          </div>
        </div>

        {/* Milestone Type Filter */}
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
            <BookmarkCheck size={14} className="text-brand-500" />
            Milestone Type
          </h3>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
            {Object.values(EventType).map(type => {
              const label = EVENT_LABELS[type] || type;
              const isChecked = filters.eventTypes.includes(type);
              const colorBgClass = EVENT_COLORS[type]?.split(' ')[0] || 'bg-gray-100';
              return (
                <label 
                  key={type} 
                  className={`flex items-center gap-2 p-1.5 rounded-lg border text-xs cursor-pointer transition-all ${
                    isChecked 
                      ? 'bg-brand-50 border-brand-200 font-semibold text-brand-900 shadow-sm' 
                      : 'border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <input 
                    type="checkbox" 
                    checked={isChecked}
                    onChange={() => toggleSelection(filters.eventTypes, type, 'eventTypes')}
                    className="rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                  />
                  <div className="flex items-center gap-1.5 truncate">
                    <span className={`w-2.5 h-2.5 rounded-full inline-block shrink-0 ${colorBgClass} border border-black/5`}></span>
                    <span className="truncate">{label}</span>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* Featured Section */}
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
            <Sparkles size={14} className="text-brand-500" />
            Featured
          </h3>
          <label className={`flex items-center gap-2 text-sm font-bold cursor-pointer p-2 rounded-lg border transition-all ${filters.categories.includes(ExamCategory.SCHEMES) ? 'bg-brand-600 text-white border-brand-700 shadow-md' : 'bg-brand-50 text-brand-700 border-brand-100 hover:bg-brand-100'}`}>
             <input 
               type="checkbox" 
               checked={filters.categories.includes(ExamCategory.SCHEMES)}
               onChange={() => toggleSelection(filters.categories, ExamCategory.SCHEMES, 'categories')}
               className="rounded border-brand-300 text-brand-600 focus:ring-brand-500"
             />
             <span>Govt Schemes Only</span>
          </label>
        </div>

        {/* State Filter */}
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">Jurisdiction</h3>
          <div className="space-y-2">
            {['Central', ...STATES_LIST.filter(s => s !== 'Central').sort()].map(state => (
              <label key={state} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer hover:text-brand-600">
                <input 
                  type="checkbox" 
                  checked={filters.states.includes(state)}
                  onChange={() => toggleSelection(filters.states, state, 'states')}
                  className="rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                />
                <span className="truncate">{state}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Exam Series */}
        {availableSeries.length > 0 && (
          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
              <Layers size={14} className="text-brand-500" />
              Exam Series
            </h3>
            <div className="space-y-2">
              {availableSeries.map(s => (
                <label key={s} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer hover:text-brand-600">
                  <input 
                    type="checkbox" 
                    checked={filters.series.includes(s)}
                    onChange={() => toggleSelection(filters.series, s, 'series')}
                    className="rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                  />
                  <span className="truncate">{s}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Category Filter */}
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">Category</h3>
          <div className="space-y-2">
            {Object.values(ExamCategory).map(cat => (
              <label key={cat} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer hover:text-brand-600">
                <input 
                  type="checkbox" 
                  checked={filters.categories.includes(cat)}
                  onChange={() => toggleSelection(filters.categories, cat, 'categories')}
                  className="rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                />
                {cat}
              </label>
            ))}
          </div>
        </div>

        {/* Qualification Filter */}
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">Qualification</h3>
          <div className="space-y-2">
            {Object.values(Qualification).map(q => (
              <label key={q} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer hover:text-brand-600">
                <input 
                  type="checkbox" 
                  checked={filters.qualifications.includes(q)}
                  onChange={() => toggleSelection(filters.qualifications, q, 'qualifications')}
                  className="rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                />
                {q}
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterSidebar;
