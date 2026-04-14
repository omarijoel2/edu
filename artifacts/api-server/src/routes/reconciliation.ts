import { Router } from "express";

const router = Router();

router.get("/discrepancies", (_req, res) => {
  res.json([
    { id: "rd-001", sourceSystem: "NEMIS", targetSystem: "KUCCPS", entityType: "Learner", entityName: "Secondary Completions 2023", discrepancyType: "Record Count Mismatch", severity: "critical", status: "detected", detectedDate: "2024-01-15" },
    { id: "rd-002", sourceSystem: "NEMIS", targetSystem: "TSC", entityType: "School", entityName: "Teacher Deployment Alignment", discrepancyType: "Institutional Mismatch", severity: "high", status: "under_review", detectedDate: "2024-01-18" },
    { id: "rd-003", sourceSystem: "KUCCPS", targetSystem: "NEMIS", entityType: "Learner", entityName: "Placement vs Enrollment", discrepancyType: "Missing Records", severity: "high", status: "detected", detectedDate: "2024-01-20" },
    { id: "rd-004", sourceSystem: "Treasury/IFMIS", targetSystem: "NEMIS", entityType: "Institution", entityName: "Capitation Funding Recipients", discrepancyType: "Enrollment-Funding Gap", severity: "critical", status: "escalated", detectedDate: "2024-01-10" },
    { id: "rd-005", sourceSystem: "NEMIS", targetSystem: "School Registry", entityType: "School", entityName: "School Existence Validation", discrepancyType: "Unregistered Institutions", severity: "high", status: "under_review", detectedDate: "2024-01-22" },
    { id: "rd-006", sourceSystem: "TSC", targetSystem: "NEMIS", entityType: "Teacher", entityName: "Teacher-School Assignment", discrepancyType: "Missing Teacher Records", severity: "medium", status: "resolved", detectedDate: "2023-12-15" },
    { id: "rd-007", sourceSystem: "NEMIS", targetSystem: "KUCCPS", entityType: "Learner", entityName: "KCSE Certificate Holders", discrepancyType: "Qualification Mismatch", severity: "medium", status: "under_review", detectedDate: "2024-01-28" },
    { id: "rd-008", sourceSystem: "Treasury/IFMIS", targetSystem: "TSC", entityType: "Institution", entityName: "Payroll vs Deployment Alignment", discrepancyType: "Payment Mismatch", severity: "high", status: "detected", detectedDate: "2024-01-30" },
  ]);
});

router.get("/confidence-index", (_req, res) => {
  res.json([
    { system: "NEMIS", confidenceScore: 82.4, level: "high", completeness: 88.1, consistency: 79.3, lastReconciled: "2024-02-01" },
    { system: "KUCCPS", confidenceScore: 79.8, level: "high", completeness: 85.2, consistency: 76.1, lastReconciled: "2024-02-01" },
    { system: "TSC", confidenceScore: 86.2, level: "high", completeness: 91.4, consistency: 83.2, lastReconciled: "2024-01-31" },
    { system: "Treasury/IFMIS", confidenceScore: 91.5, level: "high", completeness: 94.8, consistency: 89.7, lastReconciled: "2024-01-30" },
    { system: "School Registry", confidenceScore: 67.3, level: "medium", completeness: 72.4, consistency: 64.1, lastReconciled: "2024-01-25" },
    { system: "CUE University Data", confidenceScore: 58.9, level: "medium", completeness: 64.2, consistency: 55.3, lastReconciled: "2024-01-20" },
  ]);
});

router.get("/stats", (_req, res) => {
  res.json({
    totalDiscrepancies: 1842,
    resolvedDiscrepancies: 1284,
    criticalDiscrepancies: 38,
    overallConfidenceScore: 78.4,
    systemsReconciled: 6,
    lastRunDate: "2024-02-01",
  });
});

export default router;
