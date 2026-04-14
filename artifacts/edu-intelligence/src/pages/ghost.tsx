import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Ghost, Search, AlertCircle, Banknote, ShieldCheck, Users, LayoutDashboard,
  Scale, FolderKanban, MapPin, CheckCircle2, XCircle, AlertTriangle,
  Clock, TrendingUp, Activity, Flag, ChevronDown, ChevronUp,
  ArrowRight, ClipboardCheck,
} from "lucide-react";
import { formatNumber, formatCurrency } from "@/lib/utils";
import { useSection } from "@/hooks/use-section";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

// ─── Types ────────────────────────────────────────────────────────────────────
interface GhostStats {
  flaggedSchools: number; highRiskSchools: number; mediumRiskSchools: number;
  totalFinancialExposure: number; suspectedGhostLearners: number; confirmedGhostLearners: number;
  casesUnderInvestigation: number; resolvedCases: number; escalatedCases: number;
  fundingAtRisk: number; averageRiskScore: number; rulesActive: number;
}
interface ActivitySignals { tscTeachers: number; examParticipants2023: number; capitation2024: boolean; gpsCoord: boolean; registryListed: boolean }
interface GhostSchool {
  id: string; schoolName: string; county: string; subcounty: string; nemisCode: string;
  riskScore: number; riskLevel: string; rulesTriggered: string[];
  flaggedReasons: string[]; reportedEnrollment: number; verifiedTeachers: number;
  verifiedLearners: number; fundingReceived: number; financialExposure: number;
  gpsVerified: boolean; registryMatch: boolean; lastActivitySignal: string | null;
  enrollmentTrend: string; status: string; detectedDate: string; assignedTo: string | null;
  activitySignals: ActivitySignals;
}
interface GhostLearner {
  id: string; referenceId: string; school: string; county: string;
  detectionMethod: string; detectionRule: string; confidenceScore: number;
  financialImpact: number; status: string; duplicateCount: number; detectedDate: string;
}
interface FundingAnomaly {
  id: string; institution: string; county: string; nemisCode: string;
  reportedLearners: number; verifiedLearners: number; fundingDisbursed: number;
  entitlement: number; overpayment: number; overpaymentPct: number;
  anomalyType: string; severity: string; status: string;
  disbursements: { period: string; amount: number }[];
}
interface RiskScore {
  id: string; institution: string; county: string; nemisCode: string;
  compositeScore: number; riskLevel: string;
  enrollmentRisk: number; fundingRisk: number; activityRisk: number;
  teacherRisk: number; registryRisk: number; trendRisk: number;
  rulesTriggered: number; financialExposure: number; lastUpdated: string;
}
interface DetectionRule {
  id: string; name: string; category: string; description: string;
  threshold: string; severity: string; enabled: boolean;
  tripsCount: number; lastEvaluated: string;
}
interface Case {
  id: string; title: string; institutionId: string; institution: string;
  county: string; type: string; priority: string; status: string;
  assignedTo: string | null; openedDate: string; lastActivity: string;
  slaDeadline: string; financialExposure: number; notes: string;
  rulesTriggered: string[];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function RiskBadge({ level }: { level: string }) {
  const cls = level === "high" ? "bg-destructive/15 text-destructive border-destructive/30"
    : level === "medium" ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
    : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
  return <Badge variant="outline" className={`text-[10px] font-mono uppercase ${cls}`}>{level}</Badge>;
}

function SeverityBadge({ s }: { s: string }) {
  const map: Record<string, string> = {
    critical: "bg-destructive/15 text-destructive border-destructive/30",
    high:     "bg-orange-500/15 text-orange-400 border-orange-500/30",
    medium:   "bg-amber-500/15 text-amber-400 border-amber-500/30",
    low:      "bg-muted text-muted-foreground border-border",
  };
  return <Badge variant="outline" className={`text-[10px] font-mono uppercase ${map[s] ?? map.low}`}>{s}</Badge>;
}

function StatusBadge({ s }: { s: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    "open":             { label: "Open",              cls: "bg-blue-500/15 text-blue-400 border-blue-500/30" },
    "under_review":     { label: "Under Review",      cls: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
    "Under Review":     { label: "Under Review",      cls: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
    "escalated":        { label: "Escalated",         cls: "bg-destructive/15 text-destructive border-destructive/30" },
    "Escalated":        { label: "Escalated",         cls: "bg-destructive/15 text-destructive border-destructive/30" },
    "resolved":         { label: "Resolved",          cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
    "Reviewed":         { label: "Reviewed",          cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
    "Confirmed":        { label: "Confirmed",         cls: "bg-destructive/15 text-destructive border-destructive/30" },
    "Potential":        { label: "Potential",         cls: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
    "Cleared":          { label: "Cleared",           cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
    "Flagged":          { label: "Flagged",           cls: "bg-orange-500/15 text-orange-400 border-orange-500/30" },
    "Field Verification":{ label: "Field Verif.",     cls: "bg-blue-500/15 text-blue-400 border-blue-500/30" },
    "Under Investigation":{ label: "Investigating",   cls: "bg-violet-500/15 text-violet-400 border-violet-500/30" },
    "blocked":          { label: "Blocked",           cls: "bg-destructive/15 text-destructive border-destructive/30" },
    "flagged":          { label: "Flagged",           cls: "bg-orange-500/15 text-orange-400 border-orange-500/30" },
  };
  const cfg = map[s] ?? { label: s, cls: "bg-muted text-muted-foreground border-border" };
  return <Badge variant="outline" className={`text-[10px] font-mono ${cfg.cls}`}>{cfg.label}</Badge>;
}

function ScoreBar({ score, size = "md" }: { score: number; size?: "sm" | "md" }) {
  const color = score >= 80 ? "bg-destructive" : score >= 60 ? "bg-amber-500" : "bg-emerald-500";
  const textColor = score >= 80 ? "text-destructive" : score >= 60 ? "text-amber-400" : "text-emerald-400";
  const w = size === "sm" ? "w-12" : "w-16";
  return (
    <div className="flex items-center gap-1.5">
      <div className={`${w} h-1.5 bg-secondary rounded-full overflow-hidden`}>
        <div className={`h-full ${color} rounded-full`} style={{ width: `${score}%` }} />
      </div>
      <span className={`font-mono text-xs ${textColor}`}>{score}</span>
    </div>
  );
}

function Signal({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center gap-1 text-[10px]">
      {ok ? <CheckCircle2 className="h-3 w-3 text-emerald-400" /> : <XCircle className="h-3 w-3 text-destructive" />}
      <span className={ok ? "text-emerald-400" : "text-destructive"}>{label}</span>
    </div>
  );
}

function SlaCountdown({ deadline }: { deadline: string }) {
  const days = Math.ceil((new Date(deadline).getTime() - Date.now()) / 86400000);
  const cls = days < 0 ? "text-destructive" : days <= 7 ? "text-amber-400" : "text-muted-foreground";
  return <span className={`font-mono text-xs ${cls}`}>{days < 0 ? `${Math.abs(days)}d overdue` : `${days}d left`}</span>;
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function GhostDetection() {
  const [section, setSection] = useSection("overview");
  const queryClient = useQueryClient();
  const [updating, setUpdating] = useState<string | null>(null);
  const [schoolFilter, setSchoolFilter] = useState("all");
  const [learnerFilter, setLearnerFilter] = useState("all");
  const [fundingFilter, setFundingFilter] = useState("all");
  const [riskFilter, setRiskFilter] = useState("all");
  const [caseStatus, setCaseStatus] = useState("all");
  const [casePriority, setCasePriority] = useState("all");
  const [expandedCase, setExpandedCase] = useState<string | null>(null);
  const [expandedSchool, setExpandedSchool] = useState<string | null>(null);

  const { data: stats, isLoading: loadingStats } = useQuery<GhostStats>({
    queryKey: ["ghost-stats"],
    queryFn: () => fetch(`${BASE}/api/ghost/stats`).then(r => r.json()),
  });

  const schoolParams = new URLSearchParams();
  if (schoolFilter !== "all") schoolParams.set("riskLevel", schoolFilter);
  const { data: schools, isLoading: loadingSchools } = useQuery<GhostSchool[]>({
    queryKey: ["ghost-schools", schoolFilter],
    queryFn: () => fetch(`${BASE}/api/ghost/schools?${schoolParams}`).then(r => r.json()),
  });

  const learnerParams = new URLSearchParams();
  if (learnerFilter !== "all") learnerParams.set("status", learnerFilter);
  const { data: learners, isLoading: loadingLearners } = useQuery<GhostLearner[]>({
    queryKey: ["ghost-learners", learnerFilter],
    queryFn: () => fetch(`${BASE}/api/ghost/learners?${learnerParams}`).then(r => r.json()),
  });

  const fundingParams = new URLSearchParams();
  if (fundingFilter !== "all") fundingParams.set("severity", fundingFilter);
  const { data: funding, isLoading: loadingFunding } = useQuery<FundingAnomaly[]>({
    queryKey: ["ghost-funding", fundingFilter],
    queryFn: () => fetch(`${BASE}/api/ghost/funding?${fundingParams}`).then(r => r.json()),
  });

  const riskParams = new URLSearchParams();
  if (riskFilter !== "all") riskParams.set("riskLevel", riskFilter);
  const { data: risk, isLoading: loadingRisk } = useQuery<RiskScore[]>({
    queryKey: ["ghost-risk", riskFilter],
    queryFn: () => fetch(`${BASE}/api/ghost/risk?${riskParams}`).then(r => r.json()),
  });

  const { data: rules, isLoading: loadingRules } = useQuery<DetectionRule[]>({
    queryKey: ["ghost-rules"],
    queryFn: () => fetch(`${BASE}/api/ghost/rules`).then(r => r.json()),
  });

  const caseParams = new URLSearchParams();
  if (caseStatus !== "all") caseParams.set("status", caseStatus);
  if (casePriority !== "all") caseParams.set("priority", casePriority);
  const { data: caseList, isLoading: loadingCases } = useQuery<Case[]>({
    queryKey: ["ghost-cases", caseStatus, casePriority],
    queryFn: () => fetch(`${BASE}/api/ghost/cases?${caseParams}`).then(r => r.json()),
  });

  const updateSchoolStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      await fetch(`${BASE}/api/ghost/schools/${id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      await queryClient.invalidateQueries({ queryKey: ["ghost-schools"] });
    } finally { setUpdating(null); }
  };

  const updateLearnerStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      await fetch(`${BASE}/api/ghost/learners/${id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      await queryClient.invalidateQueries({ queryKey: ["ghost-learners"] });
    } finally { setUpdating(null); }
  };

  const updateFundingStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      await fetch(`${BASE}/api/ghost/funding/${id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      await queryClient.invalidateQueries({ queryKey: ["ghost-funding"] });
    } finally { setUpdating(null); }
  };

  const updateCaseStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      await fetch(`${BASE}/api/ghost/cases/${id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      await queryClient.invalidateQueries({ queryKey: ["ghost-cases"] });
    } finally { setUpdating(null); }
  };

  const toggleRule = async (id: string) => {
    setUpdating(id);
    try {
      await fetch(`${BASE}/api/ghost/rules/${id}/toggle`, { method: "PATCH", headers: { "Content-Type": "application/json" } });
      await queryClient.invalidateQueries({ queryKey: ["ghost-rules"] });
    } finally { setUpdating(null); }
  };

  const sectionMeta: Record<string, { title: string; description: string }> = {
    "overview":  { title: "Ghost Detection Overview",  description: "National summary of flagged institutions, suspected learner fabrications, active investigations, and estimated financial exposure." },
    "schools":   { title: "Ghost Schools",             description: "Institutions flagged for non-existence or misrepresented enrollment — activity signals, GPS verification, and investigation status." },
    "learners":  { title: "Ghost Learners",            description: "Learner records suspected of being fabricated, duplicated, or batch-created — confidence scores and financial impact." },
    "funding":   { title: "Funding Anomalies",         description: "Capitation disbursements vs verified entitlement — institutions receiving funds beyond validated learner counts." },
    "risk":      { title: "Risk Scoring",              description: "Composite risk model per institution — six weighted dimensions combining enrollment, funding, activity, teacher, registry, and trend signals." },
    "cases":     { title: "Case Management",           description: "Investigation workflow — open, under review, escalated, and resolved cases with SLA tracking and evidence notes." },
  };
  const currentMeta = sectionMeta[section] ?? { title: "Ghost Detection", description: "" };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <p className="text-xs font-mono text-muted-foreground tracking-widest mb-1">GHOST SCHOOL & LEARNER DETECTION · MODULE 04</p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{currentMeta.title}</h1>
          <p className="text-muted-foreground mt-1">{currentMeta.description}</p>
        </div>
        {section === "overview" && stats && (
          <div className="text-right shrink-0">
            <div className="font-mono text-2xl font-bold text-destructive">{formatCurrency(stats.totalFinancialExposure)}</div>
            <div className="text-xs text-muted-foreground">Total funding at risk</div>
          </div>
        )}
      </div>

      {/* Stat cards — overview only */}
      {section === "overview" && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {loadingStats ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full" />) : stats && (<>
            <Card className="border-l-4 border-l-destructive"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Ghost className="h-3 w-3 text-destructive" />Flagged Schools</div>
              <div className="text-2xl font-bold">{formatNumber(stats.flaggedSchools)}</div>
              <div className="text-xs text-destructive/80 mt-1 font-mono">{formatNumber(stats.highRiskSchools)} high risk</div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-destructive"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Banknote className="h-3 w-3 text-destructive" />Financial Exposure</div>
              <div className="text-xl font-bold text-destructive">{formatCurrency(stats.totalFinancialExposure)}</div>
              <div className="text-xs text-muted-foreground mt-1">Est. annual leakage</div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-amber-500"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><AlertCircle className="h-3 w-3 text-amber-500" />Suspected Learners</div>
              <div className="text-2xl font-bold">{formatNumber(stats.suspectedGhostLearners)}</div>
              <div className="text-xs text-destructive/80 mt-1 font-mono">{formatNumber(stats.confirmedGhostLearners)} confirmed</div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-primary/50"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Search className="h-3 w-3 text-primary" />Active Cases</div>
              <div className="text-2xl font-bold">{formatNumber(stats.casesUnderInvestigation)}</div>
              <div className="text-xs text-muted-foreground mt-1"><span className="text-emerald-400 font-mono">{formatNumber(stats.resolvedCases)}</span> resolved · <span className="text-destructive font-mono">{formatNumber(stats.escalatedCases)}</span> escalated</div>
            </CardContent></Card>
          </>)}
        </div>
      )}

      <Tabs value={section} onValueChange={setSection} className="space-y-4">

        {/* ─── OVERVIEW ─── */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Ghost className="h-4 w-4 text-destructive" />High-Risk Flagged Schools</CardTitle>
                <CardDescription className="text-xs">Schools with critical ghost indicators — financial exposure ranked</CardDescription>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">School</TableHead>
                    <TableHead>County</TableHead>
                    <TableHead className="text-right">Exposure</TableHead>
                    <TableHead className="text-right pr-6">Risk</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {(schools || []).filter(s => s.riskLevel === "high").slice(0, 5).map(s => (
                      <TableRow key={s.id}>
                        <TableCell className="pl-6 font-medium text-xs">{s.schoolName}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{s.county}</TableCell>
                        <TableCell className="text-right font-mono text-destructive text-xs">{formatCurrency(s.financialExposure)}</TableCell>
                        <TableCell className="text-right pr-6"><RiskBadge level={s.riskLevel} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><AlertCircle className="h-4 w-4 text-amber-500" />Recent Ghost Learner Flags</CardTitle>
                <CardDescription className="text-xs">Highest-confidence fabricated records — pending investigation</CardDescription>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">Ref ID</TableHead>
                    <TableHead>School</TableHead>
                    <TableHead className="text-right">Confidence</TableHead>
                    <TableHead className="text-right pr-6">Status</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {(learners || []).slice(0, 5).map(l => (
                      <TableRow key={l.id}>
                        <TableCell className="pl-6 font-mono text-xs">{l.referenceId}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{l.school}</TableCell>
                        <TableCell className="text-right font-mono text-xs text-destructive">{l.confidenceScore}%</TableCell>
                        <TableCell className="text-right pr-6"><StatusBadge s={l.status} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          {/* Summary tiles */}
          {stats && (
            <div className="grid grid-cols-3 gap-3">
              <Card><CardContent className="pt-4 pb-3">
                <div className="text-xs text-muted-foreground mb-1">Detection Rules Active</div>
                <div className="text-2xl font-bold font-mono text-primary">{stats.rulesActive}</div>
                <div className="text-xs text-muted-foreground mt-1">Across ghost school, learner & funding categories</div>
              </CardContent></Card>
              <Card><CardContent className="pt-4 pb-3">
                <div className="text-xs text-muted-foreground mb-1">Average Composite Risk Score</div>
                <div className="text-2xl font-bold font-mono text-amber-400">{stats.averageRiskScore}</div>
                <div className="text-xs text-muted-foreground mt-1">Across all 247 flagged institutions</div>
              </CardContent></Card>
              <Card><CardContent className="pt-4 pb-3">
                <div className="text-xs text-muted-foreground mb-1">Ghost Learner Confirmation Rate</div>
                <div className="text-2xl font-bold font-mono text-destructive">{Math.round((stats.confirmedGhostLearners / stats.suspectedGhostLearners) * 100)}%</div>
                <div className="text-xs text-muted-foreground mt-1">{formatNumber(stats.confirmedGhostLearners)} of {formatNumber(stats.suspectedGhostLearners)} suspected</div>
              </CardContent></Card>
            </div>
          )}
        </TabsContent>

        {/* ─── GHOST SCHOOLS ─── */}
        <TabsContent value="schools" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <Badge variant="destructive" className="text-xs">{schools?.length || 0} Flagged Institutions</Badge>
            <Select value={schoolFilter} onValueChange={setSchoolFilter}>
              <SelectTrigger className="w-[140px] h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Risk Levels</SelectItem>
                <SelectItem value="high">High Risk</SelectItem>
                <SelectItem value="medium">Medium Risk</SelectItem>
                <SelectItem value="low">Low Risk</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-3">
            {loadingSchools ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32 w-full" />) :
            schools?.map(school => {
              const isExpanded = expandedSchool === school.id;
              return (
                <Card key={school.id} className={school.riskLevel === "high" ? "border-destructive/20" : ""}>
                  <CardContent className="py-4 px-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <RiskBadge level={school.riskLevel} />
                          <StatusBadge s={school.status} />
                          <span className="font-mono text-[10px] text-muted-foreground">NEMIS: {school.nemisCode}</span>
                        </div>
                        <div className="font-semibold text-sm">{school.schoolName}</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <MapPin className="h-2.5 w-2.5" />{school.county} · {school.subcounty}
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {school.flaggedReasons.map((r, i) => (
                            <Badge key={i} variant="secondary" className="text-[10px] bg-destructive/10 text-destructive/80 border-destructive/20">{r}</Badge>
                          ))}
                        </div>
                      </div>
                      <div className="shrink-0 flex flex-col items-end gap-1.5">
                        <ScoreBar score={school.riskScore} />
                        <div className="text-[10px] text-muted-foreground text-right">
                          Exp: <span className="text-destructive font-mono">{formatCurrency(school.financialExposure)}</span>
                        </div>
                        <div className="flex gap-1">
                          {school.status !== "Field Verification" && (
                            <Button size="sm" variant="outline" className="h-7 text-xs border-blue-500/40 text-blue-400"
                              disabled={updating === school.id} onClick={() => updateSchoolStatus(school.id, "Field Verification")}>
                              <Flag className="h-3 w-3 mr-1" />Verify
                            </Button>
                          )}
                          {school.status !== "Reviewed" && (
                            <Button size="sm" variant="outline" className="h-7 text-xs border-emerald-500/40 text-emerald-400"
                              disabled={updating === school.id} onClick={() => updateSchoolStatus(school.id, "Reviewed")}>
                              <CheckCircle2 className="h-3 w-3 mr-1" />Clear
                            </Button>
                          )}
                          <Button size="sm" variant="ghost" className="h-7 text-xs text-muted-foreground"
                            onClick={() => setExpandedSchool(isExpanded ? null : school.id)}>
                            {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Quick stats row */}
                    <div className="grid grid-cols-4 gap-2 mt-3">
                      {[
                        { label: "Reported Enr.", value: formatNumber(school.reportedEnrollment), cls: "" },
                        { label: "Verified Learners", value: formatNumber(school.verifiedLearners), cls: school.verifiedLearners === 0 ? "text-destructive" : "" },
                        { label: "Verified Teachers", value: String(school.verifiedTeachers), cls: school.verifiedTeachers === 0 ? "text-destructive" : "" },
                        { label: "Funding Received", value: formatCurrency(school.fundingReceived), cls: "text-destructive" },
                      ].map(m => (
                        <div key={m.label} className="bg-secondary/30 rounded p-2">
                          <div className="text-[10px] text-muted-foreground">{m.label}</div>
                          <div className={`font-mono text-xs font-semibold ${m.cls}`}>{m.value}</div>
                        </div>
                      ))}
                    </div>

                    {/* Expanded: activity signals */}
                    {isExpanded && (
                      <div className="mt-4 border-t pt-4 space-y-3">
                        <div>
                          <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-2">Activity Signals</div>
                          <div className="flex flex-wrap gap-x-6 gap-y-1">
                            <Signal ok={school.activitySignals.tscTeachers > 0} label={`TSC Teachers: ${school.activitySignals.tscTeachers}`} />
                            <Signal ok={school.activitySignals.examParticipants2023 > 0} label={`Exam Participants 2023: ${school.activitySignals.examParticipants2023}`} />
                            <Signal ok={school.activitySignals.gpsCoord} label="GPS Coordinates on file" />
                            <Signal ok={school.activitySignals.registryListed} label="Listed in MoE Registry" />
                            <Signal ok={school.activitySignals.capitation2024} label="Receiving Capitation 2024" />
                          </div>
                        </div>
                        <div className="text-[10px] text-muted-foreground">
                          Rules Triggered: {school.rulesTriggered.map(r => (
                            <Badge key={r} variant="outline" className="text-[10px] ml-1 text-amber-400 border-amber-500/30">{r}</Badge>
                          ))}
                        </div>
                        {school.assignedTo && (
                          <div className="text-[10px] text-muted-foreground">Assigned to: <span className="text-primary">{school.assignedTo}</span> · Detected: {school.detectedDate}</div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* ─── GHOST LEARNERS ─── */}
        <TabsContent value="learners" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <Badge variant="destructive" className="text-xs">{learners?.length || 0} Suspected Ghost Learners</Badge>
            <Select value={learnerFilter} onValueChange={setLearnerFilter}>
              <SelectTrigger className="w-[140px] h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="Confirmed">Confirmed</SelectItem>
                <SelectItem value="Under Review">Under Review</SelectItem>
                <SelectItem value="Potential">Potential</SelectItem>
                <SelectItem value="Cleared">Cleared</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Reference ID</TableHead>
                  <TableHead>School</TableHead>
                  <TableHead>County</TableHead>
                  <TableHead>Detection Method</TableHead>
                  <TableHead>Rule</TableHead>
                  <TableHead>Duplicates</TableHead>
                  <TableHead>Confidence</TableHead>
                  <TableHead className="text-right">Impact</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {loadingLearners ? Array(5).fill(0).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={10}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                  )) : learners?.map(l => (
                    <TableRow key={l.id} className={l.status === "Confirmed" ? "bg-destructive/5" : ""}>
                      <TableCell className="font-mono text-xs">{l.referenceId}</TableCell>
                      <TableCell className="font-medium text-xs">{l.school}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{l.county}</TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-[200px]">{l.detectionMethod}</TableCell>
                      <TableCell><Badge variant="outline" className="text-[10px] text-amber-400 border-amber-500/30">{l.detectionRule}</Badge></TableCell>
                      <TableCell className="font-mono text-xs text-center">
                        {l.duplicateCount > 0 ? <span className="text-destructive">+{l.duplicateCount}</span> : <span className="text-muted-foreground">—</span>}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <div className="w-12 h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div className="h-full bg-destructive rounded-full" style={{ width: `${l.confidenceScore}%` }} />
                          </div>
                          <span className="font-mono text-xs text-destructive">{l.confidenceScore}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-destructive">{formatCurrency(l.financialImpact)}</TableCell>
                      <TableCell><StatusBadge s={l.status} /></TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {l.status !== "Confirmed" && (
                            <Button size="sm" variant="outline" className="h-7 text-xs border-destructive/40 text-destructive"
                              disabled={updating === l.id} onClick={() => updateLearnerStatus(l.id, "Confirmed")}>Confirm</Button>
                          )}
                          {l.status !== "Cleared" && (
                            <Button size="sm" variant="outline" className="h-7 text-xs border-emerald-500/40 text-emerald-400"
                              disabled={updating === l.id} onClick={() => updateLearnerStatus(l.id, "Cleared")}>Clear</Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* ─── FUNDING ANOMALIES ─── */}
        <TabsContent value="funding" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <Badge variant="destructive" className="text-xs">{funding?.length || 0} Funding Anomalies</Badge>
              {funding && (
                <span className="text-xs text-muted-foreground">
                  Total overpayment: <span className="font-mono text-destructive">{formatCurrency(funding.reduce((s, f) => s + f.overpayment, 0))}</span>
                </span>
              )}
            </div>
            <Select value={fundingFilter} onValueChange={setFundingFilter}>
              <SelectTrigger className="w-[140px] h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severities</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-3">
            {loadingFunding ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32 w-full" />) :
            funding?.map(f => (
              <Card key={f.id} className={f.severity === "critical" ? "border-destructive/20" : ""}>
                <CardContent className="py-4 px-5">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <SeverityBadge s={f.severity} />
                        <StatusBadge s={f.status} />
                        <Badge variant="outline" className="text-[10px] text-muted-foreground">{f.anomalyType.replace(/_/g, " ")}</Badge>
                        <span className="font-mono text-[10px] text-muted-foreground">NEMIS: {f.nemisCode}</span>
                      </div>
                      <div className="font-semibold text-sm">{f.institution}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><MapPin className="h-2.5 w-2.5" />{f.county}</div>
                    </div>
                    <div className="shrink-0 flex flex-col items-end gap-1.5">
                      <div className="text-right">
                        <div className="text-[10px] text-muted-foreground">Overpayment</div>
                        <div className="font-mono text-sm font-bold text-destructive">{formatCurrency(f.overpayment)}</div>
                        <div className="text-[10px] font-mono text-destructive">{f.overpaymentPct}% above entitlement</div>
                      </div>
                      <div className="flex gap-1">
                        {f.status !== "blocked" && (
                          <Button size="sm" variant="outline" className="h-7 text-xs border-destructive/40 text-destructive"
                            disabled={updating === f.id} onClick={() => updateFundingStatus(f.id, "blocked")}>
                            Block Payment
                          </Button>
                        )}
                        {f.status !== "under_review" && f.status !== "blocked" && (
                          <Button size="sm" variant="outline" className="h-7 text-xs border-amber-500/40 text-amber-400"
                            disabled={updating === f.id} onClick={() => updateFundingStatus(f.id, "under_review")}>
                            Flag Review
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                  {/* Figures comparison */}
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: "Reported Learners", value: formatNumber(f.reportedLearners), cls: "" },
                      { label: "Verified Learners", value: formatNumber(f.verifiedLearners), cls: f.verifiedLearners === 0 ? "text-destructive" : "text-amber-400" },
                      { label: "Disbursed", value: formatCurrency(f.fundingDisbursed), cls: "text-destructive" },
                      { label: "Entitlement", value: formatCurrency(f.entitlement), cls: "text-emerald-400" },
                    ].map(m => (
                      <div key={m.label} className="bg-secondary/30 rounded p-2">
                        <div className="text-[10px] text-muted-foreground">{m.label}</div>
                        <div className={`font-mono text-xs font-semibold ${m.cls}`}>{m.value}</div>
                      </div>
                    ))}
                  </div>
                  {/* Quarterly breakdown */}
                  <div className="mt-3 flex gap-2">
                    {f.disbursements.map(d => (
                      <div key={d.period} className="flex-1 bg-destructive/10 rounded p-1.5 text-center">
                        <div className="text-[10px] text-muted-foreground">{d.period}</div>
                        <div className="font-mono text-xs text-destructive">{formatCurrency(d.amount)}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ─── RISK SCORING ─── */}
        <TabsContent value="risk" className="space-y-4">
          {/* Detection Rules */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" />Detection Rules Engine</CardTitle>
              <CardDescription className="text-xs">Configure which rules trigger the ghost detection model — toggle to enable or disable</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <Table>
                <TableHeader><TableRow>
                  <TableHead className="pl-6">Rule ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Threshold</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead className="text-right">Trips</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {loadingRules ? Array(6).fill(0).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                  )) : rules?.map(r => (
                    <TableRow key={r.id} className={!r.enabled ? "opacity-50" : ""}>
                      <TableCell className="pl-6 font-mono text-xs">{r.id}</TableCell>
                      <TableCell>
                        <div className="font-medium text-xs">{r.name}</div>
                        <div className="text-[10px] text-muted-foreground">{r.description}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] text-muted-foreground">{r.category}</Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{r.threshold}</TableCell>
                      <TableCell><SeverityBadge s={r.severity} /></TableCell>
                      <TableCell className="text-right font-mono text-xs">
                        <span className={r.tripsCount > 0 ? "text-destructive" : "text-muted-foreground"}>{r.tripsCount}</span>
                      </TableCell>
                      <TableCell className="text-center">
                        <Button size="sm" variant="outline" className={`h-7 text-xs ${r.enabled ? "border-emerald-500/40 text-emerald-400" : "border-muted-foreground/30 text-muted-foreground"}`}
                          disabled={updating === r.id} onClick={() => toggleRule(r.id)}>
                          {r.enabled ? "Active" : "Paused"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Composite risk scores */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <span className="text-xs text-muted-foreground">Composite risk model — 6-dimension weighted score per institution</span>
            <Select value={riskFilter} onValueChange={setRiskFilter}>
              <SelectTrigger className="w-[140px] h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Risk Levels</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Institution</TableHead>
                  <TableHead>County</TableHead>
                  <TableHead>Composite</TableHead>
                  <TableHead>Enrollment</TableHead>
                  <TableHead>Funding</TableHead>
                  <TableHead>Activity</TableHead>
                  <TableHead>Teacher</TableHead>
                  <TableHead>Registry</TableHead>
                  <TableHead>Trend</TableHead>
                  <TableHead className="text-right">Rules Hit</TableHead>
                  <TableHead className="text-right">Exposure</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {loadingRisk ? Array(6).fill(0).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={11}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                  )) : risk?.map(r => (
                    <TableRow key={r.id} className={r.riskLevel === "high" ? "bg-destructive/5" : ""}>
                      <TableCell>
                        <div className="font-medium text-xs">{r.institution}</div>
                        <div className="font-mono text-[10px] text-muted-foreground">{r.nemisCode}</div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{r.county}</TableCell>
                      <TableCell><ScoreBar score={r.compositeScore} /></TableCell>
                      <TableCell><ScoreBar score={r.enrollmentRisk} size="sm" /></TableCell>
                      <TableCell><ScoreBar score={r.fundingRisk} size="sm" /></TableCell>
                      <TableCell><ScoreBar score={r.activityRisk} size="sm" /></TableCell>
                      <TableCell><ScoreBar score={r.teacherRisk} size="sm" /></TableCell>
                      <TableCell><ScoreBar score={r.registryRisk} size="sm" /></TableCell>
                      <TableCell><ScoreBar score={r.trendRisk} size="sm" /></TableCell>
                      <TableCell className="text-right font-mono text-xs text-destructive">{r.rulesTriggered}</TableCell>
                      <TableCell className="text-right font-mono text-xs text-destructive">{formatCurrency(r.financialExposure)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* ─── CASE MANAGEMENT ─── */}
        <TabsContent value="cases" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <Badge variant="outline" className="text-xs">{caseList?.length || 0} Cases</Badge>
            <div className="flex gap-2">
              <Select value={caseStatus} onValueChange={setCaseStatus}>
                <SelectTrigger className="w-[140px] h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="under_review">Under Review</SelectItem>
                  <SelectItem value="escalated">Escalated</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
              <Select value={casePriority} onValueChange={setCasePriority}>
                <SelectTrigger className="w-[130px] h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-3">
            {loadingCases ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32 w-full" />) :
            caseList?.map(c => {
              const isExpanded = expandedCase === c.id;
              const typeColors: Record<string, string> = {
                ghost_school: "text-destructive border-destructive/30",
                ghost_learner: "text-orange-400 border-orange-500/30",
                funding_anomaly: "text-amber-400 border-amber-500/30",
                data_integrity: "text-blue-400 border-blue-500/30",
              };
              return (
                <Card key={c.id} className={c.priority === "critical" ? "border-destructive/20" : c.status === "escalated" ? "border-orange-500/20" : ""}>
                  <CardContent className="py-4 px-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <SeverityBadge s={c.priority} />
                          <StatusBadge s={c.status} />
                          <Badge variant="outline" className={`text-[10px] ${typeColors[c.type] ?? "text-muted-foreground border-border"}`}>
                            {c.type.replace(/_/g, " ")}
                          </Badge>
                        </div>
                        <div className="font-semibold text-sm">{c.title}</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-3 mt-0.5">
                          <span className="flex items-center gap-1"><MapPin className="h-2.5 w-2.5" />{c.county}</span>
                          <span>Opened: {c.openedDate}</span>
                          <span>Last activity: {c.lastActivity}</span>
                          {c.assignedTo ? <span>→ <span className="text-primary">{c.assignedTo}</span></span> : <span className="text-destructive">Unassigned</span>}
                        </div>
                      </div>
                      <div className="shrink-0 flex flex-col items-end gap-1.5">
                        <div className="text-right">
                          <div className="font-mono text-sm font-bold text-destructive">{formatCurrency(c.financialExposure)}</div>
                          <SlaCountdown deadline={c.slaDeadline} />
                        </div>
                        <div className="flex gap-1">
                          {c.status === "open" && (
                            <Button size="sm" variant="outline" className="h-7 text-xs border-amber-500/40 text-amber-400"
                              disabled={updating === c.id} onClick={() => updateCaseStatus(c.id, "under_review")}>
                              <ArrowRight className="h-3 w-3 mr-1" />Start
                            </Button>
                          )}
                          {c.status === "under_review" && (<>
                            <Button size="sm" variant="outline" className="h-7 text-xs border-emerald-500/40 text-emerald-400"
                              disabled={updating === c.id} onClick={() => updateCaseStatus(c.id, "resolved")}>
                              <CheckCircle2 className="h-3 w-3 mr-1" />Resolve
                            </Button>
                            <Button size="sm" variant="outline" className="h-7 text-xs border-destructive/40 text-destructive"
                              disabled={updating === c.id} onClick={() => updateCaseStatus(c.id, "escalated")}>
                              <AlertTriangle className="h-3 w-3 mr-1" />Escalate
                            </Button>
                          </>)}
                          <Button size="sm" variant="ghost" className="h-7 text-xs text-muted-foreground"
                            onClick={() => setExpandedCase(isExpanded ? null : c.id)}>
                            {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                          </Button>
                        </div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-4 border-t pt-4 space-y-3">
                        <div className="bg-secondary/30 rounded p-3">
                          <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1">Investigation Notes</div>
                          <p className="text-xs text-muted-foreground leading-relaxed">{c.notes}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] text-muted-foreground">Rules triggered:</span>
                          {c.rulesTriggered.map(r => (
                            <Badge key={r} variant="outline" className="text-[10px] text-amber-400 border-amber-500/30">{r}</Badge>
                          ))}
                        </div>
                        <div className="text-[10px] text-muted-foreground">SLA Deadline: <span className="font-mono text-primary">{c.slaDeadline}</span></div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

      </Tabs>
    </div>
  );
}
