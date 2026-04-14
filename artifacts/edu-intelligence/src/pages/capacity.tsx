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
  Building2, Users, AlertTriangle, CheckCircle, Flag, TrendingDown,
  ArrowRightLeft, Zap, TrendingUp, Minus, ArrowUpRight, Info,
  Play, FileText, CheckSquare,
} from "lucide-react";
import { formatNumber } from "@/lib/utils";
import { useSection } from "@/hooks/use-section";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

// ─── Types ───────────────────────────────────────────────────────────────────
interface CapacityStats {
  totalInstitutions: number; overcrowded: number; underutilized: number;
  optimal: number; avgUtilizationRate: number; learnersOverCapacity: number;
  avgPTR: number; schoolsWithDoubleGap: number; avgCapacityIndex: number;
}
interface CapacityRecord {
  id: string; institutionName: string; county: string; level: string;
  approvedCapacity: number; currentEnrollment: number; utilizationRate: number;
  classrooms: number; learnersPerClassroom: number; teacherRatio: number;
  teachers: number; status: string; ownership: string; investmentPriority: string;
}
interface AlignmentRecord {
  id: string; institutionName: string; county: string; level: string;
  enrolled: number; capacityGap: number; recommendedClassrooms: number;
  actualClassrooms: number; teachers: number; recommendedTeachers: number;
  ptrActual: number; ptrTarget: number; capacityStatus: string;
  teacherStatus: string; alignmentStatus: string; riskScore: number;
}
interface Scenario {
  id: string; name: string; description: string; scope: string;
  category: string; status: string; estimatedCost: string; timeline: string;
  baseline: { overcrowdedSchools: number; avgPTR: number; learnersOverCapacity: number; utilizationAvg: number };
  projected: { overcrowdedSchools: number; avgPTR: number; learnersOverCapacity: number; utilizationAvg: number };
  impact: { overcrowdedReduction: number; ptrImprovement: number; investmentPriority: string; beneficiaries: number };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function UtilizationBar({ rate }: { rate: number }) {
  const clipped = Math.min(rate, 100);
  const color = rate > 110 ? "bg-destructive" : rate < 50 ? "bg-amber-500" : "bg-emerald-500";
  const textColor = rate > 110 ? "text-destructive" : rate < 50 ? "text-amber-400" : "text-emerald-400";
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full`} style={{ width: `${clipped}%` }} />
      </div>
      <span className={`font-mono text-xs w-12 ${textColor}`}>{rate}%</span>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    overstretched:      { label: "Overstretched",     cls: "bg-destructive/15 text-destructive border-destructive/30" },
    optimal:            { label: "Optimal",            cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
    underutilized:      { label: "Underutilized",      cls: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
    under_review:       { label: "Under Review",       cls: "bg-blue-500/15 text-blue-400 border-blue-500/30" },
    review_reassignment:{ label: "Flagged Reassign",   cls: "bg-violet-500/15 text-violet-400 border-violet-500/30" },
    double_gap:         { label: "Double Gap",         cls: "bg-destructive/15 text-destructive border-destructive/30" },
    teacher_gap:        { label: "Teacher Gap",        cls: "bg-orange-500/15 text-orange-400 border-orange-500/30" },
    over_provisioned:   { label: "Over-Provisioned",   cls: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
    balanced:           { label: "Balanced",           cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
    draft:              { label: "Draft",              cls: "bg-muted text-muted-foreground border-border" },
    modelled:           { label: "Modelled",           cls: "bg-blue-500/15 text-blue-400 border-blue-500/30" },
    approved:           { label: "Approved",           cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
    critical:           { label: "Critical",           cls: "bg-destructive/15 text-destructive border-destructive/30" },
    high:               { label: "High",               cls: "bg-orange-500/15 text-orange-400 border-orange-500/30" },
    review:             { label: "Review",             cls: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
    low:                { label: "Low",                cls: "bg-muted text-muted-foreground border-border" },
  };
  const cfg = map[status] ?? { label: status, cls: "bg-muted text-muted-foreground border-border" };
  return <Badge variant="outline" className={`text-[10px] font-mono uppercase tracking-wider ${cfg.cls}`}>{cfg.label}</Badge>;
}

function RiskBar({ score }: { score: number }) {
  const color = score >= 80 ? "bg-destructive" : score >= 50 ? "bg-amber-500" : "bg-emerald-500";
  const textColor = score >= 80 ? "text-destructive" : score >= 50 ? "text-amber-400" : "text-emerald-400";
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full`} style={{ width: `${score}%` }} />
      </div>
      <span className={`font-mono text-xs ${textColor}`}>{score}</span>
    </div>
  );
}

function Delta({ value, unit = "" }: { value: number; unit?: string }) {
  const isPositive = value > 0;
  const cls = isPositive ? "text-destructive" : "text-emerald-400";
  const Icon = isPositive ? TrendingUp : value === 0 ? Minus : TrendingDown;
  return (
    <div className={`flex items-center gap-1 font-mono text-xs ${cls}`}>
      <Icon className="h-3 w-3 shrink-0" />
      {value > 0 ? "+" : ""}{value}{unit}
    </div>
  );
}

function UtilizationTable({ data, loading, onFlag }: {
  data: CapacityRecord[] | undefined; loading: boolean;
  onFlag: (id: string, status: string) => void;
}) {
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const handleFlag = async (id: string, status: string) => {
    setActionLoading(id);
    await onFlag(id, status);
    setActionLoading(null);
  };
  return (
    <Card>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Institution</TableHead>
            <TableHead>County</TableHead>
            <TableHead>Level</TableHead>
            <TableHead className="text-right">Capacity</TableHead>
            <TableHead className="text-right">Enrolled</TableHead>
            <TableHead>Utilization</TableHead>
            <TableHead>L/Classroom</TableHead>
            <TableHead>PTR</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Action</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {loading ? Array(6).fill(0).map((_, i) => (
              <TableRow key={i}><TableCell colSpan={11}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
            )) : !data?.length ? (
              <TableRow><TableCell colSpan={11} className="py-6 text-center text-muted-foreground text-sm">No records found.</TableCell></TableRow>
            ) : data.map(r => (
              <TableRow key={r.id}>
                <TableCell className="font-medium text-xs text-primary">{r.institutionName}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{r.county}</TableCell>
                <TableCell><Badge variant="outline" className="text-[10px] capitalize text-muted-foreground">{r.level}</Badge></TableCell>
                <TableCell className="text-right font-mono text-xs text-muted-foreground">{formatNumber(r.approvedCapacity)}</TableCell>
                <TableCell className="text-right font-mono text-xs">{formatNumber(r.currentEnrollment)}</TableCell>
                <TableCell><UtilizationBar rate={r.utilizationRate} /></TableCell>
                <TableCell className={`font-mono text-xs ${r.learnersPerClassroom > 45 ? "text-destructive" : r.learnersPerClassroom > 35 ? "text-amber-400" : "text-emerald-400"}`}>
                  {r.learnersPerClassroom}
                </TableCell>
                <TableCell className={`font-mono text-xs ${r.teacherRatio > 40 ? "text-destructive" : r.teacherRatio > 30 ? "text-amber-400" : "text-emerald-400"}`}>
                  {r.teacherRatio}:1
                </TableCell>
                <TableCell><StatusBadge status={r.investmentPriority} /></TableCell>
                <TableCell><StatusBadge status={r.status} /></TableCell>
                <TableCell>
                  {r.status === "overstretched" && (
                    <Button size="sm" variant="outline" className="h-7 text-xs border-amber-500/40 text-amber-400"
                      disabled={actionLoading === r.id} onClick={() => handleFlag(r.id, "under_review")}>
                      <Flag className="h-3 w-3 mr-1" />Flag
                    </Button>
                  )}
                  {r.status === "underutilized" && (
                    <Button size="sm" variant="outline" className="h-7 text-xs border-blue-500/40 text-blue-400"
                      disabled={actionLoading === r.id} onClick={() => handleFlag(r.id, "review_reassignment")}>
                      <Flag className="h-3 w-3 mr-1" />Reassign
                    </Button>
                  )}
                  {["optimal","under_review","review_reassignment"].includes(r.status) && <span className="text-xs text-muted-foreground">—</span>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function Capacity() {
  const [section, setSection] = useSection("overview");
  const queryClient = useQueryClient();
  const [levelFilter, setLevelFilter] = useState("all");
  const [alignFilter, setAlignFilter] = useState("all");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const { data: stats, isLoading: loadingStats } = useQuery<CapacityStats>({
    queryKey: ["capacity-stats"],
    queryFn: () => fetch(`${BASE}/api/capacity/stats`).then(r => r.json()),
  });

  const utilParams = new URLSearchParams();
  if (levelFilter !== "all") utilParams.set("level", levelFilter);
  const { data: utilization, isLoading: loadingUtilization } = useQuery<CapacityRecord[]>({
    queryKey: ["capacity-utilization", levelFilter],
    queryFn: () => fetch(`${BASE}/api/capacity/utilization?${utilParams}`).then(r => r.json()),
  });

  const { data: overcrowded, isLoading: loadingOvercrowded } = useQuery<CapacityRecord[]>({
    queryKey: ["capacity-overcrowded"],
    queryFn: () => fetch(`${BASE}/api/capacity/overcrowded`).then(r => r.json()),
  });

  const { data: underutilized, isLoading: loadingUnderutilized } = useQuery<CapacityRecord[]>({
    queryKey: ["capacity-underutilized"],
    queryFn: () => fetch(`${BASE}/api/capacity/underutilized`).then(r => r.json()),
  });

  const alignParams = new URLSearchParams();
  if (alignFilter !== "all") alignParams.set("alignmentStatus", alignFilter);
  const { data: alignment, isLoading: loadingAlignment } = useQuery<AlignmentRecord[]>({
    queryKey: ["capacity-alignment", alignFilter],
    queryFn: () => fetch(`${BASE}/api/capacity/alignment?${alignParams}`).then(r => r.json()),
  });

  const { data: scenarios, isLoading: loadingScenarios } = useQuery<Scenario[]>({
    queryKey: ["capacity-scenarios"],
    queryFn: () => fetch(`${BASE}/api/capacity/scenarios`).then(r => r.json()),
  });

  const flagStatus = async (id: string, status: string) => {
    await fetch(`${BASE}/api/capacity/${id}/status`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await queryClient.invalidateQueries({ queryKey: ["capacity-utilization"] });
    await queryClient.invalidateQueries({ queryKey: ["capacity-overcrowded"] });
    await queryClient.invalidateQueries({ queryKey: ["capacity-underutilized"] });
  };

  const advanceScenario = async (id: string, status: string) => {
    setActionLoading(id);
    try {
      await fetch(`${BASE}/api/capacity/scenarios/${id}/status`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      await queryClient.invalidateQueries({ queryKey: ["capacity-scenarios"] });
    } finally { setActionLoading(null); }
  };

  const sectionMeta: Record<string, { title: string; description: string }> = {
    "overview":      { title: "Capacity Overview",        description: "Infrastructure alignment, classroom utilization, and resource distribution across 32,847 institutions — national summary." },
    "utilization":   { title: "Utilization Analysis",     description: "Per-institution utilization rates, learner-to-classroom ratios, and PTR analysis across all levels." },
    "overcrowded":   { title: "Overcrowded Schools",      description: "Institutions exceeding 110% capacity — sorted by utilization rate with investment priority classification." },
    "underutilized": { title: "Underutilized Schools",    description: "Institutions below 50% occupancy — flagged for reassignment review or infrastructure repurposing." },
    "alignment":     { title: "Alignment Analysis",       description: "Cross-check of enrollment vs physical capacity vs teacher allocation — identifies double-gap schools with both infrastructure and staffing deficits." },
    "scenarios":     { title: "Scenario Planning",        description: "What-if models showing projected impact of classroom builds, teacher redeployments, and enrollment growth on national capacity metrics." },
  };
  const currentMeta = sectionMeta[section] ?? { title: "Capacity Utilization", description: "" };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <p className="text-xs font-mono text-muted-foreground tracking-widest mb-1">CAPACITY UTILIZATION & INFRASTRUCTURE ALIGNMENT · MODULE 03</p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{currentMeta.title}</h1>
          <p className="text-muted-foreground mt-1">{currentMeta.description}</p>
        </div>
        {section === "overview" && stats && (
          <div className="text-right shrink-0">
            <div className="font-mono text-3xl font-bold text-amber-400">{stats.avgPTR}:1</div>
            <div className="text-xs text-muted-foreground">Avg PTR · Target 25:1</div>
          </div>
        )}
      </div>

      {/* Stat cards — overview only */}
      {section === "overview" && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {loadingStats ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full" />) : stats && (<>
            <Card className="border-l-4 border-l-primary/50"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Building2 className="h-3 w-3" />Institutions</div>
              <div className="text-2xl font-bold">{formatNumber(stats.totalInstitutions)}</div>
              <div className="text-xs text-muted-foreground mt-1">{stats.avgUtilizationRate}% avg utilization</div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-destructive"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><AlertTriangle className="h-3 w-3 text-destructive" />Overcrowded</div>
              <div className="text-2xl font-bold text-destructive">{formatNumber(stats.overcrowded)}</div>
              <div className="text-xs text-destructive/80 mt-1 font-mono">{formatNumber(stats.learnersOverCapacity)} learners over cap</div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-emerald-500"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><CheckCircle className="h-3 w-3 text-emerald-500" />Optimal</div>
              <div className="text-2xl font-bold text-emerald-500">{formatNumber(stats.optimal)}</div>
              <div className="text-xs text-muted-foreground mt-1">70–110% occupancy band</div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-amber-500"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><TrendingDown className="h-3 w-3 text-amber-500" />Underutilized</div>
              <div className="text-2xl font-bold text-amber-500">{formatNumber(stats.underutilized)}</div>
              <div className="text-xs text-muted-foreground mt-1">Below 50% occupancy</div>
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
                <CardTitle className="text-sm flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-destructive" />Top Overcrowded Schools</CardTitle>
                <CardDescription className="text-xs">Institutions exceeding 110% of approved capacity</CardDescription>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">Institution</TableHead>
                    <TableHead>County</TableHead>
                    <TableHead className="text-right">L/Class</TableHead>
                    <TableHead className="text-right pr-6">Rate</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {(overcrowded || []).slice(0, 5).map(r => (
                      <TableRow key={r.id}>
                        <TableCell className="pl-6 font-medium text-xs">{r.institutionName}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{r.county}</TableCell>
                        <TableCell className="text-right font-mono text-xs text-destructive">{r.learnersPerClassroom}</TableCell>
                        <TableCell className="text-right pr-6 font-mono text-xs text-destructive">{r.utilizationRate}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><TrendingDown className="h-4 w-4 text-amber-400" />Top Underutilized Schools</CardTitle>
                <CardDescription className="text-xs">Institutions below 50% occupancy — flagged for redistribution</CardDescription>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">Institution</TableHead>
                    <TableHead>County</TableHead>
                    <TableHead className="text-right">Enrolled</TableHead>
                    <TableHead className="text-right pr-6">Rate</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {(underutilized || []).slice(0, 5).map(r => (
                      <TableRow key={r.id}>
                        <TableCell className="pl-6 font-medium text-xs">{r.institutionName}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{r.county}</TableCell>
                        <TableCell className="text-right font-mono text-xs text-muted-foreground">{formatNumber(r.currentEnrollment)}</TableCell>
                        <TableCell className="text-right pr-6 font-mono text-xs text-amber-400">{r.utilizationRate}%</TableCell>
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
                <div className="text-xs text-muted-foreground mb-1">Avg Capacity Utilization Index</div>
                <div className="text-2xl font-bold font-mono text-primary">{stats.avgCapacityIndex}</div>
                <div className="text-xs text-muted-foreground mt-1">Composite score (0–100) across all institutions</div>
              </CardContent></Card>
              <Card><CardContent className="pt-4 pb-3">
                <div className="text-xs text-muted-foreground mb-1">Double-Gap Schools</div>
                <div className="text-2xl font-bold font-mono text-destructive">{formatNumber(stats.schoolsWithDoubleGap)}</div>
                <div className="text-xs text-muted-foreground mt-1">Both capacity deficit AND teacher shortage</div>
              </CardContent></Card>
              <Card><CardContent className="pt-4 pb-3">
                <div className="text-xs text-muted-foreground mb-1">National Avg PTR</div>
                <div className="text-2xl font-bold font-mono text-amber-400">{stats.avgPTR}:1</div>
                <div className="text-xs text-muted-foreground mt-1">MoE target: 25:1 primary · 35:1 secondary</div>
              </CardContent></Card>
            </div>
          )}
        </TabsContent>

        {/* ─── UTILIZATION ─── */}
        <TabsContent value="utilization" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <Badge variant="outline" className="text-xs">{utilization?.length || 0} Institutions</Badge>
            <Select value={levelFilter} onValueChange={setLevelFilter}>
              <SelectTrigger className="w-[140px] h-8 text-xs"><SelectValue placeholder="Level" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="primary">Primary</SelectItem>
                <SelectItem value="jss">JSS</SelectItem>
                <SelectItem value="secondary">Secondary</SelectItem>
                <SelectItem value="university">University</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <UtilizationTable data={utilization} loading={loadingUtilization} onFlag={flagStatus} />
        </TabsContent>

        {/* ─── OVERCROWDED ─── */}
        <TabsContent value="overcrowded" className="space-y-4">
          <div className="flex items-center gap-3">
            <Badge variant="destructive" className="text-xs">{overcrowded?.length || 0} Overcrowded</Badge>
            <span className="text-xs text-muted-foreground">Sorted by utilization rate — flag for infrastructure review or emergency deployment</span>
          </div>
          <UtilizationTable data={overcrowded} loading={loadingOvercrowded} onFlag={flagStatus} />
        </TabsContent>

        {/* ─── UNDERUTILIZED ─── */}
        <TabsContent value="underutilized" className="space-y-4">
          <div className="flex items-center gap-3">
            <Badge className="text-xs bg-amber-500/20 text-amber-400 border-amber-500/30">{underutilized?.length || 0} Underutilized</Badge>
            <span className="text-xs text-muted-foreground">Sorted by utilization rate ascending — flag for redistribution or repurposing</span>
          </div>
          <UtilizationTable data={underutilized} loading={loadingUnderutilized} onFlag={flagStatus} />
        </TabsContent>

        {/* ─── ALIGNMENT ─── */}
        <TabsContent value="alignment" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="text-xs">{alignment?.length || 0} Institutions Analysed</Badge>
              <span className="text-xs text-muted-foreground">Enrollment vs physical capacity vs teacher allocation — sorted by risk score</span>
            </div>
            <Select value={alignFilter} onValueChange={setAlignFilter}>
              <SelectTrigger className="w-[160px] h-8 text-xs"><SelectValue placeholder="Alignment Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="double_gap">Double Gap</SelectItem>
                <SelectItem value="teacher_gap">Teacher Gap</SelectItem>
                <SelectItem value="over_provisioned">Over-Provisioned</SelectItem>
                <SelectItem value="balanced">Balanced</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Summary tiles */}
          {alignment && (
            <div className="grid grid-cols-4 gap-3">
              {[
                { label: "Double Gap", count: alignment.filter(a => a.alignmentStatus === "double_gap").length, cls: "border-l-destructive/60 text-destructive" },
                { label: "Teacher Gap", count: alignment.filter(a => a.alignmentStatus === "teacher_gap").length, cls: "border-l-orange-500/60 text-orange-400" },
                { label: "Over-Provisioned", count: alignment.filter(a => a.alignmentStatus === "over_provisioned").length, cls: "border-l-amber-500/60 text-amber-400" },
                { label: "Balanced", count: alignment.filter(a => a.alignmentStatus === "balanced").length, cls: "border-l-emerald-500/60 text-emerald-400" },
              ].map(t => (
                <Card key={t.label} className={`border-l-4 ${t.cls.split(" ")[0]}`}>
                  <CardContent className="pt-3 pb-3">
                    <div className="text-xs text-muted-foreground mb-1">{t.label}</div>
                    <div className={`text-2xl font-bold ${t.cls.split(" ")[1]}`}>{t.count}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Institution</TableHead>
                  <TableHead>County</TableHead>
                  <TableHead className="text-right">Enrolled</TableHead>
                  <TableHead>Classrooms<br /><span className="font-normal text-muted-foreground">Actual / Needed</span></TableHead>
                  <TableHead>Teachers<br /><span className="font-normal text-muted-foreground">Actual / Needed</span></TableHead>
                  <TableHead>PTR Actual</TableHead>
                  <TableHead>Capacity Status</TableHead>
                  <TableHead>Teacher Status</TableHead>
                  <TableHead>Risk Score</TableHead>
                  <TableHead>Alignment</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {loadingAlignment ? Array(6).fill(0).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={10}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                  )) : alignment?.map(a => (
                    <TableRow key={a.id} className={a.alignmentStatus === "double_gap" ? "bg-destructive/5" : ""}>
                      <TableCell>
                        <div className="font-medium text-xs">{a.institutionName}</div>
                        <div className="text-[10px] text-muted-foreground capitalize">{a.level}</div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{a.county}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{formatNumber(a.enrolled)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 font-mono text-xs">
                          <span className={a.actualClassrooms < a.recommendedClassrooms ? "text-destructive" : "text-emerald-400"}>{a.actualClassrooms}</span>
                          <span className="text-muted-foreground">/</span>
                          <span className="text-muted-foreground">{a.recommendedClassrooms}</span>
                          {a.actualClassrooms < a.recommendedClassrooms && <span className="text-destructive text-[10px]">−{a.recommendedClassrooms - a.actualClassrooms}</span>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 font-mono text-xs">
                          <span className={a.teachers < a.recommendedTeachers ? "text-destructive" : "text-emerald-400"}>{a.teachers}</span>
                          <span className="text-muted-foreground">/</span>
                          <span className="text-muted-foreground">{a.recommendedTeachers}</span>
                          {a.teachers < a.recommendedTeachers && <span className="text-destructive text-[10px]">−{a.recommendedTeachers - a.teachers}</span>}
                        </div>
                      </TableCell>
                      <TableCell className={`font-mono text-xs ${a.ptrActual > a.ptrTarget * 1.5 ? "text-destructive" : a.ptrActual > a.ptrTarget ? "text-amber-400" : "text-emerald-400"}`}>
                        {a.ptrActual}:1<span className="text-muted-foreground ml-1">(tgt {a.ptrTarget})</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`text-[10px] capitalize ${a.capacityStatus === "deficit" ? "text-destructive border-destructive/30" : a.capacityStatus === "surplus" ? "text-amber-400 border-amber-500/30" : "text-emerald-400 border-emerald-500/30"}`}>
                          {a.capacityStatus}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`text-[10px] capitalize ${a.teacherStatus === "deficit" ? "text-destructive border-destructive/30" : a.teacherStatus === "excess" ? "text-amber-400 border-amber-500/30" : "text-emerald-400 border-emerald-500/30"}`}>
                          {a.teacherStatus.replace("_", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell><RiskBar score={a.riskScore} /></TableCell>
                      <TableCell><StatusBadge status={a.alignmentStatus} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* ─── SCENARIOS ─── */}
        <TabsContent value="scenarios" className="space-y-4">
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="text-xs">{scenarios?.length || 0} Scenarios</Badge>
            <span className="text-xs text-muted-foreground">What-if models — baseline vs projected national capacity metrics</span>
          </div>
          <div className="space-y-3">
            {loadingScenarios ? Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-48 w-full" />) :
            scenarios?.map(sc => (
              <Card key={sc.id} className={sc.impact.investmentPriority === "Critical" ? "border-destructive/20" : ""}>
                <CardContent className="py-4 px-5">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <StatusBadge status={sc.status} />
                        <Badge variant="outline" className="text-[10px] text-muted-foreground">{sc.category}</Badge>
                        <Badge variant="outline" className={`text-[10px] ${sc.impact.investmentPriority === "Critical" ? "text-destructive border-destructive/30" : sc.impact.investmentPriority === "High" ? "text-orange-400 border-orange-500/30" : "text-amber-400 border-amber-500/30"}`}>
                          {sc.impact.investmentPriority} Priority
                        </Badge>
                      </div>
                      <h3 className="font-semibold text-sm">{sc.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{sc.description}</p>
                      <div className="flex gap-4 mt-1.5 text-[10px] text-muted-foreground">
                        <span>Scope: {sc.scope}</span>
                        <span>Cost: <span className="text-primary font-mono">{sc.estimatedCost}</span></span>
                        <span>Timeline: {sc.timeline}</span>
                        <span>Beneficiaries: <span className="font-mono text-primary">{formatNumber(sc.impact.beneficiaries)}</span></span>
                      </div>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      {sc.status === "draft" && (
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-blue-500/40 text-blue-400"
                          disabled={actionLoading === sc.id} onClick={() => advanceScenario(sc.id, "modelled")}>
                          <Play className="h-3 w-3" />Model
                        </Button>
                      )}
                      {sc.status === "modelled" && (
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-emerald-500/40 text-emerald-400"
                          disabled={actionLoading === sc.id} onClick={() => advanceScenario(sc.id, "approved")}>
                          <CheckSquare className="h-3 w-3" />Approve
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Baseline vs Projected comparison */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-secondary/40 rounded p-3">
                      <div className="text-[10px] font-mono text-muted-foreground mb-2">BASELINE (Current)</div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                        {[
                          { label: "Overcrowded Schools", value: formatNumber(sc.baseline.overcrowdedSchools) },
                          { label: "Avg PTR", value: `${sc.baseline.avgPTR}:1` },
                          { label: "Learners Over Cap", value: formatNumber(sc.baseline.learnersOverCapacity) },
                          { label: "Avg Utilization", value: `${sc.baseline.utilizationAvg}%` },
                        ].map(m => (
                          <div key={m.label}>
                            <div className="text-[10px] text-muted-foreground">{m.label}</div>
                            <div className="font-mono text-xs font-semibold">{m.value}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="bg-primary/5 border border-primary/20 rounded p-3">
                      <div className="text-[10px] font-mono text-primary mb-2">PROJECTED (After Scenario)</div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                        {[
                          { label: "Overcrowded Schools", value: formatNumber(sc.projected.overcrowdedSchools), base: sc.baseline.overcrowdedSchools, proj: sc.projected.overcrowdedSchools },
                          { label: "Avg PTR", value: `${sc.projected.avgPTR}:1`, base: sc.baseline.avgPTR, proj: sc.projected.avgPTR },
                          { label: "Learners Over Cap", value: formatNumber(sc.projected.learnersOverCapacity), base: sc.baseline.learnersOverCapacity, proj: sc.projected.learnersOverCapacity },
                          { label: "Avg Utilization", value: `${sc.projected.utilizationAvg}%`, base: sc.baseline.utilizationAvg, proj: sc.projected.utilizationAvg },
                        ].map(m => (
                          <div key={m.label}>
                            <div className="text-[10px] text-muted-foreground">{m.label}</div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-xs font-semibold">{m.value}</span>
                              {m.proj !== m.base && (
                                <span className={`font-mono text-[10px] ${m.proj < m.base ? "text-emerald-400" : "text-destructive"}`}>
                                  {m.proj < m.base ? "↓" : "↑"}{Math.abs(Math.round((m.proj - m.base) * 10) / 10)}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

      </Tabs>
    </div>
  );
}
