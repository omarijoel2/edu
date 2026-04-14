import { Router } from "express";

const router = Router();

router.get("/demand-capacity", (_req, res) => {
  res.json([
    { id: "pp-001", programName: "Bachelor of Medicine & Surgery (MBChB)", institution: "University of Nairobi", county: "Nairobi", approvedCapacity: 300, applications: 8420, placements: 298, enrollments: 291, fillRate: 97.0, demandRatio: 28.1, riskLevel: "low" },
    { id: "pp-002", programName: "BSc Computer Science", institution: "Jomo Kenyatta University", county: "Kiambu", approvedCapacity: 400, applications: 12840, placements: 400, enrollments: 395, fillRate: 98.8, demandRatio: 32.1, riskLevel: "low" },
    { id: "pp-003", programName: "Bachelor of Laws (LLB)", institution: "University of Nairobi", county: "Nairobi", approvedCapacity: 250, applications: 6180, placements: 249, enrollments: 247, fillRate: 98.8, demandRatio: 24.7, riskLevel: "low" },
    { id: "pp-004", programName: "BSc Civil Engineering", institution: "Moi University", county: "Uasin Gishu", approvedCapacity: 350, applications: 9420, placements: 348, enrollments: 342, fillRate: 97.7, demandRatio: 26.9, riskLevel: "low" },
    { id: "pp-005", programName: "Bachelor of Education (Arts)", institution: "Kenyatta University", county: "Nairobi", approvedCapacity: 800, applications: 4200, placements: 680, enrollments: 612, fillRate: 76.5, demandRatio: 5.3, riskLevel: "medium" },
    { id: "pp-006", programName: "Bachelor of Education (Science)", institution: "Kenyatta University", county: "Nairobi", approvedCapacity: 600, applications: 2840, placements: 530, enrollments: 480, fillRate: 80.0, demandRatio: 4.7, riskLevel: "medium" },
    { id: "pp-007", programName: "BA History & Government", institution: "University of Nairobi", county: "Nairobi", approvedCapacity: 300, applications: 1240, placements: 210, enrollments: 182, fillRate: 60.7, demandRatio: 4.1, riskLevel: "medium" },
    { id: "pp-008", programName: "BSc Home Science", institution: "Egerton University", county: "Nakuru", approvedCapacity: 200, applications: 620, placements: 148, enrollments: 112, fillRate: 56.0, demandRatio: 3.1, riskLevel: "high" },
    { id: "pp-009", programName: "BA Philosophy & Religious Studies", institution: "Catholic University", county: "Nairobi", approvedCapacity: 150, applications: 380, placements: 96, enrollments: 71, fillRate: 47.3, demandRatio: 2.5, riskLevel: "high" },
    { id: "pp-010", programName: "BSc Agricultural Extension", institution: "Egerton University", county: "Nakuru", approvedCapacity: 250, applications: 580, placements: 142, enrollments: 98, fillRate: 39.2, demandRatio: 2.3, riskLevel: "high" },
  ]);
});

router.get("/outcomes", (_req, res) => {
  res.json([
    { id: "po-001", institution: "University of Nairobi", county: "Nairobi", cycle: "2023 Placement Cycle", offeredPlacements: 4820, acceptedPlacements: 4720, enrolledStudents: 4634, conversionRate: 96.1, dropoffRate: 3.9 },
    { id: "po-002", institution: "Kenyatta University", county: "Nairobi", cycle: "2023 Placement Cycle", offeredPlacements: 6200, acceptedPlacements: 5840, enrolledStudents: 5640, conversionRate: 96.6, dropoffRate: 3.4 },
    { id: "po-003", institution: "Jomo Kenyatta University", county: "Kiambu", cycle: "2023 Placement Cycle", offeredPlacements: 3800, acceptedPlacements: 3620, enrolledStudents: 3518, conversionRate: 97.2, dropoffRate: 2.8 },
    { id: "po-004", institution: "Moi University", county: "Uasin Gishu", cycle: "2023 Placement Cycle", offeredPlacements: 4100, acceptedPlacements: 3820, enrolledStudents: 3640, conversionRate: 95.3, dropoffRate: 4.7 },
    { id: "po-005", institution: "Egerton University", county: "Nakuru", cycle: "2023 Placement Cycle", offeredPlacements: 2800, acceptedPlacements: 2340, enrolledStudents: 2180, conversionRate: 93.2, dropoffRate: 6.8 },
    { id: "po-006", institution: "Catholic University of EA", county: "Nairobi", cycle: "2023 Placement Cycle", offeredPlacements: 1200, acceptedPlacements: 940, enrolledStudents: 820, conversionRate: 87.2, dropoffRate: 12.8 },
    { id: "po-007", institution: "Maseno University", county: "Kisumu", cycle: "2023 Placement Cycle", offeredPlacements: 2400, acceptedPlacements: 2020, enrolledStudents: 1880, conversionRate: 93.1, dropoffRate: 6.9 },
  ]);
});

router.get("/stats", (_req, res) => {
  res.json({
    totalPlacements: 142800,
    conversionRate: 94.8,
    overSubscribedPrograms: 1284,
    underSubscribedPrograms: 642,
    avgFillRate: 87.3,
    placementLeakage: 7420,
  });
});

export default router;
