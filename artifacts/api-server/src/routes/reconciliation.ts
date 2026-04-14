import { Router } from "express";

const router = Router();

// ─── In-memory stores ─────────────────────────────────────────────────────────

const stats = {
  totalDiscrepancies: 1842, resolvedDiscrepancies: 1284, criticalDiscrepancies: 38,
  overallConfidenceScore: 78.4, systemsReconciled: 6, lastRunDate: "2024-02-01",
  pendingCases: 47, escalatedCases: 12, avgResolutionDays: 4.2,
  matchedEntities: 2184700, unmatchedEntities: 47300, matchRate: 97.9,
};

const discrepancies = [
  {
    id: "rd-001", sourceSystem: "NEMIS", targetSystem: "KUCCPS", entityType: "Learner",
    entityName: "Secondary Completions 2023", discrepancyType: "Record Count Mismatch",
    severity: "critical", status: "detected", detectedDate: "2024-01-15",
    sourceValue: "482,140 records", targetValue: "478,902 records",
    delta: "-3,238 (−0.67%)", county: "National", assignedTo: null,
    description: "NEMIS reports 3,238 more secondary completions than KUCCPS has applications — possible dropout-before-application population or data lag.",
  },
  {
    id: "rd-002", sourceSystem: "NEMIS", targetSystem: "TSC",  entityType: "School",
    entityName: "Teacher Deployment Alignment", discrepancyType: "Institutional Mismatch",
    severity: "high", status: "under_review", detectedDate: "2024-01-18",
    sourceValue: "32,847 active schools", targetValue: "31,902 schools in TSC records",
    delta: "-945 schools (~2.9%)", county: "National", assignedTo: "P. Njoroge",
    description: "945 NEMIS-registered schools have no TSC deployment record — either recently registered institutions pending staffing, or ghost schools.",
  },
  {
    id: "rd-003", sourceSystem: "KUCCPS", targetSystem: "NEMIS", entityType: "Learner",
    entityName: "Placement vs Enrollment", discrepancyType: "Missing Records",
    severity: "high", status: "detected", detectedDate: "2024-01-20",
    sourceValue: "91,442 university placements", targetValue: "84,218 NEMIS enrolment records",
    delta: "-7,224 (−7.9%)", county: "National", assignedTo: null,
    description: "7,224 placed students have no corresponding NEMIS enrollment record in the 2023 cohort — may indicate transfer students, private-school learners, or NEMIS delays.",
  },
  {
    id: "rd-004", sourceSystem: "Treasury/IFMIS", targetSystem: "NEMIS", entityType: "Institution",
    entityName: "Capitation Funding Recipients", discrepancyType: "Enrollment-Funding Gap",
    severity: "critical", status: "escalated", detectedDate: "2024-01-10",
    sourceValue: "KES 18.4B disbursed to 24,112 institutions", targetValue: "31,204 active NEMIS institutions",
    delta: "7,092 institutions unfunded", county: "ASAL regions", assignedTo: "M. Abubakar",
    description: "IFMIS capitation disbursements cover only 24,112 of 31,204 active institutions. 7,092 schools — concentrated in Turkana, Mandera, Wajir, Garissa — show no funding record.",
  },
  {
    id: "rd-005", sourceSystem: "NEMIS", targetSystem: "School Registry", entityType: "School",
    entityName: "School Existence Validation", discrepancyType: "Unregistered Institutions",
    severity: "high", status: "under_review", detectedDate: "2024-01-22",
    sourceValue: "32,847 NEMIS schools", targetValue: "31,902 registered in MoE Registry",
    delta: "945 unregistered in Registry", county: "Multiple", assignedTo: "G. Muthoni",
    description: "945 schools appearing in NEMIS with active enrollment records are not in the official MoE institution registry — ghost school risk.",
  },
  {
    id: "rd-006", sourceSystem: "TSC", targetSystem: "NEMIS", entityType: "Teacher",
    entityName: "Teacher-School Assignment", discrepancyType: "Missing Teacher Records",
    severity: "medium", status: "resolved", detectedDate: "2023-12-15",
    sourceValue: "341,211 TSC deployed teachers", targetValue: "338,842 in NEMIS staff records",
    delta: "-2,369 (−0.7%)", county: "National", assignedTo: "R. Chelimo",
    description: "Resolved: 2,369 teachers found in TSC payroll not in NEMIS — confirmed as recently posted staff pending NEMIS onboarding. Data sync corrected.",
  },
  {
    id: "rd-007", sourceSystem: "KUCCPS", targetSystem: "Treasury/IFMIS", entityType: "Program",
    entityName: "Student Loan Disbursement Alignment", discrepancyType: "Funding-Placement Gap",
    severity: "medium", status: "detected", detectedDate: "2024-01-28",
    sourceValue: "61,204 loan-eligible placements", targetValue: "58,912 HELB disbursements",
    delta: "-2,292 (−3.7%)", county: "National", assignedTo: null,
    description: "2,292 KUCCPS-placed students show no HELB loan disbursement record — possible late applications, ineligibility, or disbursement processing delays.",
  },
  {
    id: "rd-008", sourceSystem: "NEMIS", targetSystem: "Treasury/IFMIS", entityType: "School",
    entityName: "ASAL School Capitation Alignment", discrepancyType: "Enrollment-Funding Gap",
    severity: "high", status: "detected", detectedDate: "2024-01-25",
    sourceValue: "4,284 ASAL schools in NEMIS", targetValue: "2,914 receiving ASAL funding",
    delta: "1,370 ASAL schools unfunded", county: "Turkana, Mandera, Wajir, Garissa", assignedTo: null,
    description: "1,370 schools in the four ASAL counties with NEMIS enrollment records show no ASAL capitation funding in IFMIS for the current financial year.",
  },
];

const confidenceIndex = [
  { system: "NEMIS", confidenceScore: 82.4, level: "high", completeness: 88.1, consistency: 79.3, validationRate: 84.2, lastReconciled: "2024-02-01T08:00:00", trend: "up", issues: 312 },
  { system: "KUCCPS", confidenceScore: 79.8, level: "high", completeness: 85.2, consistency: 76.1, validationRate: 80.1, lastReconciled: "2024-02-01T06:30:00", trend: "stable", issues: 184 },
  { system: "TSC", confidenceScore: 86.2, level: "high", completeness: 91.4, consistency: 83.2, validationRate: 87.4, lastReconciled: "2024-01-31T22:00:00", trend: "up", issues: 92 },
  { system: "Treasury/IFMIS", confidenceScore: 91.5, level: "high", completeness: 94.8, consistency: 89.7, validationRate: 93.1, lastReconciled: "2024-01-30T04:00:00", trend: "stable", issues: 44 },
  { system: "School Registry (MoE)", confidenceScore: 67.3, level: "medium", completeness: 72.4, consistency: 64.1, validationRate: 68.2, lastReconciled: "2024-01-25T10:00:00", trend: "down", issues: 784 },
  { system: "CUE University Data", confidenceScore: 58.9, level: "medium", completeness: 64.2, consistency: 55.3, validationRate: 60.4, lastReconciled: "2024-01-20T14:00:00", trend: "down", issues: 412 },
];

const entityMatches = [
  { id: "em-001", entityType: "Learner", canonicalId: "LRN-KE-4819201", sourceSystem: "NEMIS", targetSystem: "KUCCPS", matchType: "exact", confidence: 100.0, matchBasis: "National ID exact match", nemisId: "NEM-2841920", kuccpsId: "APP-2023-48192", status: "confirmed", county: "Nairobi" },
  { id: "em-002", entityType: "Learner", canonicalId: "LRN-KE-7204811", sourceSystem: "NEMIS", targetSystem: "KUCCPS", matchType: "exact", confidence: 100.0, matchBasis: "National ID exact match", nemisId: "NEM-7204811", kuccpsId: "APP-2023-72048", status: "confirmed", county: "Kiambu" },
  { id: "em-003", entityType: "School", canonicalId: "SCH-KE-000041", sourceSystem: "NEMIS", targetSystem: "TSC", matchType: "exact", confidence: 99.4, matchBasis: "NEMIS code exact + GPS ±20m", nemisId: "NRB-04-041", kuccpsId: null, status: "confirmed", county: "Nairobi" },
  { id: "em-004", entityType: "School", canonicalId: "SCH-KE-004821", sourceSystem: "NEMIS", targetSystem: "School Registry", matchType: "probabilistic", confidence: 87.2, matchBasis: "Name similarity 89.4% + county + ward", nemisId: "TRK-02-089", kuccpsId: null, status: "pending_review", county: "Turkana" },
  { id: "em-005", entityType: "Learner", canonicalId: null, sourceSystem: "KUCCPS", targetSystem: "NEMIS", matchType: "unmatched", confidence: 0, matchBasis: "No match found — index number not in NEMIS", nemisId: null, kuccpsId: "APP-2023-98411", status: "unmatched", county: "Mandera" },
  { id: "em-006", entityType: "Teacher", canonicalId: "TCH-KE-084112", sourceSystem: "TSC", targetSystem: "NEMIS", matchType: "exact", confidence: 100.0, matchBasis: "TSC number exact match", nemisId: "NEM-TCH-084112", kuccpsId: null, status: "confirmed", county: "Kisumu" },
  { id: "em-007", entityType: "School", canonicalId: "SCH-KE-012488", sourceSystem: "NEMIS", targetSystem: "Treasury/IFMIS", matchType: "probabilistic", confidence: 74.8, matchBasis: "Name similarity 76.1% + county + IFMIS sub-vote", nemisId: "GRS-03-078", kuccpsId: null, status: "pending_review", county: "Garissa" },
  { id: "em-008", entityType: "Learner", canonicalId: null, sourceSystem: "TSC", targetSystem: "NEMIS", matchType: "unmatched", confidence: 0, matchBasis: "TSC number not in NEMIS — recently posted", nemisId: null, kuccpsId: null, status: "unmatched", county: "Wajir" },
];

const workspaceCases = [
  { id: "wc-001", title: "ASAL Capitation Coverage Gap — NEMIS vs IFMIS", discrepancyRef: "rd-008", priority: "critical", assignedTo: "M. Abubakar", department: "Basic Education Finance", status: "open", slaDate: "2024-02-07", openedDate: "2024-01-25", lastActivity: "2024-01-30", notes: "Cross-ministry escalation pending — Treasury response awaited." },
  { id: "wc-002", title: "Ghost School Exposure — NEMIS vs School Registry", discrepancyRef: "rd-005", priority: "high", assignedTo: "G. Muthoni", department: "Infrastructure & Curriculum", status: "in_progress", slaDate: "2024-02-10", openedDate: "2024-01-22", lastActivity: "2024-02-01", notes: "Field verification underway for 248 flagged schools in Turkana and Mandera." },
  { id: "wc-003", title: "Capitation Funding Recipients Gap", discrepancyRef: "rd-004", priority: "critical", assignedTo: "M. Abubakar", department: "Basic Education Finance", status: "escalated", slaDate: "2024-02-03", openedDate: "2024-01-10", lastActivity: "2024-01-31", notes: "Escalated to DG Basic Education. CS briefing scheduled 2024-02-05." },
  { id: "wc-004", title: "Teacher-School Assignment Discrepancy", discrepancyRef: "rd-006", priority: "medium", assignedTo: "R. Chelimo", department: "Teacher Management", status: "resolved", slaDate: "2024-01-20", openedDate: "2023-12-15", lastActivity: "2024-01-18", notes: "Resolved. 2,369 teachers confirmed as newly posted — NEMIS sync completed." },
  { id: "wc-005", title: "Placement vs NEMIS Enrollment Mismatch", discrepancyRef: "rd-003", priority: "high", assignedTo: "F. Otieno", department: "University & Placement", status: "open", slaDate: "2024-02-12", openedDate: "2024-01-20", lastActivity: "2024-01-29", notes: "Initial analysis suggests majority are private school students — awaiting KUCCPS clarification." },
  { id: "wc-006", title: "HELB Loan Disbursement Alignment", discrepancyRef: "rd-007", priority: "medium", assignedTo: null, department: "University & Placement", status: "open", slaDate: "2024-02-15", openedDate: "2024-01-28", lastActivity: "2024-01-28", notes: "Unassigned. Requires coordination with HELB." },
];

const reconciliationRules = [
  { id: "rule-001", name: "Enrollment vs Placement Count Threshold", domain: "NEMIS ↔ KUCCPS", description: "Flag when KUCCPS placements exceed NEMIS completions by more than 2%", threshold: "2.0%", status: "active", severity: "high", lastEvaluated: "2024-02-01", breachCount: 1, evaluationFreq: "Daily" },
  { id: "rule-002", name: "School Registry Existence Check", domain: "NEMIS ↔ MoE Registry", description: "All schools in NEMIS must have a matching canonical record in MoE Institution Registry", threshold: "0 tolerance", status: "active", severity: "high", lastEvaluated: "2024-02-01", breachCount: 945, evaluationFreq: "Daily" },
  { id: "rule-003", name: "Capitation Funding Coverage", domain: "NEMIS ↔ Treasury/IFMIS", description: "At least 95% of active NEMIS schools must have a corresponding IFMIS disbursement record in the current fiscal year", threshold: "95%", status: "active", severity: "critical", lastEvaluated: "2024-01-30", breachCount: 7092, evaluationFreq: "Weekly" },
  { id: "rule-004", name: "Teacher Deployment Alignment", domain: "TSC ↔ NEMIS", description: "Every TSC-deployed teacher must appear in the school staff list in NEMIS within 30 days of posting date", threshold: "30 days / 0 tolerance", status: "active", severity: "high", lastEvaluated: "2024-01-31", breachCount: 0, evaluationFreq: "Daily" },
  { id: "rule-005", name: "Student Loan Eligibility Match", domain: "KUCCPS ↔ HELB/IFMIS", description: "Loan-eligible KUCCPS placements must have a corresponding HELB record within 60 days of placement date", threshold: "60 days / <5% unmatched", status: "active", severity: "medium", lastEvaluated: "2024-01-28", breachCount: 2292, evaluationFreq: "Weekly" },
  { id: "rule-006", name: "ASAL Funding Top-Up Verification", domain: "NEMIS ↔ Treasury/IFMIS", description: "Schools in ASAL counties must receive both standard and ASAL top-up capitation — flag any ASAL school with only standard capitation", threshold: "0 tolerance for ASAL schools", status: "active", severity: "critical", lastEvaluated: "2024-01-25", breachCount: 1370, evaluationFreq: "Monthly" },
  { id: "rule-007", name: "Learner Identity Cross-Match", domain: "NEMIS ↔ KUCCPS ↔ TSC", description: "National ID must be consistent across all three systems where present — flag any discrepancy in gender, DOB, or name beyond edit-distance threshold", threshold: "Edit distance ≤ 2, DOB exact", status: "active", severity: "medium", lastEvaluated: "2024-02-01", breachCount: 481, evaluationFreq: "Daily" },
  { id: "rule-008", name: "CUE Accreditation Staleness Check", domain: "KUCCPS ↔ CUE", description: "Programs in KUCCPS must have a non-expired CUE accreditation reference — flag programs where CUE reference has passed expiry date", threshold: "0 tolerance for expired accreditations", status: "paused", severity: "medium", lastEvaluated: "2024-01-15", breachCount: 18, evaluationFreq: "Monthly" },
];

// ─── Routes ───────────────────────────────────────────────────────────────────

router.get("/stats", (_req, res) => res.json(stats));

router.get("/discrepancies", (req, res) => {
  const { severity, status, source } = req.query;
  let result = [...discrepancies];
  if (severity && severity !== "all") result = result.filter(d => d.severity === severity);
  if (status && status !== "all") result = result.filter(d => d.status === status);
  if (source && source !== "all") result = result.filter(d => d.sourceSystem === source || d.targetSystem === source);
  res.json(result);
});

router.patch("/discrepancies/:id/status", (req, res) => {
  const record = discrepancies.find(d => d.id === req.params.id);
  if (!record) return res.status(404).json({ error: "Not found" });
  record.status = req.body.status;
  if (req.body.assignedTo !== undefined) record.assignedTo = req.body.assignedTo;
  if (req.body.status === "resolved") stats.resolvedDiscrepancies++;
  res.json(record);
});

router.get("/confidence-index", (_req, res) => res.json(confidenceIndex));

router.get("/entity-matches", (req, res) => {
  const { entityType, status } = req.query;
  let result = [...entityMatches];
  if (entityType && entityType !== "all") result = result.filter(e => e.entityType === entityType);
  if (status && status !== "all") result = result.filter(e => e.status === status);
  res.json(result);
});

router.get("/workspace", (req, res) => {
  const { priority, status } = req.query;
  let result = [...workspaceCases];
  if (priority && priority !== "all") result = result.filter(c => c.priority === priority);
  if (status && status !== "all") result = result.filter(c => c.status === status);
  res.json(result);
});

router.patch("/workspace/:id/status", (req, res) => {
  const wc = workspaceCases.find(c => c.id === req.params.id);
  if (!wc) return res.status(404).json({ error: "Not found" });
  wc.status = req.body.status;
  if (req.body.assignedTo !== undefined) wc.assignedTo = req.body.assignedTo;
  wc.lastActivity = new Date().toISOString().split("T")[0];
  res.json(wc);
});

router.get("/rules", (_req, res) => res.json(reconciliationRules));

router.patch("/rules/:id/status", (req, res) => {
  const rule = reconciliationRules.find(r => r.id === req.params.id);
  if (!rule) return res.status(404).json({ error: "Not found" });
  rule.status = req.body.status;
  res.json(rule);
});

export default router;
