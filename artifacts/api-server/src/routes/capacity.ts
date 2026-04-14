import { Router } from "express";

const router = Router();

const capacityData = [
  { id: "cap-001", institutionName: "Starehe Boys Centre", county: "Nairobi", level: "Secondary", approvedCapacity: 800, currentEnrollment: 1480, utilizationRate: 185.0, classrooms: 28, learnersPerClassroom: 52.9, teacherRatio: 42.3, status: "overstretched" },
  { id: "cap-002", institutionName: "Kibera Primary School", county: "Nairobi", level: "Primary", approvedCapacity: 1200, currentEnrollment: 2100, utilizationRate: 175.0, classrooms: 32, learnersPerClassroom: 65.6, teacherRatio: 58.3, status: "overstretched" },
  { id: "cap-003", institutionName: "Mombasa Primary School", county: "Mombasa", level: "Primary", approvedCapacity: 900, currentEnrollment: 1580, utilizationRate: 175.6, classrooms: 24, learnersPerClassroom: 65.8, teacherRatio: 55.1, status: "overstretched" },
  { id: "cap-004", institutionName: "Kasarani Mixed Secondary", county: "Nairobi", level: "Secondary", approvedCapacity: 600, currentEnrollment: 980, utilizationRate: 163.3, classrooms: 20, learnersPerClassroom: 49.0, teacherRatio: 40.8, status: "overstretched" },
  { id: "cap-005", institutionName: "Kisumu Boys High School", county: "Kisumu", level: "Secondary", approvedCapacity: 700, currentEnrollment: 1050, utilizationRate: 150.0, classrooms: 22, learnersPerClassroom: 47.7, teacherRatio: 38.9, status: "overstretched" },
  { id: "cap-006", institutionName: "Rongai Secondary School", county: "Nakuru", level: "Secondary", approvedCapacity: 500, currentEnrollment: 480, utilizationRate: 96.0, classrooms: 18, learnersPerClassroom: 26.7, teacherRatio: 22.9, status: "optimal" },
  { id: "cap-007", institutionName: "Nyeri Primary School", county: "Nyeri", level: "Primary", approvedCapacity: 800, currentEnrollment: 750, utilizationRate: 93.8, classrooms: 24, learnersPerClassroom: 31.3, teacherRatio: 26.8, status: "optimal" },
  { id: "cap-008", institutionName: "Eldoret Township Primary", county: "Uasin Gishu", level: "Primary", approvedCapacity: 1000, currentEnrollment: 920, utilizationRate: 92.0, classrooms: 28, learnersPerClassroom: 32.9, teacherRatio: 28.1, status: "optimal" },
  { id: "cap-009", institutionName: "Marsabit Secondary School", county: "Marsabit", level: "Secondary", approvedCapacity: 600, currentEnrollment: 180, utilizationRate: 30.0, classrooms: 18, learnersPerClassroom: 10.0, teacherRatio: 9.5, status: "underutilized" },
  { id: "cap-010", institutionName: "Wajir Boys Secondary", county: "Wajir", level: "Secondary", approvedCapacity: 500, currentEnrollment: 142, utilizationRate: 28.4, classrooms: 16, learnersPerClassroom: 8.9, teacherRatio: 8.4, status: "underutilized" },
  { id: "cap-011", institutionName: "Lodwar Girls Secondary", county: "Turkana", level: "Secondary", approvedCapacity: 450, currentEnrollment: 118, utilizationRate: 26.2, classrooms: 14, learnersPerClassroom: 8.4, teacherRatio: 7.9, status: "underutilized" },
  { id: "cap-012", institutionName: "Mandera Town Primary", county: "Mandera", level: "Primary", approvedCapacity: 800, currentEnrollment: 214, utilizationRate: 26.8, classrooms: 20, learnersPerClassroom: 10.7, teacherRatio: 10.2, status: "underutilized" },
];

router.get("/utilization", (_req, res) => {
  res.json(capacityData);
});

router.get("/overcrowded", (_req, res) => {
  res.json(capacityData.filter(c => c.status === "overstretched"));
});

router.get("/underutilized", (_req, res) => {
  res.json(capacityData.filter(c => c.status === "underutilized"));
});

router.get("/stats", (_req, res) => {
  res.json({
    totalInstitutions: 32847,
    overcrowded: 4218,
    underutilized: 6104,
    optimal: 22525,
    avgUtilizationRate: 91.2,
    learnersOverCapacity: 847200,
  });
});

router.patch("/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body as { status: string };
  const record = capacityData.find(c => c.id === id);
  if (!record) return res.status(404).json({ error: "Not found" });
  record.status = status;
  res.json(record);
});

export default router;
