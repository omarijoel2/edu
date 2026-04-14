import React from "react";
import {
  useGetSkillsGapAnalysis,
  useGetSkillsAlignmentIndex,
  useGetSkillsStats,
  getGetSkillsGapAnalysisQueryKey,
  getGetSkillsAlignmentIndexQueryKey,
  getGetSkillsStatsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Briefcase, AlertTriangle, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { formatNumber } from "@/lib/utils";
import { useSection } from "@/hooks/use-section";

export default function Skills() {
  const [section, setSection] = useSection("overview");

  const { data: stats, isLoading: loadingStats } = useGetSkillsStats({ query: { queryKey: getGetSkillsStatsQueryKey() } });
  const { data: gaps, isLoading: loadingGaps } = useGetSkillsGapAnalysis({ query: { queryKey: getGetSkillsGapAnalysisQueryKey() } });
  const { data: alignment, isLoading: loadingAlignment } = useGetSkillsAlignmentIndex({ query: { queryKey: getGetSkillsAlignmentIndexQueryKey() } });

  const sectionMeta: Record<string, { title: string; description: string }> = {
    "overview":  { title: "Skills Overview",     description: "National education output vs labour market demand alignment summary across all sectors." },
    "gap":       { title: "Gap Analysis",        description: "Discipline-level skill shortage and oversupply analysis mapped to Kenya's economic sectors." },
    "alignment": { title: "Alignment Index",     description: "Sector-by-sector curriculum alignment scores and graduate absorption rates." },
  };
  const currentMeta = sectionMeta[section] ?? { title: "Skills & Workforce", description: "Education output vs labor market demand alignment, skills gap analysis, and sector index." };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <p className="text-xs font-mono text-muted-foreground tracking-widest mb-1">SKILLS & WORKFORCE · MODULE 08</p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{currentMeta.title}</h1>
          <p className="text-muted-foreground mt-1">{currentMeta.description}</p>
        </div>
      </div>

      {section === "overview" && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {loadingStats ? (
            Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)
          ) : stats && (
            <>
              <Card className="border-l-4 border-l-primary/50"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Briefcase className="h-3 w-3" />Sectors Analyzed</div><div className="text-2xl font-bold">{stats.sectorsAnalyzed}</div></CardContent></Card>
              <Card className="border-l-4 border-l-primary"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Briefcase className="h-3 w-3 text-primary" />National Alignment</div><div className="text-2xl font-bold text-primary">{stats.nationalAlignmentIndex}/100</div></CardContent></Card>
              <Card className="border-l-4 border-l-amber-500"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><AlertTriangle className="h-3 w-3 text-amber-500" />Critical Shortages</div><div className="text-2xl font-bold text-amber-500">{stats.criticalShortages}</div><div className="text-xs text-muted-foreground mt-1">Under-producing disciplines</div></CardContent></Card>
              <Card className="border-l-4 border-l-destructive"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><AlertTriangle className="h-3 w-3 text-destructive" />Critical Oversupply</div><div className="text-2xl font-bold text-destructive">{stats.criticalOversupply}</div><div className="text-xs text-muted-foreground mt-1">Over-producing disciplines</div></CardContent></Card>
            </>
          )}
        </div>
      )}

      <Tabs value={section} onValueChange={setSection} className="space-y-4">
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2 text-amber-500"><AlertTriangle className="h-4 w-4" />Critical Skill Shortages</CardTitle></CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow><TableHead className="pl-6">Discipline</TableHead><TableHead>Sector</TableHead><TableHead className="pr-6 text-right">Gap</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(gaps || []).filter(g => g.gapType === "shortage").map(g => (
                      <TableRow key={g.id}>
                        <TableCell className="pl-6 font-medium text-sm">{g.discipline}</TableCell>
                        <TableCell className="text-xs text-muted-foreground uppercase">{g.sector}</TableCell>
                        <TableCell className="pr-6 text-right font-mono text-xs text-amber-500">{formatNumber(g.gapCount)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2 text-destructive"><AlertTriangle className="h-4 w-4" />Critical Oversupply Sectors</CardTitle></CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow><TableHead className="pl-6">Discipline</TableHead><TableHead>Sector</TableHead><TableHead className="pr-6 text-right">Surplus</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(gaps || []).filter(g => g.gapType === "oversupply").map(g => (
                      <TableRow key={g.id}>
                        <TableCell className="pl-6 font-medium text-sm">{g.discipline}</TableCell>
                        <TableCell className="text-xs text-muted-foreground uppercase">{g.sector}</TableCell>
                        <TableCell className="pr-6 text-right font-mono text-xs text-destructive">{formatNumber(g.gapCount)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="gap" className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <Badge className="text-xs bg-primary/20 text-primary border-primary/30">{gaps?.length || 0} Disciplines</Badge>
            <span className="text-xs text-muted-foreground">Supply vs demand by discipline — detailed gap analysis</span>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sector / Discipline</TableHead>
                    <TableHead className="text-right">Annual Graduates</TableHead>
                    <TableHead className="text-right">Market Demand</TableHead>
                    <TableHead className="text-right">Gap</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingGaps ? (
                    Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={5}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                  ) : gaps?.map((gap) => (
                    <TableRow key={gap.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium text-sm">{gap.discipline}</span>
                          <span className="text-xs text-muted-foreground uppercase tracking-wider">{gap.sector}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono">{formatNumber(gap.annualGraduates)}</TableCell>
                      <TableCell className="text-right font-mono">{formatNumber(gap.marketDemand)}</TableCell>
                      <TableCell className="text-right">
                        <span className={`font-mono text-sm font-medium ${gap.gapType === "shortage" ? "text-amber-500" : gap.gapType === "oversupply" ? "text-destructive" : "text-emerald-500"}`}>
                          {gap.gapType === "shortage" ? "-" : "+"}{formatNumber(Math.abs(gap.gapCount))}
                        </span>
                      </TableCell>
                      <TableCell><StatusBadge status={gap.gapType === "shortage" ? "amber" : gap.gapType === "oversupply" ? "red" : "green"} label={gap.gapType} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="alignment" className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <Badge className="text-xs bg-primary/20 text-primary border-primary/30">{alignment?.length || 0} Sectors</Badge>
            <span className="text-xs text-muted-foreground">Sector-level alignment scores and key imbalances</span>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sector</TableHead>
                    <TableHead>Alignment Score</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Trend</TableHead>
                    <TableHead>Key Imbalances</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingAlignment ? (
                    Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={5}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                  ) : alignment?.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.sector}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div className={`h-full ${item.alignmentScore > 75 ? "bg-emerald-500" : item.alignmentScore > 50 ? "bg-amber-500" : "bg-destructive"}`} style={{ width: `${item.alignmentScore}%` }} />
                          </div>
                          <span className="font-mono text-sm">{item.alignmentScore}</span>
                        </div>
                      </TableCell>
                      <TableCell><StatusBadge status={item.alignmentStatus === "severe_mismatch" ? "red" : item.alignmentStatus === "moderate_mismatch" ? "amber" : "green"} label={item.alignmentStatus.replace("_", " ")} /></TableCell>
                      <TableCell>
                        {item.trend === "improving" ? <ArrowUpRight className="h-4 w-4 text-emerald-500" /> : item.trend === "worsening" ? <ArrowDownRight className="h-4 w-4 text-destructive" /> : <span className="text-muted-foreground text-xs">stable</span>}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1 text-[10px] text-muted-foreground">
                          {item.keyShortages.length > 0 && <span>Need: <span className="text-amber-500">{item.keyShortages.join(", ")}</span></span>}
                          {item.keyOversupply.length > 0 && <span>Surplus: <span className="text-destructive">{item.keyOversupply.join(", ")}</span></span>}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
