import { Router } from "express";

const router = Router();

// ─── In-memory stores ─────────────────────────────────────────────────────────

const capacityData = [
  { id: "cap-001", institutionName: "Starehe Boys Centre", county: "Nairobi", level: "secondary", approvedCapacity: 800, currentEnrollment: 1480, utilizationRate: 185.0, classrooms: 28, learnersPerClassroom: 52.9, teacherRatio: 42.3, teachers: 35, status: "overstretched", ownership: "Public", investmentPriority: "critical" },
  { id: "cap-002", institutionName: "Kibera Primary School", county: "Nairobi", level: "primary", approvedCapacity: 1200, currentEnrollment: 2100, utilizationRate: 175.0, classrooms: 32, learnersPerClassroom: 65.6, teacherRatio: 58.3, teachers: 36, status: "overstretched", ownership: "Public", investmentPriority: "critical" },
  { id: "cap-003", institutionName: "Mombasa Primary School", county: "Mombasa", level: "primary", approvedCapacity: 900, currentEnrollment: 1580, utilizationRate: 175.6, classrooms: 24, learnersPerClassroom: 65.8, teacherRatio: 55.1, teachers: 29, status: "overstretched", ownership: "Public", investmentPriority: "critical" },
  { id: "cap-004", institutionName: "Kasarani Mixed Secondary", county: "Nairobi", level: "secondary", approvedCapacity: 600, currentEnrollment: 980, utilizationRate: 163.3, classrooms: 20, learnersPerClassroom: 49.0, teacherRatio: 40.8, teachers: 24, status: "overstretched", ownership: "Public", investmentPriority: "high" },
  { id: "cap-005", institutionName: "Kisumu Boys High School", county: "Kisumu", level: "secondary", approvedCapacity: 700, currentEnrollment: 1050, utilizationRate: 150.0, classrooms: 22, learnersPerClassroom: 47.7, teacherRatio: 38.9, teachers: 27, status: "overstretched", ownership: "Public", investmentPriority: "high" },
  { id: "cap-006", institutionName: "Mathare JSS", county: "Nairobi", level: "jss", approvedCapacity: 360, currentEnrollment: 540, utilizationRate: 150.0, classrooms: 9, learnersPerClassroom: 60.0, teacherRatio: 45.0, teachers: 12, status: "overstretched", ownership: "Public", investmentPriority: "high" },
  { id: "cap-007", institutionName: "Rongai Secondary School", county: "Nakuru", level: "secondary", approvedCapacity: 500, currentEnrollment: 480, utilizationRate: 96.0, classrooms: 18, learnersPerClassroom: 26.7, teacherRatio: 22.9, teachers: 21, status: "optimal", ownership: "Public", investmentPriority: "low" },
  { id: "cap-008", institutionName: "Nyeri Primary School", county: "Nyeri", level: "primary", approvedCapacity: 800, currentEnrollment: 750, utilizationRate: 93.8, classrooms: 24, learnersPerClassroom: 31.3, teacherRatio: 26.8, teachers: 28, status: "optimal", ownership: "Public", investmentPriority: "low" },
  { id: "cap-009", institutionName: "Eldoret Township Primary", county: "Uasin Gishu", level: "primary", approvedCapacity: 1000, currentEnrollment: 920, utilizationRate: 92.0, classrooms: 28, learnersPerClassroom: 32.9, teacherRatio: 28.1, teachers: 33, status: "optimal", ownership: "Public", investmentPriority: "low" },
  { id: "cap-010", institutionName: "Alliance High School", county: "Kiambu", level: "secondary", approvedCapacity: 1100, currentEnrollment: 1080, utilizationRate: 98.2, classrooms: 36, learnersPerClassroom: 30.0, teacherRatio: 24.0, teachers: 45, status: "optimal", ownership: "Public", investmentPriority: "low" },
  { id: "cap-011", institutionName: "Marsabit Secondary School", county: "Marsabit", level: "secondary", approvedCapacity: 600, currentEnrollment: 180, utilizationRate: 30.0, classrooms: 18, learnersPerClassroom: 10.0, teacherRatio: 9.5, teachers: 19, status: "underutilized", ownership: "Public", investmentPriority: "review" },
  { id: "cap-012", institutionName: "Wajir Boys Secondary", county: "Wajir", level: "secondary", approvedCapacity: 500, currentEnrollment: 142, utilizationRate: 28.4, classrooms: 16, learnersPerClassroom: 8.9, teacherRatio: 8.4, teachers: 17, status: "underutilized", ownership: "Public", investmentPriority: "review" },
  { id: "cap-013", institutionName: "Lodwar Girls Secondary", county: "Turkana", level: "secondary", approvedCapacity: 450, currentEnrollment: 118, utilizationRate: 26.2, classrooms: 14, learnersPerClassroom: 8.4, teacherRatio: 7.9, teachers: 15, status: "underutilized", ownership: "Public", investmentPriority: "review" },
  { id: "cap-014", institutionName: "Mandera Town Primary", county: "Mandera", level: "primary", approvedCapacity: 800, currentEnrollment: 214, utilizationRate: 26.8, classrooms: 20, learnersPerClassroom: 10.7, teacherRatio: 10.2, teachers: 21, status: "underutilized", ownership: "Public", investmentPriority: "review" },
  { id: "cap-015", institutionName: "Garissa Girls Secondary", county: "Garissa", level: "secondary", approvedCapacity: 420, currentEnrollment: 108, utilizationRate: 25.7, classrooms: 12, learnersPerClassroom: 9.0, teacherRatio: 8.6, teachers: 12, status: "underutilized", ownership: "Public", investmentPriority: "review" },
  { id: "cap-016", institutionName: "Habaswein JSS", county: "Wajir", level: "jss", approvedCapacity: 240, currentEnrollment: 620, utilizationRate: 258.3, classrooms: 6, learnersPerClassroom: 103.3, teacherRatio: 88.6, teachers: 7, status: "overstretched", ownership: "Public", investmentPriority: "critical" },
];

const alignmentData = [
  { id: "al-001", institutionName: "Starehe Boys Centre", county: "Nairobi", level: "secondary", enrolled: 1480, capacityGap: 680, recommendedClassrooms: 28, actualClassrooms: 28, teachers: 35, recommendedTeachers: 59, ptrActual: 42.3, ptrTarget: 25, capacityStatus: "deficit", teacherStatus: "deficit", alignmentStatus: "double_gap", riskScore: 94 },
  { id: "al-002", institutionName: "Habaswein JSS", county: "Wajir", level: "jss", enrolled: 620, capacityGap: 380, recommendedClassrooms: 17, actualClassrooms: 6, teachers: 7, recommendedTeachers: 25, ptrActual: 88.6, ptrTarget: 25, capacityStatus: "deficit", teacherStatus: "deficit", alignmentStatus: "double_gap", riskScore: 99 },
  { id: "al-003", institutionName: "Kibera Primary School", county: "Nairobi", level: "primary", enrolled: 2100, capacityGap: 900, recommendedClassrooms: 53, actualClassrooms: 32, teachers: 36, recommendedTeachers: 84, ptrActual: 58.3, ptrTarget: 25, capacityStatus: "deficit", teacherStatus: "deficit", alignmentStatus: "double_gap", riskScore: 97 },
  { id: "al-004", institutionName: "Mombasa Primary School", county: "Mombasa", level: "primary", enrolled: 1580, capacityGap: 680, recommendedClassrooms: 40, actualClassrooms: 24, teachers: 29, recommendedTeachers: 63, ptrActual: 55.1, ptrTarget: 25, capacityStatus: "deficit", teacherStatus: "deficit", alignmentStatus: "double_gap", riskScore: 96 },
  { id: "al-005", institutionName: "Rongai Secondary School", county: "Nakuru", level: "secondary", enrolled: 480, capacityGap: 0, recommendedClassrooms: 14, actualClassrooms: 18, teachers: 21, recommendedTeachers: 19, ptrActual: 22.9, ptrTarget: 25, capacityStatus: "surplus", teacherStatus: "adequate", alignmentStatus: "balanced", riskScore: 12 },
  { id: "al-006", institutionName: "Alliance High School", county: "Kiambu", level: "secondary", enrolled: 1080, capacityGap: 0, recommendedClassrooms: 31, actualClassrooms: 36, teachers: 45, recommendedTeachers: 43, ptrActual: 24.0, ptrTarget: 25, capacityStatus: "adequate", teacherStatus: "adequate", alignmentStatus: "balanced", riskScore: 8 },
  { id: "al-007", institutionName: "Marsabit Secondary School", county: "Marsabit", level: "secondary", enrolled: 180, capacityGap: 0, recommendedClassrooms: 5, actualClassrooms: 18, teachers: 19, recommendedTeachers: 7, ptrActual: 9.5, ptrTarget: 25, capacityStatus: "surplus", teacherStatus: "excess", alignmentStatus: "over_provisioned", riskScore: 22 },
  { id: "al-008", institutionName: "Wajir Boys Secondary", county: "Wajir", level: "secondary", enrolled: 142, capacityGap: 0, recommendedClassrooms: 4, actualClassrooms: 16, teachers: 17, recommendedTeachers: 6, ptrActual: 8.4, ptrTarget: 25, capacityStatus: "surplus", teacherStatus: "excess", alignmentStatus: "over_provisioned", riskScore: 24 },
  { id: "al-009", institutionName: "Kasarani Mixed Secondary", county: "Nairobi", level: "secondary", enrolled: 980, capacityGap: 380, recommendedClassrooms: 25, actualClassrooms: 20, teachers: 24, recommendedTeachers: 39, ptrActual: 40.8, ptrTarget: 25, capacityStatus: "deficit", teacherStatus: "deficit", alignmentStatus: "double_gap", riskScore: 89 },
  { id: "al-010", institutionName: "Nyeri Primary School", county: "Nyeri", level: "primary", enrolled: 750, capacityGap: 0, recommendedClassrooms: 19, actualClassrooms: 24, teachers: 28, recommendedTeachers: 30, ptrActual: 26.8, ptrTarget: 25, capacityStatus: "adequate", teacherStatus: "slight_deficit", alignmentStatus: "teacher_gap", riskScore: 28 },
];

const thresholds = {
  primary:    { overcrowdingPTR: 40, underutilizationPct: 50, overcrowdingPct: 110 },
  secondary:  { overcrowdingPTR: 35, underutilizationPct: 50, overcrowdingPct: 110 },
  jss:        { overcrowdingPTR: 35, underutilizationPct: 50, overcrowdingPct: 110 },
  university: { overcrowdingPTR: 20, underutilizationPct: 40, overcrowdingPct: 105 },
};

interface Scenario {
  id: string; name: string; description: string; scope: string;
  category: string; status: string; estimatedCost: string; timeline: string;
  confidence: number;
  countyBreakdown: { county: string; schoolsAffected: number; ptrChange: number; utilizationChange: number }[];
  methodology: string;
  baseline: { overcrowdedSchools: number; avgPTR: number; learnersOverCapacity: number; utilizationAvg: number; classroomDeficit: number; teacherDeficit: number };
  projected: { overcrowdedSchools: number; avgPTR: number; learnersOverCapacity: number; utilizationAvg: number; classroomDeficit: number; teacherDeficit: number };
  impact: { overcrowdedReduction: number; ptrImprovement: number; investmentPriority: string; beneficiaries: number; budgetPerBeneficiary: string };
}

const scenarios: Scenario[] = [
  {
    id: "sc-001", name: "Add 4 Classrooms — Nairobi Overcrowded Schools",
    description: "Construct 4 additional classrooms at the 3 most overcrowded Nairobi primary schools (Kibera, Kasarani, Starehe).",
    scope: "Nairobi · 3 schools", category: "Infrastructure", status: "draft",
    estimatedCost: "KES 18.4M", timeline: "6 months", confidence: 84,
    methodology: "Based on MoE standard classroom build cost of KES 4.6M/unit. PTR improvement modelled at 40 learners/classroom. Learner redistribution assumes voluntary rezoning with 80% uptake.",
    countyBreakdown: [
      { county: "Nairobi", schoolsAffected: 3, ptrChange: -1.6, utilizationChange: -4.2 },
    ],
    baseline: { overcrowdedSchools: 4218, avgPTR: 38.4, learnersOverCapacity: 847200, utilizationAvg: 91.2, classroomDeficit: 12840, teacherDeficit: 28400 },
    projected: { overcrowdedSchools: 4203, avgPTR: 36.8, learnersOverCapacity: 841100, utilizationAvg: 90.8, classroomDeficit: 12836, teacherDeficit: 28400 },
    impact: { overcrowdedReduction: -15, ptrImprovement: -1.6, investmentPriority: "High", beneficiaries: 6100, budgetPerBeneficiary: "KES 3,016" },
  },
  {
    id: "sc-002", name: "Redeploy 120 Teachers from Underutilized to Overcrowded Schools",
    description: "Transfer 120 TSC-deployed teachers from low-enrollment ASAL schools (Wajir, Marsabit, Mandera) to high-density urban schools in Nairobi and Mombasa.",
    scope: "National · 24 schools", category: "Teacher Redeployment", status: "modelled",
    estimatedCost: "KES 3.2M (relocation)", timeline: "3 months", confidence: 91,
    methodology: "TSC deployment orders issued under Section 35 of the Teachers Service Commission Act. Relocation allowance per TSC circular TSC/ADM/4/2024. PTR modelled using current enrollment at receiving schools; no enrollment change assumed.",
    countyBreakdown: [
      { county: "Nairobi", schoolsAffected: 12, ptrChange: -3.8, utilizationChange: 0 },
      { county: "Mombasa", schoolsAffected: 6, ptrChange: -2.1, utilizationChange: 0 },
      { county: "Wajir", schoolsAffected: 3, ptrChange: 4.2, utilizationChange: 0 },
      { county: "Marsabit", schoolsAffected: 2, ptrChange: 3.1, utilizationChange: 0 },
      { county: "Mandera", schoolsAffected: 1, ptrChange: 2.8, utilizationChange: 0 },
    ],
    baseline: { overcrowdedSchools: 4218, avgPTR: 38.4, learnersOverCapacity: 847200, utilizationAvg: 91.2, classroomDeficit: 12840, teacherDeficit: 28400 },
    projected: { overcrowdedSchools: 4218, avgPTR: 33.1, learnersOverCapacity: 847200, utilizationAvg: 91.2, classroomDeficit: 12840, teacherDeficit: 28280 },
    impact: { overcrowdedReduction: 0, ptrImprovement: -5.3, investmentPriority: "High", beneficiaries: 84000, budgetPerBeneficiary: "KES 38" },
  },
  {
    id: "sc-003", name: "10% Enrollment Growth — ASAL Counties 2025",
    description: "Model the impact of a 10% enrollment increase across Turkana, Garissa, Wajir, and Mandera counties based on ASAL enrollment drive projections.",
    scope: "ASAL Counties · 4,284 schools", category: "Enrollment Projection", status: "approved",
    estimatedCost: "KES 142.8M (capitation + infrastructure)", timeline: "12 months", confidence: 72,
    methodology: "Enrollment growth estimated from ASAL Accelerated Education Programme (AAEP) targets. Capitation per learner set at KES 1,420 (primary) and KES 2,120 (secondary). Infrastructure stress modelled against current classroom stock without new builds.",
    countyBreakdown: [
      { county: "Turkana", schoolsAffected: 1420, ptrChange: 2.1, utilizationChange: 8.4 },
      { county: "Wajir", schoolsAffected: 984, ptrChange: 1.8, utilizationChange: 7.6 },
      { county: "Garissa", schoolsAffected: 876, ptrChange: 1.6, utilizationChange: 7.1 },
      { county: "Mandera", schoolsAffected: 1004, ptrChange: 2.0, utilizationChange: 8.0 },
    ],
    baseline: { overcrowdedSchools: 4218, avgPTR: 38.4, learnersOverCapacity: 847200, utilizationAvg: 91.2, classroomDeficit: 12840, teacherDeficit: 28400 },
    projected: { overcrowdedSchools: 4296, avgPTR: 39.8, learnersOverCapacity: 901400, utilizationAvg: 94.1, classroomDeficit: 13240, teacherDeficit: 29800 },
    impact: { overcrowdedReduction: 78, ptrImprovement: 1.4, investmentPriority: "Critical", beneficiaries: 84200, budgetPerBeneficiary: "KES 1,696" },
  },
  {
    id: "sc-004", name: "Convert 50 Underutilized Secondary Schools to JSS",
    description: "Repurpose 50 secondary schools below 30% enrollment capacity in ASAL regions into Junior Secondary Schools to absorb CBC Grade 7–9 intake.",
    scope: "ASAL Counties · 50 schools", category: "Infrastructure Repurposing", status: "modelled",
    estimatedCost: "KES 62.5M (renovation + staffing)", timeline: "9 months", confidence: 78,
    methodology: "Conversion cost modelled at KES 1.25M/school (lab reconfiguration, furniture, signage). JSS teacher retraining budgeted at KES 180K/teacher for 50 schools × 5 teachers. CBC Grade 9 demand from KNEC cohort projection 2024–2026.",
    countyBreakdown: [
      { county: "Turkana", schoolsAffected: 14, ptrChange: -0.3, utilizationChange: 12.4 },
      { county: "Wajir", schoolsAffected: 12, ptrChange: -0.2, utilizationChange: 11.8 },
      { county: "Garissa", schoolsAffected: 13, ptrChange: -0.3, utilizationChange: 12.1 },
      { county: "Mandera", schoolsAffected: 11, ptrChange: -0.2, utilizationChange: 11.2 },
    ],
    baseline: { overcrowdedSchools: 4218, avgPTR: 38.4, learnersOverCapacity: 847200, utilizationAvg: 91.2, classroomDeficit: 12840, teacherDeficit: 28400 },
    projected: { overcrowdedSchools: 4218, avgPTR: 37.9, learnersOverCapacity: 847200, utilizationAvg: 93.4, classroomDeficit: 12840, teacherDeficit: 28150 },
    impact: { overcrowdedReduction: 0, ptrImprovement: -0.5, investmentPriority: "Medium", beneficiaries: 21400, budgetPerBeneficiary: "KES 2,921" },
  },
  {
    id: "sc-005", name: "CBC Grade 9 National Absorption — 2026 Cohort",
    description: "Model the full capacity demand of 380,000 CBC Grade 9 learners entering JSS nationally in January 2026, against current JSS classroom stock and teacher capacity.",
    scope: "National · All JSS (2,840 schools)", category: "Enrollment Projection", status: "draft",
    estimatedCost: "KES 8.4B (classrooms + JSS teachers)", timeline: "18 months", confidence: 68,
    methodology: "Grade 9 cohort size derived from KNEC 2024 Grade 8 completion data (96.2% transition rate applied). Classroom need calculated at 40 learners/classroom. Teacher need at 1 specialist teacher per 8 subjects × cohort groups.",
    countyBreakdown: [
      { county: "Nairobi", schoolsAffected: 312, ptrChange: 4.8, utilizationChange: 18.4 },
      { county: "Kiambu", schoolsAffected: 188, ptrChange: 3.9, utilizationChange: 15.2 },
      { county: "Nakuru", schoolsAffected: 174, ptrChange: 3.4, utilizationChange: 13.8 },
      { county: "Mombasa", schoolsAffected: 142, ptrChange: 4.1, utilizationChange: 16.0 },
    ],
    baseline: { overcrowdedSchools: 4218, avgPTR: 38.4, learnersOverCapacity: 847200, utilizationAvg: 91.2, classroomDeficit: 12840, teacherDeficit: 28400 },
    projected: { overcrowdedSchools: 6840, avgPTR: 44.2, learnersOverCapacity: 1124600, utilizationAvg: 108.4, classroomDeficit: 22340, teacherDeficit: 41200 },
    impact: { overcrowdedReduction: 2622, ptrImprovement: 5.8, investmentPriority: "Critical", beneficiaries: 380000, budgetPerBeneficiary: "KES 22,105" },
  },
  {
    id: "sc-006", name: "ASAL Infrastructure Emergency Fund — KES 800M",
    description: "Emergency build programme deploying KES 800M across Turkana, Wajir, Marsabit, and Mandera to construct 160 classrooms and deploy 240 additional teachers under the ASAL Education Subsidy.",
    scope: "ASAL Counties · 80 schools", category: "Infrastructure", status: "modelled",
    estimatedCost: "KES 800M", timeline: "24 months", confidence: 82,
    methodology: "Build cost at MoE standard KES 5M/classroom. Teacher cost at KES 95K/month TSC scale C5 × 240 × 24 months = KES 547M absorbed into national wage bill. Utilization impact modelled after 18-month build completion milestone.",
    countyBreakdown: [
      { county: "Turkana", schoolsAffected: 24, ptrChange: -8.4, utilizationChange: -22.1 },
      { county: "Wajir", schoolsAffected: 22, ptrChange: -7.2, utilizationChange: -19.4 },
      { county: "Marsabit", schoolsAffected: 18, ptrChange: -6.8, utilizationChange: -18.2 },
      { county: "Mandera", schoolsAffected: 16, ptrChange: -7.6, utilizationChange: -20.8 },
    ],
    baseline: { overcrowdedSchools: 4218, avgPTR: 38.4, learnersOverCapacity: 847200, utilizationAvg: 91.2, classroomDeficit: 12840, teacherDeficit: 28400 },
    projected: { overcrowdedSchools: 4138, avgPTR: 34.6, learnersOverCapacity: 810400, utilizationAvg: 88.4, classroomDeficit: 12680, teacherDeficit: 28160 },
    impact: { overcrowdedReduction: -80, ptrImprovement: -3.8, investmentPriority: "High", beneficiaries: 128400, budgetPerBeneficiary: "KES 6,231" },
  },
  {
    id: "sc-007", name: "School Feeding Programme — Impact on ASAL Retention",
    description: "Model the enrollment and utilization impact of expanding the National School Meals Programme to 3,200 ASAL schools — projected to improve GER by 8% and reduce dropout by 14%.",
    scope: "ASAL Counties · 3,200 schools", category: "Policy", status: "draft",
    estimatedCost: "KES 4.2B/year (meals + logistics)", timeline: "12 months (operational)", confidence: 74,
    methodology: "GER improvement based on WFP Kenya School Meals Programme evaluation (2018–2023, n=1,840 schools). Dropout reduction from MoE ASAL monitoring report Q3 2024. Enrollment conversion to classroom demand at prevailing PTR.",
    countyBreakdown: [
      { county: "Turkana", schoolsAffected: 980, ptrChange: 1.4, utilizationChange: 6.2 },
      { county: "Wajir", schoolsAffected: 724, ptrChange: 1.2, utilizationChange: 5.4 },
      { county: "Garissa", schoolsAffected: 810, ptrChange: 1.3, utilizationChange: 5.8 },
      { county: "Mandera", schoolsAffected: 686, ptrChange: 1.1, utilizationChange: 5.0 },
    ],
    baseline: { overcrowdedSchools: 4218, avgPTR: 38.4, learnersOverCapacity: 847200, utilizationAvg: 91.2, classroomDeficit: 12840, teacherDeficit: 28400 },
    projected: { overcrowdedSchools: 4296, avgPTR: 39.6, learnersOverCapacity: 891400, utilizationAvg: 94.2, classroomDeficit: 13120, teacherDeficit: 29200 },
    impact: { overcrowdedReduction: 78, ptrImprovement: 1.2, investmentPriority: "High", beneficiaries: 842000, budgetPerBeneficiary: "KES 4,988" },
  },
];

// ─── Routes ───────────────────────────────────────────────────────────────────

router.get("/stats", (_req, res) => {
  res.json({
    totalInstitutions: 32847, overcrowded: 4218, underutilized: 6104, optimal: 22525,
    avgUtilizationRate: 91.2, learnersOverCapacity: 847200,
    avgPTR: 38.4, schoolsWithDoubleGap: 1842, avgCapacityIndex: 74.8,
  });
});

router.get("/utilization", (req, res) => {
  const { level, status } = req.query;
  let result = [...capacityData];
  if (level && level !== "all") result = result.filter(c => c.level === level);
  if (status && status !== "all") result = result.filter(c => c.status === status);
  res.json(result);
});

router.get("/overcrowded", (req, res) => {
  const { county } = req.query;
  let result = capacityData.filter(c => c.status === "overstretched");
  if (county && county !== "all") result = result.filter(c => c.county === county);
  res.json(result.sort((a, b) => b.utilizationRate - a.utilizationRate));
});

router.get("/underutilized", (_req, res) => {
  res.json(capacityData.filter(c => c.status === "underutilized").sort((a, b) => a.utilizationRate - b.utilizationRate));
});

router.patch("/:id/status", (req, res) => {
  const record = capacityData.find(c => c.id === req.params.id);
  if (!record) return res.status(404).json({ error: "Not found" });
  record.status = req.body.status;
  res.json(record);
});

router.get("/alignment", (req, res) => {
  const { alignmentStatus } = req.query;
  let result = [...alignmentData];
  if (alignmentStatus && alignmentStatus !== "all") result = result.filter(a => a.alignmentStatus === alignmentStatus);
  res.json(result.sort((a, b) => b.riskScore - a.riskScore));
});

router.get("/thresholds", (_req, res) => res.json(thresholds));

router.get("/scenarios", (req, res) => {
  const { category, status } = req.query;
  let result = [...scenarios];
  if (category && category !== "all") result = result.filter(s => s.category === category);
  if (status && status !== "all") result = result.filter(s => s.status === status);
  res.json(result);
});

router.get("/scenarios/:id", (req, res) => {
  const sc = scenarios.find(s => s.id === req.params.id);
  if (!sc) return res.status(404).json({ error: "Not found" });
  res.json(sc);
});

router.patch("/scenarios/:id/status", (req, res) => {
  const sc = scenarios.find(s => s.id === req.params.id);
  if (!sc) return res.status(404).json({ error: "Not found" });
  sc.status = req.body.status;
  res.json(sc);
});

let scCounter = scenarios.length + 1;
router.post("/scenarios", (req, res) => {
  const b = req.body as {
    name: string; description: string; category: string; scope: string;
    timeline: string; estimatedCost: string;
    newClassrooms: number; teachersRedeployed: number; enrollmentGrowthPct: number;
  };

  // Simple projection model based on inputs
  const classroomImpact = (b.newClassrooms || 0) * 40;
  const teacherImpact   = (b.teachersRedeployed || 0);
  const enrollGrowth    = (b.enrollmentGrowthPct || 0);

  const projectedOvercrowded  = Math.max(0, 4218 - Math.round(b.newClassrooms * 2.1) + Math.round(enrollGrowth * 18));
  const projectedPTR          = Math.max(15, parseFloat((38.4 - (teacherImpact * 0.044) + (enrollGrowth * 0.14)).toFixed(1)));
  const projectedLearnersOver = Math.max(0, 847200 - classroomImpact + Math.round(enrollGrowth * 8420));
  const projectedUtilization  = Math.min(120, parseFloat((91.2 + (enrollGrowth * 0.28) - (b.newClassrooms * 0.12)).toFixed(1)));
  const classroomDeficitProj  = Math.max(0, 12840 - (b.newClassrooms || 0) + Math.round(enrollGrowth * 40));
  const teacherDeficitProj    = Math.max(0, 28400 - (b.teachersRedeployed || 0) + Math.round(enrollGrowth * 84));

  const sc: Scenario = {
    id: `sc-${String(++scCounter).padStart(3, "0")}`,
    name: b.name || "Custom Scenario",
    description: b.description || "User-defined planning scenario.",
    scope: b.scope || "National",
    category: b.category || "Infrastructure",
    status: "draft",
    estimatedCost: b.estimatedCost || "TBD",
    timeline: b.timeline || "TBD",
    confidence: 65,
    methodology: "Custom scenario modelled using parametric capacity engine. Classroom impact: 40 learners/classroom. Teacher PTR improvement: 0.044 PTR points per teacher redeployed. Enrollment growth applied uniformly to national baseline.",
    countyBreakdown: [],
    baseline: { overcrowdedSchools: 4218, avgPTR: 38.4, learnersOverCapacity: 847200, utilizationAvg: 91.2, classroomDeficit: 12840, teacherDeficit: 28400 },
    projected: { overcrowdedSchools: projectedOvercrowded, avgPTR: projectedPTR, learnersOverCapacity: projectedLearnersOver, utilizationAvg: projectedUtilization, classroomDeficit: classroomDeficitProj, teacherDeficit: teacherDeficitProj },
    impact: {
      overcrowdedReduction: projectedOvercrowded - 4218,
      ptrImprovement: parseFloat((projectedPTR - 38.4).toFixed(1)),
      investmentPriority: enrollGrowth > 8 ? "Critical" : b.newClassrooms > 50 ? "High" : "Medium",
      beneficiaries: classroomImpact + (teacherImpact * 700),
      budgetPerBeneficiary: "TBD",
    },
  };
  scenarios.push(sc);
  res.status(201).json(sc);
});

export default router;
