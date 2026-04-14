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
  GraduationCap, UserCheck, CheckCircle2, XCircle, Wifi, WifiOff,
  AlertCircle, MapPin, BookOpen, Users, Activity, ChevronDown, ChevronUp,
  ArrowRightLeft, Banknote, Building2, BarChart2, Globe, Map,
  ExternalLink, FileText, Landmark, Satellite, TreePine,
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

  const [testingConn, setTestingConn] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, any>>({});
  const [expandedConn, setExpandedConn] = useState<string | null>(null);

  const { data: connectionList, isLoading: loadingConnections, refetch: refetchConnections } = useQuery<any[]>({
    queryKey: ["connections"],
    queryFn: () => fetch(`${BASE}/api/integration/connections`).then(r => r.json()),
  });

  const testConnection = async (id: string) => {
    setTestingConn(id);
    try {
      const result = await fetch(`${BASE}/api/integration/connections/${id}/test`, { method: "POST" }).then(r => r.json());
      setTestResults(prev => ({ ...prev, [id]: result }));
    } finally { setTestingConn(null); }
  };

  const { data: nemisConn, isLoading: loadingNemisConn } = useQuery<any>({
    queryKey: ["nemis-status"],
    queryFn: () => fetch(`${BASE}/api/integration/nemis/status`).then(r => r.json()),
  });
  const { data: nemisCounty, isLoading: loadingNemisCounty } = useQuery<any[]>({
    queryKey: ["nemis-county"],
    queryFn: () => fetch(`${BASE}/api/integration/nemis/enrollment-by-county`).then(r => r.json()),
  });
  const { data: nemisQuality, isLoading: loadingNemisQuality } = useQuery<any[]>({
    queryKey: ["nemis-quality"],
    queryFn: () => fetch(`${BASE}/api/integration/nemis/data-quality`).then(r => r.json()),
  });
  const { data: nemisRegistry, isLoading: loadingNemisRegistry } = useQuery<any[]>({
    queryKey: ["nemis-registry"],
    queryFn: () => fetch(`${BASE}/api/integration/nemis/school-registry`).then(r => r.json()),
  });
  const { data: nemisPipelines, isLoading: loadingNemisPipelines } = useQuery<any[]>({
    queryKey: ["nemis-pipelines"],
    queryFn: () => fetch(`${BASE}/api/integration/nemis/pipelines`).then(r => r.json()),
  });

  const { data: kuccpsConn, isLoading: loadingKuccpsConn } = useQuery<any>({
    queryKey: ["kuccps-status"],
    queryFn: () => fetch(`${BASE}/api/integration/kuccps/status`).then(r => r.json()),
  });
  const { data: kuccpsCounty, isLoading: loadingKuccpsCounty } = useQuery<any[]>({
    queryKey: ["kuccps-county"],
    queryFn: () => fetch(`${BASE}/api/integration/kuccps/placement-by-county`).then(r => r.json()),
  });
  const { data: kuccpsPrograms, isLoading: loadingKuccpsPrograms } = useQuery<any[]>({
    queryKey: ["kuccps-programs"],
    queryFn: () => fetch(`${BASE}/api/integration/kuccps/programs`).then(r => r.json()),
  });
  const { data: kuccpsRecon, isLoading: loadingKuccpsRecon } = useQuery<any[]>({
    queryKey: ["kuccps-recon"],
    queryFn: () => fetch(`${BASE}/api/integration/kuccps/reconciliation`).then(r => r.json()),
  });

  const { data: tscConn, isLoading: loadingTscConn } = useQuery<any>({
    queryKey: ["tsc-status"],
    queryFn: () => fetch(`${BASE}/api/integration/tsc/status`).then(r => r.json()),
  });
  const { data: tscCounty, isLoading: loadingTscCounty } = useQuery<any[]>({
    queryKey: ["tsc-county"],
    queryFn: () => fetch(`${BASE}/api/integration/tsc/deployment-by-county`).then(r => r.json()),
  });
  const { data: tscSubjects, isLoading: loadingTscSubjects } = useQuery<any[]>({
    queryKey: ["tsc-subjects"],
    queryFn: () => fetch(`${BASE}/api/integration/tsc/subject-shortfalls`).then(r => r.json()),
  });
  const { data: tscRecon, isLoading: loadingTscRecon } = useQuery<any[]>({
    queryKey: ["tsc-recon"],
    queryFn: () => fetch(`${BASE}/api/integration/tsc/reconciliation`).then(r => r.json()),
  });

  const { data: ifmisConn }        = useQuery<any>({ queryKey: ["ifmis-status"],        queryFn: () => fetch(`${BASE}/api/integration/ifmis/status`).then(r => r.json()) });
  const { data: ifmisDisbursements }= useQuery<any[]>({ queryKey: ["ifmis-disbursements"], queryFn: () => fetch(`${BASE}/api/integration/ifmis/disbursements`).then(r => r.json()) });
  const { data: ifmisFallback }    = useQuery<any[]>({ queryKey: ["ifmis-fallback"],    queryFn: () => fetch(`${BASE}/api/integration/ifmis/fallback`).then(r => r.json()) });

  const { data: imiStatus }        = useQuery<any>({ queryKey: ["imi-status"],        queryFn: () => fetch(`${BASE}/api/integration/institution-mis/status`).then(r => r.json()) });
  const { data: imiConnections }   = useQuery<any[]>({ queryKey: ["imi-connections"],   queryFn: () => fetch(`${BASE}/api/integration/institution-mis/connections`).then(r => r.json()) });
  const { data: imiDataTypes }     = useQuery<any[]>({ queryKey: ["imi-data-types"],   queryFn: () => fetch(`${BASE}/api/integration/institution-mis/data-types`).then(r => r.json()) });

  const { data: moeRegStatus }     = useQuery<any>({ queryKey: ["moe-reg-status"],     queryFn: () => fetch(`${BASE}/api/integration/moe-registry/status`).then(r => r.json()) });
  const { data: moeRegTypes }      = useQuery<any[]>({ queryKey: ["moe-reg-types"],    queryFn: () => fetch(`${BASE}/api/integration/moe-registry/school-types`).then(r => r.json()) });
  const { data: moeRegCounty }     = useQuery<any[]>({ queryKey: ["moe-reg-county"],   queryFn: () => fetch(`${BASE}/api/integration/moe-registry/county-coverage`).then(r => r.json()) });
  const { data: moeRegAnomalies }  = useQuery<any[]>({ queryKey: ["moe-reg-anomalies"],queryFn: () => fetch(`${BASE}/api/integration/moe-registry/anomalies`).then(r => r.json()) });

  const { data: knbsConn }         = useQuery<any>({ queryKey: ["knbs-status"],       queryFn: () => fetch(`${BASE}/api/integration/knbs/status`).then(r => r.json()) });
  const { data: knbsLabour }       = useQuery<any[]>({ queryKey: ["knbs-labour"],      queryFn: () => fetch(`${BASE}/api/integration/knbs/labour-data`).then(r => r.json()) });
  const { data: knbsSkills }       = useQuery<any[]>({ queryKey: ["knbs-skills"],      queryFn: () => fetch(`${BASE}/api/integration/knbs/skills-gap`).then(r => r.json()) });

  const { data: gisConn }          = useQuery<any>({ queryKey: ["gis-status"],        queryFn: () => fetch(`${BASE}/api/integration/gis/status`).then(r => r.json()) });
  const { data: gisCoverage }      = useQuery<any[]>({ queryKey: ["gis-coverage"],    queryFn: () => fetch(`${BASE}/api/integration/gis/coverage`).then(r => r.json()) });
  const { data: gisDatasets }      = useQuery<any[]>({ queryKey: ["gis-datasets"],    queryFn: () => fetch(`${BASE}/api/integration/gis/datasets`).then(r => r.json()) });
  const { data: gisSchoolMap }     = useQuery<any[]>({ queryKey: ["gis-school-map"],  queryFn: () => fetch(`${BASE}/api/integration/gis/school-mapping`).then(r => r.json()) });

  const triggerRerun = async (id: string) => {
    setRerunning(id);
    try {
      await fetch(`${BASE}/api/integration/pipelines/${id}/rerun`, { method: "PATCH" });
      await queryClient.invalidateQueries({ queryKey: ["integration-pipelines"] });
    } finally { setTimeout(() => setRerunning(null), 3500); }
  };

  const sectionMeta: Record<string, { title: string; description: string }> = {
    "overview":  { title: "Integration Overview",           description: "Aggregate health of all 14 ingestion pipelines, 47 datasets, and data quality across Bronze, Silver, and Gold layers." },
    "pipelines": { title: "Pipeline Monitor",               description: "Real-time status of all ingestion and transformation jobs — schedule, latency, SLA compliance, and rerun controls." },
    "catalog":   { title: "Data Catalog",                   description: "Browsable registry of all canonical datasets with field definitions, lineage, ownership, and refresh schedules." },
    "quality":   { title: "Quality Dashboard",              description: "Completeness, accuracy, timeliness, and consistency scores per dataset — with issue lists and trend indicators." },
    "nemis":     { title: "NEMIS Integration Link",         description: "Primary data source — National Education Management Information System. Live enrollment data, school registry validation, data quality scoring, and pipeline health across all 6 NEMIS sub-modules." },
    "kuccps":    { title: "KUCCPS Integration Link",        description: "Live data feed from the Kenya Universities & Colleges Central Placement Service — placement cycle analytics, county equity, program demand, and NEMIS reconciliation." },
    "tsc":         { title: "TSC Integration Link",           description: "Live connection to the Teachers Service Commission HRMS — deployment gaps by county, subject shortfalls, schema drift alerts, and NEMIS cross-system reconciliation." },
    "connections":    { title: "Connection Manager",              description: "Centralised management of all 8 external system connections — health monitoring, authentication status, SLA tracking, test controls, and incident alerts for every education sector integration." },
    "ifmis":          { title: "IFMIS / National Treasury Link",   description: "Integration with the Integrated Financial Management Information System — capitation disbursements by county, infrastructure grants, bursary flows, incident timeline, and manual fallback status." },
    "institution-mis":{ title: "Institution MIS Link",             description: "Federated connection to 140 university and college Management Information Systems — per-institution health, data completeness by type, response time distribution, and partial-data alerts." },
    "moe-registry":   { title: "MoE School Registry Link",         description: "Weekly SFTP registry export from the MoE Data Directorate — school type coverage, GPS completeness by county, NEMIS cross-validation anomalies, and registry integrity issues." },
    "knbs":           { title: "KNBS / KIPPRA Intelligence Link",  description: "Labour market and socioeconomic intelligence from KNBS and KIPPRA — employment absorption by sector, salary benchmarks, skills gap analysis, and graduate demand signals." },
    "gis":            { title: "IEBC / KNBS GIS Link",             description: "Geospatial boundary service — county, sub-county, and ward boundaries from the 2022 delimitation, school GPS mapping completeness, and geospatial dataset registry." },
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

        {/* ─── NEMIS ─── */}
        <TabsContent value="nemis" className="space-y-4">
          {/* Connection Health Banner */}
          {loadingNemisConn ? <Skeleton className="h-28 w-full" /> : nemisConn && (
            <Card className="border-l-4 border-l-emerald-500">
              <CardContent className="pt-4 pb-4">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <Wifi className="h-4 w-4 text-emerald-400" />
                      <span className="font-semibold text-sm">{nemisConn.connectionName}</span>
                      <Badge variant="outline" className="text-[10px] font-mono text-emerald-400 border-emerald-500/30">CONNECTED</Badge>
                      <Badge variant="outline" className="text-[10px] font-mono text-muted-foreground border-border">{nemisConn.environment}</Badge>
                      <Badge variant="outline" className="text-[10px] font-mono text-primary border-primary/30">API {nemisConn.apiVersion}</Badge>
                    </div>
                    <div className="text-xs font-mono text-muted-foreground">{nemisConn.endpoint}</div>
                    <div className="text-[10px] text-muted-foreground mt-1 flex items-center gap-4 flex-wrap">
                      <span>Auth: <span className="text-primary">{nemisConn.authMethod}</span></span>
                      <span>Last sync: <span className="text-primary font-mono">{new Date(nemisConn.lastSync).toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short" })}</span></span>
                      <span>Next: <span className="text-muted-foreground">{nemisConn.nextScheduled}</span></span>
                      <span>Freshness: <span className="text-emerald-400 font-mono">{nemisConn.dataFreshnessHours}h</span></span>
                    </div>
                  </div>
                  <div className="shrink-0 flex flex-col items-end gap-1">
                    <div className="text-[10px] text-muted-foreground">Quality: <span className="text-primary font-mono">{nemisConn.qualityScore}%</span></div>
                    <div className="text-[10px] text-muted-foreground">Fields mapped: <span className="text-primary font-mono">{nemisConn.fieldMapping.mappedFields}/{nemisConn.fieldMapping.sourceFields}</span></div>
                    <div className="text-[10px] text-muted-foreground">Unmapped: <span className={nemisConn.fieldMapping.unmapped > 0 ? "text-amber-400 font-mono" : "text-emerald-400 font-mono"}>{nemisConn.fieldMapping.unmapped}</span></div>
                    <div className="text-[10px] text-muted-foreground">Schema drift: <span className="text-emerald-400">None</span></div>
                  </div>
                </div>
                {/* Feed stats */}
                <div className="grid grid-cols-4 gap-2 mt-3">
                  {[
                    { label: "Records Ingested (Today)", value: formatNumber(nemisConn.totalRecordsIngested), cls: "" },
                    { label: "Rejected",     value: formatNumber(nemisConn.recordsRejected), cls: "text-amber-400" },
                    { label: "Total Enrolled (National)", value: formatNumber(nemisConn.modules.enrollment.records), cls: "text-primary" },
                    { label: "Schools in Registry",  value: formatNumber(nemisConn.modules.schoolRegistry.records), cls: "" },
                  ].map(m => (
                    <div key={m.label} className="bg-secondary/30 rounded p-2">
                      <div className="text-[10px] text-muted-foreground">{m.label}</div>
                      <div className={`font-mono text-xs font-semibold ${m.cls}`}>{m.value}</div>
                    </div>
                  ))}
                </div>
                {/* Sub-module status */}
                <div className="mt-3">
                  <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1.5">Sub-module Status</div>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(nemisConn.modules).map(([key, mod]: [string, any]) => (
                      <div key={key} className={`flex items-center gap-1.5 text-[10px] px-2 py-1 rounded border ${mod.active ? "border-emerald-500/30 bg-emerald-500/5" : "border-destructive/30 bg-destructive/5"}`}>
                        {mod.active ? <CheckCircle2 className="h-3 w-3 text-emerald-400" /> : <XCircle className="h-3 w-3 text-destructive" />}
                        <span className="capitalize">{key.replace(/([A-Z])/g, " $1").trim()}</span>
                        {mod.records > 0 && <span className="font-mono text-muted-foreground">{formatNumber(mod.records)}</span>}
                        {!mod.active && <span className="text-destructive font-mono">DISABLED</span>}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* NEMIS Pipeline Status */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><Workflow className="h-4 w-4 text-primary" />NEMIS Ingestion Pipelines</CardTitle>
              <CardDescription className="text-xs">Status of all 6 NEMIS sub-pipelines — schedule, last run, record counts</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <Table>
                <TableHeader><TableRow>
                  <TableHead className="pl-6">Pipeline</TableHead>
                  <TableHead>Schedule</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Records</TableHead>
                  <TableHead className="text-right">Failed</TableHead>
                  <TableHead className="text-right">Latency</TableHead>
                  <TableHead className="pr-6 text-right">Last Run</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {loadingNemisPipelines ? Array(6).fill(0).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-5 w-full" /></TableCell></TableRow>
                  )) : nemisPipelines?.map(p => {
                    const statusMap: Record<string, { cls: string; label: string }> = {
                      success:  { cls: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10", label: "SUCCESS" },
                      warning:  { cls: "text-amber-400 border-amber-500/30 bg-amber-500/10",       label: "WARNING" },
                      disabled: { cls: "text-muted-foreground border-border bg-secondary",         label: "DISABLED" },
                    };
                    const s = statusMap[p.status] ?? statusMap.disabled;
                    return (
                      <TableRow key={p.name} className={p.status === "disabled" ? "opacity-50" : p.status === "warning" ? "bg-amber-500/5" : ""}>
                        <TableCell className="pl-6 font-medium text-xs">{p.name}</TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">{p.schedule}</TableCell>
                        <TableCell><Badge variant="outline" className={`text-[10px] font-mono ${s.cls}`}>{s.label}</Badge></TableCell>
                        <TableCell className="text-right font-mono text-xs">{p.records > 0 ? formatNumber(p.records) : "—"}</TableCell>
                        <TableCell className="text-right font-mono text-xs">
                          {p.failed > 0 ? <span className="text-destructive">{formatNumber(p.failed)}</span> : <span className="text-muted-foreground">—</span>}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs text-muted-foreground">{p.latency}</TableCell>
                        <TableCell className="pr-6 text-right font-mono text-xs text-muted-foreground">
                          {p.lastRun ? new Date(p.lastRun).toLocaleString("en-KE", { dateStyle: "short", timeStyle: "short" }) : "—"}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Data Quality + Enrollment Table */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Data Quality Dimensions */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><BarChart4 className="h-4 w-4 text-primary" />NEMIS Data Quality Dimensions</CardTitle>
                <CardDescription className="text-xs">8 quality dimensions — score, trend, and affected records</CardDescription>
              </CardHeader>
              <CardContent className="p-4 space-y-2.5">
                {loadingNemisQuality ? Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-10 w-full" />) :
                nemisQuality?.map((q, i) => {
                  const color = q.score >= 90 ? "bg-emerald-500" : q.score >= 75 ? "bg-amber-500" : q.score > 0 ? "bg-destructive" : "bg-muted";
                  const textColor = q.score >= 90 ? "text-emerald-400" : q.score >= 75 ? "text-amber-400" : q.score > 0 ? "text-destructive" : "text-muted-foreground";
                  return (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-xs font-medium">{q.dimension}</span>
                        <div className="flex items-center gap-1.5">
                          <TrendIcon trend={q.trend} />
                          <span className={`font-mono text-xs ${textColor}`}>{q.score > 0 ? `${q.score}%` : "N/A"}</span>
                        </div>
                      </div>
                      <div className="w-full h-1 bg-secondary rounded-full overflow-hidden mb-0.5">
                        <div className={`h-full ${color} rounded-full`} style={{ width: `${q.score}%` }} />
                      </div>
                      <div className="text-[10px] text-muted-foreground">{q.affected}</div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* School Registry Issues */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><AlertCircle className="h-4 w-4 text-amber-500" />School Registry Integrity Issues</CardTitle>
                <CardDescription className="text-xs">Cross-validation of NEMIS school records against MoE registry and physical verification</CardDescription>
              </CardHeader>
              <CardContent className="p-4 space-y-2">
                {loadingNemisRegistry ? Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-12 w-full" />) :
                nemisRegistry?.map((r, i) => {
                  const sevColor = r.severity === "critical" ? "border-l-destructive bg-destructive/5"
                    : r.severity === "high" ? "border-l-orange-500 bg-orange-500/5"
                    : r.severity === "medium" ? "border-l-amber-500 bg-amber-500/5"
                    : "border-l-blue-500/50 bg-blue-500/5";
                  const statusColor = r.status === "resolved" ? "text-emerald-400" : r.status === "open" ? "text-destructive" : r.status === "investigating" ? "text-amber-400" : "text-blue-400";
                  return (
                    <div key={i} className={`border-l-4 rounded-r p-2.5 ${sevColor}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="text-xs mb-0.5">{r.issue}</div>
                          <div className="text-[10px] text-muted-foreground leading-relaxed">{r.action}</div>
                        </div>
                        <div className="shrink-0 flex flex-col items-end gap-1">
                          <span className="font-mono text-xs text-destructive">{formatNumber(r.count)}</span>
                          <span className={`text-[10px] font-mono uppercase ${statusColor}`}>{r.status.replace(/_/g, " ")}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          {/* Enrollment by County */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" />Enrollment Coverage by County — NEMIS Data</CardTitle>
              <CardDescription className="text-xs">Schools, enrolled learners, ERP rates, completion rates, gender parity, and data completeness per county</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">County</TableHead>
                    <TableHead className="text-right">Schools</TableHead>
                    <TableHead className="text-right">Enrolled</TableHead>
                    <TableHead>ERP Rate</TableHead>
                    <TableHead>Completion</TableHead>
                    <TableHead>Gender Parity</TableHead>
                    <TableHead>Completeness</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {loadingNemisCounty ? Array(6).fill(0).map((_, i) => (
                      <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-5 w-full" /></TableCell></TableRow>
                    )) : nemisCounty?.map(c => {
                      const lowErp = c.erpRate < 70;
                      const parityWarning = c.genderRatio < 0.85;
                      return (
                        <TableRow key={c.county} className={lowErp ? "bg-destructive/5" : ""}>
                          <TableCell className="pl-6 font-medium text-xs">{c.county}</TableCell>
                          <TableCell className="text-right font-mono text-xs">{formatNumber(c.totalSchools)}</TableCell>
                          <TableCell className="text-right font-mono text-xs">{formatNumber(c.enrolledLearners)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5">
                              <div className="w-12 h-1.5 bg-secondary rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${c.erpRate >= 90 ? "bg-emerald-500" : c.erpRate >= 70 ? "bg-amber-500" : "bg-destructive"}`}
                                  style={{ width: `${c.erpRate}%` }} />
                              </div>
                              <span className={`font-mono text-xs ${c.erpRate >= 90 ? "text-emerald-400" : c.erpRate >= 70 ? "text-amber-400" : "text-destructive"}`}>{c.erpRate}%</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5">
                              <div className="w-12 h-1.5 bg-secondary rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${c.completionRate >= 80 ? "bg-emerald-500" : c.completionRate >= 60 ? "bg-amber-500" : "bg-destructive"}`}
                                  style={{ width: `${c.completionRate}%` }} />
                              </div>
                              <span className={`font-mono text-xs ${c.completionRate >= 80 ? "text-emerald-400" : c.completionRate >= 60 ? "text-amber-400" : "text-destructive"}`}>{c.completionRate}%</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className={`font-mono text-xs ${parityWarning ? "text-destructive" : "text-muted-foreground"}`}>
                              {c.genderRatio.toFixed(2)} GPI
                            </span>
                            {parityWarning && <Badge variant="outline" className="ml-1 text-[10px] text-destructive border-destructive/30">LOW</Badge>}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5">
                              <div className="w-12 h-1.5 bg-secondary rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${c.dataCompleteness >= 95 ? "bg-emerald-500" : c.dataCompleteness >= 85 ? "bg-amber-500" : "bg-destructive"}`}
                                  style={{ width: `${c.dataCompleteness}%` }} />
                              </div>
                              <span className={`font-mono text-xs ${c.dataCompleteness >= 95 ? "text-emerald-400" : c.dataCompleteness >= 85 ? "text-amber-400" : "text-destructive"}`}>{c.dataCompleteness}%</span>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── KUCCPS ─── */}
        <TabsContent value="kuccps" className="space-y-4">
          {/* Connection Health Banner */}
          {loadingKuccpsConn ? <Skeleton className="h-24 w-full" /> : kuccpsConn && (
            <Card className={kuccpsConn.status === "connected" ? "border-l-4 border-l-emerald-500" : "border-l-4 border-l-destructive"}>
              <CardContent className="pt-4 pb-4">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      {kuccpsConn.status === "connected"
                        ? <Wifi className="h-4 w-4 text-emerald-400" />
                        : <WifiOff className="h-4 w-4 text-destructive" />}
                      <span className="font-semibold text-sm">{kuccpsConn.connectionName}</span>
                      <Badge variant="outline" className={`text-[10px] font-mono ${kuccpsConn.status === "connected" ? "text-emerald-400 border-emerald-500/30" : "text-destructive border-destructive/30"}`}>
                        {kuccpsConn.status.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="text-xs font-mono text-muted-foreground">{kuccpsConn.endpoint}</div>
                    <div className="text-[10px] text-muted-foreground mt-1 flex items-center gap-4 flex-wrap">
                      <span>Auth: <span className="text-primary">{kuccpsConn.authMethod}</span></span>
                      <span>Last sync: <span className="text-primary font-mono">{new Date(kuccpsConn.lastSync).toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short" })}</span></span>
                      <span>Next: <span className="text-muted-foreground">{kuccpsConn.nextScheduled}</span></span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <div className="text-right">
                      <div className="text-[10px] text-muted-foreground">Active Cycle</div>
                      <div className="font-semibold text-sm">{kuccpsConn.activeCycle}</div>
                      <Badge variant="outline" className="text-[10px] text-amber-400 border-amber-500/30 mt-0.5">{kuccpsConn.cycleStatus}</Badge>
                    </div>
                  </div>
                </div>
                {/* Feed stats */}
                <div className="grid grid-cols-4 gap-2 mt-3">
                  {[
                    { label: "Records Ingested", value: formatNumber(kuccpsConn.totalRecordsIngested), cls: "" },
                    { label: "Rejected", value: formatNumber(kuccpsConn.recordsRejected), cls: kuccpsConn.recordsRejected > 100 ? "text-destructive" : "text-amber-400" },
                    { label: "Data Quality", value: `${kuccpsConn.qualityScore}%`, cls: "text-emerald-400" },
                    { label: "Data Version", value: kuccpsConn.dataVersion, cls: "text-primary" },
                  ].map(m => (
                    <div key={m.label} className="bg-secondary/30 rounded p-2">
                      <div className="text-[10px] text-muted-foreground">{m.label}</div>
                      <div className={`font-mono text-xs font-semibold ${m.cls}`}>{m.value}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex items-center gap-4 flex-wrap text-[10px] text-muted-foreground">
                  <span>Fields mapped: <span className="text-primary font-mono">{kuccpsConn.fieldMapping.mappedFields}/{kuccpsConn.fieldMapping.sourceFields}</span></span>
                  <span>Unmapped: <span className={kuccpsConn.fieldMapping.unmapped > 0 ? "text-amber-400 font-mono" : "text-emerald-400 font-mono"}>{kuccpsConn.fieldMapping.unmapped}</span></span>
                  <span>Schema drift: <span className={kuccpsConn.schemaDrift ? "text-destructive" : "text-emerald-400"}>{kuccpsConn.schemaDrift ? "DETECTED" : "None"}</span></span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* County Placement Table */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" />Placement Outcomes by County — 2024 Main Cycle</CardTitle>
              <CardDescription className="text-xs">KUCCPS-sourced data · Applicants, placement rates, acceptance rates, and capacity utilisation</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">County</TableHead>
                    <TableHead className="text-right">Applicants</TableHead>
                    <TableHead className="text-right">Placed</TableHead>
                    <TableHead className="text-right">Unplaced</TableHead>
                    <TableHead>Placement Rate</TableHead>
                    <TableHead>Acceptance Rate</TableHead>
                    <TableHead className="text-right">Avg Cutoff</TableHead>
                    <TableHead>Capacity Used</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {loadingKuccpsCounty ? Array(6).fill(0).map((_, i) => (
                      <TableRow key={i}><TableCell colSpan={8}><Skeleton className="h-5 w-full" /></TableCell></TableRow>
                    )) : kuccpsCounty?.map(c => {
                      const lowPlacement = c.placementRate < 70;
                      return (
                        <TableRow key={c.county} className={lowPlacement ? "bg-destructive/5" : ""}>
                          <TableCell className="pl-6 font-medium text-xs">{c.county}</TableCell>
                          <TableCell className="text-right font-mono text-xs">{formatNumber(c.applicants)}</TableCell>
                          <TableCell className="text-right font-mono text-xs text-emerald-400">{formatNumber(c.placed)}</TableCell>
                          <TableCell className="text-right font-mono text-xs text-destructive">{formatNumber(c.unplaced)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5">
                              <div className="w-14 h-1.5 bg-secondary rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${c.placementRate >= 85 ? "bg-emerald-500" : c.placementRate >= 70 ? "bg-amber-500" : "bg-destructive"}`}
                                  style={{ width: `${c.placementRate}%` }} />
                              </div>
                              <span className={`font-mono text-xs ${c.placementRate >= 85 ? "text-emerald-400" : c.placementRate >= 70 ? "text-amber-400" : "text-destructive"}`}>{c.placementRate}%</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5">
                              <div className="w-14 h-1.5 bg-secondary rounded-full overflow-hidden">
                                <div className="h-full bg-primary rounded-full" style={{ width: `${c.acceptanceRate}%` }} />
                              </div>
                              <span className="font-mono text-xs text-primary">{c.acceptanceRate}%</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs">{c.avgCutoff}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5">
                              <div className="w-14 h-1.5 bg-secondary rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${c.capacityUsed >= 90 ? "bg-amber-500" : "bg-emerald-500"}`}
                                  style={{ width: `${c.capacityUsed}%` }} />
                              </div>
                              <span className="font-mono text-xs text-muted-foreground">{c.capacityUsed}%</span>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Programs + Reconciliation */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><BookOpen className="h-4 w-4 text-primary" />Programme Category Demand</CardTitle>
                <CardDescription className="text-xs">Offers vs acceptances · cutoff points and demand ratio</CardDescription>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">Category</TableHead>
                    <TableHead className="text-right">Offered</TableHead>
                    <TableHead className="text-right">Accepted</TableHead>
                    <TableHead>Acceptance</TableHead>
                    <TableHead className="text-right">Demand ×</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {loadingKuccpsPrograms ? Array(5).fill(0).map((_, i) => (
                      <TableRow key={i}><TableCell colSpan={5}><Skeleton className="h-5 w-full" /></TableCell></TableRow>
                    )) : kuccpsPrograms?.map(p => (
                      <TableRow key={p.category}>
                        <TableCell className="pl-6 text-xs font-medium">{p.category}</TableCell>
                        <TableCell className="text-right font-mono text-xs">{formatNumber(p.offered)}</TableCell>
                        <TableCell className="text-right font-mono text-xs text-emerald-400">{formatNumber(p.accepted)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <div className="w-12 h-1.5 bg-secondary rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${p.acceptanceRate >= 90 ? "bg-emerald-500" : p.acceptanceRate >= 75 ? "bg-amber-500" : "bg-destructive"}`}
                                style={{ width: `${p.acceptanceRate}%` }} />
                            </div>
                            <span className="font-mono text-xs text-muted-foreground">{p.acceptanceRate}%</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs">
                          <span className={p.demandRatio >= 3 ? "text-destructive" : p.demandRatio >= 2 ? "text-amber-400" : "text-emerald-400"}>
                            {p.demandRatio}×
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><ArrowRightLeft className="h-4 w-4 text-amber-500" />NEMIS ↔ KUCCPS Reconciliation</CardTitle>
                <CardDescription className="text-xs">Cross-system data integrity checks — placement feed vs NEMIS learner records</CardDescription>
              </CardHeader>
              <CardContent className="p-4 space-y-2">
                {loadingKuccpsRecon ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-12 w-full" />) :
                kuccpsRecon?.map((r, i) => {
                  const sevColor = r.severity === "critical" ? "border-l-destructive bg-destructive/5"
                    : r.severity === "high" ? "border-l-orange-500 bg-orange-500/5"
                    : r.severity === "warning" ? "border-l-amber-500 bg-amber-500/5"
                    : "border-l-blue-500/50 bg-blue-500/5";
                  const statusColor = r.status === "corrected" ? "text-emerald-400" : r.status === "expected" ? "text-muted-foreground" : r.status === "investigating" ? "text-amber-400" : "text-destructive";
                  return (
                    <div key={i} className={`border-l-4 rounded-r p-2.5 ${sevColor}`}>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs">{r.issue}</span>
                        <div className="shrink-0 flex flex-col items-end gap-1">
                          <span className="font-mono text-xs text-destructive">{formatNumber(r.count)}</span>
                          <span className={`text-[10px] font-mono uppercase ${statusColor}`}>{r.status.replace(/_/g, " ")}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ─── TSC ─── */}
        <TabsContent value="tsc" className="space-y-4">
          {/* Connection Health Banner */}
          {loadingTscConn ? <Skeleton className="h-28 w-full" /> : tscConn && (
            <Card className={tscConn.status === "connected" ? "border-l-4 border-l-emerald-500" : "border-l-4 border-l-amber-500"}>
              <CardContent className="pt-4 pb-4">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      {tscConn.status === "connected"
                        ? <Wifi className="h-4 w-4 text-emerald-400" />
                        : <Activity className="h-4 w-4 text-amber-400" />}
                      <span className="font-semibold text-sm">{tscConn.connectionName}</span>
                      <Badge variant="outline" className={`text-[10px] font-mono ${tscConn.status === "connected" ? "text-emerald-400 border-emerald-500/30" : "text-amber-400 border-amber-500/30"}`}>
                        {tscConn.status.toUpperCase()}
                      </Badge>
                      {tscConn.schemaDrift && (
                        <Badge variant="outline" className="text-[10px] font-mono text-destructive border-destructive/30">
                          SCHEMA DRIFT
                        </Badge>
                      )}
                    </div>
                    <div className="text-xs font-mono text-muted-foreground">{tscConn.endpoint}</div>
                    {tscConn.warningMessage && (
                      <div className="mt-2 text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded p-2 leading-relaxed">
                        <AlertCircle className="h-3 w-3 inline mr-1" />{tscConn.warningMessage}
                      </div>
                    )}
                    {tscConn.schemaDrift && tscConn.schemaDriftFields.length > 0 && (
                      <div className="mt-2 flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] text-muted-foreground">Affected fields:</span>
                        {tscConn.schemaDriftFields.map((f: string) => (
                          <code key={f} className="text-[10px] bg-destructive/10 text-destructive px-1.5 py-0.5 rounded font-mono">{f}</code>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="shrink-0 flex flex-col items-end gap-1">
                    <div className="text-[10px] text-muted-foreground">Last sync: <span className="text-primary font-mono">{new Date(tscConn.lastSync).toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short" })}</span></div>
                    <div className="text-[10px] text-muted-foreground">Schedule: <span className="text-muted-foreground">{tscConn.nextScheduled}</span></div>
                    <div className="text-[10px] text-muted-foreground">Quality: <span className="text-emerald-400 font-mono">{tscConn.qualityScore}%</span></div>
                    <div className="text-[10px] text-muted-foreground">Auth: <span className="text-muted-foreground">{tscConn.authMethod}</span></div>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2 mt-3">
                  {[
                    { label: "Records Ingested", value: formatNumber(tscConn.totalRecordsIngested), cls: "" },
                    { label: "Rejected", value: formatNumber(tscConn.recordsRejected), cls: "text-destructive" },
                    { label: "Fields Mapped", value: `${tscConn.fieldMapping.mappedFields}/${tscConn.fieldMapping.sourceFields}`, cls: "text-primary" },
                    { label: "Unmapped Fields", value: String(tscConn.fieldMapping.unmapped), cls: tscConn.fieldMapping.unmapped > 0 ? "text-amber-400" : "text-emerald-400" },
                  ].map(m => (
                    <div key={m.label} className="bg-secondary/30 rounded p-2">
                      <div className="text-[10px] text-muted-foreground">{m.label}</div>
                      <div className={`font-mono text-xs font-semibold ${m.cls}`}>{m.value}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Deployment by County */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><Users className="h-4 w-4 text-primary" />Teacher Deployment by County — TSC HRMS</CardTitle>
              <CardDescription className="text-xs">Approved vs deployed posts · deployment gap · pupil-teacher ratio vs target</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">County</TableHead>
                    <TableHead className="text-right">Approved</TableHead>
                    <TableHead className="text-right">Deployed</TableHead>
                    <TableHead className="text-right">Gap</TableHead>
                    <TableHead>Gap %</TableHead>
                    <TableHead>PTR</TableHead>
                    <TableHead>Subject Gaps</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {loadingTscCounty ? Array(6).fill(0).map((_, i) => (
                      <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-5 w-full" /></TableCell></TableRow>
                    )) : tscCounty?.map(c => {
                      const critical = c.gapPct >= 25;
                      const high = c.gapPct >= 10;
                      return (
                        <TableRow key={c.county} className={critical ? "bg-destructive/5" : high ? "bg-amber-500/5" : ""}>
                          <TableCell className="pl-6 font-medium text-xs">{c.county}</TableCell>
                          <TableCell className="text-right font-mono text-xs">{formatNumber(c.approved)}</TableCell>
                          <TableCell className="text-right font-mono text-xs">{formatNumber(c.deployed)}</TableCell>
                          <TableCell className="text-right font-mono text-xs text-destructive">{formatNumber(c.gap)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5">
                              <div className="w-12 h-1.5 bg-secondary rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${critical ? "bg-destructive" : high ? "bg-amber-500" : "bg-emerald-500"}`}
                                  style={{ width: `${Math.min(c.gapPct, 100)}%` }} />
                              </div>
                              <span className={`font-mono text-xs ${critical ? "text-destructive" : high ? "text-amber-400" : "text-emerald-400"}`}>{c.gapPct}%</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className={`font-mono text-xs ${c.ptr > 55 ? "text-destructive" : c.ptr > 40 ? "text-amber-400" : "text-emerald-400"}`}>{c.ptr}:1</span>
                            <span className="text-[10px] text-muted-foreground ml-1">/ 40:1</span>
                          </TableCell>
                          <TableCell>
                            {c.subject_gaps.length === 0
                              ? <span className="text-[10px] text-emerald-400">None</span>
                              : <div className="flex flex-wrap gap-1">
                                {c.subject_gaps.slice(0, 3).map((s: string) => (
                                  <Badge key={s} variant="outline" className="text-[10px] text-destructive border-destructive/30">{s}</Badge>
                                ))}
                                {c.subject_gaps.length > 3 && <Badge variant="outline" className="text-[10px] text-muted-foreground">+{c.subject_gaps.length - 3}</Badge>}
                              </div>
                            }
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Subject Shortfalls + Reconciliation */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><AlertCircle className="h-4 w-4 text-destructive" />National Subject Teacher Shortfalls</CardTitle>
                <CardDescription className="text-xs">TSC data — required vs deployed by subject area</CardDescription>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">Subject</TableHead>
                    <TableHead className="text-right">Required</TableHead>
                    <TableHead className="text-right">Deployed</TableHead>
                    <TableHead>Gap %</TableHead>
                    <TableHead className="text-right pr-6">Worst County</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {loadingTscSubjects ? Array(5).fill(0).map((_, i) => (
                      <TableRow key={i}><TableCell colSpan={5}><Skeleton className="h-5 w-full" /></TableCell></TableRow>
                    )) : tscSubjects?.sort((a, b) => b.pctGap - a.pctGap).map(s => (
                      <TableRow key={s.subject}>
                        <TableCell className="pl-6 text-xs font-medium">{s.subject}</TableCell>
                        <TableCell className="text-right font-mono text-xs">{formatNumber(s.requiredTeachers)}</TableCell>
                        <TableCell className="text-right font-mono text-xs">{formatNumber(s.deployed)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <div className="w-12 h-1.5 bg-secondary rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${s.pctGap >= 20 ? "bg-destructive" : s.pctGap >= 10 ? "bg-amber-500" : "bg-emerald-500"}`}
                                style={{ width: `${Math.min(s.pctGap, 100)}%` }} />
                            </div>
                            <span className={`font-mono text-xs ${s.pctGap >= 20 ? "text-destructive" : s.pctGap >= 10 ? "text-amber-400" : "text-emerald-400"}`}>{s.pctGap}%</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right text-xs text-muted-foreground pr-6">
                          {s.worstCounty} <span className="text-destructive font-mono">−{formatNumber(s.worstCountyGap)}</span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><ArrowRightLeft className="h-4 w-4 text-amber-500" />TSC ↔ NEMIS Reconciliation</CardTitle>
                <CardDescription className="text-xs">Cross-system teacher record integrity issues and resolution status</CardDescription>
              </CardHeader>
              <CardContent className="p-4 space-y-2">
                {loadingTscRecon ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-14 w-full" />) :
                tscRecon?.map((r, i) => {
                  const sevColor = r.severity === "critical" ? "border-l-destructive bg-destructive/5"
                    : r.severity === "high" ? "border-l-orange-500 bg-orange-500/5"
                    : r.severity === "warning" ? "border-l-amber-500 bg-amber-500/5"
                    : "border-l-blue-500/50 bg-blue-500/5";
                  const statusColor = r.status === "resolved" ? "text-emerald-400" : r.status === "open" ? "text-destructive" : r.status === "investigating" ? "text-amber-400" : "text-blue-400";
                  return (
                    <div key={i} className={`border-l-4 rounded-r p-2.5 ${sevColor}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="text-xs mb-0.5">{r.issue}</div>
                          <div className="text-[10px] text-muted-foreground leading-relaxed">{r.action}</div>
                        </div>
                        <div className="shrink-0 flex flex-col items-end gap-1">
                          <span className="font-mono text-xs text-destructive">{formatNumber(r.count)}</span>
                          <span className={`text-[10px] font-mono uppercase ${statusColor}`}>{r.status.replace(/_/g, " ")}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ─── CONNECTIONS ─── */}
        <TabsContent value="connections" className="space-y-4">

          {/* Summary strip */}
          {loadingConnections ? <Skeleton className="h-16 w-full" /> : connectionList && (() => {
            const total = connectionList.length;
            const connected = connectionList.filter(c => c.status === "connected").length;
            const warnings  = connectionList.filter(c => c.status === "warning").length;
            const errors    = connectionList.filter(c => c.status === "error").length;
            const avgHealth = (connectionList.reduce((s, c) => s + c.health, 0) / total).toFixed(1);
            return (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <Card className="border-l-4 border-l-primary/50"><CardContent className="pt-4 pb-3">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Total Systems</div>
                  <div className="text-2xl font-bold">{total}</div>
                  <div className="text-xs text-muted-foreground mt-1">External connections</div>
                </CardContent></Card>
                <Card className="border-l-4 border-l-emerald-500"><CardContent className="pt-4 pb-3">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Connected</div>
                  <div className="text-2xl font-bold text-emerald-400">{connected}</div>
                  <div className="text-xs text-muted-foreground mt-1">Healthy</div>
                </CardContent></Card>
                <Card className="border-l-4 border-l-amber-500"><CardContent className="pt-4 pb-3">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Warning</div>
                  <div className="text-2xl font-bold text-amber-400">{warnings}</div>
                  <div className="text-xs text-muted-foreground mt-1">Degraded</div>
                </CardContent></Card>
                <Card className="border-l-4 border-l-destructive"><CardContent className="pt-4 pb-3">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Error</div>
                  <div className="text-2xl font-bold text-destructive">{errors}</div>
                  <div className="text-xs text-muted-foreground mt-1">Down / expired</div>
                </CardContent></Card>
                <Card className="border-l-4 border-l-sky-500"><CardContent className="pt-4 pb-3">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Avg Health</div>
                  <div className="text-2xl font-bold text-sky-400">{avgHealth}%</div>
                  <div className="text-xs text-muted-foreground mt-1">Across all systems</div>
                </CardContent></Card>
              </div>
            );
          })()}

          {/* Top-level action bar */}
          <div className="flex items-center justify-between">
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">All External System Connections · Sorted by Severity</p>
            <Button variant="outline" size="sm" className="gap-2" onClick={() => refetchConnections()}>
              <RefreshCw className="h-3.5 w-3.5" />Refresh All
            </Button>
          </div>

          {/* Connection cards */}
          {loadingConnections ? Array(8).fill(0).map((_, i) => <Skeleton key={i} className="h-40 w-full" />) :
            (connectionList ?? []).map(conn => {
              const connSectionMap: Record<string, string> = {
                "conn-nemis": "nemis", "conn-tsc": "tsc", "conn-kuccps": "kuccps",
                "conn-ifmis": "ifmis", "conn-institution-mis": "institution-mis",
                "conn-moe-registry": "moe-registry", "conn-knbs": "knbs", "conn-iebc-knbs-geo": "gis",
              };
              const linkedSection = connSectionMap[conn.id];
              const isExpanded = expandedConn === conn.id;
              const isTesting  = testingConn === conn.id;
              const testResult = testResults[conn.id];

              const statusBg  = conn.status === "connected" ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                              : conn.status === "warning"   ? "bg-amber-500/10  border-amber-500/30  text-amber-400"
                                                            : "bg-destructive/10 border-destructive/30 text-destructive";
              const statusDot = conn.status === "connected" ? "bg-emerald-400"
                              : conn.status === "warning"   ? "bg-amber-400"
                                                            : "bg-destructive";
              const healthColor = conn.health >= 90 ? "text-emerald-400" : conn.health >= 70 ? "text-amber-400" : "text-destructive";
              const borderAccent = conn.status === "connected" ? "border-l-emerald-500"
                                 : conn.status === "warning"   ? "border-l-amber-500"
                                                               : "border-l-destructive";

              return (
                <Card key={conn.id} className={`border-l-4 ${borderAccent}`}>
                  <CardContent className="pt-4 pb-3 space-y-3">

                    {/* Row 1: Name + status + health + test button */}
                    <div className="flex flex-wrap items-start gap-3 justify-between">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${statusDot}`} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-sm text-foreground">{conn.name}</span>
                            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase tracking-wider ${statusBg}`}>
                              {conn.status}
                            </span>
                            <span className="text-[10px] text-muted-foreground bg-muted/40 px-1.5 py-0.5 rounded">{conn.category}</span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5 truncate">{conn.fullName}</p>
                          <p className="text-[11px] font-mono text-muted-foreground/70 mt-0.5 truncate">{conn.endpoint}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="text-right mr-1">
                          <div className={`text-lg font-bold font-mono ${healthColor}`}>{conn.health > 0 ? `${conn.health}%` : "—"}</div>
                          <div className="text-[10px] text-muted-foreground">Health</div>
                        </div>
                        <Button variant="outline" size="sm" className="text-xs h-7 px-2.5" disabled={isTesting}
                          onClick={() => testConnection(conn.id)}>
                          {isTesting ? <><RefreshCw className="h-3 w-3 animate-spin mr-1" />Testing…</> : "Test"}
                        </Button>
                        {linkedSection && (
                          <Button variant="outline" size="sm" className="text-xs h-7 px-2.5 gap-1 text-primary border-primary/30"
                            onClick={() => setSection(linkedSection)}>
                            <ExternalLink className="h-3 w-3" />View Link
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" className="text-xs h-7 px-2" onClick={() => setExpandedConn(isExpanded ? null : conn.id)}>
                          {isExpanded ? "Collapse ▲" : "Details ▼"}
                        </Button>
                      </div>
                    </div>

                    {/* Row 2: Key metadata strip */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-1 pl-5 text-xs">
                      <div><span className="text-muted-foreground">Owner: </span><span className="font-mono">{conn.owner}</span></div>
                      <div><span className="text-muted-foreground">Type: </span><span className="font-mono">{conn.type}</span></div>
                      <div><span className="text-muted-foreground">Auth: </span><span className="font-mono">{conn.authMethod}</span></div>
                      <div><span className="text-muted-foreground">Version: </span><span className="font-mono">{conn.apiVersion}</span></div>
                      <div><span className="text-muted-foreground">Schedule: </span><span className="font-mono">{conn.schedule}</span></div>
                      <div>
                        <span className="text-muted-foreground">Last sync: </span>
                        <span className="font-mono">{conn.lastSync ? new Date(conn.lastSync).toLocaleString("en-KE", { dateStyle: "short", timeStyle: "short" }) : "—"}</span>
                      </div>
                      <div><span className="text-muted-foreground">Uptime 30d: </span><span className={`font-mono ${conn.uptime30d >= 99 ? "text-emerald-400" : conn.uptime30d >= 95 ? "text-amber-400" : "text-destructive"}`}>{conn.uptime30d}%</span></div>
                      <div><span className="text-muted-foreground">Rate limit: </span><span className="font-mono">{conn.rateLimit}</span></div>
                    </div>

                    {/* Row 3: SLA bar */}
                    <div className="pl-5">
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider w-20 shrink-0">Latency SLA</span>
                        <div className="flex-1 h-1.5 bg-muted/30 rounded-full overflow-hidden">
                          {conn.avgLatencyMs > 0 ? (
                            <div className={`h-full rounded-full ${conn.avgLatencyMs <= conn.slaTarget * 1000 ? "bg-emerald-500" : "bg-destructive"}`}
                              style={{ width: `${Math.min(100, (conn.avgLatencyMs / (conn.slaTarget * 1000)) * 100).toFixed(0)}%` }} />
                          ) : (
                            <div className="h-full w-full bg-muted/50" />
                          )}
                        </div>
                        <span className="text-[10px] font-mono text-muted-foreground shrink-0">
                          {conn.avgLatencyMs > 0 ? `${(conn.avgLatencyMs / 1000).toFixed(0)}s avg / ${conn.slaTarget}s SLA` : "No data"}
                        </span>
                      </div>
                    </div>

                    {/* Row 4: Dependent modules */}
                    <div className="pl-5 flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Used by:</span>
                      {conn.dependentModules.map((m: string) => (
                        <span key={m} className="text-[10px] bg-primary/10 border border-primary/20 text-primary px-1.5 py-0.5 rounded font-mono">{m}</span>
                      ))}
                      <span className="text-[10px] text-muted-foreground ml-1">· {conn.pipelinesCount} pipeline{conn.pipelinesCount !== 1 ? "s" : ""}</span>
                    </div>

                    {/* Incident alert */}
                    {conn.lastIncident && (
                      <div className="pl-5">
                        <div className="flex items-start gap-2 bg-destructive/10 border border-destructive/30 rounded px-3 py-2">
                          <AlertTriangle className="h-3.5 w-3.5 text-destructive mt-0.5 shrink-0" />
                          <p className="text-xs text-destructive">{conn.lastIncident}</p>
                        </div>
                      </div>
                    )}

                    {/* Test result */}
                    {testResult && (
                      <div className="pl-5">
                        <div className={`flex items-start gap-2 rounded px-3 py-2 border ${testResult.success ? "bg-emerald-500/10 border-emerald-500/30" : "bg-destructive/10 border-destructive/30"}`}>
                          <CheckCircle className={`h-3.5 w-3.5 mt-0.5 shrink-0 ${testResult.success ? "text-emerald-400" : "text-destructive"}`} />
                          <div className="text-xs">
                            <span className={testResult.success ? "text-emerald-400" : "text-destructive"}>{testResult.message}</span>
                            {testResult.latencyMs && <span className="text-muted-foreground ml-2">· {(testResult.latencyMs / 1000).toFixed(1)}s</span>}
                            <span className="text-muted-foreground ml-2">· Tested {new Date(testResult.tested).toLocaleTimeString("en-KE")}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Expanded details */}
                    {isExpanded && (
                      <div className="pl-5 space-y-3 border-t border-border/30 pt-3 mt-1">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                          {/* Auth & credentials */}
                          <div className="space-y-2">
                            <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Authentication</p>
                            <div className="space-y-1 text-xs">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Method</span>
                                <span className="font-mono text-right max-w-xs text-foreground">{conn.authMethod}</span>
                              </div>
                              {conn.authExpiry && (
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Token Expiry</span>
                                  <span className={`font-mono ${new Date(conn.authExpiry) < new Date() ? "text-destructive" : "text-amber-400"}`}>{conn.authExpiry}</span>
                                </div>
                              )}
                              {conn.certExpiry && (
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Certificate Expiry</span>
                                  <span className="font-mono text-amber-400">{conn.certExpiry}</span>
                                </div>
                              )}
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">IP Whitelist</span>
                                <span className={`font-mono ${conn.ipWhitelist ? "text-emerald-400" : "text-muted-foreground"}`}>{conn.ipWhitelist ? "Enabled" : "Not required"}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Environment</span>
                                <span className="font-mono text-foreground">{conn.environment}</span>
                              </div>
                            </div>
                          </div>

                          {/* Contact & data volume */}
                          <div className="space-y-2">
                            <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Contact & Data</p>
                            <div className="space-y-1 text-xs">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Team</span>
                                <span className="font-mono text-foreground">{conn.contactTeam}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Email</span>
                                <span className="font-mono text-primary">{conn.contactEmail}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Data Volume</span>
                                <span className="font-mono text-foreground text-right max-w-xs">{conn.dataVolume}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Next Sync</span>
                                <span className="font-mono text-foreground">{conn.nextSync}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Alert configuration */}
                        <div>
                          <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-2">Alert Configuration</p>
                          <div className="flex items-center gap-4 flex-wrap text-xs">
                            <div className="flex items-center gap-1.5">
                              <div className={`w-2 h-2 rounded-full ${conn.alerts.failureNotify ? "bg-emerald-400" : "bg-muted"}`} />
                              <span className="text-muted-foreground">Failure notify:</span>
                              <span className={conn.alerts.failureNotify ? "text-emerald-400" : "text-muted-foreground"}>{conn.alerts.failureNotify ? "On" : "Off"}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <div className={`w-2 h-2 rounded-full ${conn.alerts.slaBreachNotify ? "bg-emerald-400" : "bg-muted"}`} />
                              <span className="text-muted-foreground">SLA breach notify:</span>
                              <span className={conn.alerts.slaBreachNotify ? "text-emerald-400" : "text-muted-foreground"}>{conn.alerts.slaBreachNotify ? "On" : "Off"}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-muted-foreground">Latency threshold:</span>
                              <span className="font-mono">{(conn.alerts.latencyThresholdMs / 1000).toFixed(0)}s</span>
                            </div>
                          </div>
                        </div>

                        {/* Tags */}
                        <div className="flex items-center gap-2 flex-wrap">
                          {conn.tags.map((tag: string) => (
                            <span key={tag} className="text-[10px] bg-muted/40 border border-border/40 text-muted-foreground px-2 py-0.5 rounded-full font-mono">#{tag}</span>
                          ))}
                        </div>
                      </div>
                    )}

                  </CardContent>
                </Card>
              );
            })
          }

        </TabsContent>

        {/* ─── IFMIS / TREASURY ─── */}
        <TabsContent value="ifmis" className="space-y-4">
          {ifmisConn && (
            <div className="border border-destructive/40 bg-destructive/10 rounded-lg p-4 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <Banknote className="h-4 w-4 text-destructive" />
                    <span className="font-semibold">{ifmisConn.system}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase bg-destructive/20 border-destructive/40 text-destructive">ERROR</span>
                    <span className="text-[10px] bg-muted/30 border border-border/40 text-muted-foreground px-1.5 py-0.5 rounded font-mono">{ifmisConn.environment}</span>
                  </div>
                  <p className="text-xs font-mono text-muted-foreground">{ifmisConn.endpoint}</p>
                  <p className="text-xs text-muted-foreground mt-1">Auth: {ifmisConn.authMethod} · API v{ifmisConn.apiVersion}</p>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-2xl font-bold text-destructive font-mono">{ifmisConn.daysSinceBreach}d</div>
                  <div className="text-[10px] text-muted-foreground">SLA breach</div>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div><span className="text-muted-foreground">Last sync: </span><span className="font-mono text-muted-foreground/80">{new Date(ifmisConn.lastSuccessfulSync).toLocaleString("en-KE", { dateStyle: "short", timeStyle: "short" })}</span></div>
                <div><span className="text-muted-foreground">Token expired: </span><span className="font-mono text-destructive">{ifmisConn.tokenExpiredAt.split("T")[0]}</span></div>
                <div><span className="text-muted-foreground">Renewal ticket: </span><span className="font-mono text-amber-400">{ifmisConn.pendingTicket}</span></div>
                <div><span className="text-muted-foreground">Escalated to: </span><span className="font-mono">{ifmisConn.escalatedTo}</span></div>
              </div>
            </div>
          )}

          {/* Incident Timeline */}
          {ifmisConn?.incidentTimeline && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Clock className="h-4 w-4 text-destructive" />Incident Timeline</CardTitle>
                <CardDescription className="text-xs">Chronological record of the IFMIS token expiry and recovery actions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {ifmisConn.incidentTimeline.map((ev: any, i: number) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-1 shrink-0 ${ev.severity === "critical" ? "bg-destructive" : ev.severity === "high" ? "bg-amber-400" : "bg-muted-foreground"}`} />
                    <span className="font-mono text-xs text-muted-foreground shrink-0 w-24">{ev.date}</span>
                    <span className={`text-xs ${ev.severity === "critical" ? "text-destructive" : ev.severity === "high" ? "text-amber-400" : "text-muted-foreground"}`}>{ev.event}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Last known disbursements */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-400" />Last Known Disbursements (Oct 2024 — Stale)
              </CardTitle>
              <CardDescription className="text-xs">Data from final successful sync 2024-10-29. Not refreshed. Figures in KES.</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">County</TableHead>
                    <TableHead className="text-right">Primary Cap</TableHead>
                    <TableHead className="text-right">Secondary Cap</TableHead>
                    <TableHead className="text-right">TVET Cap</TableHead>
                    <TableHead className="text-right">Infra Grant</TableHead>
                    <TableHead className="text-right pr-6">Equity Bursary</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {(ifmisDisbursements ?? []).map((d: any) => (
                      <TableRow key={d.county}>
                        <TableCell className="pl-6 font-medium text-xs">{d.county}</TableCell>
                        <TableCell className="text-right font-mono text-xs">{(d.primaryCap / 1000000).toFixed(1)}M</TableCell>
                        <TableCell className="text-right font-mono text-xs">{(d.secondaryCap / 1000000).toFixed(1)}M</TableCell>
                        <TableCell className="text-right font-mono text-xs">{(d.tvetCap / 1000000).toFixed(1)}M</TableCell>
                        <TableCell className="text-right font-mono text-xs">{(d.infraGrant / 1000000).toFixed(1)}M</TableCell>
                        <TableCell className="text-right font-mono text-xs text-amber-400 pr-6">{(d.equityBursary / 1000000).toFixed(1)}M</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Manual fallback */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><FileText className="h-4 w-4 text-primary" />Manual Fallback — County Officer Uploads</CardTitle>
              <CardDescription className="text-xs">Excel uploads from county directors while API connection is down</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <Table>
                <TableHeader><TableRow>
                  <TableHead className="pl-6">County</TableHead>
                  <TableHead>Uploaded By</TableHead>
                  <TableHead>Upload Date</TableHead>
                  <TableHead className="text-right">Records</TableHead>
                  <TableHead className="pr-6">Verified</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {(ifmisFallback ?? []).map((f: any) => (
                    <TableRow key={f.county}>
                      <TableCell className="pl-6 font-medium text-xs">{f.county}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{f.uploadedBy}</TableCell>
                      <TableCell className={`font-mono text-xs ${f.uploadDate ? "text-foreground" : "text-destructive"}`}>{f.uploadDate ?? "Not received"}</TableCell>
                      <TableCell className={`text-right font-mono text-xs ${f.records > 0 ? "text-foreground" : "text-destructive"}`}>{f.records > 0 ? formatNumber(f.records) : "—"}</TableCell>
                      <TableCell className="pr-6">
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase ${f.verified ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" : "bg-amber-500/15 border-amber-500/30 text-amber-400"}`}>{f.verified ? "Verified" : "Pending"}</span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="px-6 pt-2 text-xs text-muted-foreground italic">{(ifmisFallback ?? []).filter((f: any) => !f.uploadDate).length} counties have not uploaded — manual follow-up required.</div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── INSTITUTION MIS ─── */}
        <TabsContent value="institution-mis" className="space-y-4">
          {imiStatus && (
            <div className="border border-amber-500/40 bg-amber-500/10 rounded-lg p-4 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <Building2 className="h-4 w-4 text-amber-400" />
                    <span className="font-semibold">{imiStatus.system}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase bg-amber-500/20 border-amber-500/40 text-amber-400">WARNING</span>
                    <span className="text-[10px] bg-muted/30 border border-border/40 text-muted-foreground px-1.5 py-0.5 rounded font-mono">Federated</span>
                  </div>
                  <p className="text-xs font-mono text-muted-foreground">{imiStatus.gateway}</p>
                  <p className="text-xs text-muted-foreground mt-1">Auth: {imiStatus.authMethod} · v{imiStatus.apiVersion}</p>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-2xl font-bold text-amber-400 font-mono">{imiStatus.health}%</div>
                  <div className="text-[10px] text-muted-foreground">Health</div>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
                {[
                  { label: "Total", value: imiStatus.totalInstitutions, color: "" },
                  { label: "Responded", value: imiStatus.responded, color: "text-emerald-400" },
                  { label: "Failed / Timeout", value: imiStatus.failed, color: "text-destructive" },
                  { label: "Partial Data", value: imiStatus.partialData, color: "text-amber-400" },
                  { label: "SLA Target", value: `${(imiStatus.slaMs/1000).toFixed(0)}s`, color: "" },
                ].map(s => (
                  <div key={s.label} className="bg-muted/20 rounded px-3 py-2">
                    <div className="text-[10px] text-muted-foreground">{s.label}</div>
                    <div className={`text-lg font-bold font-mono ${s.color}`}>{s.value}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Per-institution status */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><Building2 className="h-4 w-4 text-primary" />Institution Connection Status</CardTitle>
              <CardDescription className="text-xs">Last nightly run · 22:00 EAT · 2024-11-13</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <Table>
                <TableHeader><TableRow>
                  <TableHead className="pl-6">Institution</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Response</TableHead>
                  <TableHead className="text-right">Records</TableHead>
                  <TableHead className="text-right pr-6">Completeness</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {(imiConnections ?? []).map((inst: any) => (
                    <TableRow key={inst.id}>
                      <TableCell className="pl-6 font-medium text-xs">{inst.name}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{inst.type}</TableCell>
                      <TableCell>
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase ${
                          inst.status === "connected" ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" :
                          inst.status === "timeout" ? "bg-destructive/15 border-destructive/30 text-destructive" :
                          inst.status === "partial" ? "bg-amber-500/15 border-amber-500/30 text-amber-400" : "bg-muted/30 border-border/40 text-muted-foreground"
                        }`}>{inst.status}</span>
                      </TableCell>
                      <TableCell className={`text-right font-mono text-xs ${inst.responseMs ? (inst.responseMs > 240000 ? "text-destructive" : inst.responseMs > 180000 ? "text-amber-400" : "text-emerald-400") : "text-destructive"}`}>
                        {inst.responseMs ? `${(inst.responseMs/1000).toFixed(0)}s` : "Timeout"}
                      </TableCell>
                      <TableCell className={`text-right font-mono text-xs ${inst.records > 0 ? "text-foreground" : "text-destructive"}`}>{inst.records > 0 ? formatNumber(inst.records) : "—"}</TableCell>
                      <TableCell className={`text-right font-mono text-xs pr-6 ${inst.completeness ? (inst.completeness >= 95 ? "text-emerald-400" : inst.completeness >= 80 ? "text-amber-400" : "text-destructive") : "text-destructive"}`}>
                        {inst.completeness ? `${inst.completeness}%` : "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Data types coverage */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><Database className="h-4 w-4 text-primary" />Data Type Coverage Across All Institutions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {(imiDataTypes ?? []).map((dt: any) => (
                <div key={dt.dataType}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium">{dt.dataType}</span>
                      {dt.criticalGap && <span className="text-[10px] bg-destructive/15 border border-destructive/30 text-destructive px-1.5 py-0.5 rounded font-mono uppercase">Critical Gap</span>}
                    </div>
                    <span className="text-xs text-muted-foreground font-mono">{dt.freshness} refresh</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-muted/30 rounded-full overflow-hidden flex">
                      <div className="h-full bg-emerald-500" style={{ width: `${(dt.covered / 140) * 100}%` }} />
                      <div className="h-full bg-amber-500" style={{ width: `${(dt.partial / 140) * 100}%` }} />
                      <div className="h-full bg-destructive/60" style={{ width: `${(dt.missing / 140) * 100}%` }} />
                    </div>
                    <div className="text-[10px] font-mono text-muted-foreground shrink-0 w-40 text-right">
                      <span className="text-emerald-400">{dt.covered}</span> · <span className="text-amber-400">{dt.partial} partial</span> · <span className="text-destructive">{dt.missing} missing</span>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── MOE REGISTRY ─── */}
        <TabsContent value="moe-registry" className="space-y-4">
          {moeRegStatus && (
            <div className="border border-emerald-500/40 bg-emerald-500/10 rounded-lg p-4 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <BookMarked className="h-4 w-4 text-emerald-400" />
                    <span className="font-semibold">{moeRegStatus.system}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase bg-emerald-500/20 border-emerald-500/30 text-emerald-400">CONNECTED</span>
                    <span className="text-[10px] bg-muted/30 border border-border/40 text-muted-foreground px-1.5 py-0.5 rounded font-mono">SFTP File Transfer</span>
                  </div>
                  <p className="text-xs font-mono text-muted-foreground">{moeRegStatus.sftpHost}</p>
                  <p className="text-xs text-muted-foreground mt-1">Auth: {moeRegStatus.authMethod} · Last file: {moeRegStatus.lastFileName} ({moeRegStatus.lastFileSize})</p>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-2xl font-bold text-emerald-400 font-mono">{moeRegStatus.health}%</div>
                  <div className="text-[10px] text-muted-foreground">Health</div>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                {[
                  { label: "Total Schools", value: formatNumber(moeRegStatus.totalSchools) },
                  { label: "Last Export", value: new Date(moeRegStatus.lastExport).toLocaleString("en-KE", { dateStyle: "short", timeStyle: "short" }) },
                  { label: "Next Export", value: new Date(moeRegStatus.nextExport).toLocaleString("en-KE", { dateStyle: "short", timeStyle: "short" }) },
                  { label: "Cert Expiry", value: moeRegStatus.certExpiry },
                ].map(s => (
                  <div key={s.label} className="bg-muted/20 rounded px-3 py-2">
                    <div className="text-[10px] text-muted-foreground">{s.label}</div>
                    <div className="text-sm font-bold font-mono">{s.value}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* School types */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><BookMarked className="h-4 w-4 text-primary" />School Type Registry</CardTitle>
              <CardDescription className="text-xs">Count, GPS completeness, and NEMIS linkage by school category</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <Table>
                <TableHeader><TableRow>
                  <TableHead className="pl-6">School Type</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">With GPS</TableHead>
                  <TableHead>GPS Completeness</TableHead>
                  <TableHead className="text-right pr-6">NEMIS Linked</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {(moeRegTypes ?? []).map((t: any) => (
                    <TableRow key={t.type}>
                      <TableCell className="pl-6 font-medium text-xs">{t.type}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{formatNumber(t.count)}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{formatNumber(t.withGPS)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-1.5 bg-muted/30 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${t.gpsCompleteness >= 90 ? "bg-emerald-500" : t.gpsCompleteness >= 75 ? "bg-amber-500" : "bg-destructive"}`}
                              style={{ width: `${t.gpsCompleteness}%` }} />
                          </div>
                          <span className={`text-xs font-mono ${t.gpsCompleteness >= 90 ? "text-emerald-400" : t.gpsCompleteness >= 75 ? "text-amber-400" : "text-destructive"}`}>{t.gpsCompleteness}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-emerald-400 pr-6">{formatNumber(t.nemisLinked)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* County coverage */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" />Registry Coverage by County</CardTitle>
            </CardHeader>
            <CardContent className="px-0">
              <Table>
                <TableHeader><TableRow>
                  <TableHead className="pl-6">County</TableHead>
                  <TableHead className="text-right">Total Schools</TableHead>
                  <TableHead className="text-right">Registered</TableHead>
                  <TableHead className="text-right">GPS Complete</TableHead>
                  <TableHead className="pr-6">Registry Score</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {(moeRegCounty ?? []).map((c: any) => (
                    <TableRow key={c.county}>
                      <TableCell className="pl-6 font-medium text-xs">{c.county}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{formatNumber(c.total)}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{formatNumber(c.registered)}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{formatNumber(c.gpsComplete)}</TableCell>
                      <TableCell className="pr-6">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-1.5 bg-muted/30 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${c.registryScore >= 95 ? "bg-emerald-500" : c.registryScore >= 80 ? "bg-amber-500" : "bg-destructive"}`}
                              style={{ width: `${c.registryScore}%` }} />
                          </div>
                          <span className={`text-xs font-mono ${c.registryScore >= 95 ? "text-emerald-400" : c.registryScore >= 80 ? "text-amber-400" : "text-destructive"}`}>{c.registryScore}%</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Anomalies */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-amber-400" />Registry Integrity Issues</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {(moeRegAnomalies ?? []).map((a: any, i: number) => (
                <div key={i} className={`flex items-start gap-3 p-3 rounded border ${a.severity === "critical" ? "bg-destructive/10 border-destructive/30" : a.severity === "high" ? "bg-amber-500/10 border-amber-500/30" : "bg-muted/20 border-border/30"}`}>
                  <div className={`shrink-0 font-bold font-mono text-sm w-8 text-right ${a.severity === "critical" ? "text-destructive" : a.severity === "high" ? "text-amber-400" : "text-muted-foreground"}`}>{a.count}</div>
                  <div className="min-w-0">
                    <div className={`text-xs font-medium ${a.severity === "critical" ? "text-destructive" : a.severity === "high" ? "text-amber-400" : "text-foreground"}`}>{a.type}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{a.action}</div>
                  </div>
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase shrink-0 ${a.severity === "critical" ? "bg-destructive/15 border-destructive/30 text-destructive" : a.severity === "high" ? "bg-amber-500/15 border-amber-500/30 text-amber-400" : "bg-muted/30 border-border/40 text-muted-foreground"}`}>{a.severity}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── KNBS / KIPPRA ─── */}
        <TabsContent value="knbs" className="space-y-4">
          {knbsConn && (
            <div className="border border-emerald-500/40 bg-emerald-500/10 rounded-lg p-4 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <BarChart2 className="h-4 w-4 text-emerald-400" />
                    <span className="font-semibold">{knbsConn.system}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase bg-emerald-500/20 border-emerald-500/30 text-emerald-400">CONNECTED</span>
                  </div>
                  <p className="text-xs font-mono text-muted-foreground">KNBS: {knbsConn.knbsEndpoint} · KIPPRA: {knbsConn.kippraEndpoint}</p>
                  <p className="text-xs text-muted-foreground mt-1">KNBS Auth: {knbsConn.authMethodKnbs} · KIPPRA Auth: {knbsConn.authMethodKippra} · API key expires: {knbsConn.apiKeyExpiry}</p>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-2xl font-bold text-emerald-400 font-mono">{knbsConn.health}%</div>
                  <div className="text-[10px] text-muted-foreground">Health</div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 text-xs">
                {[
                  { label: "Last Sync", value: new Date(knbsConn.lastSync).toLocaleString("en-KE", { dateStyle: "short", timeStyle: "short" }) },
                  { label: "Next Sync", value: knbsConn.nextSync },
                  { label: "30d Uptime", value: `${knbsConn.uptime30d}%` },
                ].map(s => (
                  <div key={s.label} className="bg-muted/20 rounded px-3 py-2">
                    <div className="text-[10px] text-muted-foreground">{s.label}</div>
                    <div className="text-sm font-bold font-mono">{s.value}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Labour market */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><BarChart2 className="h-4 w-4 text-primary" />Labour Market by Sector — KNBS Q3 2024</CardTitle>
              <CardDescription className="text-xs">Employed, unemployed, absorption rate, and average salary by economic sector</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <Table>
                <TableHeader><TableRow>
                  <TableHead className="pl-6">Sector</TableHead>
                  <TableHead className="text-right">Employed</TableHead>
                  <TableHead className="text-right">Unemployed</TableHead>
                  <TableHead className="text-right">Absorption</TableHead>
                  <TableHead className="text-right">Avg Salary</TableHead>
                  <TableHead className="pr-6">Demand</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {(knbsLabour ?? []).sort((a: any, b: any) => b.absorptionRate - a.absorptionRate).map((s: any) => (
                    <TableRow key={s.sector}>
                      <TableCell className="pl-6 font-medium text-xs">{s.sector}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{formatNumber(s.employed)}</TableCell>
                      <TableCell className="text-right font-mono text-xs text-destructive">{formatNumber(s.unemployed)}</TableCell>
                      <TableCell className={`text-right font-mono text-xs ${s.absorptionRate >= 90 ? "text-emerald-400" : s.absorptionRate >= 80 ? "text-amber-400" : "text-destructive"}`}>{s.absorptionRate}%</TableCell>
                      <TableCell className="text-right font-mono text-xs">KES {formatNumber(s.avgSalaryKES)}</TableCell>
                      <TableCell className="pr-6">
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase ${
                          s.demand === "critical" ? "bg-rose-500/15 border-rose-500/30 text-rose-400" :
                          s.demand === "high" ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" :
                          s.demand === "medium" ? "bg-amber-500/15 border-amber-500/30 text-amber-400" :
                          "bg-muted/30 border-border/40 text-muted-foreground"
                        }`}>{s.demand}</span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Skills gap */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-amber-400" />Skills Gap Analysis — Demand vs Supply Index</CardTitle>
              <CardDescription className="text-xs">Demand score vs supply score (0–100) — gap = unmet demand. Red = oversupply.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {(knbsSkills ?? []).sort((a: any, b: any) => b.gapScore - a.gapScore).map((sk: any) => (
                <div key={sk.skill}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-medium">{sk.skill}</span>
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase ${
                        sk.urgency === "critical" ? "bg-rose-500/15 border-rose-500/30 text-rose-400" :
                        sk.urgency === "high" ? "bg-amber-500/15 border-amber-500/30 text-amber-400" :
                        sk.urgency === "oversupply" ? "bg-muted/30 border-border/40 text-muted-foreground" :
                        "bg-primary/15 border-primary/30 text-primary"
                      }`}>{sk.urgency}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs shrink-0">
                      <span className="text-muted-foreground">Linked: </span>
                      <span className="font-mono text-primary">{sk.linkedProgram}</span>
                      <span className={`font-bold font-mono ${sk.gapScore > 0 ? "text-destructive" : "text-muted-foreground"}`}>Gap: {sk.gapScore > 0 ? `+${sk.gapScore}` : sk.gapScore}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground w-12 shrink-0">Demand</span>
                    <div className="flex-1 h-2 bg-muted/30 rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${sk.demandScore}%` }} />
                    </div>
                    <span className="text-[10px] font-mono w-8 text-right">{sk.demandScore}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-muted-foreground w-12 shrink-0">Supply</span>
                    <div className="flex-1 h-2 bg-muted/30 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${sk.gapScore < 0 ? "bg-muted-foreground" : "bg-emerald-500"}`} style={{ width: `${sk.supplyScore}%` }} />
                    </div>
                    <span className="text-[10px] font-mono w-8 text-right">{sk.supplyScore}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── GIS ─── */}
        <TabsContent value="gis" className="space-y-4">
          {gisConn && (
            <div className="border border-emerald-500/40 bg-emerald-500/10 rounded-lg p-4 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <Map className="h-4 w-4 text-emerald-400" />
                    <span className="font-semibold">{gisConn.system}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase bg-emerald-500/20 border-emerald-500/30 text-emerald-400">CONNECTED</span>
                  </div>
                  <p className="text-xs font-mono text-muted-foreground">IEBC: {gisConn.iebcEndpoint}</p>
                  <p className="text-xs font-mono text-muted-foreground">KNBS GIS: {gisConn.knbsGisEndpoint}</p>
                  <p className="text-xs text-muted-foreground mt-1">Boundary Edition: {gisConn.boundaryEdition} · CRS: {gisConn.coordinateSystem}</p>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-2xl font-bold text-emerald-400 font-mono">{gisConn.health}%</div>
                  <div className="text-[10px] text-muted-foreground">Health</div>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                {[
                  { label: "Last Sync", value: new Date(gisConn.lastSync).toLocaleString("en-KE", { dateStyle: "short", timeStyle: "short" }) },
                  { label: "Schedule", value: gisConn.schedule },
                  { label: "30d Uptime", value: `${gisConn.uptime30d}%` },
                  { label: "Local Projection", value: gisConn.projectionLocal },
                ].map(s => (
                  <div key={s.label} className="bg-muted/20 rounded px-3 py-2">
                    <div className="text-[10px] text-muted-foreground">{s.label}</div>
                    <div className="text-xs font-bold font-mono">{s.value}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Boundary coverage */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><Map className="h-4 w-4 text-primary" />Boundary & School Coverage by Administrative Level</CardTitle>
            </CardHeader>
            <CardContent className="px-0">
              <Table>
                <TableHeader><TableRow>
                  <TableHead className="pl-6">Level</TableHead>
                  <TableHead className="text-right">Total Units</TableHead>
                  <TableHead className="text-right">Mapped</TableHead>
                  <TableHead className="text-right">Schools Linked</TableHead>
                  <TableHead>Link Coverage</TableHead>
                  <TableHead className="pr-6 text-muted-foreground text-xs">Last Updated</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {(gisCoverage ?? []).map((c: any) => (
                    <TableRow key={c.level}>
                      <TableCell className="pl-6 font-medium text-xs">{c.level}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{formatNumber(c.total)}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{formatNumber(c.mapped)}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{formatNumber(c.schoolsLinked)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-muted/30 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${c.pctLinked >= 99 ? "bg-emerald-500" : c.pctLinked >= 90 ? "bg-amber-500" : "bg-destructive"}`}
                              style={{ width: `${c.pctLinked}%` }} />
                          </div>
                          <span className={`text-xs font-mono ${c.pctLinked >= 99 ? "text-emerald-400" : c.pctLinked >= 90 ? "text-amber-400" : "text-destructive"}`}>{c.pctLinked}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground pr-6">{c.lastUpdated}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="px-6 pt-2 space-y-1">
                {(gisCoverage ?? []).filter((c: any) => c.note).map((c: any) => (
                  <div key={c.level} className="text-[10px] text-muted-foreground"><span className="font-mono text-foreground">{c.level}:</span> {c.note}</div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* GIS datasets */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><Database className="h-4 w-4 text-primary" />Geospatial Dataset Registry</CardTitle>
            </CardHeader>
            <CardContent className="px-0">
              <Table>
                <TableHeader><TableRow>
                  <TableHead className="pl-6">Dataset</TableHead>
                  <TableHead>Version</TableHead>
                  <TableHead className="text-right">File Size</TableHead>
                  <TableHead className="text-right">Records</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-6">Verified</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {(gisDatasets ?? []).map((d: any) => (
                    <TableRow key={d.dataset}>
                      <TableCell className="pl-6 font-medium text-xs">{d.dataset}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{d.version}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{d.fileSize}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{d.records ? formatNumber(d.records) : "—"}</TableCell>
                      <TableCell>
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase ${
                          d.status === "current" ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" :
                          d.status === "partial" ? "bg-amber-500/15 border-amber-500/30 text-amber-400" :
                          "bg-muted/30 border-border/40 text-muted-foreground"
                        }`}>{d.status}</span>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground pr-6">{d.lastVerified}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* School geo-mapping by county */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" />School Geo-Mapping by County</CardTitle>
              <CardDescription className="text-xs">Schools linked to ward-level GIS boundaries — highlighting ASAL coverage gaps</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <Table>
                <TableHeader><TableRow>
                  <TableHead className="pl-6">County</TableHead>
                  <TableHead className="text-right">Total Schools</TableHead>
                  <TableHead className="text-right">Geo-Linked</TableHead>
                  <TableHead className="text-right">Wards Covered</TableHead>
                  <TableHead className="pr-6">Mapping Coverage</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {(gisSchoolMap ?? []).map((c: any) => (
                    <TableRow key={c.county}>
                      <TableCell className="pl-6 font-medium text-xs">{c.county}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{formatNumber(c.schools)}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{formatNumber(c.geoLinked)}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{c.wardCovered}</TableCell>
                      <TableCell className="pr-6">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-1.5 bg-muted/30 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${c.pct >= 98 ? "bg-emerald-500" : c.pct >= 85 ? "bg-amber-500" : "bg-destructive"}`}
                              style={{ width: `${c.pct}%` }} />
                          </div>
                          <span className={`text-xs font-mono ${c.pct >= 98 ? "text-emerald-400" : c.pct >= 85 ? "text-amber-400" : "text-destructive"}`}>{c.pct}%</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}
