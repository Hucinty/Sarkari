import React from 'react';
import { ExamEvent, EventType } from '../types';
import { EVENT_COLORS } from '../constants';
import { Users, AlertCircle, FileText, CheckSquare, Trophy, UserCheck, PenLine, Key, Briefcase } from 'lucide-react';

interface EventBadgeProps {
  event: ExamEvent;
  onClick: (event: ExamEvent) => void;
  compact?: boolean;
}

const getEventIcon = (type: EventType) => {
  switch (type) {
    case EventType.VACANCY_NOTIFICATION: return <AlertCircle size={10} />;
    case EventType.FORM_OPEN: return <FileText size={10} />;
    case EventType.LAST_DATE: return <AlertCircle size={10} />;
    case EventType.EXAM_DATE: return <CheckSquare size={10} />;
    case EventType.RESULT: return <Trophy size={10} />;
    case EventType.ADMIT_CARD: return <UserCheck size={10} />;
    case EventType.CORRECTION_WINDOW: return <PenLine size={10} />;
    case EventType.ANSWER_KEY: return <Key size={10} />;
    case EventType.COUNSELLING: return <Briefcase size={10} />;
    default: return null;
  }
};

const EventBadge: React.FC<EventBadgeProps> = ({ event, onClick, compact = false }) => {
  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onClick(event);
      }}
      className={`
        ${EVENT_COLORS[event.eventType]} 
        cursor-pointer rounded border px-1.5 py-0.5 text-[10px] md:text-xs font-medium truncate mb-0.5 transition-all hover:brightness-95 active:scale-95
        ${compact ? 'w-2 h-2 rounded-full p-0 border-0 mx-auto' : 'w-full text-left flex items-center justify-between shadow-sm'}
      `}
      title={`${event.examName} (${event.eventType})`}
    >
      {!compact && (
        <>
          <div className="flex items-center truncate gap-1 flex-1">
            <span className="shrink-0 flex items-center justify-center w-3 opacity-70">
              {getEventIcon(event.eventType)}
            </span>
            <span className="truncate">{event.examName}</span>
          </div>
          {event.vacancyCount && (
            <div className="flex items-center gap-0.5 ml-1 text-[8px] md:text-[9px] font-bold shrink-0 opacity-80 bg-black/5 px-1 rounded">
              <Users size={8} />
              {event.vacancyCount >= 1000 ? `${(event.vacancyCount/1000).toFixed(0)}k` : event.vacancyCount}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default EventBadge;