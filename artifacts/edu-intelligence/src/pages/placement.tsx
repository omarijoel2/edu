import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetPlacementDemandCapacity,
  useGetPlacementOutcomes,
  useGetPlacementStats,
  getGetPlacementDemandCapacityQueryKey,
  getGetPlacementOutcomesQueryKey,
  getGetPlacementStatsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, ArrowRight, TrendingDown, Percent } from "lucide-react";
import { formatNumber } from "@/lib/utils";
import { useSection } from "@/hooks/use-section";

export default function Placement() {
  const [section, setSection] = useSection("overview");
  const queryClient = useQueryClient();

  const { data: stats, isLoading: loadingStats } = useGetPlacementStats({ query: { queryKey: getGetPlacementStatsQueryKey() } });
  const { data: demand, isLoading: loadingDemand } = useGetPlacementDemandCapacity({ query: { queryKey: getGetPlacementDemandCapacityQueryKey() } });
  const { data: outcomes, isLoading: loadingOutcomes } = useGetPlacementOutcomes({ query: { queryKey: getGetPlacementOutcomesQueryKey() } });

  const sectionMeta: Record<string, { title: string; description: string }> = {
    "overview":  { title: "Placement Overview",   description: "Higher education placement summary, conversion rates, and system-wide placement integrity." },
    "outcomes":  { title: "Placement Outcomes",   description: "Programme-level enrollment vs offer conversion and non-reporting-to-campus tracking." },
    "capacity":  { title: "Demand & Capacity",    description: "Institution-level programme demand relative to declared capacity for the current placement cycle." },
  };
  const currentMeta = sectionMeta[section] ?? { title: "University Placement", description: "Higher education access, program demand alignment, and placement outcome tracking." };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <p className="text-xs font-mono text-muted-foreground tracking-widest mb-1">UNIVERSITY PLACEMENT · MODULE 07</p>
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
              <Card className="border-l-4 border-l-primary/50"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><GraduationCap className="h-3 w-3" />Total Placements</div><div className="text-2xl font-bold">{formatNumber(stats.totalPlacements)}</div><div className="text-xs text-muted-foreground mt-1">Current cycle</div></CardContent></Card>
              <Card className="border-l-4 border-l-emerald-500"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><ArrowRight className="h-3 w-3 text-emerald-500" />Conversion Rate</div><div className="text-2xl font-bold text-primary">{stats.conversionRate}%</div><div className="text-xs text-muted-foreground mt-1">Offered → Enrolled</div></CardContent></Card>
              <Card className="border-l-4 border-l-primary/50"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Percent className="h-3 w-3 text-primary" />Avg Fill Rate</div><div className="text-2xl font-bold">{stats.avgFillRate}%</div><div className="text-xs text-muted-foreground mt-1">{stats.overSubscribedPrograms} over, {stats.underSubscribedPrograms} under</div></CardContent></Card>
              <Card className="border-l-4 border-l-amber-500"><CardContent className="pt-4 pb-3"><div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><TrendingDown className="h-3 w-3 text-amber-500" />Placement Leakage</div><div className="text-2xl font-bold text-amber-500">{formatNumber(stats.placementLeakage)}</div><div className="text-xs text-muted-foreground mt-1">Not reporting to campus</div></CardContent></Card>
            </>
          )}
        </div>
      )}

      <Tabs value={section} onValueChange={setSection} className="space-y-4">
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Most Over-Subscribed Programs</CardTitle><CardDescription className="text-xs">Programs with demand ratio {">"} 10x capacity.</CardDescription></CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow><TableHead className="pl-6">Program</TableHead><TableHead>Institution</TableHead><TableHead className="pr-6 text-right">Demand</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(demand || []).filter(d => d.demandRatio > 10).slice(0, 5).map(d => (
                      <TableRow key={d.id}>
                        <TableCell className="pl-6 font-medium text-xs">{d.programName}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{d.institution}</TableCell>
                        <TableCell className="pr-6 text-right font-mono text-xs text-destructive">{d.demandRatio}x</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Under-Subscribed Programs</CardTitle><CardDescription className="text-xs">Programs at risk of closure due to low demand.</CardDescription></CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader><TableRow><TableHead className="pl-6">Program</TableHead><TableHead>Fill Rate</TableHead><TableHead className="pr-6 text-right">Risk</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(demand || []).filter(d => d.fillRate < 65).map(d => (
                      <TableRow key={d.id}>
                        <TableCell className="pl-6 font-medium text-xs">{d.programName}</TableCell>
                        <TableCell className="font-mono text-xs text-amber-500">{d.fillRate}%</TableCell>
                        <TableCell className="pr-6 text-right"><StatusBadge status={d.riskLevel} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="outcomes" className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <Badge className="text-xs bg-primary/20 text-primary border-primary/30">{outcomes?.length || 0} Institutions</Badge>
            <span className="text-xs text-muted-foreground">Placement outcome tracking by institution and cycle</span>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Institution</TableHead>
                    <TableHead>Cycle</TableHead>
                    <TableHead className="text-right">Offered</TableHead>
                    <TableHead className="text-right">Accepted</TableHead>
                    <TableHead className="text-right">Enrolled</TableHead>
                    <TableHead className="text-right">Conversion</TableHead>
                    <TableHead className="text-right">Dropoff</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingOutcomes ? (
                    Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                  ) : outcomes?.map((outcome) => (
                    <TableRow key={outcome.id}>
                      <TableCell className="font-medium">
                        <div className="flex flex-col">
                          <span className="text-primary text-sm">{outcome.institution}</span>
                          <span className="text-xs text-muted-foreground">{outcome.county}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{outcome.cycle}</TableCell>
                      <TableCell className="text-right font-mono">{formatNumber(outcome.offeredPlacements)}</TableCell>
                      <TableCell className="text-right font-mono">{formatNumber(outcome.acceptedPlacements)}</TableCell>
                      <TableCell className="text-right font-mono text-emerald-500">{formatNumber(outcome.enrolledStudents)}</TableCell>
                      <TableCell className="text-right font-mono font-medium">{outcome.conversionRate}%</TableCell>
                      <TableCell className="text-right font-mono text-destructive">{outcome.dropoffRate}%</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="capacity" className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <Badge className="text-xs bg-primary/20 text-primary border-primary/30">{demand?.length || 0} Programs</Badge>
            <span className="text-xs text-muted-foreground">Program-level demand vs approved capacity analysis</span>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Program</TableHead>
                    <TableHead>Institution</TableHead>
                    <TableHead className="text-right">Capacity</TableHead>
                    <TableHead className="text-right">Applications</TableHead>
                    <TableHead className="text-right">Demand Ratio</TableHead>
                    <TableHead className="text-right">Fill Rate</TableHead>
                    <TableHead>Risk</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingDemand ? (
                    Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                  ) : demand?.map((program) => (
                    <TableRow key={program.id}>
                      <TableCell className="font-medium text-sm">{program.programName}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm text-primary">{program.institution}</span>
                          <span className="text-xs text-muted-foreground">{program.county}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono">{formatNumber(program.approvedCapacity)}</TableCell>
                      <TableCell className="text-right font-mono">{formatNumber(program.applications)}</TableCell>
                      <TableCell className="text-right">
                        <span className={`font-mono text-xs px-2 py-0.5 rounded-sm ${program.demandRatio > 2 ? "bg-destructive/10 text-destructive" : program.demandRatio < 0.5 ? "bg-amber-500/10 text-amber-500" : "bg-muted text-muted-foreground"}`}>
                          {program.demandRatio}x
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-mono">{program.fillRate}%</TableCell>
                      <TableCell><StatusBadge status={program.riskLevel} /></TableCell>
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
