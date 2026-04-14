import React from "react";
import { 
  useGetFundingAlignment,
  useGetFundingDiscrepancies,
  useGetFundingStats
} from "@workspace/api-client-react";
import { 
  getGetFundingAlignmentQueryKey,
  getGetFundingDiscrepanciesQueryKey,
  getGetFundingStatsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Wallet, TrendingUp, TrendingDown, Percent, DollarSign } from "lucide-react";
import { formatNumber, formatCurrency } from "@/lib/utils";

export default function Funding() {
  const { data: stats, isLoading: loadingStats } = useGetFundingStats({ query: { queryKey: getGetFundingStatsQueryKey() } });
  const { data: alignment, isLoading: loadingAlignment } = useGetFundingAlignment({ query: { queryKey: getGetFundingAlignmentQueryKey() } });
  const { data: discrepancies, isLoading: loadingDiscrepancies } = useGetFundingDiscrepancies({ query: { queryKey: getGetFundingDiscrepanciesQueryKey() } });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Funding Alignment</h1>
          <p className="text-muted-foreground mt-1">Module 05: Capitation distribution and variance analysis.</p>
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
                  <Wallet className="h-4 w-4 text-primary" /> Total Disbursed
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(stats.totalDisbursed)}</div>
                <p className="text-sm text-muted-foreground mt-1 font-mono">Budget: {formatCurrency(stats.totalBudget)}</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-destructive">
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-destructive" /> Total Variance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-destructive">{formatCurrency(stats.totalVariance)}</div>
                <p className="text-sm text-muted-foreground mt-1 font-mono">Avg Variance: {stats.avgVariancePercent}%</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <TrendingDown className="h-4 w-4 text-amber-500" /> Overfunded
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{formatNumber(stats.overfundedInstitutions)}</div>
                <p className="text-sm text-muted-foreground mt-1">Institutions</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-destructive" /> Est. Leakage
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-destructive">{formatCurrency(stats.estimatedLeakage)}</div>
                <p className="text-sm text-muted-foreground mt-1">System-wide estimate</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Tabs defaultValue="alignment" className="space-y-4">
        <TabsList className="bg-muted">
          <TabsTrigger value="alignment">All Alignment ({alignment?.length || 0})</TabsTrigger>
          <TabsTrigger value="discrepancies" className="text-destructive data-[state=active]:text-destructive">Discrepancies ({discrepancies?.length || 0})</TabsTrigger>
        </TabsList>

        <TabsContent value="alignment" className="space-y-4">
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Institution</TableHead>
                    <TableHead>Level / Location</TableHead>
                    <TableHead className="text-right">Verified Enr.</TableHead>
                    <TableHead className="text-right">Expected</TableHead>
                    <TableHead className="text-right">Actual Disbursed</TableHead>
                    <TableHead className="text-right">Variance</TableHead>
                    <TableHead>Risk</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingAlignment ? (
                    Array(5).fill(0).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={7}><Skeleton className="h-6 w-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : alignment?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">No records found.</TableCell>
                    </TableRow>
                  ) : alignment?.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium text-primary hover:underline cursor-pointer">{record.schoolName}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm">{record.level}</span>
                          <span className="text-xs text-muted-foreground">{record.county}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono">{formatNumber(record.verifiedEnrollment)}</TableCell>
                      <TableCell className="text-right font-mono text-muted-foreground">{formatCurrency(record.expectedFunding)}</TableCell>
                      <TableCell className="text-right font-mono font-medium">{formatCurrency(record.actualFunding)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex flex-col items-end">
                           <span className={`font-mono text-sm font-medium ${record.variance > 0 ? 'text-destructive' : record.variance < 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
                             {record.variance > 0 ? '+' : ''}{formatCurrency(record.variance)}
                           </span>
                           <span className="text-[10px] text-muted-foreground">{record.variancePercent}%</span>
                        </div>
                      </TableCell>
                      <TableCell><StatusBadge status={record.riskLevel} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="discrepancies" className="space-y-4">
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Institution</TableHead>
                    <TableHead>Level / Location</TableHead>
                    <TableHead className="text-right">Verified Enr.</TableHead>
                    <TableHead className="text-right">Expected</TableHead>
                    <TableHead className="text-right">Actual Disbursed</TableHead>
                    <TableHead className="text-right">Variance</TableHead>
                    <TableHead>Risk</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingDiscrepancies ? (
                    Array(5).fill(0).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={7}><Skeleton className="h-6 w-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : discrepancies?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">No discrepancies found.</TableCell>
                    </TableRow>
                  ) : discrepancies?.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium text-primary hover:underline cursor-pointer">{record.schoolName}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm">{record.level}</span>
                          <span className="text-xs text-muted-foreground">{record.county}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono">{formatNumber(record.verifiedEnrollment)}</TableCell>
                      <TableCell className="text-right font-mono text-muted-foreground">{formatCurrency(record.expectedFunding)}</TableCell>
                      <TableCell className="text-right font-mono font-medium">{formatCurrency(record.actualFunding)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex flex-col items-end">
                           <span className={`font-mono text-sm font-medium ${record.variance > 0 ? 'text-destructive' : record.variance < 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
                             {record.variance > 0 ? '+' : ''}{formatCurrency(record.variance)}
                           </span>
                           <span className="text-[10px] text-muted-foreground">{record.variancePercent}%</span>
                        </div>
                      </TableCell>
                      <TableCell><StatusBadge status={record.riskLevel} /></TableCell>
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