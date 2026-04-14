import { Router } from "express";

const router = Router();

router.get("/cohorts", (_req, res) => {
  res.json([
    { id: "coh-001", cohortYear: 2020, level: "Primary → JSS", county: "Nairobi", startCount: 42800, currentCount: 38200, attritionRate: 10.7, transitionRate: 89.3 },
    { id: "coh-002", cohortYear: 2020, level: "Primary → JSS", county: "Mombasa", startCount: 18400, currentCount: 15800, attritionRate: 14.1, transitionRate: 85.9 },
    { id: "coh-003", cohortYear: 2020, level: "Primary → JSS", county: "Kisumu", startCount: 22100, currentCount: 18400, attritionRate: 16.7, transitionRate: 83.3 },
    { id: "coh-004", cohortYear: 2020, level: "Primary → JSS", county: "Mandera", startCount: 8200, currentCount: 5100, attritionRate: 37.8, transitionRate: 62.2 },
    { id: "coh-005", cohortYear: 2020, level: "Primary → JSS", county: "Turkana", startCount: 9800, currentCount: 5840, attritionRate: 40.4, transitionRate: 59.6 },
    { id: "coh-006", cohortYear: 2021, level: "JSS → Secondary", county: "Nairobi", startCount: 38200, currentCount: 34500, attritionRate: 9.7, transitionRate: 90.3 },
    { id: "coh-007", cohortYear: 2021, level: "JSS → Secondary", county: "Garissa", startCount: 6400, currentCount: 3800, attritionRate: 40.6, transitionRate: 59.4 },
    { id: "coh-008", cohortYear: 2022, level: "Secondary → Tertiary", county: "Kiambu", startCount: 21000, currentCount: 16800, attritionRate: 20.0, transitionRate: 80.0 },
    { id: "coh-009", cohortYear: 2022, level: "Secondary → Tertiary", county: "Wajir", startCount: 4200, currentCount: 1890, attritionRate: 55.0, transitionRate: 45.0 },
  ]);
});

router.get("/hotspots", (_req, res) => {
  res.json([
    { id: "hs-001", region: "Turkana North", county: "Turkana", attritionRate: 45.2, affectedLearners: 12400, primaryCause: "Pastoralist mobility & drought", riskLevel: "high" },
    { id: "hs-002", region: "Mandera East", county: "Mandera", attritionRate: 42.8, affectedLearners: 8700, primaryCause: "Early marriage (girls) & poverty", riskLevel: "high" },
    { id: "hs-003", region: "Wajir South", county: "Wajir", attritionRate: 38.6, affectedLearners: 6200, primaryCause: "Distance to school & insecurity", riskLevel: "high" },
    { id: "hs-004", region: "Garissa Town", county: "Garissa", attritionRate: 34.1, affectedLearners: 5800, primaryCause: "Economic hardship", riskLevel: "high" },
    { id: "hs-005", region: "Lamu West", county: "Lamu", attritionRate: 28.4, affectedLearners: 3100, primaryCause: "Low completion rates at JSS transition", riskLevel: "high" },
    { id: "hs-006", region: "Kisumu East", county: "Kisumu", attritionRate: 22.3, affectedLearners: 4200, primaryCause: "Teen pregnancy & child labor", riskLevel: "medium" },
    { id: "hs-007", region: "Kwale Coast", county: "Kwale", attritionRate: 19.8, affectedLearners: 3800, primaryCause: "Low family income", riskLevel: "medium" },
    { id: "hs-008", region: "Nakuru Town", county: "Nakuru", attritionRate: 12.4, affectedLearners: 2800, primaryCause: "Urban migration & informal settlement", riskLevel: "medium" },
  ]);
});

router.get("/transition-rates", (_req, res) => {
  res.json([
    { id: "tr-001", fromLevel: "Primary", toLevel: "JSS", county: "Nairobi", rate: 89.3, nationalAverage: 74.2, deviation: 15.1, year: 2023 },
    { id: "tr-002", fromLevel: "Primary", toLevel: "JSS", county: "Kiambu", rate: 91.7, nationalAverage: 74.2, deviation: 17.5, year: 2023 },
    { id: "tr-003", fromLevel: "Primary", toLevel: "JSS", county: "Mombasa", rate: 82.4, nationalAverage: 74.2, deviation: 8.2, year: 2023 },
    { id: "tr-004", fromLevel: "Primary", toLevel: "JSS", county: "Mandera", rate: 55.6, nationalAverage: 74.2, deviation: -18.6, year: 2023 },
    { id: "tr-005", fromLevel: "Primary", toLevel: "JSS", county: "Turkana", rate: 52.1, nationalAverage: 74.2, deviation: -22.1, year: 2023 },
    { id: "tr-006", fromLevel: "JSS", toLevel: "Secondary", county: "Nairobi", rate: 88.1, nationalAverage: 68.4, deviation: 19.7, year: 2023 },
    { id: "tr-007", fromLevel: "JSS", toLevel: "Secondary", county: "Garissa", rate: 44.8, nationalAverage: 68.4, deviation: -23.6, year: 2023 },
    { id: "tr-008", fromLevel: "Secondary", toLevel: "Tertiary", county: "Nyeri", rate: 72.3, nationalAverage: 44.8, deviation: 27.5, year: 2023 },
    { id: "tr-009", fromLevel: "Secondary", toLevel: "Tertiary", county: "Wajir", rate: 18.2, nationalAverage: 44.8, deviation: -26.6, year: 2023 },
  ]);
});

router.get("/early-warnings", (_req, res) => {
  res.json([
    { id: "ew-001", schoolName: "Lokichar Girls Primary", county: "Turkana", warningType: "High Dropout Risk", riskScore: 94, affectedLearners: 320, recommendedAction: "Deploy social worker; coordinate with county ASAL support program", flaggedDate: "2024-02-01" },
    { id: "ew-002", schoolName: "Rhamu Mixed Primary", county: "Mandera", warningType: "Persistent Low Transition", riskScore: 91, affectedLearners: 186, recommendedAction: "Investigate barriers; engage community leaders on education value", flaggedDate: "2024-02-03" },
    { id: "ew-003", schoolName: "Wajir Girls Secondary", county: "Wajir", warningType: "Gender Disparity Spike", riskScore: 88, affectedLearners: 142, recommendedAction: "Girls' bursary program referral; mentorship program activation", flaggedDate: "2024-02-05" },
    { id: "ew-004", schoolName: "Kibera Community School", county: "Nairobi", warningType: "Abnormal Dropout Rate", riskScore: 78, affectedLearners: 410, recommendedAction: "Livelihood impact assessment; re-engagement drive in community", flaggedDate: "2024-02-07" },
    { id: "ew-005", schoolName: "Msambweni Secondary", county: "Kwale", warningType: "Declining Cohort", riskScore: 72, affectedLearners: 95, recommendedAction: "Review school feeding program; identify economic barriers", flaggedDate: "2024-02-09" },
  ]);
});

export default router;
