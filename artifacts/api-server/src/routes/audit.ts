import { Router } from "express";

const router = Router();

const auditCases = [
  {
    id: "ac-001", caseNumber: "ACI-2024-001", title: "Ghost School Investigation — NEMIS ID 14729, Kwale",
    sourceModule: "Module 04", county: "Kwale", institution: "Msambweni Model Primary",
    caseType: "Ghost School", severity: "critical",
    status: "field_verification", financialExposure: 2300000, assignedTo: "Senior Auditor J. Mwangi",
    openedDate: "2024-01-18", lastUpdated: "2024-01-30",
    findings: "Zero teacher presence confirmed by field team. School building not operational. Enrollment records appear manufactured.",
    recommendedAction: "Recommend immediate capitation suspension and prosecution referral",
  },
  {
    id: "ac-002", caseNumber: "ACI-2024-002", title: "Mass Enrollment Fraud — Turkana North Sub-county",
    sourceModule: "Module 01", county: "Turkana", institution: "Multiple (14 schools)",
    caseType: "Enrollment Fraud", severity: "critical",
    status: "under_review", financialExposure: 18500000, assignedTo: "Investigation Team Alpha",
    openedDate: "2024-01-20", lastUpdated: "2024-01-28",
    findings: "Pattern consistent with coordinated enrollment inflation across 14 schools. Teacher deployment data shows maximum 3 teachers per school vs 400+ reported learners.",
    recommendedAction: "Field verification of all 14 schools; cross-reference with sub-county education office records",
  },
  {
    id: "ac-003", caseNumber: "ACI-2024-003", title: "Capitation Overpayment — Nairobi East",
    sourceModule: "Module 05", county: "Nairobi", institution: "47 Schools (Nairobi East)",
    caseType: "Funding Mismatch", severity: "high",
    status: "open", financialExposure: 34200000, assignedTo: "Finance Audit Unit",
    openedDate: "2024-01-25", lastUpdated: "2024-01-25",
    findings: "47 schools received capitation exceeding NEMIS-verified entitlement by 30-45%. Treasury disbursement records confirm overpayment.",
    recommendedAction: "Reconcile with Treasury/IFMIS; initiate recovery process for confirmed overpayments",
  },
  {
    id: "ac-004", caseNumber: "ACI-2024-004", title: "Duplicate Learner Records — Wajir County",
    sourceModule: "Module 01", county: "Wajir", institution: "Multiple",
    caseType: "Duplicate Learners", severity: "high",
    status: "resolved", financialExposure: 4200000, assignedTo: "Data Integrity Team",
    openedDate: "2023-12-10", lastUpdated: "2024-01-15",
    findings: "842 confirmed duplicate learner records identified across Wajir schools. NEMIS data now corrected.",
    recommendedAction: "Completed: Deregistered 842 duplicate records; capitation adjusted for next disbursement cycle",
  },
  {
    id: "ac-005", caseNumber: "ACI-2024-005", title: "Ghost School — Takaba Community Secondary, Mandera",
    sourceModule: "Module 04", county: "Mandera", institution: "Takaba Community Secondary",
    caseType: "Ghost School", severity: "critical",
    status: "escalated", financialExposure: 4100000, assignedTo: "Director of Audit",
    openedDate: "2024-01-22", lastUpdated: "2024-01-31",
    findings: "No TSC teacher records. No GPS-verified location. Enrollment spike pattern matches synthetic registration.",
    recommendedAction: "Escalated to Auditor-General for statutory investigation; criminal referral under consideration",
  },
  {
    id: "ac-006", caseNumber: "ACI-2024-006", title: "Infrastructure Overcrowding — Mombasa Central Schools",
    sourceModule: "Module 03", county: "Mombasa", institution: "23 Schools (Mombasa Central)",
    caseType: "Capacity Violation", severity: "high",
    status: "resolved", financialExposure: 0, assignedTo: "County Education Director",
    openedDate: "2023-11-15", lastUpdated: "2024-01-20",
    findings: "23 schools exceeding 180% capacity utilization. Emergency infrastructure response authorized.",
    recommendedAction: "Completed: Emergency KES 420M prefab classroom allocation approved by Cabinet Secretary",
  },
  {
    id: "ac-007", caseNumber: "ACI-2024-007", title: "NEMIS-KUCCPS Reconciliation Failure",
    sourceModule: "Module 06", county: "National", institution: "National — 2023 KCSE Cohort",
    caseType: "Data Discrepancy", severity: "medium",
    status: "under_review", financialExposure: 0, assignedTo: "Data & Analytics Unit",
    openedDate: "2024-01-28", lastUpdated: "2024-02-01",
    findings: "3,847 students placed by KUCCPS have no corresponding NEMIS secondary completion records.",
    recommendedAction: "Joint KUCCPS-KNEC data audit; establish 2024 cycle cross-validation protocol",
  },
  {
    id: "ac-008", caseNumber: "ACI-2024-008", title: "Teacher Payroll vs Deployment Mismatch",
    sourceModule: "Module 06", county: "National", institution: "Multiple — TSC vs IFMIS",
    caseType: "Payroll Fraud Risk", severity: "high",
    status: "open", financialExposure: 28400000, assignedTo: "TSC Audit Unit",
    openedDate: "2024-01-30", lastUpdated: "2024-01-30",
    findings: "1,284 teachers on TSC payroll not reflected in school deployment records for 2023.",
    recommendedAction: "Joint TSC-MoE verification exercise; refer confirmed cases to EACC",
  },
];

router.get("/cases", (req, res) => {
  const { status, severity } = req.query;
  let data = auditCases;
  if (status) data = data.filter(c => c.status === status);
  if (severity) data = data.filter(c => c.severity === severity);
  res.json(data);
});

router.get("/cases/:id", (req, res) => {
  const found = auditCases.find(c => c.id === req.params.id);
  if (!found) {
    res.status(404).json({ error: "Case not found" });
    return;
  }
  res.json(found);
});

router.get("/stats", (_req, res) => {
  res.json({
    totalCases: 83,
    openCases: 24,
    resolvedCases: 38,
    escalatedCases: 8,
    overdueCases: 12,
    avgTimeToClose: 21.4,
    totalFinancialExposure: 284200000,
    recoveredAmount: 42800000,
  });
});

router.get("/compliance-scorecard", (_req, res) => {
  res.json([
    { county: "Turkana", complianceScore: 28.4, openCases: 18, resolvedCases: 4, financialExposure: 62400000, trend: "worsening" },
    { county: "Mandera", complianceScore: 31.2, openCases: 14, resolvedCases: 6, financialExposure: 48200000, trend: "stable" },
    { county: "Kwale", complianceScore: 38.4, openCases: 12, resolvedCases: 8, financialExposure: 28400000, trend: "improving" },
    { county: "Wajir", complianceScore: 42.8, openCases: 10, resolvedCases: 12, financialExposure: 18400000, trend: "improving" },
    { county: "Garissa", complianceScore: 44.2, openCases: 9, resolvedCases: 9, financialExposure: 24200000, trend: "stable" },
    { county: "Nairobi", complianceScore: 62.4, openCases: 8, resolvedCases: 18, financialExposure: 34200000, trend: "improving" },
    { county: "Mombasa", complianceScore: 68.8, openCases: 4, resolvedCases: 14, financialExposure: 8400000, trend: "improving" },
    { county: "Kisumu", complianceScore: 71.2, openCases: 3, resolvedCases: 12, financialExposure: 6200000, trend: "stable" },
    { county: "Nakuru", complianceScore: 78.4, openCases: 2, resolvedCases: 14, financialExposure: 4200000, trend: "improving" },
    { county: "Kiambu", complianceScore: 84.2, openCases: 1, resolvedCases: 18, financialExposure: 1800000, trend: "improving" },
    { county: "Nyeri", complianceScore: 88.6, openCases: 1, resolvedCases: 16, financialExposure: 1200000, trend: "stable" },
    { county: "Murang'a", complianceScore: 91.4, openCases: 0, resolvedCases: 14, financialExposure: 0, trend: "improving" },
  ]);
});

router.patch("/cases/:id/status", (req, res) => {
  const { id } = req.params;
  const { status, assignedTo } = req.body as { status?: string; assignedTo?: string };
  const auditCase = auditCases.find(c => c.id === id);
  if (!auditCase) return res.status(404).json({ error: "Not found" });
  if (status) auditCase.status = status;
  if (assignedTo) auditCase.assignedTo = assignedTo;
  auditCase.lastUpdated = new Date().toISOString().split("T")[0];
  res.json(auditCase);
});

export default router;
