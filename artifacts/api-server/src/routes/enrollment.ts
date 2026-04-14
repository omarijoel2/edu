import { Router } from "express";

const router = Router();

// ─────────────────────────────────────────────────────────────────────────────
// In-memory state stores — seeded with realistic data
// ─────────────────────────────────────────────────────────────────────────────

interface Anomaly {
  id: string; schoolName: string; nemisCode?: string; county: string; subcounty: string;
  anomalyType: string; detectionMethod: string; currentEnrollment: number; previousEnrollment: number;
  changePercent: number; zScore?: number; riskLevel: string; flaggedDate: string;
  status: string; ruleTriggered?: string; assignee?: string; notes?: string;
  updatedAt?: string; updatedBy?: string; escalatedCaseId?: string;
}

interface Duplicate {
  id: string; learnerName: string; schoolA: string; schoolB: string; county: string;
  confidenceScore: number; matchBasis: string; status: string;
  resolution?: string; resolvedBy?: string; resolvedAt?: string; notes?: string; masterRecordId?: string;
}

interface ValidationRule {
  ruleId: string; ruleName: string; ruleCategory: string; description: string;
  threshold: string; detectionMethod: string; triggerCount: number;
  status: string; lastTriggered?: string; createdAt?: string; updatedAt?: string;
}

const anomaliesStore: Anomaly[] = [
  { id: "ea-001", schoolName: "Lokichar Primary School", nemisCode: "TRK/0014", county: "Turkana", subcounty: "Turkana Central", anomalyType: "Enrollment Spike", detectionMethod: "z-score", currentEnrollment: 1840, previousEnrollment: 412, changePercent: 346.6, zScore: 4.82, riskLevel: "high", flaggedDate: "2024-01-15", status: "under-investigation", ruleTriggered: "MAX_GROWTH_THRESHOLD (>150%)" },
  { id: "ea-002", schoolName: "Hagadera Secondary School", nemisCode: "GRS/0021", county: "Garissa", subcounty: "Dadaab", anomalyType: "Inconsistent Trend", detectionMethod: "iqr", currentEnrollment: 2103, previousEnrollment: 812, changePercent: 159.0, zScore: 3.21, riskLevel: "high", flaggedDate: "2024-01-18", status: "flagged", ruleTriggered: "IQR_OUTLIER (Q3 + 1.5*IQR)" },
  { id: "ea-003", schoolName: "Eldas Primary School", nemisCode: "WJR/0087", county: "Wajir", subcounty: "Eldas", anomalyType: "Sudden Enrollment Drop", detectionMethod: "z-score", currentEnrollment: 89, previousEnrollment: 623, changePercent: -85.7, zScore: -5.14, riskLevel: "high", flaggedDate: "2024-01-20", status: "under-investigation", ruleTriggered: "MIN_DROP_THRESHOLD (>50% drop)" },
  { id: "ea-004", schoolName: "Msambweni Girls Secondary", nemisCode: "KWL/0043", county: "Kwale", subcounty: "Msambweni", anomalyType: "Enrollment Spike", detectionMethod: "rule-based", currentEnrollment: 1204, previousEnrollment: 398, changePercent: 202.5, zScore: 3.87, riskLevel: "high", flaggedDate: "2024-01-22", status: "escalated", ruleTriggered: "MAX_GROWTH_THRESHOLD (>150%)" },
  { id: "ea-005", schoolName: "Moyale Mixed Primary", nemisCode: "MRS/0031", county: "Marsabit", subcounty: "Moyale", anomalyType: "Duplicate Records Detected", detectionMethod: "cross-system", currentEnrollment: 847, previousEnrollment: 421, changePercent: 101.2, zScore: 2.73, riskLevel: "high", flaggedDate: "2024-01-25", status: "resolved", ruleTriggered: "CROSS_SYSTEM_DISCREPANCY (NEMIS vs TSC)" },
  { id: "ea-006", schoolName: "Westlands Academy Primary", nemisCode: "NRB/1042", county: "Nairobi", subcounty: "Westlands", anomalyType: "Enrollment Spike", detectionMethod: "iqr", currentEnrollment: 2840, previousEnrollment: 1920, changePercent: 47.9, zScore: 2.11, riskLevel: "medium", flaggedDate: "2024-01-28", status: "under-review", ruleTriggered: "IQR_OUTLIER (Q3 + 1.5*IQR)" },
  { id: "ea-007", schoolName: "Kibera Primary School", nemisCode: "NRB/0318", county: "Nairobi", subcounty: "Langata", anomalyType: "Irregular Pattern", detectionMethod: "z-score", currentEnrollment: 3102, previousEnrollment: 2198, changePercent: 41.1, zScore: 1.98, riskLevel: "medium", flaggedDate: "2024-02-01", status: "under-review", ruleTriggered: "TREND_DEVIATION (>2 SD from 3yr avg)" },
  { id: "ea-008", schoolName: "Likoni Secondary School", nemisCode: "MBS/0092", county: "Mombasa", subcounty: "Likoni", anomalyType: "Enrollment Drop", detectionMethod: "rule-based", currentEnrollment: 341, previousEnrollment: 520, changePercent: -34.4, zScore: -1.87, riskLevel: "medium", flaggedDate: "2024-02-05", status: "flagged", ruleTriggered: "MIN_DROP_THRESHOLD (>30% drop)" },
  { id: "ea-009", schoolName: "Nakuru Township Primary", nemisCode: "NKR/0144", county: "Nakuru", subcounty: "Nakuru East", anomalyType: "Grade Imbalance", detectionMethod: "rule-based", currentEnrollment: 1820, previousEnrollment: 1690, changePercent: 7.7, zScore: 0.94, riskLevel: "low", flaggedDate: "2024-02-08", status: "under-review", ruleTriggered: "GRADE_RATIO_CHECK (skewed distribution)" },
  { id: "ea-010", schoolName: "Eldoret North Primary", nemisCode: "UGI/0067", county: "Uasin Gishu", subcounty: "Eldoret North", anomalyType: "Minor Inconsistency", detectionMethod: "z-score", currentEnrollment: 1105, previousEnrollment: 1020, changePercent: 8.3, zScore: 0.82, riskLevel: "low", flaggedDate: "2024-02-10", status: "resolved", ruleTriggered: "TREND_DEVIATION (>1.5 SD from 3yr avg)" },
  { id: "ea-011", schoolName: "Mandera Primary School", nemisCode: "MND/0008", county: "Mandera", subcounty: "Mandera West", anomalyType: "Enrollment Spike", detectionMethod: "cross-system", currentEnrollment: 1690, previousEnrollment: 403, changePercent: 319.4, zScore: 4.61, riskLevel: "high", flaggedDate: "2024-02-12", status: "escalated", ruleTriggered: "CROSS_SYSTEM_DISCREPANCY (NEMIS vs IFMIS funding)" },
  { id: "ea-012", schoolName: "Lamu Secondary School", nemisCode: "LMU/0017", county: "Lamu", subcounty: "Lamu East", anomalyType: "Inconsistent Trend", detectionMethod: "iqr", currentEnrollment: 560, previousEnrollment: 890, changePercent: -37.1, zScore: -2.24, riskLevel: "medium", flaggedDate: "2024-02-14", status: "flagged", ruleTriggered: "IQR_OUTLIER (Q1 - 1.5*IQR)" },
];

const duplicatesStore: Duplicate[] = [
  { id: "dl-001", learnerName: "Ahmed Omar Hassan", schoolA: "Habaswein Primary", schoolB: "Wajir Township Primary", county: "Wajir", confidenceScore: 97.2, matchBasis: "Name + DOB + Gender", status: "Confirmed Duplicate" },
  { id: "dl-002", learnerName: "Fatuma Ali Mohamed", schoolA: "Dadaab Secondary", schoolB: "Hagadera Girls Secondary", county: "Garissa", confidenceScore: 94.8, matchBasis: "National ID + Name", status: "Under Review" },
  { id: "dl-003", learnerName: "David Kipchoge Otieno", schoolA: "Eldoret North Primary", schoolB: "Racecourse Primary School", county: "Uasin Gishu", confidenceScore: 89.3, matchBasis: "Name + DOB", status: "Under Review" },
  { id: "dl-004", learnerName: "Mary Wanjiku Kamau", schoolA: "Limuru Girls Secondary", schoolB: "Kiambu Secondary School", county: "Kiambu", confidenceScore: 86.1, matchBasis: "Name + DOB + School History", status: "Potential Duplicate" },
  { id: "dl-005", learnerName: "Hassan Abdi Nur", schoolA: "Mandera Primary School", schoolB: "Rhamu Primary School", county: "Mandera", confidenceScore: 91.5, matchBasis: "Name + Gender + DOB", status: "Confirmed Duplicate" },
  { id: "dl-006", learnerName: "Grace Achieng Onyango", schoolA: "Kisumu Academy", schoolB: "Kisumu Boys Primary", county: "Kisumu", confidenceScore: 78.4, matchBasis: "Name + DOB", status: "Potential Duplicate" },
  { id: "dl-007", learnerName: "James Mwangi Kariuki", schoolA: "Thika High School", schoolB: "Murang'a Boys Secondary", county: "Murang'a", confidenceScore: 82.7, matchBasis: "National ID + Name", status: "Under Review" },
  { id: "dl-008", learnerName: "Amina Yussuf Abdille", schoolA: "Garissa Township Primary", schoolB: "Bura Primary School", county: "Garissa", confidenceScore: 95.1, matchBasis: "Name + DOB + Gender", status: "Confirmed Duplicate" },
  { id: "dl-009", learnerName: "Peter Otieno Lwanga", schoolA: "Kisumu Girls Secondary", schoolB: "Mamboleo Secondary", county: "Kisumu", confidenceScore: 73.2, matchBasis: "Name + DOB", status: "Potential Duplicate" },
  { id: "dl-010", learnerName: "Halima Said Baraka", schoolA: "Mombasa Primary", schoolB: "Tudor Primary School", county: "Mombasa", confidenceScore: 88.9, matchBasis: "Name + Gender + DOB", status: "Confirmed Duplicate" },
];

const validationRulesStore: ValidationRule[] = [
  { ruleId: "R001", ruleName: "Maximum Growth Threshold", ruleCategory: "growth", description: "Flags schools with term-on-term enrollment growth exceeding 150%", threshold: "> 150% term-on-term growth", detectionMethod: "rule-based", triggerCount: 42, status: "active", lastTriggered: "2024-02-12" },
  { ruleId: "R002", ruleName: "Enrollment Drop Alert", ruleCategory: "growth", description: "Flags schools with enrollment decline exceeding 30% in a single term", threshold: "> 30% term-on-term decline", detectionMethod: "rule-based", triggerCount: 31, status: "active", lastTriggered: "2024-02-10" },
  { ruleId: "R003", ruleName: "Z-Score Outlier Detection", ruleCategory: "growth", description: "Statistical detection of enrollment values beyond ±3 standard deviations from the county mean", threshold: "|z| > 3.0 (county cohort)", detectionMethod: "z-score", triggerCount: 89, status: "active", lastTriggered: "2024-02-14" },
  { ruleId: "R004", ruleName: "IQR Outlier Detection", ruleCategory: "growth", description: "Interquartile range analysis — flags values beyond Q3+1.5*IQR or below Q1-1.5*IQR", threshold: "Q3 + 1.5*IQR or Q1 - 1.5*IQR", detectionMethod: "iqr", triggerCount: 67, status: "active", lastTriggered: "2024-02-13" },
  { ruleId: "R005", ruleName: "Minimum Teacher-to-Student Ratio", ruleCategory: "teacher", description: "Validates that each school maintains at least 1 teacher per 45 students (primary) or 1:35 (secondary)", threshold: "1:45 primary / 1:35 secondary", detectionMethod: "cross-system", triggerCount: 56, status: "active", lastTriggered: "2024-02-01" },
  { ruleId: "R006", ruleName: "Infrastructure Capacity Constraint", ruleCategory: "capacity", description: "Flags schools where NEMIS enrollment exceeds infrastructure-rated capacity by more than 20%", threshold: "> 120% of rated capacity", detectionMethod: "cross-system", triggerCount: 38, status: "active", lastTriggered: "2024-02-01" },
  { ruleId: "R007", ruleName: "Duplicate Learner Detection", ruleCategory: "duplication", description: "Cross-school matching using Name + DOB + Gender + School History with confidence scoring", threshold: "Confidence score ≥ 75%", detectionMethod: "cross-system", triggerCount: 4218, status: "active", lastTriggered: "2024-02-14" },
  { ruleId: "R008", ruleName: "School Registry Validation", ruleCategory: "registry", description: "Verifies that all NEMIS-reporting schools are in active status in the national school registry", threshold: "Active registry status required", detectionMethod: "cross-system", triggerCount: 14, status: "active", lastTriggered: "2024-01-28" },
  { ruleId: "R009", ruleName: "Grade Distribution Balance", ruleCategory: "growth", description: "Detects abnormal grade-level enrollment skew — one grade should not exceed 30% of total", threshold: "Single grade < 30% of total", detectionMethod: "rule-based", triggerCount: 22, status: "active", lastTriggered: "2024-02-08" },
  { ruleId: "R010", ruleName: "NEMIS vs IFMIS Reconciliation", ruleCategory: "growth", description: "Cross-references reported enrollment with capitation funding claimed from IFMIS", threshold: "Variance < 5% between systems", detectionMethod: "cross-system", triggerCount: 156, status: "active", lastTriggered: "2024-02-14" },
  { ruleId: "R011", ruleName: "3-Year Trend Deviation", ruleCategory: "growth", description: "Flags schools deviating more than 2 standard deviations from their own 3-year enrollment trend", threshold: "> 2 SD from 3yr school trend", detectionMethod: "z-score", triggerCount: 47, status: "paused", lastTriggered: "2024-01-15" },
  { ruleId: "R012", ruleName: "Gender Parity Index Check", ruleCategory: "growth", description: "Flags schools where gender ratio is outside 0.75–1.25 range (GPI threshold)", threshold: "GPI between 0.75 and 1.25", detectionMethod: "rule-based", triggerCount: 0, status: "draft" },
];

let ruleIdCounter = 13;

// Audit log for all write operations
interface AuditLogEntry {
  id: string; timestamp: string; operation: string; entityType: string;
  entityId: string; changedBy: string; before: unknown; after: unknown;
}
const auditLog: AuditLogEntry[] = [];

function addAuditEntry(operation: string, entityType: string, entityId: string, before: unknown, after: unknown) {
  auditLog.push({
    id: `AL-${Date.now()}`,
    timestamp: new Date().toISOString(),
    operation,
    entityType,
    entityId,
    changedBy: "Principal Secretary",
    before,
    after,
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// GET endpoints
// ─────────────────────────────────────────────────────────────────────────────

router.get("/anomalies", (req, res) => {
  const { riskLevel, status, detectionMethod } = req.query;
  let list = [...anomaliesStore];
  if (riskLevel) list = list.filter(a => a.riskLevel === riskLevel);
  if (status) list = list.filter(a => a.status === status);
  if (detectionMethod) list = list.filter(a => a.detectionMethod === detectionMethod);
  res.json(list);
});

router.get("/duplicates", (_req, res) => {
  res.json([...duplicatesStore]);
});

router.get("/integrity-scores", (req, res) => {
  const { entityType } = req.query;
  const countyScores = [
    { entityId: "county-001", entityName: "Turkana County", entityType: "county", score: 42.1, confidence: "low", lastValidated: "2024-01-30", anomalyCount: 48, schoolCount: 892 },
    { entityId: "county-002", entityName: "Mandera County", entityType: "county", score: 44.8, confidence: "low", lastValidated: "2024-01-30", anomalyCount: 41, schoolCount: 614 },
    { entityId: "county-003", entityName: "Wajir County", entityType: "county", score: 48.3, confidence: "low", lastValidated: "2024-01-30", anomalyCount: 37, schoolCount: 581 },
    { entityId: "county-004", entityName: "Kwale County", entityType: "county", score: 56.7, confidence: "medium", lastValidated: "2024-01-30", anomalyCount: 22, schoolCount: 743 },
    { entityId: "county-005", entityName: "Garissa County", entityType: "county", score: 51.2, confidence: "medium", lastValidated: "2024-01-30", anomalyCount: 29, schoolCount: 512 },
    { entityId: "county-006", entityName: "Nairobi County", entityType: "county", score: 78.9, confidence: "high", lastValidated: "2024-02-01", anomalyCount: 14, schoolCount: 1847 },
    { entityId: "county-007", entityName: "Mombasa County", entityType: "county", score: 81.4, confidence: "high", lastValidated: "2024-02-01", anomalyCount: 9, schoolCount: 612 },
    { entityId: "county-008", entityName: "Kiambu County", entityType: "county", score: 88.6, confidence: "high", lastValidated: "2024-02-01", anomalyCount: 6, schoolCount: 1124 },
    { entityId: "county-009", entityName: "Murang'a County", entityType: "county", score: 91.3, confidence: "high", lastValidated: "2024-02-01", anomalyCount: 3, schoolCount: 834 },
    { entityId: "county-010", entityName: "Nyeri County", entityType: "county", score: 93.7, confidence: "high", lastValidated: "2024-02-01", anomalyCount: 2, schoolCount: 719 },
  ];
  const schoolScores = [
    { entityId: "sch-001", entityName: "Lokichar Primary School", entityType: "school", score: 21.4, confidence: "low", lastValidated: "2024-01-30", anomalyCount: 4, schoolCount: 1 },
    { entityId: "sch-002", entityName: "Hagadera Secondary School", entityType: "school", score: 31.8, confidence: "low", lastValidated: "2024-01-30", anomalyCount: 3, schoolCount: 1 },
    { entityId: "sch-003", entityName: "Mandera Primary School", entityType: "school", score: 28.6, confidence: "low", lastValidated: "2024-01-30", anomalyCount: 5, schoolCount: 1 },
    { entityId: "sch-004", entityName: "Msambweni Girls Secondary", entityType: "school", score: 44.2, confidence: "medium", lastValidated: "2024-01-30", anomalyCount: 2, schoolCount: 1 },
    { entityId: "sch-005", entityName: "Kibera Primary School", entityType: "school", score: 63.7, confidence: "medium", lastValidated: "2024-02-01", anomalyCount: 2, schoolCount: 1 },
    { entityId: "sch-006", entityName: "Westlands Academy Primary", entityType: "school", score: 71.9, confidence: "medium", lastValidated: "2024-02-01", anomalyCount: 1, schoolCount: 1 },
    { entityId: "sch-007", entityName: "Nakuru Township Primary", entityType: "school", score: 82.4, confidence: "high", lastValidated: "2024-02-01", anomalyCount: 1, schoolCount: 1 },
    { entityId: "sch-008", entityName: "Kiambu Secondary School", entityType: "school", score: 91.2, confidence: "high", lastValidated: "2024-02-01", anomalyCount: 0, schoolCount: 1 },
    { entityId: "sch-009", entityName: "Nyeri Girls High School", entityType: "school", score: 96.1, confidence: "high", lastValidated: "2024-02-01", anomalyCount: 0, schoolCount: 1 },
    { entityId: "sch-010", entityName: "Alliance High School", entityType: "school", score: 98.3, confidence: "high", lastValidated: "2024-02-01", anomalyCount: 0, schoolCount: 1 },
  ];
  if (entityType === "school") return res.json(schoolScores);
  if (entityType === "county") return res.json(countyScores);
  return res.json([...countyScores, ...schoolScores]);
});

router.get("/stats", (_req, res) => {
  const activeRules = validationRulesStore.filter(r => r.status === "active").length;
  const highRisk = anomaliesStore.filter(a => a.riskLevel === "high").length;
  const mediumRisk = anomaliesStore.filter(a => a.riskLevel === "medium").length;
  res.json({
    totalAnomalies: anomaliesStore.length,
    highRisk,
    mediumRisk,
    duplicateRecords: duplicatesStore.length,
    avgIntegrityScore: 82.1,
    schoolsValidated: 28394,
    crossSystemFlags: 156,
    cohortIssues: 73,
    rulesActive: activeRules,
    lastRunTimestamp: new Date().toISOString(),
  });
});

router.get("/cross-system", (req, res) => {
  const { status } = req.query;
  let validations = [
    { schoolId: "TRK/0014", schoolName: "Lokichar Primary School", county: "Turkana", subcounty: "Turkana Central", nemisEnrollment: 1840, teacherCount: 6, teacherRatio: 306.7, teacherRatioStatus: "fail", registryStatus: "active", infrastructureCapacity: 420, capacityUtilization: 438.1, capacityStatus: "fail", overallStatus: "fail", lastChecked: "2024-02-01" },
    { schoolId: "GRS/0021", schoolName: "Hagadera Secondary School", county: "Garissa", subcounty: "Dadaab", nemisEnrollment: 2103, teacherCount: 18, teacherRatio: 116.8, teacherRatioStatus: "fail", registryStatus: "active", infrastructureCapacity: 1200, capacityUtilization: 175.3, capacityStatus: "fail", overallStatus: "fail", lastChecked: "2024-02-01" },
    { schoolId: "MND/0008", schoolName: "Mandera Primary School", county: "Mandera", subcounty: "Mandera West", nemisEnrollment: 1690, teacherCount: 9, teacherRatio: 187.8, teacherRatioStatus: "fail", registryStatus: "active", infrastructureCapacity: 600, capacityUtilization: 281.7, capacityStatus: "fail", overallStatus: "fail", lastChecked: "2024-02-01" },
    { schoolId: "NRB/0318", schoolName: "Kibera Primary School", county: "Nairobi", subcounty: "Langata", nemisEnrollment: 3102, teacherCount: 42, teacherRatio: 73.9, teacherRatioStatus: "warning", registryStatus: "active", infrastructureCapacity: 2400, capacityUtilization: 129.3, capacityStatus: "warning", overallStatus: "warning", lastChecked: "2024-02-01" },
    { schoolId: "MBS/0092", schoolName: "Likoni Secondary School", county: "Mombasa", subcounty: "Likoni", nemisEnrollment: 341, teacherCount: 28, teacherRatio: 12.2, teacherRatioStatus: "warning", registryStatus: "active", infrastructureCapacity: 800, capacityUtilization: 42.6, capacityStatus: "warning", overallStatus: "warning", lastChecked: "2024-02-01" },
    { schoolId: "NRB/1042", schoolName: "Westlands Academy Primary", county: "Nairobi", subcounty: "Westlands", nemisEnrollment: 2840, teacherCount: 68, teacherRatio: 41.8, teacherRatioStatus: "pass", registryStatus: "active", infrastructureCapacity: 3200, capacityUtilization: 88.8, capacityStatus: "pass", overallStatus: "pass", lastChecked: "2024-02-01" },
    { schoolId: "NKR/0144", schoolName: "Nakuru Township Primary", county: "Nakuru", subcounty: "Nakuru East", nemisEnrollment: 1820, teacherCount: 52, teacherRatio: 35.0, teacherRatioStatus: "pass", registryStatus: "active", infrastructureCapacity: 2100, capacityUtilization: 86.7, capacityStatus: "pass", overallStatus: "pass", lastChecked: "2024-02-01" },
    { schoolId: "KMB/0211", schoolName: "Kiambu Secondary School", county: "Kiambu", subcounty: "Kiambu Town", nemisEnrollment: 1240, teacherCount: 41, teacherRatio: 30.2, teacherRatioStatus: "pass", registryStatus: "active", infrastructureCapacity: 1400, capacityUtilization: 88.6, capacityStatus: "pass", overallStatus: "pass", lastChecked: "2024-02-01" },
    { schoolId: "WJR/0087", schoolName: "Eldas Primary School", county: "Wajir", subcounty: "Eldas", nemisEnrollment: 89, teacherCount: 14, teacherRatio: 6.4, teacherRatioStatus: "warning", registryStatus: "active", infrastructureCapacity: 700, capacityUtilization: 12.7, capacityStatus: "warning", overallStatus: "warning", lastChecked: "2024-02-01" },
    { schoolId: "LMU/0017", schoolName: "Lamu Secondary School", county: "Lamu", subcounty: "Lamu East", nemisEnrollment: 560, teacherCount: 22, teacherRatio: 25.5, teacherRatioStatus: "pass", registryStatus: "pending", infrastructureCapacity: 900, capacityUtilization: 62.2, capacityStatus: "pass", overallStatus: "warning", lastChecked: "2024-02-01" },
  ];
  if (status) validations = validations.filter(v => v.overallStatus === status);
  res.json(validations);
});

router.get("/validation-rules", (_req, res) => {
  res.json([...validationRulesStore]);
});

router.get("/trends", (req, res) => {
  const { county } = req.query;
  const baseData = [
    { period: "2021 T1", year: 2021, term: 1, totalEnrollment: 9412840, primaryEnrollment: 7234120, secondaryEnrollment: 2178720, anomalyCount: 214, integrityScore: 71.3 },
    { period: "2021 T2", year: 2021, term: 2, totalEnrollment: 9389210, primaryEnrollment: 7198430, secondaryEnrollment: 2190780, anomalyCount: 198, integrityScore: 72.1 },
    { period: "2021 T3", year: 2021, term: 3, totalEnrollment: 9341080, primaryEnrollment: 7156340, secondaryEnrollment: 2184740, anomalyCount: 231, integrityScore: 70.8 },
    { period: "2022 T1", year: 2022, term: 1, totalEnrollment: 9587340, primaryEnrollment: 7341200, secondaryEnrollment: 2246140, anomalyCount: 267, integrityScore: 73.4 },
    { period: "2022 T2", year: 2022, term: 2, totalEnrollment: 9621780, primaryEnrollment: 7371840, secondaryEnrollment: 2249940, anomalyCount: 289, integrityScore: 74.2 },
    { period: "2022 T3", year: 2022, term: 3, totalEnrollment: 9598420, primaryEnrollment: 7349810, secondaryEnrollment: 2248610, anomalyCount: 312, integrityScore: 75.6 },
    { period: "2023 T1", year: 2023, term: 1, totalEnrollment: 9834120, primaryEnrollment: 7498340, secondaryEnrollment: 2335780, anomalyCount: 341, integrityScore: 77.9 },
    { period: "2023 T2", year: 2023, term: 2, totalEnrollment: 9912840, primaryEnrollment: 7541230, secondaryEnrollment: 2371610, anomalyCount: 328, integrityScore: 79.1 },
    { period: "2023 T3", year: 2023, term: 3, totalEnrollment: 9879420, primaryEnrollment: 7518470, secondaryEnrollment: 2360950, anomalyCount: 316, integrityScore: 80.4 },
    { period: "2024 T1", year: 2024, term: 1, totalEnrollment: 10234567, primaryEnrollment: 7789120, secondaryEnrollment: 2445447, anomalyCount: 347, integrityScore: 82.1 },
  ];
  if (county) {
    const factor = county === "Turkana" ? 0.043 : county === "Nairobi" ? 0.187 : 0.08;
    return res.json(baseData.map(d => ({ ...d, totalEnrollment: Math.round(d.totalEnrollment * factor), primaryEnrollment: Math.round(d.primaryEnrollment * factor), secondaryEnrollment: Math.round(d.secondaryEnrollment * factor) })));
  }
  res.json(baseData);
});

router.get("/cohort-progression", (_req, res) => {
  res.json([
    { id: "cp-001", cohortLabel: "2018 Primary Cohort (Grade 1 → Grade 6)", startYear: 2018, startGrade: "Grade 1", currentGrade: "Grade 6", county: "National", initialCount: 1284200, currentCount: 1089340, retentionRate: 84.8, missingTransitions: 0, abnormalShrinkage: false, abnormalGrowth: false, riskFlag: "none" },
    { id: "cp-002", cohortLabel: "2018 Primary Cohort — Turkana", startYear: 2018, startGrade: "Grade 1", currentGrade: "Grade 6", county: "Turkana", initialCount: 41280, currentCount: 22940, retentionRate: 55.6, missingTransitions: 2, abnormalShrinkage: true, abnormalGrowth: false, riskFlag: "high" },
    { id: "cp-003", cohortLabel: "2018 Primary Cohort — Mandera", startYear: 2018, startGrade: "Grade 1", currentGrade: "Grade 6", county: "Mandera", initialCount: 28410, currentCount: 16730, retentionRate: 58.9, missingTransitions: 1, abnormalShrinkage: true, abnormalGrowth: false, riskFlag: "high" },
    { id: "cp-004", cohortLabel: "2020 Primary Cohort (Grade 1 → Grade 4)", startYear: 2020, startGrade: "Grade 1", currentGrade: "Grade 4", county: "National", initialCount: 1341800, currentCount: 1198400, retentionRate: 89.3, missingTransitions: 0, abnormalShrinkage: false, abnormalGrowth: false, riskFlag: "none" },
    { id: "cp-005", cohortLabel: "2020 Cohort — Garissa", startYear: 2020, startGrade: "Grade 1", currentGrade: "Grade 4", county: "Garissa", initialCount: 31840, currentCount: 28910, retentionRate: 90.8, missingTransitions: 0, abnormalShrinkage: false, abnormalGrowth: true, riskFlag: "medium" },
    { id: "cp-006", cohortLabel: "2021 Primary Cohort (Grade 1 → Grade 3)", startYear: 2021, startGrade: "Grade 1", currentGrade: "Grade 3", county: "National", initialCount: 1389200, currentCount: 1302840, retentionRate: 93.8, missingTransitions: 0, abnormalShrinkage: false, abnormalGrowth: false, riskFlag: "none" },
    { id: "cp-007", cohortLabel: "2021 Cohort — Wajir", startYear: 2021, startGrade: "Grade 1", currentGrade: "Grade 3", county: "Wajir", initialCount: 22480, currentCount: 28940, retentionRate: 128.7, missingTransitions: 0, abnormalShrinkage: false, abnormalGrowth: true, riskFlag: "high" },
    { id: "cp-008", cohortLabel: "2022 Form 1 Cohort (Secondary)", startYear: 2022, startGrade: "Form 1", currentGrade: "Form 2", county: "National", initialCount: 748200, currentCount: 711840, retentionRate: 95.1, missingTransitions: 0, abnormalShrinkage: false, abnormalGrowth: false, riskFlag: "low" },
  ]);
});

router.get("/audit-log", (_req, res) => {
  res.json([...auditLog].reverse());
});

// ─────────────────────────────────────────────────────────────────────────────
// WRITE endpoints — Anomalies
// ─────────────────────────────────────────────────────────────────────────────

router.patch("/anomalies/:id/status", (req, res) => {
  const { id } = req.params;
  const { status, assignee, notes, updatedBy } = req.body;

  const validStatuses = ["flagged", "under-investigation", "under-review", "resolved", "escalated"];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: "Invalid status value", validStatuses });
  }

  const idx = anomaliesStore.findIndex(a => a.id === id);
  if (idx === -1) return res.status(404).json({ error: "Anomaly not found" });

  const before = { ...anomaliesStore[idx] };
  anomaliesStore[idx] = {
    ...anomaliesStore[idx],
    status,
    ...(assignee !== undefined && { assignee }),
    ...(notes !== undefined && { notes }),
    updatedAt: new Date().toISOString(),
    updatedBy: updatedBy || "Principal Secretary",
  };

  addAuditEntry("PATCH_STATUS", "anomaly", id, before, anomaliesStore[idx]);
  return res.json(anomaliesStore[idx]);
});

router.post("/anomalies/:id/escalate", (req, res) => {
  const { id } = req.params;
  const { reason, priority, assignedTo, notes } = req.body;

  if (!reason || !priority) {
    return res.status(400).json({ error: "reason and priority are required" });
  }

  const idx = anomaliesStore.findIndex(a => a.id === id);
  if (idx === -1) return res.status(404).json({ error: "Anomaly not found" });

  const before = { ...anomaliesStore[idx] };
  const caseId = `AUD-${Date.now().toString(36).toUpperCase()}`;

  anomaliesStore[idx] = {
    ...anomaliesStore[idx],
    status: "escalated",
    escalatedCaseId: caseId,
    notes: notes || `Escalated: ${reason}`,
    assignee: assignedTo,
    updatedAt: new Date().toISOString(),
    updatedBy: "Principal Secretary",
  };

  addAuditEntry("ESCALATE", "anomaly", id, before, { ...anomaliesStore[idx], caseId });

  return res.json({
    success: true,
    caseId,
    message: `Anomaly ${id} escalated to Audit module. Case ${caseId} created.`,
    escalatedAt: new Date().toISOString(),
    anomalyId: id,
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// WRITE endpoints — Duplicates
// ─────────────────────────────────────────────────────────────────────────────

router.patch("/duplicates/:id", (req, res) => {
  const { id } = req.params;
  const { resolution, notes, resolvedBy, masterRecordId } = req.body;

  const validResolutions = ["confirmed", "false-positive", "merged", "needs-review"];
  if (!validResolutions.includes(resolution)) {
    return res.status(400).json({ error: "Invalid resolution value", validResolutions });
  }

  const idx = duplicatesStore.findIndex(d => d.id === id);
  if (idx === -1) return res.status(404).json({ error: "Duplicate record not found" });

  const before = { ...duplicatesStore[idx] };
  const statusMap: Record<string, string> = {
    "confirmed": "Confirmed Duplicate",
    "false-positive": "False Positive — Cleared",
    "merged": "Merged",
    "needs-review": "Needs Further Review",
  };

  duplicatesStore[idx] = {
    ...duplicatesStore[idx],
    resolution,
    status: statusMap[resolution],
    resolvedBy: resolvedBy || "Principal Secretary",
    resolvedAt: new Date().toISOString(),
    ...(notes !== undefined && { notes }),
    ...(masterRecordId !== undefined && { masterRecordId }),
  };

  addAuditEntry("RESOLVE_DUPLICATE", "duplicate", id, before, duplicatesStore[idx]);
  return res.json(duplicatesStore[idx]);
});

// ─────────────────────────────────────────────────────────────────────────────
// WRITE endpoints — Validation Rules
// ─────────────────────────────────────────────────────────────────────────────

router.post("/validation-rules", (req, res) => {
  const { ruleName, ruleCategory, description, threshold, detectionMethod } = req.body;

  const validCategories = ["growth", "capacity", "teacher", "registry", "duplication"];
  const validMethods = ["z-score", "iqr", "rule-based", "cross-system"];

  if (!ruleName || !ruleCategory || !description || !threshold || !detectionMethod) {
    return res.status(400).json({ error: "All fields are required: ruleName, ruleCategory, description, threshold, detectionMethod" });
  }
  if (!validCategories.includes(ruleCategory)) {
    return res.status(400).json({ error: "Invalid ruleCategory", validCategories });
  }
  if (!validMethods.includes(detectionMethod)) {
    return res.status(400).json({ error: "Invalid detectionMethod", validMethods });
  }

  const newRule: ValidationRule = {
    ruleId: `R${String(ruleIdCounter++).padStart(3, "0")}`,
    ruleName,
    ruleCategory,
    description,
    threshold,
    detectionMethod,
    triggerCount: 0,
    status: "draft",
    createdAt: new Date().toISOString(),
  };

  validationRulesStore.push(newRule);
  addAuditEntry("CREATE_RULE", "validationRule", newRule.ruleId, null, newRule);
  return res.status(201).json(newRule);
});

router.patch("/validation-rules/:id", (req, res) => {
  const { id } = req.params;
  const { status, threshold, ruleName, description } = req.body;

  const idx = validationRulesStore.findIndex(r => r.ruleId === id);
  if (idx === -1) return res.status(404).json({ error: "Validation rule not found" });

  const validStatuses = ["active", "paused", "draft"];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ error: "Invalid status value", validStatuses });
  }

  const before = { ...validationRulesStore[idx] };
  validationRulesStore[idx] = {
    ...validationRulesStore[idx],
    ...(status !== undefined && { status }),
    ...(threshold !== undefined && { threshold }),
    ...(ruleName !== undefined && { ruleName }),
    ...(description !== undefined && { description }),
    updatedAt: new Date().toISOString(),
  };

  addAuditEntry("UPDATE_RULE", "validationRule", id, before, validationRulesStore[idx]);
  return res.json(validationRulesStore[idx]);
});

router.delete("/validation-rules/:id", (req, res) => {
  const { id } = req.params;

  const idx = validationRulesStore.findIndex(r => r.ruleId === id);
  if (idx === -1) return res.status(404).json({ error: "Validation rule not found" });

  const deleted = validationRulesStore[idx];
  validationRulesStore.splice(idx, 1);

  addAuditEntry("DELETE_RULE", "validationRule", id, deleted, null);
  return res.json({ success: true, message: `Validation rule ${id} has been archived and removed.` });
});

export default router;
