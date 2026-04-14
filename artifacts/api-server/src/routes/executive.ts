import { Router } from "express";

const router = Router();

router.get("/briefs", (_req, res) => {
  res.json([
    {
      id: "eb-001",
      title: "PS Weekly Brief — National Education Intelligence Summary",
      type: "weekly_ps",
      period: "Week 4, January 2024",
      status: "published",
      keyFindings: [
        "247 schools flagged as high-risk for ghost school indicators, concentrated in Turkana, Mandera, and Kwale counties",
        "Estimated KES 142.8M in capitation at financial risk from unverified enrollments",
        "National data confidence index improved to 78.4%, up 4.2 percentage points from prior quarter",
        "Skills alignment index at 61.8% — critical ICT and nursing shortages require urgent policy response",
      ],
      topRisks: [
        "Ghost school disbursements in ASAL counties (KES 142.8M exposure)",
        "Funding overpayments in Nairobi East Sub-county (KES 34.2M)",
        "Severe attrition in Mandera and Turkana girls secondary cohorts",
      ],
      recommendations: [
        "Immediate field verification for top 25 ghost school cases before next capitation disbursement",
        "Freeze capitation to NEMIS ID 14729 (Kwale) pending investigation",
        "Activate ASAL-targeted girls retention program in Mandera and Turkana",
        "Commission emergency infrastructure assessment for 23 overcrowded Mombasa schools",
      ],
      createdDate: "2024-01-29",
      approvedBy: "Principal Secretary, State Department for Basic Education",
    },
    {
      id: "eb-002",
      title: "Monthly Performance Pack — December 2023",
      type: "monthly_pack",
      period: "December 2023",
      status: "approved",
      keyFindings: [
        "Overall enrollment integrity index improved to 82.1% from 79.8% in November",
        "4,218 duplicate learner records confirmed and removed from capitation calculations",
        "Capacity utilization crisis in Mombasa and Nairobi: 91.2% national average masks 185% in urban hotspots",
        "Cross-system reconciliation resolved 1,284 of 1,842 flagged discrepancies",
      ],
      topRisks: [
        "Persistent overcrowding in 4,218 urban institutions without infrastructure response",
        "Skills mismatch in ICT sector widening — 8,600 data science graduate shortage projected",
        "University placement leakage: 7,420 placed students not enrolling",
      ],
      recommendations: [
        "Priority budget allocation to classroom construction in Nairobi and Mombasa",
        "KUCCPS-NEMIS reconciliation protocol to be established for 2024 placement cycle",
        "ICT program capacity expansion in 3 priority universities",
      ],
      createdDate: "2024-01-05",
      approvedBy: "Director, Education Planning & Research",
    },
    {
      id: "eb-003",
      title: "Cabinet Note — Capitation Reform Proposal",
      type: "cabinet_note",
      period: "FY2023/24 Q2",
      status: "draft",
      keyFindings: [
        "Current enrollment-based capitation model creates systematic incentives for data inflation",
        "KES 4.28B estimated annual leakage from unverified enrollment claims",
        "Transition to verified-enrollment capitation model could recover KES 3.2B annually",
      ],
      topRisks: [
        "Political resistance from counties benefiting from inflated figures",
        "Technical capacity required for real-time enrollment verification",
      ],
      recommendations: [
        "Adopt verified-enrollment capitation model from FY2024/25",
        "Phase transition with 2-year parallel running period",
        "Establish joint MoE-Treasury reconciliation committee",
      ],
      createdDate: "2024-01-22",
    },
  ]);
});

router.get("/scenarios", (_req, res) => {
  res.json([
    { id: "sc-001", name: "Verified Enrollment Capitation Model", description: "Transition from self-reported to NEMIS-verified enrollment as capitation basis", lever: "Funding Policy", parameterChange: "Replace enrollment self-reporting with NEMIS-verified figures", projectedImpact: "Recovery of KES 3.2B annually; 94.8% reduction in ghost school capitation", affectedLearners: 10234567, budgetImpact: -4280000000, confidence: "high", createdDate: "2024-01-15" },
    { id: "sc-002", name: "ASAL Infrastructure Investment Package", description: "Targeted classroom construction in 84 underserved ASAL counties", lever: "Infrastructure", parameterChange: "Build 1,200 classrooms in ASAL counties over 3 years", projectedImpact: "Reduce overcrowding by 28% in ASAL; improve transition rates by 12%", affectedLearners: 1842000, budgetImpact: -18400000000, confidence: "medium", createdDate: "2024-01-18" },
    { id: "sc-003", name: "ICT Graduate Pipeline Expansion", description: "Expand ICT program capacity in top 5 public universities by 40%", lever: "Capacity", parameterChange: "Add 2,400 ICT seats annually across 5 universities", projectedImpact: "Close 31% of ICT skills gap within 4 years; reduce software shortage by 3,800 annually", affectedLearners: 9600, budgetImpact: -4800000000, confidence: "medium", createdDate: "2024-01-20" },
    { id: "sc-004", name: "Girls Retention Bursary — ASAL Focus", description: "Universal secondary school bursary for girls in ASAL counties", lever: "Equity Targeting", parameterChange: "KES 15,000 per girl per year bursary in 47 ASAL sub-counties", projectedImpact: "Increase girls' secondary transition rate from 42% to 68% over 3 years in ASAL", affectedLearners: 284000, budgetImpact: -4260000000, confidence: "high", createdDate: "2024-01-25" },
  ]);
});

router.get("/decisions", (_req, res) => {
  res.json([
    { id: "ed-001", title: "Freeze Capitation — Kwale Ghost School", briefId: "eb-001", decisionTaken: "Immediate freeze of capitation for NEMIS ID 14729 pending field investigation and audit", decidedBy: "PS, Basic Education", decisionDate: "2024-01-30", implementationStatus: "in_progress", expectedOutcome: "Prevent KES 2.3M disbursement; establish precedent for fraud response protocol" },
    { id: "ed-002", title: "Ghost School Field Verification Campaign", briefId: "eb-001", decisionTaken: "Commission county-level field teams to verify top 25 flagged ghost school cases before March disbursement", decidedBy: "Director, Education Planning", decisionDate: "2024-01-31", implementationStatus: "in_progress", expectedOutcome: "Verify or clear 25 cases; recover or prevent KES 84M in fraudulent payments" },
    { id: "ed-003", title: "Mombasa Infrastructure Emergency Response", briefId: "eb-002", decisionTaken: "Allocate emergency infrastructure fund of KES 420M for prefabricated classrooms in top 23 overcrowded Mombasa schools", decidedBy: "Cabinet Secretary, Education", decisionDate: "2024-01-15", implementationStatus: "completed", expectedOutcome: "Reduce average class size from 68 to 45 within 6 months" },
  ]);
});

router.patch("/decisions/:id/status", (req, res) => {
  const decisions = [
    { id: "ed-001" }, { id: "ed-002" }, { id: "ed-003" }
  ];
  res.json({ id: req.params.id, implementationStatus: (req.body as any).implementationStatus });
});

export default router;
