
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";

/**
 * Helper to implement exponential backoff retry for API calls.
 */
async function fetchWithRetry<T>(
  fn: () => Promise<T>,
  retries: number = 2,
  delay: number = 1000
): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    if (retries > 0) {
      const errorMsg = error?.message || "";
      const isRetryable = errorMsg.includes("500") || errorMsg.includes("xhr") || errorMsg.includes("Rpc failed");
      
      if (isRetryable) {
        await new Promise(resolve => setTimeout(resolve, delay));
        return fetchWithRetry(fn, retries - 1, delay * 2);
      }
    }
    throw error;
  }
}

export const checkLatestExamUpdates = async (examName: string) => {
  const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) return { text: "API Key not configured.", links: [] };

  const ai = new GoogleGenAI({ apiKey });

  // Refined query to prioritize official domains strictly and enforce ISO date formatting
  const query = `Perform a comprehensive search for the "${examName}" 2025-2026 recruitment cycle schedule.

  STRICT OUTPUT REQUIREMENTS:
  1. Date Formatting: Extract dates for Notification, Application Start/End, Admit Card, and Exam.
     - You MUST convert all dates to 'YYYY-MM-DD' format.
     - Handling Vague Dates:
       * "First week of [Month]" -> "[YYYY]-[MM]-01 (Tentative)"
       * "Mid [Month]" -> "[YYYY]-[MM]-15 (Tentative)"
       * "Last week of [Month]" -> "[YYYY]-[MM]-25 (Tentative)"
       * "[Month] [Year]" -> "[YYYY]-[MM]-01 (Tentative)"
  2. Sources: Prioritize information from official .gov.in or .nic.in domains.
  3. Structure: Present the findings as a concise bulleted list.
  4. Fallback: If no official .gov.in/.nic.in source is found, explicitly state: "Note: No direct official government portal found for this specific query yet." at the beginning.`;

  try {
    const response: GenerateContentResponse = await fetchWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: query,
      config: {
        tools: [{ googleSearch: {} }],
      },
    }));

    const text = response.text || "No details found.";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    // Extract unique links
    const rawLinks = Array.from(new Set(
      chunks
        .map((c: any) => c.web?.uri)
        .filter((uri: any) => typeof uri === 'string')
    )) as string[];

    // Sort/Filter links to strictly prioritize government domains
    const officialLinks = rawLinks.filter(url => 
      url.toLowerCase().includes('.gov.in') || 
      url.toLowerCase().includes('.nic.in') ||
      url.toLowerCase().includes('upsc.gov') || 
      url.toLowerCase().includes('ssc.gov')
    );
    
    const otherLinks = rawLinks.filter(url => 
      !url.toLowerCase().includes('.gov.in') && 
      !url.toLowerCase().includes('.nic.in') &&
      !url.toLowerCase().includes('upsc.gov') && 
      !url.toLowerCase().includes('ssc.gov')
    );
    
    // Final link list: official first, then others (limit total to keep UI clean)
    const links = [...officialLinks, ...otherLinks].slice(0, 5);

    // If no official links were found, add a clear warning at the top if the model didn't already
    let refinedText = text;
    if (officialLinks.length === 0 && !text.includes("Note:")) {
      refinedText = "⚠️ No direct links from official government portals (.gov.in / .nic.in) were detected for this specific exam cycle yet. The following details are based on available news and educational sources. Please verify with official gazettes.\n\n" + text;
    }

    return { text: refinedText, links };
  } catch (error: any) {
    console.error("Gemini Search Error (Attempting Fallback):", error);
    
    try {
      const fallbackResponse: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Provide the latest known dates for "${examName}" (2025-2026). Convert all dates to YYYY-MM-DD format. If exact dates are unknown, estimate them as YYYY-MM-01 and mark as Tentative. Emphasize checking official .gov.in websites.`,
      });
      return { 
        text: (fallbackResponse.text || "") + "\n\n(Note: Live search results were unavailable. Always cross-check with official government notifications.)", 
        links: [] 
      };
    } catch (fallbackError) {
      console.error("Gemini Fallback Error:", fallbackError);
      return { 
        text: "Unable to retrieve live updates. We recommend checking the official recruitment portal of the conducting department directly.", 
        links: [] 
      };
    }
  }
};

export const askAssistant = async (query: string) => {
  const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) return "API Key not configured.";

  const ai = new GoogleGenAI({ apiKey });
  
  try {
    const response: GenerateContentResponse = await fetchWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash',
      contents: query,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: "You are 'SARCAL Assistant', an expert on Indian Government competitive exams and academic admissions. Use the Google Search tool to find the most recent and accurate dates, syllabus, and eligibility criteria. Prioritize official government sources (.gov.in, .nic.in). If information is from unofficial sources, state that clearly. Always advise users to verify critical dates with the official notification. Use professional Indian English.",
      }
    }));
    return response.text || "I'm sorry, I couldn't find an answer to that.";
  } catch (error) {
    console.error("Gemini Assistant Error:", error);
    return "I'm having trouble thinking right now. Please try again in a moment.";
  }
};

export const fetchRealTimeExamEvents = async () => {
  const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API Key is not configured in Secrets. Please configure GEMINI_API_KEY.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const query = `Perform an extremely comprehensive, exhaustive live search for the most recent official notifications, application deadlines, admit card releases, exam schedules, re-exams (such as the Re-NEET conducted on June 21, and other revised dates), results, job vacancies, and counselling schedules (both government and institute/private admissions like JoSAA, CSAB, MCC MBBS/PG, state-level technical and medical counselling, and private universities like BITS Pilani, VIT, SRM, etc.) for academic and recruitment cycles in India.

Identify 20 to 35 of the most critical current, upcoming, or recently conducted/revised event milestones that are active, recently announced, or scheduled.
Compile this live information and structure it exactly as a JSON array of event objects conforming to the provided schema.

You MUST actively scan and cover all of the following sectors and boards from the Indian Master Exam Directory:
1. UPSC & Central Civil Services: UPSC CSE (IAS, IPS, IFS, IRS), UPSC ESE, UPSC IFS, UPSC CMS, UPSC CAPF (AC), UPSC IES/ISS, UPSC CGGE, UPSC EPFO, UPSC CBI DSP.
2. Staff Selection Commission (SSC): SSC CGL, SSC CHSL, SSC MTS & Havaldar, SSC GD Constable, SSC CPO (SI), SSC JE, SSC JHT, SSC Stenographer, SSC Selection Post (Phase XII/etc.), and SSC Delhi Police (Constable/Head Constable).
3. Railway Recruitment Board (RRB): RRB NTPC, RRB Group D (Level 1), RRB ALP, RRB Technician, RRB JE, RRB SSE, RRB Paramedical, RPF SI, RPF Constable.
4. Banking & Financial Regulators: IBPS PO, IBPS Clerk, IBPS SO, IBPS RRB Officers/Office Assistant, SBI PO, SBI Clerk (Junior Associates), SBI SO, RBI Grade B, RBI Assistant, SEBI Grade A, NABARD Grade A, SIDBI, PFRDA, IRDAI Assistant Manager.
5. Insurance Sector: LIC AAO, LIC ADO, LIC Assistant, LIC HFL, NIACL AO, NIACL Assistant, NICL AO, OICL AO, UIIC AO/Assistant, GIC Assistant Manager.
6. Defence & Paramilitary: NDA & NA, CDS, AFCAT, Agniveer Vayu, Agniveer Army CEE, Agniveer Navy (SSR/MR), INET, Army TGC/JAG/MNS, Coast Guard (Navik GD & DB/Yantrik/Assistant Commandant), and Territorial Army.
7. Intelligence & Security: IB ACIO, IB Security Assistant / MTS, RAW Screening, NTRO Aviator/Technical Assistant.
8. Engineering, Architecture & Science Entrances: JEE Main, JEE Advanced, GATE, BITSAT, VITEEE, SRMJEEE, MET, KIITEE, MHT CET, KCET, COMEDK UGET, WBJEE, AP EAPCET, TS EAPCET, GUJCET, KEAM, NATA, IAT (IISERs), NEST (NISER), ISI Admission Test, CMI Entrance, IIT JAM, JEST, TIFR GS.
9. Medical, Dental & Allied Health: NEET-UG (including Re-NEET), NEET-PG, NEET-MDS, NEET-SS, INI-CET, INI-SS, FMGE, NExT, GPAT, NIPER JEE, AIIMS BSc Nursing, JIPMER Nursing.
10. Central & State Healthcare Recruitment: AIIMS NORCET, SGPGI Nursing Officer, UPSSSC Pharmacist, State NHM Exams.
11. Management & Business: CAT, XAT, SNAP, NMAT, CMAT, MAT, IIFT, TISSNET, MICAT, IBSAT, MAH MBA/MMS CET, KMAT, TANCET, IPMAT.
12. Law & Judicial Entrances: CLAT (UG & PG), AILET, LSAT-India, SLAT, MH CET Law, TS/AP LAWCET, AIBE, and State Judicial Services (UP PCS-J, Delhi Judicial, MP Civil Judge, Bihar Judicial).
13. University Admissions: CUET-UG, CUET-PG, PUBDET/PUMDET, CPGET.
14. Teaching & Educational Eligibility: UGC NET, CSIR NET, CTET, KVS PGT/TGT/PRT, NVS PGT/TGT, State TETs (UPTET, REET, MAHATET, etc.), State Teacher Recruitments (Bihar TRE, UP Super TET, DSSSB), and B.Ed Entrances.
15. State Public Service Commissions (The 28 PCS CCs): APPSC (Andhra), APSC (Assam), BPSC (Bihar), CGPSC (Chhattisgarh), GPSC (Gujarat), HPSC (Haryana), HPPSC (Himachal), JPSC (Jharkhand), KPSC (Karnataka), Kerala PSC, MPPSC (Madhya Pradesh), MPSC (Maharashtra), OPSC (Odisha), PPSC (Punjab), RPSC (Rajasthan), TNPSC (Tamil Nadu), TSPSC (Telangana), UPPSC (Uttar Pradesh UPPCS, RO/ARO), UKPSC (Uttarakhand), WBPSC (West Bengal).
16. Public Sector Undertakings (PSUs) & Technical Bodies: ISRO ICRB, DRDO RAC/SET, BARC OCES/DGFS, BARC Stipendiary Trainee, HAL MT, BEL PE, Coal India MT, AAI ATC, FCI, BIS Scientist B, Metro Rail Exams (DMRC, LMRC, etc.).
17. State Subordinate & Panchayat Boards: UPSSSC (UP PET, Lekhpal, VDO), RSMSSB (Patwari, LDC, CET), HSSC CET, DSSSB Grade II/IV, OSSSC (RI, Amin), State Police SI and Constable exams for all 28 states.
18. High Court & Parliamentary Administration: High Court Staff RO/ARO, Junior Judicial Assistant, Supreme Court JCA, Lok/Rajya Sabha Secretariat Exams.
19. Professional Accounting & Finance: CA Foundation/Inter/Final, CS CSEET/Executive/Professional, CMA, Actuarial ACET, banking JAIIB/CAIIB.
20. Design, Art, Fashion & Hospitality: NID DAT, UCEED, CEED, NIFT GAT/CAT, NCHMCT JEE, FTII JET, IIMC.
21. Boards & Talent Searches: CBSE Class 10/12, ICSE/ISC, state boards, NTSE, NMMS, Olympiads.

Guidelines for dates:
- Format all dates strictly as 'YYYY-MM-DD'.
- If dates are tentative or approximate (e.g. "early December 2025" or "mid 2026"), estimate the date (e.g., '2025-12-01' or '2026-06-15') and append " (Tentative)" to the examName.

Guidelines for IDs:
- Generate a unique, stable, lowercase string ID for each event based on the series name, year, and event type, e.g., 'upsc-cse-2026-ex' or 'ssc-cgl-2025-ld' or 'reneet-2024-ex'.`;

  try {
    const response = await fetchWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: query,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "A comprehensive list of real-time competitive exam and counselling events in India",
          items: {
            type: Type.OBJECT,
            properties: {
              id: { 
                type: Type.STRING, 
                description: "Unique string ID for the event, e.g. 'upsc-cse-2026-ex'" 
              },
              examName: { 
                type: Type.STRING, 
                description: "Human-readable name of the event milestone, e.g. 'UPSC CSE 2026 Notification' or 'Re-NEET 2026 Exam' or 'JoSAA Counselling 2026 Round 1'" 
              },
              conductingBody: { 
                type: Type.STRING, 
                description: "Conducting body abbreviation, e.g., UPSC, SSC, IBPS, NTA, MCC, JoSAA" 
              },
              state: { 
                type: Type.STRING, 
                description: "The specific state (e.g., 'Bihar', 'Uttar Pradesh', 'Maharashtra') or 'Central' if PAN India" 
              },
              category: { 
                type: Type.STRING, 
                description: "The category. MUST be exactly one of: SSC, UPSC, Railways, Banking, Defence, Teaching, State PSC, Police, Health/Technical, Board Exams, Govt Schemes, Academic & Admissions, Admissions Counselling, Other" 
              },
              eventType: { 
                type: Type.STRING, 
                description: "The event type. MUST be exactly one of: VACANCY_NOTIFICATION, FORM_OPEN, LAST_DATE, CORRECTION_WINDOW, ADMIT_CARD, EXAM_DATE, ANSWER_KEY, RESULT, COUNSELLING" 
              },
              date: { 
                type: Type.STRING, 
                description: "Strictly 'YYYY-MM-DD' formatted date" 
              },
              description: { 
                type: Type.STRING, 
                description: "A short description of eligibility, seat allocation, post details, vacancies, or latest circular summary" 
              },
              qualification: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "List of minimum qualifications. Each must be exactly one of: 5th, 8th, 10th, 12th, Graduate, ITI, Diploma, Post Graduate" 
              },
              link: { 
                type: Type.STRING, 
                description: "Official recruitment portal or admission board link (e.g. https://upsc.gov.in, https://mcc.nic.in, or https://josaa.nic.in)" 
              },
              vacancyCount: { 
                type: Type.INTEGER, 
                description: "The number of vacant positions, or intake seats, if known or declared" 
              },
              series: { 
                type: Type.STRING, 
                description: "The logical exam series name grouping these milestones, e.g., 'UPSC CSE 2026' or 'NEET UG 2026' or 'JoSAA 2026'" 
              }
            },
            required: ["id", "examName", "conductingBody", "state", "category", "eventType", "date", "qualification", "series"]
          }
        }
      }
    }));

    const text = response.text;
    if (!text) {
      throw new Error("Gemini returned empty response.");
    }

    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) {
        return parsed;
      }
      throw new Error("Parsed data is not an array");
    } catch (parseErr) {
      console.error("Failed to parse Gemini JSON:", text);
      throw new Error("Failed to parse the synchronized live exam data into a clean structure. Please try again.");
    }
  } catch (error: any) {
    console.error("Error in fetchRealTimeExamEvents:", error);
    throw error;
  }
};
