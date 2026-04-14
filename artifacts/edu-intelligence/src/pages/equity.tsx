import React from "react";
import { 
  useGetEquityRegionalScores,
  useGetGenderParity,
  useGetUnderservedRegions,
  useGetEquityStats
} from "@workspace/api-client-react";
import { 
  getGetEquityRegionalScoresQueryKey,
  getGetGenderParityQueryKey,
  getGetUnderservedRegionsQueryKey,
  getGetEquityStatsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Map, Users, AlertTriangle, Activity } from "lucide-react";
import { formatNumber, formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export default function Equity() {
  const { data: stats, isLoading: loadingStats } = useGetEquityStats({ query: { queryKey: getGetEquityStatsQueryKey() } });
  const { data: regionalScores, isLoading: loadingScores } = useGetEquityRegionalScores({ query: { queryKey: getGetEquityRegionalScoresQueryKey() } });
  const { data: genderParity, isLoading: loadingParity } = useGetGenderParity({ query: { queryKey: getGetGenderParityQueryKey() } });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Equity & Geography</h1>
          <p className="text-muted-foreground mt-1">Module 09: Resource distribution and demographic parity analysis.</p>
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
                  <Activity className="h-4 w-4 text-primary" /> National Equity Score
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">{stats.nationalEquityScore}/100</div>
                <p className="text-sm text-muted-foreground mt-1">Overall distribution fairness</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <Users className="h-4 w-4" /> Gender Parity Index
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.avgGenderParityIndex.toFixed(2)}</div>
                <p className="text-sm text-muted-foreground mt-1">National average</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-destructive">
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-destructive" /> Severe Disparity
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-destructive">{stats.severeDisparityRegions}</div>
                <p className="text-sm text-muted-foreground mt-1">Regions flagged</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-amber-500">
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <Map className="h-4 w-4 text-amber-500" /> Underserved Learners
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-amber-500">{formatNumber(stats.underservedLearners)}</div>
                <p className="text-sm text-muted-foreground mt-1 font-mono">{stats.asalRegions} ASAL Regions</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Regional Equity Scores</CardTitle>
            <CardDescription>Resource distribution metrics by county.</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6">Region / County</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead className="text-right">Funding/Learner</TableHead>
                    <TableHead className="text-right pr-6">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingScores ? (
                     Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={4}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                  ) : regionalScores?.map((region) => (
                    <TableRow key={region.id}>
                      <TableCell className="pl-6">
                        <div className="flex flex-col">
                          <span className="font-medium flex items-center gap-2">
                            {region.county}
                            {region.isASAL && <Badge variant="secondary" className="text-[9px] px-1 py-0">ASAL</Badge>}
                          </span>
                          <span className="text-xs text-muted-foreground uppercase tracking-wider">{region.region}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div className={`h-full ${region.equityScore > 75 ? 'bg-emerald-500' : region.equityScore > 50 ? 'bg-amber-500' : 'bg-destructive'}`} style={{ width: `${region.equityScore}%` }} />
                          </div>
                          <span className="font-mono text-xs">{region.equityScore}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono">{formatCurrency(region.fundingPerLearner)}</TableCell>
                      <TableCell className="text-right pr-6">
                        <StatusBadge status={region.equityLevel === 'severe_disparity' ? 'red' : region.equityLevel === 'moderate_disparity' ? 'amber' : 'green'} label={region.equityLevel.replace('_', ' ')} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Gender Parity Indicators</CardTitle>
            <CardDescription>Enrollment parity by level and county.</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6">County / Level</TableHead>
                    <TableHead className="text-right">Male</TableHead>
                    <TableHead className="text-right">Female</TableHead>
                    <TableHead className="text-right pr-6">Parity Index</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingParity ? (
                     Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={4}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                  ) : genderParity?.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell className="pl-6">
                        <div className="flex flex-col">
                          <span className="font-medium">{entry.county}</span>
                          <span className="text-xs text-muted-foreground">{entry.level}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-blue-400">{formatNumber(entry.maleEnrollment)}</TableCell>
                      <TableCell className="text-right font-mono text-rose-400">{formatNumber(entry.femaleEnrollment)}</TableCell>
                      <TableCell className="text-right pr-6">
                        <div className="flex flex-col items-end">
                           <span className={`font-mono font-medium ${Math.abs(entry.parityIndex - 1) > 0.1 ? 'text-destructive' : 'text-emerald-500'}`}>
                             {entry.parityIndex.toFixed(2)}
                           </span>
                           <span className="text-[10px] text-muted-foreground uppercase">{entry.trend}</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}