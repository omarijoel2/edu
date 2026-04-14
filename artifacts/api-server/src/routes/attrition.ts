import { Router } from "express";

const router = Router();

// ─────────────────────────────────────────────────────────────────────────────
// In-memory state
// ─────────────────────────────────────────────────────────────────────────────

interface EarlyWarning {
  id: string; schoolName: string; county: string; subcounty: string;
  nemisCode: string; warningType: string; riskScore: number;
  affectedLearners: number; recommendedAction: string; flaggedDate: string;
  status: string; acknowledgedBy?: string; acknowledgedAt?: string;
  actionTaken?: string; interventionType?: string; notes?: string;
}

const warningsStore: EarlyWarning[] = [
  { id: "ew-001", schoolName: "Lokichar Girls Primary", county: "Turkana", subcounty: "Turkana Central", nemisCode: "TRK/0022", warningType: "High Dropout Risk", riskScore: 94, affectedLearners: 320, recommendedAction: "Deploy social worker; coordinate with county ASAL support program", flaggedDate: "2024-02-01", status: "unacknowledged" },
  { id: "ew-002", schoolName: "Rhamu Mixed Primary", county: "Mandera", subcounty: "Mandera West", nemisCode: "MND/0031", warningType: "Persistent Low Transition", riskScore: 91, affectedLearners: 186, recommendedAction: "Investigate barriers; engage community leaders on education value", flaggedDate: "2024-02-03", status: "unacknowledged" },
  { id: "ew-003", schoolName: "Wajir Girls Secondary", county: "Wajir", subcounty: "Wajir East", nemisCode: "WJR/0019", warningType: "Gender Disparity Spike", riskScore: 88, affectedLearners: 142, recommendedAction: "Girls' bursary program referral; mentorship program activation", flaggedDate: "2024-02-05", status: "unacknowledged" },
  { id: "ew-004", schoolName: "Kibera Community School", county: "Nairobi", subcounty: "Langata", nemisCode: "NRB/0441", warningType: "Abnormal Dropout Rate", riskScore: 78, affectedLearners: 410, recommendedAction: "Livelihood impact assessment; re-engagement drive in community", flaggedDate: "2024-02-07", status: "acknowledged", acknowledgedBy: "County Education Officer", acknowledgedAt: "2024-02-08T10:22:00Z", actionTaken: "Community meeting convened; school feeding program reviewed", interventionType: "community-engagement" },
  { id: "ew-005", schoolName: "Msambweni Secondary", county: "Kwale", subcounty: "Msambweni", nemisCode: "KWL/0054", warningType: "Declining Cohort", riskScore: 72, affectedLearners: 95, recommendedAction: "Review school feeding program; identify economic barriers", flaggedDate: "2024-02-09", status: "unacknowledged" },
  { id: "ew-006", schoolName: "Hagadera Primary School", county: "Garissa", subcounty: "Dadaab", nemisCode: "GRS/0041", warningType: "High Dropout Risk", riskScore: 89, affectedLearners: 258, recommendedAction: "Humanitarian coordination; UNHCR liaison for refugee learner support", flaggedDate: "2024-02-10", status: "unacknowledged" },
  { id: "ew-007", schoolName: "Moyale Township Primary", county: "Marsabit", subcounty: "Moyale", nemisCode: "MRS/0018", warningType: "Irregular Transition Pattern", riskScore: 76, affectedLearners: 134, recommendedAction: "Cross-border learner tracking review; engage with Moyale South community", flaggedDate: "2024-02-11", status: "unacknowledged" },
  { id: "ew-008", schoolName: "Lamu Girls Primary", county: "Lamu", subcounty: "Lamu West", nemisCode: "LMU/0009", warningType: "Gender Disparity Spike", riskScore: 83, affectedLearners: 167, recommendedAction: "Girls' bursary; parental engagement sessions; review cultural barriers", flaggedDate: "2024-02-12", status: "unacknowledged" },
];

// ─────────────────────────────────────────────────────────────────────────────
// GET: Stats
// ─────────────────────────────────────────────────────────────────────────────

router.get("/stats", (_req, res) => {
  const unacknowledged = warningsStore.filter(w => w.status === "unacknowledged").length;
  res.json({
    nationalRetentionRate: 81.4,
    nationalDropoutRate: 18.6,
    atRiskLearners: 284700,
    schoolsFlagged: warningsStore.length,
    primaryToJssRate: 74.2,
    jssToSecondaryRate: 68.4,
    secondaryToTertiaryRate: 44.8,
    genderParityIndex: 0.94,
    lastUpdated: new Date().toISOString(),
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET: Cohorts
// ─────────────────────────────────────────────────────────────────────────────

router.get("/cohorts", (_req, res) => {
  res.json([
    { id: "coh-001", cohortYear: 2018, level: "Primary (Grade 1–8)", county: "National", startCount: 1284200, currentCount: 1089340, attritionRate: 15.2, transitionRate: 84.8 },
    { id: "coh-002", cohortYear: 2018, level: "Primary (Grade 1–8)", county: "Turkana", startCount: 41280, currentCount: 22940, attritionRate: 44.5, transitionRate: 55.6 },
    { id: "coh-003", cohortYear: 2018, level: "Primary (Grade 1–8)", county: "Mandera", startCount: 28410, currentCount: 16730, attritionRate: 41.1, transitionRate: 58.9 },
    { id: "coh-004", cohortYear: 2018, level: "Primary (Grade 1–8)", county: "Nairobi", startCount: 184200, currentCount: 171340, attritionRate: 7.0, transitionRate: 93.0 },
    { id: "coh-005", cohortYear: 2018, level: "Primary (Grade 1–8)", county: "Kiambu", startCount: 112400, currentCount: 107200, attritionRate: 4.6, transitionRate: 95.4 },
    { id: "coh-006", cohortYear: 2020, level: "Primary → JSS", county: "National", startCount: 1089340, currentCount: 809120, attritionRate: 25.7, transitionRate: 74.2 },
    { id: "coh-007", cohortYear: 2020, level: "Primary → JSS", county: "Nairobi", startCount: 171340, currentCount: 153000, attritionRate: 10.7, transitionRate: 89.3 },
    { id: "coh-008", cohortYear: 2020, level: "Primary → JSS", county: "Mandera", startCount: 16730, currentCount: 9300, attritionRate: 44.4, transitionRate: 55.6 },
    { id: "coh-009", cohortYear: 2020, level: "Primary → JSS", county: "Turkana", startCount: 22940, currentCount: 11960, attritionRate: 47.9, transitionRate: 52.1 },
    { id: "coh-010", cohortYear: 2021, level: "JSS → Secondary", county: "National", startCount: 809120, currentCount: 553440, attritionRate: 31.6, transitionRate: 68.4 },
    { id: "coh-011", cohortYear: 2021, level: "JSS → Secondary", county: "Nairobi", startCount: 153000, currentCount: 134800, attritionRate: 11.9, transitionRate: 88.1 },
    { id: "coh-012", cohortYear: 2021, level: "JSS → Secondary", county: "Garissa", startCount: 14200, currentCount: 6360, attritionRate: 55.2, transitionRate: 44.8 },
    { id: "coh-013", cohortYear: 2022, level: "Secondary → Tertiary", county: "National", startCount: 553440, currentCount: 247940, attritionRate: 55.2, transitionRate: 44.8 },
    { id: "coh-014", cohortYear: 2022, level: "Secondary → Tertiary", county: "Nyeri", startCount: 28400, currentCount: 20540, attritionRate: 27.7, transitionRate: 72.3 },
    { id: "coh-015", cohortYear: 2022, level: "Secondary → Tertiary", county: "Wajir", startCount: 4200, currentCount: 764, attritionRate: 81.8, transitionRate: 18.2 },
  ]);
});

// ─────────────────────────────────────────────────────────────────────────────
// GET: Attrition funnel
// ─────────────────────────────────────────────────────────────────────────────

router.get("/funnel", (_req, res) => {
  res.json([
    { stage: "Grade 1 Intake",       level: "Pre-Primary/Primary", count: 1284200, previousCount: null,    dropoutCount: 0,      dropoutRate: 0,    year: 2018 },
    { stage: "Grade 8 Completion",   level: "Primary",             count: 1089340, previousCount: 1284200, dropoutCount: 194860, dropoutRate: 15.2, year: 2026 },
    { stage: "JSS Enrolment",        level: "Junior Secondary",    count: 809120,  previousCount: 1089340, dropoutCount: 280220, dropoutRate: 25.7, year: 2026 },
    { stage: "JSS Completion",       level: "Junior Secondary",    count: 714340,  previousCount: 809120,  dropoutCount: 94780,  dropoutRate: 11.7, year: 2026 },
    { stage: "Secondary Enrolment",  level: "Senior Secondary",    count: 553440,  previousCount: 714340,  dropoutCount: 160900, dropoutRate: 22.5, year: 2026 },
    { stage: "KCSE Completion",      level: "Senior Secondary",    count: 412800,  previousCount: 553440,  dropoutCount: 140640, dropoutRate: 25.4, year: 2026 },
    { stage: "University/TVET",      level: "Tertiary",            count: 247940,  previousCount: 412800,  dropoutCount: 164860, dropoutRate: 39.9, year: 2026 },
  ]);
});

// ─────────────────────────────────────────────────────────────────────────────
// GET: Transition rates
// ─────────────────────────────────────────────────────────────────────────────

router.get("/transition-rates", (_req, res) => {
  res.json([
    { id: "tr-001", fromLevel: "Primary", toLevel: "JSS",       county: "National",    rate: 74.2, nationalAverage: 74.2, deviation: 0,     year: 2023 },
    { id: "tr-002", fromLevel: "Primary", toLevel: "JSS",       county: "Nairobi",     rate: 89.3, nationalAverage: 74.2, deviation: 15.1,  year: 2023 },
    { id: "tr-003", fromLevel: "Primary", toLevel: "JSS",       county: "Kiambu",      rate: 91.7, nationalAverage: 74.2, deviation: 17.5,  year: 2023 },
    { id: "tr-004", fromLevel: "Primary", toLevel: "JSS",       county: "Mombasa",     rate: 82.4, nationalAverage: 74.2, deviation: 8.2,   year: 2023 },
    { id: "tr-005", fromLevel: "Primary", toLevel: "JSS",       county: "Nakuru",      rate: 79.1, nationalAverage: 74.2, deviation: 4.9,   year: 2023 },
    { id: "tr-006", fromLevel: "Primary", toLevel: "JSS",       county: "Kisumu",      rate: 68.4, nationalAverage: 74.2, deviation: -5.8,  year: 2023 },
    { id: "tr-007", fromLevel: "Primary", toLevel: "JSS",       county: "Kwale",       rate: 61.2, nationalAverage: 74.2, deviation: -13.0, year: 2023 },
    { id: "tr-008", fromLevel: "Primary", toLevel: "JSS",       county: "Lamu",        rate: 58.7, nationalAverage: 74.2, deviation: -15.5, year: 2023 },
    { id: "tr-009", fromLevel: "Primary", toLevel: "JSS",       county: "Garissa",     rate: 55.8, nationalAverage: 74.2, deviation: -18.4, year: 2023 },
    { id: "tr-010", fromLevel: "Primary", toLevel: "JSS",       county: "Mandera",     rate: 55.6, nationalAverage: 74.2, deviation: -18.6, year: 2023 },
    { id: "tr-011", fromLevel: "Primary", toLevel: "JSS",       county: "Turkana",     rate: 52.1, nationalAverage: 74.2, deviation: -22.1, year: 2023 },
    { id: "tr-012", fromLevel: "Primary", toLevel: "JSS",       county: "Wajir",       rate: 48.4, nationalAverage: 74.2, deviation: -25.8, year: 2023 },
    { id: "tr-013", fromLevel: "JSS",     toLevel: "Secondary", county: "National",    rate: 68.4, nationalAverage: 68.4, deviation: 0,     year: 2023 },
    { id: "tr-014", fromLevel: "JSS",     toLevel: "Secondary", county: "Nairobi",     rate: 88.1, nationalAverage: 68.4, deviation: 19.7,  year: 2023 },
    { id: "tr-015", fromLevel: "JSS",     toLevel: "Secondary", county: "Kiambu",      rate: 86.4, nationalAverage: 68.4, deviation: 18.0,  year: 2023 },
    { id: "tr-016", fromLevel: "JSS",     toLevel: "Secondary", county: "Mombasa",     rate: 74.2, nationalAverage: 68.4, deviation: 5.8,   year: 2023 },
    { id: "tr-017", fromLevel: "JSS",     toLevel: "Secondary", county: "Kisumu",      rate: 62.1, nationalAverage: 68.4, deviation: -6.3,  year: 2023 },
    { id: "tr-018", fromLevel: "JSS",     toLevel: "Secondary", county: "Garissa",     rate: 44.8, nationalAverage: 68.4, deviation: -23.6, year: 2023 },
    { id: "tr-019", fromLevel: "JSS",     toLevel: "Secondary", county: "Wajir",       rate: 38.2, nationalAverage: 68.4, deviation: -30.2, year: 2023 },
    { id: "tr-020", fromLevel: "JSS",     toLevel: "Secondary", county: "Turkana",     rate: 34.6, nationalAverage: 68.4, deviation: -33.8, year: 2023 },
    { id: "tr-021", fromLevel: "Secondary","toLevel": "Tertiary", county: "National",  rate: 44.8, nationalAverage: 44.8, deviation: 0,     year: 2023 },
    { id: "tr-022", fromLevel: "Secondary","toLevel": "Tertiary", county: "Nyeri",     rate: 72.3, nationalAverage: 44.8, deviation: 27.5,  year: 2023 },
    { id: "tr-023", fromLevel: "Secondary","toLevel": "Tertiary", county: "Nairobi",   rate: 68.4, nationalAverage: 44.8, deviation: 23.6,  year: 2023 },
    { id: "tr-024", fromLevel: "Secondary","toLevel": "Tertiary", county: "Kiambu",    rate: 61.8, nationalAverage: 44.8, deviation: 17.0,  year: 2023 },
    { id: "tr-025", fromLevel: "Secondary","toLevel": "Tertiary", county: "Garissa",   rate: 22.4, nationalAverage: 44.8, deviation: -22.4, year: 2023 },
    { id: "tr-026", fromLevel: "Secondary","toLevel": "Tertiary", county: "Mandera",   rate: 14.8, nationalAverage: 44.8, deviation: -30.0, year: 2023 },
    { id: "tr-027", fromLevel: "Secondary","toLevel": "Tertiary", county: "Wajir",     rate: 18.2, nationalAverage: 44.8, deviation: -26.6, year: 2023 },
    { id: "tr-028", fromLevel: "Secondary","toLevel": "Tertiary", county: "Turkana",   rate: 12.1, nationalAverage: 44.8, deviation: -32.7, year: 2023 },
  ]);
});

// ─────────────────────────────────────────────────────────────────────────────
// GET: Hotspots
// ─────────────────────────────────────────────────────────────────────────────

router.get("/hotspots", (_req, res) => {
  res.json([
    { id: "hs-001", region: "Turkana North", county: "Turkana", attritionRate: 45.2, affectedLearners: 12400, primaryCause: "Pastoralist mobility & drought", riskLevel: "high", interventionsActive: 2 },
    { id: "hs-002", region: "Mandera East", county: "Mandera", attritionRate: 42.8, affectedLearners: 8700, primaryCause: "Early marriage (girls) & poverty", riskLevel: "high", interventionsActive: 1 },
    { id: "hs-003", region: "Wajir South", county: "Wajir", attritionRate: 38.6, affectedLearners: 6200, primaryCause: "Distance to school & insecurity", riskLevel: "high", interventionsActive: 0 },
    { id: "hs-004", region: "Garissa Town", county: "Garissa", attritionRate: 34.1, affectedLearners: 5800, primaryCause: "Economic hardship & displacement", riskLevel: "high", interventionsActive: 1 },
    { id: "hs-005", region: "Lamu West", county: "Lamu", attritionRate: 28.4, affectedLearners: 3100, primaryCause: "Low completion rates at JSS transition", riskLevel: "high", interventionsActive: 0 },
    { id: "hs-006", region: "Marsabit South", county: "Marsabit", attritionRate: 26.1, affectedLearners: 2840, primaryCause: "Nomadic lifestyle; low school relevance", riskLevel: "high", interventionsActive: 1 },
    { id: "hs-007", region: "Kisumu East", county: "Kisumu", attritionRate: 22.3, affectedLearners: 4200, primaryCause: "Teen pregnancy & child labor", riskLevel: "medium", interventionsActive: 2 },
    { id: "hs-008", region: "Kwale Coast", county: "Kwale", attritionRate: 19.8, affectedLearners: 3800, primaryCause: "Low family income & early marriage", riskLevel: "medium", interventionsActive: 1 },
    { id: "hs-009", region: "Isiolo North", county: "Isiolo", attritionRate: 17.2, affectedLearners: 2100, primaryCause: "Insecurity & cattle rustling", riskLevel: "medium", interventionsActive: 0 },
    { id: "hs-010", region: "Nakuru Town", county: "Nakuru", attritionRate: 12.4, affectedLearners: 2800, primaryCause: "Urban migration & informal settlement", riskLevel: "medium", interventionsActive: 3 },
    { id: "hs-011", region: "Mombasa South", county: "Mombasa", attritionRate: 10.8, affectedLearners: 3600, primaryCause: "Port economy attraction; school irrelevance", riskLevel: "low", interventionsActive: 2 },
    { id: "hs-012", region: "Eldoret North", county: "Uasin Gishu", attritionRate: 8.4, affectedLearners: 1400, primaryCause: "Sports academies competing with schools", riskLevel: "low", interventionsActive: 0 },
  ]);
});

// ─────────────────────────────────────────────────────────────────────────────
// GET: Early warnings
// ─────────────────────────────────────────────────────────────────────────────

router.get("/early-warnings", (_req, res) => {
  res.json([...warningsStore]);
});

// ─────────────────────────────────────────────────────────────────────────────
// GET: Gender breakdown
// ─────────────────────────────────────────────────────────────────────────────

router.get("/gender-breakdown", (_req, res) => {
  res.json([
    { id: "gb-001", level: "Primary", county: "National", maleCount: 3984120, femaleCount: 3805000, maleAttritionRate: 12.4, femaleAttritionRate: 18.1, gpi: 0.95, year: 2023 },
    { id: "gb-002", level: "Primary", county: "Turkana", maleCount: 41200, femaleCount: 35100, maleAttritionRate: 38.2, femaleAttritionRate: 54.7, gpi: 0.85, year: 2023 },
    { id: "gb-003", level: "Primary", county: "Mandera", maleCount: 34800, femaleCount: 27400, maleAttritionRate: 34.1, femaleAttritionRate: 51.6, gpi: 0.79, year: 2023 },
    { id: "gb-004", level: "Primary", county: "Wajir", maleCount: 28900, femaleCount: 22100, maleAttritionRate: 31.8, femaleAttritionRate: 47.2, gpi: 0.76, year: 2023 },
    { id: "gb-005", level: "Primary", county: "Nairobi", maleCount: 392000, femaleCount: 388400, maleAttritionRate: 6.8, femaleAttritionRate: 7.2, gpi: 0.99, year: 2023 },
    { id: "gb-006", level: "Primary", county: "Kiambu", maleCount: 228400, femaleCount: 226100, maleAttritionRate: 3.9, femaleAttritionRate: 5.1, gpi: 0.99, year: 2023 },
    { id: "gb-007", level: "JSS", county: "National", maleCount: 428400, femaleCount: 380720, maleAttritionRate: 28.4, femaleAttritionRate: 35.8, gpi: 0.89, year: 2023 },
    { id: "gb-008", level: "JSS", county: "Garissa", maleCount: 8200, femaleCount: 5940, maleAttritionRate: 48.2, femaleAttritionRate: 63.4, gpi: 0.72, year: 2023 },
    { id: "gb-009", level: "JSS", county: "Nairobi", maleCount: 72400, femaleCount: 71200, maleAttritionRate: 10.2, femaleAttritionRate: 13.8, gpi: 0.98, year: 2023 },
    { id: "gb-010", level: "Secondary", county: "National", maleCount: 298200, femaleCount: 255240, maleAttritionRate: 22.4, femaleAttritionRate: 31.6, gpi: 0.86, year: 2023 },
    { id: "gb-011", level: "Secondary", county: "Turkana", maleCount: 3800, femaleCount: 2100, maleAttritionRate: 62.1, femaleAttritionRate: 78.4, gpi: 0.55, year: 2023 },
    { id: "gb-012", level: "Secondary", county: "Lamu", maleCount: 4200, femaleCount: 2840, maleAttritionRate: 24.8, femaleAttritionRate: 41.2, gpi: 0.68, year: 2023 },
    { id: "gb-013", level: "Tertiary", county: "National", maleCount: 148240, femaleCount: 99700, maleAttritionRate: 38.4, femaleAttritionRate: 51.2, gpi: 0.67, year: 2023 },
  ]);
});

// ─────────────────────────────────────────────────────────────────────────────
// GET: School risk scores
// ─────────────────────────────────────────────────────────────────────────────

router.get("/school-risk", (_req, res) => {
  res.json([
    { id: "sr-001", schoolName: "Lokichar Girls Primary", nemisCode: "TRK/0022", county: "Turkana", subcounty: "Turkana Central", schoolType: "Public", level: "Primary", riskScore: 94, riskTier: "critical", attritionRate: 54.7, enrollmentTrend: "declining", genderRisk: "high", interventionStatus: "pending", primaryRiskFactor: "High female dropout, pastoralist movement" },
    { id: "sr-002", schoolName: "Rhamu Mixed Primary", nemisCode: "MND/0031", county: "Mandera", subcounty: "Mandera West", schoolType: "Public", level: "Primary", riskScore: 91, riskTier: "critical", attritionRate: 51.6, enrollmentTrend: "declining", genderRisk: "high", interventionStatus: "pending", primaryRiskFactor: "Early marriage, economic hardship" },
    { id: "sr-003", schoolName: "Hagadera Primary School", nemisCode: "GRS/0041", county: "Garissa", subcounty: "Dadaab", schoolType: "Public", level: "Primary", riskScore: 89, riskTier: "critical", attritionRate: 48.6, enrollmentTrend: "unstable", genderRisk: "high", interventionStatus: "pending", primaryRiskFactor: "Refugee camp instability, displacement" },
    { id: "sr-004", schoolName: "Wajir Girls Secondary", nemisCode: "WJR/0019", county: "Wajir", subcounty: "Wajir East", schoolType: "Public", level: "Secondary", riskScore: 88, riskTier: "critical", attritionRate: 47.2, enrollmentTrend: "declining", genderRisk: "high", interventionStatus: "in-progress", primaryRiskFactor: "Gender disparity; early marriage" },
    { id: "sr-005", schoolName: "Lamu Girls Primary", nemisCode: "LMU/0009", county: "Lamu", subcounty: "Lamu West", schoolType: "Public", level: "Primary", riskScore: 83, riskTier: "high", attritionRate: 41.2, enrollmentTrend: "declining", genderRisk: "high", interventionStatus: "pending", primaryRiskFactor: "Cultural barriers, low family income" },
    { id: "sr-006", schoolName: "Kibera Community School", nemisCode: "NRB/0441", county: "Nairobi", subcounty: "Langata", schoolType: "Public", level: "Primary", riskScore: 78, riskTier: "high", attritionRate: 31.4, enrollmentTrend: "unstable", genderRisk: "medium", interventionStatus: "acknowledged", primaryRiskFactor: "Urban poverty, child labor" },
    { id: "sr-007", schoolName: "Msambweni Secondary", nemisCode: "KWL/0054", county: "Kwale", subcounty: "Msambweni", schoolType: "Public", level: "Secondary", riskScore: 72, riskTier: "high", attritionRate: 28.6, enrollmentTrend: "stable", genderRisk: "medium", interventionStatus: "pending", primaryRiskFactor: "Low family income, teacher shortage" },
    { id: "sr-008", schoolName: "Moyale Township Primary", nemisCode: "MRS/0018", county: "Marsabit", subcounty: "Moyale", schoolType: "Public", level: "Primary", riskScore: 76, riskTier: "high", attritionRate: 34.1, enrollmentTrend: "declining", genderRisk: "medium", interventionStatus: "pending", primaryRiskFactor: "Cross-border movement, nomadic lifestyle" },
    { id: "sr-009", schoolName: "Kisumu Lakeside Primary", nemisCode: "KSM/0088", county: "Kisumu", subcounty: "Kisumu East", schoolType: "Public", level: "Primary", riskScore: 62, riskTier: "medium", attritionRate: 22.3, enrollmentTrend: "stable", genderRisk: "medium", interventionStatus: "active", primaryRiskFactor: "Teen pregnancy, fishing economy" },
    { id: "sr-010", schoolName: "Nakuru DEB Primary", nemisCode: "NKR/0212", county: "Nakuru", subcounty: "Nakuru West", schoolType: "Public", level: "Primary", riskScore: 48, riskTier: "medium", attritionRate: 14.8, enrollmentTrend: "improving", genderRisk: "low", interventionStatus: "active", primaryRiskFactor: "Urban migration, informal settlement" },
    { id: "sr-011", schoolName: "Eldoret North Primary", nemisCode: "UGI/0067", county: "Uasin Gishu", subcounty: "Eldoret North", schoolType: "Public", level: "Primary", riskScore: 34, riskTier: "low", attritionRate: 8.4, enrollmentTrend: "stable", genderRisk: "low", interventionStatus: "none", primaryRiskFactor: "Sports talent migration" },
    { id: "sr-012", schoolName: "Westlands Academy", nemisCode: "NRB/1042", county: "Nairobi", subcounty: "Westlands", schoolType: "Private", level: "Primary", riskScore: 12, riskTier: "low", attritionRate: 2.1, enrollmentTrend: "improving", genderRisk: "low", interventionStatus: "none", primaryRiskFactor: "None significant" },
  ]);
});

// ─────────────────────────────────────────────────────────────────────────────
// GET: Attrition trend
// ─────────────────────────────────────────────────────────────────────────────

router.get("/trend", (_req, res) => {
  res.json([
    { year: 2019, primaryRetention: 78.2, jssRetention: 62.1, secondaryRetention: 58.4, nationalAttritionRate: 22.8, atRiskLearners: 342100 },
    { year: 2020, primaryRetention: 76.8, jssRetention: 60.4, secondaryRetention: 56.8, nationalAttritionRate: 23.9, atRiskLearners: 361400 },
    { year: 2021, primaryRetention: 79.4, jssRetention: 63.2, secondaryRetention: 61.2, nationalAttritionRate: 21.4, atRiskLearners: 318200 },
    { year: 2022, primaryRetention: 81.2, jssRetention: 65.8, secondaryRetention: 63.4, nationalAttritionRate: 20.1, atRiskLearners: 302400 },
    { year: 2023, primaryRetention: 82.4, jssRetention: 67.2, secondaryRetention: 65.8, nationalAttritionRate: 18.8, atRiskLearners: 291200 },
    { year: 2024, primaryRetention: 84.8, jssRetention: 68.4, secondaryRetention: 67.1, nationalAttritionRate: 18.6, atRiskLearners: 284700 },
  ]);
});

// ─────────────────────────────────────────────────────────────────────────────
// PATCH: Acknowledge early warning
// ─────────────────────────────────────────────────────────────────────────────

router.patch("/early-warnings/:id/acknowledge", (req, res) => {
  const { id } = req.params;
  const { actionTaken, acknowledgedBy, interventionType, notes } = req.body;

  if (!actionTaken || !interventionType) {
    return res.status(400).json({ error: "actionTaken and interventionType are required" });
  }

  const idx = warningsStore.findIndex(w => w.id === id);
  if (idx === -1) return res.status(404).json({ error: "Warning not found" });

  warningsStore[idx] = {
    ...warningsStore[idx],
    status: "acknowledged",
    acknowledgedBy: acknowledgedBy || "Principal Secretary",
    acknowledgedAt: new Date().toISOString(),
    actionTaken,
    interventionType,
    notes,
  };

  return res.json(warningsStore[idx]);
});

export default router;
