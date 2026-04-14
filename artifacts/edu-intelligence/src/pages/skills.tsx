import React from "react";
import { 
  useGetSkillsGapAnalysis,
  useGetSkillsAlignmentIndex,
  useGetSkillsStats
} from "@workspace/api-client-react";
import { 
  getGetSkillsGapAnalysisQueryKey,
  getGetSkillsAlignmentIndexQueryKey,
  getGetSkillsStatsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Briefcase, AlertTriangle, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { formatNumber } from "@/lib/utils";

export default function Skills() {
  const { data: stats, isLoading: loadingStats } = useGetSkillsStats({ query: { queryKey: getGetSkillsStatsQueryKey() } });
  const { data: gaps, isLoading: loadingGaps } = useGetSkillsGapAnalysis({ query: { queryKey: getGetSkillsGapAnalysisQueryKey() } });
  const { data: alignment, isLoading: loadingAlignment } = useGetSkillsAlignmentIndex({ query: { queryKey: getGetSkillsAlignmentIndexQueryKey() } });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Skills & Workforce</h1>
          <p className="text-muted-foreground mt-1">Module 08: Education output vs labor market demand alignment.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {loadingStats ? (
          Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)
        ) : stats && (
          <>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <Briefcase className="h-4 w-4" /> Sectors Analyzed
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.sectorsAnalyzed}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-primary" /> National Alignment
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">{stats.nationalAlignmentIndex}/100</div>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-amber-500">
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500" /> Critical Shortages
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-amber-500">{stats.criticalShortages}</div>
                <p className="text-sm text-muted-foreground mt-1">Disciplines under-producing</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-destructive">
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-destructive" /> Critical Oversupply
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-destructive">{stats.criticalOversupply}</div>
                <p className="text-sm text-muted-foreground mt-1">Disciplines over-producing</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Skills Gap Analysis</CardTitle>
            <CardDescription>Detailed supply vs demand by discipline.</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Sector / Discipline</TableHead>
                  <TableHead className="text-right">Graduates</TableHead>
                  <TableHead className="text-right">Demand</TableHead>
                  <TableHead className="text-right pr-6">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingGaps ? (
                   Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={4}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                ) : gaps?.map((gap) => (
                  <TableRow key={gap.id}>
                    <TableCell className="pl-6">
                      <div className="flex flex-col">
                        <span className="font-medium">{gap.discipline}</span>
                        <span className="text-xs text-muted-foreground uppercase tracking-wider">{gap.sector}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono">{formatNumber(gap.annualGraduates)}</TableCell>
                    <TableCell className="text-right font-mono">{formatNumber(gap.marketDemand)}</TableCell>
                    <TableCell className="text-right pr-6">
                      <div className="flex flex-col items-end">
                        <StatusBadge status={gap.gapType === 'shortage' ? 'amber' : gap.gapType === 'oversupply' ? 'red' : 'green'} label={gap.gapType} />
                        <span className="text-[10px] font-mono mt-1 text-muted-foreground">Gap: {formatNumber(gap.gapCount)}</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sector Alignment Index</CardTitle>
            <CardDescription>Overall alignment score and critical imbalances by sector.</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Sector</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-6">Key Imbalances</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingAlignment ? (
                   Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={4}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                ) : alignment?.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="pl-6 font-medium">{item.sector}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <span className="font-mono">{item.alignmentScore}</span>
                        {item.trend === 'improving' ? <ArrowUpRight className="h-3 w-3 text-emerald-500" /> : item.trend === 'worsening' ? <ArrowDownRight className="h-3 w-3 text-destructive" /> : null}
                      </div>
                    </TableCell>
                    <TableCell><StatusBadge status={item.alignmentStatus === 'severe_mismatch' ? 'red' : item.alignmentStatus === 'moderate_mismatch' ? 'amber' : 'green'} label={item.alignmentStatus.replace('_', ' ')} /></TableCell>
                    <TableCell className="pr-6">
                      <div className="flex flex-col gap-1 text-[10px] text-muted-foreground">
                        {item.keyShortages.length > 0 && <span>Need: <span className="text-amber-500">{item.keyShortages.join(', ')}</span></span>}
                        {item.keyOversupply.length > 0 && <span>Surplus: <span className="text-destructive">{item.keyOversupply.join(', ')}</span></span>}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}