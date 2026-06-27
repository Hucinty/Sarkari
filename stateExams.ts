import { ExamCategory, EventType, ExamEvent, Qualification } from './types';

const offsetDate = (baseDate: string, days: number): string => {
  const date = new Date(baseDate);
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

interface SeriesParam {
  seriesName: string;
  baseExamDate: string;
  conductingBody: string;
  state: string;
  category: ExamCategory;
  qualification: Qualification[];
  vacancyCount?: number;
  link?: string;
  isTentative?: boolean;
}

const createSeries = (params: SeriesParam): ExamEvent[] => {
  const { 
    seriesName, baseExamDate, conductingBody, state, category, 
    qualification, vacancyCount, link, isTentative = false 
  } = params;
  
  const suffix = isTentative ? " (Tentative)" : "";
  
  return [
    {
      id: `${seriesName.replace(/\s+/g, '-')}-v`,
      examName: `${seriesName} Official Notification${suffix}`,
      conductingBody, state, category, qualification, vacancyCount, link,
      series: seriesName,
      eventType: EventType.VACANCY_NOTIFICATION,
      date: offsetDate(baseExamDate, -110),
      description: `Official detailed notification published by ${conductingBody} for ${seriesName}. Interested candidates should check eligibility before filing applications.`
    },
    {
      id: `${seriesName.replace(/\s+/g, '-')}-fo`,
      examName: `${seriesName} Application Form Open${suffix}`,
      conductingBody, state, category, qualification, link,
      series: seriesName,
      eventType: EventType.FORM_OPEN,
      date: offsetDate(baseExamDate, -100),
      description: `Centralized online registration starts on the official portal of ${conductingBody}.`
    },
    {
      id: `${seriesName.replace(/\s+/g, '-')}-ld`,
      examName: `${seriesName} Last Date to Apply${suffix}`,
      conductingBody, state, category, qualification, link,
      series: seriesName,
      eventType: EventType.LAST_DATE,
      date: offsetDate(baseExamDate, -70),
      description: `Deadline for submitting applications and payment of examination fees.`
    },
    {
      id: `${seriesName.replace(/\s+/g, '-')}-cw`,
      examName: `${seriesName} Correction Window Open${suffix}`,
      conductingBody, state, category, qualification, link,
      series: seriesName,
      eventType: EventType.CORRECTION_WINDOW,
      date: offsetDate(baseExamDate, -65),
      description: `Correction window opens on the official site for rectifying errors in registration details.`
    },
    {
      id: `${seriesName.replace(/\s+/g, '-')}-ac`,
      examName: `${seriesName} Admit Card Release${suffix}`,
      conductingBody, state, category, qualification, link,
      series: seriesName,
      eventType: EventType.ADMIT_CARD,
      date: offsetDate(baseExamDate, -10),
      description: `Hall ticket / Admit card is issued online. Please verify allocation details and guidelines.`
    },
    {
      id: `${seriesName.replace(/\s+/g, '-')}-ex`,
      examName: `${seriesName} Main Exam Date${suffix}`,
      conductingBody, state, category, qualification, link,
      series: seriesName,
      eventType: EventType.EXAM_DATE,
      date: baseExamDate,
      description: `The date of the examination conducted by ${conductingBody}.`
    },
    {
      id: `${seriesName.replace(/\s+/g, '-')}-ak`,
      examName: `${seriesName} Official Answer Key Release${suffix}`,
      conductingBody, state, category, qualification, link,
      series: seriesName,
      eventType: EventType.ANSWER_KEY,
      date: offsetDate(baseExamDate, 7),
      description: `Provisional answer keys and question papers released for transparency and challenging discrepancies.`
    },
    {
      id: `${seriesName.replace(/\s+/g, '-')}-res`,
      examName: `${seriesName} Result Declaration${suffix}`,
      conductingBody, state, category, qualification, link,
      series: seriesName,
      eventType: EventType.RESULT,
      date: offsetDate(baseExamDate, 45),
      description: `Consolidated scorecard, category cutoffs, and qualified list released by ${conductingBody}.`
    },
    {
      id: `${seriesName.replace(/\s+/g, '-')}-cn`,
      examName: `${seriesName} Counselling & Verification${suffix}`,
      conductingBody, state, category, qualification, link,
      series: seriesName,
      eventType: EventType.COUNSELLING,
      date: offsetDate(baseExamDate, 75),
      description: `Centralized counselling registration, seat allotment matrix, and document verification.`
    }
  ];
};

// --- PART 1: NATIONAL ENTRANCE EXAMS & COUNSELLING BOARDS ---
const NATIONAL_ACADEMIC_CONFIGS: SeriesParam[] = [
  { seriesName: 'JEE Main 2026 Session 2', baseExamDate: '2026-04-10', conductingBody: 'NTA', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://jeemain.nta.ac.in/' },
  { seriesName: 'JEE Advanced 2025', baseExamDate: '2025-05-25', conductingBody: 'IIT Kanpur', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://jeeadv.ac.in/' },
  { seriesName: 'GATE 2025', baseExamDate: '2025-02-01', conductingBody: 'IIT Roorkee', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE], link: 'https://gate2025.iitr.ac.in/' },
  { seriesName: 'UCEED 2026', baseExamDate: '2026-01-18', conductingBody: 'IIT Bombay', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://www.uceed.iitb.ac.in/' },
  { seriesName: 'CEED 2026', baseExamDate: '2026-01-18', conductingBody: 'IIT Bombay', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE], link: 'https://www.ceed.iitb.ac.in/' },
  { seriesName: 'FDDI AIST 2026', baseExamDate: '2026-05-12', conductingBody: 'FDDI', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://www.fddiindia.com/' },
  { seriesName: 'CSAB Counselling 2025', baseExamDate: '2025-07-20', conductingBody: 'CSAB', state: 'Central', category: ExamCategory.COUNSELLING, qualification: [Qualification.TWELFTH], link: 'https://csab.nic.in/' },
  { seriesName: 'NEET MDS 2026', baseExamDate: '2026-03-08', conductingBody: 'NBE', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE], link: 'https://natboard.edu.in/' },
  { seriesName: 'NEET SS 2025', baseExamDate: '2025-09-29', conductingBody: 'NBE', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.PG], link: 'https://natboard.edu.in/' },
  { seriesName: 'INI-CET Jan 2026', baseExamDate: '2025-11-09', conductingBody: 'AIIMS', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE], link: 'https://www.aiimsexams.ac.in/' },
  { seriesName: 'INI-SS 2026', baseExamDate: '2026-04-26', conductingBody: 'AIIMS', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.PG], link: 'https://www.aiimsexams.ac.in/' },
  { seriesName: 'GPAT 2025', baseExamDate: '2025-06-08', conductingBody: 'NTA', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE], link: 'https://gpat.nta.nic.in/' },
  { seriesName: 'NIPER JEE 2026', baseExamDate: '2026-06-23', conductingBody: 'NIPER Guwahati', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE], link: 'https://www.niperguwahati.ac.in/' },
  { seriesName: 'AACCC Counselling 2025', baseExamDate: '2025-09-01', conductingBody: 'AACCC', state: 'Central', category: ExamCategory.COUNSELLING, qualification: [Qualification.TWELFTH], link: 'https://aaccc.gov.in/' },
  { seriesName: 'VCI Counselling 2025', baseExamDate: '2025-09-10', conductingBody: 'VCI', state: 'Central', category: ExamCategory.COUNSELLING, qualification: [Qualification.TWELFTH], link: 'https://vci.dadf.gov.in/' },
  { seriesName: 'NMAT 2025', baseExamDate: '2025-11-20', conductingBody: 'GMAC', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE], link: 'https://www.mba.com/' },
  { seriesName: 'CMAT 2026', baseExamDate: '2026-05-04', conductingBody: 'NTA', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE], link: 'https://cmat.nta.nic.in/' },
  { seriesName: 'MAT Dec 2025', baseExamDate: '2025-12-14', conductingBody: 'AIMA', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE], link: 'https://mat.aima.in/' },
  { seriesName: 'AILET 2026', baseExamDate: '2025-12-14', conductingBody: 'NLU Delhi', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://nationallawuniversitydelhi.in/' },
  { seriesName: 'LSAT India 2026', baseExamDate: '2026-05-16', conductingBody: 'LSAC', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://www.lsatindia.in/' },
  { seriesName: 'ICAR AIEEA 2026', baseExamDate: '2026-06-15', conductingBody: 'NTA', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE], link: 'https://icar.nta.nic.in/' },
  { seriesName: 'DU CSAS UG 2025', baseExamDate: '2025-06-25', conductingBody: 'Delhi University', state: 'Delhi', category: ExamCategory.COUNSELLING, qualification: [Qualification.TWELFTH], link: 'https://admission.uod.ac.in/' },
  { seriesName: 'IAT IISER 2026', baseExamDate: '2026-06-09', conductingBody: 'IISER Consortium', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://iiseradmission.in/' },
  { seriesName: 'NEST 2026', baseExamDate: '2026-06-30', conductingBody: 'NISER', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://www.nestexam.in/' },
  { seriesName: 'ISI Admission Test 2026', baseExamDate: '2026-05-10', conductingBody: 'ISI Kolkata', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE], link: 'https://www.isical.ac.in/' },
  { seriesName: 'CMI Entrance 2026', baseExamDate: '2026-05-18', conductingBody: 'CMI', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE], link: 'https://www.cmi.ac.in/' },
  { seriesName: 'JEST 2026', baseExamDate: '2026-02-15', conductingBody: 'TIFR', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE], link: 'https://www.jest.org.in/' },
  { seriesName: 'TIFR GS 2026', baseExamDate: '2025-12-14', conductingBody: 'TIFR', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE], link: 'https://www.tifr.res.in/' }
];

// --- PART 2: NATIONAL GOVERNMENT RECRUITMENT BOARDS ---
const NATIONAL_RECRUITMENT_CONFIGS: SeriesParam[] = [
  { seriesName: 'UPSC Civil Services (CSE) 2025', baseExamDate: '2025-05-25', conductingBody: 'UPSC', state: 'Central', category: ExamCategory.UPSC, qualification: [Qualification.GRADUATE], vacancyCount: 1056, link: 'https://upsc.gov.in/' },
  { seriesName: 'UPSC IES ISS 2026', baseExamDate: '2026-06-19', conductingBody: 'UPSC', state: 'Central', category: ExamCategory.UPSC, qualification: [Qualification.GRADUATE], vacancyCount: 48, link: 'https://upsc.gov.in/' },
  { seriesName: 'UPSC Geo Scientist 2026', baseExamDate: '2026-02-21', conductingBody: 'UPSC', state: 'Central', category: ExamCategory.UPSC, qualification: [Qualification.PG], vacancyCount: 56, link: 'https://upsc.gov.in/' },
  { seriesName: 'SSC JHT 2025', baseExamDate: '2025-10-15', conductingBody: 'SSC', state: 'Central', category: ExamCategory.SSC, qualification: [Qualification.PG], vacancyCount: 312, link: 'https://ssc.gov.in/' },
  { seriesName: 'RRB SSE 2025', baseExamDate: '2025-11-10', conductingBody: 'RRB', state: 'Central', category: ExamCategory.RAILWAYS, qualification: [Qualification.GRADUATE], vacancyCount: 1200, isTentative: true, link: 'https://indianrailways.gov.in/' },
  { seriesName: 'UIIC AO 2025', baseExamDate: '2025-10-12', conductingBody: 'UIIC', state: 'Central', category: ExamCategory.BANKING, qualification: [Qualification.GRADUATE], vacancyCount: 250, link: 'https://uiic.co.in/' }
];

// --- PART 3: THE STATE MULTIPLIER (All 28 states & UT boards parallel exam & counselling) ---
const STATE_MULTIPLIER_CONFIGS: SeriesParam[] = [
  // Andhra Pradesh
  { seriesName: 'APPSC Group 1 2026', baseExamDate: '2026-03-15', conductingBody: 'APPSC', state: 'Andhra Pradesh', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 81, link: 'https://psc.ap.gov.in/' },
  { seriesName: 'AP EAPCET 2026', baseExamDate: '2026-05-18', conductingBody: 'APSCHE', state: 'Andhra Pradesh', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://sche.ap.gov.in/' },
  { seriesName: 'AP LAWCET 2026', baseExamDate: '2026-05-25', conductingBody: 'APSCHE', state: 'Andhra Pradesh', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://sche.ap.gov.in/' },
  { seriesName: 'AP ICET 2026', baseExamDate: '2026-05-22', conductingBody: 'APSCHE', state: 'Andhra Pradesh', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE], link: 'https://sche.ap.gov.in/' },
  { seriesName: 'AP PGECET 2026', baseExamDate: '2026-05-28', conductingBody: 'APSCHE', state: 'Andhra Pradesh', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE], link: 'https://sche.ap.gov.in/' },
  
  // Assam
  { seriesName: 'Assam CEE 2026', baseExamDate: '2026-05-17', conductingBody: 'ASTU', state: 'Assam', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://astu.ac.in/' },
  { seriesName: 'SLPRB Assam Police SI', baseExamDate: '2026-04-12', conductingBody: 'SLPRB Assam', state: 'Assam', category: ExamCategory.POLICE, qualification: [Qualification.GRADUATE], vacancyCount: 300, link: 'https://slprbassam.in/' },
  
  // Bihar
  { seriesName: 'BCECE 2026', baseExamDate: '2026-06-15', conductingBody: 'BCECEB', state: 'Bihar', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://bceceboard.bihar.gov.in/' },
  { seriesName: 'Bihar DCECE 2026', baseExamDate: '2026-06-22', conductingBody: 'BCECEB', state: 'Bihar', category: ExamCategory.ACADEMIC, qualification: [Qualification.TENTH, Qualification.TWELFTH], link: 'https://bceceboard.bihar.gov.in/' },

  // Chhattisgarh
  { seriesName: 'CG Vyapam Patwari 2026', baseExamDate: '2026-04-18', conductingBody: 'CG Vyapam', state: 'Chhattisgarh', category: ExamCategory.OTHER, qualification: [Qualification.GRADUATE], vacancyCount: 350, link: 'https://vyapam.cgstate.gov.in/' },
  { seriesName: 'CG PET 2026', baseExamDate: '2026-05-10', conductingBody: 'CG Vyapam', state: 'Chhattisgarh', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://vyapam.cgstate.gov.in/' },

  // Delhi
  { seriesName: 'DSSSB PGT 2026', baseExamDate: '2026-05-10', conductingBody: 'DSSSB', state: 'Delhi', category: ExamCategory.TEACHING, qualification: [Qualification.PG], vacancyCount: 850, link: 'https://dsssb.delhi.gov.in/' },
  { seriesName: 'IPU CET 2026', baseExamDate: '2026-04-28', conductingBody: 'GGSIPU', state: 'Delhi', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://ipu.ac.in/' },

  // Gujarat
  { seriesName: 'GUJCET 2026', baseExamDate: '2026-04-18', conductingBody: 'GSEB', state: 'Gujarat', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://gujcet.gseb.org/' },

  // Haryana
  { seriesName: 'HSTES Counselling 2025', baseExamDate: '2025-07-15', conductingBody: 'HSTES', state: 'Haryana', category: ExamCategory.COUNSELLING, qualification: [Qualification.TWELFTH], link: 'https://hstes.org.in/' },

  // Himachal Pradesh
  { seriesName: 'HPPSC HAS 2026', baseExamDate: '2026-06-14', conductingBody: 'HPPSC', state: 'Himachal Pradesh', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 24, link: 'http://www.hppsc.hp.gov.in/' },
  { seriesName: 'HPCET 2026', baseExamDate: '2026-05-14', conductingBody: 'HPTU', state: 'Himachal Pradesh', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://www.himtu.ac.in/' },

  // Jharkhand
  { seriesName: 'JPSC CSE 2026', baseExamDate: '2026-03-22', conductingBody: 'JPSC', state: 'Jharkhand', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 342, link: 'https://jpsc.gov.in/' },
  { seriesName: 'Jharkhand JCECE 2026', baseExamDate: '2026-04-25', conductingBody: 'JCECEB', state: 'Jharkhand', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://jceceb.jharkhand.gov.in/' },

  // Karnataka
  { seriesName: 'KCET 2026', baseExamDate: '2026-04-18', conductingBody: 'KEA', state: 'Karnataka', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://cetonline.karnataka.gov.in/kea/' },
  { seriesName: 'KEA NEET Counselling 2025', baseExamDate: '2025-08-05', conductingBody: 'KEA', state: 'Karnataka', category: ExamCategory.COUNSELLING, qualification: [Qualification.TWELFTH], link: 'https://cetonline.karnataka.gov.in/kea/' },

  // Kerala
  { seriesName: 'KEAM 2026', baseExamDate: '2026-05-20', conductingBody: 'CEE Kerala', state: 'Kerala', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://cee.kerala.gov.in/' },
  { seriesName: 'CEE Kerala Counselling 2025', baseExamDate: '2025-07-20', conductingBody: 'CEE Kerala', state: 'Kerala', category: ExamCategory.COUNSELLING, qualification: [Qualification.TWELFTH], link: 'https://cee.kerala.gov.in/' },

  // Madhya Pradesh
  { seriesName: 'MP PPT 2026', baseExamDate: '2026-06-15', conductingBody: 'MP ESB', state: 'Madhya Pradesh', category: ExamCategory.ACADEMIC, qualification: [Qualification.TENTH], link: 'https://esb.mp.gov.in/' },

  // Maharashtra
  { seriesName: 'MHT-CET 2026', baseExamDate: '2026-05-10', conductingBody: 'State CET Cell', state: 'Maharashtra', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://cetcell.mahacet.org/' },
  { seriesName: 'MAH MBA CET 2026', baseExamDate: '2026-03-14', conductingBody: 'State CET Cell', state: 'Maharashtra', category: ExamCategory.ACADEMIC, qualification: [Qualification.GRADUATE], link: 'https://cetcell.mahacet.org/' },

  // Odisha
  { seriesName: 'OJEE 2026', baseExamDate: '2026-05-08', conductingBody: 'OJEE Committee', state: 'Odisha', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://ojee.nic.in/' },

  // Punjab
  { seriesName: 'PPSC CCE 2026', baseExamDate: '2026-05-17', conductingBody: 'PPSC', state: 'Punjab', category: ExamCategory.STATE_PSC, qualification: [Qualification.GRADUATE], vacancyCount: 120, link: 'https://ppsc.gov.in/' },
  { seriesName: 'PU CET 2026', baseExamDate: '2026-04-26', conductingBody: 'Panjab University', state: 'Punjab', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://puchd.ac.in/' },

  // Rajasthan
  { seriesName: 'PTET Teacher Ed 2026', baseExamDate: '2026-06-05', conductingBody: 'VMOU Kota', state: 'Rajasthan', category: ExamCategory.TEACHING, qualification: [Qualification.GRADUATE], link: 'https://ptetvmou2026.org/' },

  // Tamil Nadu
  { seriesName: 'TNEA Counselling 2025', baseExamDate: '2025-07-01', conductingBody: 'DoTE Tamil Nadu', state: 'Tamil Nadu', category: ExamCategory.COUNSELLING, qualification: [Qualification.TWELFTH], link: 'https://www.tneaonline.org/' },

  // Telangana
  { seriesName: 'TS EAPCET 2026', baseExamDate: '2026-05-12', conductingBody: 'TSCHE', state: 'Telangana', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://eapcet.tsche.ac.in/' },

  // Uttar Pradesh
  { seriesName: 'UPTAC Counselling 2025', baseExamDate: '2025-07-15', conductingBody: 'AKTU', state: 'Uttar Pradesh', category: ExamCategory.COUNSELLING, qualification: [Qualification.TWELFTH], link: 'https://uptac.admissions.nic.in/' },
  { seriesName: 'UP B.Ed JEE 2026', baseExamDate: '2026-04-15', conductingBody: 'Bundelkhand University', state: 'Uttar Pradesh', category: ExamCategory.TEACHING, qualification: [Qualification.GRADUATE], link: 'https://bujhansi.ac.in/' },

  // West Bengal
  { seriesName: 'WBJEE 2026', baseExamDate: '2026-04-26', conductingBody: 'WBJEEB', state: 'West Bengal', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://wbjeeb.nic.in/' }
];

// --- PART 4: PUBLIC SECTOR UNDERTAKINGS (PSUs) ---
const PSU_CONFIGS: SeriesParam[] = [
  { seriesName: 'BARC OCES 2026', baseExamDate: '2026-03-22', conductingBody: 'BARC', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.GRADUATE], link: 'https://barconlineexam.com/' },
  { seriesName: 'ISRO ICRB 2026', baseExamDate: '2026-04-19', conductingBody: 'ISRO', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.GRADUATE], vacancyCount: 80, link: 'https://www.isro.gov.in/' },
  { seriesName: 'DRDO SET 2026', baseExamDate: '2026-05-17', conductingBody: 'DRDO RAC', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.GRADUATE], vacancyCount: 150, link: 'https://rac.gov.in/' },
  { seriesName: 'NTPC Exec Trainee 2026', baseExamDate: '2026-04-05', conductingBody: 'NTPC', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.GRADUATE], vacancyCount: 220, link: 'https://careers.ntpc.co.in/' },
  { seriesName: 'HAL MT 2026', baseExamDate: '2026-03-15', conductingBody: 'HAL', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.GRADUATE], vacancyCount: 100, link: 'https://hal-india.co.in/' },
  { seriesName: 'BEL PE 2026', baseExamDate: '2026-04-12', conductingBody: 'BEL', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.GRADUATE], vacancyCount: 150, link: 'https://bel-india.in/' },
  { seriesName: 'HPCL CBT 2026', baseExamDate: '2026-05-03', conductingBody: 'HPCL', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.GRADUATE], vacancyCount: 200, link: 'https://hindustanpetroleum.com/' },
  { seriesName: 'AAI ATC 2025', baseExamDate: '2025-12-15', conductingBody: 'AAI', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.GRADUATE], vacancyCount: 496, link: 'https://www.aai.aero/' }
];

// --- PART 5: STATUTORY LICENSING & REGULATORY EXAMS ---
const REGULATORY_CONFIGS: SeriesParam[] = [
  { seriesName: 'Patent Agent Exam 2026', baseExamDate: '2026-05-10', conductingBody: 'CGPDTM', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.GRADUATE], link: 'https://ipindia.gov.in/' },
  { seriesName: 'BEE NCE 2026', baseExamDate: '2026-06-14', conductingBody: 'BEE', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.GRADUATE], link: 'https://aipnpc.org/' },
  { seriesName: 'DGCA Pilot Exams 2026', baseExamDate: '2026-02-25', conductingBody: 'DGCA', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.TWELFTH], link: 'https://pariksha.dgca.gov.in/' },
  { seriesName: 'ASOC Amateur Radio 2026', baseExamDate: '2026-03-20', conductingBody: 'WPC Wing', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.TENTH], link: 'https://saralsanchar.gov.in/' },
  { seriesName: 'FSSAI Food Safety 2026', baseExamDate: '2026-04-18', conductingBody: 'FSSAI', state: 'Central', category: ExamCategory.HEALTH, qualification: [Qualification.GRADUATE], vacancyCount: 120, link: 'https://fssai.gov.in/' },
  { seriesName: 'AITT Trade Test 2026', baseExamDate: '2026-07-20', conductingBody: 'DGT', state: 'Central', category: ExamCategory.OTHER, qualification: [Qualification.ITI], link: 'https://ncvtmis.gov.in/' }
];

// --- PART 6: INDEPENDENT & DEEMED UNIVERSITY EXAMS ---
const DEEMED_UNI_CONFIGS: SeriesParam[] = [
  { seriesName: 'SRMJEEE 2026', baseExamDate: '2026-04-25', conductingBody: 'SRM Ist', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://www.srmist.edu.in/' },
  { seriesName: 'MET Manipal 2026', baseExamDate: '2026-04-19', conductingBody: 'MAHE', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://manipal.edu/' },
  { seriesName: 'KIITEE 2026', baseExamDate: '2026-04-20', conductingBody: 'KIIT', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://kiit.ac.in/' },
  { seriesName: 'AMU Entrance 2026', baseExamDate: '2026-05-25', conductingBody: 'AMU', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://amucontrollerexams.com/' },
  { seriesName: 'JMI Entrance 2026', baseExamDate: '2026-06-05', conductingBody: 'Jammi Millia Islamia', state: 'Central', category: ExamCategory.ACADEMIC, qualification: [Qualification.TWELFTH], link: 'https://jmicoe.in/' }
];

// Combine all configurations to flat array of fully generated milestone lifecycles
export const ADDITIONAL_STATE_AND_PORTAL_EVENTS: ExamEvent[] = [
  ...NATIONAL_ACADEMIC_CONFIGS.flatMap(createSeries),
  ...NATIONAL_RECRUITMENT_CONFIGS.flatMap(createSeries),
  ...STATE_MULTIPLIER_CONFIGS.flatMap(createSeries),
  ...PSU_CONFIGS.flatMap(createSeries),
  ...REGULATORY_CONFIGS.flatMap(createSeries),
  ...DEEMED_UNI_CONFIGS.flatMap(createSeries)
];
