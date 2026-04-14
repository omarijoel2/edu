import { Router } from "express";

const router = Router();

router.get("/anomalies", (req, res) => {
  const { riskLevel } = req.query;
  let anomalies = [
    { id: "ea-001", schoolName: "Lokichar Primary School", county: "Turkana", subcounty: "Turkana Central", anomalyType: "Enrollment Spike", currentEnrollment: 1840, previousEnrollment: 412, changePercent: 346.6, riskLevel: "high", flaggedDate: "2024-01-15", status: "Under Investigation" },
    { id: "ea-002", schoolName: "Hagadera Secondary School", county: "Garissa", subcounty: "Dadaab", anomalyType: "Inconsistent Trend", currentEnrollment: 2103, previousEnrollment: 812, changePercent: 159.0, riskLevel: "high", flaggedDate: "2024-01-18", status: "Flagged" },
    { id: "ea-003", schoolName: "Eldas Primary School", county: "Wajir", subcounty: "Eldas", anomalyType: "Sudden Enrollment Drop", currentEnrollment: 89, previousEnrollment: 623, changePercent: -85.7, riskLevel: "high", flaggedDate: "2024-01-20", status: "Under Investigation" },
    { id: "ea-004", schoolName: "Msambweni Girls Secondary", county: "Kwale", subcounty: "Msambweni", anomalyType: "Enrollment Spike", currentEnrollment: 1204, previousEnrollment: 398, changePercent: 202.5, riskLevel: "high", flaggedDate: "2024-01-22", status: "Flagged" },
    { id: "ea-005", schoolName: "Moyale Mixed Primary", county: "Marsabit", subcounty: "Moyale", anomalyType: "Duplicate Records Detected", currentEnrollment: 847, previousEnrollment: 421, changePercent: 101.2, riskLevel: "high", flaggedDate: "2024-01-25", status: "Resolved" },
    { id: "ea-006", schoolName: "Westlands Academy Primary", county: "Nairobi", subcounty: "Westlands", anomalyType: "Enrollment Spike", currentEnrollment: 2840, previousEnrollment: 1920, changePercent: 47.9, riskLevel: "medium", flaggedDate: "2024-01-28", status: "Flagged" },
    { id: "ea-007", schoolName: "Kibera Primary School", county: "Nairobi", subcounty: "Langata", anomalyType: "Irregular Pattern", currentEnrollment: 3102, previousEnrollment: 2198, changePercent: 41.1, riskLevel: "medium", flaggedDate: "2024-02-01", status: "Under Review" },
    { id: "ea-008", schoolName: "Likoni Secondary School", county: "Mombasa", subcounty: "Likoni", anomalyType: "Enrollment Drop", currentEnrollment: 341, previousEnrollment: 520, changePercent: -34.4, riskLevel: "medium", flaggedDate: "2024-02-05", status: "Flagged" },
    { id: "ea-009", schoolName: "Nakuru Township Primary", county: "Nakuru", subcounty: "Nakuru East", anomalyType: "Grade Imbalance", currentEnrollment: 1820, previousEnrollment: 1690, changePercent: 7.7, riskLevel: "low", flaggedDate: "2024-02-08", status: "Reviewed" },
    { id: "ea-010", schoolName: "Eldoret North Primary", county: "Uasin Gishu", subcounty: "Eldoret North", anomalyType: "Minor Inconsistency", currentEnrollment: 1105, previousEnrollment: 1020, changePercent: 8.3, riskLevel: "low", flaggedDate: "2024-02-10", status: "Resolved" },
  ];
  if (riskLevel) {
    anomalies = anomalies.filter(a => a.riskLevel === riskLevel);
  }
  res.json(anomalies);
});

router.get("/duplicates", (_req, res) => {
  res.json([
    { id: "dl-001", learnerName: "Ahmed Omar Hassan", schoolA: "Habaswein Primary", schoolB: "Wajir Township Primary", county: "Wajir", confidenceScore: 97.2, matchBasis: "Name + DOB + Gender", status: "Confirmed Duplicate" },
    { id: "dl-002", learnerName: "Fatuma Ali Mohamed", schoolA: "Dadaab Secondary", schoolB: "Hagadera Girls Secondary", county: "Garissa", confidenceScore: 94.8, matchBasis: "National ID + Name", status: "Under Review" },
    { id: "dl-003", learnerName: "David Kipchoge Otieno", schoolA: "Eldoret North Primary", schoolB: "Racecourse Primary School", county: "Uasin Gishu", confidenceScore: 89.3, matchBasis: "Name + DOB", status: "Under Review" },
    { id: "dl-004", learnerName: "Mary Wanjiku Kamau", schoolA: "Limuru Girls Secondary", schoolB: "Kiambu Secondary School", county: "Kiambu", confidenceScore: 86.1, matchBasis: "Name + DOB + School History", status: "Potential Duplicate" },
    { id: "dl-005", learnerName: "Hassan Abdi Nur", schoolA: "Mandera Primary School", schoolB: "Rhamu Primary School", county: "Mandera", confidenceScore: 91.5, matchBasis: "Name + Gender + DOB", status: "Confirmed Duplicate" },
    { id: "dl-006", learnerName: "Grace Achieng Onyango", schoolA: "Kisumu Academy", schoolB: "Kisumu Boys Primary", county: "Kisumu", confidenceScore: 78.4, matchBasis: "Name + DOB", status: "Potential Duplicate" },
    { id: "dl-007", learnerName: "James Mwangi Kariuki", schoolA: "Thika High School", schoolB: "Murang'a Boys Secondary", county: "Murang'a", confidenceScore: 82.7, matchBasis: "National ID + Name", status: "Under Review" },
  ]);
});

router.get("/integrity-scores", (_req, res) => {
  res.json([
    { entityId: "county-001", entityName: "Turkana County", entityType: "county", score: 42.1, confidence: "low", lastValidated: "2024-01-30" },
    { entityId: "county-002", entityName: "Mandera County", entityType: "county", score: 44.8, confidence: "low", lastValidated: "2024-01-30" },
    { entityId: "county-003", entityName: "Wajir County", entityType: "county", score: 48.3, confidence: "low", lastValidated: "2024-01-30" },
    { entityId: "county-004", entityName: "Kwale County", entityType: "county", score: 56.7, confidence: "medium", lastValidated: "2024-01-30" },
    { entityId: "county-005", entityName: "Garissa County", entityType: "county", score: 51.2, confidence: "medium", lastValidated: "2024-01-30" },
    { entityId: "county-006", entityName: "Nairobi County", entityType: "county", score: 78.9, confidence: "high", lastValidated: "2024-02-01" },
    { entityId: "county-007", entityName: "Mombasa County", entityType: "county", score: 81.4, confidence: "high", lastValidated: "2024-02-01" },
    { entityId: "county-008", entityName: "Kiambu County", entityType: "county", score: 88.6, confidence: "high", lastValidated: "2024-02-01" },
    { entityId: "county-009", entityName: "Murang'a County", entityType: "county", score: 91.3, confidence: "high", lastValidated: "2024-02-01" },
    { entityId: "county-010", entityName: "Nyeri County", entityType: "county", score: 93.7, confidence: "high", lastValidated: "2024-02-01" },
  ]);
});

router.get("/stats", (_req, res) => {
  res.json({
    totalAnomalies: 347,
    highRisk: 89,
    mediumRisk: 182,
    duplicateRecords: 4218,
    avgIntegrityScore: 82.1,
    schoolsValidated: 28394,
  });
});

export default router;
