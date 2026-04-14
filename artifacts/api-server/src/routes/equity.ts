import { Router } from "express";

const router = Router();

const equityRegions = [
  { id: "eq-001", region: "Turkana North", county: "Turkana", equityScore: 22.4, equityLevel: "severe_disparity", enrollmentDensity: 18.2, genderParityIndex: 0.61, teacherRatio: 82.4, fundingPerLearner: 3200, isASAL: true },
  { id: "eq-002", region: "Mandera East", county: "Mandera", equityScore: 24.8, equityLevel: "severe_disparity", enrollmentDensity: 22.1, genderParityIndex: 0.58, teacherRatio: 78.2, fundingPerLearner: 3100, isASAL: true },
  { id: "eq-003", region: "Wajir South", county: "Wajir", equityScore: 28.3, equityLevel: "severe_disparity", enrollmentDensity: 28.4, genderParityIndex: 0.63, teacherRatio: 74.8, fundingPerLearner: 3400, isASAL: true },
  { id: "eq-004", region: "Garissa West", county: "Garissa", equityScore: 31.7, equityLevel: "severe_disparity", enrollmentDensity: 31.2, genderParityIndex: 0.66, teacherRatio: 70.1, fundingPerLearner: 3600, isASAL: true },
  { id: "eq-005", region: "Marsabit North", county: "Marsabit", equityScore: 34.2, equityLevel: "severe_disparity", enrollmentDensity: 24.8, genderParityIndex: 0.71, teacherRatio: 68.9, fundingPerLearner: 3800, isASAL: true },
  { id: "eq-006", region: "Lamu West", county: "Lamu", equityScore: 42.8, equityLevel: "moderate_disparity", enrollmentDensity: 48.2, genderParityIndex: 0.76, teacherRatio: 58.4, fundingPerLearner: 4200, isASAL: false },
  { id: "eq-007", region: "Kwale South", county: "Kwale", equityScore: 48.4, equityLevel: "moderate_disparity", enrollmentDensity: 62.8, genderParityIndex: 0.81, teacherRatio: 52.1, fundingPerLearner: 4800, isASAL: false },
  { id: "eq-008", region: "Kisumu East", county: "Kisumu", equityScore: 54.2, equityLevel: "moderate_disparity", enrollmentDensity: 182.4, genderParityIndex: 0.88, teacherRatio: 42.8, fundingPerLearner: 5200, isASAL: false },
  { id: "eq-009", region: "Nakuru East", county: "Nakuru", equityScore: 68.4, equityLevel: "high_equity", enrollmentDensity: 248.2, genderParityIndex: 0.94, teacherRatio: 34.2, fundingPerLearner: 6200, isASAL: false },
  { id: "eq-010", region: "Mombasa Central", county: "Mombasa", equityScore: 71.8, equityLevel: "high_equity", enrollmentDensity: 842.4, genderParityIndex: 0.97, teacherRatio: 32.8, fundingPerLearner: 6800, isASAL: false },
  { id: "eq-011", region: "Nairobi West", county: "Nairobi", equityScore: 74.2, equityLevel: "high_equity", enrollmentDensity: 1842.4, genderParityIndex: 0.98, teacherRatio: 28.4, fundingPerLearner: 7200, isASAL: false },
  { id: "eq-012", region: "Kiambu Central", county: "Kiambu", equityScore: 82.6, equityLevel: "high_equity", enrollmentDensity: 482.8, genderParityIndex: 1.01, teacherRatio: 26.2, fundingPerLearner: 7800, isASAL: false },
  { id: "eq-013", region: "Nyeri Central", county: "Nyeri", equityScore: 88.4, equityLevel: "high_equity", enrollmentDensity: 312.4, genderParityIndex: 1.02, teacherRatio: 24.8, fundingPerLearner: 8200, isASAL: false },
  { id: "eq-014", region: "Murang'a South", county: "Murang'a", equityScore: 84.2, equityLevel: "high_equity", enrollmentDensity: 284.2, genderParityIndex: 1.0, teacherRatio: 25.4, fundingPerLearner: 8000, isASAL: false },
];

router.get("/regional-scores", (_req, res) => {
  res.json(equityRegions);
});

router.get("/gender-parity", (_req, res) => {
  res.json([
    { id: "gp-001", county: "Nairobi", level: "Primary", maleEnrollment: 284200, femaleEnrollment: 281800, parityIndex: 0.99, trend: "stable", year: 2023 },
    { id: "gp-002", county: "Nairobi", level: "Secondary", maleEnrollment: 142800, femaleEnrollment: 141200, parityIndex: 0.99, trend: "improving", year: 2023 },
    { id: "gp-003", county: "Mandera", level: "Primary", maleEnrollment: 82400, femaleEnrollment: 48200, parityIndex: 0.59, trend: "worsening", year: 2023 },
    { id: "gp-004", county: "Mandera", level: "Secondary", maleEnrollment: 18400, femaleEnrollment: 7800, parityIndex: 0.42, trend: "stable", year: 2023 },
    { id: "gp-005", county: "Turkana", level: "Primary", maleEnrollment: 68400, femaleEnrollment: 42100, parityIndex: 0.62, trend: "improving", year: 2023 },
    { id: "gp-006", county: "Turkana", level: "Secondary", maleEnrollment: 14200, femaleEnrollment: 7400, parityIndex: 0.52, trend: "improving", year: 2023 },
    { id: "gp-007", county: "Kiambu", level: "Secondary", maleEnrollment: 124200, femaleEnrollment: 126800, parityIndex: 1.02, trend: "stable", year: 2023 },
    { id: "gp-008", county: "Nyeri", level: "Secondary", maleEnrollment: 48200, femaleEnrollment: 49100, parityIndex: 1.02, trend: "improving", year: 2023 },
  ]);
});

router.get("/underserved", (_req, res) => {
  res.json(equityRegions.filter(r => r.equityLevel !== "high_equity"));
});

router.get("/stats", (_req, res) => {
  res.json({
    regionsAnalyzed: 284,
    severeDisparityRegions: 47,
    asalRegions: 84,
    avgGenderParityIndex: 0.84,
    nationalEquityScore: 64.3,
    underservedLearners: 1842000,
  });
});

export default router;
