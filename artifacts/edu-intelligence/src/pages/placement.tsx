import React from "react";
import { 
  useGetPlacementDemandCapacity,
  useGetPlacementOutcomes,
  useGetPlacementStats
} from "@workspace/api-client-react";
import { 
  getGetPlacementDemandCapacityQueryKey,
  getGetPlacementOutcomesQueryKey,
  getGetPlacementStatsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GraduationCap, ArrowRight, TrendingDown, Percent } from "lucide-react";
import { formatNumber } from "@/lib/utils";

export default function Placement() {
  const { data: stats, isLoading: loadingStats } = useGetPlacementStats({ query: { queryKey: getGetPlacementStatsQueryKey() } });
  const { data: demand, isLoading: loadingDemand } = useGetPlacementDemandCapacity({ query: { queryKey: getGetPlacementDemandCapacityQueryKey() } });
  const { data: outcomes, isLoading: loadingOutcomes } = useGetPlacementOutcomes({ query: { queryKey: getGetPlacementOutcomesQueryKey() } });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">University Placement</h1>
          <p className="text-muted-foreground mt-1">Module 07: Higher education access and program demand alignment.</p>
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
                  <GraduationCap className="h-4 w-4" /> Total Placements
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{formatNumber(stats.totalPlacements)}</div>
                <p className="text-sm text-muted-foreground mt-1 font-mono">Current Cycle</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <ArrowRight className="h-4 w-4 text-primary" /> Conversion Rate
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">{stats.conversionRate}%</div>
                <p className="text-sm text-muted-foreground mt-1">Offered to Enrolled</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <Percent className="h-4 w-4 text-emerald-500" /> Avg Fill Rate
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.avgFillRate}%</div>
                <p className="text-sm text-muted-foreground mt-1 font-mono">{stats.overSubscribedPrograms} over, {stats.underSubscribedPrograms} under</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-amber-500">
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <TrendingDown className="h-4 w-4 text-amber-500" /> Placement Leakage
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-amber-500">{formatNumber(stats.placementLeakage)}</div>
                <p className="text-sm text-muted-foreground mt-1">Students not reporting</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Tabs defaultValue="demand" className="space-y-4">
        <TabsList className="bg-muted">
          <TabsTrigger value="demand">Demand & Capacity ({demand?.length || 0})</TabsTrigger>
          <TabsTrigger value="outcomes">Placement Outcomes ({outcomes?.length || 0})</TabsTrigger>
        </TabsList>

        <TabsContent value="demand" className="space-y-4">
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
                    Array(5).fill(0).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={7}><Skeleton className="h-6 w-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : demand?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">No program data found.</TableCell>
                    </TableRow>
                  ) : demand?.map((program) => (
                    <TableRow key={program.id}>
                      <TableCell className="font-medium">{program.programName}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm text-primary hover:underline cursor-pointer">{program.institution}</span>
                          <span className="text-xs text-muted-foreground">{program.county}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono">{formatNumber(program.approvedCapacity)}</TableCell>
                      <TableCell className="text-right font-mono">{formatNumber(program.applications)}</TableCell>
                      <TableCell className="text-right">
                        <span className={`font-mono text-xs px-2 py-1 rounded-sm ${program.demandRatio > 2 ? 'bg-destructive/10 text-destructive' : program.demandRatio < 0.5 ? 'bg-amber-500/10 text-amber-500' : 'bg-muted'}`}>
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

        <TabsContent value="outcomes" className="space-y-4">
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
                    Array(5).fill(0).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={7}><Skeleton className="h-6 w-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : outcomes?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">No outcome data found.</TableCell>
                    </TableRow>
                  ) : outcomes?.map((outcome) => (
                    <TableRow key={outcome.id}>
                      <TableCell className="font-medium">
                        <div className="flex flex-col">
                          <span className="text-primary hover:underline cursor-pointer">{outcome.institution}</span>
                          <span className="text-xs text-muted-foreground">{outcome.county}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm">{outcome.cycle}</TableCell>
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
      </Tabs>
    </div>
  );
}