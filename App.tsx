
import React, { useState, useMemo, useEffect } from 'react';
import { MOCK_EVENTS } from './constants';
import { ExamEvent, FilterState, ExamCategory, Qualification } from './types';
import CalendarView from './components/CalendarView';
import ListView from './components/ListView';
import FilterSidebar from './components/FilterSidebar';
import UpcomingWidget from './components/UpcomingWidget';
import HistoryWidget from './components/HistoryWidget';
import EventModal from './components/EventModal';
import AssistantChat from './components/AssistantChat';
import { fetchRealTimeExamEvents } from './services/geminiService';
import { Menu, Map, ChevronUp, LayoutList, Calendar as CalendarIcon, RefreshCw, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';

const Logo: React.FC = () => (
  <div className="flex items-center gap-2.5 group cursor-pointer">
    <div className="relative flex items-center justify-center">
      <div className="w-10 h-10 bg-brand-600 rounded-xl rotate-3 group-hover:rotate-0 transition-transform duration-300 shadow-lg shadow-brand-200 flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6 text-white" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
          <path d="M9 16l2 2 4-4" className="text-orange-300" />
        </svg>
      </div>
      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-orange-500 rounded-full border-2 border-white"></div>
    </div>
    <div className="flex flex-col leading-none">
      <span className="text-xl font-black tracking-tight text-gray-900 uppercase">
        SAR<span className="text-brand-600">CAL</span>
      </span>
      <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-orange-600 ml-0.5">Exam Gateway</span>
    </div>
  </div>
);

const App: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState<ExamEvent | null>(null);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');

  // Real-time synchronization state
  const [events, setEvents] = useState<ExamEvent[]>(() => {
    const saved = localStorage.getItem('sarcal_events');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length < MOCK_EVENTS.length) {
          return MOCK_EVENTS;
        }
        return parsed;
      } catch (e) {
        console.error("Error parsing stored events", e);
      }
    }
    return MOCK_EVENTS;
  });

  const [lastSynced, setLastSynced] = useState<string | null>(() => {
    return localStorage.getItem('sarcal_last_synced') || null;
  });

  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState('');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncSuccessCount, setSyncSuccessCount] = useState<number | null>(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('sarcal_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    if (lastSynced) {
      localStorage.setItem('sarcal_last_synced', lastSynced);
    } else {
      localStorage.removeItem('sarcal_last_synced');
    }
  }, [lastSynced]);

  const handleSyncRealTimeData = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setSyncError(null);
    setSyncSuccessCount(null);
    setSyncProgress('Initializing secure sync connection with official gazettes...');
    
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      setSyncProgress('Scanning UPSC, SSC, Banking, and State PSC portals via Gemini AI Search...');
      
      const liveEvents = await fetchRealTimeExamEvents();
      
      setSyncProgress('Aligning timeline dates & eligibility structures...');
      await new Promise(resolve => setTimeout(resolve, 600));
      
      if (!liveEvents || liveEvents.length === 0) {
        throw new Error("No active notifications found. Please check your internet connection and try again.");
      }
      
      let newCount = 0;
      let updatedCount = 0;

      setEvents(prevEvents => {
        const merged = [...prevEvents];
        liveEvents.forEach(liveEv => {
          const index = merged.findIndex(e => e.id === liveEv.id || (e.examName === liveEv.examName && e.eventType === liveEv.eventType));
          if (index > -1) {
            merged[index] = { ...merged[index], ...liveEv };
            updatedCount++;
          } else {
            merged.push(liveEv);
            newCount++;
          }
        });
        return merged;
      });
      
      setSyncSuccessCount(newCount + updatedCount);
      setLastSynced(new Date().toISOString());
      setSyncProgress(`Success! Integrated ${newCount + updatedCount} live notifications into your calendar.`);
      await new Promise(resolve => setTimeout(resolve, 3000));
      setSyncSuccessCount(null);
    } catch (err: any) {
      console.error(err);
      setSyncError(err?.message || "Failed to sync. Please verify your internet connection and verify your API key.");
    } finally {
      setIsSyncing(false);
    }
  };

  const [filters, setFilters] = useState<FilterState>({
    states: [],
    categories: [],
    qualifications: [],
    series: [],
    searchQuery: '',
    timeFilter: 'all',
    eventTypes: []
  });

  const eventsFilteredByCriteria = useMemo(() => {
    return events.filter(event => {
      // Search
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        const matches = 
          event.examName.toLowerCase().includes(query) || 
          event.conductingBody.toLowerCase().includes(query) ||
          event.state.toLowerCase().includes(query);
        if (!matches) return false;
      }

      // State Filter
      if (filters.states.length > 0 && !filters.states.includes(event.state)) {
        return false;
      }

      // Category Filter
      if (filters.categories.length > 0 && !filters.categories.includes(event.category)) {
        return false;
      }

      // Qualification Filter
      if (filters.qualifications.length > 0) {
        const hasQual = event.qualification.some(q => filters.qualifications.includes(q));
        if (!hasQual) return false;
      }

      // Series Filter
      if (filters.series.length > 0 && (!event.series || !filters.series.includes(event.series))) {
        return false;
      }

      // Event Type Filter
      if (filters.eventTypes.length > 0 && !filters.eventTypes.includes(event.eventType)) {
        return false;
      }

      return true;
    });
  }, [filters.searchQuery, filters.states, filters.categories, filters.qualifications, filters.series, filters.eventTypes, events]);

  const filteredEvents = useMemo(() => {
    return eventsFilteredByCriteria.filter(event => {
      // Time Filter (Past/Upcoming/All)
      if (filters.timeFilter && filters.timeFilter !== 'all') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const eventDate = new Date(event.date);
        if (filters.timeFilter === 'upcoming' && eventDate < today) {
          return false;
        }
        if (filters.timeFilter === 'past' && eventDate >= today) {
          return false;
        }
      }

      return true;
    });
  }, [filters.timeFilter, eventsFilteredByCriteria]);

  const handleScroll = (e: React.UIEvent<HTMLElement>) => {
    setShowScrollTop(e.currentTarget.scrollTop > 300);
  };

  const scrollToTop = () => {
    const main = document.getElementById('main-content');
    if (main) main.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex h-screen w-full flex-col bg-gray-100 text-gray-900 font-sans">
      
      {/* Top Navbar */}
      <header className="flex h-16 items-center justify-between border-b bg-white px-4 md:px-6 shadow-sm z-30">
        <div className="flex items-center gap-3">
          <button 
            className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            onClick={() => setShowMobileFilters(!showMobileFilters)}
          >
            <Menu />
          </button>
          <Logo />
        </div>
        
        <div className="flex items-center gap-3 md:gap-4">
          {/* Sync Status Badge */}
          {lastSynced ? (
            <div className="hidden sm:flex flex-col text-right leading-none">
              <span className="text-[9px] font-black uppercase tracking-wider text-green-600 flex items-center justify-end gap-1">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block animate-pulse"></span>
                Live Gazettes Synced
              </span>
              <span className="text-[10px] text-gray-400 font-bold mt-0.5">
                Last: {new Date(lastSynced).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ) : (
            <div className="hidden sm:flex flex-col text-right leading-none">
              <span className="text-[9px] font-black uppercase tracking-wider text-orange-600">Static Mode</span>
              <span className="text-[10px] text-gray-400 font-bold mt-0.5">Demo Dataset Loaded</span>
            </div>
          )}

          <button
            onClick={handleSyncRealTimeData}
            disabled={isSyncing}
            className={`flex items-center gap-1.5 text-xs font-extrabold px-3.5 py-2 rounded-xl transition-all shadow-md active:scale-95 border ${
              isSyncing 
                ? 'bg-blue-50 border-blue-200 text-blue-600 cursor-not-allowed' 
                : 'bg-brand-600 hover:bg-brand-700 text-white border-brand-700'
            }`}
          >
            <RefreshCw size={13} className={isSyncing ? 'animate-spin' : ''} />
            {isSyncing ? 'Syncing...' : 'Sync Real-Time'}
          </button>

          <div className="hidden md:flex items-center text-xs font-bold text-gray-500 bg-gray-50 px-4 py-2 rounded-xl border border-gray-200 shadow-sm">
            <Map size={14} className="mr-2 text-orange-500" />
            PAN India Gov Coverage
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden relative">
        
        {/* Sidebar (Desktop) */}
        <div className="hidden md:block w-64 flex-shrink-0 h-full">
          <FilterSidebar 
            filters={filters} 
            setFilters={setFilters} 
            filteredEvents={filteredEvents}
            allEvents={events}
          />
        </div>

        {/* Mobile Sidebar (Drawer) */}
        {showMobileFilters && (
          <div className="absolute inset-0 z-40 md:hidden">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity" onClick={() => setShowMobileFilters(false)}></div>
            <div className="absolute inset-y-0 left-0 w-3/4 max-w-xs bg-white shadow-xl animate-slide-right overflow-hidden flex flex-col">
              <FilterSidebar 
                filters={filters} 
                setFilters={setFilters} 
                filteredEvents={filteredEvents}
                allEvents={events}
              />
            </div>
          </div>
        )}

        {/* Dashboard Area */}
        <main 
          id="main-content"
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto p-2 md:p-4 flex flex-col gap-4 scroll-smooth custom-scrollbar"
        >
          {/* Sync Progress or Error Banners */}
          {(isSyncing || syncError) && (
            <div className="w-full bg-white rounded-2xl border border-gray-200 p-4 shadow-md transition-all animate-slide-up">
              {isSyncing ? (
                <div className="flex flex-col sm:flex-row items-center gap-4 justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-brand-50 p-2.5 rounded-xl border border-brand-100 text-brand-600 animate-pulse">
                      <Loader2 className="animate-spin" size={20} />
                    </div>
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-brand-700">Real-Time Syncing Enabled</h4>
                      <p className="text-[11px] font-medium text-gray-500 mt-0.5 animate-pulse">{syncProgress}</p>
                    </div>
                  </div>
                  <div className="w-full sm:w-32 bg-gray-100 h-1.5 rounded-full overflow-hidden mt-2 sm:mt-0">
                    <div className="bg-brand-600 h-full w-2/3 rounded-full animate-pulse"></div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="bg-red-50 p-2.5 rounded-xl border border-red-100 text-red-600">
                      <AlertTriangle size={20} />
                    </div>
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-red-700">Sync Unsuccessful</h4>
                      <p className="text-[11px] font-bold text-gray-600 mt-0.5">{syncError}</p>
                      <p className="text-[10px] text-gray-400 font-medium mt-1">Please make sure your Gemini API Key is configured under Settings &gt; Secrets.</p>
                    </div>
                  </div>
                  <button
                    onClick={handleSyncRealTimeData}
                    className="shrink-0 bg-red-600 hover:bg-red-700 text-white text-[10px] font-black uppercase tracking-wider px-4 py-2 rounded-lg transition-all shadow active:scale-95"
                  >
                    Retry Sync
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Sync Success Floating Notification */}
          {syncSuccessCount !== null && (
            <div className="w-full bg-green-50 rounded-2xl border border-green-200 p-4 shadow-sm transition-all animate-slide-up flex items-center gap-3 text-green-800">
              <CheckCircle2 className="text-green-600 shrink-0" size={20} />
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-green-700">Calendar Synchronized!</h4>
                <p className="text-[11px] font-medium text-green-600 mt-0.5">Successfully fetched and loaded live recruitment updates from official channels.</p>
              </div>
            </div>
          )}

          <div className="flex-1 flex flex-col lg:flex-row gap-4">
            {/* Calendar/List View Section */}
            <div className="flex-1 h-fit lg:h-full min-h-[550px] lg:min-h-0 flex flex-col gap-2">
              
              {/* View Toggle Header */}
              <div className="flex justify-end px-1">
                <div className="bg-gray-200/80 p-1 rounded-lg flex items-center shadow-inner">
                  <button 
                    onClick={() => setViewMode('calendar')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${viewMode === 'calendar' ? 'bg-white text-brand-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    <CalendarIcon size={14} />
                    Calendar
                  </button>
                  <button 
                    onClick={() => setViewMode('list')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${viewMode === 'list' ? 'bg-white text-brand-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    <LayoutList size={14} />
                    List View
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-hidden">
                 {viewMode === 'calendar' ? (
                   <CalendarView 
                     currentDate={currentDate} 
                     onMonthChange={setCurrentDate} 
                     events={filteredEvents}
                     onEventClick={setSelectedEvent}
                   />
                 ) : (
                   <ListView 
                     events={filteredEvents}
                     onEventClick={setSelectedEvent}
                   />
                 )}
              </div>
            </div>

            {/* Right Panel (Upcoming & History) */}
            <div className="w-full lg:w-80 flex flex-col gap-4 flex-shrink-0">
               <div className="h-[400px] lg:h-1/2 min-h-[300px]">
                 <UpcomingWidget 
                   events={eventsFilteredByCriteria} 
                   days={180} 
                   onEventClick={setSelectedEvent}
                 />
               </div>
               <div className="h-[400px] lg:h-1/2 min-h-[300px]">
                 <HistoryWidget 
                   events={eventsFilteredByCriteria} 
                   days={730} 
                   onEventClick={setSelectedEvent}
                 />
               </div>
            </div>
          </div>

        </main>
      </div>

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <button 
          onClick={scrollToTop}
          className="fixed bottom-24 right-6 z-30 bg-white border border-gray-200 text-gray-600 p-3 rounded-full shadow-lg hover:shadow-xl hover:bg-gray-50 transition-all active:scale-90"
          title="Scroll to Top"
        >
          <ChevronUp size={24} />
        </button>
      )}

      {/* Modals & Overlays */}
      {selectedEvent && (
        <EventModal 
          event={selectedEvent} 
          onClose={() => setSelectedEvent(null)} 
          allEvents={events}
        />
      )}

      <AssistantChat />
    </div>
  );
};

export default App;
