import { Router } from "express";

const router = Router();

// ─── Demand & Capacity ────────────────────────────────────────────────────────

router.get("/demand-capacity", (_req, res) => {
  res.json([
    { id: "pp-001", programName: "Bachelor of Medicine & Surgery (MBChB)", institution: "University of Nairobi", county: "Nairobi", category: "Health Sciences", approvedCapacity: 300, applications: 8420, placements: 298, enrollments: 291, fillRate: 97.0, demandRatio: 28.1, riskLevel: "low", cueStatus: "Accredited", trend: "stable" },
    { id: "pp-002", programName: "BSc Computer Science", institution: "Jomo Kenyatta University", county: "Kiambu", category: "STEM", approvedCapacity: 400, applications: 12840, placements: 400, enrollments: 395, fillRate: 98.8, demandRatio: 32.1, riskLevel: "low", cueStatus: "Accredited", trend: "rising" },
    { id: "pp-003", programName: "Bachelor of Laws (LLB)", institution: "University of Nairobi", county: "Nairobi", category: "Law", approvedCapacity: 250, applications: 6180, placements: 249, enrollments: 247, fillRate: 98.8, demandRatio: 24.7, riskLevel: "low", cueStatus: "Accredited", trend: "stable" },
    { id: "pp-004", programName: "BSc Civil Engineering", institution: "Moi University", county: "Uasin Gishu", category: "Engineering", approvedCapacity: 350, applications: 9420, placements: 348, enrollments: 342, fillRate: 97.7, demandRatio: 26.9, riskLevel: "low", cueStatus: "Accredited", trend: "rising" },
    { id: "pp-005", programName: "BSc Electrical & Electronic Engineering", institution: "JKUAT", county: "Kiambu", category: "Engineering", approvedCapacity: 280, applications: 7840, placements: 280, enrollments: 275, fillRate: 98.2, demandRatio: 28.0, riskLevel: "low", cueStatus: "Accredited", trend: "rising" },
    { id: "pp-006", programName: "Bachelor of Commerce (Finance)", institution: "Strathmore University", county: "Nairobi", category: "Business", approvedCapacity: 320, applications: 5840, placements: 318, enrollments: 310, fillRate: 96.9, demandRatio: 18.3, riskLevel: "low", cueStatus: "Accredited", trend: "stable" },
    { id: "pp-007", programName: "Bachelor of Education (Arts)", institution: "Kenyatta University", county: "Nairobi", category: "Education", approvedCapacity: 800, applications: 4200, placements: 680, enrollments: 612, fillRate: 76.5, demandRatio: 5.3, riskLevel: "medium", cueStatus: "Accredited", trend: "declining" },
    { id: "pp-008", programName: "Bachelor of Education (Science)", institution: "Kenyatta University", county: "Nairobi", category: "Education", approvedCapacity: 600, applications: 2840, placements: 530, enrollments: 480, fillRate: 80.0, demandRatio: 4.7, riskLevel: "medium", cueStatus: "Accredited", trend: "declining" },
    { id: "pp-009", programName: "BA History & Government", institution: "University of Nairobi", county: "Nairobi", category: "Arts & Humanities", approvedCapacity: 300, applications: 1240, placements: 210, enrollments: 182, fillRate: 60.7, demandRatio: 4.1, riskLevel: "medium", cueStatus: "Accredited", trend: "declining" },
    { id: "pp-010", programName: "BSc Nursing", institution: "Moi University", county: "Uasin Gishu", category: "Health Sciences", approvedCapacity: 220, applications: 6420, placements: 218, enrollments: 214, fillRate: 97.3, demandRatio: 29.2, riskLevel: "low", cueStatus: "Accredited", trend: "rising" },
    { id: "pp-011", programName: "BSc Home Science", institution: "Egerton University", county: "Nakuru", category: "Arts & Humanities", approvedCapacity: 200, applications: 620, placements: 148, enrollments: 112, fillRate: 56.0, demandRatio: 3.1, riskLevel: "high", cueStatus: "Accredited", trend: "declining" },
    { id: "pp-012", programName: "BA Philosophy & Religious Studies", institution: "Catholic University of EA", county: "Nairobi", category: "Arts & Humanities", approvedCapacity: 150, applications: 380, placements: 96, enrollments: 71, fillRate: 47.3, demandRatio: 2.5, riskLevel: "high", cueStatus: "Under Review", trend: "declining" },
    { id: "pp-013", programName: "BSc Agricultural Extension", institution: "Egerton University", county: "Nakuru", category: "Agriculture", approvedCapacity: 250, applications: 580, placements: 142, enrollments: 98, fillRate: 39.2, demandRatio: 2.3, riskLevel: "high", cueStatus: "Accredited", trend: "declining" },
    { id: "pp-014", programName: "Diploma in Food Technology", institution: "TUK", county: "Nairobi", category: "Applied Science", approvedCapacity: 180, applications: 420, placements: 98, enrollments: 72, fillRate: 40.0, demandRatio: 2.3, riskLevel: "high", cueStatus: "Provisional", trend: "declining" },
    { id: "pp-015", programName: "BSc Marine Fisheries", institution: "Pwani University", county: "Kilifi", category: "Agriculture", approvedCapacity: 120, applications: 240, placements: 68, enrollments: 42, fillRate: 35.0, demandRatio: 2.0, riskLevel: "high", cueStatus: "Accredited", trend: "declining" },
  ]);
});

// ─── Outcomes ─────────────────────────────────────────────────────────────────

router.get("/outcomes", (_req, res) => {
  res.json([
    { id: "po-001", institution: "University of Nairobi", county: "Nairobi", cycle: "2024 Main Cycle", offeredPlacements: 4820, acceptedPlacements: 4720, enrolledStudents: 4634, conversionRate: 96.1, dropoffRate: 3.9, leakage: 186, mainDropoffReason: "Deferred enrollment (gap year)" },
    { id: "po-002", institution: "Kenyatta University", county: "Nairobi", cycle: "2024 Main Cycle", offeredPlacements: 6200, acceptedPlacements: 5840, enrolledStudents: 5640, conversionRate: 96.6, dropoffRate: 3.4, leakage: 200, mainDropoffReason: "Programme switch to private institution" },
    { id: "po-003", institution: "Jomo Kenyatta University", county: "Kiambu", cycle: "2024 Main Cycle", offeredPlacements: 3800, acceptedPlacements: 3620, enrolledStudents: 3518, conversionRate: 97.2, dropoffRate: 2.8, leakage: 102, mainDropoffReason: "Financial constraints" },
    { id: "po-004", institution: "Moi University", county: "Uasin Gishu", cycle: "2024 Main Cycle", offeredPlacements: 4100, acceptedPlacements: 3820, enrolledStudents: 3640, conversionRate: 95.3, dropoffRate: 4.7, leakage: 180, mainDropoffReason: "Relocation / distance" },
    { id: "po-005", institution: "Egerton University", county: "Nakuru", cycle: "2024 Main Cycle", offeredPlacements: 2800, acceptedPlacements: 2340, enrolledStudents: 2180, conversionRate: 93.2, dropoffRate: 6.8, leakage: 160, mainDropoffReason: "Preferred alternative programme" },
    { id: "po-006", institution: "Catholic University of EA", county: "Nairobi", cycle: "2024 Main Cycle", offeredPlacements: 1200, acceptedPlacements: 940, enrolledStudents: 820, conversionRate: 87.2, dropoffRate: 12.8, leakage: 120, mainDropoffReason: "Fee structure / private university cost" },
    { id: "po-007", institution: "Maseno University", county: "Kisumu", cycle: "2024 Main Cycle", offeredPlacements: 2400, acceptedPlacements: 2020, enrolledStudents: 1880, conversionRate: 93.1, dropoffRate: 6.9, leakage: 140, mainDropoffReason: "Programme mismatch / appeal process" },
    { id: "po-008", institution: "Strathmore University", county: "Nairobi", cycle: "2024 Main Cycle", offeredPlacements: 980, acceptedPlacements: 960, enrolledStudents: 948, conversionRate: 98.8, dropoffRate: 1.2, leakage: 12, mainDropoffReason: "Late deferral" },
    { id: "po-009", institution: "Technical University of Kenya", county: "Nairobi", cycle: "2024 Main Cycle", offeredPlacements: 2200, acceptedPlacements: 1840, enrolledStudents: 1620, conversionRate: 88.0, dropoffRate: 12.0, leakage: 220, mainDropoffReason: "Preference for university over technical college" },
    { id: "po-010", institution: "Pwani University", county: "Kilifi", cycle: "2024 Main Cycle", offeredPlacements: 1400, acceptedPlacements: 1080, enrolledStudents: 920, conversionRate: 85.2, dropoffRate: 14.8, leakage: 160, mainDropoffReason: "Distance / accommodation challenges in coastal region" },
    { id: "po-011", institution: "Dedan Kimathi University", county: "Nyeri", cycle: "2024 Main Cycle", offeredPlacements: 1800, acceptedPlacements: 1640, enrolledStudents: 1580, conversionRate: 96.3, dropoffRate: 3.7, leakage: 60, mainDropoffReason: "STEM programme late join" },
  ]);
});

// ─── Stats ────────────────────────────────────────────────────────────────────

router.get("/stats", (_req, res) => {
  res.json({
    totalPlacements: 142800,
    totalApplications: 824000,
    qualifiedApplicants: 184200,
    offersIssued: 148400,
    conversionRate: 94.8,
    overSubscribedPrograms: 284,
    underSubscribedPrograms: 142,
    avgFillRate: 87.3,
    placementLeakage: 7420,
    avgDemandRatio: 12.6,
    institutionsTracked: 47,
    cycleYear: "2024",
  });
});

// ─── Capacity Utilisation ─────────────────────────────────────────────────────

router.get("/utilization", (_req, res) => {
  res.json([
    { id: "pu-001", institution: "University of Nairobi", county: "Nairobi", totalSeats: 18400, filledSeats: 17820, utilization: 96.8, lectureHallUtil: 94.2, labUtil: 88.4, libraryUtil: 78.2, residentialUtil: 62.4, onCampusRatio: 64, status: "over-capacity", note: "Medical & Law faculties at 100%+ capacity" },
    { id: "pu-002", institution: "Kenyatta University", county: "Nairobi", totalSeats: 22000, filledSeats: 19840, utilization: 90.2, lectureHallUtil: 88.4, labUtil: 74.2, libraryUtil: 71.8, residentialUtil: 58.6, onCampusRatio: 58, status: "healthy", note: "Education faculty below 80% utilisation" },
    { id: "pu-003", institution: "Jomo Kenyatta University", county: "Kiambu", totalSeats: 14200, filledSeats: 13840, utilization: 97.5, lectureHallUtil: 96.8, labUtil: 94.2, libraryUtil: 84.4, residentialUtil: 72.8, onCampusRatio: 72, status: "over-capacity", note: "Engineering labs consistently over-booked" },
    { id: "pu-004", institution: "Moi University", county: "Uasin Gishu", totalSeats: 16800, filledSeats: 14480, utilization: 86.2, lectureHallUtil: 84.2, labUtil: 78.4, libraryUtil: 68.2, residentialUtil: 54.4, onCampusRatio: 54, status: "healthy", note: "Eldoret campus functioning normally" },
    { id: "pu-005", institution: "Egerton University", county: "Nakuru", totalSeats: 12400, filledSeats: 9840, utilization: 79.4, lectureHallUtil: 76.8, labUtil: 62.4, libraryUtil: 58.8, residentialUtil: 44.2, onCampusRatio: 44, status: "under-utilised", note: "Agriculture faculty at 39% — sustainability concern" },
    { id: "pu-006", institution: "Maseno University", county: "Kisumu", totalSeats: 9600, filledSeats: 7840, utilization: 81.7, lectureHallUtil: 80.2, labUtil: 68.4, libraryUtil: 62.8, residentialUtil: 48.2, onCampusRatio: 48, status: "healthy", note: "Western Kenya catchment performing above ASAL average" },
    { id: "pu-007", institution: "Catholic University of EA", county: "Nairobi", totalSeats: 4800, filledSeats: 3280, utilization: 68.3, lectureHallUtil: 66.4, labUtil: 52.4, libraryUtil: 56.8, residentialUtil: 38.4, onCampusRatio: 38, status: "under-utilised", note: "Private institution — high fee structure limiting uptake" },
    { id: "pu-008", institution: "Strathmore University", county: "Nairobi", totalSeats: 3600, filledSeats: 3520, utilization: 97.8, lectureHallUtil: 96.2, labUtil: 92.4, libraryUtil: 88.2, residentialUtil: null, onCampusRatio: null, status: "over-capacity", note: "No residential campus — urban commuter model" },
    { id: "pu-009", institution: "Technical University of Kenya", county: "Nairobi", totalSeats: 8200, filledSeats: 6480, utilization: 79.0, lectureHallUtil: 76.4, labUtil: 82.4, libraryUtil: 62.4, residentialUtil: 42.2, onCampusRatio: 42, status: "under-utilised", note: "Low KUCCPS placement appetite for TUK programmes" },
    { id: "pu-010", institution: "Pwani University", county: "Kilifi", totalSeats: 6400, filledSeats: 4120, utilization: 64.4, lectureHallUtil: 62.4, labUtil: 54.4, libraryUtil: 48.4, residentialUtil: 36.2, onCampusRatio: 36, status: "under-utilised", note: "Coastal ASAL catchment — access barriers, low placement uptake" },
    { id: "pu-011", institution: "Dedan Kimathi University", county: "Nyeri", totalSeats: 7200, filledSeats: 6420, utilization: 89.2, lectureHallUtil: 88.4, labUtil: 84.2, libraryUtil: 74.4, residentialUtil: 64.2, onCampusRatio: 64, status: "healthy", note: "STEM-focused mandate attracting engineering demand" },
  ]);
});

// ─── Completion & Attrition Risk ──────────────────────────────────────────────

router.get("/attrition", (_req, res) => {
  res.json([
    { id: "pa-001", program: "Bachelor of Medicine & Surgery (MBChB)", institution: "University of Nairobi", category: "Health Sciences", yr1Attrition: 2.1, yr2Attrition: 1.8, yr3Attrition: 1.4, completionRate: 94.2, avgDuration: 6.2, riskScore: 12, riskLevel: "low", riskDrivers: ["None identified"], academicMismatch: 4.2, financialRisk: 6.8, distanceRisk: 2.4 },
    { id: "pa-002", program: "BSc Computer Science", institution: "JKUAT", category: "STEM", yr1Attrition: 6.4, yr2Attrition: 4.2, yr3Attrition: 2.8, completionRate: 84.8, avgDuration: 4.2, riskScore: 38, riskLevel: "medium", riskDrivers: ["Year 1 transition shock", "Programming prerequisite gap"], academicMismatch: 18.4, financialRisk: 12.2, distanceRisk: 4.8 },
    { id: "pa-003", program: "Bachelor of Laws (LLB)", institution: "University of Nairobi", category: "Law", yr1Attrition: 3.2, yr2Attrition: 2.4, yr3Attrition: 1.8, completionRate: 91.4, avgDuration: 4.4, riskScore: 22, riskLevel: "low", riskDrivers: ["Cost of law materials"], academicMismatch: 8.4, financialRisk: 14.2, distanceRisk: 2.2 },
    { id: "pa-004", program: "BSc Civil Engineering", institution: "Moi University", category: "Engineering", yr1Attrition: 8.4, yr2Attrition: 5.8, yr3Attrition: 3.2, completionRate: 80.2, avgDuration: 5.2, riskScore: 48, riskLevel: "medium", riskDrivers: ["Maths prerequisite gap", "Lab equipment shortfall (Uasin Gishu campus)"], academicMismatch: 22.4, financialRisk: 16.8, distanceRisk: 8.4 },
    { id: "pa-005", program: "Bachelor of Education (Arts)", institution: "Kenyatta University", category: "Education", yr1Attrition: 12.4, yr2Attrition: 8.8, yr3Attrition: 5.2, completionRate: 72.4, avgDuration: 4.8, riskScore: 64, riskLevel: "high", riskDrivers: ["Low motivation (forced placement)", "Teacher employment uncertainty", "Preference drift to private sector"], academicMismatch: 28.4, financialRisk: 18.4, distanceRisk: 6.8 },
    { id: "pa-006", program: "Bachelor of Education (Science)", institution: "Kenyatta University", category: "Education", yr1Attrition: 10.2, yr2Attrition: 7.4, yr3Attrition: 4.8, completionRate: 76.8, avgDuration: 4.8, riskScore: 56, riskLevel: "high", riskDrivers: ["Placement mismatch", "TSC employment uncertainty"], academicMismatch: 24.8, financialRisk: 16.4, distanceRisk: 5.4 },
    { id: "pa-007", program: "BA History & Government", institution: "University of Nairobi", category: "Arts & Humanities", yr1Attrition: 14.8, yr2Attrition: 9.2, yr3Attrition: 6.8, completionRate: 68.4, avgDuration: 4.6, riskScore: 72, riskLevel: "high", riskDrivers: ["Poor labour market signal", "Programme prestige perception", "High transfer to Law/Commerce"], academicMismatch: 32.4, financialRisk: 22.4, distanceRisk: 4.8 },
    { id: "pa-008", program: "BSc Home Science", institution: "Egerton University", category: "Arts & Humanities", yr1Attrition: 18.4, yr2Attrition: 12.8, yr3Attrition: 8.2, completionRate: 61.2, avgDuration: 5.2, riskScore: 84, riskLevel: "critical", riskDrivers: ["Forced placement (unpreferred programme)", "Egerton distance for Nairobi students", "No clear career pathway"], academicMismatch: 42.4, financialRisk: 28.4, distanceRisk: 18.4 },
    { id: "pa-009", program: "BA Philosophy & Religious Studies", institution: "Catholic University of EA", category: "Arts & Humanities", yr1Attrition: 22.4, yr2Attrition: 14.8, yr3Attrition: 9.2, completionRate: 54.8, avgDuration: 5.6, riskScore: 88, riskLevel: "critical", riskDrivers: ["Mandatory placement into programme", "High private university fees", "Zero TSC linkage"], academicMismatch: 48.4, financialRisk: 42.4, distanceRisk: 6.4 },
    { id: "pa-010", program: "BSc Agricultural Extension", institution: "Egerton University", category: "Agriculture", yr1Attrition: 16.4, yr2Attrition: 11.2, yr3Attrition: 7.8, completionRate: 64.4, avgDuration: 5.0, riskScore: 78, riskLevel: "critical", riskDrivers: ["Low student interest in Agriculture", "Government bursary not covering Nakuru costs", "Weak industry linkage"], academicMismatch: 38.4, financialRisk: 32.8, distanceRisk: 14.4 },
    { id: "pa-011", program: "BSc Marine Fisheries", institution: "Pwani University", category: "Agriculture", yr1Attrition: 24.4, yr2Attrition: 16.8, yr3Attrition: 10.2, completionRate: 50.4, avgDuration: 5.4, riskScore: 92, riskLevel: "critical", riskDrivers: ["Lowest demand ratio nationally", "Accommodation shortage in Kilifi", "Limited KMFRI absorption after graduation"], academicMismatch: 52.4, financialRisk: 36.4, distanceRisk: 28.4 },
  ]);
});

// ─── Programme Sustainability ─────────────────────────────────────────────────

router.get("/sustainability", (_req, res) => {
  res.json([
    { id: "ps-001", program: "Bachelor of Medicine & Surgery (MBChB)", institution: "University of Nairobi", category: "Health Sciences", enrollmentTrend: [282, 291, 291, 291], costPerGraduate: 2840000, marketDemandIndex: 98.4, graduateAbsorption: 96.8, cueStatus: "Accredited", sustainabilityScore: 94, recommendation: "Expand", recommendationNote: "National shortage of doctors — expand capacity by 30% aligned with UHC agenda." },
    { id: "ps-002", program: "BSc Computer Science", institution: "JKUAT", category: "STEM", enrollmentTrend: [342, 368, 384, 395], costPerGraduate: 680000, marketDemandIndex: 96.2, graduateAbsorption: 94.2, cueStatus: "Accredited", sustainabilityScore: 91, recommendation: "Expand", recommendationNote: "Digital economy demand outstripping supply. Consider evening and distance learning tracks." },
    { id: "ps-003", program: "Bachelor of Laws (LLB)", institution: "University of Nairobi", category: "Law", enrollmentTrend: [240, 244, 246, 247], costPerGraduate: 920000, marketDemandIndex: 88.4, graduateAbsorption: 82.4, cueStatus: "Accredited", sustainabilityScore: 82, recommendation: "Maintain", recommendationNote: "Demand stable — bar admissions limiting absorption. Monitor annual call rates." },
    { id: "ps-004", program: "BSc Civil Engineering", institution: "Moi University", category: "Engineering", enrollmentTrend: [318, 328, 336, 342], costPerGraduate: 740000, marketDemandIndex: 84.2, graduateAbsorption: 86.4, cueStatus: "Accredited", sustainabilityScore: 80, recommendation: "Maintain", recommendationNote: "Infrastructure pipeline strong. Moi campus lab constraints — capital upgrade recommended." },
    { id: "ps-005", program: "BSc Nursing", institution: "Moi University", category: "Health Sciences", enrollmentTrend: [196, 204, 210, 214], costPerGraduate: 880000, marketDemandIndex: 94.8, graduateAbsorption: 98.2, cueStatus: "Accredited", sustainabilityScore: 92, recommendation: "Expand", recommendationNote: "UHC implementation creating acute shortage. Recommend 50% capacity increase by 2026." },
    { id: "ps-006", program: "Bachelor of Education (Arts)", institution: "Kenyatta University", category: "Education", enrollmentTrend: [720, 680, 648, 612], costPerGraduate: 480000, marketDemandIndex: 42.4, graduateAbsorption: 68.4, cueStatus: "Accredited", sustainabilityScore: 42, recommendation: "Review", recommendationNote: "Declining enrollment trend. TSC absorption gap rising. Review capacity against actual teacher demand by subject." },
    { id: "ps-007", program: "Bachelor of Education (Science)", institution: "Kenyatta University", category: "Education", enrollmentTrend: [560, 530, 502, 480], costPerGraduate: 520000, marketDemandIndex: 58.4, graduateAbsorption: 74.2, cueStatus: "Accredited", sustainabilityScore: 52, recommendation: "Review", recommendationNote: "Science teachers in national shortage but program fill rate declining. Investigate preference drift." },
    { id: "ps-008", program: "BA History & Government", institution: "University of Nairobi", category: "Arts & Humanities", enrollmentTrend: [218, 204, 194, 182], costPerGraduate: 420000, marketDemandIndex: 28.4, graduateAbsorption: 52.4, cueStatus: "Accredited", sustainabilityScore: 31, recommendation: "Review", recommendationNote: "Persistent demand and completion decline. High dropout reduces cost-effectiveness. Merge with Political Science and reduce capacity to 150." },
    { id: "ps-009", program: "BSc Home Science", institution: "Egerton University", category: "Arts & Humanities", enrollmentTrend: [168, 148, 128, 112], costPerGraduate: 560000, marketDemandIndex: 18.4, graduateAbsorption: 42.4, cueStatus: "Accredited", sustainabilityScore: 22, recommendation: "Phase Out", recommendationNote: "Persistent under-enrollment, high dropout (38.8%), weak market linkage. Recommend conversion to Nutrition & Food Science which has stronger demand." },
    { id: "ps-010", program: "BA Philosophy & Religious Studies", institution: "Catholic University of EA", category: "Arts & Humanities", enrollmentTrend: [112, 98, 82, 71], costPerGraduate: 680000, marketDemandIndex: 12.8, graduateAbsorption: 38.4, cueStatus: "Under Review", sustainabilityScore: 14, recommendation: "Phase Out", recommendationNote: "Lowest sustainability score in cohort. CUE under review. Completion rate 54.8%, cost unsustainable. Recommend programme closure by 2026 intake." },
    { id: "ps-011", program: "BSc Agricultural Extension", institution: "Egerton University", category: "Agriculture", enrollmentTrend: [182, 148, 118, 98], costPerGraduate: 640000, marketDemandIndex: 22.4, graduateAbsorption: 48.4, cueStatus: "Accredited", sustainabilityScore: 18, recommendation: "Phase Out", recommendationNote: "48% enrollment decline in 4 years. County agricultural extension jobs absorbed only 22 graduates in 2023. Recommend restructuring into BSc Agribusiness." },
    { id: "ps-012", program: "BSc Marine Fisheries", institution: "Pwani University", category: "Agriculture", enrollmentTrend: [88, 72, 58, 42], costPerGraduate: 920000, marketDemandIndex: 14.4, graduateAbsorption: 32.4, cueStatus: "Accredited", sustainabilityScore: 11, recommendation: "Phase Out", recommendationNote: "Lowest enrollment nationally (42 students). 52% completion rate. High geographic barrier in Kilifi. KMFRI absorption capacity exhausted. Recommend suspension pending curriculum review." },
  ]);
});

// ─── Scenario Modelling ───────────────────────────────────────────────────────

const scenarios = [
  {
    id: "sc-001",
    name: "Expand STEM Capacity by 20%",
    description: "Increase approved capacity for all STEM programmes (Engineering, CS, Applied Science) by 20% nationally, funded via new CDF supplementary grant.",
    category: "Capacity Expansion",
    status: "draft",
    createdBy: "PS Basic Education",
    createdAt: "2024-11-01",
    lastRun: null,
    parameters: { capacityAdjustment: "+20%", targetCategory: "STEM", fundingSource: "CDF Supplementary Grant", implementationYear: 2025 },
    projectedImpact: null,
  },
  {
    id: "sc-002",
    name: "Raise KCSE Cutoff for Arts Programmes (C+ → B-)",
    description: "Apply minimum B- aggregate for Arts & Humanities programmes to reduce forced placement and improve completion rates.",
    category: "Admissions Policy",
    status: "draft",
    createdBy: "Director, Higher Education",
    createdAt: "2024-10-28",
    lastRun: null,
    parameters: { cutoffChange: "C+ → B-", targetCategory: "Arts & Humanities", affectedInstitutions: "All", expectedLeakageReduction: "~1,200 students" },
    projectedImpact: null,
  },
  {
    id: "sc-003",
    name: "Phase Out 4 Critical-Risk Programmes",
    description: "Close/suspend programmes with sustainability score <20 (BSc Home Science, BA Philosophy & Religious Studies, BSc Agricultural Extension, BSc Marine Fisheries).",
    category: "Programme Rationalisation",
    status: "modelled",
    createdBy: "CUE Liaison Office",
    createdAt: "2024-10-15",
    lastRun: "2024-11-05T09:22:00Z",
    parameters: { programmes: 4, institutions: ["Egerton University", "Catholic University of EA", "Pwani University"], releaseCapacity: 720, redirectTo: "Health Sciences & STEM" },
    projectedImpact: {
      nationalFillRateChange: "+2.4%",
      completionRateChange: "+4.8%",
      leakageReduction: -1840,
      costSavingKES: 124800000,
      studentsAffected: 720,
      timelineMonths: 18,
    },
  },
  {
    id: "sc-004",
    name: "Rebalance Placement to ASAL County Universities",
    description: "Increase ASAL university placement quotas by 15% for all programmes to improve equity of access. Applies to Pwani, Garissa, Chuka, and South Eastern Kenya universities.",
    category: "Equity Rebalancing",
    status: "draft",
    createdBy: "Director, Access & Equity",
    createdAt: "2024-11-08",
    lastRun: null,
    parameters: { quotaIncrease: "+15%", targetUniversities: ["Pwani University", "Garissa University", "Chuka University", "South Eastern Kenya University"], bursaryTopUp: "KES 42M additional" },
    projectedImpact: null,
  },
  {
    id: "sc-005",
    name: "Convert Under-Subscribed Agriculture Programmes to Agribusiness",
    description: "Restructure BSc Agricultural Extension and BSc Home Science into BSc Agribusiness and BSc Nutrition & Food Science respectively, updating accreditation with CUE.",
    category: "Programme Restructuring",
    status: "modelled",
    createdBy: "DG, Technical & University Education",
    createdAt: "2024-09-20",
    lastRun: "2024-10-28T14:45:00Z",
    parameters: { sourceProgrammes: 2, targetProgrammes: 2, institutions: ["Egerton University"], cueApprovalNeeded: true, timeline: "2 intake cycles" },
    projectedImpact: {
      nationalFillRateChange: "+1.8%",
      completionRateChange: "+6.2%",
      leakageReduction: -880,
      costSavingKES: 68400000,
      studentsAffected: 450,
      timelineMonths: 24,
    },
  },
];

const scenarioRunLog: any[] = [];

// ─── Multi-Cycle National Trends ──────────────────────────────────────────────

router.get("/trends", (_req, res) => {
  res.json({
    cycles: ["2021", "2022", "2023", "2024"],
    national: [
      { cycle: "2021", totalApplications: 698000, qualifiedApplicants: 152400, offersIssued: 122800, enrollments: 113200, conversionRate: 92.2, avgFillRate: 81.4, placementLeakage: 9600, overSubscribed: 224, underSubscribed: 168 },
      { cycle: "2022", totalApplications: 736000, qualifiedApplicants: 163800, offersIssued: 132400, enrollments: 123600, conversionRate: 93.4, avgFillRate: 83.8, placementLeakage: 8800, overSubscribed: 248, underSubscribed: 158 },
      { cycle: "2023", totalApplications: 782000, qualifiedApplicants: 174200, offersIssued: 141200, enrollments: 133400, conversionRate: 94.1, avgFillRate: 85.6, placementLeakage: 7840, overSubscribed: 268, underSubscribed: 150 },
      { cycle: "2024", totalApplications: 824000, qualifiedApplicants: 184200, offersIssued: 148400, enrollments: 142800, conversionRate: 94.8, avgFillRate: 87.3, placementLeakage: 7420, overSubscribed: 284, underSubscribed: 142 },
    ],
    byCategory: [
      { category: "STEM",             avgFillRate: [78.2, 82.4, 86.8, 89.4], demandGrowth: "+14.4%", trendDirection: "up" },
      { category: "Health Sciences",  avgFillRate: [92.4, 94.2, 96.4, 97.2], demandGrowth: "+5.2%",  trendDirection: "up" },
      { category: "Education",        avgFillRate: [84.2, 82.8, 80.4, 78.2], demandGrowth: "-7.1%",  trendDirection: "down" },
      { category: "Arts & Humanities",avgFillRate: [62.4, 58.8, 54.2, 50.6], demandGrowth: "-18.9%", trendDirection: "down" },
      { category: "Business",         avgFillRate: [88.4, 89.2, 90.4, 91.8], demandGrowth: "+3.8%",  trendDirection: "up" },
      { category: "Engineering",      avgFillRate: [82.4, 86.2, 90.4, 93.8], demandGrowth: "+13.8%", trendDirection: "up" },
      { category: "Agriculture",      avgFillRate: [54.8, 50.4, 45.2, 40.4], demandGrowth: "-26.3%", trendDirection: "down" },
    ],
    conversionTrend: [92.2, 93.4, 94.1, 94.8],
    leakageTrend: [9600, 8800, 7840, 7420],
    keyInsights: [
      { type: "positive", text: "National conversion rate improved by 2.6pp over 4 cycles (92.2% → 94.8%)" },
      { type: "positive", text: "Placement leakage fell by 22.7% (9,600 → 7,420) through improved KUCCPS digital onboarding" },
      { type: "negative", text: "Agriculture category fill rate collapsed 14.4pp (54.8% → 40.4%) — accelerating programme-level risk" },
      { type: "negative", text: "Arts & Humanities fill rate down 11.8pp — forced placements driving completion risk" },
      { type: "positive", text: "STEM demand growing fastest — 14.4% demand growth, fill rate approaching saturation" },
      { type: "warning",  text: "Education category fill rate declining despite science teacher shortage — preference mismatch persists" },
    ],
  });
});

// ─── County Equity ────────────────────────────────────────────────────────────

router.get("/county-equity", (_req, res) => {
  res.json([
    { county: "Nairobi",       region: "Nairobi Metro",   totalApplicants: 84200, placementsReceived: 42800, placementRate: 50.8, asalFlag: false, bursaryEligible: 12840, bursaryReceived: 11840, bursaryCoverage: 92.2, avgDistanceKm: 8,  distanceBarrier: "low",    equityScore: 78, keyGap: "High-fee private institution bias" },
    { county: "Kiambu",        region: "Central",         totalApplicants: 42800, placementsReceived: 20840, placementRate: 48.7, asalFlag: false, bursaryEligible: 8420,  bursaryReceived: 7640,  bursaryCoverage: 90.7, avgDistanceKm: 28, distanceBarrier: "low",    equityScore: 74, keyGap: "Urban-rural access gradient within county" },
    { county: "Mombasa",       region: "Coast",           totalApplicants: 28400, placementsReceived: 11840, placementRate: 41.7, asalFlag: false, bursaryEligible: 6840,  bursaryReceived: 5840,  bursaryCoverage: 85.4, avgDistanceKm: 42, distanceBarrier: "medium", equityScore: 62, keyGap: "Limited coastal university options; Pwani uptake low" },
    { county: "Kisumu",        region: "Nyanza",          totalApplicants: 24200, placementsReceived: 9840,  placementRate: 40.7, asalFlag: false, bursaryEligible: 5840,  bursaryReceived: 4840,  bursaryCoverage: 82.9, avgDistanceKm: 48, distanceBarrier: "medium", equityScore: 58, keyGap: "Maseno capacity insufficient for regional demand" },
    { county: "Nakuru",        region: "Rift Valley",     totalApplicants: 36400, placementsReceived: 14840, placementRate: 40.8, asalFlag: false, bursaryEligible: 7240,  bursaryReceived: 5840,  bursaryCoverage: 80.7, avgDistanceKm: 38, distanceBarrier: "medium", equityScore: 56, keyGap: "Egerton underutilisation not attracting local students" },
    { county: "Uasin Gishu",   region: "Rift Valley",     totalApplicants: 18400, placementsReceived: 7240,  placementRate: 39.3, asalFlag: false, bursaryEligible: 3840,  bursaryReceived: 2840,  bursaryCoverage: 74.0, avgDistanceKm: 52, distanceBarrier: "medium", equityScore: 52, keyGap: "Moi attrition risk reducing effective placement value" },
    { county: "Nyeri",         region: "Central",         totalApplicants: 14200, placementsReceived: 5240,  placementRate: 36.9, asalFlag: false, bursaryEligible: 2840,  bursaryReceived: 2040,  bursaryCoverage: 71.8, avgDistanceKm: 68, distanceBarrier: "medium", equityScore: 48, keyGap: "DeKUT STEM bias excludes non-STEM applicants" },
    { county: "Kilifi",        region: "Coast",           totalApplicants: 12800, placementsReceived: 3840,  placementRate: 30.0, asalFlag: true,  bursaryEligible: 3840,  bursaryReceived: 2440,  bursaryCoverage: 63.5, avgDistanceKm: 84, distanceBarrier: "high",   equityScore: 34, keyGap: "Pwani accommodation shortage; coastal ASAL access barriers" },
    { county: "Turkana",       region: "ASAL North",      totalApplicants: 6420,  placementsReceived: 1480,  placementRate: 23.1, asalFlag: true,  bursaryEligible: 2840,  bursaryReceived: 1420,  bursaryCoverage: 50.0, avgDistanceKm: 184, distanceBarrier: "critical", equityScore: 22, keyGap: "Distance, cost, language barriers; no regional university" },
    { county: "Mandera",       region: "ASAL North East", totalApplicants: 4840,  placementsReceived: 968,   placementRate: 20.0, asalFlag: true,  bursaryEligible: 2420,  bursaryReceived: 1080,  bursaryCoverage: 44.6, avgDistanceKm: 212, distanceBarrier: "critical", equityScore: 18, keyGap: "Critical access gap; nomadic disruption; 80% drop-off pre-enrollment" },
    { county: "Wajir",         region: "ASAL North East", totalApplicants: 4280,  placementsReceived: 840,   placementRate: 19.6, asalFlag: true,  bursaryEligible: 2140,  bursaryReceived: 880,   bursaryCoverage: 41.1, avgDistanceKm: 228, distanceBarrier: "critical", equityScore: 16, keyGap: "Lowest placement rate nationally; inadequate pre-university support" },
    { county: "Garissa",       region: "ASAL North East", totalApplicants: 5640,  placementsReceived: 1240,  placementRate: 22.0, asalFlag: true,  bursaryEligible: 2840,  bursaryReceived: 1320,  bursaryCoverage: 46.5, avgDistanceKm: 196, distanceBarrier: "critical", equityScore: 20, keyGap: "Garissa University capacity insufficient; bursary gaps; distance" },
  ]);
});

router.get("/scenarios", (_req, res) => res.json(scenarios));

// ─── Create scenario ──────────────────────────────────────────────────────────
router.post("/scenarios", (req, res) => {
  const { interventionType, targetCategory, scale, scope, timeline, createdBy } = req.body as Record<string, string>;

  const typeLabels: Record<string, string> = {
    "capacity-expansion":        "Expand",
    "admissions-policy":         "Raise Cutoff",
    "programme-rationalisation": "Phase Out",
    "equity-rebalancing":        "Equity Rebalance",
  };
  const categoryLabels: Record<string, string> = {
    "capacity-expansion":        "Capacity Expansion",
    "admissions-policy":         "Admissions Policy",
    "programme-rationalisation": "Programme Rationalisation",
    "equity-rebalancing":        "Equity Rebalancing",
  };
  const descriptions: Record<string, string> = {
    "capacity-expansion":        `Increase approved capacity by ${scale} for ${targetCategory} programmes in ${scope}. Funded via supplementary CUE-approved institutional grants over ${timeline}.`,
    "admissions-policy":         `Apply KCSE cutoff adjustment (${scale}) for ${targetCategory} programmes to reduce forced placement and improve completion rates across ${scope}. Implementation: ${timeline}.`,
    "programme-rationalisation": `Review and phase out ${scale} of low-sustainability ${targetCategory} programmes in ${scope}. Released capacity redirected to high-demand alternatives. Timeline: ${timeline}.`,
    "equity-rebalancing":        `Increase placement quota (${scale}) for ${targetCategory} programmes serving ${scope} learners. Requires supplementary bursary allocation. Implementation: ${timeline}.`,
  };

  const costEstimates: Record<string, number> = {
    "capacity-expansion":        Math.floor(Math.random() * 60000000 + 40000000),
    "equity-rebalancing":        Math.floor(Math.random() * 30000000 + 20000000),
    "programme-rationalisation": 0,
    "admissions-policy":         0,
  };

  const sc: any = {
    id: `sc-${Date.now()}`,
    name: `${typeLabels[interventionType] ?? "Custom"} — ${targetCategory} (${scale}) — ${scope}`,
    description: descriptions[interventionType] ?? `Policy scenario for ${targetCategory}`,
    category: categoryLabels[interventionType] ?? "Custom",
    status: "draft",
    createdBy: createdBy || "KUCCPS Analyst",
    createdAt: new Date().toISOString().split("T")[0],
    lastRun: null,
    parameters: { interventionType, targetCategory, scale, scope, timeline },
    projectedImpact: null,
    estimatedCostKES: costEstimates[interventionType] ?? 0,
  };
  scenarios.push(sc);
  res.status(201).json(sc);
});

// ─── Update status ────────────────────────────────────────────────────────────
router.patch("/scenarios/:id/status", (req, res) => {
  const sc = scenarios.find(s => s.id === req.params.id);
  if (!sc) return res.status(404).json({ error: "Not found" });
  sc.status = (req.body as any).status;
  res.json(sc);
});

// ─── Run (model) scenario ─────────────────────────────────────────────────────
router.post("/scenarios/:id/run", (req, res) => {
  const sc = scenarios.find(s => s.id === req.params.id);
  if (!sc) return res.status(404).json({ error: "Not found" });
  sc.status = "modelled";
  sc.lastRun = new Date().toISOString();
  if (!sc.projectedImpact) {
    sc.projectedImpact = {
      nationalFillRateChange: `+${(Math.random() * 3 + 0.5).toFixed(1)}%`,
      completionRateChange: `+${(Math.random() * 5 + 1).toFixed(1)}%`,
      leakageReduction: -Math.floor(Math.random() * 1200 + 400),
      costSavingKES: Math.floor(Math.random() * 80000000 + 20000000),
      studentsAffected: Math.floor(Math.random() * 800 + 200),
      timelineMonths: Math.floor(Math.random() * 18 + 6),
    };
  }
  scenarioRunLog.push({ scenarioId: sc.id, runAt: sc.lastRun, status: "completed" });
  res.json(sc);
});

// ─── Delete scenario ──────────────────────────────────────────────────────────
router.delete("/scenarios/:id", (req, res) => {
  const idx = scenarios.findIndex(s => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  scenarios.splice(idx, 1);
  res.status(204).end();
});

export default router;
