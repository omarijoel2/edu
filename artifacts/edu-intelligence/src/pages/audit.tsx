import React, { useState } from "react";
import { 
  useGetAuditCases,
  useGetAuditStats,
  useGetComplianceScorecard
} from "@workspace/api-client-react";
import { 
  getGetAuditCasesQueryKey,
  getGetAuditStatsQueryKey,
  getGetComplianceScorecardQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShieldCheck, Clock, FileWarning, Banknote } from "lucide-react";
import { formatNumber, formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export default function Audit() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  
  const { data: stats, isLoading: loadingStats } = useGetAuditStats({ query: { queryKey: getGetAuditStatsQueryKey() } });
  const { data: scorecard, isLoading: loadingScorecard } = useGetComplianceScorecard({ query: { queryKey: getGetComplianceScorecardQueryKey() } });
  
  const casesParams = statusFilter !== "all" ? { status: statusFilter as any } : undefined;
  const { data: cases, isLoading: loadingCases } = useGetAuditCases(casesParams, { 
    query: { queryKey: getGetAuditCasesQueryKey(casesParams) } 
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Audit & Compliance</h1>
          <p className="text-muted-foreground mt-1">Module 11: Case management and compliance monitoring.</p>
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
                  <FileWarning className="h-4 w-4" /> Open Cases
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">{formatNumber(stats.openCases)}</div>
                <p className="text-sm text-muted-foreground mt-1 font-mono">{formatNumber(stats.escalatedCases)} Escalated</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-destructive">
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <Clock className="h-4 w-4 text-destructive" /> Overdue Cases
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-destructive">{formatNumber(stats.overdueCases)}</div>
                <p className="text-sm text-muted-foreground mt-1">SLA exceeded</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <Banknote className="h-4 w-4 text-amber-500" /> Financial Exposure
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-amber-500">{formatCurrency(stats.totalFinancialExposure)}</div>
                <p className="text-sm text-emerald-500 mt-1 font-mono">Rec: {formatCurrency(stats.recoveredAmount)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-500" /> Resolution Time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.avgTimeToClose} days</div>
                <p className="text-sm text-muted-foreground mt-1 font-mono">Avg time to close</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Tabs defaultValue="cases" className="space-y-4">
        <TabsList className="bg-muted">
          <TabsTrigger value="cases">Case Queue ({cases?.length || 0})</TabsTrigger>
          <TabsTrigger value="scorecard">Compliance Scorecard</TabsTrigger>
        </TabsList>

        <TabsContent value="cases" className="space-y-4">
          <Card>
            <div className="p-4 border-b flex justify-between items-center bg-card/50">
              <h3 className="font-semibold">Case Management</h3>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Cases</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="under_review">Under Review</SelectItem>
                  <SelectItem value="escalated">Escalated</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Case # / Title</TableHead>
                    <TableHead>Entity / Module</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Exposure</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>Timeline</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingCases ? (
                    Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                  ) : cases?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">No cases found.</TableCell>
                    </TableRow>
                  ) : cases?.map((auditCase) => (
                    <TableRow key={auditCase.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-mono text-xs text-muted-foreground">{auditCase.caseNumber}</span>
                          <span className="font-medium text-primary hover:underline cursor-pointer">{auditCase.title}</span>
                          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{auditCase.caseType}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium">{auditCase.institution}</span>
                          <span className="text-xs text-muted-foreground">{auditCase.county} • {auditCase.sourceModule}</span>
                        </div>
                      </TableCell>
                      <TableCell><StatusBadge status={auditCase.severity} /></TableCell>
                      <TableCell><StatusBadge status={['resolved', 'closed'].includes(auditCase.status) ? 'green' : auditCase.status === 'escalated' ? 'red' : 'amber'} label={auditCase.status.replace('_', ' ')} /></TableCell>
                      <TableCell className="text-right font-mono text-destructive">{formatCurrency(auditCase.financialExposure)}</TableCell>
                      <TableCell className="text-sm">{auditCase.assignedTo}</TableCell>
                      <TableCell>
                        <div className="flex flex-col text-xs text-muted-foreground">
                          <span>Opened: {new Date(auditCase.openedDate).toLocaleDateString()}</span>
                          <span>Updated: {new Date(auditCase.lastUpdated).toLocaleDateString()}</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="scorecard" className="space-y-4">
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6">County</TableHead>
                    <TableHead>Compliance Score</TableHead>
                    <TableHead className="text-right">Open Cases</TableHead>
                    <TableHead className="text-right">Resolved</TableHead>
                    <TableHead className="text-right pr-6">Financial Exposure</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingScorecard ? (
                    Array(5).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={5}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                  ) : scorecard?.map((entry) => (
                    <TableRow key={entry.county}>
                      <TableCell className="pl-6 font-medium">{entry.county}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div className={`h-full ${entry.complianceScore > 80 ? 'bg-emerald-500' : entry.complianceScore > 50 ? 'bg-amber-500' : 'bg-destructive'}`} style={{ width: `${entry.complianceScore}%` }} />
                          </div>
                          <span className="font-mono text-sm">{entry.complianceScore}</span>
                          <span className="text-[10px] text-muted-foreground uppercase">{entry.trend}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-destructive">{entry.openCases}</TableCell>
                      <TableCell className="text-right font-mono text-emerald-500">{entry.resolvedCases}</TableCell>
                      <TableCell className="text-right pr-6 font-mono font-medium">{formatCurrency(entry.financialExposure)}</TableCell>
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