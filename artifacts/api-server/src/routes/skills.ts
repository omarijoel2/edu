import { Router } from "express";

const router = Router();

router.get("/gap-analysis", (_req, res) => {
  res.json([
    { id: "sg-001", sector: "Information & Communications Technology", discipline: "Software Engineering", annualGraduates: 4820, marketDemand: 18400, gapCount: 13580, gapType: "shortage", region: "National" },
    { id: "sg-002", sector: "Information & Communications Technology", discipline: "Data Science & Analytics", annualGraduates: 1200, marketDemand: 9800, gapCount: 8600, gapType: "shortage", region: "National" },
    { id: "sg-003", sector: "Health", discipline: "Nursing", annualGraduates: 8400, marketDemand: 22000, gapCount: 13600, gapType: "shortage", region: "National" },
    { id: "sg-004", sector: "Engineering", discipline: "Civil Engineering", annualGraduates: 3200, marketDemand: 8400, gapCount: 5200, gapType: "shortage", region: "National" },
    { id: "sg-005", sector: "Engineering", discipline: "Electrical Engineering", annualGraduates: 2800, marketDemand: 7200, gapCount: 4400, gapType: "shortage", region: "National" },
    { id: "sg-006", sector: "Education", discipline: "Secondary Teaching (Arts)", annualGraduates: 12400, marketDemand: 4200, gapCount: -8200, gapType: "oversupply", region: "National" },
    { id: "sg-007", sector: "Education", discipline: "Secondary Teaching (Science)", annualGraduates: 6800, marketDemand: 8100, gapCount: 1300, gapType: "shortage", region: "National" },
    { id: "sg-008", sector: "Agriculture", discipline: "Agricultural Extension", annualGraduates: 4800, marketDemand: 2100, gapCount: -2700, gapType: "oversupply", region: "National" },
    { id: "sg-009", sector: "Social Sciences", discipline: "History & Government", annualGraduates: 8200, marketDemand: 1800, gapCount: -6400, gapType: "oversupply", region: "National" },
    { id: "sg-010", sector: "Finance", discipline: "Accounting & Finance", annualGraduates: 9800, marketDemand: 12400, gapCount: 2600, gapType: "shortage", region: "National" },
    { id: "sg-011", sector: "Health", discipline: "Clinical Medicine", annualGraduates: 3200, marketDemand: 5800, gapCount: 2600, gapType: "shortage", region: "National" },
    { id: "sg-012", sector: "Construction", discipline: "Architecture", annualGraduates: 1400, marketDemand: 2200, gapCount: 800, gapType: "shortage", region: "National" },
  ]);
});

router.get("/alignment-index", (_req, res) => {
  res.json([
    { id: "sa-001", sector: "Information & Communications Technology", alignmentScore: 31.2, alignmentStatus: "severe_mismatch", trend: "worsening", keyShortages: ["Software Engineers", "Data Scientists", "Cybersecurity Analysts"], keyOversupply: [] },
    { id: "sa-002", sector: "Health & Medicine", alignmentScore: 48.6, alignmentStatus: "moderate_mismatch", trend: "improving", keyShortages: ["Nurses", "Clinical Officers", "Radiographers"], keyOversupply: ["General Public Health Officers"] },
    { id: "sa-003", sector: "Engineering", alignmentScore: 52.4, alignmentStatus: "moderate_mismatch", trend: "stable", keyShortages: ["Civil Engineers", "Electrical Engineers"], keyOversupply: ["Agricultural Engineers"] },
    { id: "sa-004", sector: "Education", alignmentScore: 61.8, alignmentStatus: "moderate_mismatch", trend: "worsening", keyShortages: ["STEM Teachers", "Special Needs Teachers"], keyOversupply: ["Arts Teachers", "Social Studies Teachers"] },
    { id: "sa-005", sector: "Finance & Accounting", alignmentScore: 74.3, alignmentStatus: "aligned", trend: "stable", keyShortages: ["Actuaries", "Financial Analysts"], keyOversupply: [] },
    { id: "sa-006", sector: "Agriculture", alignmentScore: 44.2, alignmentStatus: "moderate_mismatch", trend: "worsening", keyShortages: ["Precision Agriculture Specialists"], keyOversupply: ["General Agricultural Officers", "Extension Workers"] },
    { id: "sa-007", sector: "Social Sciences", alignmentScore: 22.8, alignmentStatus: "severe_mismatch", trend: "worsening", keyShortages: [], keyOversupply: ["Historians", "Sociologists", "Philosophers", "Political Scientists"] },
    { id: "sa-008", sector: "Manufacturing & Trades", alignmentScore: 38.4, alignmentStatus: "severe_mismatch", trend: "stable", keyShortages: ["Technicians", "Electricians", "Plumbers", "Welders"], keyOversupply: [] },
  ]);
});

router.get("/stats", (_req, res) => {
  res.json({
    sectorsAnalyzed: 14,
    severelyMisaligned: 4,
    criticalShortages: 8,
    criticalOversupply: 6,
    nationalAlignmentIndex: 61.8,
  });
});

export default router;
