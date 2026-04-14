import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FileText, Calculator, History, CheckCircle, Clock, AlertCircle,
  TrendingUp, TrendingDown, Activity, Bell, GitMerge, AlertTriangle,
  ClipboardCheck, BarChart4, Zap, ChevronRight, Flag, Target,
  BookOpen, Shield, Banknote, ScrollText,
} from "lucide-react";
import { formatNumber, formatCurrency } from "@/lib/utils";
import { useSection } from "@/hooks/use-section";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

export default function Executive() {
  const [section, setSection] = useSection("overview");
  const queryClient = useQueryClient();
  const [updating, setUpdating] = useState<string | null>(null);
  const [expandedDecision, setExpandedDecision] = useState<string | null>(null);

  const { data: kpis,          isLoading: loadingKPIs }      = useQuery<any[]>({ queryKey: ["exec-kpis"],          queryFn: () => fetch(`${BASE}/api/executive/kpis`).then(r => r.json()) });
  const { data: alerts,        isLoading: loadingAlerts }     = useQuery<any[]>({ queryKey: ["exec-alerts"],        queryFn: () => fetch(`${BASE}/api/executive/alerts`).then(r => r.json()) });
  const { data: briefs,        isLoading: loadingBriefs }     = useQuery<any[]>({ queryKey: ["exec-briefs"],        queryFn: () => fetch(`${BASE}/api/executive/briefs`).then(r => r.json()) });
  const { data: scenarios,     isLoading: loadingScenarios }  = useQuery<any[]>({ queryKey: ["exec-scenarios"],     queryFn: () => fetch(`${BASE}/api/executive/scenarios`).then(r => r.json()) });
  const { data: synthesis,     isLoading: loadingSynthesis }  = useQuery<any[]>({ queryKey: ["exec-synthesis"],     queryFn: () => fetch(`${BASE}/api/executive/cross-synthesis`).then(r => r.json()) });
  const { data: decisions,     isLoading: loadingDecisions }  = useQuery<any[]>({ queryKey: ["exec-decisions"],     queryFn: () => fetch(`${BASE}/api/executive/decisions`).then(r => r.json()) });

  const updateDecisionStatus = async (id: string, implementationStatus: string) => {
    setUpdating(id);
    try {
      await fetch(`${BASE}/api/executive/decisions/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ implementationStatus }),
      });
      await queryClient.invalidateQueries({ queryKey: ["exec-decisions"] });
    } finally { setUpdating(null); }
  };

  const sectionMeta: Record<string, { title: string; description: string }> = {
    "overview":        { title: "Executive Command",           description: "PS-level intelligence snapshot — headline KPIs, priority alerts, and active decisions synthesised from all 9 intelligence modules." },
    "kpi-layer":       { title: "Governed KPI Layer",          description: "Curated set of 9 executive KPIs sourced from Modules M01–M09 — RAG status, 4-period trend, thresholds, and source lineage." },
    "alerts":          { title: "RAG Alert Feed",              description: "Priority-ranked alert stream — Red, Amber, and Green signals by financial exposure, operational risk, and equity impact." },
    "briefs":          { title: "Intelligence Briefs",         description: "Weekly PS briefs, monthly performance packs, cabinet notes, and treasury funding alignment notes." },
    "scenarios":       { title: "Scenario Workspace",          description: "Policy scenario modelling — 6 evidence-based levers with projected learner impact, budget, confidence, and trade-offs." },
    "cross-synthesis": { title: "Cross-Module Synthesis",      description: "Correlated signals across intelligence modules — compounding risk patterns, linkage analysis, and multi-module policy triggers." },
    "decisions":       { title: "Decision Log & Audit Trail",  description: "Ministerial and PS decisions linked to briefs — with full audit trail, implementation status, and accountability tracking." },
  };
  const currentMeta = sectionMeta[section] ?? sectionMeta["overview"];

  const ragColor = (rag: string) =>
    rag === "green" ? "text-emerald-400" : rag === "red" ? "text-destructive" : "text-amber-400";
  const ragBg = (rag: string) =>
    rag === "green" ? "border-l-emerald-500 bg-emerald-500/5" : rag === "red" ? "border-l-destructive bg-destructive/5" : "border-l-amber-500 bg-amber-500/5";
  const severityBg = (sev: string) =>
    sev === "red" ? "border-destructive/30 bg-destructive/5" : sev === "green" ? "border-emerald-500/20 bg-emerald-500/5" : "border-amber-500/20 bg-amber-500/5";

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <p className="text-xs font-mono text-muted-foreground tracking-widest mb-1">EXECUTIVE DECISION SUPPORT · MODULE 10</p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{currentMeta.title}</h1>
          <p className="text-muted-foreground mt-1 max-w-3xl">{currentMeta.description}</p>
        </div>
      </div>

      {section === "overview" && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card className="border-l-4 border-l-primary"><CardContent className="pt-4 pb-3">
            <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Activity className="h-3 w-3 text-primary" />KPIs Monitored</div>
            <div className="text-2xl font-bold">{kpis?.length ?? "—"}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{kpis?.filter(k => k.ragStatus === "green").length ?? 0} green · {kpis?.filter(k => k.ragStatus === "amber").length ?? 0} amber · {kpis?.filter(k => k.ragStatus === "red").length ?? 0} red</div>
          </CardContent></Card>
          <Card className="border-l-4 border-l-destructive"><CardContent className="pt-4 pb-3">
            <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Bell className="h-3 w-3 text-destructive" />Active Alerts</div>
            <div className="text-2xl font-bold text-destructive">{alerts?.filter(a => a.severity === "red").length ?? "—"}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{alerts?.filter(a => a.isNew).length ?? 0} new this week</div>
          </CardContent></Card>
          <Card className="border-l-4 border-l-amber-500"><CardContent className="pt-4 pb-3">
            <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><ScrollText className="h-3 w-3 text-amber-500" />Briefs Issued</div>
            <div className="text-2xl font-bold">{briefs?.length ?? "—"}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{briefs?.filter(b => b.status === "published").length ?? 0} published</div>
          </CardContent></Card>
          <Card className="border-l-4 border-l-emerald-500"><CardContent className="pt-4 pb-3">
            <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><ClipboardCheck className="h-3 w-3 text-emerald-500" />Decisions Logged</div>
            <div className="text-2xl font-bold">{decisions?.length ?? "—"}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{decisions?.filter(d => d.implementationStatus === "completed").length ?? 0} completed</div>
          </CardContent></Card>
        </div>
      )}

      <Tabs value={section} onValueChange={setSection} className="space-y-4">

        {/* ─── OVERVIEW ─── */}
        <TabsContent value="overview" className="space-y-4">
          {/* KPI RAG summary strip */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><Activity className="h-4 w-4 text-primary" />KPI RAG Summary — M01–M09</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingKPIs ? <Skeleton className="h-16 w-full" /> : (
                <div className="grid grid-cols-3 md:grid-cols-9 gap-2">
                  {(kpis ?? []).map(kpi => (
                    <div key={kpi.id} className={`border rounded-lg p-2 border-l-2 ${ragBg(kpi.ragStatus)}`}>
                      <div className="text-[9px] text-muted-foreground font-mono mb-0.5">{kpi.module}</div>
                      <div className={`text-sm font-bold font-mono ${ragColor(kpi.ragStatus)}`}>{kpi.value}</div>
                      <div className="text-[9px] text-muted-foreground leading-tight mt-0.5">{kpi.name.split("—")[0].trim()}</div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Top alerts + latest brief */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Top red alerts */}
            <Card className="border-destructive/20">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2 text-destructive"><AlertTriangle className="h-4 w-4" />Priority RED Alerts</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {loadingAlerts ? <Skeleton className="h-40 w-full" /> : (alerts ?? []).filter(a => a.severity === "red").map(a => (
                  <div key={a.id} className="border border-destructive/20 bg-destructive/5 rounded-lg p-3">
                    <div className="flex items-start gap-2">
                      {a.isNew && <span className="text-[9px] font-mono bg-destructive text-white px-1 rounded shrink-0 mt-0.5">NEW</span>}
                      <div>
                        <div className="text-xs font-semibold text-destructive mb-1">{a.title}</div>
                        <div className="text-[10px] text-muted-foreground mb-1">{a.summary.slice(0, 120)}…</div>
                        <div className="text-[9px] font-mono text-muted-foreground">{a.sourceModule}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Latest brief snapshot */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><ScrollText className="h-4 w-4 text-primary" />Latest Published Brief</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingBriefs ? <Skeleton className="h-40 w-full" /> : (() => {
                  const latest = (briefs ?? []).find(b => b.status === "published");
                  if (!latest) return <div className="text-xs text-muted-foreground">No published brief</div>;
                  return (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <div className="text-[9px] font-mono text-muted-foreground uppercase">{latest.type.replace("_", " ")} · {latest.period}</div>
                          <div className="text-sm font-semibold mt-0.5">{latest.title}</div>
                        </div>
                        <span className="text-[9px] font-mono border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded">{latest.status}</span>
                      </div>
                      <div className="space-y-1">
                        {(latest.keyFindings ?? []).slice(0, 3).map((f: string, i: number) => (
                          <div key={i} className="flex gap-1.5 text-[10px] text-muted-foreground">
                            <ChevronRight className="h-3 w-3 text-primary shrink-0 mt-0.5" />
                            {f.slice(0, 110)}{f.length > 110 ? "…" : ""}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          </div>

          {/* Active decisions + high-confidence scenarios */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Clock className="h-4 w-4 text-amber-500" />Active Decisions (In Progress)</CardTitle></CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">Decision</TableHead>
                    <TableHead>Decided By</TableHead>
                    <TableHead className="pr-6">Status</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {(decisions ?? []).filter(d => d.implementationStatus !== "completed").map(d => (
                      <TableRow key={d.id}>
                        <TableCell className="pl-6 font-medium text-xs text-primary">{d.title}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{d.decidedByTitle}</TableCell>
                        <TableCell className="pr-6"><StatusBadge status={d.implementationStatus === "in_progress" ? "amber" : "default"} label={d.implementationStatus.replace(/_/g, " ")} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Calculator className="h-4 w-4 text-primary" />High-Confidence Scenarios</CardTitle></CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">Scenario</TableHead>
                    <TableHead className="text-right">Learners</TableHead>
                    <TableHead className="pr-6 text-right">Budget Impact</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {(scenarios ?? []).filter(s => s.confidence === "high").map(s => (
                      <TableRow key={s.id}>
                        <TableCell className="pl-6 font-medium text-xs">{s.name}</TableCell>
                        <TableCell className="text-right font-mono text-xs">{formatNumber(s.affectedLearners)}</TableCell>
                        <TableCell className={`text-right font-mono text-xs pr-6 ${s.budgetImpact < 0 ? "text-destructive" : "text-emerald-400"}`}>
                          KES {(Math.abs(s.budgetImpact) / 1e9).toFixed(1)}B
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ─── KPI LAYER ─── */}
        <TabsContent value="kpi-layer" className="space-y-4">
          {loadingKPIs ? <Skeleton className="h-64 w-full" /> : (<>
            <div className="flex items-center gap-3">
              <Badge className="text-xs bg-emerald-500/15 border-emerald-500/30 text-emerald-400">{(kpis ?? []).filter(k => k.ragStatus === "green").length} Green</Badge>
              <Badge className="text-xs bg-amber-500/15 border-amber-500/30 text-amber-400">{(kpis ?? []).filter(k => k.ragStatus === "amber").length} Amber</Badge>
              <Badge className="text-xs bg-destructive/15 border-destructive/30 text-destructive">{(kpis ?? []).filter(k => k.ragStatus === "red").length} Red</Badge>
              <span className="text-xs text-muted-foreground">All KPIs governed with version, lineage, and RAG thresholds</span>
            </div>
            {(kpis ?? []).map(kpi => (
              <Card key={kpi.id} className={`border border-l-4 ${ragBg(kpi.ragStatus)}`}>
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-start gap-4">
                    {/* RAG circle */}
                    <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center shrink-0 font-bold text-xs ${kpi.ragStatus === "green" ? "border-emerald-500 text-emerald-400" : kpi.ragStatus === "red" ? "border-destructive text-destructive" : "border-amber-500 text-amber-400"}`}>
                      {kpi.ragStatus === "green" ? "G" : kpi.ragStatus === "red" ? "R" : "A"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-[9px] font-mono bg-primary/15 border border-primary/30 text-primary px-1.5 py-0.5 rounded">{kpi.module} — {kpi.moduleLabel}</span>
                        <span className="text-[9px] font-mono text-muted-foreground">{kpi.version}</span>
                        <span className="text-[9px] text-muted-foreground">Updated: {kpi.lastUpdated}</span>
                      </div>
                      <div className="flex items-baseline gap-3 mb-1">
                        <span className="font-semibold text-sm">{kpi.name}</span>
                        <span className={`text-xl font-bold font-mono ${ragColor(kpi.ragStatus)}`}>{kpi.value} {kpi.unit}</span>
                        <span className={`text-xs font-mono ${kpi.change > 0 && kpi.trendDirection === "improving" ? "text-emerald-400" : kpi.change < 0 && kpi.trendDirection === "improving" ? "text-emerald-400" : "text-destructive"}`}>
                          {kpi.change > 0 ? "+" : ""}{kpi.change} vs prior
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">{kpi.description}</p>
                      <div className="flex flex-wrap gap-4 text-xs">
                        {/* 4-period trend */}
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-muted-foreground uppercase tracking-wide">4-Period:</span>
                          {(kpi.trend ?? []).map((v: number, i: number) => (
                            <span key={i} className={`font-mono text-[10px] ${i === kpi.trend.length - 1 ? ragColor(kpi.ragStatus) + " font-bold" : "text-muted-foreground"}`}>{v}{i < kpi.trend.length - 1 ? " →" : ""}</span>
                          ))}
                        </div>
                        {/* Thresholds */}
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Thresholds:</span>
                          <span className="text-[10px] text-emerald-400 font-mono">G≥{kpi.threshold.green}</span>
                          <span className="text-[10px] text-amber-400 font-mono">A≥{kpi.threshold.amber}</span>
                          <span className="text-[10px] text-destructive font-mono">R&lt;{kpi.threshold.red}</span>
                        </div>
                      </div>
                      <div className="text-[10px] text-muted-foreground mt-1 border-t border-border/30 pt-1">Source: {kpi.sourceData}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </>)}
        </TabsContent>

        {/* ─── ALERTS ─── */}
        <TabsContent value="alerts" className="space-y-4">
          {loadingAlerts ? <Skeleton className="h-64 w-full" /> : (<>
            <div className="flex items-center gap-3">
              <Badge className="text-xs bg-destructive/15 border-destructive/30 text-destructive">{(alerts ?? []).filter(a => a.severity === "red").length} Red</Badge>
              <Badge className="text-xs bg-amber-500/15 border-amber-500/30 text-amber-400">{(alerts ?? []).filter(a => a.severity === "amber").length} Amber</Badge>
              <Badge className="text-xs bg-emerald-500/15 border-emerald-500/30 text-emerald-400">{(alerts ?? []).filter(a => a.severity === "green").length} Green</Badge>
              <span className="text-xs text-muted-foreground">Sorted by impact weight — {(alerts ?? []).filter(a => a.isNew).length} new this week</span>
            </div>
            {(alerts ?? []).sort((a, b) => b.impactWeight - a.impactWeight).map(alert => (
              <div key={alert.id} className={`border rounded-lg p-4 ${severityBg(alert.severity)}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center shrink-0 text-xs font-bold ${alert.severity === "red" ? "border-destructive text-destructive" : alert.severity === "green" ? "border-emerald-500 text-emerald-400" : "border-amber-500 text-amber-400"}`}>
                    {alert.severity.toUpperCase()[0]}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className={`font-semibold text-sm ${alert.severity === "red" ? "text-destructive" : alert.severity === "green" ? "text-emerald-400" : "text-amber-400"}`}>{alert.title}</span>
                      {alert.isNew && <span className="text-[9px] font-mono bg-destructive text-white px-1 rounded">NEW</span>}
                      <span className="text-[9px] font-mono text-muted-foreground">{alert.sourceModule}</span>
                      <span className="text-[9px] font-mono text-muted-foreground">Impact: {alert.impactWeight}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{alert.summary}</p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      <div>
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wide mb-0.5">Affected Units</div>
                        <div className="font-medium">{alert.affectedUnits}</div>
                      </div>
                      {alert.financialExposure && (
                        <div>
                          <div className="text-[10px] text-muted-foreground uppercase tracking-wide mb-0.5">Financial Exposure</div>
                          <div className="font-bold font-mono text-destructive">KES {(alert.financialExposure / 1e9).toFixed(1) === "0.0" ? (alert.financialExposure / 1e6).toFixed(1) + "M" : (alert.financialExposure / 1e9).toFixed(1) + "B"}</div>
                        </div>
                      )}
                      <div>
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wide mb-0.5">Category</div>
                        <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${alert.category === "financial" ? "bg-amber-500/15 border-amber-500/30 text-amber-400" : alert.category === "equity" ? "bg-rose-500/15 border-rose-500/30 text-rose-400" : "bg-primary/15 border-primary/30 text-primary"}`}>{alert.category}</span>
                      </div>
                    </div>
                    <div className="mt-2 pt-2 border-t border-border/30">
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wide mb-0.5">Recommended Action</div>
                      <div className="text-xs text-muted-foreground">{alert.recommendedAction}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </>)}
        </TabsContent>

        {/* ─── BRIEFS ─── */}
        <TabsContent value="briefs" className="space-y-4">
          {loadingBriefs ? Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-64 w-full" />) : (briefs ?? []).map(brief => (
            <Card key={brief.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-[9px] font-mono uppercase tracking-wider text-primary">{brief.type.replace("_", " ")}</span>
                      <span className="text-[9px] text-muted-foreground">· {brief.period}</span>
                      <span className="text-[9px] font-mono border border-muted px-1 rounded text-muted-foreground">{brief.classification}</span>
                    </div>
                    <CardTitle className="text-base">{brief.title}</CardTitle>
                  </div>
                  <StatusBadge status={brief.status === "published" ? "green" : brief.status === "approved" ? "amber" : "default"} label={brief.status} />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Period changes */}
                {(brief.periodChanges ?? []).length > 0 && (
                  <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                    <div className="text-[10px] font-semibold text-primary uppercase tracking-wide mb-1.5">Changes vs Prior Period</div>
                    <div className="space-y-0.5">
                      {brief.periodChanges.map((c: string, i: number) => (
                        <div key={i} className="text-xs text-muted-foreground flex items-center gap-1.5">
                          <ChevronRight className="h-3 w-3 text-primary shrink-0" />{c}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5"><BookOpen className="h-3 w-3" />Key Findings</h4>
                    <ul className="space-y-1.5">{(brief.keyFindings ?? []).map((f: string, i: number) => (
                      <li key={i} className="flex gap-2 text-xs"><span className="text-primary shrink-0">•</span>{f}</li>
                    ))}</ul>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-destructive uppercase tracking-wider flex items-center gap-1.5"><AlertTriangle className="h-3 w-3" />Top Risks</h4>
                    <ul className="space-y-1.5">{(brief.topRisks ?? []).map((r: string, i: number) => (
                      <li key={i} className="flex gap-2 text-xs"><span className="text-destructive shrink-0">•</span>{r}</li>
                    ))}</ul>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-emerald-500 uppercase tracking-wider flex items-center gap-1.5"><CheckCircle className="h-3 w-3" />Recommendations</h4>
                    <ul className="space-y-1.5">{(brief.recommendations ?? []).map((r: string, i: number) => (
                      <li key={i} className="flex gap-2 text-xs"><span className="text-emerald-500 shrink-0">•</span>{r}</li>
                    ))}</ul>
                  </div>
                </div>
                <div className="pt-3 border-t border-border/30 flex justify-between items-center text-xs text-muted-foreground">
                  <span>Generated: {new Date(brief.createdDate).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</span>
                  <span>Prepared by: <span className="text-foreground">{brief.preparedBy}</span></span>
                  {brief.approvedBy && <span>Approved: <span className="font-semibold text-foreground">{brief.approvedBy}</span></span>}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* ─── SCENARIOS ─── */}
        <TabsContent value="scenarios" className="space-y-4">
          {loadingScenarios ? <Skeleton className="h-64 w-full" /> : (<>
            <div className="flex items-center gap-3">
              <Badge className="text-xs bg-primary/20 text-primary border-primary/30">{(scenarios ?? []).length} Scenarios</Badge>
              <Badge className="text-xs bg-emerald-500/15 border-emerald-500/30 text-emerald-400">{(scenarios ?? []).filter(s => s.confidence === "high").length} High Confidence</Badge>
              <span className="text-xs text-muted-foreground">Policy levers with quantified learner impact, budget, and trade-offs</span>
            </div>
            {(scenarios ?? []).map(sc => {
              const catColor = sc.category === "funding" ? "bg-amber-500/15 border-amber-500/30 text-amber-400" :
                sc.category === "equity" ? "bg-rose-500/15 border-rose-500/30 text-rose-400" :
                sc.category === "skills" ? "bg-primary/15 border-primary/30 text-primary" :
                sc.category === "integrity" ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" :
                "bg-muted/30 border-muted text-muted-foreground";
              return (
                <Card key={sc.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${catColor}`}>{sc.category}</span>
                          <span className="text-[9px] font-mono text-muted-foreground">{sc.lever}</span>
                          <span className={`text-[9px] font-mono px-1 rounded border ${sc.confidence === "high" ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" : "bg-amber-500/15 border-amber-500/30 text-amber-400"}`}>{sc.confidence} confidence · {sc.implementationYears}yr</span>
                        </div>
                        <CardTitle className="text-sm">{sc.name}</CardTitle>
                        <CardDescription className="text-xs mt-0.5">{sc.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="bg-muted/20 border border-border/40 rounded-lg p-3 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">Parameter Change: </span>{sc.parameterChange}
                    </div>
                    <div className="text-xs"><span className="font-semibold">Projected Impact: </span><span className="text-muted-foreground">{sc.projectedImpact}</span></div>
                    {/* Impact metrics */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {(sc.impactMetrics ?? []).map((m: any) => (
                        <div key={m.label} className={`border rounded-lg p-2 text-center ${m.direction === "positive" ? "border-emerald-500/20 bg-emerald-500/5" : "border-destructive/20 bg-destructive/5"}`}>
                          <div className="text-[10px] text-muted-foreground mb-0.5">{m.label}</div>
                          <div className={`font-bold font-mono text-xs ${m.direction === "positive" ? "text-emerald-400" : "text-destructive"}`}>{m.value}</div>
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1 border-t border-border/30">
                      <div>
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wide mb-0.5">Budget Impact</div>
                        <div className={`font-bold font-mono ${sc.budgetImpact < 0 ? "text-destructive" : "text-emerald-400"}`}>
                          {sc.budgetImpact < 0 ? "−" : "+"}KES {(Math.abs(sc.budgetImpact) / 1e9).toFixed(1)}B
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wide mb-0.5">Learners Affected</div>
                        <div className="font-bold font-mono text-primary">{formatNumber(sc.affectedLearners)}</div>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground border-t border-border/30 pt-2">
                      <span className="font-semibold text-foreground">Trade-offs: </span>{sc.tradeoffs}
                    </div>
                    <div className="text-[10px] text-muted-foreground"><span className="font-semibold">Assumptions: </span>{sc.assumptions}</div>
                  </CardContent>
                </Card>
              );
            })}
          </>)}
        </TabsContent>

        {/* ─── CROSS-MODULE SYNTHESIS ─── */}
        <TabsContent value="cross-synthesis" className="space-y-4">
          {loadingSynthesis ? <Skeleton className="h-64 w-full" /> : (<>
            <div className="flex items-center gap-3">
              <Badge className="text-xs bg-destructive/15 border-destructive/30 text-destructive">{(synthesis ?? []).filter(s => s.severity === "red").length} Red Signal Patterns</Badge>
              <Badge className="text-xs bg-amber-500/15 border-amber-500/30 text-amber-400">{(synthesis ?? []).filter(s => s.severity === "amber").length} Amber Signal Patterns</Badge>
              <span className="text-xs text-muted-foreground">Correlated cross-module patterns requiring integrated policy response</span>
            </div>
            {(synthesis ?? []).sort((a, b) => (b.severity === "red" ? 1 : 0) - (a.severity === "red" ? 1 : 0)).map(cs => (
              <Card key={cs.id} className={`border ${cs.severity === "red" ? "border-destructive/20" : "border-amber-500/20"}`}>
                <CardHeader className="pb-2">
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center shrink-0 text-xs font-bold ${cs.severity === "red" ? "border-destructive text-destructive" : "border-amber-500 text-amber-400"}`}>
                      {cs.severity.toUpperCase()[0]}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        {(cs.modules ?? []).map((m: string) => (
                          <span key={m} className="text-[9px] font-mono bg-primary/15 border border-primary/30 text-primary px-1.5 py-0.5 rounded">{m}</span>
                        ))}
                        <span className="text-[9px] font-mono text-muted-foreground">Correlation: {(cs.correlation * 100).toFixed(0)}%</span>
                        <span className="text-[9px] font-mono text-muted-foreground">Data Confidence: {cs.dataConfidence}%</span>
                      </div>
                      <CardTitle className="text-sm">{cs.pattern}</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className={`rounded-lg p-3 text-xs ${cs.severity === "red" ? "bg-destructive/8 border border-destructive/20" : "bg-amber-500/5 border border-amber-500/15"}`}>
                    <span className="font-semibold">Signal: </span><span className="text-muted-foreground">{cs.signal}</span>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wide mb-1">Affected Counties</div>
                    <div className="flex flex-wrap gap-1">
                      {(cs.affectedCounties ?? []).map((c: string) => (
                        <span key={c} className="text-[9px] bg-muted/30 border border-border/40 px-1.5 py-0.5 rounded font-mono">{c}</span>
                      ))}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-border/30">
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wide mb-1">Recommended Action</div>
                    <div className="text-xs text-muted-foreground flex items-start gap-1.5">
                      <Target className="h-3 w-3 text-primary shrink-0 mt-0.5" />{cs.recommendedAction}
                    </div>
                  </div>
                  {(cs.linkedAlerts ?? []).length > 0 && (
                    <div className="text-[10px] text-muted-foreground">Linked alerts: {cs.linkedAlerts.join(", ")}</div>
                  )}
                </CardContent>
              </Card>
            ))}
          </>)}
        </TabsContent>

        {/* ─── DECISION LOG ─── */}
        <TabsContent value="decisions" className="space-y-4">
          {loadingDecisions ? <Skeleton className="h-64 w-full" /> : (<>
            <div className="flex items-center gap-3">
              <Badge className="text-xs bg-emerald-500/15 border-emerald-500/30 text-emerald-400">{(decisions ?? []).filter(d => d.implementationStatus === "completed").length} Completed</Badge>
              <Badge className="text-xs bg-amber-500/15 border-amber-500/30 text-amber-400">{(decisions ?? []).filter(d => d.implementationStatus === "in_progress").length} In Progress</Badge>
              <Badge className="text-xs bg-muted/30 text-muted-foreground border-muted">{(decisions ?? []).filter(d => d.implementationStatus === "pending").length} Pending</Badge>
              <span className="text-xs text-muted-foreground">Ministerial decisions with full audit trail and accountability tracking</span>
            </div>
            {(decisions ?? []).map(dec => (
              <Card key={dec.id} className={`border ${dec.implementationStatus === "completed" ? "border-emerald-500/20" : dec.implementationStatus === "in_progress" ? "border-amber-500/20" : "border-border/40"}`}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-[9px] font-mono text-muted-foreground">{dec.decidedByTitle}</span>
                        <span className="text-[9px] text-muted-foreground">· {new Date(dec.decisionDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
                        {dec.linkedScenario && <span className="text-[9px] font-mono bg-primary/15 border border-primary/30 text-primary px-1 rounded">Scenario linked</span>}
                      </div>
                      <CardTitle className="text-sm text-primary">{dec.title}</CardTitle>
                    </div>
                    <StatusBadge
                      status={dec.implementationStatus === "completed" ? "green" : dec.implementationStatus === "in_progress" ? "amber" : "default"}
                      label={dec.implementationStatus.replace(/_/g, " ")}
                    />
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-xs text-muted-foreground bg-muted/20 border border-border/40 rounded-lg p-3">
                    <span className="font-semibold text-foreground">Decision: </span>{dec.decisionTaken}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">Expected Outcome: </span>{dec.expectedOutcome}
                  </div>
                  {/* Action buttons */}
                  <div className="flex items-center gap-2 pt-1">
                    {dec.implementationStatus === "pending" && (
                      <Button size="sm" variant="outline" className="h-7 text-xs border-amber-500/50 text-amber-400" disabled={updating === dec.id}
                        onClick={() => updateDecisionStatus(dec.id, "in_progress")}>
                        <Clock className="h-3 w-3 mr-1" />Start Implementation
                      </Button>
                    )}
                    {dec.implementationStatus === "in_progress" && (
                      <Button size="sm" variant="outline" className="h-7 text-xs border-emerald-500/50 text-emerald-400" disabled={updating === dec.id}
                        onClick={() => updateDecisionStatus(dec.id, "completed")}>
                        <CheckCircle className="h-3 w-3 mr-1" />Mark Completed
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" className="h-7 text-xs text-muted-foreground" onClick={() => setExpandedDecision(expandedDecision === dec.id ? null : dec.id)}>
                      <History className="h-3 w-3 mr-1" />{expandedDecision === dec.id ? "Hide" : "View"} Audit Trail
                    </Button>
                  </div>
                  {/* Audit trail */}
                  {expandedDecision === dec.id && (
                    <div className="border border-border/40 rounded-lg overflow-hidden">
                      <div className="text-[10px] font-semibold uppercase tracking-wide px-3 py-2 bg-muted/20 border-b border-border/40 text-muted-foreground">Audit Trail</div>
                      <div className="divide-y divide-border/30">
                        {(dec.auditTrail ?? []).map((entry: any, i: number) => (
                          <div key={i} className="flex items-start gap-3 px-3 py-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5" />
                            <div className="flex-1 min-w-0">
                              <div className="text-[10px] font-mono text-muted-foreground">{new Date(entry.timestamp).toLocaleString("en-GB")}</div>
                              <div className="text-xs"><span className="font-semibold">{entry.actor}</span> — <span className="text-muted-foreground">{entry.action}</span></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </>)}
        </TabsContent>

      </Tabs>
    </div>
  );
}
