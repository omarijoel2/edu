import { Router } from "express";

const router = Router();

const ghostSchools = [
  { id: "gs-001", schoolName: "Msambweni Model Primary", county: "Kwale", subcounty: "Msambweni", riskScore: 96, riskLevel: "high", flaggedReasons: ["Zero verified teacher presence", "No exam participation 2022-2023", "Capitation received continuously"], reportedEnrollment: 842, verifiedTeachers: 0, fundingReceived: 2300000, financialExposure: 2300000, status: "Under Investigation" },
  { id: "gs-002", schoolName: "Takaba Community Secondary", county: "Mandera", subcounty: "Mandera West", riskScore: 93, riskLevel: "high", flaggedReasons: ["Enrollment spike >300%", "No TSC teacher records", "No GPS-verified school location"], reportedEnrollment: 1240, verifiedTeachers: 0, fundingReceived: 4100000, financialExposure: 4100000, status: "Flagged" },
  { id: "gs-003", schoolName: "Lokichoggio Girls Secondary", county: "Turkana", subcounty: "Turkana West", riskScore: 91, riskLevel: "high", flaggedReasons: ["Capitation without activity signals", "1 teacher listed for 800 learners"], reportedEnrollment: 800, verifiedTeachers: 1, fundingReceived: 2640000, financialExposure: 2600000, status: "Field Verification" },
  { id: "gs-004", schoolName: "Habaswein JSS", county: "Wajir", subcounty: "Wajir East", riskScore: 88, riskLevel: "high", flaggedReasons: ["Sudden creation + rapid enrollment", "No school registry match"], reportedEnrollment: 620, verifiedTeachers: 2, fundingReceived: 1860000, financialExposure: 1800000, status: "Under Investigation" },
  { id: "gs-005", schoolName: "Langata North Primary", county: "Nairobi", subcounty: "Langata", riskScore: 74, riskLevel: "medium", flaggedReasons: ["Enrollment vs teacher ratio mismatch", "Capitation 45% above entitlement"], reportedEnrollment: 1840, verifiedTeachers: 4, fundingReceived: 6072000, financialExposure: 1870000, status: "Flagged" },
  { id: "gs-006", schoolName: "Isiolo Township Mixed Secondary", county: "Isiolo", subcounty: "Isiolo North", riskScore: 71, riskLevel: "medium", flaggedReasons: ["Inconsistent enrollment data NEMIS vs registry"], reportedEnrollment: 620, verifiedTeachers: 8, fundingReceived: 2046000, financialExposure: 620000, status: "Under Review" },
  { id: "gs-007", schoolName: "Naivasha Mixed Primary", county: "Nakuru", subcounty: "Naivasha", riskScore: 45, riskLevel: "medium", flaggedReasons: ["Minor data inconsistency flagged"], reportedEnrollment: 980, verifiedTeachers: 18, fundingReceived: 3234000, financialExposure: 180000, status: "Reviewed" },
];

const ghostLearners = [
  { id: "gl-001", referenceId: "NMS-2024-0091284", school: "Takaba Community Secondary", county: "Mandera", detectionMethod: "Batch profile creation pattern", confidenceScore: 97.8, financialImpact: 18200, status: "Confirmed" },
  { id: "gl-002", referenceId: "NMS-2024-0091285", school: "Takaba Community Secondary", county: "Mandera", detectionMethod: "Batch profile creation pattern", confidenceScore: 97.8, financialImpact: 18200, status: "Confirmed" },
  { id: "gl-003", referenceId: "NMS-2024-0091286", school: "Takaba Community Secondary", county: "Mandera", detectionMethod: "Identical attributes cluster", confidenceScore: 96.1, financialImpact: 18200, status: "Confirmed" },
  { id: "gl-004", referenceId: "NMS-2023-1147823", school: "Lokichar Primary", county: "Turkana", detectionMethod: "Cross-school duplicate match", confidenceScore: 94.3, financialImpact: 12800, status: "Under Review" },
  { id: "gl-005", referenceId: "NMS-2023-0984521", school: "Msambweni Model Primary", county: "Kwale", detectionMethod: "No assessment participation + zero teacher", confidenceScore: 98.2, financialImpact: 15600, status: "Confirmed" },
  { id: "gl-006", referenceId: "NMS-2024-0234891", school: "Langata North Primary", county: "Nairobi", detectionMethod: "Enrollment-funding anomaly", confidenceScore: 71.4, financialImpact: 9800, status: "Potential" },
  { id: "gl-007", referenceId: "NMS-2024-0567234", school: "Habaswein JSS", county: "Wajir", detectionMethod: "Cross-school duplicate match", confidenceScore: 88.9, financialImpact: 12400, status: "Under Review" },
];

router.get("/schools", (req, res) => {
  const { riskLevel } = req.query;
  let data = ghostSchools;
  if (riskLevel) {
    data = data.filter(g => g.riskLevel === riskLevel);
  }
  res.json(data);
});

router.get("/learners", (_req, res) => {
  res.json(ghostLearners);
});

router.patch("/schools/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body as { status: string };
  const record = ghostSchools.find(s => s.id === id);
  if (!record) return res.status(404).json({ error: "Not found" });
  record.status = status;
  res.json(record);
});

router.patch("/learners/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body as { status: string };
  const record = ghostLearners.find(l => l.id === id);
  if (!record) return res.status(404).json({ error: "Not found" });
  record.status = status;
  res.json(record);
});

router.get("/stats", (_req, res) => {
  res.json({
    flaggedSchools: 247,
    highRiskSchools: 89,
    totalFinancialExposure: 142800000,
    suspectedGhostLearners: 18420,
    casesUnderInvestigation: 38,
    resolvedCases: 124,
  });
});

export default router;
