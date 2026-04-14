import { Router } from "express";

const router = Router();

// ─── Ghost Schools ────────────────────────────────────────────────────────────
const ghostSchools = [
  {
    id: "gs-001", schoolName: "Msambweni Model Primary", county: "Kwale", subcounty: "Msambweni",
    nemisCode: "14203001", riskScore: 96, riskLevel: "high",
    rulesTriggered: ["RULE-001", "RULE-003", "RULE-005"],
    flaggedReasons: ["Zero verified teacher presence", "No exam participation 2022–2023", "Capitation received continuously for 24 months"],
    reportedEnrollment: 842, verifiedTeachers: 0, verifiedLearners: 0,
    fundingReceived: 2300000, financialExposure: 2300000,
    gpsVerified: false, registryMatch: false, lastActivitySignal: null,
    enrollmentTrend: "stable_high", status: "Under Investigation",
    detectedDate: "2024-10-14", assignedTo: "Audit Team Alpha",
    activitySignals: { tscTeachers: 0, examParticipants2023: 0, capitation2024: true, gpsCoord: false, registryListed: false },
  },
  {
    id: "gs-002", schoolName: "Takaba Community Secondary", county: "Mandera", subcounty: "Mandera West",
    nemisCode: "26108021", riskScore: 93, riskLevel: "high",
    rulesTriggered: ["RULE-002", "RULE-004", "RULE-005"],
    flaggedReasons: ["Enrollment spike >300% in 6 months", "No TSC teacher records", "No GPS-verified school location"],
    reportedEnrollment: 1240, verifiedTeachers: 0, verifiedLearners: 38,
    fundingReceived: 4100000, financialExposure: 4100000,
    gpsVerified: false, registryMatch: false, lastActivitySignal: null,
    enrollmentTrend: "sudden_spike",  status: "Flagged",
    detectedDate: "2024-11-02", assignedTo: null,
    activitySignals: { tscTeachers: 0, examParticipants2023: 12, capitation2024: true, gpsCoord: false, registryListed: false },
  },
  {
    id: "gs-003", schoolName: "Lokichoggio Girls Secondary", county: "Turkana", subcounty: "Turkana West",
    nemisCode: "24307008", riskScore: 91, riskLevel: "high",
    rulesTriggered: ["RULE-001", "RULE-003"],
    flaggedReasons: ["Capitation without activity signals", "1 teacher listed for 800 learners", "No exam participation"],
    reportedEnrollment: 800, verifiedTeachers: 1, verifiedLearners: 62,
    fundingReceived: 2640000, financialExposure: 2600000,
    gpsVerified: true, registryMatch: true, lastActivitySignal: "2022-11-01",
    enrollmentTrend: "inflated_static", status: "Field Verification",
    detectedDate: "2024-09-18", assignedTo: "Audit Team Beta",
    activitySignals: { tscTeachers: 1, examParticipants2023: 0, capitation2024: true, gpsCoord: true, registryListed: true },
  },
  {
    id: "gs-004", schoolName: "Habaswein JSS", county: "Wajir", subcounty: "Wajir East",
    nemisCode: "25601014", riskScore: 88, riskLevel: "high",
    rulesTriggered: ["RULE-002", "RULE-004"],
    flaggedReasons: ["Sudden creation + rapid enrollment spike", "No school registry match at registration"],
    reportedEnrollment: 620, verifiedTeachers: 2, verifiedLearners: 118,
    fundingReceived: 1860000, financialExposure: 1800000,
    gpsVerified: true, registryMatch: false, lastActivitySignal: "2024-03-10",
    enrollmentTrend: "sudden_spike", status: "Under Investigation",
    detectedDate: "2024-08-04", assignedTo: "Audit Team Alpha",
    activitySignals: { tscTeachers: 2, examParticipants2023: 44, capitation2024: true, gpsCoord: true, registryListed: false },
  },
  {
    id: "gs-005", schoolName: "Langata North Primary", county: "Nairobi", subcounty: "Langata",
    nemisCode: "30414052", riskScore: 74, riskLevel: "medium",
    rulesTriggered: ["RULE-003", "RULE-006"],
    flaggedReasons: ["Enrollment vs teacher ratio mismatch", "Capitation 45% above entitlement"],
    reportedEnrollment: 1840, verifiedTeachers: 4, verifiedLearners: 1240,
    fundingReceived: 6072000, financialExposure: 1870000,
    gpsVerified: true, registryMatch: true, lastActivitySignal: "2024-10-01",
    enrollmentTrend: "gradual_inflation", status: "Flagged",
    detectedDate: "2024-10-28", assignedTo: null,
    activitySignals: { tscTeachers: 4, examParticipants2023: 810, capitation2024: true, gpsCoord: true, registryListed: true },
  },
  {
    id: "gs-006", schoolName: "Isiolo Township Mixed Secondary", county: "Isiolo", subcounty: "Isiolo North",
    nemisCode: "17201004", riskScore: 71, riskLevel: "medium",
    rulesTriggered: ["RULE-007"],
    flaggedReasons: ["Inconsistent enrollment data — NEMIS vs registry variance >40%"],
    reportedEnrollment: 620, verifiedTeachers: 8, verifiedLearners: 440,
    fundingReceived: 2046000, financialExposure: 620000,
    gpsVerified: true, registryMatch: true, lastActivitySignal: "2024-09-12",
    enrollmentTrend: "data_inconsistency", status: "Under Review",
    detectedDate: "2024-11-01", assignedTo: "Audit Team Gamma",
    activitySignals: { tscTeachers: 8, examParticipants2023: 380, capitation2024: true, gpsCoord: true, registryListed: true },
  },
  {
    id: "gs-007", schoolName: "Naivasha Mixed Primary", county: "Nakuru", subcounty: "Naivasha",
    nemisCode: "32601018", riskScore: 45, riskLevel: "medium",
    rulesTriggered: ["RULE-007"],
    flaggedReasons: ["Minor data inconsistency — flagged for routine check"],
    reportedEnrollment: 980, verifiedTeachers: 18, verifiedLearners: 920,
    fundingReceived: 3234000, financialExposure: 180000,
    gpsVerified: true, registryMatch: true, lastActivitySignal: "2024-11-14",
    enrollmentTrend: "stable_normal", status: "Reviewed",
    detectedDate: "2024-10-05", assignedTo: "Audit Team Gamma",
    activitySignals: { tscTeachers: 18, examParticipants2023: 810, capitation2024: true, gpsCoord: true, registryListed: true },
  },
  {
    id: "gs-008", schoolName: "Dadaab Secondary School", county: "Garissa", subcounty: "Dadaab",
    nemisCode: "16804009", riskScore: 84, riskLevel: "high",
    rulesTriggered: ["RULE-001", "RULE-004"],
    flaggedReasons: ["Zero exam participation 2021–2024", "Capitation uninterrupted", "TSC deployment: 0"],
    reportedEnrollment: 540, verifiedTeachers: 0, verifiedLearners: 0,
    fundingReceived: 1782000, financialExposure: 1782000,
    gpsVerified: false, registryMatch: true, lastActivitySignal: null,
    enrollmentTrend: "stable_high", status: "Escalated",
    detectedDate: "2024-07-22", assignedTo: "Director Audit",
    activitySignals: { tscTeachers: 0, examParticipants2023: 0, capitation2024: true, gpsCoord: false, registryListed: true },
  },
];

// ─── Ghost Learners ───────────────────────────────────────────────────────────
const ghostLearners = [
  { id: "gl-001", referenceId: "NMS-2024-0091284", school: "Takaba Community Secondary", county: "Mandera", detectionMethod: "Batch profile creation pattern", detectionRule: "RULE-008", confidenceScore: 97.8, financialImpact: 18200, status: "Confirmed", duplicateCount: 0, detectedDate: "2024-11-02" },
  { id: "gl-002", referenceId: "NMS-2024-0091285", school: "Takaba Community Secondary", county: "Mandera", detectionMethod: "Batch profile creation pattern", detectionRule: "RULE-008", confidenceScore: 97.8, financialImpact: 18200, status: "Confirmed", duplicateCount: 0, detectedDate: "2024-11-02" },
  { id: "gl-003", referenceId: "NMS-2024-0091286", school: "Takaba Community Secondary", county: "Mandera", detectionMethod: "Identical attributes cluster — 47 records share DOB+gender+ward", detectionRule: "RULE-009", confidenceScore: 96.1, financialImpact: 18200, status: "Confirmed", duplicateCount: 46, detectedDate: "2024-11-02" },
  { id: "gl-004", referenceId: "NMS-2023-1147823", school: "Lokichar Primary", county: "Turkana", detectionMethod: "Cross-school duplicate match — same name+DOB at 2 institutions", detectionRule: "RULE-010", confidenceScore: 94.3, financialImpact: 12800, status: "Under Review", duplicateCount: 1, detectedDate: "2024-09-14" },
  { id: "gl-005", referenceId: "NMS-2023-0984521", school: "Msambweni Model Primary", county: "Kwale", detectionMethod: "No assessment participation + zero verified teacher for 24 months", detectionRule: "RULE-001", confidenceScore: 98.2, financialImpact: 15600, status: "Confirmed", duplicateCount: 0, detectedDate: "2024-10-14" },
  { id: "gl-006", referenceId: "NMS-2024-0234891", school: "Langata North Primary", county: "Nairobi", detectionMethod: "Enrollment-funding anomaly — funding for 600 above verified head count", detectionRule: "RULE-006", confidenceScore: 71.4, financialImpact: 9800, status: "Potential", duplicateCount: 0, detectedDate: "2024-10-28" },
  { id: "gl-007", referenceId: "NMS-2024-0567234", school: "Habaswein JSS", county: "Wajir", detectionMethod: "Cross-school duplicate match — enrollment transferred but not deregistered", detectionRule: "RULE-010", confidenceScore: 88.9, financialImpact: 12400, status: "Under Review", duplicateCount: 1, detectedDate: "2024-08-04" },
  { id: "gl-008", referenceId: "NMS-2024-0812044", school: "Dadaab Secondary School", county: "Garissa", detectionMethod: "Synthetic profile batch — sequential ID range with identical guardian records", detectionRule: "RULE-009", confidenceScore: 99.1, financialImpact: 21600, status: "Confirmed", duplicateCount: 539, detectedDate: "2024-07-22" },
  { id: "gl-009", referenceId: "NMS-2023-0445881", school: "Lokichoggio Girls Secondary", county: "Turkana", detectionMethod: "Zero activity + mass enrollment — no exam, no attendance record", detectionRule: "RULE-003", confidenceScore: 95.4, financialImpact: 16800, status: "Potential", duplicateCount: 0, detectedDate: "2024-09-18" },
  { id: "gl-010", referenceId: "NMS-2024-0349012", school: "Isiolo Township Mixed Secondary", county: "Isiolo", detectionMethod: "NEMIS vs registry variance — learner count 44% above registry", detectionRule: "RULE-007", confidenceScore: 62.8, financialImpact: 6400, status: "Potential", duplicateCount: 0, detectedDate: "2024-11-01" },
];

// ─── Funding Anomalies ────────────────────────────────────────────────────────
const fundingAnomalies = [
  { id: "fa-001", institution: "Msambweni Model Primary", county: "Kwale", nemisCode: "14203001", reportedLearners: 842, verifiedLearners: 0, fundingDisbursed: 2300000, entitlement: 0, overpayment: 2300000, overpaymentPct: 100, anomalyType: "full_ghost", severity: "critical", status: "blocked", disbursements: [{ period: "Q1 2024", amount: 575000 }, { period: "Q2 2024", amount: 575000 }, { period: "Q3 2024", amount: 575000 }, { period: "Q4 2024", amount: 575000 }] },
  { id: "fa-002", institution: "Takaba Community Secondary", county: "Mandera", nemisCode: "26108021", reportedLearners: 1240, verifiedLearners: 38, fundingDisbursed: 4100000, entitlement: 125400, overpayment: 3974600, overpaymentPct: 96.9, anomalyType: "severe_inflation", severity: "critical", status: "blocked", disbursements: [{ period: "Q1 2024", amount: 1025000 }, { period: "Q2 2024", amount: 1025000 }, { period: "Q3 2024", amount: 1025000 }, { period: "Q4 2024", amount: 1025000 }] },
  { id: "fa-003", institution: "Dadaab Secondary School", county: "Garissa", nemisCode: "16804009", reportedLearners: 540, verifiedLearners: 0, fundingDisbursed: 1782000, entitlement: 0, overpayment: 1782000, overpaymentPct: 100, anomalyType: "full_ghost", severity: "critical", status: "blocked", disbursements: [{ period: "Q1 2024", amount: 445500 }, { period: "Q2 2024", amount: 445500 }, { period: "Q3 2024", amount: 445500 }, { period: "Q4 2024", amount: 445500 }] },
  { id: "fa-004", institution: "Lokichoggio Girls Secondary", county: "Turkana", nemisCode: "24307008", reportedLearners: 800, verifiedLearners: 62, fundingDisbursed: 2640000, entitlement: 204600, overpayment: 2435400, overpaymentPct: 92.2, anomalyType: "severe_inflation", severity: "critical", status: "under_review", disbursements: [{ period: "Q1 2024", amount: 660000 }, { period: "Q2 2024", amount: 660000 }, { period: "Q3 2024", amount: 660000 }, { period: "Q4 2024", amount: 660000 }] },
  { id: "fa-005", institution: "Langata North Primary", county: "Nairobi", nemisCode: "30414052", reportedLearners: 1840, verifiedLearners: 1240, fundingDisbursed: 6072000, entitlement: 4092000, overpayment: 1980000, overpaymentPct: 32.6, anomalyType: "moderate_inflation", severity: "high", status: "under_review", disbursements: [{ period: "Q1 2024", amount: 1518000 }, { period: "Q2 2024", amount: 1518000 }, { period: "Q3 2024", amount: 1518000 }, { period: "Q4 2024", amount: 1518000 }] },
  { id: "fa-006", institution: "Isiolo Township Mixed Secondary", county: "Isiolo", nemisCode: "17201004", reportedLearners: 620, verifiedLearners: 440, fundingDisbursed: 2046000, entitlement: 1452000, overpayment: 594000, overpaymentPct: 29.0, anomalyType: "moderate_inflation", severity: "medium", status: "flagged", disbursements: [{ period: "Q1 2024", amount: 511500 }, { period: "Q2 2024", amount: 511500 }, { period: "Q3 2024", amount: 511500 }, { period: "Q4 2024", amount: 511500 }] },
  { id: "fa-007", institution: "Habaswein JSS", county: "Wajir", nemisCode: "25601014", reportedLearners: 620, verifiedLearners: 118, fundingDisbursed: 1860000, entitlement: 354000, overpayment: 1506000, overpaymentPct: 80.9, anomalyType: "severe_inflation", severity: "critical", status: "under_review", disbursements: [{ period: "Q1 2024", amount: 465000 }, { period: "Q2 2024", amount: 465000 }, { period: "Q3 2024", amount: 465000 }, { period: "Q4 2024", amount: 465000 }] },
];

// ─── Risk Scores ──────────────────────────────────────────────────────────────
const riskScores = [
  { id: "rs-001", institution: "Msambweni Model Primary", county: "Kwale", nemisCode: "14203001", compositeScore: 96, riskLevel: "high", enrollmentRisk: 99, fundingRisk: 100, activityRisk: 100, teacherRisk: 100, registryRisk: 95, trendRisk: 82, rulesTriggered: 3, financialExposure: 2300000, lastUpdated: "2024-11-14" },
  { id: "rs-002", institution: "Takaba Community Secondary", county: "Mandera", nemisCode: "26108021", compositeScore: 93, riskLevel: "high", enrollmentRisk: 98, fundingRisk: 97, activityRisk: 95, teacherRisk: 100, registryRisk: 100, trendRisk: 94, rulesTriggered: 3, financialExposure: 4100000, lastUpdated: "2024-11-14" },
  { id: "rs-003", institution: "Dadaab Secondary School", county: "Garissa", nemisCode: "16804009", compositeScore: 84, riskLevel: "high", enrollmentRisk: 90, fundingRisk: 100, activityRisk: 100, teacherRisk: 100, registryRisk: 80, trendRisk: 72, rulesTriggered: 2, financialExposure: 1782000, lastUpdated: "2024-11-14" },
  { id: "rs-004", institution: "Lokichoggio Girls Secondary", county: "Turkana", nemisCode: "24307008", compositeScore: 91, riskLevel: "high", enrollmentRisk: 92, fundingRisk: 92, activityRisk: 88, teacherRisk: 96, registryRisk: 78, trendRisk: 84, rulesTriggered: 2, financialExposure: 2600000, lastUpdated: "2024-11-14" },
  { id: "rs-005", institution: "Habaswein JSS", county: "Wajir", nemisCode: "25601014", compositeScore: 88, riskLevel: "high", enrollmentRisk: 94, fundingRisk: 81, activityRisk: 72, teacherRisk: 88, registryRisk: 90, trendRisk: 88, rulesTriggered: 2, financialExposure: 1800000, lastUpdated: "2024-11-14" },
  { id: "rs-006", institution: "Langata North Primary", county: "Nairobi", nemisCode: "30414052", compositeScore: 74, riskLevel: "medium", enrollmentRisk: 78, fundingRisk: 72, activityRisk: 60, teacherRisk: 85, registryRisk: 50, trendRisk: 68, rulesTriggered: 2, financialExposure: 1870000, lastUpdated: "2024-11-14" },
  { id: "rs-007", institution: "Isiolo Township Mixed Secondary", county: "Isiolo", nemisCode: "17201004", compositeScore: 71, riskLevel: "medium", enrollmentRisk: 72, fundingRisk: 62, activityRisk: 55, teacherRisk: 48, registryRisk: 60, trendRisk: 64, rulesTriggered: 1, financialExposure: 620000, lastUpdated: "2024-11-14" },
  { id: "rs-008", institution: "Naivasha Mixed Primary", county: "Nakuru", nemisCode: "32601018", compositeScore: 45, riskLevel: "medium", enrollmentRisk: 40, fundingRisk: 38, activityRisk: 30, teacherRisk: 22, registryRisk: 28, trendRisk: 42, rulesTriggered: 1, financialExposure: 180000, lastUpdated: "2024-11-14" },
];

// ─── Detection Rules ──────────────────────────────────────────────────────────
const detectionRules = [
  { id: "RULE-001", name: "Zero Teacher with Active Capitation", category: "Ghost School", description: "Institution receives capitation but has 0 verified TSC-deployed teachers for ≥2 consecutive terms.", threshold: "0 teachers", severity: "critical", enabled: true, tripsCount: 4, lastEvaluated: "2024-11-13" },
  { id: "RULE-002", name: "Rapid Enrollment Spike", category: "Ghost School", description: "Reported enrollment grows >150% in a single year or >300% over two years against trend.", threshold: ">150% YoY", severity: "critical", enabled: true, tripsCount: 2, lastEvaluated: "2024-11-13" },
  { id: "RULE-003", name: "Zero Assessment Participation", category: "Ghost School", description: "School reports active learners but records zero exam/assessment participants for 2+ consecutive cycles.", threshold: "0 exam participants", severity: "high", enabled: true, tripsCount: 3, lastEvaluated: "2024-11-13" },
  { id: "RULE-004", name: "No GPS Registry Match", category: "Ghost School", description: "No GPS coordinates on file or coordinates do not match declared sub-county within a 5km radius.", threshold: "GPS mismatch > 5km", severity: "high", enabled: true, tripsCount: 3, lastEvaluated: "2024-11-13" },
  { id: "RULE-005", name: "Capitation Without Activity Signal", category: "Ghost School", description: "Capitation disbursed but no verifiable activity signal (TSC, KNEC, or community visit) for ≥12 months.", threshold: "12 months silence", severity: "critical", enabled: true, tripsCount: 2, lastEvaluated: "2024-11-13" },
  { id: "RULE-006", name: "Funding Exceeds Entitlement by >25%", category: "Funding Anomaly", description: "Amount disbursed exceeds calculated entitlement (verified learners × capitation rate) by more than 25%.", threshold: ">25% over-disbursement", severity: "high", enabled: true, tripsCount: 3, lastEvaluated: "2024-11-13" },
  { id: "RULE-007", name: "NEMIS vs Registry Variance >20%", category: "Data Integrity", description: "Enrollment count in NEMIS exceeds official school registry by more than 20%.", threshold: ">20% variance", severity: "medium", enabled: true, tripsCount: 2, lastEvaluated: "2024-11-13" },
  { id: "RULE-008", name: "Batch Profile Creation Pattern", category: "Ghost Learner", description: "≥10 learner profiles created in a single batch with sequential IDs and identical registration attributes.", threshold: "≥10 sequential batch", severity: "critical", enabled: true, tripsCount: 47, lastEvaluated: "2024-11-13" },
  { id: "RULE-009", name: "Identical Attribute Cluster", category: "Ghost Learner", description: "≥5 learner profiles share identical DOB, gender, and ward — statistical likelihood < 0.001%.", threshold: "≥5 identical attributes", severity: "critical", enabled: true, tripsCount: 2, lastEvaluated: "2024-11-13" },
  { id: "RULE-010", name: "Cross-School Duplicate Match", category: "Ghost Learner", description: "Probabilistic match of name + DOB + sub-county detects same individual enrolled at 2 or more schools.", threshold: "Similarity ≥ 90%", severity: "high", enabled: true, tripsCount: 12, lastEvaluated: "2024-11-13" },
];

// ─── Cases ────────────────────────────────────────────────────────────────────
let caseCounter = 8;
const cases = [
  { id: "case-001", title: "Msambweni Model Primary — Full Ghost School", institutionId: "gs-001", institution: "Msambweni Model Primary", county: "Kwale", type: "ghost_school", priority: "critical", status: "under_review", assignedTo: "Audit Team Alpha", openedDate: "2024-10-14", lastActivity: "2024-11-10", slaDeadline: "2024-11-28", financialExposure: 2300000, notes: "Field team dispatched Oct 21. No physical structure found at GPS coordinates. Escalation memo drafted.", rulesTriggered: ["RULE-001", "RULE-003", "RULE-005"] },
  { id: "case-002", title: "Takaba Community Secondary — Mass Ghost Learners", institutionId: "gs-002", institution: "Takaba Community Secondary", county: "Mandera", type: "ghost_learner", priority: "critical", status: "open", assignedTo: null, openedDate: "2024-11-02", lastActivity: "2024-11-02", slaDeadline: "2024-12-02", financialExposure: 4100000, notes: "Batch creation of 1,202 learner records detected. NMS-2024-009128x range flagged. Pending team assignment.", rulesTriggered: ["RULE-008", "RULE-009"] },
  { id: "case-003", title: "Dadaab Secondary — Zero Activity 4 Years", institutionId: "gs-008", institution: "Dadaab Secondary School", county: "Garissa", type: "ghost_school", priority: "critical", status: "escalated", assignedTo: "Director Audit", openedDate: "2024-07-22", lastActivity: "2024-11-12", slaDeadline: "2024-11-22", financialExposure: 1782000, notes: "Escalated to Director Audit after 2 field visits inconclusive. IFMIS payment suspension initiated. AG office copied.", rulesTriggered: ["RULE-001", "RULE-005"] },
  { id: "case-004", title: "Lokichoggio Girls Secondary — Inflated Enrollment", institutionId: "gs-003", institution: "Lokichoggio Girls Secondary", county: "Turkana", type: "funding_anomaly", priority: "high", status: "under_review", assignedTo: "Audit Team Beta", openedDate: "2024-09-18", lastActivity: "2024-11-08", slaDeadline: "2024-12-18", financialExposure: 2600000, notes: "1 TSC teacher on site confirmed. Physical headcount: 62 learners vs 800 reported. Verification photos uploaded.", rulesTriggered: ["RULE-001", "RULE-003"] },
  { id: "case-005", title: "Habaswein JSS — Unregistered Institution Receiving Capitation", institutionId: "gs-004", institution: "Habaswein JSS", county: "Wajir", type: "funding_anomaly", priority: "high", status: "under_review", assignedTo: "Audit Team Alpha", openedDate: "2024-08-04", lastActivity: "2024-11-06", slaDeadline: "2024-12-04", financialExposure: 1800000, notes: "School not in official MoE registry but has NEMIS code and receives capitation. Data lineage investigation ongoing.", rulesTriggered: ["RULE-002", "RULE-004"] },
  { id: "case-006", title: "Langata North Primary — Enrollment Inflation", institutionId: "gs-005", institution: "Langata North Primary", county: "Nairobi", type: "ghost_learner", priority: "high", status: "open", assignedTo: null, openedDate: "2024-10-28", lastActivity: "2024-10-28", slaDeadline: "2024-11-28", financialExposure: 1870000, notes: "600 learner records could not be physically verified. 4 teachers cannot service 1,840 learners (PTR 460:1).", rulesTriggered: ["RULE-003", "RULE-006"] },
  { id: "case-007", title: "Isiolo Township Mixed Secondary — NEMIS Variance", institutionId: "gs-006", institution: "Isiolo Township Mixed Secondary", county: "Isiolo", type: "data_integrity", priority: "medium", status: "under_review", assignedTo: "Audit Team Gamma", openedDate: "2024-11-01", lastActivity: "2024-11-09", slaDeadline: "2024-12-15", financialExposure: 620000, notes: "NEMIS data shows 620; registry shows 440. School principal asked to provide admission register for reconciliation.", rulesTriggered: ["RULE-007"] },
];

// ─── Routes ───────────────────────────────────────────────────────────────────

router.get("/stats", (_req, res) => {
  const totalExposure = fundingAnomalies.reduce((s, f) => s + f.overpayment, 0);
  res.json({
    flaggedSchools: 247, highRiskSchools: 89, mediumRiskSchools: 124, lowRiskSchools: 34,
    totalFinancialExposure: totalExposure,
    suspectedGhostLearners: 18420, confirmedGhostLearners: 4812,
    casesUnderInvestigation: 38, resolvedCases: 124, escalatedCases: 12,
    fundingAtRisk: totalExposure, averageRiskScore: 74.8,
    rulesActive: detectionRules.filter(r => r.enabled).length,
  });
});

router.get("/schools", (req, res) => {
  const { riskLevel, status } = req.query;
  let data = [...ghostSchools];
  if (riskLevel && riskLevel !== "all") data = data.filter(g => g.riskLevel === riskLevel);
  if (status && status !== "all") data = data.filter(g => g.status === status);
  res.json(data.sort((a, b) => b.riskScore - a.riskScore));
});

router.patch("/schools/:id/status", (req, res) => {
  const record = ghostSchools.find(s => s.id === req.params.id);
  if (!record) return res.status(404).json({ error: "Not found" });
  record.status = req.body.status;
  res.json(record);
});

router.get("/learners", (req, res) => {
  const { status } = req.query;
  let data = [...ghostLearners];
  if (status && status !== "all") data = data.filter(l => l.status === status);
  res.json(data.sort((a, b) => b.confidenceScore - a.confidenceScore));
});

router.patch("/learners/:id/status", (req, res) => {
  const record = ghostLearners.find(l => l.id === req.params.id);
  if (!record) return res.status(404).json({ error: "Not found" });
  record.status = req.body.status;
  res.json(record);
});

router.get("/funding", (req, res) => {
  const { severity } = req.query;
  let data = [...fundingAnomalies];
  if (severity && severity !== "all") data = data.filter(f => f.severity === severity);
  res.json(data.sort((a, b) => b.overpayment - a.overpayment));
});

router.patch("/funding/:id/status", (req, res) => {
  const record = fundingAnomalies.find(f => f.id === req.params.id);
  if (!record) return res.status(404).json({ error: "Not found" });
  record.status = req.body.status;
  res.json(record);
});

router.get("/risk", (req, res) => {
  const { riskLevel } = req.query;
  let data = [...riskScores];
  if (riskLevel && riskLevel !== "all") data = data.filter(r => r.riskLevel === riskLevel);
  res.json(data.sort((a, b) => b.compositeScore - a.compositeScore));
});

router.get("/rules", (_req, res) => res.json(detectionRules));

router.patch("/rules/:id/toggle", (req, res) => {
  const rule = detectionRules.find(r => r.id === req.params.id);
  if (!rule) return res.status(404).json({ error: "Not found" });
  rule.enabled = !rule.enabled;
  res.json(rule);
});

router.get("/cases", (req, res) => {
  const { status, priority } = req.query;
  let data = [...cases];
  if (status && status !== "all") data = data.filter(c => c.status === status);
  if (priority && priority !== "all") data = data.filter(c => c.priority === priority);
  res.json(data);
});

router.patch("/cases/:id/status", (req, res) => {
  const c = cases.find(c => c.id === req.params.id);
  if (!c) return res.status(404).json({ error: "Not found" });
  c.status = req.body.status;
  c.lastActivity = new Date().toISOString().slice(0, 10);
  if (req.body.assignedTo) c.assignedTo = req.body.assignedTo;
  res.json(c);
});

export default router;
