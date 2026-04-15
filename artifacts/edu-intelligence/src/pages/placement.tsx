import React, { useState, useEffect } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  GraduationCap, ArrowRight, TrendingDown, TrendingUp, Percent, AlertTriangle,
  RefreshCw, CheckCircle, FlaskConical, Leaf, Building2,
  Users, BarChart4, ChevronRight, Target, BookOpen, Zap,
  MapPin, ArrowUpRight, Minus, Globe, Plus, Trash2, X, CheckCircle2,
} from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { formatNumber } from "@/lib/utils";
import { useSection } from "@/hooks/use-section";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

// ─── Scenario builder constants ───────────────────────────────────────────────
const INTERVENTION_TYPES = [
  {
    id: "capacity-expansion",
    label: "Capacity Expansion",
    icon: Building2,
    description: "Increase approved seats for high-demand KUCCPS programmes",
    scales: ["+10%", "+15%", "+20%", "+25%", "+30%"],
  },
  {
    id: "admissions-policy",
    label: "Admissions Policy",
    icon: Target,
    description: "Adjust KCSE grade cutoffs to reduce forced placement",
    scales: ["C → C+", "C+ → B-", "B- → B", "Aptitude test supplement"],
  },
  {
    id: "programme-rationalisation",
    label: "Programme Rationalisation",
    icon: FlaskConical,
    description: "Phase out or restructure low-sustainability programmes",
    scales: ["1–2 programmes", "3–4 programmes", "5+ programmes", "Full category review"],
  },
  {
    id: "equity-rebalancing",
    label: "Equity Rebalancing",
    icon: Leaf,
    description: "Increase ASAL and underserved county placement quotas",
    scales: ["+10% quota", "+15% quota", "+20% quota", "+25% quota"],
  },
];
const SC_CATEGORIES = ["STEM", "Health Sciences", "Education", "Arts & Humanities", "Business", "Engineering", "Agriculture", "National (All)"];
const SC_SCOPES = ["National", "Nairobi Metro", "Coast Region", "Rift Valley", "ASAL Counties", "Western Kenya", "Central Kenya"];
const SC_TIMELINES = ["1 Intake Cycle", "2 Intake Cycles", "3 Intake Cycles"];

function riskColor(level: string) {
  if (level === "critical") return "text-rose-400";
  if (level === "high") return "text-destructive";
  if (level === "medium") return "text-amber-400";
  return "text-emerald-400";
}
function riskBg(level: string) {
  if (level === "critical") return "bg-rose-500/15 border-rose-500/30 text-rose-400";
  if (level === "high") return "bg-destructive/15 border-destructive/30 text-destructive";
  if (level === "medium") return "bg-amber-500/15 border-amber-500/30 text-amber-400";
  return "bg-emerald-500/15 border-emerald-500/30 text-emerald-400";
}
function recColor(r: string) {
  if (r === "Phase Out") return "bg-rose-500/15 border-rose-500/30 text-rose-400";
  if (r === "Review") return "bg-amber-500/15 border-amber-500/30 text-amber-400";
  if (r === "Expand") return "bg-emerald-500/15 border-emerald-500/30 text-emerald-400";
  return "bg-muted/30 border-border/40 text-muted-foreground";
}
function utilColor(u: number) {
  if (u >= 95) return "text-rose-400";
  if (u >= 85) return "text-emerald-400";
  if (u >= 70) return "text-amber-400";
  return "text-destructive";
}

export default function Placement() {
  const [section, setSection] = useSection("overview");
  const [runningScenario, setRunningScenario] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // ─── Scenario builder state ─────────────────────────────────────────────────
  const [showBuilder, setShowBuilder] = useState(false);
  const [builderType, setBuilderType] = useState("capacity-expansion");
  const [builderCategory, setBuilderCategory] = useState("STEM");
  const [builderScale, setBuilderScale] = useState("+20%");
  const [builderScope, setBuilderScope] = useState("National");
  const [builderTimeline, setBuilderTimeline] = useState("2 Intake Cycles");

  useEffect(() => {
    const iv = INTERVENTION_TYPES.find(t => t.id === builderType);
    if (iv?.scales?.length) setBuilderScale(iv.scales[0]);
  }, [builderType]);

  const previewName = (() => {
    const prefix: Record<string, string> = {
      "capacity-expansion": "Expand",
      "admissions-policy": "Raise Cutoff",
      "programme-rationalisation": "Phase Out",
      "equity-rebalancing": "Equity Rebalance",
    };
    return `${prefix[builderType] ?? "Custom"} — ${builderCategory} (${builderScale}) — ${builderScope}`;
  })();
  const previewCost = (() => {
    if (builderType === "capacity-expansion") {
      const pct = parseInt(builderScale, 10) || 20;
      return `KES ${(pct * 4.2).toFixed(0)}M est.`;
    }
    if (builderType === "equity-rebalancing") {
      const pct = parseInt(builderScale, 10) || 15;
      return `KES ${(pct * 2.8).toFixed(0)}M est.`;
    }
    return "Policy change — no direct cost";
  })();

  const createMutation = useMutation({
    mutationFn: (body: object) =>
      fetch(`${BASE}/api/placement/scenarios`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }).then(r => r.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["placement-scenarios"] });
      setShowBuilder(false);
      toast({ title: "Scenario created", description: `"${previewName}" added as draft.` });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      fetch(`${BASE}/api/placement/scenarios/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["placement-scenarios"] });
      toast({ title: "Scenario deleted" });
    },
  });

  const { data: stats, isLoading: loadingStats } = useQuery<any>({
    queryKey: ["placement-stats"],
    queryFn: () => fetch(`${BASE}/api/placement/stats`).then(r => r.json()),
  });
  const { data: demand, isLoading: loadingDemand } = useQuery<any[]>({
    queryKey: ["placement-demand"],
    queryFn: () => fetch(`${BASE}/api/placement/demand-capacity`).then(r => r.json()),
  });
  const { data: outcomes, isLoading: loadingOutcomes } = useQuery<any[]>({
    queryKey: ["placement-outcomes"],
    queryFn: () => fetch(`${BASE}/api/placement/outcomes`).then(r => r.json()),
  });
  const { data: utilization, isLoading: loadingUtil } = useQuery<any[]>({
    queryKey: ["placement-util"],
    queryFn: () => fetch(`${BASE}/api/placement/utilization`).then(r => r.json()),
  });
  const { data: attrition, isLoading: loadingAttrition } = useQuery<any[]>({
    queryKey: ["placement-attrition"],
    queryFn: () => fetch(`${BASE}/api/placement/attrition`).then(r => r.json()),
  });
  const { data: sustainability, isLoading: loadingSustain } = useQuery<any[]>({
    queryKey: ["placement-sustainability"],
    queryFn: () => fetch(`${BASE}/api/placement/sustainability`).then(r => r.json()),
  });
  const { data: scenarios, isLoading: loadingScenarios, refetch: refetchScenarios } = useQuery<any[]>({
    queryKey: ["placement-scenarios"],
    queryFn: () => fetch(`${BASE}/api/placement/scenarios`).then(r => r.json()),
  });
  const { data: trends, isLoading: loadingTrends } = useQuery<any>({
    queryKey: ["placement-trends"],
    queryFn: () => fetch(`${BASE}/api/placement/trends`).then(r => r.json()),
  });
  const { data: countyEquity, isLoading: loadingEquity } = useQuery<any[]>({
    queryKey: ["placement-county-equity"],
    queryFn: () => fetch(`${BASE}/api/placement/county-equity`).then(r => r.json()),
  });

  const runScenario = async (id: string) => {
    setRunningScenario(id);
    try {
      await fetch(`${BASE}/api/placement/scenarios/${id}/run`, { method: "POST" });
      await refetchScenarios();
    } finally { setTimeout(() => setRunningScenario(null), 1200); }
  };

  const sectionMeta: Record<string, { title: string; description: string }> = {
    "overview":       { title: "Placement Overview",           description: "National placement pipeline — applications through to enrolled students, conversion rates, over/under-subscription, and systemic leakage for the 2024 placement cycle." },
    "outcomes":       { title: "Placement Outcomes",           description: "Institution-level tracking of offer → acceptance → enrollment conversion and drop-off analysis for the 2024 Main Placement Cycle." },
    "demand":         { title: "Demand & Capacity Analysis",   description: "Programme-level comparison of KUCCPS application demand against CUE-approved capacity — fill rates, demand ratios, and risk classification." },
    "utilization":    { title: "Capacity Utilisation",         description: "Tertiary-layer utilisation — seats filled vs available, lecture hall occupancy, lab and library load, and residential capacity by institution." },
    "attrition":      { title: "Completion & Attrition Risk",  description: "Historical completion rates, year-by-year attrition, academic mismatch indicators, and risk scoring for high-dropout placement patterns." },
    "sustainability":  { title: "Programme Sustainability",     description: "Sustainability scoring for all tracked programmes — enrollment trend, cost per graduate, market demand index, CUE accreditation status, and policy recommendations." },
    "scenarios":      { title: "Scenario Modelling",           description: "Policy scenario workspace — model the impact of capacity adjustments, cutoff changes, programme phase-outs, and equity rebalancing on national placement outcomes." },
    "trends":         { title: "Multi-Cycle Trend Analysis",   description: "Four-cycle (2021–2024) national placement trends — conversion rate trajectory, leakage reduction, fill rate evolution by category, and key intelligence insights across placement cycles." },
    "county-equity":  { title: "County Equity Analysis",       description: "Placement equity by county — application-to-placement rates, bursary coverage, distance barriers, and equity scores for all 12 tracked counties including ASAL regions." },
  };
  const currentMeta = sectionMeta[section] ?? { title: "University Placement & Capacity Intelligence", description: "" };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <p className="text-xs font-mono text-muted-foreground tracking-widest mb-1">UNIVERSITY PLACEMENT & CAPACITY INTELLIGENCE · MODULE 07</p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{currentMeta.title}</h1>
          <p className="text-muted-foreground mt-1">{currentMeta.description}</p>
        </div>
        <Button variant="outline" size="sm" className="gap-2 shrink-0"
          onClick={() => queryClient.invalidateQueries({ queryKey: ["placement-stats"] })}>
          <RefreshCw className="h-4 w-4" />Refresh
        </Button>
      </div>

      {/* Stat cards — overview only */}
      {section === "overview" && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {loadingStats ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full" />) : stats && (<>
            <Card className="border-l-4 border-l-primary/50"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><GraduationCap className="h-3 w-3" />Total Placements</div>
              <div className="text-2xl font-bold">{formatNumber(stats.totalPlacements)}</div>
              <div className="text-xs text-muted-foreground mt-1">2024 cycle · {stats.institutionsTracked} institutions</div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-emerald-500"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><ArrowRight className="h-3 w-3 text-emerald-500" />Conversion Rate</div>
              <div className="text-2xl font-bold text-emerald-400">{stats.conversionRate}%</div>
              <div className="text-xs text-muted-foreground mt-1">Offered → Enrolled</div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-primary"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Percent className="h-3 w-3 text-primary" />Avg Fill Rate</div>
              <div className="text-2xl font-bold">{stats.avgFillRate}%</div>
              <div className="text-xs text-muted-foreground mt-1"><span className="text-destructive">{stats.overSubscribedPrograms} over</span> · <span className="text-amber-400">{stats.underSubscribedPrograms} under</span></div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-destructive"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><TrendingDown className="h-3 w-3 text-destructive" />Placement Leakage</div>
              <div className="text-2xl font-bold text-destructive">{formatNumber(stats.placementLeakage)}</div>
              <div className="text-xs text-muted-foreground mt-1">Did not report to campus</div>
            </CardContent></Card>
          </>)}
        </div>
      )}

      <Tabs value={section} onValueChange={setSection} className="space-y-4">

        {/* ─── OVERVIEW ─── */}
        <TabsContent value="overview" className="space-y-4">

          {/* Placement pipeline funnel */}
          {stats && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><ChevronRight className="h-4 w-4 text-primary" />2024 Placement Pipeline</CardTitle>
                <CardDescription className="text-xs">National funnel from KCSE applicants to registered students</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-0 flex-wrap">
                  {[
                    { label: "Applicants", value: stats.totalApplications, color: "bg-primary/20 text-primary" },
                    { label: "Qualified", value: stats.qualifiedApplicants, color: "bg-sky-500/20 text-sky-400" },
                    { label: "Offered", value: stats.offersIssued, color: "bg-amber-500/20 text-amber-400" },
                    { label: "Accepted", value: Math.round(stats.offersIssued * 0.964), color: "bg-emerald-500/20 text-emerald-400" },
                    { label: "Enrolled", value: stats.totalPlacements, color: "bg-emerald-600/30 text-emerald-300" },
                    { label: "Leakage", value: stats.placementLeakage, color: "bg-destructive/20 text-destructive" },
                  ].map((step, i) => (
                    <div key={step.label} className="flex items-center">
                      <div className={`rounded px-4 py-3 min-w-28 ${step.color}`}>
                        <div className="text-[10px] uppercase tracking-wider mb-1 opacity-70">{step.label}</div>
                        <div className="text-xl font-bold font-mono">{formatNumber(step.value)}</div>
                      </div>
                      {i < 5 && <ArrowRight className="h-4 w-4 text-muted-foreground mx-1 shrink-0" />}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Most over-subscribed */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-destructive" />Most Over-Subscribed Programmes</CardTitle>
                <CardDescription className="text-xs">Demand ratio &gt; 20× — capacity expansion priority</CardDescription>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">Programme</TableHead>
                    <TableHead>Institution</TableHead>
                    <TableHead className="text-right pr-6">Demand</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {(demand ?? []).filter(d => d.demandRatio > 20).sort((a, b) => b.demandRatio - a.demandRatio).slice(0, 6).map(d => (
                      <TableRow key={d.id}>
                        <TableCell className="pl-6 font-medium text-xs">{d.programName}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{d.institution}</TableCell>
                        <TableCell className="pr-6 text-right font-mono text-xs text-destructive">{d.demandRatio}×</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Under-subscribed */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><TrendingDown className="h-4 w-4 text-amber-400" />Under-Subscribed Programmes</CardTitle>
                <CardDescription className="text-xs">Fill rate &lt; 65% — sustainability risk</CardDescription>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">Programme</TableHead>
                    <TableHead>Fill Rate</TableHead>
                    <TableHead className="text-right pr-6">Risk</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {(demand ?? []).filter(d => d.fillRate < 65).sort((a, b) => a.fillRate - b.fillRate).map(d => (
                      <TableRow key={d.id}>
                        <TableCell className="pl-6 font-medium text-xs">{d.programName}</TableCell>
                        <TableCell className={`font-mono text-xs ${d.fillRate < 50 ? "text-destructive" : "text-amber-400"}`}>{d.fillRate}%</TableCell>
                        <TableCell className="pr-6 text-right">
                          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase ${riskBg(d.riskLevel)}`}>{d.riskLevel}</span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ─── OUTCOMES ─── */}
        <TabsContent value="outcomes" className="space-y-4">
          {loadingOutcomes ? <Skeleton className="h-64 w-full" /> : (
            <>
              <div className="flex items-center gap-3">
                <Badge className="text-xs bg-primary/20 text-primary border-primary/30">{outcomes?.length ?? 0} Institutions</Badge>
                <span className="text-xs text-muted-foreground">2024 Main Placement Cycle · Offer → Acceptance → Enrollment funnel</span>
              </div>

              <Card>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow>
                      <TableHead className="pl-6">Institution</TableHead>
                      <TableHead className="text-right">Offered</TableHead>
                      <TableHead className="text-right">Accepted</TableHead>
                      <TableHead className="text-right">Enrolled</TableHead>
                      <TableHead className="text-right">Conversion</TableHead>
                      <TableHead className="text-right">Drop-off</TableHead>
                      <TableHead className="text-right pr-6">Leakage</TableHead>
                    </TableRow></TableHeader>
                    <TableBody>
                      {(outcomes ?? []).sort((a, b) => b.dropoffRate - a.dropoffRate).map(o => (
                        <TableRow key={o.id}>
                          <TableCell className="pl-6">
                            <div className="font-medium text-sm">{o.institution}</div>
                            <div className="text-xs text-muted-foreground">{o.county}</div>
                          </TableCell>
                          <TableCell className="text-right font-mono text-sm">{formatNumber(o.offeredPlacements)}</TableCell>
                          <TableCell className="text-right font-mono text-sm">{formatNumber(o.acceptedPlacements)}</TableCell>
                          <TableCell className="text-right font-mono text-sm text-emerald-400">{formatNumber(o.enrolledStudents)}</TableCell>
                          <TableCell className="text-right font-mono text-sm font-medium">{o.conversionRate}%</TableCell>
                          <TableCell className={`text-right font-mono text-sm ${o.dropoffRate >= 10 ? "text-destructive" : o.dropoffRate >= 5 ? "text-amber-400" : "text-muted-foreground"}`}>
                            {o.dropoffRate}%
                          </TableCell>
                          <TableCell className="text-right font-mono text-sm text-destructive pr-6">{formatNumber(o.leakage)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </Card>

              {/* Leakage reasons */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-amber-400" />Main Drop-off Reasons by Institution</CardTitle>
                  <CardDescription className="text-xs">Primary self-reported reason for placement non-reporting</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {(outcomes ?? []).filter(o => o.dropoffRate >= 5).map(o => (
                    <div key={o.id} className="flex items-start gap-3">
                      <span className="text-xs font-medium text-foreground w-48 shrink-0">{o.institution}</span>
                      <span className="text-xs text-muted-foreground">{o.mainDropoffReason}</span>
                      <span className={`ml-auto text-xs font-mono shrink-0 ${o.dropoffRate >= 10 ? "text-destructive" : "text-amber-400"}`}>{o.dropoffRate}% dropout</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* ─── DEMAND & CAPACITY ─── */}
        <TabsContent value="demand" className="space-y-4">
          {loadingDemand ? <Skeleton className="h-64 w-full" /> : (
            <>
              {/* Category summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {(() => {
                  const cats = ["STEM", "Health Sciences", "Education", "Arts & Humanities"];
                  return cats.map(cat => {
                    const progs = (demand ?? []).filter(d => d.category === cat);
                    const avgFill = progs.length ? (progs.reduce((s, d) => s + d.fillRate, 0) / progs.length).toFixed(1) : "—";
                    const avgDemand = progs.length ? (progs.reduce((s, d) => s + d.demandRatio, 0) / progs.length).toFixed(1) : "—";
                    return (
                      <Card key={cat} className="border-l-4 border-l-primary/30">
                        <CardContent className="pt-3 pb-3">
                          <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">{cat}</div>
                          <div className="text-lg font-bold">{avgFill}%</div>
                          <div className="text-xs text-muted-foreground">avg fill · <span className="font-mono">{avgDemand}× demand</span></div>
                          <div className="text-[10px] text-muted-foreground mt-1">{progs.length} programme{progs.length !== 1 ? "s" : ""}</div>
                        </CardContent>
                      </Card>
                    );
                  });
                })()}
              </div>

              {/* Demand heatmap — fill rate intensity by category */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2"><BarChart4 className="h-4 w-4 text-primary" />Programme Demand Intensity Map</CardTitle>
                  <CardDescription className="text-xs">Fill rate heat tiles by programme — green = high fill, red = critically under-subscribed. Sorted by demand ratio within category.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {["Health Sciences", "STEM", "Engineering", "Business", "Law", "Education", "Arts & Humanities", "Agriculture", "Applied Science"].map(cat => {
                    const progs = (demand ?? []).filter(d => d.category === cat);
                    if (!progs.length) return null;
                    return (
                      <div key={cat}>
                        <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-1.5">{cat}</div>
                        <div className="flex flex-wrap gap-1.5">
                          {progs.sort((a, b) => b.demandRatio - a.demandRatio).map(p => {
                            const fill = p.fillRate;
                            const bg = fill >= 95 ? "bg-rose-600/80" : fill >= 85 ? "bg-emerald-600/80" : fill >= 70 ? "bg-amber-500/70" : fill >= 55 ? "bg-destructive/60" : "bg-destructive/90";
                            const text = fill >= 55 ? "text-white" : "text-white";
                            return (
                              <div key={p.id} title={`${p.programName}\n${p.institution}\nDemand: ${p.demandRatio}× | Fill: ${fill}%`}
                                className={`${bg} ${text} rounded px-2 py-1.5 cursor-default transition-opacity hover:opacity-80`}
                                style={{ minWidth: "80px" }}>
                                <div className="text-[9px] leading-tight truncate max-w-24 font-medium opacity-90">{p.programName.replace(/^(BSc|Bachelor of|BA|Diploma in) /, "")}</div>
                                <div className="text-[10px] font-bold font-mono">{fill}%</div>
                                <div className="text-[9px] opacity-70">{p.demandRatio}×</div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                  <div className="flex items-center gap-3 pt-1 flex-wrap">
                    <span className="text-[10px] text-muted-foreground">Fill rate key:</span>
                    {[["bg-rose-600/80","≥95% (Over-cap)"],["bg-emerald-600/80","85–94% (Healthy)"],["bg-amber-500/70","70–84% (Low)"],["bg-destructive/60","55–69% (At Risk)"],["bg-destructive/90","<55% (Critical)"]].map(([cls, lbl]) => (
                      <div key={lbl} className="flex items-center gap-1">
                        <div className={`w-3 h-3 rounded ${cls}`} />
                        <span className="text-[10px] text-muted-foreground">{lbl}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow>
                      <TableHead className="pl-6">Programme</TableHead>
                      <TableHead>Institution</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Capacity</TableHead>
                      <TableHead className="text-right">Applications</TableHead>
                      <TableHead className="text-right">Demand ×</TableHead>
                      <TableHead className="text-right">Fill %</TableHead>
                      <TableHead className="pr-6">CUE</TableHead>
                    </TableRow></TableHeader>
                    <TableBody>
                      {(demand ?? []).sort((a, b) => b.demandRatio - a.demandRatio).map(d => (
                        <TableRow key={d.id}>
                          <TableCell className="pl-6 font-medium text-xs max-w-48">{d.programName}</TableCell>
                          <TableCell className="text-xs">
                            <div className="text-primary">{d.institution}</div>
                            <div className="text-muted-foreground">{d.county}</div>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">{d.category}</TableCell>
                          <TableCell className="text-right font-mono text-xs">{formatNumber(d.approvedCapacity)}</TableCell>
                          <TableCell className="text-right font-mono text-xs">{formatNumber(d.applications)}</TableCell>
                          <TableCell className="text-right">
                            <span className={`font-mono text-xs px-1.5 py-0.5 rounded ${d.demandRatio > 20 ? "bg-destructive/10 text-destructive" : d.demandRatio > 10 ? "bg-amber-500/10 text-amber-400" : d.demandRatio < 3 ? "bg-muted text-muted-foreground" : "bg-emerald-500/10 text-emerald-400"}`}>
                              {d.demandRatio}×
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center gap-1.5 justify-end">
                              <div className="w-14 h-1.5 bg-muted/30 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${d.fillRate >= 90 ? "bg-emerald-500" : d.fillRate >= 70 ? "bg-amber-500" : "bg-destructive"}`}
                                  style={{ width: `${d.fillRate}%` }} />
                              </div>
                              <span className={`font-mono text-xs ${d.fillRate >= 90 ? "text-emerald-400" : d.fillRate >= 70 ? "text-amber-400" : "text-destructive"}`}>{d.fillRate}%</span>
                            </div>
                          </TableCell>
                          <TableCell className="pr-6">
                            <span className={`text-[10px] font-mono ${d.cueStatus === "Accredited" ? "text-emerald-400" : d.cueStatus === "Provisional" ? "text-amber-400" : "text-destructive"}`}>{d.cueStatus}</span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </Card>
            </>
          )}
        </TabsContent>

        {/* ─── CAPACITY UTILISATION ─── */}
        <TabsContent value="utilization" className="space-y-4">
          {loadingUtil ? <Skeleton className="h-64 w-full" /> : (
            <>
              {/* Summary stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {(() => {
                  const util = utilization ?? [];
                  const overCap = util.filter(u => u.status === "over-capacity").length;
                  const healthy = util.filter(u => u.status === "healthy").length;
                  const under   = util.filter(u => u.status === "under-utilised").length;
                  const avg     = util.length ? (util.reduce((s, u) => s + u.utilization, 0) / util.length).toFixed(1) : "—";
                  return (<>
                    <Card className="border-l-4 border-l-rose-500"><CardContent className="pt-4 pb-3">
                      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Over-Capacity</div>
                      <div className="text-2xl font-bold text-rose-400">{overCap}</div>
                      <div className="text-xs text-muted-foreground mt-1">Institutions above 95%</div>
                    </CardContent></Card>
                    <Card className="border-l-4 border-l-emerald-500"><CardContent className="pt-4 pb-3">
                      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Healthy</div>
                      <div className="text-2xl font-bold text-emerald-400">{healthy}</div>
                      <div className="text-xs text-muted-foreground mt-1">70–94% utilisation</div>
                    </CardContent></Card>
                    <Card className="border-l-4 border-l-amber-500"><CardContent className="pt-4 pb-3">
                      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Under-Utilised</div>
                      <div className="text-2xl font-bold text-amber-400">{under}</div>
                      <div className="text-xs text-muted-foreground mt-1">Below 70%</div>
                    </CardContent></Card>
                    <Card className="border-l-4 border-l-primary/50"><CardContent className="pt-4 pb-3">
                      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Avg Utilisation</div>
                      <div className="text-2xl font-bold">{avg}%</div>
                      <div className="text-xs text-muted-foreground mt-1">National weighted avg</div>
                    </CardContent></Card>
                  </>);
                })()}
              </div>

              {/* Utilisation cards */}
              <div className="space-y-3">
                {(utilization ?? []).sort((a, b) => b.utilization - a.utilization).map(inst => {
                  const statusLabel = inst.status === "over-capacity" ? "OVER-CAPACITY" : inst.status === "under-utilised" ? "UNDER-UTILISED" : "HEALTHY";
                  const statusStyle = inst.status === "over-capacity" ? "text-rose-400 bg-rose-500/10 border-rose-500/30"
                    : inst.status === "under-utilised" ? "text-amber-400 bg-amber-500/10 border-amber-500/30"
                    : "text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
                  const borderColor = inst.status === "over-capacity" ? "border-l-rose-500"
                    : inst.status === "under-utilised" ? "border-l-amber-500" : "border-l-emerald-500";
                  const bars = [
                    { label: "Overall", value: inst.utilization },
                    { label: "Lecture Halls", value: inst.lectureHallUtil },
                    { label: "Labs", value: inst.labUtil },
                    { label: "Library", value: inst.libraryUtil },
                    { label: "Residential", value: inst.residentialUtil },
                  ];
                  return (
                    <Card key={inst.id} className={`border-l-4 ${borderColor}`}>
                      <CardContent className="pt-4 pb-3">
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-sm">{inst.institution}</span>
                              <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase tracking-wider ${statusStyle}`}>{statusLabel}</span>
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5">{inst.county} · {formatNumber(inst.totalSeats)} total seats · {formatNumber(inst.filledSeats)} filled</div>
                            {inst.note && <div className="text-xs text-muted-foreground/70 italic mt-1">{inst.note}</div>}
                          </div>
                          <div className="text-right shrink-0">
                            <div className={`text-2xl font-bold font-mono ${utilColor(inst.utilization)}`}>{inst.utilization}%</div>
                            <div className="text-[10px] text-muted-foreground">Overall</div>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-2">
                          {bars.filter(b => b.value !== null).map(bar => (
                            <div key={bar.label}>
                              <div className="flex justify-between text-[10px] text-muted-foreground mb-0.5">
                                <span>{bar.label}</span><span className="font-mono">{bar.value}%</span>
                              </div>
                              <div className="h-1 bg-muted/30 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${bar.value! >= 95 ? "bg-rose-500" : bar.value! >= 80 ? "bg-emerald-500" : bar.value! >= 60 ? "bg-amber-500" : "bg-destructive"}`}
                                  style={{ width: `${bar.value}%` }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </>
          )}
        </TabsContent>

        {/* ─── COMPLETION & ATTRITION RISK ─── */}
        <TabsContent value="attrition" className="space-y-4">
          {loadingAttrition ? <Skeleton className="h-64 w-full" /> : (
            <>
              <div className="flex items-center gap-3 flex-wrap">
                {[["critical", "Critical"], ["high", "High Risk"], ["medium", "Medium"], ["low", "Low Risk"]].map(([level, label]) => (
                  <div key={level} className="flex items-center gap-1.5 text-xs">
                    <div className={`w-2 h-2 rounded-full ${level === "critical" ? "bg-rose-400" : level === "high" ? "bg-destructive" : level === "medium" ? "bg-amber-400" : "bg-emerald-400"}`} />
                    <span className="text-muted-foreground">{label}: </span>
                    <span className="font-mono">{(attrition ?? []).filter(a => a.riskLevel === level).length}</span>
                  </div>
                ))}
              </div>

              {(attrition ?? []).sort((a, b) => b.riskScore - a.riskScore).map(prog => (
                <Card key={prog.id} className={`border-l-4 ${prog.riskLevel === "critical" ? "border-l-rose-500" : prog.riskLevel === "high" ? "border-l-destructive" : prog.riskLevel === "medium" ? "border-l-amber-500" : "border-l-emerald-500"}`}>
                  <CardContent className="pt-4 pb-3">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm">{prog.program}</span>
                          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase tracking-wider ${riskBg(prog.riskLevel)}`}>{prog.riskLevel}</span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">{prog.institution} · {prog.category}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className={`text-2xl font-bold font-mono ${riskColor(prog.riskLevel)}`}>{prog.completionRate}%</div>
                        <div className="text-[10px] text-muted-foreground">Completion</div>
                      </div>
                    </div>

                    {/* Year-by-year attrition */}
                    <div className="grid grid-cols-3 gap-3 mb-3">
                      {[
                        { label: "Year 1 Attrition", value: prog.yr1Attrition },
                        { label: "Year 2 Attrition", value: prog.yr2Attrition },
                        { label: "Year 3 Attrition", value: prog.yr3Attrition },
                      ].map(item => (
                        <div key={item.label} className="bg-muted/20 rounded px-3 py-2">
                          <div className="text-[10px] text-muted-foreground">{item.label}</div>
                          <div className={`text-lg font-bold font-mono ${item.value >= 15 ? "text-rose-400" : item.value >= 8 ? "text-destructive" : item.value >= 4 ? "text-amber-400" : "text-emerald-400"}`}>{item.value}%</div>
                        </div>
                      ))}
                    </div>

                    {/* Risk drivers */}
                    <div className="mb-2">
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Risk Drivers</div>
                      <div className="flex flex-wrap gap-1.5">
                        {prog.riskDrivers.map((d: string) => (
                          <span key={d} className="text-[11px] bg-muted/30 border border-border/40 text-muted-foreground px-2 py-0.5 rounded">{d}</span>
                        ))}
                      </div>
                    </div>

                    {/* Risk sub-scores */}
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { label: "Academic Mismatch", value: prog.academicMismatch },
                        { label: "Financial Risk", value: prog.financialRisk },
                        { label: "Distance Risk", value: prog.distanceRisk },
                      ].map(item => (
                        <div key={item.label}>
                          <div className="flex justify-between text-[10px] text-muted-foreground mb-0.5">
                            <span>{item.label}</span><span className="font-mono">{item.value}%</span>
                          </div>
                          <div className="h-1 bg-muted/30 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${item.value >= 30 ? "bg-rose-500" : item.value >= 18 ? "bg-destructive" : item.value >= 10 ? "bg-amber-500" : "bg-emerald-500"}`}
                              style={{ width: `${Math.min(100, item.value * 2)}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </>
          )}
        </TabsContent>

        {/* ─── PROGRAMME SUSTAINABILITY ─── */}
        <TabsContent value="sustainability" className="space-y-4">
          {loadingSustain ? <Skeleton className="h-64 w-full" /> : (
            <>
              {/* Summary by recommendation */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: "Expand", icon: <Zap className="h-3 w-3" />, color: "border-l-emerald-500", textColor: "text-emerald-400" },
                  { label: "Maintain", icon: <CheckCircle className="h-3 w-3" />, color: "border-l-primary/50", textColor: "text-foreground" },
                  { label: "Review", icon: <AlertTriangle className="h-3 w-3" />, color: "border-l-amber-500", textColor: "text-amber-400" },
                  { label: "Phase Out", icon: <TrendingDown className="h-3 w-3" />, color: "border-l-destructive", textColor: "text-destructive" },
                ].map(r => (
                  <Card key={r.label} className={`border-l-4 ${r.color}`}><CardContent className="pt-4 pb-3">
                    <div className={`text-xs uppercase tracking-wider mb-1 flex items-center gap-1.5 ${r.textColor}`}>{r.icon}{r.label}</div>
                    <div className={`text-2xl font-bold ${r.textColor}`}>{(sustainability ?? []).filter(s => s.recommendation === r.label).length}</div>
                    <div className="text-xs text-muted-foreground mt-1">Programmes</div>
                  </CardContent></Card>
                ))}
              </div>

              {(sustainability ?? []).sort((a, b) => a.sustainabilityScore - b.sustainabilityScore).map(prog => {
                const trendArr: number[] = prog.enrollmentTrend;
                const trendDir = trendArr[trendArr.length - 1] > trendArr[0] ? "up" : trendArr[trendArr.length - 1] === trendArr[0] ? "flat" : "down";
                return (
                  <Card key={prog.id} className={`border-l-4 ${prog.recommendation === "Phase Out" ? "border-l-destructive" : prog.recommendation === "Review" ? "border-l-amber-500" : prog.recommendation === "Expand" ? "border-l-emerald-500" : "border-l-primary/40"}`}>
                    <CardContent className="pt-4 pb-3">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-sm">{prog.program}</span>
                            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase tracking-wider ${recColor(prog.recommendation)}`}>{prog.recommendation}</span>
                            <span className={`text-[10px] font-mono ${prog.cueStatus === "Accredited" ? "text-emerald-400" : prog.cueStatus === "Provisional" ? "text-amber-400" : "text-destructive"}`}>CUE: {prog.cueStatus}</span>
                          </div>
                          <div className="text-xs text-muted-foreground mt-0.5">{prog.institution} · {prog.category}</div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className={`text-2xl font-bold font-mono ${prog.sustainabilityScore >= 80 ? "text-emerald-400" : prog.sustainabilityScore >= 50 ? "text-amber-400" : "text-destructive"}`}>{prog.sustainabilityScore}</div>
                          <div className="text-[10px] text-muted-foreground">Score / 100</div>
                        </div>
                      </div>

                      {/* Metrics row */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                        <div className="bg-muted/20 rounded px-3 py-2">
                          <div className="text-[10px] text-muted-foreground">Market Demand</div>
                          <div className={`text-base font-bold font-mono ${prog.marketDemandIndex >= 80 ? "text-emerald-400" : prog.marketDemandIndex >= 50 ? "text-amber-400" : "text-destructive"}`}>{prog.marketDemandIndex}</div>
                        </div>
                        <div className="bg-muted/20 rounded px-3 py-2">
                          <div className="text-[10px] text-muted-foreground">Graduate Absorption</div>
                          <div className={`text-base font-bold font-mono ${prog.graduateAbsorption >= 80 ? "text-emerald-400" : prog.graduateAbsorption >= 60 ? "text-amber-400" : "text-destructive"}`}>{prog.graduateAbsorption}%</div>
                        </div>
                        <div className="bg-muted/20 rounded px-3 py-2">
                          <div className="text-[10px] text-muted-foreground">Cost / Graduate</div>
                          <div className="text-base font-bold font-mono">KES {(prog.costPerGraduate / 1000).toFixed(0)}K</div>
                        </div>
                        <div className="bg-muted/20 rounded px-3 py-2">
                          <div className="text-[10px] text-muted-foreground">Enrollment Trend</div>
                          <div className="flex items-center gap-1">
                            <span className={`text-base font-bold font-mono ${trendDir === "up" ? "text-emerald-400" : trendDir === "down" ? "text-destructive" : "text-muted-foreground"}`}>
                              {trendArr.join(" → ")}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Sustainability score bar */}
                      <div className="mb-2">
                        <div className="h-1.5 bg-muted/30 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full transition-all ${prog.sustainabilityScore >= 80 ? "bg-emerald-500" : prog.sustainabilityScore >= 50 ? "bg-amber-500" : "bg-destructive"}`}
                            style={{ width: `${prog.sustainabilityScore}%` }} />
                        </div>
                      </div>

                      {/* Recommendation note */}
                      <div className="flex items-start gap-2 bg-muted/10 border border-border/30 rounded px-3 py-2 mt-2">
                        <BookOpen className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                        <p className="text-xs text-muted-foreground">{prog.recommendationNote}</p>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </>
          )}
        </TabsContent>

        {/* ─── MULTI-CYCLE TRENDS ─── */}
        <TabsContent value="trends" className="space-y-4">
          {loadingTrends ? <Skeleton className="h-64 w-full" /> : trends && (<>

            {/* Key insights */}
            <div className="space-y-2">
              {(trends.keyInsights ?? []).map((ins: any, i: number) => (
                <div key={i} className={`flex items-start gap-3 p-3 rounded border text-xs ${
                  ins.type === "positive" ? "bg-emerald-500/8 border-emerald-500/20" :
                  ins.type === "negative" ? "bg-destructive/8 border-destructive/20" :
                  "bg-amber-500/8 border-amber-500/20"
                }`}>
                  {ins.type === "positive" ? <TrendingUp className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    : ins.type === "negative" ? <TrendingDown className="h-3.5 w-3.5 text-destructive shrink-0 mt-0.5" />
                    : <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />}
                  <span className={ins.type === "positive" ? "text-emerald-300" : ins.type === "negative" ? "text-destructive/90" : "text-amber-300"}>{ins.text}</span>
                </div>
              ))}
            </div>

            {/* National 4-cycle table */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><BarChart4 className="h-4 w-4 text-primary" />National Placement Metrics — 4-Cycle Comparison (2021–2024)</CardTitle>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">Metric</TableHead>
                    {(trends.cycles ?? []).map((c: string) => <TableHead key={c} className="text-right">{c}</TableHead>)}
                    <TableHead className="text-right pr-6">Δ 21→24</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {[
                      { label: "Total Applications", key: "totalApplications", fmt: (v: number) => `${(v/1000).toFixed(0)}K`, delta: (a: any[], k: string) => `+${(((a[3][k]-a[0][k])/a[0][k])*100).toFixed(1)}%`, upGood: true },
                      { label: "Qualified Applicants", key: "qualifiedApplicants", fmt: (v: number) => `${(v/1000).toFixed(0)}K`, delta: (a: any[], k: string) => `+${(((a[3][k]-a[0][k])/a[0][k])*100).toFixed(1)}%`, upGood: true },
                      { label: "Offers Issued", key: "offersIssued", fmt: (v: number) => `${(v/1000).toFixed(0)}K`, delta: (a: any[], k: string) => `+${(((a[3][k]-a[0][k])/a[0][k])*100).toFixed(1)}%`, upGood: true },
                      { label: "Enrolled Students", key: "enrollments", fmt: (v: number) => `${(v/1000).toFixed(0)}K`, delta: (a: any[], k: string) => `+${(((a[3][k]-a[0][k])/a[0][k])*100).toFixed(1)}%`, upGood: true },
                      { label: "Conversion Rate", key: "conversionRate", fmt: (v: number) => `${v}%`, delta: (a: any[], k: string) => `+${(a[3][k]-a[0][k]).toFixed(1)}pp`, upGood: true },
                      { label: "Avg Fill Rate", key: "avgFillRate", fmt: (v: number) => `${v}%`, delta: (a: any[], k: string) => `+${(a[3][k]-a[0][k]).toFixed(1)}pp`, upGood: true },
                      { label: "Placement Leakage", key: "placementLeakage", fmt: (v: number) => formatNumber(v), delta: (a: any[], k: string) => `${(((a[3][k]-a[0][k])/a[0][k])*100).toFixed(1)}%`, upGood: false },
                    ].map(row => {
                      const nat = trends.national ?? [];
                      return (
                        <TableRow key={row.label}>
                          <TableCell className="pl-6 font-medium text-xs">{row.label}</TableCell>
                          {nat.map((c: any) => <TableCell key={c.cycle} className="text-right font-mono text-xs">{row.fmt(c[row.key])}</TableCell>)}
                          <TableCell className={`text-right font-mono text-xs pr-6 font-bold ${row.upGood ? "text-emerald-400" : "text-emerald-400"}`}>
                            {nat.length >= 4 ? row.delta(nat, row.key) : "—"}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Category fill rate trend */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><TrendingUp className="h-4 w-4 text-primary" />Fill Rate Trend by Programme Category (2021–2024)</CardTitle>
                <CardDescription className="text-xs">Average fill rate per cycle — rising categories vs declining sectors</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {(trends.byCategory ?? []).sort((a: any, b: any) => {
                  const aLast = a.avgFillRate[a.avgFillRate.length - 1];
                  const bLast = b.avgFillRate[b.avgFillRate.length - 1];
                  return bLast - aLast;
                }).map((cat: any) => {
                  const rates: number[] = cat.avgFillRate;
                  const first = rates[0], last = rates[rates.length - 1];
                  const delta = last - first;
                  const isUp = delta >= 0;
                  return (
                    <div key={cat.category}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium">{cat.category}</span>
                          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${isUp ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" : "bg-destructive/15 border-destructive/30 text-destructive"}`}>{cat.demandGrowth}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs shrink-0">
                          {isUp ? <TrendingUp className="h-3 w-3 text-emerald-400" /> : <TrendingDown className="h-3 w-3 text-destructive" />}
                          <span className={`font-mono ${isUp ? "text-emerald-400" : "text-destructive"}`}>{isUp ? "+" : ""}{delta.toFixed(1)}pp</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {rates.map((r, i) => (
                          <div key={i} className="flex-1">
                            <div className="h-6 bg-muted/20 rounded flex items-end overflow-hidden">
                              <div className={`w-full rounded ${r >= 85 ? "bg-emerald-500/70" : r >= 70 ? "bg-amber-500/70" : "bg-destructive/60"}`}
                                style={{ height: `${r}%` }} />
                            </div>
                            <div className="text-[9px] font-mono text-center text-muted-foreground mt-0.5">{trends.cycles[i]}: {r}%</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Conversion & leakage trend */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2"><TrendingUp className="h-4 w-4 text-emerald-400" />Conversion Rate Trajectory</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-end gap-3 h-20">
                    {(trends.conversionTrend ?? []).map((v: number, i: number) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <div className="text-[10px] font-mono text-emerald-400">{v}%</div>
                        <div className="w-full bg-emerald-500/60 rounded-t" style={{ height: `${(v - 90) * 10}px` }} />
                        <div className="text-[9px] text-muted-foreground">{trends.cycles[i]}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2"><TrendingDown className="h-4 w-4 text-emerald-400" />Placement Leakage Reduction</CardTitle>
                  <CardDescription className="text-xs">Fewer students lost between offer and enrollment</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-end gap-3 h-20">
                    {(trends.leakageTrend ?? []).map((v: number, i: number) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <div className="text-[10px] font-mono text-destructive">{formatNumber(v)}</div>
                        <div className="w-full bg-destructive/50 rounded-t" style={{ height: `${(v / 9600) * 60}px` }} />
                        <div className="text-[9px] text-muted-foreground">{trends.cycles[i]}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </>)}
        </TabsContent>

        {/* ─── COUNTY EQUITY ─── */}
        <TabsContent value="county-equity" className="space-y-4">
          {loadingEquity ? <Skeleton className="h-64 w-full" /> : (<>

            {/* ASAL alert */}
            <div className="border border-destructive/30 bg-destructive/8 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-4 w-4 text-destructive" />
                <span className="font-semibold text-sm">Critical Access Gap — ASAL Counties</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Turkana, Mandera, Wajir, and Garissa counties have placement rates below 23% — versus 50.8% in Nairobi.
                Distance, bursary gaps, and absence of regional universities compound access inequality for 1.86M learners in ASAL North East.
              </p>
              <div className="flex items-center gap-4 mt-2 flex-wrap">
                {(countyEquity ?? []).filter((c: any) => c.asalFlag).map((c: any) => (
                  <div key={c.county} className="text-xs">
                    <span className="font-mono text-destructive">{c.county}</span>
                    <span className="text-muted-foreground"> {c.placementRate}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Equity score bars */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Globe className="h-4 w-4 text-primary" />Placement Equity Score by County</CardTitle>
                <CardDescription className="text-xs">Composite score (0–100) — placement rate, bursary coverage, distance barrier, and access infrastructure</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {(countyEquity ?? []).sort((a: any, b: any) => b.equityScore - a.equityScore).map((c: any) => (
                  <div key={c.county}>
                    <div className="flex items-center justify-between mb-0.5">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3 w-3 text-muted-foreground shrink-0" />
                        <span className="text-xs font-medium">{c.county}</span>
                        {c.asalFlag && <span className="text-[9px] font-mono bg-destructive/15 border border-destructive/30 text-destructive px-1 rounded">ASAL</span>}
                        <span className="text-[10px] text-muted-foreground">{c.region}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs shrink-0">
                        <span className={`font-mono ${c.placementRate >= 45 ? "text-emerald-400" : c.placementRate >= 35 ? "text-amber-400" : "text-destructive"}`}>{c.placementRate}% placed</span>
                        <span className={`font-bold font-mono w-8 text-right ${c.equityScore >= 70 ? "text-emerald-400" : c.equityScore >= 50 ? "text-amber-400" : "text-destructive"}`}>{c.equityScore}</span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-muted/30 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${c.equityScore >= 70 ? "bg-emerald-500" : c.equityScore >= 50 ? "bg-amber-500" : c.equityScore >= 30 ? "bg-destructive/70" : "bg-destructive"}`}
                        style={{ width: `${c.equityScore}%` }} />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Full table */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" />County Placement Equity — Detailed View</CardTitle>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">County</TableHead>
                    <TableHead className="text-right">Applicants</TableHead>
                    <TableHead className="text-right">Placed</TableHead>
                    <TableHead className="text-right">Rate</TableHead>
                    <TableHead className="text-right">Bursary Cov.</TableHead>
                    <TableHead className="text-right">Avg Dist.</TableHead>
                    <TableHead className="pr-6">Key Gap</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {(countyEquity ?? []).sort((a: any, b: any) => a.placementRate - b.placementRate).map((c: any) => (
                      <TableRow key={c.county}>
                        <TableCell className="pl-6">
                          <div className="flex items-center gap-1.5">
                            <span className="font-medium text-xs">{c.county}</span>
                            {c.asalFlag && <span className="text-[9px] font-mono bg-destructive/15 border border-destructive/30 text-destructive px-1 rounded">ASAL</span>}
                          </div>
                          <div className="text-[10px] text-muted-foreground">{c.region}</div>
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs">{formatNumber(c.totalApplicants)}</TableCell>
                        <TableCell className="text-right font-mono text-xs">{formatNumber(c.placementsReceived)}</TableCell>
                        <TableCell className={`text-right font-mono text-xs font-bold ${c.placementRate >= 45 ? "text-emerald-400" : c.placementRate >= 35 ? "text-amber-400" : "text-destructive"}`}>{c.placementRate}%</TableCell>
                        <TableCell className={`text-right font-mono text-xs ${c.bursaryCoverage >= 80 ? "text-emerald-400" : c.bursaryCoverage >= 60 ? "text-amber-400" : "text-destructive"}`}>{c.bursaryCoverage}%</TableCell>
                        <TableCell className={`text-right font-mono text-xs ${c.distanceBarrier === "critical" ? "text-destructive" : c.distanceBarrier === "high" ? "text-amber-400" : "text-muted-foreground"}`}>{c.avgDistanceKm} km</TableCell>
                        <TableCell className="text-xs text-muted-foreground pr-6 max-w-48">{c.keyGap}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Bursary gap analysis */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-amber-400" />Bursary Coverage Gap — ASAL vs Non-ASAL</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {(countyEquity ?? []).map((c: any) => (
                  <div key={c.county}>
                    <div className="flex items-center justify-between mb-0.5 text-xs">
                      <span className={c.asalFlag ? "font-medium text-foreground" : "text-muted-foreground"}>{c.county}</span>
                      <div className="flex items-center gap-4 shrink-0">
                        <span className="text-muted-foreground">{formatNumber(c.bursaryEligible)} eligible</span>
                        <span className={`font-mono ${c.bursaryCoverage >= 80 ? "text-emerald-400" : c.bursaryCoverage >= 60 ? "text-amber-400" : "text-destructive"}`}>{c.bursaryCoverage}% covered</span>
                        <span className="text-destructive font-mono">{formatNumber(c.bursaryEligible - c.bursaryReceived)} uncovered</span>
                      </div>
                    </div>
                    <div className="flex h-1.5 bg-muted/30 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-l-full" style={{ width: `${c.bursaryCoverage}%` }} />
                      <div className="h-full bg-destructive/50" style={{ width: `${100 - c.bursaryCoverage}%` }} />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </>)}
        </TabsContent>

        {/* ─── SCENARIO MODELLING ─── */}
        <TabsContent value="scenarios" className="space-y-4">
          {/* Toolbar */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3 flex-wrap">
              {[["draft", "Draft", "bg-amber-400"], ["modelled", "Modelled", "bg-emerald-400"], ["approved", "Approved", "bg-blue-400"]].map(([status, label, dot]) => (
                <div key={status} className="flex items-center gap-1.5 text-xs">
                  <div className={`w-2 h-2 rounded-full ${dot}`} />
                  <span className="text-muted-foreground">{label}: </span>
                  <span className="font-mono">{(scenarios ?? []).filter((s: any) => s.status === status).length}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="gap-2 h-8 text-xs" onClick={() => refetchScenarios()}>
                <RefreshCw className="h-3.5 w-3.5" />Refresh
              </Button>
              <Button size="sm" className="gap-2 h-8 text-xs bg-primary hover:bg-primary/90"
                onClick={() => setShowBuilder(v => !v)}>
                {showBuilder ? <><X className="h-3.5 w-3.5" />Close Builder</> : <><Plus className="h-3.5 w-3.5" />New Scenario</>}
              </Button>
            </div>
          </div>

          {/* ── Builder Panel ── */}
          {showBuilder && (
            <Card className="border-primary/30 bg-primary/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <FlaskConical className="h-4 w-4 text-primary" />Scenario Builder
                </CardTitle>
                <CardDescription className="text-xs">Select intervention type, target, scale, and scope — name and cost auto-generated</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Intervention type cards */}
                <div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Intervention Type</div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {INTERVENTION_TYPES.map(iv => (
                      <button key={iv.id} onClick={() => setBuilderType(iv.id)}
                        className={`p-3 rounded-lg border text-left transition-all ${builderType === iv.id ? "border-primary bg-primary/10" : "border-border/40 bg-muted/10 hover:border-border"}`}>
                        <iv.icon className={`h-4 w-4 mb-1.5 ${builderType === iv.id ? "text-primary" : "text-muted-foreground"}`} />
                        <div className={`text-xs font-semibold ${builderType === iv.id ? "text-foreground" : "text-muted-foreground"}`}>{iv.label}</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{iv.description}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dropdowns row */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1.5">Target Category</div>
                    <Select value={builderCategory} onValueChange={setBuilderCategory}>
                      <SelectTrigger className="h-9 text-xs bg-background border-border/60">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SC_CATEGORIES.map(c => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1.5">Scale / Magnitude</div>
                    <Select value={builderScale} onValueChange={setBuilderScale}>
                      <SelectTrigger className="h-9 text-xs bg-background border-border/60">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {(INTERVENTION_TYPES.find(t => t.id === builderType)?.scales ?? []).map(s =>
                          <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1.5">Geographic Scope</div>
                    <Select value={builderScope} onValueChange={setBuilderScope}>
                      <SelectTrigger className="h-9 text-xs bg-background border-border/60">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SC_SCOPES.map(s => <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1.5">Timeline</div>
                    <Select value={builderTimeline} onValueChange={setBuilderTimeline}>
                      <SelectTrigger className="h-9 text-xs bg-background border-border/60">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SC_TIMELINES.map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Preview panel + submit */}
                <div className="flex flex-col md:flex-row gap-4 items-start">
                  <div className="flex-1 bg-muted/20 border border-border/40 rounded-lg p-3 space-y-2">
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Scenario Preview</div>
                    <div className="text-sm font-semibold text-foreground">{previewName}</div>
                    <div className="flex gap-4 flex-wrap text-xs text-muted-foreground">
                      <span>Category: <span className="text-foreground">{INTERVENTION_TYPES.find(t => t.id === builderType)?.label}</span></span>
                      <span>Timeline: <span className="text-foreground">{builderTimeline}</span></span>
                      <span>Est. cost: <span className="text-primary font-mono">{previewCost}</span></span>
                    </div>
                  </div>
                  <Button size="sm" className="gap-2 h-9 shrink-0" disabled={createMutation.isPending}
                    onClick={() => createMutation.mutate({
                      interventionType: builderType,
                      targetCategory: builderCategory,
                      scale: builderScale,
                      scope: builderScope,
                      timeline: builderTimeline,
                    })}>
                    {createMutation.isPending
                      ? <><RefreshCw className="h-3.5 w-3.5 animate-spin" />Creating…</>
                      : <><CheckCircle2 className="h-3.5 w-3.5" />Create Scenario</>}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* ── Scenario cards ── */}
          {loadingScenarios ? <Skeleton className="h-64 w-full" /> : (
            (scenarios ?? []).map((sc: any) => {
              const isRunning = runningScenario === sc.id;
              const hasResult = sc.status === "modelled" && sc.projectedImpact;
              const statusColor = sc.status === "approved" ? "border-l-blue-500" : hasResult ? "border-l-emerald-500" : "border-l-amber-500";
              const statusBadge = sc.status === "approved"
                ? "bg-blue-500/15 border-blue-500/30 text-blue-400"
                : hasResult ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                : "bg-amber-500/15 border-amber-500/30 text-amber-400";
              return (
                <Card key={sc.id} className={`border-l-4 ${statusColor}`}>
                  <CardContent className="pt-4 pb-3 space-y-3">

                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-semibold text-sm">{sc.name}</span>
                          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase tracking-wider ${statusBadge}`}>{sc.status}</span>
                          <span className="text-[10px] bg-muted/30 border border-border/40 text-muted-foreground px-1.5 py-0.5 rounded">{sc.category}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">{sc.description}</p>
                        <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                          <span>By: {sc.createdBy}</span>
                          <span>Created: {sc.createdAt}</span>
                          {sc.lastRun && <span>Last run: {new Date(sc.lastRun).toLocaleString("en-KE", { dateStyle: "short", timeStyle: "short" })}</span>}
                          {sc.estimatedCostKES > 0 && <span>Est. cost: KES {(sc.estimatedCostKES / 1000000).toFixed(1)}M</span>}
                        </div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs" disabled={isRunning}
                          onClick={() => runScenario(sc.id)}>
                          {isRunning ? <><RefreshCw className="h-3 w-3 animate-spin" />Running…</> : <><FlaskConical className="h-3 w-3" />Run Model</>}
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                          disabled={deleteMutation.isPending}
                          onClick={() => deleteMutation.mutate(sc.id)}
                          title="Delete scenario">
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>

                    {/* Parameters */}
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(sc.parameters).map(([key, val]) => (
                        <div key={key} className="text-[10px] bg-muted/20 border border-border/30 rounded px-2 py-1">
                          <span className="text-muted-foreground">{key.replace(/([A-Z])/g, ' $1').trim()}: </span>
                          <span className="font-mono text-foreground">{Array.isArray(val) ? (val as string[]).join(", ") : String(val)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Projected impact — shown when modelled */}
                    {hasResult && (
                      <div className="border-t border-border/30 pt-3">
                        <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-2">Projected Impact</div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {[
                            { label: "National Fill Rate", value: sc.projectedImpact.nationalFillRateChange, positive: true },
                            { label: "Completion Rate", value: sc.projectedImpact.completionRateChange, positive: true },
                            { label: "Leakage Reduction", value: formatNumber(Math.abs(sc.projectedImpact.leakageReduction)) + " students", positive: true },
                            { label: "Cost Saving", value: `KES ${(sc.projectedImpact.costSavingKES / 1000000).toFixed(1)}M`, positive: true },
                            { label: "Students Affected", value: formatNumber(sc.projectedImpact.studentsAffected), positive: null },
                            { label: "Timeline", value: `${sc.projectedImpact.timelineMonths} months`, positive: null },
                          ].map(item => (
                            <div key={item.label} className="bg-muted/20 rounded px-3 py-2">
                              <div className="text-[10px] text-muted-foreground">{item.label}</div>
                              <div className={`text-sm font-bold font-mono ${item.positive === true ? "text-emerald-400" : item.positive === false ? "text-destructive" : "text-foreground"}`}>{item.value}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  </CardContent>
                </Card>
              );
            })
          )}
        </TabsContent>

      </Tabs>
    </div>
  );
}
