import { Router } from "express";

const router = Router();

// ─── Core regional scores (enhanced) ─────────────────────────────────────────

const equityRegions = [
  { id: "eq-001", region: "Turkana North",   county: "Turkana",  equityScore: 22.4, equityLevel: "severe_disparity",   enrollmentDensity: 18.2,   genderParityIndex: 0.61, teacherRatio: 82.4, fundingPerLearner: 3200, isASAL: true,  population: 214000, schoolCount: 189,  netEnrollmentRate: 38.2, dropoutRate: 18.4, completionRate: 41.2, subCounties: 6 },
  { id: "eq-002", region: "Mandera East",    county: "Mandera",  equityScore: 24.8, equityLevel: "severe_disparity",   enrollmentDensity: 22.1,   genderParityIndex: 0.58, teacherRatio: 78.2, fundingPerLearner: 3100, isASAL: true,  population: 192000, schoolCount: 162,  netEnrollmentRate: 34.8, dropoutRate: 22.1, completionRate: 36.4, subCounties: 5 },
  { id: "eq-003", region: "Wajir South",     county: "Wajir",    equityScore: 28.3, equityLevel: "severe_disparity",   enrollmentDensity: 28.4,   genderParityIndex: 0.63, teacherRatio: 74.8, fundingPerLearner: 3400, isASAL: true,  population: 168000, schoolCount: 148,  netEnrollmentRate: 38.4, dropoutRate: 19.8, completionRate: 38.2, subCounties: 5 },
  { id: "eq-004", region: "Garissa West",    county: "Garissa",  equityScore: 31.7, equityLevel: "severe_disparity",   enrollmentDensity: 31.2,   genderParityIndex: 0.66, teacherRatio: 70.1, fundingPerLearner: 3600, isASAL: true,  population: 178000, schoolCount: 172,  netEnrollmentRate: 41.2, dropoutRate: 17.2, completionRate: 42.8, subCounties: 6 },
  { id: "eq-005", region: "Marsabit North",  county: "Marsabit", equityScore: 34.2, equityLevel: "severe_disparity",   enrollmentDensity: 24.8,   genderParityIndex: 0.71, teacherRatio: 68.9, fundingPerLearner: 3800, isASAL: true,  population: 94000,  schoolCount: 128,  netEnrollmentRate: 42.8, dropoutRate: 16.4, completionRate: 44.2, subCounties: 4 },
  { id: "eq-006", region: "Lamu West",       county: "Lamu",     equityScore: 42.8, equityLevel: "moderate_disparity", enrollmentDensity: 48.2,   genderParityIndex: 0.76, teacherRatio: 58.4, fundingPerLearner: 4200, isASAL: false, population: 72000,  schoolCount: 88,   netEnrollmentRate: 58.4, dropoutRate: 12.8, completionRate: 56.2, subCounties: 2 },
  { id: "eq-007", region: "Kwale South",     county: "Kwale",    equityScore: 48.4, equityLevel: "moderate_disparity", enrollmentDensity: 62.8,   genderParityIndex: 0.81, teacherRatio: 52.1, fundingPerLearner: 4800, isASAL: false, population: 218000, schoolCount: 248,  netEnrollmentRate: 64.2, dropoutRate: 11.4, completionRate: 62.4, subCounties: 4 },
  { id: "eq-008", region: "Kisumu East",     county: "Kisumu",   equityScore: 54.2, equityLevel: "moderate_disparity", enrollmentDensity: 182.4,  genderParityIndex: 0.88, teacherRatio: 42.8, fundingPerLearner: 5200, isASAL: false, population: 402000, schoolCount: 428,  netEnrollmentRate: 72.8, dropoutRate: 9.2,  completionRate: 68.4, subCounties: 7 },
  { id: "eq-009", region: "Kilifi East",     county: "Kilifi",   equityScore: 51.8, equityLevel: "moderate_disparity", enrollmentDensity: 88.4,   genderParityIndex: 0.82, teacherRatio: 49.2, fundingPerLearner: 4900, isASAL: false, population: 384000, schoolCount: 418,  netEnrollmentRate: 68.4, dropoutRate: 10.8, completionRate: 64.8, subCounties: 8 },
  { id: "eq-010", region: "Nakuru East",     county: "Nakuru",   equityScore: 68.4, equityLevel: "high_equity",        enrollmentDensity: 248.2,  genderParityIndex: 0.94, teacherRatio: 34.2, fundingPerLearner: 6200, isASAL: false, population: 640000, schoolCount: 842,  netEnrollmentRate: 82.4, dropoutRate: 6.8,  completionRate: 78.4, subCounties: 11 },
  { id: "eq-011", region: "Mombasa Central", county: "Mombasa",  equityScore: 71.8, equityLevel: "high_equity",        enrollmentDensity: 842.4,  genderParityIndex: 0.97, teacherRatio: 32.8, fundingPerLearner: 6800, isASAL: false, population: 1208000,schoolCount: 684,  netEnrollmentRate: 84.2, dropoutRate: 5.8,  completionRate: 81.8, subCounties: 6 },
  { id: "eq-012", region: "Nairobi West",    county: "Nairobi",  equityScore: 74.2, equityLevel: "high_equity",        enrollmentDensity: 1842.4, genderParityIndex: 0.98, teacherRatio: 28.4, fundingPerLearner: 7200, isASAL: false, population: 4398000,schoolCount: 2184, netEnrollmentRate: 86.8, dropoutRate: 4.2,  completionRate: 84.2, subCounties: 17 },
  { id: "eq-013", region: "Kiambu Central",  county: "Kiambu",   equityScore: 82.6, equityLevel: "high_equity",        enrollmentDensity: 482.8,  genderParityIndex: 1.01, teacherRatio: 26.2, fundingPerLearner: 7800, isASAL: false, population: 2484000,schoolCount: 1842, netEnrollmentRate: 89.4, dropoutRate: 3.4,  completionRate: 87.8, subCounties: 12 },
  { id: "eq-014", region: "Nyeri Central",   county: "Nyeri",    equityScore: 88.4, equityLevel: "high_equity",        enrollmentDensity: 312.4,  genderParityIndex: 1.02, teacherRatio: 24.8, fundingPerLearner: 8200, isASAL: false, population: 762000, schoolCount: 884,  netEnrollmentRate: 91.8, dropoutRate: 2.8,  completionRate: 89.2, subCounties: 8 },
  { id: "eq-015", region: "Murang'a South",  county: "Murang'a", equityScore: 84.2, equityLevel: "high_equity",        enrollmentDensity: 284.2,  genderParityIndex: 1.00, teacherRatio: 25.4, fundingPerLearner: 8000, isASAL: false, population: 942000, schoolCount: 982,  netEnrollmentRate: 90.4, dropoutRate: 3.1,  completionRate: 88.6, subCounties: 9 },
  { id: "eq-016", region: "Uasin Gishu",     county: "Uasin Gishu",equityScore: 72.4, equityLevel: "high_equity",     enrollmentDensity: 318.4,  genderParityIndex: 0.96, teacherRatio: 29.8, fundingPerLearner: 6900, isASAL: false, population: 1196000,schoolCount: 1024, netEnrollmentRate: 84.8, dropoutRate: 5.4,  completionRate: 80.4, subCounties: 6 },
  { id: "eq-017", region: "Isiolo",          county: "Isiolo",   equityScore: 36.8, equityLevel: "severe_disparity",  enrollmentDensity: 32.8,   genderParityIndex: 0.69, teacherRatio: 66.4, fundingPerLearner: 3900, isASAL: true,  population: 168000, schoolCount: 142,  netEnrollmentRate: 44.2, dropoutRate: 15.8, completionRate: 46.4, subCounties: 3 },
  { id: "eq-018", region: "Tana River",      county: "Tana River",equityScore: 38.4, equityLevel: "severe_disparity", enrollmentDensity: 28.2,   genderParityIndex: 0.72, teacherRatio: 64.2, fundingPerLearner: 4100, isASAL: true,  population: 312000, schoolCount: 214,  netEnrollmentRate: 46.8, dropoutRate: 14.4, completionRate: 48.2, subCounties: 3 },
];

router.get("/regional-scores", (_req, res) => {
  res.json(equityRegions);
});

router.get("/gender-parity", (_req, res) => {
  res.json([
    { id: "gp-001", county: "Nairobi",    level: "Primary",          maleEnrollment: 284200, femaleEnrollment: 281800, parityIndex: 0.99, trend: "stable",    gpiTrend: [0.98, 0.98, 0.99, 0.99], yearRange: "2020–2023", interventionNeeded: false },
    { id: "gp-002", county: "Nairobi",    level: "Secondary",        maleEnrollment: 142800, femaleEnrollment: 141200, parityIndex: 0.99, trend: "improving", gpiTrend: [0.97, 0.97, 0.98, 0.99], yearRange: "2020–2023", interventionNeeded: false },
    { id: "gp-003", county: "Mandera",    level: "Primary",          maleEnrollment: 82400,  femaleEnrollment: 48200,  parityIndex: 0.59, trend: "worsening", gpiTrend: [0.62, 0.61, 0.60, 0.59], yearRange: "2020–2023", interventionNeeded: true },
    { id: "gp-004", county: "Mandera",    level: "Secondary",        maleEnrollment: 18400,  femaleEnrollment: 7800,   parityIndex: 0.42, trend: "stable",    gpiTrend: [0.44, 0.43, 0.42, 0.42], yearRange: "2020–2023", interventionNeeded: true },
    { id: "gp-005", county: "Turkana",    level: "Primary",          maleEnrollment: 68400,  femaleEnrollment: 42100,  parityIndex: 0.62, trend: "improving", gpiTrend: [0.56, 0.58, 0.60, 0.62], yearRange: "2020–2023", interventionNeeded: true },
    { id: "gp-006", county: "Turkana",    level: "Secondary",        maleEnrollment: 14200,  femaleEnrollment: 7400,   parityIndex: 0.52, trend: "improving", gpiTrend: [0.46, 0.48, 0.50, 0.52], yearRange: "2020–2023", interventionNeeded: true },
    { id: "gp-007", county: "Wajir",      level: "Primary",          maleEnrollment: 58400,  femaleEnrollment: 36800,  parityIndex: 0.63, trend: "stable",    gpiTrend: [0.62, 0.63, 0.63, 0.63], yearRange: "2020–2023", interventionNeeded: true },
    { id: "gp-008", county: "Garissa",    level: "Primary",          maleEnrollment: 62200,  femaleEnrollment: 41100,  parityIndex: 0.66, trend: "improving", gpiTrend: [0.61, 0.63, 0.64, 0.66], yearRange: "2020–2023", interventionNeeded: true },
    { id: "gp-009", county: "Marsabit",   level: "Primary",          maleEnrollment: 42800,  femaleEnrollment: 30400,  parityIndex: 0.71, trend: "improving", gpiTrend: [0.66, 0.68, 0.69, 0.71], yearRange: "2020–2023", interventionNeeded: true },
    { id: "gp-010", county: "Kwale",      level: "Secondary",        maleEnrollment: 38400,  femaleEnrollment: 31200,  parityIndex: 0.81, trend: "improving", gpiTrend: [0.76, 0.78, 0.79, 0.81], yearRange: "2020–2023", interventionNeeded: false },
    { id: "gp-011", county: "Kisumu",     level: "Secondary",        maleEnrollment: 72400,  femaleEnrollment: 63800,  parityIndex: 0.88, trend: "improving", gpiTrend: [0.84, 0.85, 0.87, 0.88], yearRange: "2020–2023", interventionNeeded: false },
    { id: "gp-012", county: "Kiambu",     level: "Secondary",        maleEnrollment: 124200, femaleEnrollment: 126800, parityIndex: 1.02, trend: "stable",    gpiTrend: [1.01, 1.01, 1.02, 1.02], yearRange: "2020–2023", interventionNeeded: false },
    { id: "gp-013", county: "Nyeri",      level: "Secondary",        maleEnrollment: 48200,  femaleEnrollment: 49100,  parityIndex: 1.02, trend: "improving", gpiTrend: [0.98, 1.00, 1.01, 1.02], yearRange: "2020–2023", interventionNeeded: false },
    { id: "gp-014", county: "Mombasa",    level: "Primary",          maleEnrollment: 128400, femaleEnrollment: 124800, parityIndex: 0.97, trend: "stable",    gpiTrend: [0.96, 0.96, 0.97, 0.97], yearRange: "2020–2023", interventionNeeded: false },
    { id: "gp-015", county: "Nakuru",     level: "Primary",          maleEnrollment: 148400, femaleEnrollment: 139200, parityIndex: 0.94, trend: "improving", gpiTrend: [0.91, 0.92, 0.93, 0.94], yearRange: "2020–2023", interventionNeeded: false },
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
    totalSchoolsMapped: 24842,
    fundingGapKES: 48200000000,
    teacherDeficit: 42800,
    lastUpdated: "2024-11-15",
  });
});

// ─── New endpoints ────────────────────────────────────────────────────────────

router.get("/geographic-coverage", (_req, res) => {
  res.json({
    summary: {
      totalCounties: 47,
      totalSubCounties: 284,
      totalWards: 1450,
      totalSchoolsMapped: 24842,
      schoolsWithGPSCoordinates: 18624,
      gpsCoverage: 75.0,
      avgDistanceToSchool: 4.8,
      asalSchoolsWithGPS: 2814,
      asalGpsCoverage: 48.2,
    },
    densityTiers: [
      { tier: "Urban Dense (>500 schools/km²)",    counties: ["Nairobi", "Mombasa"],                          schoolCount: 2868,  avgDistance: 0.8,  accessScore: 96 },
      { tier: "Peri-urban (200–500/km²)",           counties: ["Kiambu", "Nakuru", "Uasin Gishu", "Nyeri"],    schoolCount: 4826,  avgDistance: 2.1,  accessScore: 84 },
      { tier: "Rural Medium (50–200/km²)",          counties: ["Kisumu", "Mombasa Rural", "Kilifi", "Kwale"],   schoolCount: 8424,  avgDistance: 4.2,  accessScore: 68 },
      { tier: "Rural Sparse (10–50/km²)",           counties: ["Nakuru Rural", "Trans Nzoia", "Machakos"],     schoolCount: 5248,  avgDistance: 7.8,  accessScore: 48 },
      { tier: "ASAL Remote (<10/km²)",              counties: ["Turkana", "Mandera", "Wajir", "Garissa", "Marsabit", "Isiolo", "Tana River"], schoolCount: 1476, avgDistance: 18.4, accessScore: 22 },
    ],
    byCounty: equityRegions.map(r => ({
      county: r.county,
      isASAL: r.isASAL,
      schools: r.schoolCount,
      population: r.population,
      schoolsPerThousand: ((r.schoolCount / r.population) * 1000).toFixed(2),
      subCounties: r.subCounties,
      enrollmentDensity: r.enrollmentDensity,
      netEnrollmentRate: r.netEnrollmentRate,
      accessScore: r.equityScore,
    })),
    gpsCompleteness: [
      { county: "Nairobi",     gpsPct: 98.4, totalSchools: 2184 },
      { county: "Kiambu",      gpsPct: 96.2, totalSchools: 1842 },
      { county: "Nyeri",       gpsPct: 94.8, totalSchools: 884 },
      { county: "Nakuru",      gpsPct: 92.4, totalSchools: 842 },
      { county: "Mombasa",     gpsPct: 91.2, totalSchools: 684 },
      { county: "Kisumu",      gpsPct: 88.4, totalSchools: 428 },
      { county: "Kilifi",      gpsPct: 82.4, totalSchools: 418 },
      { county: "Kwale",       gpsPct: 78.4, totalSchools: 248 },
      { county: "Lamu",        gpsPct: 74.2, totalSchools: 88 },
      { county: "Marsabit",    gpsPct: 58.4, totalSchools: 128 },
      { county: "Isiolo",      gpsPct: 52.8, totalSchools: 142 },
      { county: "Tana River",  gpsPct: 48.2, totalSchools: 214 },
      { county: "Garissa",     gpsPct: 44.8, totalSchools: 172 },
      { county: "Wajir",       gpsPct: 42.4, totalSchools: 148 },
      { county: "Turkana",     gpsPct: 38.2, totalSchools: 189 },
      { county: "Mandera",     gpsPct: 34.8, totalSchools: 162 },
    ],
  });
});

router.get("/resource-distribution", (_req, res) => {
  res.json({
    summary: {
      nationalAvgTeacherRatio: 34.2,
      nationalAvgFundingPerLearner: 5840,
      nationalAvgInfrastructureIndex: 62.4,
      teacherDeficit: 42800,
      fundingGapKES: 48200000000,
    },
    byCounty: equityRegions.map(r => ({
      county: r.county,
      isASAL: r.isASAL,
      teacherRatio: r.teacherRatio,
      fundingPerLearner: r.fundingPerLearner,
      infrastructureIndex: Math.round(r.equityScore * 0.92 + Math.random() * 5),
      classroomDeficit: r.isASAL ? Math.round(r.schoolCount * 0.62) : Math.round(r.schoolCount * 0.18),
      teacherVacancyRate: r.isASAL ? Math.round(r.teacherRatio * 0.62) : Math.round(r.teacherRatio * 0.18),
      toiletRatio: r.isASAL ? Math.round(80 - r.equityScore * 0.4) : Math.round(55 - r.equityScore * 0.3),
      libraryAccess: r.isASAL ? Math.round(r.equityScore * 0.18) : Math.round(r.equityScore * 0.52),
    })),
    teacherDeploymentGaps: [
      { county: "Turkana",   deployed: 2842, required: 6840, vacancyRate: 58.4, asalBonus: "150%", refusalRate: 84.2 },
      { county: "Mandera",   deployed: 2184, required: 5620, vacancyRate: 61.2, asalBonus: "150%", refusalRate: 88.4 },
      { county: "Wajir",     deployed: 2480, required: 6100, vacancyRate: 59.4, asalBonus: "150%", refusalRate: 86.2 },
      { county: "Garissa",   deployed: 2820, required: 6420, vacancyRate: 56.1, asalBonus: "150%", refusalRate: 82.8 },
      { county: "Marsabit",  deployed: 1840, required: 4200, vacancyRate: 56.2, asalBonus: "150%", refusalRate: 79.4 },
      { county: "Isiolo",    deployed: 1620, required: 3480, vacancyRate: 53.4, asalBonus: "150%", refusalRate: 76.2 },
      { county: "Kilifi",    deployed: 6240, required: 9840, vacancyRate: 36.6, asalBonus: "None", refusalRate: 28.4 },
      { county: "Kwale",     deployed: 4820, required: 6840, vacancyRate: 29.5, asalBonus: "None", refusalRate: 18.2 },
      { county: "Nairobi",   deployed: 24840, required: 26200, vacancyRate: 5.2, asalBonus: "None", refusalRate: 2.1 },
    ],
    fundingPerLearnerComparison: [
      { tier: "High Equity Counties",    avgFunding: 7600, minFunding: 6800, maxFunding: 8200, counties: "Nyeri, Kiambu, Murang'a" },
      { tier: "Moderate Disparity",      avgFunding: 4733, minFunding: 4200, maxFunding: 5200, counties: "Lamu, Kwale, Kisumu, Kilifi" },
      { tier: "Severe Disparity",        avgFunding: 3600, minFunding: 3100, maxFunding: 4100, counties: "Turkana, Mandera, Wajir, Garissa, Marsabit, Isiolo, Tana River" },
      { tier: "National Average",        avgFunding: 5840, minFunding: null, maxFunding: null, counties: "All 47 counties" },
    ],
  });
});

router.get("/disparity-trends", (_req, res) => {
  res.json({
    years: [2020, 2021, 2022, 2023],
    nationalDropout: [8.4, 7.9, 7.4, 7.1],
    nationalCompletion: [72.4, 74.2, 76.8, 78.4],
    nationalGPI: [0.81, 0.82, 0.83, 0.84],
    nationalNER: [78.4, 80.2, 82.4, 84.2],
    disparityGap: {
      fundingGap: [38200, 40400, 44800, 48200],
      teacherRatioGap: [38.4, 39.2, 40.8, 41.6],
      nerGap: [48.2, 47.4, 46.8, 46.4],
      gpiGap: [0.42, 0.40, 0.39, 0.38],
    },
    byRegionType: [
      {
        type: "ASAL Counties", color: "destructive",
        dropoutRate:       [22.4, 21.8, 20.8, 20.1],
        completionRate:    [40.2, 41.8, 43.2, 44.8],
        gpi:               [0.62, 0.63, 0.64, 0.65],
        netEnrollmentRate: [38.2, 39.8, 41.2, 42.8],
        trend: "improving_slowly",
      },
      {
        type: "Moderate Disparity", color: "amber",
        dropoutRate:       [12.4, 11.8, 11.2, 10.8],
        completionRate:    [58.2, 60.8, 63.4, 65.2],
        gpi:               [0.81, 0.82, 0.84, 0.85],
        netEnrollmentRate: [64.2, 66.8, 68.4, 70.2],
        trend: "improving",
      },
      {
        type: "High Equity Counties", color: "emerald",
        dropoutRate:       [3.8, 3.6, 3.4, 3.2],
        completionRate:    [84.2, 85.8, 87.2, 88.4],
        gpi:               [0.97, 0.97, 0.98, 0.99],
        netEnrollmentRate: [86.2, 87.8, 89.2, 90.4],
        trend: "stable_high",
      },
    ],
    persistentHotspots: [
      { county: "Mandera",   issue: "Gender gap worsening — female secondary NER 22.4%", years: 5, trajectory: "worsening",  urgency: "critical" },
      { county: "Turkana",   issue: "Dropout rate static at 18%+ despite ASAL programmes", years: 4, trajectory: "stable_bad", urgency: "critical" },
      { county: "Wajir",     issue: "Completion rate below 40% for 6 consecutive years", years: 6, trajectory: "stable_bad", urgency: "critical" },
      { county: "Garissa",   issue: "Teacher PTR 70:1 — double the national max", years: 3, trajectory: "improving",   urgency: "high" },
      { county: "Isiolo",    issue: "NER declined from 46% to 44% over 2 years", years: 2, trajectory: "worsening",   urgency: "high" },
      { county: "Kilifi",    issue: "Female secondary completion 18pp below male", years: 4, trajectory: "improving",   urgency: "moderate" },
    ],
    widening_gaps: [
      { metric: "Funding per learner (ASAL vs High Equity)", gap2020: "KES 38,200", gap2023: "KES 48,200", change: "+26.2%", direction: "widening" },
      { metric: "Teacher PTR gap (ASAL vs National avg)",    gap2020: "38.4 pts",    gap2023: "41.6 pts",    change: "+8.3%",  direction: "widening" },
      { metric: "NER gap (ASAL vs High Equity)",             gap2020: "48.2 pts",    gap2023: "46.4 pts",    change: "-3.7%",  direction: "narrowing" },
      { metric: "GPI gap (ASAL vs National)",                gap2020: "0.42 pts",    gap2023: "0.38 pts",    change: "-9.5%",  direction: "narrowing" },
    ],
  });
});

router.get("/intervention-targets", (_req, res) => {
  res.json([
    {
      id: "int-001", priority: 1, county: "Mandera", region: "Mandera East", isASAL: true,
      category: "Gender Parity Emergency",
      issue: "Female secondary enrollment at 29.8% of male enrollment — GPI 0.42, worst in Kenya. Zero girls' boarding schools within 80km.",
      recommendedInterventions: [
        "Construct 3 girls' boarding secondary schools in Mandera North, East, and South",
        "Institute conditional cash transfer (CCT) for girls' secondary attendance — KES 8,000/term",
        "Deploy 120 female teachers with hardship allowance from TSC national pool",
      ],
      estimatedCost: 3800000000,
      estimatedBeneficiaries: 24200,
      implementationYears: 3,
      confidence: "high",
      dataSource: "NEMIS 2024 + TSC Vacancy Returns",
      priorityScore: 98,
    },
    {
      id: "int-002", priority: 2, county: "Turkana", region: "Turkana North", isASAL: true,
      category: "Infrastructure — Classroom Deficit",
      issue: "PTR averages 82:1 against national target of 25:1. 1,240 additional classrooms required to achieve minimum standard.",
      recommendedInterventions: [
        "NG-CDF accelerated classroom construction programme — 1,240 classrooms in 3 years",
        "Deploy 2,800 teachers via enhanced ASAL hardship package",
        "Introduce double-shift teaching protocol as interim measure",
      ],
      estimatedCost: 6200000000,
      estimatedBeneficiaries: 82400,
      implementationYears: 3,
      confidence: "high",
      dataSource: "NEMIS + Infrastructure Module 03",
      priorityScore: 96,
    },
    {
      id: "int-003", priority: 3, county: "Wajir", region: "Wajir South", isASAL: true,
      category: "Completion Rate — Pastoralist Attendance",
      issue: "School completion rate 38.2% — pastoral migration pulls 62% of learners out of school during seasonal migration cycles (Oct–Feb).",
      recommendedInterventions: [
        "Establish 24 mobile/nomadic schools on established migration routes",
        "Introduce flexible school calendar aligned to migration calendar",
        "Deploy 180 community-based teachers from local communities",
      ],
      estimatedCost: 1200000000,
      estimatedBeneficiaries: 42800,
      implementationYears: 2,
      confidence: "medium",
      dataSource: "NEMIS Attendance Analytics + County Education Dept",
      priorityScore: 92,
    },
    {
      id: "int-004", priority: 4, county: "Garissa", region: "Garissa West", isASAL: true,
      category: "Funding Gap — Capitation Deficit",
      issue: "Funding per learner KES 3,600 vs national high-equity average KES 8,200 — a KES 4,600 per learner annual gap affecting 178,000 learners.",
      recommendedInterventions: [
        "Introduce ASAL capitation premium: KES 4,600/learner top-up for all Garissa schools",
        "Ring-fence 30% of County Equalization Fund for education infrastructure",
        "Deploy school feeding programme in all 172 Garissa public schools",
      ],
      estimatedCost: 2400000000,
      estimatedBeneficiaries: 178000,
      implementationYears: 1,
      confidence: "high",
      dataSource: "IFMIS Funding Data + Capitation Module 05",
      priorityScore: 90,
    },
    {
      id: "int-005", priority: 5, county: "Marsabit", region: "Marsabit North", isASAL: true,
      category: "Teacher Deployment — Vacancy Crisis",
      issue: "Teacher vacancy rate 56.2% — 2,360 unfilled posts. Refusal rate for non-local deployments 79.4%. Local teacher pool insufficient.",
      recommendedInterventions: [
        "Launch Marsabit Teacher Training College — 400 seats priority-funded",
        "Introduce bonded scholarships for Marsabit students entering BEd programmes",
        "Increase ASAL hardship allowance from 30% to 75% of basic salary",
      ],
      estimatedCost: 1800000000,
      estimatedBeneficiaries: 94000,
      implementationYears: 4,
      confidence: "medium",
      dataSource: "TSC Deployment Data + Skills Module 08",
      priorityScore: 86,
    },
    {
      id: "int-006", priority: 6, county: "Kilifi", region: "Kilifi East", isASAL: false,
      category: "Gender Parity — Secondary Girls",
      issue: "Female secondary completion rate 18pp below male. Early marriage rate 38% among secondary-age girls — highest in non-ASAL counties.",
      recommendedInterventions: [
        "Expand Girls Education Challenge programme to all 418 Kilifi schools",
        "Deploy 80 female guidance counsellors via TSC targeted recruitment",
        "Partner with county anti-FGM/early marriage social protection units",
      ],
      estimatedCost: 640000000,
      estimatedBeneficiaries: 48200,
      implementationYears: 2,
      confidence: "high",
      dataSource: "NEMIS + Gender Parity Analysis",
      priorityScore: 78,
    },
    {
      id: "int-007", priority: 7, county: "Kwale", region: "Kwale South", isASAL: false,
      category: "Dropout Reduction — Coastal Marginalized",
      issue: "Dropout rate 11.4% — driven by fishing industry child labour and low perceived education ROI in coastal communities.",
      recommendedInterventions: [
        "Conditional school feeding programme in 248 public schools",
        "Community liaison teachers — 120 posts serving fishing community outreach",
        "Vocational track from Grade 9 to align with local economic opportunities",
      ],
      estimatedCost: 480000000,
      estimatedBeneficiaries: 62800,
      implementationYears: 2,
      confidence: "medium",
      dataSource: "NEMIS Dropout Analytics + Community Assessment",
      priorityScore: 72,
    },
  ]);
});

export default router;
