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
  Database, Workflow, CheckCircle, AlertTriangle, Clock, RefreshCw,
  BookMarked, BarChart4, TrendingDown, TrendingUp, Minus, ShieldCheck,
  ArrowUpRight, Layers, ChevronRight, Tag, User,
} from "lucide-react";
import { formatNumber } from "@/lib/utils";
import { useSection } from "@/hooks/use-section";

// ─── API base URL ────────────────────────────────────────────────────────────
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

// ─── Types ───────────────────────────────────────────────────────────────────
interface IntegrationStats {
  totalPipelines: number; activePipelines: number; failedPipelines: number;
  warningPipelines: number; avgSuccessRate: number; datasetsIngested: number;
  avgDataQualityScore: number; totalRecordsProcessed: number; slaBreaches: number;
  lastFullRunDate: string;
}
interface Pipeline {
  id: string; name: string; source: string; layer: string; schedule: string;
  status: "success" | "failed" | "warning" | "running" | "scheduled";
  lastRunAt: string; duration: number; recordsProcessed: number;
  recordsFailed: number; successRate: number; latencyMs: number;
  slaTargetMin: number; slaStatus: string; description: string; owner: string;
}
interface CatalogEntry {
  id: string; name: string; source: string; layer: string; description: string;
  owner: string; totalFields: number; keyFields: string[]; refreshFrequency: string;
  lastUpdated: string; qualityScore: number; lineage: string; steward: string; tags: string[];
}
interface QualityScore {
  id: string; dataset: string; source: string; layer: string;
  completeness: number; accuracy: number; timeliness: number; consistency: number;
  overall: number; trend: string; lastAssessed: string;
  issues: string[]; issueCount: number;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function PipelineStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    success:   { label: "Success",   cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
    failed:    { label: "Failed",    cls: "bg-destructive/15 text-destructive border-destructive/30" },
    warning:   { label: "Warning",   cls: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
    running:   { label: "Running",   cls: "bg-blue-500/15 text-blue-400 border-blue-500/30" },
    scheduled: { label: "Scheduled", cls: "bg-muted text-muted-foreground border-border" },
  };
  const cfg = map[status] ?? { label: status, cls: "bg-muted text-muted-foreground border-border" };
  return <Badge variant="outline" className={`text-[10px] font-mono uppercase tracking-wider ${cfg.cls}`}>{cfg.label}</Badge>;
}

function LayerBadge({ layer }: { layer: string }) {
  const isGold = layer.toLowerCase().includes("gold");
  const isSilver = layer.toLowerCase().includes("silver");
  const cls = isGold
    ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
    : isSilver
    ? "bg-slate-400/10 text-slate-400 border-slate-400/30"
    : "bg-orange-700/10 text-orange-400 border-orange-500/30";
  return <Badge variant="outline" className={`text-[10px] font-mono ${cls}`}>{layer}</Badge>;
}

function QualityBar({ value, size = "md" }: { value: number; size?: "sm" | "md" }) {
  const color = value >= 90 ? "bg-emerald-500" : value >= 75 ? "bg-amber-500" : "bg-destructive";
  const h = size === "sm" ? "h-1" : "h-1.5";
  return (
    <div className="flex items-center gap-2">
      <div className={`w-20 ${h} bg-secondary rounded-full overflow-hidden`}>
        <div className={`${h} ${color} rounded-full`} style={{ width: `${value}%` }} />
      </div>
      <span className={`font-mono text-xs ${value >= 90 ? "text-emerald-400" : value >= 75 ? "text-amber-400" : "text-destructive"}`}>{value.toFixed(1)}%</span>
    </div>
  );
}

function TrendIcon({ trend }: { trend: string }) {
  if (trend === "improving") return <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />;
  if (trend === "degrading") return <TrendingDown className="h-3.5 w-3.5 text-destructive" />;
  return <Minus className="h-3.5 w-3.5 text-muted-foreground" />;
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function Integration() {
  const [section, setSection] = useSection("overview");
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("all");
  const [layerFilter, setLayerFilter] = useState("all");
  const [rerunning, setRerunning] = useState<string | null>(null);

  const { data: stats, isLoading: loadingStats } = useQuery<IntegrationStats>({
    queryKey: ["integration-stats"],
    queryFn: () => fetch(`${BASE}/api/integration/stats`).then(r => r.json()),
  });

  const pipelineParams = new URLSearchParams();
  if (statusFilter !== "all") pipelineParams.set("status", statusFilter);
  const { data: pipelines, isLoading: loadingPipelines } = useQuery<Pipeline[]>({
    queryKey: ["integration-pipelines", statusFilter],
    queryFn: () => fetch(`${BASE}/api/integration/pipelines?${pipelineParams}`).then(r => r.json()),
  });

  const catalogParams = new URLSearchParams();
  if (layerFilter !== "all") catalogParams.set("layer", layerFilter);
  const { data: catalog, isLoading: loadingCatalog } = useQuery<CatalogEntry[]>({
    queryKey: ["integration-catalog", layerFilter],
    queryFn: () => fetch(`${BASE}/api/integration/catalog?${catalogParams}`).then(r => r.json()),
  });

  const { data: qualityScores, isLoading: loadingQuality } = useQuery<QualityScore[]>({
    queryKey: ["integration-quality"],
    queryFn: () => fetch(`${BASE}/api/integration/quality`).then(r => r.json()),
  });

  const triggerRerun = async (id: string) => {
    setRerunning(id);
    try {
      await fetch(`${BASE}/api/integration/pipelines/${id}/rerun`, { method: "PATCH" });
      await queryClient.invalidateQueries({ queryKey: ["integration-pipelines"] });
    } finally { setTimeout(() => setRerunning(null), 3500); }
  };

  const sectionMeta: Record<string, { title: string; description: string }> = {
    "overview":  { title: "Integration Overview",   description: "Aggregate health of all 14 ingestion pipelines, 47 datasets, and data quality across Bronze, Silver, and Gold layers." },
    "pipelines": { title: "Pipeline Monitor",        description: "Real-time status of all ingestion and transformation jobs — schedule, latency, SLA compliance, and rerun controls." },
    "catalog":   { title: "Data Catalog",            description: "Browsable registry of all canonical datasets with field definitions, lineage, ownership, and refresh schedules." },
    "quality":   { title: "Quality Dashboard",       description: "Completeness, accuracy, timeliness, and consistency scores per dataset — with issue lists and trend indicators." },
  };
  const currentMeta = sectionMeta[section] ?? { title: "Integration & Data Source Layer", description: "" };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <p className="text-xs font-mono text-muted-foreground tracking-widest mb-1">INTEGRATION & DATA SOURCE LAYER · MODULE 12</p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{currentMeta.title}</h1>
          <p className="text-muted-foreground mt-1">{currentMeta.description}</p>
        </div>
        <div className="shrink-0">
          <Button variant="outline" size="sm" className="gap-2" onClick={() => queryClient.invalidateQueries({ queryKey: ["integration-pipelines"] })}>
            <RefreshCw className="h-4 w-4" />Refresh
          </Button>
        </div>
      </div>

      {/* Stat cards — overview only */}
      {section === "overview" && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {loadingStats ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full" />) : stats && (<>
            <Card className="border-l-4 border-l-primary/50"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Workflow className="h-3 w-3" />Active Pipelines</div>
              <div className="text-2xl font-bold">{stats.activePipelines}<span className="text-base text-muted-foreground font-normal"> / {stats.totalPipelines}</span></div>
              <div className="text-xs mt-1">
                <span className="text-destructive font-mono">{stats.failedPipelines} failed</span>
                <span className="text-muted-foreground mx-1">·</span>
                <span className="text-amber-400 font-mono">{stats.warningPipelines} warn</span>
              </div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-emerald-500"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><CheckCircle className="h-3 w-3 text-emerald-500" />Avg Success Rate</div>
              <div className="text-2xl font-bold text-emerald-400">{stats.avgSuccessRate}%</div>
              <div className="text-xs text-muted-foreground mt-1">{formatNumber(stats.totalRecordsProcessed)} records today</div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-primary"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Database className="h-3 w-3 text-primary" />Data Quality Score</div>
              <div className="text-2xl font-bold text-primary">{stats.avgDataQualityScore}</div>
              <div className="text-xs text-muted-foreground mt-1">{stats.datasetsIngested} datasets in catalog</div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-destructive"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><AlertTriangle className="h-3 w-3 text-destructive" />SLA Breaches</div>
              <div className="text-2xl font-bold text-destructive">{stats.slaBreaches}</div>
              <div className="text-xs text-muted-foreground mt-1">Current period</div>
            </CardContent></Card>
          </>)}
        </div>
      )}

      <Tabs value={section} onValueChange={setSection} className="space-y-4">

        {/* ─── OVERVIEW ─── */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Pipeline health summary */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Workflow className="h-4 w-4 text-primary" />Pipeline Health Summary</CardTitle>
                <CardDescription className="text-xs">Status of active ingestion and transformation jobs</CardDescription>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">Pipeline</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="pr-6 text-right">Last Run</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {loadingPipelines ? Array(6).fill(0).map((_, i) => (
                      <TableRow key={i}><TableCell colSpan={4}><Skeleton className="h-5 w-full" /></TableCell></TableRow>
                    )) : (pipelines || []).slice(0, 7).map(p => (
                      <TableRow key={p.id}>
                        <TableCell className="pl-6">
                          <div className="font-medium text-xs text-foreground">{p.name}</div>
                          <div className="text-[10px] text-muted-foreground font-mono">{p.schedule}</div>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{p.source}</TableCell>
                        <TableCell><PipelineStatusBadge status={p.status} /></TableCell>
                        <TableCell className="pr-6 text-right text-xs text-muted-foreground font-mono">
                          {p.lastRunAt ? new Date(p.lastRunAt).toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" }) : "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Data quality snapshot */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><BarChart4 className="h-4 w-4 text-primary" />Data Quality Snapshot</CardTitle>
                <CardDescription className="text-xs">Overall quality scores per canonical dataset — sorted ascending</CardDescription>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">Dataset</TableHead>
                    <TableHead>Layer</TableHead>
                    <TableHead>Overall</TableHead>
                    <TableHead className="pr-6 text-right">Trend</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {loadingQuality ? Array(5).fill(0).map((_, i) => (
                      <TableRow key={i}><TableCell colSpan={4}><Skeleton className="h-5 w-full" /></TableCell></TableRow>
                    )) : (qualityScores || []).map(q => (
                      <TableRow key={q.id}>
                        <TableCell className="pl-6">
                          <div className="text-xs font-medium">{q.dataset}</div>
                          <div className="text-[10px] text-muted-foreground">{q.source}</div>
                        </TableCell>
                        <TableCell><LayerBadge layer={q.layer} /></TableCell>
                        <TableCell><QualityBar value={q.overall} size="sm" /></TableCell>
                        <TableCell className="pr-6 text-right"><TrendIcon trend={q.trend} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          {/* Layer architecture summary */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Bronze", sub: "Raw ingestion — unmodified source data", icon: <Layers className="h-3.5 w-3.5 text-orange-400" />, cls: "border-l-orange-500/50", count: "14 pipelines", desc: "Extract → Load → Validate → Stage" },
              { label: "Silver", sub: "Standardized & cleansed", icon: <Database className="h-3.5 w-3.5 text-slate-400" />, cls: "border-l-slate-400/50", count: "28 datasets", desc: "Cleanse → Deduplicate → Normalize" },
              { label: "Gold",   sub: "Curated analytical layer", icon: <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />, cls: "border-l-amber-500/50", count: "19 datasets", desc: "Aggregate → Publish → Intelligence" },
            ].map(l => (
              <Card key={l.label} className={`border-l-4 ${l.cls}`}>
                <CardContent className="pt-4 pb-3">
                  <div className="flex items-center gap-2 mb-2">{l.icon}<span className="text-xs font-mono uppercase tracking-widest text-muted-foreground">{l.label} Layer</span></div>
                  <div className="text-lg font-bold">{l.count}</div>
                  <div className="text-xs text-muted-foreground mt-1">{l.desc}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ─── PIPELINES ─── */}
        <TabsContent value="pipelines" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="text-xs">{pipelines?.length || 0} Pipelines</Badge>
              <span className="text-xs text-muted-foreground">Hover a row for details · Click Rerun to trigger manual re-ingestion</span>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px] h-8 text-xs"><SelectValue placeholder="Filter Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="success">Success</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
                <SelectItem value="running">Running</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Pipeline / Owner</TableHead>
                    <TableHead>Source → Layer</TableHead>
                    <TableHead>Schedule</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Records</TableHead>
                    <TableHead className="text-right">Duration</TableHead>
                    <TableHead>SLA</TableHead>
                    <TableHead>Last Run</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingPipelines ? Array(7).fill(0).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={9}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                  )) : !pipelines?.length ? (
                    <TableRow><TableCell colSpan={9} className="text-center py-8 text-muted-foreground text-sm">No pipelines match current filter.</TableCell></TableRow>
                  ) : pipelines.map(p => (
                    <TableRow key={p.id} className="group">
                      <TableCell>
                        <div className="font-medium text-xs text-foreground max-w-[180px]">{p.name}</div>
                        <div className="text-[10px] text-muted-foreground">{p.owner}</div>
                        <div className="text-[10px] text-muted-foreground/60 mt-0.5 hidden group-hover:block max-w-[240px] leading-relaxed">{p.description}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-xs text-muted-foreground">{p.source}</div>
                        <div className="mt-0.5"><LayerBadge layer={p.layer} /></div>
                      </TableCell>
                      <TableCell className="text-xs font-mono text-muted-foreground whitespace-nowrap">{p.schedule}</TableCell>
                      <TableCell><PipelineStatusBadge status={p.status} /></TableCell>
                      <TableCell className="text-right">
                        <div className="font-mono text-xs">{p.recordsProcessed > 0 ? formatNumber(p.recordsProcessed) : "—"}</div>
                        {p.recordsFailed > 0 && <div className="font-mono text-[10px] text-destructive">{formatNumber(p.recordsFailed)} failed</div>}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-mono text-xs">{p.duration > 0 ? `${p.duration}s` : "—"}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`text-[10px] font-mono ${p.slaStatus === "within_sla" ? "text-emerald-400 border-emerald-500/30" : "text-destructive border-destructive/30"}`}>
                          {p.slaStatus === "within_sla" ? "✓ SLA" : "✗ BREACH"}
                        </Badge>
                        <div className="text-[10px] text-muted-foreground mt-0.5">Target: {p.slaTargetMin}m</div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground font-mono whitespace-nowrap">
                        {p.lastRunAt ? new Date(p.lastRunAt).toLocaleString("en-KE", { dateStyle: "short", timeStyle: "short" }) : "—"}
                      </TableCell>
                      <TableCell>
                        {["failed", "warning"].includes(p.status) && (
                          <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-amber-500/40 text-amber-400"
                            disabled={rerunning === p.id}
                            onClick={() => triggerRerun(p.id)}>
                            <RefreshCw className={`h-3 w-3 ${rerunning === p.id ? "animate-spin" : ""}`} />
                            {rerunning === p.id ? "Running…" : "Rerun"}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* ─── CATALOG ─── */}
        <TabsContent value="catalog" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="text-xs">{catalog?.length || 0} Datasets</Badge>
              <span className="text-xs text-muted-foreground">Canonical datasets published to the intelligence layer</span>
            </div>
            <Select value={layerFilter} onValueChange={setLayerFilter}>
              <SelectTrigger className="w-[140px] h-8 text-xs"><SelectValue placeholder="Filter Layer" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Layers</SelectItem>
                <SelectItem value="gold">Gold</SelectItem>
                <SelectItem value="silver">Silver</SelectItem>
                <SelectItem value="bronze">Bronze</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-3">
            {loadingCatalog ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-36 w-full" />) :
            !catalog?.length ? (
              <Card><CardContent className="py-10 text-center text-muted-foreground text-sm">No datasets match current filter.</CardContent></Card>
            ) : catalog.map(entry => (
              <Card key={entry.id} className="hover:border-primary/30 transition-colors">
                <CardContent className="pt-4 pb-4">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    {/* Left: name + meta */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <BookMarked className="h-4 w-4 text-primary shrink-0" />
                        <span className="font-semibold text-sm">{entry.name}</span>
                        <LayerBadge layer={entry.layer} />
                        <span className="text-[10px] font-mono text-muted-foreground">{entry.source}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2 leading-relaxed">{entry.description}</p>
                      {/* Key fields */}
                      <div className="flex flex-wrap gap-1 mb-2">
                        {entry.keyFields.map(f => (
                          <code key={f} className="text-[10px] bg-secondary px-1.5 py-0.5 rounded font-mono text-muted-foreground">{f}</code>
                        ))}
                      </div>
                      {/* Lineage */}
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-mono mt-1">
                        <ChevronRight className="h-3 w-3 text-primary shrink-0" />
                        <span className="leading-relaxed">{entry.lineage}</span>
                      </div>
                    </div>
                    {/* Right: stats */}
                    <div className="flex flex-col gap-2 md:items-end shrink-0 min-w-[180px]">
                      <div className="flex items-center gap-1.5">
                        <QualityBar value={entry.qualityScore} size="sm" />
                        <span className="text-[10px] text-muted-foreground">quality</span>
                      </div>
                      <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Database className="h-3 w-3" />{entry.totalFields} fields · {entry.refreshFrequency}
                      </div>
                      <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <User className="h-3 w-3" />{entry.steward}
                      </div>
                      <div className="text-[10px] text-muted-foreground">Updated: {entry.lastUpdated}</div>
                      <div className="flex flex-wrap gap-1 justify-end">
                        {entry.tags.map(t => (
                          <span key={t} className="flex items-center gap-0.5 text-[10px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">
                            <Tag className="h-2.5 w-2.5" />{t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ─── QUALITY ─── */}
        <TabsContent value="quality" className="space-y-4">
          <div className="flex items-center gap-3 mb-1">
            <Badge variant="outline" className="text-xs">{qualityScores?.length || 0} Datasets Assessed</Badge>
            <span className="text-xs text-muted-foreground">Sorted by overall score ascending · Scores computed daily at 08:00 EAT</span>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Dataset</TableHead>
                    <TableHead>Layer</TableHead>
                    <TableHead>Completeness</TableHead>
                    <TableHead>Accuracy</TableHead>
                    <TableHead>Timeliness</TableHead>
                    <TableHead>Consistency</TableHead>
                    <TableHead>Overall</TableHead>
                    <TableHead className="text-center">Trend</TableHead>
                    <TableHead className="text-right">Issues</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingQuality ? Array(6).fill(0).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={9}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                  )) : qualityScores?.map(q => (
                    <TableRow key={q.id} className="group">
                      <TableCell>
                        <div className="font-medium text-xs">{q.dataset}</div>
                        <div className="text-[10px] text-muted-foreground">{q.source}</div>
                        {/* Issues on hover */}
                        {q.issues.length > 0 && (
                          <ul className="hidden group-hover:block mt-1 space-y-0.5">
                            {q.issues.map((issue, i) => (
                              <li key={i} className="text-[10px] text-destructive flex items-start gap-1">
                                <AlertTriangle className="h-2.5 w-2.5 shrink-0 mt-0.5" />{issue}
                              </li>
                            ))}
                          </ul>
                        )}
                      </TableCell>
                      <TableCell><LayerBadge layer={q.layer} /></TableCell>
                      <TableCell><QualityBar value={q.completeness} size="sm" /></TableCell>
                      <TableCell><QualityBar value={q.accuracy} size="sm" /></TableCell>
                      <TableCell><QualityBar value={q.timeliness} size="sm" /></TableCell>
                      <TableCell><QualityBar value={q.consistency} size="sm" /></TableCell>
                      <TableCell>
                        <span className={`font-mono font-bold text-sm ${q.overall >= 90 ? "text-emerald-400" : q.overall >= 75 ? "text-amber-400" : "text-destructive"}`}>
                          {q.overall.toFixed(1)}
                        </span>
                      </TableCell>
                      <TableCell className="text-center"><TrendIcon trend={q.trend} /></TableCell>
                      <TableCell className="text-right">
                        {q.issueCount > 0 ? (
                          <Badge variant="outline" className="text-[10px] text-destructive border-destructive/40 font-mono">
                            {q.issueCount} issue{q.issueCount > 1 ? "s" : ""}
                          </Badge>
                        ) : (
                          <span className="text-emerald-400 text-xs font-mono">✓ Clean</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>

          {/* Issue detail cards for degrading datasets */}
          {(qualityScores || []).filter(q => q.trend === "degrading" && q.issues.length > 0).length > 0 && (
            <div>
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-4 w-4" />Degrading Datasets — Active Issues
              </h3>
              <div className="space-y-2">
                {(qualityScores || []).filter(q => q.trend === "degrading").map(q => (
                  <Card key={q.id} className="border-destructive/30">
                    <CardContent className="pt-3 pb-3">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <TrendingDown className="h-4 w-4 text-destructive shrink-0" />
                          <span className="font-semibold text-sm">{q.dataset}</span>
                          <LayerBadge layer={q.layer} />
                        </div>
                        <span className="font-mono font-bold text-destructive text-sm">{q.overall.toFixed(1)}</span>
                      </div>
                      <ul className="space-y-1">
                        {q.issues.map((issue, i) => (
                          <li key={i} className="text-xs text-destructive/80 flex items-start gap-2">
                            <ArrowUpRight className="h-3 w-3 mt-0.5 shrink-0" />{issue}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

      </Tabs>
    </div>
  );
}
