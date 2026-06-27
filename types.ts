export enum EventType {
  VACANCY_NOTIFICATION = 'VACANCY_NOTIFICATION',
  FORM_OPEN = 'FORM_OPEN',
  LAST_DATE = 'LAST_DATE',
  CORRECTION_WINDOW = 'CORRECTION_WINDOW',
  ADMIT_CARD = 'ADMIT_CARD',
  EXAM_DATE = 'EXAM_DATE',
  ANSWER_KEY = 'ANSWER_KEY',
  RESULT = 'RESULT',
  COUNSELLING = 'COUNSELLING'
}

export enum ExamCategory {
  SSC = 'SSC',
  UPSC = 'UPSC',
  RAILWAYS = 'Railways',
  BANKING = 'Banking',
  DEFENCE = 'Defence',
  TEACHING = 'Teaching',
  STATE_PSC = 'State PSC',
  POLICE = 'Police',
  HEALTH = 'Health/Technical',
  BOARD_EXAMS = 'Board Exams',
  SCHEMES = 'Govt Schemes',
  ACADEMIC = 'Academic & Admissions',
  COUNSELLING = 'Admissions Counselling',
  OTHER = 'Other'
}

export enum Qualification {
  FIFTH = '5th',
  EIGHTH = '8th',
  TENTH = '10th',
  TWELFTH = '12th',
  GRADUATE = 'Graduate',
  ITI = 'ITI',
  DIPLOMA = 'Diploma',
  PG = 'Post Graduate'
}

export interface ExamEvent {
  id: string;
  examName: string;
  conductingBody: string;
  state: string; // 'Central' or Specific State Name
  category: ExamCategory;
  eventType: EventType;
  date: string; // YYYY-MM-DD
  description?: string;
  qualification: Qualification[];
  link?: string;
  vacancyCount?: number;
  series?: string; // Optional field to group related events (e.g., 'SSC CGL 2025 Series')
}

export interface FilterState {
  states: string[];
  categories: ExamCategory[];
  qualifications: Qualification[];
  series: string[];
  searchQuery: string;
  timeFilter: 'all' | 'upcoming' | 'past';
  eventTypes: EventType[];
}

export interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  events: ExamEvent[];
}