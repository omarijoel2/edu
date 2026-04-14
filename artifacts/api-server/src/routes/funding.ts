import { Router } from "express";

const router = Router();

const fundingData = [
  { id: "fd-001", schoolName: "Takaba Community Secondary", county: "Mandera", level: "Secondary", verifiedEnrollment: 0, expectedFunding: 0, actualFunding: 4100000, variance: 4100000, variancePercent: 100, riskLevel: "high", period: "FY2023/24 Term 1", investigationStatus: "pending" },
  { id: "fd-002", schoolName: "Msambweni Model Primary", county: "Kwale", level: "Primary", verifiedEnrollment: 0, expectedFunding: 0, actualFunding: 2300000, variance: 2300000, variancePercent: 100, riskLevel: "high", period: "FY2023/24 Term 1", investigationStatus: "pending" },
  { id: "fd-003", schoolName: "Langata North Primary", county: "Nairobi", level: "Primary", verifiedEnrollment: 1268, expectedFunding: 4183200, actualFunding: 6072000, variance: -1888800, variancePercent: -45.1, riskLevel: "high", period: "FY2023/24 Term 1", investigationStatus: "investigating" },
  { id: "fd-004", schoolName: "Kasarani Mixed Secondary", county: "Nairobi", level: "Secondary", verifiedEnrollment: 820, expectedFunding: 9840000, actualFunding: 11780000, variance: -1940000, variancePercent: -19.7, riskLevel: "high", period: "FY2023/24 Term 1", investigationStatus: "pending" },
  { id: "fd-005", schoolName: "Kisumu Boys High School", county: "Kisumu", level: "Secondary", verifiedEnrollment: 980, expectedFunding: 11760000, actualFunding: 13240000, variance: -1480000, variancePercent: -12.6, riskLevel: "medium", period: "FY2023/24 Term 1", investigationStatus: "pending" },
  { id: "fd-006", schoolName: "Rongai Secondary School", county: "Nakuru", level: "Secondary", verifiedEnrollment: 480, expectedFunding: 5760000, actualFunding: 5620000, variance: 140000, variancePercent: 2.4, riskLevel: "low", period: "FY2023/24 Term 1", investigationStatus: "resolved" },
  { id: "fd-007", schoolName: "Marsabit Secondary School", county: "Marsabit", level: "Secondary", verifiedEnrollment: 180, expectedFunding: 2160000, actualFunding: 1840000, variance: 320000, variancePercent: 14.8, riskLevel: "medium", period: "FY2023/24 Term 1", investigationStatus: "pending" },
  { id: "fd-008", schoolName: "Wajir Boys Secondary", county: "Wajir", level: "Secondary", verifiedEnrollment: 142, expectedFunding: 1704000, actualFunding: 1420000, variance: 284000, variancePercent: 16.7, riskLevel: "medium", period: "FY2023/24 Term 1", investigationStatus: "pending" },
  { id: "fd-009", schoolName: "Nyeri Primary School", county: "Nyeri", level: "Primary", verifiedEnrollment: 750, expectedFunding: 2475000, actualFunding: 2480000, variance: -5000, variancePercent: -0.2, riskLevel: "low", period: "FY2023/24 Term 1", investigationStatus: "resolved" },
  { id: "fd-010", schoolName: "Starehe Boys Centre", county: "Nairobi", level: "Secondary", verifiedEnrollment: 800, expectedFunding: 9600000, actualFunding: 9580000, variance: 20000, variancePercent: 0.2, riskLevel: "low", period: "FY2023/24 Term 1", investigationStatus: "resolved" },
];

router.get("/alignment", (_req, res) => {
  res.json(fundingData);
});

router.get("/discrepancies", (_req, res) => {
  res.json(fundingData.filter(f => Math.abs(f.variancePercent) > 10));
});

router.get("/stats", (_req, res) => {
  res.json({
    totalBudget: 48200000000,
    totalDisbursed: 49980000000,
    totalVariance: 1780000000,
    overfundedInstitutions: 3218,
    underfundedInstitutions: 1842,
    estimatedLeakage: 4280000000,
    avgVariancePercent: -4.7,
  });
});

router.patch("/discrepancies/:id/status", (req, res) => {
  const { id } = req.params;
  const { investigationStatus } = req.body as { investigationStatus: string };
  const record = fundingData.find(f => f.id === id);
  if (!record) return res.status(404).json({ error: "Not found" });
  record.investigationStatus = investigationStatus;
  res.json(record);
});

export default router;
