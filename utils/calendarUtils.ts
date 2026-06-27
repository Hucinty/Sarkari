
import { ExamEvent, EventType } from '../types';
import { EVENT_LABELS } from '../constants';

/**
 * Generates a Google Calendar "Add Event" URL
 */
export const getGoogleCalendarUrl = (event: ExamEvent): string => {
  const base = 'https://www.google.com/calendar/render?action=TEMPLATE';
  const text = encodeURIComponent(`${EVENT_LABELS[event.eventType]}: ${event.examName}`);
  
  // Format dates: YYYYMMDD
  const dateObj = new Date(event.date);
  const dateStr = dateObj.toISOString().replace(/-|:|\.\d+/g, '').split('T')[0];
  // Set as all-day event
  const dates = `${dateStr}/${dateStr}`;
  
  const details = encodeURIComponent(
    `Conducting Body: ${event.conductingBody}\n` +
    `Jurisdiction: ${event.state}\n` +
    `Category: ${event.category}\n\n` +
    (event.description || "Refer to SARCAL for more details.")
  );
  
  const location = encodeURIComponent(event.state);
  
  return `${base}&text=${text}&dates=${dates}&details=${details}&location=${location}`;
};

/**
 * Generates a basic .ics file string for a list of events
 */
export const generateIcsFile = (events: ExamEvent[]): string => {
  let ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SARCAL//NONSGML Exam Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ];

  events.forEach(event => {
    const dateObj = new Date(event.date);
    const dateStr = dateObj.toISOString().replace(/-|:|\.\d+/g, '').split('T')[0];
    
    ics.push('BEGIN:VEVENT');
    ics.push(`UID:${event.id}@sarcal.com`);
    ics.push(`DTSTAMP:${dateStr}T000000Z`);
    ics.push(`DTSTART;VALUE=DATE:${dateStr}`);
    ics.push(`DTEND;VALUE=DATE:${dateStr}`);
    ics.push(`SUMMARY:${EVENT_LABELS[event.eventType]}: ${event.examName}`);
    ics.push(`DESCRIPTION:${event.conductingBody} - ${event.category}`);
    ics.push(`LOCATION:${event.state}`);
    ics.push('END:VEVENT');
  });

  ics.push('END:VCALENDAR');
  return ics.join('\r\n');
};

/**
 * Triggers a download of the .ics file
 */
export const downloadIcs = (events: ExamEvent[]) => {
  const content = generateIcsFile(events);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `SARCAL_Exams_${new Date().toISOString().split('T')[0]}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
