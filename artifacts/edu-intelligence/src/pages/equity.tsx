import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Map, Users, AlertTriangle, Activity, MapPin, MapPinned, Scale, TrendingDown,
  TrendingUp, Target, BarChart4, Globe, CheckCircle, Zap, Flag,
} from "lucide-react";
import { formatNumber, formatCurrency } from "@/lib/utils";
import { useSection } from "@/hooks/use-section";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

export default function Equity() {
  const [section, setSection] = useSection("overview");

  const { data: stats,          isLoading: loadingStats }    = useQuery<any>({ queryKey: ["equity-stats"],        queryFn: () => fetch(`${BASE}/api/equity/stats`).then(r => r.json()) });
  const { data: regional,       isLoading: loadingRegional } = useQuery<any[]>({ queryKey: ["equity-regional"],    queryFn: () => fetch(`${BASE}/api/equity/regional-scores`).then(r => r.json()) });
  const { data: genderParity,   isLoading: loadingParity }   = useQuery<any[]>({ queryKey: ["equity-gender"],      queryFn: () => fetch(`${BASE}/api/equity/gender-parity`).then(r => r.json()) });
  const { data: geographic,     isLoading: loadingGeo }      = useQuery<any>({ queryKey: ["equity-geographic"],    queryFn: () => fetch(`${BASE}/api/equity/geographic-coverage`).then(r => r.json()) });
  const { data: resources,      isLoading: loadingResources }= useQuery<any>({ queryKey: ["equity-resources"],     queryFn: () => fetch(`${BASE}/api/equity/resource-distribution`).then(r => r.json()) });
  const { data: disparity,      isLoading: loadingDisparity }= useQuery<any>({ queryKey: ["equity-disparity"],     queryFn: () => fetch(`${BASE}/api/equity/disparity-trends`).then(r => r.json()) });
  const { data: interventions,  isLoading: loadingIntervene }= useQuery<any[]>({ queryKey: ["equity-interventions"],queryFn: () => fetch(`${BASE}/api/equity/intervention-targets`).then(r => r.json()) });

  const sectionMeta: Record<string, { title: string; description: string }> = {
    "overview":      { title: "Equity Overview",             description: "National equity score, gender parity index, severe disparity regions, and underserved learner count — headline intelligence for Kenya's 284 tracked regions." },
    "geographic":    { title: "Geographic Coverage",         description: "School density, GPS completeness, population-to-school ratios, and enrollment density by county and density tier — spatial access intelligence." },
    "gender-parity": { title: "Gender Parity Analysis",      description: "Gender Parity Index (GPI) by county and education level — 4-year trend analysis, critical gaps below 0.70, and intervention flags across 15 county/level combinations." },
    "resource-dist": { title: "Resource Distribution",       description: "Teacher deployment ratios, capitation funding per learner, infrastructure index, and classroom deficits — cross-county comparison against national benchmarks." },
    "disparity":     { title: "Disparity Detection",         description: "Multi-year disparity trend analysis — dropout rates, completion rates, NER, and GPI by region type; persistent hotspots and widening vs narrowing gap intelligence." },
    "intervention":  { title: "Intervention Targeting",      description: "Prioritised investment zones — evidence-based recommendations for infrastructure, teacher deployment, gender equity, and funding interventions with cost and beneficiary estimates." },
  };
  const currentMeta = sectionMeta[section] ?? sectionMeta["overview"];

  const equityColor = (score: number) => score >= 70 ? "text-emerald-400" : score >= 50 ? "text-amber-400" : "text-destructive";
  const equityBg = (level: string) =>
    level === "high_equity" ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" :
    level === "moderate_disparity" ? "bg-amber-500/15 border-amber-500/30 text-amber-400" :
    "bg-destructive/15 border-destructive/30 text-destructive";
  const gpiColor = (gpi: number) => gpi >= 0.97 ? "text-emerald-400" : gpi >= 0.85 ? "text-primary" : gpi >= 0.70 ? "text-amber-400" : "text-destructive";

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <p className="text-xs font-mono text-muted-foreground tracking-widest mb-1">EQUITY & GEOGRAPHIC INTELLIGENCE · MODULE 09</p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{currentMeta.title}</h1>
          <p className="text-muted-foreground mt-1 max-w-3xl">{currentMeta.description}</p>
        </div>
      </div>

      {section === "overview" && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {loadingStats ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full" />) : stats && (<>
            <Card className="border-l-4 border-l-primary"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Activity className="h-3 w-3 text-primary" />National Equity Score</div>
              <div className="text-2xl font-bold text-primary">{stats.nationalEquityScore}/100</div>
              <div className="text-xs text-muted-foreground mt-0.5">Distribution fairness</div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-primary/50"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Users className="h-3 w-3" />Gender Parity Index</div>
              <div className="text-2xl font-bold">{stats.avgGenderParityIndex.toFixed(2)}</div>
              <div className="text-xs text-muted-foreground mt-0.5">National average</div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-destructive"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><AlertTriangle className="h-3 w-3 text-destructive" />Severe Disparity</div>
              <div className="text-2xl font-bold text-destructive">{stats.severeDisparityRegions}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{stats.asalRegions} ASAL regions</div>
            </CardContent></Card>
            <Card className="border-l-4 border-l-amber-500"><CardContent className="pt-4 pb-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Map className="h-3 w-3 text-amber-500" />Underserved Learners</div>
              <div className="text-2xl font-bold text-amber-500">{formatNumber(stats.underservedLearners)}</div>
              <div className="text-xs text-muted-foreground mt-0.5">Across {stats.regionsAnalyzed} regions</div>
            </CardContent></Card>
          </>)}
        </div>
      )}

      <Tabs value={section} onValueChange={setSection} className="space-y-4">

        {/* ─── OVERVIEW ─── */}
        <TabsContent value="overview" className="space-y-4">
          {/* ASAL alert */}
          <div className="border border-destructive/30 bg-destructive/8 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <span className="font-semibold text-sm">7 Counties in Severe Disparity — ASAL Crisis Band</span>
            </div>
            <p className="text-xs text-muted-foreground mb-2">
              Turkana, Mandera, Wajir, Garissa, Marsabit, Isiolo, and Tana River counties have equity scores below 40 — combined 1.32M learners in under-resourced environments with teacher PTRs exceeding 70:1, funding deficits of KES 4,000–5,100/learner/year, and completion rates below 49%.
            </p>
            <div className="flex flex-wrap gap-2 mt-2">
              {(regional ?? []).filter(r => r.equityLevel === "severe_disparity").map(r => (
                <div key={r.county} className="text-[10px] border border-destructive/20 rounded px-2 py-1 bg-destructive/5">
                  <div className="font-semibold text-destructive">{r.county}</div>
                  <div className="text-muted-foreground">Score: {r.equityScore} · GPI: {r.genderParityIndex.toFixed(2)}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Severe disparity */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2 text-destructive"><AlertTriangle className="h-4 w-4" />Severe Disparity Regions</CardTitle>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">County</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                    <TableHead className="text-right">NER %</TableHead>
                    <TableHead className="text-right">PTR</TableHead>
                    <TableHead className="pr-6 text-right">Fund/Learner</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {(regional ?? []).filter(r => r.equityLevel === "severe_disparity").sort((a, b) => a.equityScore - b.equityScore).map(r => (
                      <TableRow key={r.id}>
                        <TableCell className="pl-6">
                          <div className="flex items-center gap-1.5">
                            <span className="font-medium text-xs">{r.county}</span>
                            {r.isASAL && <span className="text-[9px] font-mono bg-destructive/15 border border-destructive/30 text-destructive px-1 rounded">ASAL</span>}
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs font-bold text-destructive">{r.equityScore}</TableCell>
                        <TableCell className="text-right font-mono text-xs text-destructive">{r.netEnrollmentRate}%</TableCell>
                        <TableCell className="text-right font-mono text-xs text-destructive">{r.teacherRatio}:1</TableCell>
                        <TableCell className="pr-6 text-right font-mono text-xs">{formatCurrency(r.fundingPerLearner)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* GPI critical gaps */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2 text-amber-500"><Users className="h-4 w-4" />Gender Parity — Critical Gaps (GPI &lt; 0.70)</CardTitle>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">County / Level</TableHead>
                    <TableHead className="text-right">Male</TableHead>
                    <TableHead className="text-right">Female</TableHead>
                    <TableHead className="text-right">GPI</TableHead>
                    <TableHead className="pr-6">Trend</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {(genderParity ?? []).filter(g => g.parityIndex < 0.70).sort((a, b) => a.parityIndex - b.parityIndex).map(g => (
                      <TableRow key={g.id}>
                        <TableCell className="pl-6">
                          <div className="font-medium text-xs">{g.county}</div>
                          <div className="text-[10px] text-muted-foreground">{g.level}</div>
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs text-blue-400">{formatNumber(g.maleEnrollment)}</TableCell>
                        <TableCell className="text-right font-mono text-xs text-rose-400">{formatNumber(g.femaleEnrollment)}</TableCell>
                        <TableCell className="text-right font-mono text-xs font-bold text-destructive">{g.parityIndex.toFixed(2)}</TableCell>
                        <TableCell className="pr-6">
                          {g.trend === "worsening" ? <span className="text-[9px] text-destructive flex items-center gap-0.5"><TrendingDown className="h-3 w-3" />worsening</span>
                            : <span className="text-[9px] text-amber-400">stable</span>}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          {/* National equity bar chart */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><BarChart4 className="h-4 w-4 text-primary" />Equity Score Distribution — All Tracked Counties</CardTitle>
              <CardDescription className="text-xs">Sorted lowest to highest — severe disparity (&lt;40) | moderate (40–69) | high equity (≥70)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-1.5">
              {(regional ?? []).sort((a, b) => a.equityScore - b.equityScore).map(r => (
                <div key={r.id}>
                  <div className="flex items-center justify-between text-xs mb-0.5">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3 w-3 text-muted-foreground shrink-0" />
                      <span className="font-medium">{r.county}</span>
                      {r.isASAL && <span className="text-[9px] font-mono bg-destructive/15 border border-destructive/30 text-destructive px-1 rounded">ASAL</span>}
                    </div>
                    <span className={`font-mono font-bold ${equityColor(r.equityScore)}`}>{r.equityScore}</span>
                  </div>
                  <div className="h-1.5 bg-muted/20 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${r.equityScore >= 70 ? "bg-emerald-500" : r.equityScore >= 50 ? "bg-amber-500" : "bg-destructive/80"}`}
                      style={{ width: `${r.equityScore}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── GEOGRAPHIC COVERAGE ─── */}
        <TabsContent value="geographic" className="space-y-4">
          {loadingGeo ? <Skeleton className="h-64 w-full" /> : geographic && (<>

            {/* Summary stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Schools Mapped",        value: formatNumber(geographic.summary.totalSchoolsMapped), sub: `${geographic.summary.totalCounties} counties`, color: "border-l-primary" },
                { label: "GPS Coverage",           value: `${geographic.summary.gpsCoverage}%`,              sub: `${formatNumber(geographic.summary.schoolsWithGPSCoordinates)} schools`, color: "border-l-emerald-500" },
                { label: "ASAL GPS Coverage",      value: `${geographic.summary.asalGpsCoverage}%`,          sub: `${formatNumber(geographic.summary.asalSchoolsWithGPS)} ASAL schools`, color: "border-l-destructive" },
                { label: "Avg Distance to School", value: `${geographic.summary.avgDistanceToSchool} km`,     sub: "National average", color: "border-l-amber-500" },
              ].map(s => (
                <Card key={s.label} className={`border-l-4 ${s.color}`}><CardContent className="pt-4 pb-3">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{s.label}</div>
                  <div className="text-xl font-bold">{s.value}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{s.sub}</div>
                </CardContent></Card>
              ))}
            </div>

            {/* Density tiers */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Globe className="h-4 w-4 text-primary" />School Density Tiers — Access Classification</CardTitle>
                <CardDescription className="text-xs">School coverage by population density tier — access score reflects proximity and enrollment capacity</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {(geographic.densityTiers ?? []).map((tier: any) => (
                  <div key={tier.tier} className="border border-border/40 rounded-lg p-3">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <div className="text-xs font-semibold">{tier.tier}</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5 flex flex-wrap gap-1">
                          {(tier.counties ?? []).map((c: string) => <span key={c} className="bg-muted/20 px-1 rounded">{c}</span>)}
                        </div>
                      </div>
                      <span className={`text-xs font-bold font-mono shrink-0 ${tier.accessScore >= 70 ? "text-emerald-400" : tier.accessScore >= 45 ? "text-amber-400" : "text-destructive"}`}>
                        Access {tier.accessScore}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div><div className="text-[10px] text-muted-foreground uppercase">Schools</div><div className="font-bold font-mono">{formatNumber(tier.schoolCount)}</div></div>
                      <div><div className="text-[10px] text-muted-foreground uppercase">Avg Distance</div><div className={`font-bold font-mono ${tier.avgDistance > 10 ? "text-destructive" : tier.avgDistance > 5 ? "text-amber-400" : "text-emerald-400"}`}>{tier.avgDistance} km</div></div>
                      <div>
                        <div className="text-[10px] text-muted-foreground uppercase mb-0.5">Access</div>
                        <div className="h-1.5 bg-muted/20 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${tier.accessScore >= 70 ? "bg-emerald-500" : tier.accessScore >= 45 ? "bg-amber-500" : "bg-destructive/80"}`}
                            style={{ width: `${tier.accessScore}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* GPS completeness */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><MapPinned className="h-4 w-4 text-primary" />GPS Coordinate Completeness by County</CardTitle>
                <CardDescription className="text-xs">% of schools with validated GPS coordinates in NEMIS — required for geospatial planning and distance analysis</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {(geographic.gpsCompleteness ?? []).sort((a: any, b: any) => a.gpsPct - b.gpsPct).map((c: any) => (
                  <div key={c.county}>
                    <div className="flex items-center justify-between text-xs mb-0.5">
                      <span className="font-medium">{c.county}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-muted-foreground text-[10px]">{c.totalSchools} schools</span>
                        <span className={`font-mono font-bold ${c.gpsPct >= 90 ? "text-emerald-400" : c.gpsPct >= 70 ? "text-amber-400" : "text-destructive"}`}>{c.gpsPct}%</span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-muted/20 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${c.gpsPct >= 90 ? "bg-emerald-500" : c.gpsPct >= 70 ? "bg-amber-500" : "bg-destructive/70"}`}
                        style={{ width: `${c.gpsPct}%` }} />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* County coverage table */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><BarChart4 className="h-4 w-4 text-primary" />County-Level Coverage Detail</CardTitle>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">County</TableHead>
                    <TableHead className="text-right">Schools</TableHead>
                    <TableHead className="text-right">Schools/1000 pop</TableHead>
                    <TableHead className="text-right">Enrolment Density</TableHead>
                    <TableHead className="text-right">NER %</TableHead>
                    <TableHead className="pr-6">Access Score</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {(geographic.byCounty ?? []).sort((a: any, b: any) => a.accessScore - b.accessScore).map((c: any) => (
                      <TableRow key={c.county}>
                        <TableCell className="pl-6">
                          <div className="flex items-center gap-1.5">
                            <span className="font-medium text-xs">{c.county}</span>
                            {c.isASAL && <span className="text-[9px] font-mono bg-destructive/15 border border-destructive/30 text-destructive px-1 rounded">ASAL</span>}
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs">{formatNumber(c.schools)}</TableCell>
                        <TableCell className="text-right font-mono text-xs">{c.schoolsPerThousand}</TableCell>
                        <TableCell className="text-right font-mono text-xs">{c.enrollmentDensity.toFixed(1)}/km²</TableCell>
                        <TableCell className={`text-right font-mono text-xs font-bold ${c.netEnrollmentRate >= 80 ? "text-emerald-400" : c.netEnrollmentRate >= 60 ? "text-amber-400" : "text-destructive"}`}>{c.netEnrollmentRate}%</TableCell>
                        <TableCell className="pr-6">
                          <div className="flex items-center gap-1.5">
                            <div className="w-10 h-1.5 bg-muted/20 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${c.accessScore >= 70 ? "bg-emerald-500" : c.accessScore >= 50 ? "bg-amber-500" : "bg-destructive/70"}`}
                                style={{ width: `${c.accessScore}%` }} />
                            </div>
                            <span className={`font-mono text-xs ${equityColor(c.accessScore)}`}>{c.accessScore}</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>)}
        </TabsContent>

        {/* ─── GENDER PARITY ─── */}
        <TabsContent value="gender-parity" className="space-y-4">
          {loadingParity ? <Skeleton className="h-64 w-full" /> : (<>
            <div className="flex items-center gap-3">
              <Badge className="text-xs bg-destructive/15 border-destructive/30 text-destructive">{(genderParity ?? []).filter((g: any) => g.parityIndex < 0.70).length} Critical (&lt;0.70)</Badge>
              <Badge className="text-xs bg-amber-500/15 border-amber-500/30 text-amber-400">{(genderParity ?? []).filter((g: any) => g.parityIndex >= 0.70 && g.parityIndex < 0.97).length} Gap (0.70–0.96)</Badge>
              <Badge className="text-xs bg-emerald-500/15 border-emerald-500/30 text-emerald-400">{(genderParity ?? []).filter((g: any) => g.parityIndex >= 0.97).length} Parity (≥0.97)</Badge>
            </div>

            {/* GPI visual spectrum */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Users className="h-4 w-4 text-primary" />Gender Parity Index — County/Level Spectrum</CardTitle>
                <CardDescription className="text-xs">GPI = female/male enrollment. Parity = 0.97–1.03 | Gap = 0.70–0.96 | Critical = below 0.70</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {(genderParity ?? []).sort((a: any, b: any) => a.parityIndex - b.parityIndex).map(g => {
                  const gapFemale = g.maleEnrollment - g.femaleEnrollment;
                  return (
                    <div key={g.id}>
                      <div className="flex items-center justify-between mb-1 text-xs">
                        <div>
                          <span className="font-medium">{g.county}</span>
                          <span className="text-muted-foreground ml-1.5 text-[10px] uppercase tracking-wide">{g.level}</span>
                          {g.interventionNeeded && <span className="ml-1.5 text-[9px] bg-destructive/15 border border-destructive/30 text-destructive px-1 rounded font-mono">needs intervention</span>}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {g.trend === "worsening" ? <TrendingDown className="h-3 w-3 text-destructive" />
                            : g.trend === "improving" ? <TrendingUp className="h-3 w-3 text-emerald-400" />
                            : <span className="text-[9px] text-muted-foreground">—</span>}
                          <span className={`font-mono font-bold ${gpiColor(g.parityIndex)}`}>{g.parityIndex.toFixed(2)}</span>
                        </div>
                      </div>
                      {/* Dual bar — male / female */}
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <div className="w-12 text-[9px] text-blue-400 text-right">Male</div>
                          <div className="flex-1 h-2 bg-muted/20 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500/60 rounded-full" style={{ width: `${(g.maleEnrollment / Math.max(g.maleEnrollment, g.femaleEnrollment)) * 100}%` }} />
                          </div>
                          <div className="w-14 text-[9px] font-mono text-right text-muted-foreground">{formatNumber(g.maleEnrollment)}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-12 text-[9px] text-rose-400 text-right">Female</div>
                          <div className="flex-1 h-2 bg-muted/20 rounded-full overflow-hidden">
                            <div className="h-full bg-rose-500/60 rounded-full" style={{ width: `${(g.femaleEnrollment / Math.max(g.maleEnrollment, g.femaleEnrollment)) * 100}%` }} />
                          </div>
                          <div className="w-14 text-[9px] font-mono text-right text-muted-foreground">{formatNumber(g.femaleEnrollment)}</div>
                        </div>
                      </div>
                      {g.interventionNeeded && gapFemale > 0 && (
                        <div className="text-[9px] text-destructive/80 mt-0.5 ml-14">{formatNumber(gapFemale)} girls missing from expected enrollment</div>
                      )}
                      {/* 4-year GPI trend dots */}
                      <div className="flex items-center gap-1 mt-1 ml-14">
                        {(g.gpiTrend ?? []).map((val: number, i: number) => (
                          <div key={i} className="flex flex-col items-center">
                            <div className={`w-1.5 h-1.5 rounded-full ${val < 0.70 ? "bg-destructive" : val < 0.97 ? "bg-amber-500" : "bg-emerald-500"}`} />
                            <div className="text-[8px] text-muted-foreground">{2020 + i}</div>
                          </div>
                        ))}
                        <div className="text-[9px] text-muted-foreground ml-1">{g.yearRange}</div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </>)}
        </TabsContent>

        {/* ─── RESOURCE DISTRIBUTION ─── */}
        <TabsContent value="resource-dist" className="space-y-4">
          {loadingResources ? <Skeleton className="h-64 w-full" /> : resources && (<>

            {/* Summary cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "National Avg PTR",          value: `${resources.summary.nationalAvgTeacherRatio}:1`,    sub: "Target 25:1", color: "border-l-primary" },
                { label: "Avg Funding/Learner",        value: `KES ${formatNumber(resources.summary.nationalAvgFundingPerLearner)}`, sub: "National average", color: "border-l-primary/50" },
                { label: "Teacher Deficit",            value: formatNumber(resources.summary.teacherDeficit),     sub: "Unfilled posts", color: "border-l-destructive" },
                { label: "Annual Funding Gap",         value: `KES ${(resources.summary.fundingGapKES / 1e9).toFixed(1)}B`, sub: "ASAL funding deficit", color: "border-l-amber-500" },
              ].map(s => (
                <Card key={s.label} className={`border-l-4 ${s.color}`}><CardContent className="pt-4 pb-3">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{s.label}</div>
                  <div className="text-xl font-bold">{s.value}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{s.sub}</div>
                </CardContent></Card>
              ))}
            </div>

            {/* Funding per learner comparison tiers */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Scale className="h-4 w-4 text-primary" />Funding Per Learner — Equity Tier Comparison</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {(resources.fundingPerLearnerComparison ?? []).map((tier: any) => {
                  const isAvg = tier.tier === "National Average";
                  return (
                    <div key={tier.tier} className={`border rounded-lg p-3 ${isAvg ? "border-primary/30 bg-primary/5" : "border-border/40"}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold">{tier.tier}</span>
                        <span className={`font-mono font-bold text-sm ${tier.tier.includes("High") ? "text-emerald-400" : tier.tier.includes("Severe") ? "text-destructive" : tier.tier === "National Average" ? "text-primary" : "text-amber-400"}`}>
                          KES {formatNumber(tier.avgFunding)}
                        </span>
                      </div>
                      <div className="h-2 bg-muted/20 rounded-full overflow-hidden mb-1">
                        <div className={`h-full rounded-full ${tier.tier.includes("High") ? "bg-emerald-500" : tier.tier.includes("Severe") ? "bg-destructive/70" : tier.tier === "National Average" ? "bg-primary" : "bg-amber-500"}`}
                          style={{ width: `${(tier.avgFunding / 8200) * 100}%` }} />
                      </div>
                      <div className="text-[10px] text-muted-foreground">{tier.counties}</div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Teacher deployment gaps */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-destructive" />Teacher Deployment Gaps — Vacancy Crisis Counties</CardTitle>
                <CardDescription className="text-xs">Deployed vs required teachers — vacancy rate and TSC deployment refusal rates</CardDescription>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">County</TableHead>
                    <TableHead className="text-right">Deployed</TableHead>
                    <TableHead className="text-right">Required</TableHead>
                    <TableHead className="text-right">Vacancy %</TableHead>
                    <TableHead className="text-right">Refusal Rate</TableHead>
                    <TableHead className="pr-6">ASAL Bonus</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {(resources.teacherDeploymentGaps ?? []).sort((a: any, b: any) => b.vacancyRate - a.vacancyRate).map((t: any) => (
                      <TableRow key={t.county}>
                        <TableCell className="pl-6 font-medium text-xs">{t.county}</TableCell>
                        <TableCell className="text-right font-mono text-xs">{formatNumber(t.deployed)}</TableCell>
                        <TableCell className="text-right font-mono text-xs">{formatNumber(t.required)}</TableCell>
                        <TableCell className={`text-right font-mono text-xs font-bold ${t.vacancyRate > 50 ? "text-destructive" : t.vacancyRate > 30 ? "text-amber-400" : "text-emerald-400"}`}>{t.vacancyRate}%</TableCell>
                        <TableCell className={`text-right font-mono text-xs ${t.refusalRate > 70 ? "text-destructive" : "text-amber-400"}`}>{t.refusalRate}%</TableCell>
                        <TableCell className="pr-6 text-xs text-muted-foreground">{t.asalBonus}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Resource matrix by county */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><BarChart4 className="h-4 w-4 text-primary" />Resource Index by County — Multi-Indicator Matrix</CardTitle>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">County</TableHead>
                    <TableHead className="text-right">PTR</TableHead>
                    <TableHead className="text-right">Fund/Learner</TableHead>
                    <TableHead className="text-right">Infra Index</TableHead>
                    <TableHead className="text-right">Classroom Deficit</TableHead>
                    <TableHead className="pr-6 text-right">Library %</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {(resources.byCounty ?? []).sort((a: any, b: any) => b.teacherRatio - a.teacherRatio).map((c: any) => (
                      <TableRow key={c.county}>
                        <TableCell className="pl-6">
                          <div className="flex items-center gap-1.5">
                            <span className="font-medium text-xs">{c.county}</span>
                            {c.isASAL && <span className="text-[9px] font-mono bg-destructive/15 border border-destructive/30 text-destructive px-1 rounded">ASAL</span>}
                          </div>
                        </TableCell>
                        <TableCell className={`text-right font-mono text-xs font-bold ${c.teacherRatio > 60 ? "text-destructive" : c.teacherRatio > 40 ? "text-amber-400" : "text-emerald-400"}`}>{c.teacherRatio}:1</TableCell>
                        <TableCell className={`text-right font-mono text-xs ${c.fundingPerLearner < 4000 ? "text-destructive" : c.fundingPerLearner < 6000 ? "text-amber-400" : "text-emerald-400"}`}>{formatCurrency(c.fundingPerLearner)}</TableCell>
                        <TableCell className="text-right font-mono text-xs">{c.infrastructureIndex}</TableCell>
                        <TableCell className={`text-right font-mono text-xs ${c.classroomDeficit > 500 ? "text-destructive" : "text-muted-foreground"}`}>{formatNumber(c.classroomDeficit)}</TableCell>
                        <TableCell className={`text-right font-mono text-xs pr-6 ${c.libraryAccess < 20 ? "text-destructive" : "text-muted-foreground"}`}>{c.libraryAccess}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>)}
        </TabsContent>

        {/* ─── DISPARITY DETECTION ─── */}
        <TabsContent value="disparity" className="space-y-4">
          {loadingDisparity ? <Skeleton className="h-64 w-full" /> : disparity && (<>

            {/* National trend charts */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><TrendingUp className="h-4 w-4 text-primary" />National Education Indicators — 4-Year Trend (2020–2023)</CardTitle>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">Indicator</TableHead>
                    {(disparity.years ?? []).map((y: number) => <TableHead key={y} className="text-right font-mono text-xs">{y}</TableHead>)}
                    <TableHead className="pr-6 text-right">Change</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {[
                      { label: "Nat. Dropout Rate",    arr: disparity.nationalDropout,    suffix: "%", goodDir: "down", fmt: (v: number) => `${v}%` },
                      { label: "Nat. Completion Rate", arr: disparity.nationalCompletion,  suffix: "%", goodDir: "up",   fmt: (v: number) => `${v}%` },
                      { label: "Nat. GPI",             arr: disparity.nationalGPI,         suffix: "",  goodDir: "up",   fmt: (v: number) => v.toFixed(2) },
                      { label: "Nat. NER",             arr: disparity.nationalNER,         suffix: "%", goodDir: "up",   fmt: (v: number) => `${v}%` },
                    ].map(row => {
                      const first = row.arr[0], last = row.arr[row.arr.length - 1];
                      const isImproving = row.goodDir === "up" ? last > first : last < first;
                      const delta = (last - first).toFixed(1);
                      return (
                        <TableRow key={row.label}>
                          <TableCell className="pl-6 font-medium text-xs">{row.label}</TableCell>
                          {row.arr.map((v: number, i: number) => <TableCell key={i} className="text-right font-mono text-xs">{row.fmt(v)}</TableCell>)}
                          <TableCell className={`text-right font-mono text-xs font-bold pr-6 ${isImproving ? "text-emerald-400" : "text-destructive"}`}>
                            {isImproving ? "+" : ""}{delta}{row.suffix}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* By region type trend */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(disparity.byRegionType ?? []).map((rt: any) => {
                const colorClass = rt.color === "destructive" ? "border-destructive/30 bg-destructive/5" :
                  rt.color === "amber" ? "border-amber-500/30 bg-amber-500/5" : "border-emerald-500/30 bg-emerald-500/5";
                const textClass = rt.color === "destructive" ? "text-destructive" : rt.color === "amber" ? "text-amber-400" : "text-emerald-400";
                return (
                  <Card key={rt.type} className={`border ${colorClass}`}>
                    <CardHeader className="pb-2">
                      <CardTitle className={`text-xs font-semibold ${textClass}`}>{rt.type}</CardTitle>
                      <CardDescription className="text-[9px] font-mono">{rt.trend.replace(/_/g, " ")}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {[
                        { label: "Dropout", arr: rt.dropoutRate, suffix: "%" },
                        { label: "Completion", arr: rt.completionRate, suffix: "%" },
                        { label: "GPI", arr: rt.gpi, suffix: "" },
                        { label: "NER", arr: rt.netEnrollmentRate, suffix: "%" },
                      ].map(row => {
                        const first = row.arr[0], last = row.arr[row.arr.length - 1];
                        return (
                          <div key={row.label} className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">{row.label}</span>
                            <div className="flex items-center gap-1">
                              <span className="font-mono text-[10px] text-muted-foreground">{first}{row.suffix}</span>
                              <span className="text-muted-foreground">→</span>
                              <span className={`font-mono font-bold ${textClass}`}>{typeof last === "number" && last < 1 ? last.toFixed(2) : last}{row.suffix}</span>
                            </div>
                          </div>
                        );
                      })}
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Persistent hotspots */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Flag className="h-4 w-4 text-destructive" />Persistent Disparity Hotspots</CardTitle>
                <CardDescription className="text-xs">Regions with chronic multi-year underperformance — flagged for urgent intervention</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {(disparity.persistentHotspots ?? []).map((h: any) => (
                  <div key={h.county} className={`border rounded-lg p-3 ${h.urgency === "critical" ? "border-destructive/30 bg-destructive/5" : "border-amber-500/20 bg-amber-500/5"}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-xs">{h.county}</span>
                          <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${h.urgency === "critical" ? "bg-destructive/15 border-destructive/30 text-destructive" : "bg-amber-500/15 border-amber-500/30 text-amber-400"}`}>{h.urgency}</span>
                          <span className="text-[9px] text-muted-foreground">{h.years} consecutive years</span>
                        </div>
                        <p className="text-xs text-muted-foreground">{h.issue}</p>
                      </div>
                      <span className={`text-[9px] shrink-0 ${h.trajectory === "worsening" ? "text-destructive" : h.trajectory === "stable_bad" ? "text-amber-400" : "text-emerald-400"}`}>
                        {h.trajectory.replace("_", " ")}
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Widening/narrowing gaps */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><TrendingDown className="h-4 w-4 text-primary" />Widening vs Narrowing Gaps — 2020–2023</CardTitle>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="pl-6">Disparity Metric</TableHead>
                    <TableHead className="text-right">Gap 2020</TableHead>
                    <TableHead className="text-right">Gap 2023</TableHead>
                    <TableHead className="text-right">Change</TableHead>
                    <TableHead className="pr-6">Direction</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {(disparity.widening_gaps ?? []).map((g: any) => (
                      <TableRow key={g.metric}>
                        <TableCell className="pl-6 text-xs font-medium">{g.metric}</TableCell>
                        <TableCell className="text-right font-mono text-xs">{g.gap2020}</TableCell>
                        <TableCell className="text-right font-mono text-xs">{g.gap2023}</TableCell>
                        <TableCell className={`text-right font-mono text-xs font-bold ${g.direction === "narrowing" ? "text-emerald-400" : "text-destructive"}`}>{g.change}</TableCell>
                        <TableCell className="pr-6">
                          {g.direction === "narrowing"
                            ? <span className="flex items-center gap-1 text-emerald-400 text-xs"><TrendingDown className="h-3 w-3" />narrowing</span>
                            : <span className="flex items-center gap-1 text-destructive text-xs"><TrendingUp className="h-3 w-3" />widening</span>}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>)}
        </TabsContent>

        {/* ─── INTERVENTION TARGETING ─── */}
        <TabsContent value="intervention" className="space-y-4">
          {loadingIntervene ? <Skeleton className="h-64 w-full" /> : (<>
            <div className="flex items-center gap-3">
              <Badge className="text-xs bg-primary/20 text-primary border-primary/30">{(interventions ?? []).length} Priority Zones</Badge>
              <span className="text-xs text-muted-foreground">Ranked by priority score — evidence-based investment recommendations with cost and beneficiary estimates</span>
            </div>

            {(interventions ?? []).sort((a, b) => a.priority - b.priority).map(int => {
              const catColor = int.category.includes("Gender") ? "bg-rose-500/15 border-rose-500/30 text-rose-400" :
                int.category.includes("Infrastructure") ? "bg-destructive/15 border-destructive/30 text-destructive" :
                int.category.includes("Funding") ? "bg-amber-500/15 border-amber-500/30 text-amber-400" :
                int.category.includes("Teacher") ? "bg-primary/15 border-primary/30 text-primary" :
                "bg-muted/30 border-muted text-muted-foreground";
              return (
                <Card key={int.id} className={`border ${int.priority <= 3 ? "border-destructive/20" : "border-border/40"}`}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start gap-3">
                      <div className={`flex items-center justify-center w-7 h-7 rounded-full border-2 text-xs font-bold shrink-0 ${int.priority <= 3 ? "border-destructive text-destructive" : "border-primary text-primary"}`}>
                        {int.priority}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <CardTitle className="text-sm">{int.county} — {int.region}</CardTitle>
                          {int.isASAL && <span className="text-[9px] font-mono bg-destructive/15 border border-destructive/30 text-destructive px-1 rounded">ASAL</span>}
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${catColor}`}>{int.category}</span>
                          <span className="text-[9px] font-mono text-muted-foreground">Priority Score: {int.priorityScore}</span>
                          <span className="text-[9px] text-muted-foreground">{int.confidence} confidence · {int.implementationYears}yr</span>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="bg-muted/20 border border-border/40 rounded-lg p-3 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">Issue: </span>{int.issue}
                    </div>
                    <div className="space-y-1.5">
                      {(int.recommendedInterventions ?? []).map((rec: string, i: number) => (
                        <div key={i} className="flex items-start gap-2 text-xs">
                          <CheckCircle className="h-3 w-3 text-primary shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">{rec}</span>
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-xs pt-1 border-t border-border/30">
                      <div>
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wide mb-0.5">Estimated Cost</div>
                        <div className="font-bold text-amber-400 font-mono">KES {(int.estimatedCost / 1e9).toFixed(1)}B</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wide mb-0.5">Beneficiaries</div>
                        <div className="font-bold text-emerald-400 font-mono">{formatNumber(int.estimatedBeneficiaries)}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wide mb-0.5">Data Source</div>
                        <div className="text-[10px] text-muted-foreground">{int.dataSource}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </>)}
        </TabsContent>

      </Tabs>
    </div>
  );
}
