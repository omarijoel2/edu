import React from "react";
import { 
  useGetDashboardSummary, 
  useGetDashboardKpis, 
  useGetDashboardAlerts, 
  useGetDashboardRiskMap 
} from "@workspace/api-client-react";
import { getGetDashboardSummaryQueryKey, getGetDashboardKpisQueryKey, getGetDashboardAlertsQueryKey, getGetDashboardRiskMapQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertCircle, TrendingUp, TrendingDown, Minus, Clock, ShieldAlert } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatNumber } from "@/lib/utils";

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary({ query: { queryKey: getGetDashboardSummaryQueryKey() } });
  const { data: kpis, isLoading: loadingKpis } = useGetDashboardKpis({ query: { queryKey: getGetDashboardKpisQueryKey() } });
  const { data: alerts, isLoading: loadingAlerts } = useGetDashboardAlerts({ query: { queryKey: getGetDashboardAlertsQueryKey() } });
  const { data: riskMap, isLoading: loadingRiskMap } = useGetDashboardRiskMap({ query: { queryKey: getGetDashboardRiskMapQueryKey() } });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Executive Command Center</h1>
          <p className="text-muted-foreground mt-1">National education integrity and intelligence overview.</p>
        </div>
        <div className="flex items-center text-sm text-muted-foreground gap-2">
          <Clock className="h-4 w-4" />
          <span>Last synchronized: {loadingSummary ? "..." : new Date(summary?.lastUpdated || "").toLocaleString()}</span>
        </div>
      </div>

      {/* Top Level Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {loadingSummary ? (
          Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32 w-full" />)
        ) : summary && (
          <>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider">Total Active Entities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{formatNumber(summary.totalSchools)}</div>
                <p className="text-sm text-muted-foreground mt-1 flex items-center justify-between">
                  <span>Schools Monitored</span>
                  <span className="font-mono">{formatNumber(summary.totalLearners)} learners</span>
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider">Integrity Index</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">{summary.enrollmentIntegrityIndex}/100</div>
                <p className="text-sm text-muted-foreground mt-1 flex items-center justify-between">
                  <span>Data Confidence</span>
                  <span className="font-mono text-emerald-500">{summary.dataConfidenceScore}%</span>
                </p>
              </CardContent>
            </Card>
            <Card className="border-destructive/30 bg-destructive/5">
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider text-destructive">Risk Exposure</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-destructive">{formatNumber(summary.highRiskSchools)}</div>
                <p className="text-sm text-destructive/80 mt-1 flex items-center justify-between">
                  <span>High Risk Institutions</span>
                  <span className="font-mono">{formatCurrency(summary.fundingAlignmentVariance)} var</span>
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="uppercase text-xs font-semibold tracking-wider">Audit & Compliance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{summary.openAuditCases}</div>
                <p className="text-sm text-muted-foreground mt-1 flex items-center justify-between">
                  <span>Open Investigations</span>
                  <span className="font-mono">Equity Idx: {summary.equityIndex}/100</span>
                </p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* KPI Grid */}
        <div className="col-span-1 lg:col-span-2 space-y-4">
          <h2 className="text-xl font-semibold tracking-tight">Key Performance Indicators</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {loadingKpis ? (
               Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)
            ) : kpis?.map((kpi) => (
              <Card key={kpi.id} className="overflow-hidden relative">
                <div className={`absolute top-0 left-0 w-1 h-full ${kpi.ragStatus === 'red' ? 'bg-destructive' : kpi.ragStatus === 'amber' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                <CardHeader className="pb-2 pl-5">
                  <div className="flex justify-between items-start">
                    <CardDescription className="text-xs uppercase tracking-wider">{kpi.module}</CardDescription>
                    <StatusBadge status={kpi.ragStatus} />
                  </div>
                  <CardTitle className="text-base">{kpi.name}</CardTitle>
                </CardHeader>
                <CardContent className="pl-5 pb-4">
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold">{kpi.unit === 'currency' ? formatCurrency(kpi.value) : kpi.unit === 'percentage' ? `${kpi.value}%` : formatNumber(kpi.value)}</span>
                    <div className="flex items-center text-xs font-medium">
                      {kpi.trend === 'up' && <TrendingUp className={`h-3 w-3 mr-1 ${kpi.ragStatus === 'red' ? 'text-destructive' : 'text-emerald-500'}`} />}
                      {kpi.trend === 'down' && <TrendingDown className={`h-3 w-3 mr-1 ${kpi.ragStatus === 'red' ? 'text-emerald-500' : 'text-destructive'}`} />}
                      {kpi.trend === 'stable' && <Minus className="h-3 w-3 mr-1 text-muted-foreground" />}
                      <span className="text-muted-foreground">
                        {kpi.trendValue > 0 ? '+' : ''}{kpi.trendValue}{kpi.unit === 'percentage' ? '%' : ''}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Priority Alerts Feed */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold tracking-tight">Priority Alerts</h2>
            <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">{alerts?.length || 0} Active</Badge>
          </div>
          <Card className="h-[460px] flex flex-col">
            <div className="overflow-y-auto p-4 space-y-4 flex-1">
              {loadingAlerts ? (
                Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)
              ) : alerts?.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">No active alerts.</div>
              ) : alerts?.map((alert) => (
                <div key={alert.id} className="border-b border-border/50 pb-4 last:border-0 last:pb-0">
                  <div className="flex justify-between items-start mb-1">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className={`h-4 w-4 ${alert.severity === 'critical' ? 'text-destructive' : 'text-amber-500'}`} />
                      <span className="text-xs font-medium text-muted-foreground">{alert.module}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{new Date(alert.timestamp).toLocaleDateString()}</span>
                  </div>
                  <h4 className="text-sm font-semibold">{alert.title}</h4>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{alert.description}</p>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-[10px] uppercase tracking-wider font-mono text-muted-foreground">{alert.region}</span>
                    {alert.financialExposure && (
                      <span className="text-xs font-mono text-destructive font-medium">{formatCurrency(alert.financialExposure)}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* National Risk Heatmap */}
      <div className="space-y-4 pt-4">
        <h2 className="text-xl font-semibold tracking-tight">National Risk Heatmap</h2>
        <Card>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[200px]">County</TableHead>
                  <TableHead>Overall Risk</TableHead>
                  <TableHead>Enrollment Risk</TableHead>
                  <TableHead>Funding Risk</TableHead>
                  <TableHead>Ghost Entity Risk</TableHead>
                  <TableHead>Capacity Risk</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingRiskMap ? (
                  Array(5).fill(0).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                    </TableRow>
                  ))
                ) : riskMap?.map((entry) => (
                  <TableRow key={entry.county}>
                    <TableCell className="font-medium">{entry.county}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={entry.riskLevel} label={entry.riskScore.toString()} />
                      </div>
                    </TableCell>
                    <TableCell><RiskBar score={entry.enrollmentRisk} /></TableCell>
                    <TableCell><RiskBar score={entry.fundingRisk} /></TableCell>
                    <TableCell><RiskBar score={entry.ghostRisk} /></TableCell>
                    <TableCell><RiskBar score={entry.capacityRisk} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}

function RiskBar({ score }: { score: number }) {
  // Score 0-100
  let color = "bg-emerald-500";
  if (score > 75) color = "bg-destructive";
  else if (score > 40) color = "bg-amber-500";

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden w-24">
        <div className={`h-full ${color}`} style={{ width: `${score}%` }} />
      </div>
      <span className="text-xs font-mono text-muted-foreground w-6 text-right">{score}</span>
    </div>
  );
}

// Temporary internal Badge to avoid circular deps if needed
function Badge({ children, variant, className }: any) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className}`}>{children}</span>;
}