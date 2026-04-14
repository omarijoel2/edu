import React, { useState } from "react";
import { useSection } from "@/hooks/use-section";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetAttritionCohorts, useGetAttritionHotspots, useGetTransitionRates,
  useGetEarlyWarnings, useGetAttritionStats, useGetAttritionGenderBreakdown,
  useGetAttritionSchoolRisk, useGetAttritionFunnel, useGetAttritionTrend,
  useAcknowledgeEarlyWarning,
  getGetAttritionCohortsQueryKey, getGetAttritionHotspotsQueryKey,
  getGetTransitionRatesQueryKey, getGetEarlyWarningsQueryKey,
  getGetAttritionStatsQueryKey, getGetAttritionGenderBreakdownQueryKey,
  getGetAttritionSchoolRiskQueryKey, getGetAttritionFunnelQueryKey,
  getGetAttritionTrendQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import {
  Users, TrendingDown, TrendingUp, AlertTriangle, Activity, ArrowRight,
  MapPin, Calendar, CheckCircle, Loader2, ShieldAlert, UserCheck, UserX,
  GraduationCap, BookOpen, School, ArrowDownRight, ChevronRight, Filter,
  Search, Download, Bell, BellOff, Zap, Heart,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const RISK_CFG = {
  critical: { color: "text-red-400",     bg: "bg-red-500/10",    dot: "bg-red-400",    border: "border-l-red-500" },
  high:     { color: "text-orange-400",  bg: "bg-orange-500/10", dot: "bg-orange-400", border: "border-l-orange-500" },
  medium:   { color: "text-amber-400",   bg: "bg-amber-500/10",  dot: "bg-amber-400",  border: "border-l-amber-500" },
  low:      { color: "text-emerald-400", bg: "bg-emerald-500/10",dot: "bg-emerald-400",border: "border-l-emerald-500" },
};

function RiskDot({ risk }: { risk: string }) {
  const r = risk as keyof typeof RISK_CFG;
  const cfg = RISK_CFG[r] ?? RISK_CFG.low;
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide", cfg.color)}>
      <span className={cn("h-2 w-2 rounded-full", cfg.dot)} />{risk}
    </span>
  );
}

function deviationBar(deviation: number, max = 35) {
  const pct = Math.min(Math.abs(deviation) / max * 100, 100);
  const pos = deviation >= 0;
  return (
    <div className="flex items-center gap-2">
      <div className="w-28 h-2 bg-secondary rounded-full overflow-hidden flex">
        {pos ? (
          <><div className="w-1/2" /><div className="h-full bg-emerald-500 rounded-r-full" style={{ width: `${pct / 2}%` }} /></>
        ) : (
          <><div className="h-full bg-red-500 rounded-l-full ml-auto" style={{ width: `${pct / 2}%` }} /><div className="w-1/2" /></>
        )}
      </div>
      <span className={cn("font-mono text-xs font-bold", pos ? "text-emerald-400" : "text-red-400")}>
        {pos ? "+" : ""}{deviation.toFixed(1)}pp
      </span>
    </div>
  );
}

function RetentionBar({ value, national }: { value: number; national?: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-20 h-2 bg-secondary rounded-full overflow-hidden relative">
        <div className={cn("h-full rounded-full", value >= 80 ? "bg-emerald-500" : value >= 65 ? "bg-amber-500" : "bg-red-500")} style={{ width: `${value}%` }} />
        {national && <div className="absolute top-0 bottom-0 w-px bg-white/40" style={{ left: `${national}%` }} />}
      </div>
      <span className={cn("font-mono text-sm font-bold", value >= 80 ? "text-emerald-400" : value >= 65 ? "text-amber-400" : "text-red-400")}>{value.toFixed(1)}%</span>
    </div>
  );
}

function GpiBar({ gpi }: { gpi: number }) {
  const color = gpi >= 0.95 ? "bg-emerald-500" : gpi >= 0.8 ? "bg-amber-500" : gpi >= 0.65 ? "bg-orange-500" : "bg-red-500";
  const textColor = gpi >= 0.95 ? "text-emerald-400" : gpi >= 0.8 ? "text-amber-400" : gpi >= 0.65 ? "text-orange-400" : "text-red-400";
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-2 bg-secondary rounded-full overflow-hidden">
        <div className={cn("h-full rounded-full", color)} style={{ width: `${Math.min(gpi, 1) * 100}%` }} />
      </div>
      <span className={cn("font-mono text-xs font-bold", textColor)}>{gpi.toFixed(2)}</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Dropout funnel chart (SVG)
// ─────────────────────────────────────────────────────────────────────────────

function FunnelChart({ data }: { data: any[] }) {
  if (!data.length) return null;
  const maxCount = data[0].count;
  const W = 680; const H = 320;
  const colors = ["hsl(var(--primary))", "#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444", "#dc2626", "#991b1b"];
  const labelColors = ["#60a5fa", "#818cf8", "#a78bfa", "#fbbf24", "#f87171", "#fca5a5", "#fca5a5"];

  return (
    <div className="space-y-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 280 }}>
        {data.map((stage, i) => {
          const w = (stage.count / maxCount) * (W * 0.75);
          const x = (W - w) / 2;
          const h = Math.max(28, H / data.length - 6);
          const y = i * (H / data.length) + 4;
          const nextStage = data[i + 1];
          const nextW = nextStage ? (nextStage.count / maxCount) * (W * 0.75) : w;
          return (
            <g key={i}>
              {/* Funnel segment (trapezoid) */}
              <path
                d={`M ${x},${y} L ${x + w},${y} L ${(W - nextW) / 2 + nextW},${y + h} L ${(W - nextW) / 2},${y + h} Z`}
                fill={colors[i % colors.length]}
                opacity={0.85 - i * 0.07}
              />
              {/* Stage label */}
              <text x={W / 2} y={y + h / 2 + 5} textAnchor="middle" fill="white" fontSize="11" fontWeight="600">
                {stage.stage}
              </text>
              {/* Count on right */}
              <text x={x + w + 8} y={y + h / 2 + 4} textAnchor="start" fill={labelColors[i % labelColors.length]} fontSize="10" fontWeight="600">
                {(stage.count / 1000).toFixed(0)}k
              </text>
              {/* Dropout arrow between stages */}
              {nextStage && stage.dropoutCount > 0 && (
                <text x={W - 8} y={y + h + 12} textAnchor="end" fill="#f87171" fontSize="9">
                  −{(stage.dropoutCount / 1000).toFixed(0)}k ({stage.dropoutRate.toFixed(1)}%)
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Summary row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Grade 1 Intake", value: data[0]?.count, color: "text-primary" },
          { label: "University/TVET", value: data[data.length - 1]?.count, color: "text-violet-400" },
          { label: "Total Dropout", value: data[0]?.count - data[data.length - 1]?.count, color: "text-red-400" },
        ].map(s => (
          <div key={s.label} className="text-center">
            <div className={cn("text-2xl font-bold font-mono", s.color)}>{s.value ? `${(s.value / 1000).toFixed(0)}k` : "—"}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Trend chart (multi-line)
// ─────────────────────────────────────────────────────────────────────────────

function TrendChart({ data }: { data: any[] }) {
  if (!data.length) return null;
  const W = 700; const H = 120; const P = { t: 10, r: 12, b: 26, l: 12 };
  const cW = W - P.l - P.r; const cH = H - P.t - P.b;
  const n = data.length;
  const x = (i: number) => P.l + (i / (n - 1)) * cW;
  const y = (v: number, min = 35, max = 100) => P.t + (1 - (v - min) / (max - min)) * cH;

  const lines = [
    { key: "primaryRetention",   color: "#22c55e", label: "Primary" },
    { key: "jssRetention",       color: "#3b82f6", label: "JSS" },
    { key: "secondaryRetention", color: "#8b5cf6", label: "Secondary" },
  ];

  return (
    <div className="space-y-2">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 130 }}>
        {[40, 55, 70, 85, 100].map(t => (
          <line key={t} x1={P.l} y1={y(t)} x2={P.l + cW} y2={y(t)} stroke="hsl(var(--border))" strokeWidth="0.5" strokeDasharray="3 3" />
        ))}
        {lines.map(line => {
          const pts = data.map((d, i) => `${x(i)},${y(d[line.key])}`).join(" ");
          return (
            <g key={line.key}>
              <polyline points={pts} fill="none" stroke={line.color} strokeWidth="2" strokeLinejoin="round" />
              {data.map((d, i) => <circle key={i} cx={x(i)} cy={y(d[line.key])} r="3" fill={line.color} />)}
            </g>
          );
        })}
        {data.map((d, i) => (
          <text key={i} x={x(i)} y={H - 2} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="8">{d.year}</text>
        ))}
      </svg>
      <div className="flex items-center gap-5 text-xs text-muted-foreground pl-3">
        {lines.map(l => (
          <span key={l.key} className="flex items-center gap-1.5">
            <span className="h-0.5 w-5 rounded" style={{ backgroundColor: l.color }} />{l.label}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Acknowledge warning dialog
// ─────────────────────────────────────────────────────────────────────────────

function AcknowledgeDialog({ warning, onMutate }: { warning: any; onMutate: () => void }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ actionTaken: "", interventionType: "community-engagement", notes: "", acknowledgedBy: "" });
  const ack = useAcknowledgeEarlyWarning();

  const handleAcknowledge = () => {
    if (!form.actionTaken.trim()) return;
    ack.mutate(
      { id: warning.id, data: { ...form } as any },
      {
        onSuccess: () => {
          toast({ title: "Warning acknowledged", description: `Intervention logged for ${warning.schoolName}.` });
          setOpen(false);
          setForm({ actionTaken: "", interventionType: "community-engagement", notes: "", acknowledgedBy: "" });
          onMutate();
        },
        onError: () => toast({ title: "Failed to acknowledge", variant: "destructive" }),
      }
    );
  };

  if (warning.status === "acknowledged") {
    return (
      <div className="text-xs text-emerald-400 flex items-center gap-1.5">
        <CheckCircle className="h-3.5 w-3.5" />Acknowledged
      </div>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="h-7 text-xs gap-1.5 border-amber-500/40 text-amber-400 hover:bg-amber-500/10">
          <Bell className="h-3 w-3" />Acknowledge
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 text-amber-400 mb-1">
            <Bell className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-wider">Log Intervention</span>
          </div>
          <DialogTitle className="text-base">{warning.schoolName}</DialogTitle>
          <DialogDescription className="text-xs">
            {warning.warningType} · {warning.county} · Risk Score: <strong className="text-red-400">{warning.riskScore}</strong>
            <br /><span className="text-muted-foreground/80 mt-1 block italic">{warning.recommendedAction}</span>
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-1">
          <div className="space-y-1.5">
            <Label className="text-xs">Intervention Type <span className="text-destructive">*</span></Label>
            <Select value={form.interventionType} onValueChange={v => setForm(f => ({ ...f, interventionType: v }))}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="social-worker">Social Worker Deployment</SelectItem>
                <SelectItem value="bursary">Bursary Programme</SelectItem>
                <SelectItem value="community-engagement">Community Engagement</SelectItem>
                <SelectItem value="school-feeding">School Feeding Programme</SelectItem>
                <SelectItem value="mentorship">Mentorship Programme</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Action Taken <span className="text-destructive">*</span></Label>
            <Textarea placeholder="Describe the specific intervention or steps taken..." value={form.actionTaken} onChange={e => setForm(f => ({ ...f, actionTaken: e.target.value }))} rows={3} className="resize-none text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Acknowledged By</Label>
              <Input className="h-8 text-xs" placeholder="Name or office" value={form.acknowledgedBy} onChange={e => setForm(f => ({ ...f, acknowledgedBy: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Additional Notes</Label>
              <Input className="h-8 text-xs" placeholder="Optional..." value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
          <Button size="sm" className="gap-1.5" disabled={!form.actionTaken.trim() || ack.isPending} onClick={handleAcknowledge}>
            {ack.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle className="h-3.5 w-3.5" />}
            Confirm Intervention
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Stat card
// ─────────────────────────────────────────────────────────────────────────────

function StatCard({ icon, label, value, sub, accent, trend }: { icon: React.ReactNode; label: string; value: string | number; sub: string; accent: string; trend?: "up" | "down" | "neutral" }) {
  return (
    <Card className={cn("border-l-4", accent)}>
      <CardHeader className="pb-1 pt-3 px-3">
        <CardDescription className="text-xs font-semibold tracking-wider uppercase flex items-center gap-1.5 opacity-70">{icon}{label}</CardDescription>
      </CardHeader>
      <CardContent className="px-3 pb-3">
        <div className="flex items-end gap-2">
          <div className="text-2xl font-bold leading-tight">{value}</div>
          {trend === "up" && <TrendingUp className="h-4 w-4 text-emerald-400 mb-1" />}
          {trend === "down" && <TrendingDown className="h-4 w-4 text-red-400 mb-1" />}
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
      </CardContent>
    </Card>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main page
// ─────────────────────────────────────────────────────────────────────────────

export default function Attrition() {
  const qc = useQueryClient();
  const [section, setSection] = useSection("overview");
  const [transitionFilter, setTransitionFilter] = useState("all");
  const [cohortLevelFilter, setCohortLevelFilter] = useState("all");
  const [riskTierFilter, setRiskTierFilter] = useState("all");
  const [genderLevelFilter, setGenderLevelFilter] = useState("all");
  const [search, setSearch] = useState("");

  const invalidateWarnings = () => qc.invalidateQueries({ queryKey: getGetEarlyWarningsQueryKey() });

  const { data: stats, isLoading: loadingStats } = useGetAttritionStats({ query: { queryKey: getGetAttritionStatsQueryKey() } });
  const { data: funnel, isLoading: loadingFunnel } = useGetAttritionFunnel({ query: { queryKey: getGetAttritionFunnelQueryKey() } });
  const { data: trend, isLoading: loadingTrend } = useGetAttritionTrend({ query: { queryKey: getGetAttritionTrendQueryKey() } });
  const { data: cohorts, isLoading: loadingCohorts } = useGetAttritionCohorts({ query: { queryKey: getGetAttritionCohortsQueryKey() } });
  const { data: transitionRates, isLoading: loadingTransitions } = useGetTransitionRates({ query: { queryKey: getGetTransitionRatesQueryKey() } });
  const { data: hotspots, isLoading: loadingHotspots } = useGetAttritionHotspots({ query: { queryKey: getGetAttritionHotspotsQueryKey() } });
  const { data: warnings, isLoading: loadingWarnings } = useGetEarlyWarnings({ query: { queryKey: getGetEarlyWarningsQueryKey() } });
  const { data: genderData, isLoading: loadingGender } = useGetAttritionGenderBreakdown({ query: { queryKey: getGetAttritionGenderBreakdownQueryKey() } });
  const { data: schoolRisk, isLoading: loadingSchoolRisk } = useGetAttritionSchoolRisk({ query: { queryKey: getGetAttritionSchoolRiskQueryKey() } });

  const filteredTransitions = transitionRates?.filter(t => transitionFilter === "all" || `${t.fromLevel}→${t.toLevel}` === transitionFilter);
  const filteredCohorts = cohorts?.filter(c => cohortLevelFilter === "all" || c.level.includes(cohortLevelFilter));
  const filteredSchoolRisk = schoolRisk?.filter(s => {
    const matchRisk = riskTierFilter === "all" || s.riskTier === riskTierFilter;
    const matchSearch = !search || s.schoolName.toLowerCase().includes(search.toLowerCase()) || s.county.toLowerCase().includes(search.toLowerCase());
    return matchRisk && matchSearch;
  });
  const filteredGender = genderData?.filter(g => genderLevelFilter === "all" || g.level === genderLevelFilter);
  const pendingWarnings = warnings?.filter(w => w.status === "unacknowledged").length ?? 0;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({ stats, cohorts, transitionRates, hotspots, warnings, genderData, schoolRisk }, null, 2)], { type: "application/json" });
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `attrition-report-${new Date().toISOString().split("T")[0]}.json` });
    a.click();
  };

  const sectionMeta: Record<string, { title: string; description: string }> = {
    "overview":     { title: "Attrition Overview",     description: "National cohort funnel, dropout rates, and retention benchmarks across all education levels." },
    "cohorts":      { title: "Cohort Tracker",         description: "Grade-by-grade cohort progression and survival analysis from Grade 1 through tertiary." },
    "transitions":  { title: "Transition Rates",       description: "Primary→JSS, JSS→Secondary, and Secondary→Tertiary transition rate benchmarking." },
    "hotspots":     { title: "Attrition Hotspots",     description: "Counties and schools with critically high dropout rates requiring urgent intervention." },
    "warnings":     { title: "Early Warning System",   description: "Predictive risk flags for at-risk learners and schools showing early dropout signals." },
    "gender":       { title: "Gender Analysis",        description: "Gender parity index, disaggregated retention rates, and ASAL girls cohort tracking." },
    "school-risk":  { title: "School Risk Index",      description: "Composite risk scoring per institution based on dropout, transition, and SES indicators." },
  };
  const currentMeta = sectionMeta[section] ?? { title: "Attrition & Transition", description: "Cohort lifecycle tracking, dropout detection, and transition rate benchmarking." };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-5">
        <div>
          <div className="text-xs text-muted-foreground mb-1 uppercase tracking-widest font-semibold flex items-center gap-2">
            <TrendingDown className="h-3.5 w-3.5" />Attrition & Transition · Module 02
          </div>
          <h1 className="text-3xl font-bold tracking-tight">{currentMeta.title}</h1>
          <p className="text-muted-foreground mt-1 text-sm max-w-xl">{currentMeta.description}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {pendingWarnings > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-amber-400 bg-amber-500/10 border border-amber-500/30 rounded-md px-3 py-1.5">
              <Bell className="h-3.5 w-3.5" />{pendingWarnings} warnings need action
            </div>
          )}
          <Button variant="outline" size="sm" onClick={handleExport} className="gap-2"><Download className="h-4 w-4" />Export</Button>
        </div>
      </div>

      {section === "overview" && (
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
          {loadingStats ? Array(8).fill(0).map((_, i) => <Skeleton key={i} className="h-24" />) : stats && (<>
            <StatCard icon={<Activity className="h-3.5 w-3.5 text-emerald-400" />}  label="Retention"    value={`${stats.nationalRetentionRate}%`}   sub="National avg"              accent="border-l-emerald-500" trend="up" />
            <StatCard icon={<TrendingDown className="h-3.5 w-3.5 text-red-400" />}  label="Dropout Rate" value={`${stats.nationalDropoutRate}%`}    sub="National avg"              accent="border-l-red-500"     trend="down" />
            <StatCard icon={<Users className="h-3.5 w-3.5 text-orange-400" />}      label="At Risk"      value={`${(stats.atRiskLearners/1000).toFixed(0)}k`} sub="Learners at risk"  accent="border-l-orange-500" />
            <StatCard icon={<School className="h-3.5 w-3.5 text-amber-400" />}      label="Flagged"      value={stats.schoolsFlagged}              sub="Schools flagged"            accent="border-l-amber-500" />
            <StatCard icon={<ArrowRight className="h-3.5 w-3.5 text-blue-400" />}   label="P→JSS"        value={`${stats.primaryToJssRate}%`}       sub="Transition rate"           accent="border-l-blue-400" />
            <StatCard icon={<ArrowRight className="h-3.5 w-3.5 text-violet-400" />} label="JSS→Sec"      value={`${stats.jssToSecondaryRate}%`}     sub="Transition rate"           accent="border-l-violet-500" />
            <StatCard icon={<GraduationCap className="h-3.5 w-3.5 text-cyan-400" />}label="Sec→Tert"     value={`${stats.secondaryToTertiaryRate}%`} sub="Transition rate"          accent="border-l-cyan-500" />
            <StatCard icon={<Heart className="h-3.5 w-3.5 text-pink-400" />}        label="GPI"          value={stats.genderParityIndex.toFixed(2)} sub="Gender parity index"       accent="border-l-pink-500" />
          </>)}
        </div>
      )}

      <Tabs value={section} onValueChange={setSection} className="space-y-4">

        {/* ─── OVERVIEW ─── */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2"><ArrowDownRight className="h-4 w-4 text-red-400" />National Dropout Funnel (2018 Cohort)</CardTitle>
                <CardDescription className="text-xs">Tracking the 2018 Grade 1 intake through each education level to tertiary placement.</CardDescription>
              </CardHeader>
              <CardContent>
                {loadingFunnel ? <Skeleton className="h-64 w-full" /> : funnel && <FunnelChart data={funnel} />}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2"><TrendingUp className="h-4 w-4 text-emerald-400" />Retention Rate Trend (2019–2024)</CardTitle>
                <CardDescription className="text-xs">6-year trajectory of retention across Primary, JSS, and Secondary levels.</CardDescription>
              </CardHeader>
              <CardContent>
                {loadingTrend ? <Skeleton className="h-36 w-full" /> : trend && <TrendChart data={trend} />}
                {trend && (
                  <div className="mt-3 grid grid-cols-2 gap-3 pt-3 border-t border-border/50">
                    <div className="text-center">
                      <div className="text-xs text-muted-foreground mb-1">At-Risk Learners</div>
                      <div className="font-mono text-sm font-bold text-amber-400">{formatNumber(trend[trend.length - 1]?.atRiskLearners)} <span className="text-xs font-normal text-emerald-400">↓ {(((trend[0]?.atRiskLearners ?? 0) - (trend[trend.length - 1]?.atRiskLearners ?? 0)) / (trend[0]?.atRiskLearners ?? 1) * 100).toFixed(1)}% since 2019</span></div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs text-muted-foreground mb-1">National Dropout Rate</div>
                      <div className="font-mono text-sm font-bold text-red-400">{trend[trend.length - 1]?.nationalAttritionRate}% <span className="text-xs font-normal text-emerald-400">↓ {((trend[0]?.nationalAttritionRate ?? 0) - (trend[trend.length - 1]?.nationalAttritionRate ?? 0)).toFixed(1)}pp since 2019</span></div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Top 4 hotspots */}
          <Card>
            <div className="p-4 border-b bg-card/50 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-sm">Top Attrition Hotspots</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Counties with highest learner dropout rates. Switch to Hotspots tab for full analysis.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-0 divide-y md:divide-y-0 md:divide-x divide-border">
              {loadingHotspots ? Array(4).fill(0).map((_, i) => <div key={i} className="p-4"><Skeleton className="h-16 w-full" /></div>) :
                hotspots?.filter(h => h.riskLevel === "high").slice(0, 4).map(h => (
                  <div key={h.id} className="p-4 flex items-start gap-3">
                    <div className="h-8 w-8 rounded-full bg-red-500/10 flex items-center justify-center shrink-0">
                      <MapPin className="h-4 w-4 text-red-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-medium text-sm truncate">{h.region}</div>
                        <div className="font-mono font-bold text-red-400 shrink-0">{h.attritionRate}%</div>
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">{h.primaryCause}</div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span><span className="text-foreground font-medium">{formatNumber(h.affectedLearners)}</span> learners</span>
                        {(h as any).interventionsActive > 0
                          ? <span className="text-emerald-400">{(h as any).interventionsActive} active interventions</span>
                          : <span className="text-red-400/70">No active interventions</span>}
                      </div>
                    </div>
                  </div>
                ))
              }
            </div>
          </Card>
        </TabsContent>

        {/* ─── COHORT TRACKER ─── */}
        <TabsContent value="cohorts" className="space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Select value={cohortLevelFilter} onValueChange={setCohortLevelFilter}>
              <SelectTrigger className="w-[200px] h-8 text-xs"><SelectValue placeholder="Level" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="Primary (Grade">Primary (Grade 1–8)</SelectItem>
                <SelectItem value="Primary → JSS">Primary → JSS</SelectItem>
                <SelectItem value="JSS → Secondary">JSS → Secondary</SelectItem>
                <SelectItem value="Secondary → Tertiary">Secondary → Tertiary</SelectItem>
              </SelectContent>
            </Select>
            <div className="ml-auto text-xs text-muted-foreground">{filteredCohorts?.length ?? 0} cohort records</div>
          </div>
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead>Cohort Year</TableHead>
                  <TableHead>Transition Level</TableHead>
                  <TableHead>County</TableHead>
                  <TableHead className="text-right">Start Count</TableHead>
                  <TableHead className="text-right">Current</TableHead>
                  <TableHead>Retention</TableHead>
                  <TableHead className="text-right">Attrition</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingCohorts ? Array(6).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-10 w-full" /></TableCell></TableRow>) :
                  filteredCohorts?.map(c => (
                    <TableRow key={c.id} className={c.attritionRate > 35 ? "bg-red-500/5" : c.attritionRate > 20 ? "bg-amber-500/5" : ""}>
                      <TableCell className="font-mono font-semibold text-sm">{c.cohortYear}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          {c.level.includes("→") ? (
                            <>
                              <span>{c.level.split("→")[0].trim()}</span>
                              <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                              <span>{c.level.split("→")[1].trim()}</span>
                            </>
                          ) : c.level}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{c.county}</TableCell>
                      <TableCell className="text-right font-mono text-sm text-muted-foreground">{formatNumber(c.startCount)}</TableCell>
                      <TableCell className="text-right font-mono text-sm font-semibold">{formatNumber(c.currentCount)}</TableCell>
                      <TableCell><RetentionBar value={c.transitionRate} national={74} /></TableCell>
                      <TableCell className="text-right">
                        <span className={cn("font-mono text-sm font-bold", c.attritionRate > 35 ? "text-red-400" : c.attritionRate > 20 ? "text-amber-400" : "text-emerald-400")}>
                          {c.attritionRate.toFixed(1)}%
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                }
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* ─── TRANSITION RATES ─── */}
        <TabsContent value="transitions" className="space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Select value={transitionFilter} onValueChange={setTransitionFilter}>
              <SelectTrigger className="w-[220px] h-8 text-xs"><SelectValue placeholder="Transition Level" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Transitions</SelectItem>
                <SelectItem value="Primary→JSS">Primary → JSS</SelectItem>
                <SelectItem value="JSS→Secondary">JSS → Secondary</SelectItem>
                <SelectItem value="Secondary→Tertiary">Secondary → Tertiary</SelectItem>
              </SelectContent>
            </Select>
            <div className="ml-auto text-xs text-muted-foreground">National averages: P→JSS 74.2% · JSS→Sec 68.4% · Sec→Tert 44.8%</div>
          </div>
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead>County</TableHead>
                  <TableHead>Transition</TableHead>
                  <TableHead>Transition Rate</TableHead>
                  <TableHead>vs National Avg</TableHead>
                  <TableHead className="text-right">Year</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingTransitions ? Array(8).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={5}><Skeleton className="h-10 w-full" /></TableCell></TableRow>) :
                  filteredTransitions?.map(t => (
                    <TableRow key={t.id} className={t.deviation < -20 ? "bg-red-500/5" : t.deviation > 15 ? "bg-emerald-500/5" : ""}>
                      <TableCell className="font-medium text-sm">{t.county}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <span>{t.fromLevel}</span><ArrowRight className="h-3 w-3" /><span>{t.toLevel}</span>
                        </div>
                      </TableCell>
                      <TableCell><RetentionBar value={t.rate} national={t.nationalAverage} /></TableCell>
                      <TableCell>{deviationBar(t.deviation)}</TableCell>
                      <TableCell className="text-right font-mono text-xs text-muted-foreground">{t.year}</TableCell>
                    </TableRow>
                  ))
                }
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* ─── HOTSPOTS ─── */}
        <TabsContent value="hotspots" className="space-y-3">
          <p className="text-xs text-muted-foreground">Regions with statistically significant dropout concentrations, ranked by attrition rate.</p>
          <div className="grid grid-cols-1 gap-3">
            {loadingHotspots ? Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-20 w-full" />) :
              hotspots?.map(h => {
                const risk = h.riskLevel as keyof typeof RISK_CFG;
                const cfg = RISK_CFG[risk] ?? RISK_CFG.low;
                return (
                  <Card key={h.id} className={cn("border-l-4", cfg.border)}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center shrink-0", cfg.bg)}>
                          <MapPin className={cn("h-5 w-5", cfg.color)} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 flex-wrap">
                            <div>
                              <div className="font-semibold text-sm">{h.region}</div>
                              <div className="text-xs text-muted-foreground">{h.county} County</div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className={cn("text-xl font-bold font-mono", cfg.color)}>{h.attritionRate}%</div>
                              <div className="text-xs text-muted-foreground">attrition rate</div>
                            </div>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><Users className="h-3 w-3" />{formatNumber(h.affectedLearners)} learners affected</span>
                            <span className="flex items-center gap-1"><AlertTriangle className="h-3 w-3" />{h.primaryCause}</span>
                            {(h as any).interventionsActive > 0
                              ? <span className="flex items-center gap-1 text-emerald-400"><CheckCircle className="h-3 w-3" />{(h as any).interventionsActive} active interventions</span>
                              : <span className="flex items-center gap-1 text-red-400/70"><BellOff className="h-3 w-3" />No active interventions</span>
                            }
                          </div>
                        </div>
                        <div className="shrink-0"><RiskDot risk={h.riskLevel} /></div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            }
          </div>
        </TabsContent>

        {/* ─── EARLY WARNINGS ─── */}
        <TabsContent value="warnings" className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <p className="text-xs text-muted-foreground">Schools requiring immediate intervention. Use the Acknowledge button to log action taken.</p>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" />{pendingWarnings} unacknowledged</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" />{(warnings?.length ?? 0) - pendingWarnings} acknowledged</span>
            </div>
          </div>
          <div className="space-y-3">
            {loadingWarnings ? Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-28 w-full" />) :
              warnings?.map(w => (
                <Card key={w.id} className={cn("border-l-4 transition-opacity", w.status === "acknowledged" ? "opacity-60 border-l-emerald-500" : w.riskScore >= 90 ? "border-l-red-500" : w.riskScore >= 80 ? "border-l-orange-500" : "border-l-amber-500")}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center shrink-0 text-base font-bold font-mono",
                        w.status === "acknowledged" ? "bg-emerald-500/10 text-emerald-400" :
                        w.riskScore >= 90 ? "bg-red-500/10 text-red-400" : "bg-amber-500/10 text-amber-400")}>
                        {w.riskScore}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 flex-wrap">
                          <div>
                            <div className="font-semibold text-sm">{w.schoolName}</div>
                            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                              <span className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" />{w.county}</span>
                              <Badge variant="outline" className="text-xs">{w.warningType}</Badge>
                              <span className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" />{w.flaggedDate}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <div className="font-mono font-bold text-sm text-amber-400">{formatNumber(w.affectedLearners)}</div>
                              <div className="text-xs text-muted-foreground">learners</div>
                            </div>
                            <AcknowledgeDialog warning={w} onMutate={invalidateWarnings} />
                          </div>
                        </div>
                        <div className="mt-2 text-xs text-muted-foreground bg-muted/30 rounded px-2 py-1.5">
                          <span className="font-medium text-foreground">Recommended: </span>{w.recommendedAction}
                        </div>
                        {w.status === "acknowledged" && (
                          <div className="mt-2 text-xs text-emerald-400 flex items-center gap-1.5">
                            <CheckCircle className="h-3 w-3" />
                            Acknowledged by {(w as any).acknowledgedBy} · {(w as any).interventionType?.replace(/-/g, " ")} · {new Date((w as any).acknowledgedAt).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            }
          </div>
        </TabsContent>

        {/* ─── GENDER ANALYSIS ─── */}
        <TabsContent value="gender" className="space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Select value={genderLevelFilter} onValueChange={setGenderLevelFilter}>
              <SelectTrigger className="w-[160px] h-8 text-xs"><SelectValue placeholder="Level" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="Primary">Primary</SelectItem>
                <SelectItem value="JSS">JSS</SelectItem>
                <SelectItem value="Secondary">Secondary</SelectItem>
                <SelectItem value="Tertiary">Tertiary</SelectItem>
              </SelectContent>
            </Select>
            <div className="ml-auto text-xs text-muted-foreground">GPI &lt; 0.75 = critical gender disparity · 0.75–0.95 = concern · &gt; 0.95 = parity</div>
          </div>
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead>Level</TableHead>
                  <TableHead>County</TableHead>
                  <TableHead className="text-right">Male</TableHead>
                  <TableHead className="text-right">Female</TableHead>
                  <TableHead className="text-right">Male Dropout</TableHead>
                  <TableHead className="text-right">Female Dropout</TableHead>
                  <TableHead>GPI</TableHead>
                  <TableHead className="text-right">Year</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingGender ? Array(6).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={8}><Skeleton className="h-10 w-full" /></TableCell></TableRow>) :
                  filteredGender?.map(g => (
                    <TableRow key={g.id} className={g.gpi < 0.75 ? "bg-red-500/5" : g.gpi < 0.85 ? "bg-amber-500/5" : ""}>
                      <TableCell><Badge variant="outline" className="text-xs">{g.level}</Badge></TableCell>
                      <TableCell className="font-medium text-sm">{g.county}</TableCell>
                      <TableCell className="text-right font-mono text-sm">{formatNumber(g.maleCount)}</TableCell>
                      <TableCell className="text-right font-mono text-sm">{formatNumber(g.femaleCount)}</TableCell>
                      <TableCell className="text-right">
                        <span className={cn("font-mono text-sm", g.maleAttritionRate > 30 ? "text-red-400 font-bold" : g.maleAttritionRate > 15 ? "text-amber-400" : "text-muted-foreground")}>
                          {g.maleAttritionRate.toFixed(1)}%
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={cn("font-mono text-sm font-bold", g.femaleAttritionRate > 30 ? "text-red-400" : g.femaleAttritionRate > 15 ? "text-amber-400" : "text-muted-foreground")}>
                          {g.femaleAttritionRate.toFixed(1)}%
                          {g.femaleAttritionRate > g.maleAttritionRate + 5 && <span className="text-xs ml-1">↑</span>}
                        </span>
                      </TableCell>
                      <TableCell><GpiBar gpi={g.gpi} /></TableCell>
                      <TableCell className="text-right font-mono text-xs text-muted-foreground">{g.year}</TableCell>
                    </TableRow>
                  ))
                }
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* ─── SCHOOL RISK SCORES ─── */}
        <TabsContent value="school-risk" className="space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input placeholder="Search school or county..." className="pl-8 h-8 text-xs w-[220px]" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Select value={riskTierFilter} onValueChange={setRiskTierFilter}>
              <SelectTrigger className="w-[140px] h-8 text-xs"><SelectValue placeholder="Risk Tier" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tiers</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
            <div className="ml-auto text-xs text-muted-foreground">{filteredSchoolRisk?.length ?? 0} schools</div>
          </div>
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead>School</TableHead>
                  <TableHead>County</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Risk Score</TableHead>
                  <TableHead className="text-right">Attrition</TableHead>
                  <TableHead>Trend</TableHead>
                  <TableHead>Gender Risk</TableHead>
                  <TableHead>Intervention</TableHead>
                  <TableHead>Primary Factor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingSchoolRisk ? Array(6).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={9}><Skeleton className="h-10 w-full" /></TableCell></TableRow>) :
                  filteredSchoolRisk?.map(s => {
                    const tier = s.riskTier as keyof typeof RISK_CFG;
                    const cfg = RISK_CFG[tier] ?? RISK_CFG.low;
                    const interventionColors: Record<string, string> = {
                      "pending": "text-amber-400", "in-progress": "text-blue-400", "acknowledged": "text-violet-400", "active": "text-emerald-400", "none": "text-muted-foreground"
                    };
                    const trendColors: Record<string, string> = { "declining": "text-red-400", "unstable": "text-amber-400", "stable": "text-muted-foreground", "improving": "text-emerald-400" };
                    return (
                      <TableRow key={s.id} className={tier === "critical" ? "bg-red-500/5" : tier === "high" ? "bg-orange-500/5" : ""}>
                        <TableCell>
                          <div className="font-medium text-sm">{s.schoolName}</div>
                          {s.nemisCode && <div className="text-xs font-mono text-muted-foreground">{s.nemisCode}</div>}
                        </TableCell>
                        <TableCell className="text-sm">{s.county}</TableCell>
                        <TableCell><Badge variant="outline" className="text-xs">{s.level}</Badge></TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-12 h-2 bg-secondary rounded-full overflow-hidden">
                              <div className={cn("h-full rounded-full", cfg.dot.replace("bg-", "bg-"))} style={{ width: `${s.riskScore}%` }} />
                            </div>
                            <span className={cn("font-mono font-bold text-sm", cfg.color)}>{s.riskScore}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm">
                          <span className={cn(s.attritionRate > 35 ? "text-red-400 font-bold" : s.attritionRate > 20 ? "text-amber-400" : "text-muted-foreground")}>
                            {s.attritionRate.toFixed(1)}%
                          </span>
                        </TableCell>
                        <TableCell className={cn("text-xs capitalize font-medium", trendColors[s.enrollmentTrend ?? ""] ?? "text-muted-foreground")}>{s.enrollmentTrend}</TableCell>
                        <TableCell><RiskDot risk={s.genderRisk ?? "low"} /></TableCell>
                        <TableCell className={cn("text-xs capitalize font-medium", interventionColors[s.interventionStatus ?? "none"] ?? "text-muted-foreground")}>{s.interventionStatus}</TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-[180px] truncate" title={s.primaryRiskFactor ?? ""}>{s.primaryRiskFactor}</TableCell>
                      </TableRow>
                    );
                  })
                }
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
