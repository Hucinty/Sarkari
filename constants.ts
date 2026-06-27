import { ExamCategory, EventType, ExamEvent, Qualification } from './types';
import { ADDITIONAL_STATE_AND_PORTAL_EVENTS } from './stateExams';

export const STATES_LIST = [
  "Central", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", 
  "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", 
  "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", 
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Delhi", "Jammu & Kashmir"
];

const offsetDate = (baseDate: string, days: number): string => {
  const date = new Date(baseDate);
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

/**
 * Series Factory: Generates a full recruitment lifecycle (9 events per exam)
 */
const createSeries = (params: {
  seriesName: string,
  baseExamDate: string,
  conductingBody: string,
  state: string,
  category: ExamCategory,
  qualification: Qualification[],
  vacancyCount?: number,
  link?: string,
  isTentative?: boolean
}): ExamEvent[] => {
  const { 
    seriesName, baseExamDate, conductingBody, state, category, 
    qualification, vacancyCount, link, isTentative = false 
  } = params;
  
  const suffix = isTentative ? " (Tentative)" : "";
  
  return [
    {
      id: `${seriesName}-v`,
      examName: `${seriesName} Notification${suffix}`,
      conductingBody, state, category, qualification, vacancyCount, link,
      series: seriesName,
      eventType: EventType.VACANCY_NOTIFICATION,
      date: offsetDate(baseExamDate, -110),
      description: `Official detailed recruitment notification for ${seriesName}. Candidate must verify eligibility before applying.`
    },
    {
      id: `${seriesName}-fo`,
      examName: `${seriesName} Application Start${suffix}`,
      conductingBody, state, category, qualification, link,
      series: seriesName,
      eventType: EventType.FORM_OPEN,
      date: offsetDate(baseExamDate, -100),
    },
    {
      id: `${seriesName}-ld`,
      examName: `${seriesName} Last Date to Apply${suffix}`,
      conductingBody, state, category, qualification, link,
      series: seriesName,
      eventType: EventType.LAST_DATE,
      date: offsetDate(baseExamDate, -70),
    },
    {
      id: `${seriesName}-cw`,
      examName: `${seriesName} Correction Window${suffix}`,
      conductingBody, state, category, qualification, link,
      series: seriesName,
      eventType: EventType.CORRECTION_WINDOW,
      date: offsetDate(baseExamDate, -65),
    },
    {
      id: `${seriesName}-ac`,
      examName: `${seriesName} Admit Card Release${suffix}`,
      conductingBody, state, category, qualification, link,
      series: seriesName,
      eventType: EventType.ADMIT_CARD,
      date: offsetDate(baseExamDate, -10),
    },
    {
      id: `${seriesName}-ex`,
      examName: `${seriesName} Exam Date${suffix}`,
      conductingBody, state, category, qualification, link,
      series: seriesName,
      eventType: EventType.EXAM_DATE,
      date: baseExamDate,
    },
    {
      id: `${seriesName}-ak`,
      examName: `${seriesName} Answer Key Release${suffix}`,
      conductingBody, state, category, qualification, link,
      series: seriesName,
      eventType: EventType.ANSWER_KEY,
      date: offsetDate(baseExamDate, 7),
    },
    {
      id: `${seriesName}-res`,
      examName: `${seriesName} Result Declaration${suffix}`,
      conductingBody, state, category, qualification, link,
      series: seriesName,
      eventType: EventType.RESULT,
      date: offsetDate(baseExamDate, 45),
    },
    {
      id: `${seriesName}-cn`,
      examName: `${seriesName} Counselling / DV${suffix}`,
      conductingBody, state, category, qualification, link,
      series: seriesName,
      eventType: EventType.COUNSELLING,
      date: offsetDate(baseExamDate, 75),
    }
  ];
};

const MOCK_EVENTS_BASE: ExamEvent[] = [
  // --- UPSC 2026 CYCLE ---
  ...createSeries({ seriesName: 'UPSC CSE 2026', baseExamDate: '2026-05-24', conductingBody: 'UPSC', state: 'Central', category: ExamCategory.UPSC, qualification: [Qualification.GRADUATE], vacancyCount: 1100 }),
  ...createSeries({ seriesName: 'UPSC IFS (Forest) 2026', baseExamDate: '2026-05-24', conductingBody: 'UPSC', state: 'Central', category: ExamCategory.UPSC, qualification: [Qualification.GRADUATE], vacancyCount: 150 }),
  ...createSeries({ seriesName: 'UPSC NDA-I 2026', baseExamDate: '2026-04-19', conductingBody: 'UPSC', state: 'Central', category: ExamCategory.DEFENCE, qualification: [Qualification.TWELFTH], vacancyCount: 400 }),
  ...createSeries({ seriesName: 'UPSC CDS-I 2026', baseExamDate: '2026-04-19', conductingBody: 'UPSC', state: 'Central', category: ExamCategory.DEFENCE, qualification: [Qualification.GRADUATE], vacancyCount: 341 }),
  ...createSeries({ seriesName: 'UPSC ESE 2026', baseExamDate: '2026-02-15', conductingBody: 'UPSC', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.GRADUATE], vacancyCount: 250 }),
  ...createSeries({ seriesName: 'UPSC CAPF AC 2026', baseExamDate: '2026-08-02', conductingBody: 'UPSC', state: 'Central', category: ExamCategory.DEFENCE, qualification: [Qualification.GRADUATE], vacancyCount: 300 }),

  // --- SSC 2025-2026 CYCLE ---
  ...createSeries({ seriesName: 'SSC CGL 2025', baseExamDate: '2025-09-15', conductingBody: 'SSC', state: 'Central', category: ExamCategory.SSC, qualification: [Qualification.GRADUATE], vacancyCount: 8500 }),
  ...createSeries({ seriesName: 'SSC CHSL 2025', baseExamDate: '2025-07-05', conductingBody: 'SSC', state: 'Central', category: ExamCategory.SSC, qualification: [Qualification.TWELFTH], vacancyCount: 4500 }),
  ...createSeries({ seriesName: 'SSC MTS 2025', baseExamDate: '2025-08-20', conductingBody: 'SSC', state: 'Central', category: ExamCategory.SSC, qualification: [Qualification.TENTH], vacancyCount: 11000 }),
  ...createSeries({ seriesName: 'SSC JE 2025', baseExamDate: '2025-10-10', conductingBody: 'SSC', state: 'Central', category: ExamCategory.SSC, qualification: [Qualification.DIPLOMA, Qualification.GRADUATE], vacancyCount: 1500 }),
  ...createSeries({ seriesName: 'SSC CPO 2025', baseExamDate: '2025-11-05', conductingBody: 'SSC', state: 'Central', category: ExamCategory.POLICE, qualification: [Qualification.GRADUATE], vacancyCount: 1800 }),
  ...createSeries({ seriesName: 'SSC GD Constable 2026', baseExamDate: '2026-01-20', conductingBody: 'SSC', state: 'Central', category: ExamCategory.DEFENCE, qualification: [Qualification.TENTH], vacancyCount: 45000 }),
  ...createSeries({ seriesName: 'SSC Stenographer 2025', baseExamDate: '2025-11-15', conductingBody: 'SSC', state: 'Central', category: ExamCategory.SSC, qualification: [Qualification.TWELFTH], vacancyCount: 1200 }),

  // --- BANKING 2025-2026 ---
  ...createSeries({ seriesName: 'IBPS PO 2025', baseExamDate: '2025-10-19', conductingBody: 'IBPS', state: 'Central', category: ExamCategory.BANKING, qualification: [Qualification.GRADUATE], vacancyCount: 4000 }),
  ...createSeries({ seriesName: 'IBPS Clerk 2025', baseExamDate: '2025-08-24', conductingBody: 'IBPS', state: 'Central', category: ExamCategory.BANKING, qualification: [Qualification.GRADUATE], vacancyCount: 6000 }),
  ...createSeries({ seriesName: 'IBPS RRB PO 2025', baseExamDate: '2025-08-03', conductingBody: 'IBPS', state: 'Central', category: ExamCategory.BANKING, qualification: [Qualification.GRADUATE], vacancyCount: 2500 }),
  ...createSeries({ seriesName: 'IBPS RRB Clerk 2025', baseExamDate: '2025-08-10', conductingBody: 'IBPS', state: 'Central', category: ExamCategory.BANKING, qualification: [Qualification.GRADUATE], vacancyCount: 5000 }),
  ...createSeries({ seriesName: 'IBPS SO 2025', baseExamDate: '2025-12-30', conductingBody: 'IBPS', state: 'Central', category: ExamCategory.BANKING, qualification: [Qualification.GRADUATE], vacancyCount: 1000 }),
  ...createSeries({ seriesName: 'SBI PO 2025', baseExamDate: '2025-12-05', conductingBody: 'SBI', state: 'Central', category: ExamCategory.BANKING, qualification: [Qualification.GRADUATE], vacancyCount: 2000 }),
  ...createSeries({ seriesName: 'SBI Clerk 2025', baseExamDate: '2025-11-20', conductingBody: 'SBI', state: 'Central', category: ExamCategory.BANKING, qualification: [Qualification.GRADUATE], vacancyCount: 8200 }),
  ...createSeries({ seriesName: 'RBI Grade B 2025', baseExamDate: '2025-09-08', conductingBody: 'RBI', state: 'Central', category: ExamCategory.BANKING, qualification: [Qualification.GRADUATE], vacancyCount: 220 }),
  ...createSeries({ seriesName: 'RBI Assistant 2025', baseExamDate: '2025-12-15', conductingBody: 'RBI', state: 'Central', category: ExamCategory.BANKING, qualification: [Qualification.GRADUATE], vacancyCount: 950 }),
  ...createSeries({ seriesName: 'LIC Assistant 2026', baseExamDate: '2026-01-25', conductingBody: 'LIC', state: 'Central', category: ExamCategory.BANKING, qualification: [Qualification.GRADUATE], vacancyCount: 5000, isTentative: true }),
  ...createSeries({ seriesName: 'NIACL AO 2025', baseExamDate: '2025-10-12', conductingBody: 'NIACL', state: 'Central', category: ExamCategory.BANKING, qualification: [Qualification.GRADUATE], vacancyCount: 450, isTentative: true }),

  // --- RAILWAYS ---
  ...createSeries({ seriesName: 'RRB NTPC 2025', baseExamDate: '2025-11-25', conductingBody: 'RRB', state: 'Central', category: ExamCategory.RAILWAYS, qualification: [Qualification.GRADUATE, Qualification.TWELFTH], vacancyCount: 35000, isTentative: true }),
  ...createSeries({ seriesName: 'RRB Group D 2025', baseExamDate: '2025-12-15', conductingBody: 'RRB', state: 'Central', category: ExamCategory.RAILWAYS, qualification: [Qualification.TENTH], vacancyCount: 100000, isTentative: true }),
  ...createSeries({ seriesName: 'RRB ALP 2025', baseExamDate: '2025-08-30', conductingBody: 'RRB', state: 'Central', category: ExamCategory.RAILWAYS, qualification: [Qualification.ITI, Qualification.DIPLOMA], vacancyCount: 18000 }),

  // --- TEACHING & NET ---
  ...createSeries({ seriesName: 'CTET Dec 2025', baseExamDate: '2025-12-21', conductingBody: 'CBSE', state: 'Central', category: ExamCategory.TEACHING, qualification: [Qualification.GRADUATE, Qualification.DIPLOMA] }),
  ...createSeries({ seriesName: 'CTET July 2026', baseExamDate: '2026-07-05', conductingBody: 'CBSE', state: 'Central', category: ExamCategory.TEACHING, qualification: [Qualification.GRADUATE, Qualification.DIPLOMA] }),
  ...createSeries({ seriesName: 'UGC NET Dec 2025', baseExamDate: '2025-12-10', conductingBody: 'NTA', state: 'Central', category: ExamCategory.TEACHING, qualification: [Qualification.PG] }),
  ...createSeries({ seriesName: 'CSIR NET Dec 2025', baseExamDate: '2025-12-26', conductingBody: 'NTA', state: 'Central', category: ExamCategory.TEACHING, qualification: [Qualification.PG] }),
  ...createSeries({ seriesName: 'UPTET 2025', baseExamDate: '2025-11-10', conductingBody: 'UPBEB', state: 'Uttar Pradesh', category: ExamCategory.TEACHING, qualification: [Qualification.GRADUATE], isTentative: true }),
  ...createSeries({ seriesName: 'REET 2025', baseExamDate: '2025-09-25', conductingBody: 'BSER', state: 'Rajasthan', category: ExamCategory.TEACHING, qualification: [Qualification.GRADUATE], vacancyCount: 32000 }),
  
  // --- STATE PSCs & SSCs (Expanded) ---
  ...createSeries({ seriesName: 'UPPSC PCS 2025', baseExamDate: '2025-10-27', conductingBody: 'UPPSC', state: 'Uttar Pradesh', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 450 }),
  ...createSeries({ seriesName: 'UPPSC RO/ARO 2025', baseExamDate: '2025-12-22', conductingBody: 'UPPSC', state: 'Uttar Pradesh', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 411 }),
  ...createSeries({ seriesName: 'UPSSSC PET 2025', baseExamDate: '2025-10-15', conductingBody: 'UPSSSC', state: 'Uttar Pradesh', category: ExamCategory.STATE_PSC, qualification: [Qualification.TENTH], vacancyCount: 0 }),
  ...createSeries({ seriesName: 'BPSC 71st CCE', baseExamDate: '2025-09-30', conductingBody: 'BPSC', state: 'Bihar', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 650 }),
  ...createSeries({ seriesName: 'BSSC Inter Level 2025', baseExamDate: '2025-11-20', conductingBody: 'BSSC', state: 'Bihar', category: ExamCategory.STATE_PSC, qualification: [Qualification.TWELFTH], vacancyCount: 12000, isTentative: true }),
  ...createSeries({ seriesName: 'MPPSC State Service 2025', baseExamDate: '2025-12-17', conductingBody: 'MPPSC', state: 'Madhya Pradesh', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 300 }),
  ...createSeries({ seriesName: 'RAS 2025', baseExamDate: '2025-11-15', conductingBody: 'RPSC', state: 'Rajasthan', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 900, isTentative: true }),
  ...createSeries({ seriesName: 'Rajasthan Patwari 2025', baseExamDate: '2026-01-10', conductingBody: 'RSMSSB', state: 'Rajasthan', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 3000, isTentative: true }),
  ...createSeries({ seriesName: 'MPSC Rajyaseva 2025', baseExamDate: '2025-08-25', conductingBody: 'MPSC', state: 'Maharashtra', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 450 }),
  ...createSeries({ seriesName: 'MPSC Subordinate Services 2025', baseExamDate: '2025-09-10', conductingBody: 'MPSC', state: 'Maharashtra', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 600, isTentative: true }),
  ...createSeries({ seriesName: 'TNPSC Group 1', baseExamDate: '2025-11-05', conductingBody: 'TNPSC', state: 'Tamil Nadu', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 150 }),
  ...createSeries({ seriesName: 'TNPSC Group 4 2026', baseExamDate: '2026-02-15', conductingBody: 'TNPSC', state: 'Tamil Nadu', category: ExamCategory.STATE_PSC, qualification: [Qualification.TENTH], vacancyCount: 7000, isTentative: true }),
  ...createSeries({ seriesName: 'KAS 2025', baseExamDate: '2025-09-20', conductingBody: 'KPSC', state: 'Karnataka', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 350 }),
  ...createSeries({ seriesName: 'KPSC FDA/SDA 2025', baseExamDate: '2025-12-05', conductingBody: 'KPSC', state: 'Karnataka', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 1200, isTentative: true }),
  ...createSeries({ seriesName: 'GPSC Class 1-2', baseExamDate: '2025-12-03', conductingBody: 'GPSC', state: 'Gujarat', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 200 }),
  ...createSeries({ seriesName: 'GSSSB Clerk 2025', baseExamDate: '2025-10-25', conductingBody: 'GSSSB', state: 'Gujarat', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 3500, isTentative: true }),
  ...createSeries({ seriesName: 'WBPSC Clerkship 2025', baseExamDate: '2025-11-05', conductingBody: 'WBPSC', state: 'West Bengal', category: ExamCategory.STATE_PSC, qualification: [Qualification.TENTH], vacancyCount: 5000, isTentative: true }),
  ...createSeries({ seriesName: 'Kerala PSC LDC 2026', baseExamDate: '2026-04-10', conductingBody: 'Kerala PSC', state: 'Kerala', category: ExamCategory.STATE_PSC, qualification: [Qualification.TENTH], vacancyCount: 8000, isTentative: true }),
  ...createSeries({ seriesName: 'APPSC Group 2 2025', baseExamDate: '2025-11-30', conductingBody: 'APPSC', state: 'Andhra Pradesh', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 900, isTentative: true }),
  ...createSeries({ seriesName: 'TSPSC Group 3 2025', baseExamDate: '2025-10-20', conductingBody: 'TSPSC', state: 'Telangana', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 1300, isTentative: true }),
  ...createSeries({ seriesName: 'HSSC CET 2025', baseExamDate: '2025-09-28', conductingBody: 'HSSC', state: 'Haryana', category: ExamCategory.STATE_PSC, qualification: [Qualification.TWELFTH], vacancyCount: 0, isTentative: true }),
  ...createSeries({ seriesName: 'OSSC CGL 2025', baseExamDate: '2025-10-05', conductingBody: 'OSSC', state: 'Odisha', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 650, isTentative: true }),
  ...createSeries({ seriesName: 'Assam Direct Recruitment 2025', baseExamDate: '2025-09-15', conductingBody: 'SLRC', state: 'Assam', category: ExamCategory.STATE_PSC, qualification: [Qualification.TENTH, Qualification.TWELFTH, Qualification.GRADUATE], vacancyCount: 12000, isTentative: true }),
  ...createSeries({ seriesName: 'JSSC CGL 2025', baseExamDate: '2025-12-15', conductingBody: 'JSSC', state: 'Jharkhand', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 2000, isTentative: true }),
  ...createSeries({ seriesName: 'CGPSC State Service 2025', baseExamDate: '2026-02-14', conductingBody: 'CGPSC', state: 'Chhattisgarh', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 242, isTentative: true }),

  // --- POLICE & DEFENCE (STATE/CENTRAL) ---
  ...createSeries({ seriesName: 'UP Police Constable', baseExamDate: '2025-08-15', conductingBody: 'UPPRPB', state: 'Uttar Pradesh', category: ExamCategory.POLICE, qualification: [Qualification.TWELFTH], vacancyCount: 60244 }),
  ...createSeries({ seriesName: 'UP Police SI 2025', baseExamDate: '2025-12-15', conductingBody: 'UPPRPB', state: 'Uttar Pradesh', category: ExamCategory.POLICE, qualification: [Qualification.GRADUATE], vacancyCount: 2500, isTentative: true }),
  ...createSeries({ seriesName: 'Bihar Police Constable', baseExamDate: '2025-07-20', conductingBody: 'CSBC', state: 'Bihar', category: ExamCategory.POLICE, qualification: [Qualification.TWELFTH], vacancyCount: 21391 }),
  ...createSeries({ seriesName: 'Delhi Police Constable', baseExamDate: '2025-12-05', conductingBody: 'SSC', state: 'Delhi', category: ExamCategory.POLICE, qualification: [Qualification.TWELFTH], vacancyCount: 7547 }),
  ...createSeries({ seriesName: 'Indian Airforce Agniveer Vayu', baseExamDate: '2025-10-18', conductingBody: 'IAF', state: 'Central', category: ExamCategory.DEFENCE, qualification: [Qualification.TWELFTH], vacancyCount: 3500 }),
  ...createSeries({ seriesName: 'Indian Navy Agniveer SSR', baseExamDate: '2025-11-10', conductingBody: 'Indian Navy', state: 'Central', category: ExamCategory.DEFENCE, qualification: [Qualification.TWELFTH], vacancyCount: 1400 }),
  ...createSeries({ seriesName: 'AFCAT 1 2026', baseExamDate: '2026-02-22', conductingBody: 'IAF', state: 'Central', category: ExamCategory.DEFENCE, qualification: [Qualification.GRADUATE], vacancyCount: 300 }),
  ...createSeries({ seriesName: 'WB Police Constable 2026', baseExamDate: '2026-03-15', conductingBody: 'WBPRB', state: 'West Bengal', category: ExamCategory.POLICE, qualification: [Qualification.TENTH], vacancyCount: 8000, isTentative: true }),
  ...createSeries({ seriesName: 'Punjab Police Constable 2026', baseExamDate: '2026-06-20', conductingBody: 'Punjab Police', state: 'Punjab', category: ExamCategory.POLICE, qualification: [Qualification.TWELFTH], vacancyCount: 1800, isTentative: true }),
  ...createSeries({ seriesName: 'J&K Police Constable 2026', baseExamDate: '2026-04-20', conductingBody: 'JKSSB', state: 'Jammu & Kashmir', category: ExamCategory.POLICE, qualification: [Qualification.TENTH], vacancyCount: 4000, isTentative: true }),

  // --- ACADEMIC & ENTRANCE (NATIONAL & STATE) ---
  ...createSeries({ seriesName: 'GATE 2026', baseExamDate: '2026-02-07', conductingBody: 'IIT', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE] }),
  ...createSeries({ seriesName: 'CAT 2025', baseExamDate: '2025-11-30', conductingBody: 'IIM', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE] }),
  ...createSeries({ seriesName: 'XAT 2026', baseExamDate: '2026-01-04', conductingBody: 'XLRI', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE] }),
  ...createSeries({ seriesName: 'SNAP 2025', baseExamDate: '2025-12-14', conductingBody: 'SIU', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE] }),
  ...createSeries({ seriesName: 'IPMAT 2026', baseExamDate: '2026-05-18', conductingBody: 'IIM Indore', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH] }),
  ...createSeries({ seriesName: 'JEE Main 2026 Session 1', baseExamDate: '2026-01-24', conductingBody: 'NTA', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH] }),
  ...createSeries({ seriesName: 'JEE Advanced 2026', baseExamDate: '2026-05-24', conductingBody: 'IIT', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH] }),
  ...createSeries({ seriesName: 'BITSAT 2026', baseExamDate: '2026-05-20', conductingBody: 'BITS Pilani', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], isTentative: true }),
  ...createSeries({ seriesName: 'VITEEE 2026', baseExamDate: '2026-04-18', conductingBody: 'VIT', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH] }),
  ...createSeries({ seriesName: 'NATA 2026', baseExamDate: '2026-04-06', conductingBody: 'CoA', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH] }),
  ...createSeries({ seriesName: 'IIT JAM 2026', baseExamDate: '2026-02-08', conductingBody: 'IIT', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE] }),
  ...createSeries({ seriesName: 'IMU CET 2026', baseExamDate: '2026-06-06', conductingBody: 'IMU', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH] }),
  
  // --- MEDICAL, PHARMACY & LAW ENTRANCES ---
  ...createSeries({ seriesName: 'NEET UG 2026', baseExamDate: '2026-05-03', conductingBody: 'NTA', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH] }),
  
  // --- NEET UG 2024 CYCLE (INCLUDING HISTORIC RE-NEET & CANCELLED MARKS EVENTS) ---
  {
    id: 'neet-ug-2024-v',
    examName: 'NEET UG 2024 Official Notification',
    conductingBody: 'NTA',
    state: 'Central',
    category: ExamCategory.ACADEMIC,
    eventType: EventType.VACANCY_NOTIFICATION,
    date: '2024-02-09',
    qualification: [Qualification.TWELFTH],
    description: 'Official notification released for National Eligibility cum Entrance Test (UG) 2024.',
    series: 'NEET UG 2024',
    link: 'https://exams.nta.ac.in/NEET/'
  },
  {
    id: 'neet-ug-2024-fo',
    examName: 'NEET UG 2024 Application Form Open',
    conductingBody: 'NTA',
    state: 'Central',
    category: ExamCategory.ACADEMIC,
    eventType: EventType.FORM_OPEN,
    date: '2024-02-09',
    qualification: [Qualification.TWELFTH],
    series: 'NEET UG 2024',
    link: 'https://exams.nta.ac.in/NEET/'
  },
  {
    id: 'neet-ug-2024-ld',
    examName: 'NEET UG 2024 Last Date to Apply (Extended)',
    conductingBody: 'NTA',
    state: 'Central',
    category: ExamCategory.ACADEMIC,
    eventType: EventType.LAST_DATE,
    date: '2024-03-16',
    qualification: [Qualification.TWELFTH],
    series: 'NEET UG 2024',
    link: 'https://exams.nta.ac.in/NEET/'
  },
  {
    id: 'neet-ug-2024-ex',
    examName: 'NEET UG 2024 Main Exam Date',
    conductingBody: 'NTA',
    state: 'Central',
    category: ExamCategory.ACADEMIC,
    eventType: EventType.EXAM_DATE,
    date: '2024-05-05',
    qualification: [Qualification.TWELFTH],
    description: 'Main offline pen-paper test conducted for NEET UG across India.',
    series: 'NEET UG 2024'
  },
  {
    id: 'neet-ug-2024-res-1',
    examName: 'NEET UG 2024 Initial Result Declaration',
    conductingBody: 'NTA',
    state: 'Central',
    category: ExamCategory.ACADEMIC,
    eventType: EventType.RESULT,
    date: '2024-06-04',
    qualification: [Qualification.TWELFTH],
    description: 'Initial results declared. Contained grace marks for 1,563 candidates, sparking widespread controversy and legal action.',
    series: 'NEET UG 2024'
  },
  {
    id: 'neet-ug-2024-cancel',
    examName: 'NEET UG 2024 Cancelled Marks Notification',
    conductingBody: 'NTA',
    state: 'Central',
    category: ExamCategory.ACADEMIC,
    eventType: EventType.VACANCY_NOTIFICATION,
    date: '2024-06-13',
    qualification: [Qualification.TWELFTH],
    description: 'Supreme Court & NTA announced cancellation of grace marks. Offered option of re-test or original marks without grace scores.',
    series: 'NEET UG 2024'
  },
  {
    id: 'neet-ug-2024-re-ac',
    examName: 'Re-NEET UG 2024 Admit Card Release',
    conductingBody: 'NTA',
    state: 'Central',
    category: ExamCategory.ACADEMIC,
    eventType: EventType.ADMIT_CARD,
    date: '2024-06-21',
    qualification: [Qualification.TWELFTH],
    series: 'NEET UG 2024'
  },
  {
    id: 'neet-ug-2024-re-ex',
    examName: 'Re-NEET UG 2024 Exam Date (Re-Exam)',
    conductingBody: 'NTA',
    state: 'Central',
    category: ExamCategory.ACADEMIC,
    eventType: EventType.EXAM_DATE,
    date: '2024-06-23',
    qualification: [Qualification.TWELFTH],
    description: 'Special re-examination conducted by NTA for the affected 1,563 candidates who initially received grace marks.',
    series: 'NEET UG 2024'
  },
  {
    id: 'neet-ug-2024-re-ak',
    examName: 'Re-NEET UG 2024 Answer Key Release',
    conductingBody: 'NTA',
    state: 'Central',
    category: ExamCategory.ACADEMIC,
    eventType: EventType.ANSWER_KEY,
    date: '2024-06-28',
    qualification: [Qualification.TWELFTH],
    series: 'NEET UG 2024'
  },
  {
    id: 'neet-ug-2024-re-res',
    examName: 'Re-NEET UG 2024 Re-Test Results',
    conductingBody: 'NTA',
    state: 'Central',
    category: ExamCategory.ACADEMIC,
    eventType: EventType.RESULT,
    date: '2024-06-30',
    qualification: [Qualification.TWELFTH],
    description: 'Result of the re-test conducted for 1,563 candidates.',
    series: 'NEET UG 2024'
  },
  {
    id: 'neet-ug-2024-final-res',
    examName: 'NEET UG 2024 Revised Supreme Court Results',
    conductingBody: 'NTA',
    state: 'Central',
    category: ExamCategory.ACADEMIC,
    eventType: EventType.RESULT,
    date: '2024-07-26',
    qualification: [Qualification.TWELFTH],
    description: 'NTA published the final revised rank list following the Supreme Court order regarding a controversial physics question.',
    series: 'NEET UG 2024'
  },
  {
    id: 'neet-ug-2024-cn',
    examName: 'NEET UG 2024 MCC Counselling Registration',
    conductingBody: 'MCC',
    state: 'Central',
    category: ExamCategory.COUNSELLING,
    eventType: EventType.COUNSELLING,
    date: '2024-08-14',
    qualification: [Qualification.TWELFTH],
    description: 'MCC undergraduate medical admissions counseling commenced for AIQ seats.',
    series: 'NEET UG 2024',
    link: 'https://mcc.nic.in/'
  },
  ...createSeries({ seriesName: 'NEET PG 2026', baseExamDate: '2026-06-21', conductingBody: 'NBE', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE] }),
  ...createSeries({ seriesName: 'INI-CET 2026', baseExamDate: '2026-05-10', conductingBody: 'AIIMS', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE] }),
  ...createSeries({ seriesName: 'GPAT 2026', baseExamDate: '2026-06-08', conductingBody: 'NTA', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE] }),
  ...createSeries({ seriesName: 'CLAT UG 2026', baseExamDate: '2025-12-07', conductingBody: 'Consortium of NLUs', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH] }),
  
  // --- ADMISSIONS COUNSELLING & LEGAL ---
  ...createSeries({ seriesName: 'JoSAA Counselling 2025', baseExamDate: '2025-06-15', conductingBody: 'JoSAA', state: 'Central', category: ExamCategory.COUNSELLING, qualification: [Qualification.TWELFTH], link: 'https://josaa.nic.in/' }),
  ...createSeries({ seriesName: 'MCC NEET Counselling 2025', baseExamDate: '2025-07-01', conductingBody: 'MCC', state: 'Central', category: ExamCategory.COUNSELLING, qualification: [Qualification.TWELFTH], link: 'https://mcc.nic.in/' }),
  ...createSeries({ seriesName: 'AIBE 2026', baseExamDate: '2026-01-18', conductingBody: 'BCI', state: 'Central', category: ExamCategory.COUNSELLING, qualification: [Qualification.GRADUATE], link: 'https://allindiabarassessment.com/' }),
  ...createSeries({ seriesName: 'UP PCS-J 2026', baseExamDate: '2026-06-15', conductingBody: 'UPPSC', state: 'Uttar Pradesh', category: ExamCategory.OTHER, qualification: [Qualification.GRADUATE], vacancyCount: 150, isTentative: true }),

  // --- UNIVERSITY ADMISSIONS & SCHOOL BOARDS ---
  ...createSeries({ seriesName: 'CUET UG 2026', baseExamDate: '2026-05-15', conductingBody: 'NTA', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH] }),
  ...createSeries({ seriesName: 'CUET PG 2026', baseExamDate: '2026-03-12', conductingBody: 'NTA', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE] }),
  ...createSeries({ seriesName: 'CBSE Class 12 Boards 2026', baseExamDate: '2026-02-15', conductingBody: 'CBSE', state: 'Central', category: ExamCategory.BOARD_EXAMS, qualification: [Qualification.TWELFTH] }),
  ...createSeries({ seriesName: 'CBSE Class 10 Boards 2026', baseExamDate: '2026-02-15', conductingBody: 'CBSE', state: 'Central', category: ExamCategory.BOARD_EXAMS, qualification: [Qualification.TENTH] }),

  // --- ADDITIONAL RECRUITMENTS & SPECIALIZED BODIES ---
  ...createSeries({ seriesName: 'UPSC CMS 2026', baseExamDate: '2026-07-12', conductingBody: 'UPSC', state: 'Central', category: ExamCategory.HEALTH, qualification: [Qualification.GRADUATE], vacancyCount: 800 }),
  ...createSeries({ seriesName: 'UPSC EPFO 2026', baseExamDate: '2026-08-16', conductingBody: 'UPSC', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.GRADUATE], vacancyCount: 400, isTentative: true }),
  ...createSeries({ seriesName: 'SSC Selection Post Phase XIV 2026', baseExamDate: '2026-06-24', conductingBody: 'SSC', state: 'Central', category: ExamCategory.SSC, qualification: [Qualification.TENTH, Qualification.TWELFTH, Qualification.GRADUATE], vacancyCount: 2000, isTentative: true }),
  ...createSeries({ seriesName: 'RRB Technician 2025', baseExamDate: '2025-12-18', conductingBody: 'RRB', state: 'Central', category: ExamCategory.RAILWAYS, qualification: [Qualification.TENTH, Qualification.ITI, Qualification.DIPLOMA], vacancyCount: 9144 }),
  ...createSeries({ seriesName: 'RRB JE 2025', baseExamDate: '2025-12-30', conductingBody: 'RRB', state: 'Central', category: ExamCategory.RAILWAYS, qualification: [Qualification.DIPLOMA, Qualification.GRADUATE], vacancyCount: 7951 }),
  ...createSeries({ seriesName: 'RPF SI 2025', baseExamDate: '2025-09-25', conductingBody: 'RRB', state: 'Central', category: ExamCategory.POLICE, qualification: [Qualification.GRADUATE], vacancyCount: 452 }),
  ...createSeries({ seriesName: 'RPF Constable 2025', baseExamDate: '2025-10-02', conductingBody: 'RRB', state: 'Central', category: ExamCategory.POLICE, qualification: [Qualification.TENTH], vacancyCount: 4208 }),
  ...createSeries({ seriesName: 'SEBI Grade A 2026', baseExamDate: '2026-03-15', conductingBody: 'SEBI', state: 'Central', category: ExamCategory.BANKING, qualification: [Qualification.GRADUATE, Qualification.PG], vacancyCount: 97, isTentative: true }),
  ...createSeries({ seriesName: 'NABARD Grade A 2026', baseExamDate: '2026-04-20', conductingBody: 'NABARD', state: 'Central', category: ExamCategory.BANKING, qualification: [Qualification.GRADUATE], vacancyCount: 102, isTentative: true }),
  ...createSeries({ seriesName: 'LIC ADO 2026', baseExamDate: '2026-05-10', conductingBody: 'LIC', state: 'Central', category: ExamCategory.BANKING, qualification: [Qualification.GRADUATE], vacancyCount: 5000, isTentative: true }),
  ...createSeries({ seriesName: 'IB ACIO Grade II 2026', baseExamDate: '2026-02-15', conductingBody: 'IB', state: 'Central', category: ExamCategory.DEFENCE, qualification: [Qualification.GRADUATE], vacancyCount: 995, isTentative: true }),
  ...createSeries({ seriesName: 'Indian Coast Guard Navik GD 2026', baseExamDate: '2026-03-22', conductingBody: 'ICG', state: 'Central', category: ExamCategory.DEFENCE, qualification: [Qualification.TWELFTH], vacancyCount: 260 }),
  ...createSeries({ seriesName: 'Indian Army TGC 2025', baseExamDate: '2025-10-20', conductingBody: 'Indian Army', state: 'Central', category: ExamCategory.DEFENCE, qualification: [Qualification.GRADUATE] }),
  ...createSeries({ seriesName: 'AIIMS NORCET 2026', baseExamDate: '2026-04-14', conductingBody: 'AIIMS', state: 'Central', category: ExamCategory.HEALTH, qualification: [Qualification.DIPLOMA, Qualification.GRADUATE], vacancyCount: 1500 }),
  ...createSeries({ seriesName: 'Bihar TRE 4.0 2025', baseExamDate: '2025-12-05', conductingBody: 'BPSC', state: 'Bihar', category: ExamCategory.TEACHING, qualification: [Qualification.GRADUATE], vacancyCount: 45000 }),
  ...createSeries({ seriesName: 'UGC NET June 2026', baseExamDate: '2026-06-15', conductingBody: 'NTA', state: 'Central', category: ExamCategory.TEACHING, qualification: [Qualification.PG] }),
  ...createSeries({ seriesName: 'APSC CCE 2025', baseExamDate: '2025-12-28', conductingBody: 'APSC', state: 'Assam', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 200 }),
  ...createSeries({ seriesName: 'HPSC HCS 2026', baseExamDate: '2026-02-15', conductingBody: 'HPSC', state: 'Haryana', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 120 }),
  ...createSeries({ seriesName: 'OPSC OAS 2025', baseExamDate: '2025-11-23', conductingBody: 'OPSC', state: 'Odisha', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 150 }),
  ...createSeries({ seriesName: 'CA Foundation Nov 2025', baseExamDate: '2025-11-12', conductingBody: 'ICAI', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.TWELFTH] }),
  ...createSeries({ seriesName: 'CS Executive Dec 2025', baseExamDate: '2025-12-21', conductingBody: 'ICSI', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.GRADUATE] }),
  ...createSeries({ seriesName: 'DSSSB LDC 2025', baseExamDate: '2025-09-18', conductingBody: 'DSSSB', state: 'Delhi', category: ExamCategory.OTHER, qualification: [Qualification.TWELFTH], vacancyCount: 2354 }),

  // --- MP ESB 2026 SCHEDULE ---
  ...createSeries({ seriesName: 'MP Group-1 Sub-Group-02', baseExamDate: '2026-02-10', conductingBody: 'MP ESB', state: 'Madhya Pradesh', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], isTentative: true }),
  ...createSeries({ seriesName: 'MP ITI Training Officer', baseExamDate: '2026-02-18', conductingBody: 'MP ESB', state: 'Madhya Pradesh', category: ExamCategory.OTHER, qualification: [Qualification.ITI, Qualification.DIPLOMA], isTentative: true }),
  ...createSeries({ seriesName: 'MP Group-5 Staff Nurse', baseExamDate: '2026-02-28', conductingBody: 'MP ESB', state: 'Madhya Pradesh', category: ExamCategory.HEALTH, qualification: [Qualification.DIPLOMA], isTentative: true }),
  ...createSeries({ seriesName: 'MP Jail Prahari / Kshetra Rakshak', baseExamDate: '2026-03-15', conductingBody: 'MP ESB', state: 'Madhya Pradesh', category: ExamCategory.POLICE, qualification: [Qualification.TENTH], isTentative: true }),
  ...createSeries({ seriesName: 'MP Hospital Asst Grade-IV', baseExamDate: '2026-03-25', conductingBody: 'MP ESB', state: 'Madhya Pradesh', category: ExamCategory.HEALTH, qualification: [Qualification.TWELFTH], isTentative: true }),
  ...createSeries({ seriesName: 'MP Group-2 Sub-Group-04', baseExamDate: '2026-04-10', conductingBody: 'MP ESB', state: 'Madhya Pradesh', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], isTentative: true }),
  ...createSeries({ seriesName: 'MP Group-3 Sub Engineer', baseExamDate: '2026-04-20', conductingBody: 'MP ESB', state: 'Madhya Pradesh', category: ExamCategory.OTHER, qualification: [Qualification.DIPLOMA], isTentative: true }),
  ...createSeries({ seriesName: 'MP ADDET 2026', baseExamDate: '2026-05-15', conductingBody: 'MP ESB', state: 'Madhya Pradesh', category: ExamCategory.OTHER, qualification: [Qualification.TWELFTH], isTentative: true }),
  ...createSeries({ seriesName: 'MP ANMTST 2026', baseExamDate: '2026-05-25', conductingBody: 'MP ESB', state: 'Madhya Pradesh', category: ExamCategory.HEALTH, qualification: [Qualification.TWELFTH], isTentative: true }),
  ...createSeries({ seriesName: 'MP PNST / GNMTST 2026', baseExamDate: '2026-06-10', conductingBody: 'MP ESB', state: 'Madhya Pradesh', category: ExamCategory.HEALTH, qualification: [Qualification.TWELFTH], isTentative: true }),
  ...createSeries({ seriesName: 'MP M.Sc Nursing Selection', baseExamDate: '2026-06-20', conductingBody: 'MP ESB', state: 'Madhya Pradesh', category: ExamCategory.HEALTH, qualification: [Qualification.GRADUATE], isTentative: true }),
  ...createSeries({ seriesName: 'MP Pre-Agriculture Test (PAT)', baseExamDate: '2026-06-28', conductingBody: 'MP ESB', state: 'Madhya Pradesh', category: ExamCategory.OTHER, qualification: [Qualification.TWELFTH], isTentative: true }),
  ...createSeries({ seriesName: 'MP MSTET (Varg 2) 2026', baseExamDate: '2026-07-15', conductingBody: 'MP ESB', state: 'Madhya Pradesh', category: ExamCategory.TEACHING, qualification: [Qualification.GRADUATE, Qualification.DIPLOMA], isTentative: true }),
  ...createSeries({ seriesName: 'MP PSTET (Varg 3) 2026', baseExamDate: '2026-08-10', conductingBody: 'MP ESB', state: 'Madhya Pradesh', category: ExamCategory.TEACHING, qualification: [Qualification.TWELFTH, Qualification.DIPLOMA], isTentative: true }),
  ...createSeries({ seriesName: 'MP Group-2 Sub-Group-02', baseExamDate: '2026-09-05', conductingBody: 'MP ESB', state: 'Madhya Pradesh', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], isTentative: true }),
  ...createSeries({ seriesName: 'MP Group-4 Asst Grade-3/Steno', baseExamDate: '2026-09-20', conductingBody: 'MP ESB', state: 'Madhya Pradesh', category: ExamCategory.STATE_PSC, qualification: [Qualification.TWELFTH, Qualification.DIPLOMA], isTentative: true }),
  ...createSeries({ seriesName: 'MP Group-1/2 Sub-Group-1', baseExamDate: '2026-10-05', conductingBody: 'MP ESB', state: 'Madhya Pradesh', category: ExamCategory.STATE_PSC, qualification: [Qualification.PG], isTentative: true }),
  ...createSeries({ seriesName: 'MP Police Constable 2026', baseExamDate: '2026-10-25', conductingBody: 'MP ESB', state: 'Madhya Pradesh', category: ExamCategory.POLICE, qualification: [Qualification.TENTH], isTentative: true }),
  ...createSeries({ seriesName: 'MP Patwari 2026', baseExamDate: '2026-03-20', conductingBody: 'MP ESB', state: 'Madhya Pradesh', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 4000, isTentative: true }),

  // --- AVIATION & DESIGN ---
  ...createSeries({ seriesName: 'DGCA AME License Exam 2025 (Session 2)', baseExamDate: '2025-10-25', conductingBody: 'DGCA', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.TWELFTH, Qualification.DIPLOMA], link: 'https://pariksha.dgca.gov.in/' }),
  ...createSeries({ seriesName: 'DGCA CPL Tech General 2025', baseExamDate: '2025-11-15', conductingBody: 'DGCA', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.TWELFTH], link: 'https://pariksha.dgca.gov.in/' }),
  ...createSeries({ seriesName: 'NID DAT 2026', baseExamDate: '2025-12-21', conductingBody: 'NID', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH] }),
  ...createSeries({ seriesName: 'NIFT 2026', baseExamDate: '2026-02-05', conductingBody: 'NIFT', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH] }),
  ...createSeries({ seriesName: 'NCHMCT JEE 2026', baseExamDate: '2026-05-10', conductingBody: 'NTA', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH] }),

  // --- OTHER GOVT, PSU, COURTS & HEALTH ---
  ...createSeries({ seriesName: 'FCI AGM 2025', baseExamDate: '2025-10-15', conductingBody: 'FCI', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.GRADUATE], vacancyCount: 5000, isTentative: true }),
  ...createSeries({ seriesName: 'LIC AAO 2025', baseExamDate: '2025-09-01', conductingBody: 'LIC', state: 'Central', category: ExamCategory.BANKING, qualification: [Qualification.GRADUATE], vacancyCount: 300 }),
  ...createSeries({ seriesName: 'ISRO Assistant 2025', baseExamDate: '2025-08-12', conductingBody: 'ISRO', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.GRADUATE], vacancyCount: 500 }),
  ...createSeries({ seriesName: 'DRDO CEPTAM 11', baseExamDate: '2025-12-10', conductingBody: 'DRDO', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.DIPLOMA, Qualification.GRADUATE], vacancyCount: 1200 }),
  ...createSeries({ seriesName: 'SAIL MT 2026', baseExamDate: '2026-02-25', conductingBody: 'SAIL', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.GRADUATE], vacancyCount: 250, isTentative: true }),
  ...createSeries({ seriesName: 'Coal India MT 2026', baseExamDate: '2026-03-10', conductingBody: 'CIL', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.GRADUATE], vacancyCount: 600, isTentative: true }),
  ...createSeries({ seriesName: 'Allahabad HC RO/ARO 2026', baseExamDate: '2026-04-05', conductingBody: 'NTA', state: 'Uttar Pradesh', category: ExamCategory.OTHER, qualification: [Qualification.GRADUATE], vacancyCount: 300, isTentative: true }),
  ...createSeries({ seriesName: 'Bihar CHO Recruitment 2026', baseExamDate: '2026-02-15', conductingBody: 'SHSB', state: 'Bihar', category: ExamCategory.HEALTH, qualification: [Qualification.DIPLOMA], vacancyCount: 4500, isTentative: true }),
  ...createSeries({ seriesName: 'DSSSB TGT/PGT 2026', baseExamDate: '2026-05-10', conductingBody: 'DSSSB', state: 'Delhi', category: ExamCategory.TEACHING, qualification: [Qualification.GRADUATE, Qualification.PG], vacancyCount: 5000, isTentative: true }),

  // --- GOVT SCHEMES ---
  ...createSeries({ seriesName: 'PM Internship Scheme 2025', baseExamDate: '2025-10-15', conductingBody: 'MCA', state: 'Central', category: ExamCategory.SCHEMES, qualification: [Qualification.GRADUATE, Qualification.DIPLOMA], vacancyCount: 125000 }),
  ...createSeries({ seriesName: 'CM Learn & Earn MP', baseExamDate: '2025-07-15', conductingBody: 'MP Govt', state: 'Madhya Pradesh', category: ExamCategory.SCHEMES, qualification: [Qualification.TWELFTH, Qualification.ITI] }),
];

const existingSeriesNames = new Set(MOCK_EVENTS_BASE.map(e => e.series).filter(Boolean));

export const MOCK_EVENTS: ExamEvent[] = [
  ...MOCK_EVENTS_BASE,
  ...ADDITIONAL_STATE_AND_PORTAL_EVENTS.filter(e => !existingSeriesNames.has(e.series))
];

export const EVENT_COLORS: Record<EventType, string> = {
  [EventType.VACANCY_NOTIFICATION]: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  [EventType.FORM_OPEN]: 'bg-green-100 text-green-700 border-green-200',
  [EventType.LAST_DATE]: 'bg-red-100 text-red-700 border-red-200',
  [EventType.EXAM_DATE]: 'bg-blue-100 text-blue-700 border-blue-200',
  [EventType.RESULT]: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  [EventType.ADMIT_CARD]: 'bg-purple-100 text-purple-700 border-purple-200',
  [EventType.COUNSELLING]: 'bg-orange-100 text-orange-700 border-orange-200',
  [EventType.CORRECTION_WINDOW]: 'bg-amber-100 text-amber-700 border-amber-200',
  [EventType.ANSWER_KEY]: 'bg-pink-100 text-pink-700 border-pink-200',
};

export const EVENT_LABELS: Record<EventType, string> = {
  [EventType.VACANCY_NOTIFICATION]: 'Notification',
  [EventType.FORM_OPEN]: 'Form Open',
  [EventType.LAST_DATE]: 'Last Date',
  [EventType.EXAM_DATE]: 'Exam Date',
  [EventType.RESULT]: 'Result',
  [EventType.ADMIT_CARD]: 'Admit Card',
  [EventType.COUNSELLING]: 'Counselling/DV',
  [EventType.CORRECTION_WINDOW]: 'Correction',
  [EventType.ANSWER_KEY]: 'Answer Key',
};