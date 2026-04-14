import React from "react";
import { 
  useGetAttritionCohorts,
  useGetAttritionHotspots,
  useGetTransitionRates,
  useGetEarlyWarnings
} from "@workspace/api-client-react";
import { 
  getGetAttritionCohortsQueryKey,
  getGetAttritionHotspotsQueryKey,
  getGetTransitionRatesQueryKey,
  getGetEarlyWarningsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatNumber } from "@/lib/utils";

export default function Attrition() {
  const { data: cohorts, isLoading: loadingCohorts } = useGetAttritionCohorts({ query: { queryKey: getGetAttritionCohortsQueryKey() } });
  const { data: hotspots, isLoading: loadingHotspots } = useGetAttritionHotspots({ query: { queryKey: getGetAttritionHotspotsQueryKey() } });
  const { data: transitionRates, isLoading: loadingTransitions } = useGetTransitionRates({ query: { queryKey: getGetTransitionRatesQueryKey() } });
  const { data: warnings, isLoading: loadingWarnings } = useGetEarlyWarnings({ query: { queryKey: getGetEarlyWarningsQueryKey() } });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Attrition & Transition</h1>
          <p className="text-muted-foreground mt-1">Module 02: Cohort tracking and dropout early warnings.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cohort Progression */}
        <Card className="col-span-1 lg:col-span-2">
          <CardHeader>
            <CardTitle>National Cohort Progression</CardTitle>
            <CardDescription>Tracking learner persistence from intake to current level.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cohort Year</TableHead>
                    <TableHead>Level</TableHead>
                    <TableHead>County</TableHead>
                    <TableHead className="text-right">Intake Count</TableHead>
                    <TableHead className="text-right">Current Count</TableHead>
                    <TableHead className="text-right">Attrition Rate</TableHead>
                    <TableHead className="text-right">Transition Rate</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingCohorts ? (
                    Array(3).fill(0).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={7}><Skeleton className="h-6 w-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : cohorts?.map((cohort) => (
                    <TableRow key={cohort.id}>
                      <TableCell className="font-medium font-mono">{cohort.cohortYear}</TableCell>
                      <TableCell>{cohort.level}</TableCell>
                      <TableCell>{cohort.county}</TableCell>
                      <TableCell className="text-right font-mono text-muted-foreground">{formatNumber(cohort.startCount)}</TableCell>
                      <TableCell className="text-right font-mono font-medium">{formatNumber(cohort.currentCount)}</TableCell>
                      <TableCell className="text-right">
                        <span className={`font-mono font-medium ${cohort.attritionRate > 15 ? 'text-destructive' : 'text-emerald-500'}`}>
                          {cohort.attritionRate}%
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-mono">{cohort.transitionRate}%</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Attrition Hotspots */}
        <Card>
          <CardHeader>
            <CardTitle>Attrition Hotspots</CardTitle>
            <CardDescription>Regions with statistically significant dropout rates.</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Region/County</TableHead>
                  <TableHead className="text-right">Rate</TableHead>
                  <TableHead>Primary Cause</TableHead>
                  <TableHead className="pr-6 text-right">Severity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingHotspots ? (
                   Array(4).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={4}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                ) : hotspots?.map((hotspot) => (
                  <TableRow key={hotspot.id}>
                    <TableCell className="pl-6 font-medium">
                      <div className="flex flex-col">
                        <span>{hotspot.region}</span>
                        <span className="text-xs text-muted-foreground">{hotspot.county}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono text-destructive">{hotspot.attritionRate}%</TableCell>
                    <TableCell className="text-sm truncate max-w-[120px]">{hotspot.primaryCause}</TableCell>
                    <TableCell className="pr-6 text-right"><StatusBadge status={hotspot.riskLevel} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Early Warnings */}
        <Card>
          <CardHeader>
            <CardTitle>Early Warning System</CardTitle>
            <CardDescription>Schools flagged for immediate intervention.</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">School</TableHead>
                  <TableHead>Warning Type</TableHead>
                  <TableHead className="text-right">Risk Score</TableHead>
                  <TableHead className="pr-6 text-right">Learners</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingWarnings ? (
                   Array(4).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={4}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                ) : warnings?.map((warning) => (
                  <TableRow key={warning.id}>
                    <TableCell className="pl-6 font-medium text-primary hover:underline cursor-pointer">{warning.schoolName}</TableCell>
                    <TableCell className="text-xs uppercase tracking-wider">{warning.warningType}</TableCell>
                    <TableCell className="text-right">
                      <span className={`font-mono px-2 py-0.5 rounded-sm ${warning.riskScore > 80 ? 'bg-destructive/10 text-destructive' : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'}`}>
                        {warning.riskScore}
                      </span>
                    </TableCell>
                    <TableCell className="pr-6 text-right font-mono text-muted-foreground">{formatNumber(warning.affectedLearners)}</TableCell>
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