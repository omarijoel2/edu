import React from "react";
import { 
  useGetExecutiveBriefs,
  useGetExecutiveScenarios,
  useGetExecutiveDecisions
} from "@workspace/api-client-react";
import { 
  getGetExecutiveBriefsQueryKey,
  getGetExecutiveScenariosQueryKey,
  getGetExecutiveDecisionsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Calculator, History } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Executive() {
  const { data: briefs, isLoading: loadingBriefs } = useGetExecutiveBriefs({ query: { queryKey: getGetExecutiveBriefsQueryKey() } });
  const { data: scenarios, isLoading: loadingScenarios } = useGetExecutiveScenarios({ query: { queryKey: getGetExecutiveScenariosQueryKey() } });
  const { data: decisions, isLoading: loadingDecisions } = useGetExecutiveDecisions({ query: { queryKey: getGetExecutiveDecisionsQueryKey() } });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Executive Decision Support</h1>
          <p className="text-muted-foreground mt-1">Module 10: Strategic briefs, policy scenarios, and decision logging.</p>
        </div>
      </div>

      <Tabs defaultValue="briefs" className="space-y-4">
        <TabsList className="bg-muted">
          <TabsTrigger value="briefs" className="flex items-center gap-2"><FileText className="h-4 w-4" /> Executive Briefs</TabsTrigger>
          <TabsTrigger value="scenarios" className="flex items-center gap-2"><Calculator className="h-4 w-4" /> Policy Scenarios</TabsTrigger>
          <TabsTrigger value="decisions" className="flex items-center gap-2"><History className="h-4 w-4" /> Decision Log</TabsTrigger>
        </TabsList>

        <TabsContent value="briefs" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {loadingBriefs ? (
              Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-48 w-full" />)
            ) : briefs?.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">No briefs found.</div>
            ) : briefs?.map((brief) => (
              <Card key={brief.id}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardDescription className="uppercase tracking-wider text-xs font-semibold mb-1 flex gap-2 items-center">
                        <span className="text-primary">{brief.type.replace('_', ' ')}</span>
                        <span className="text-muted-foreground">•</span>
                        <span>{brief.period}</span>
                      </CardDescription>
                      <CardTitle className="text-xl">{brief.title}</CardTitle>
                    </div>
                    <StatusBadge status={brief.status === 'published' ? 'green' : brief.status === 'approved' ? 'amber' : 'default'} label={brief.status} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Key Findings</h4>
                      <ul className="space-y-2 text-sm">
                        {brief.keyFindings.map((finding, i) => (
                          <li key={i} className="flex gap-2"><span className="text-primary">•</span>{finding}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-destructive uppercase tracking-wider">Top Risks</h4>
                      <ul className="space-y-2 text-sm">
                        {brief.topRisks.map((risk, i) => (
                          <li key={i} className="flex gap-2"><span className="text-destructive">•</span>{risk}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-emerald-500 uppercase tracking-wider">Recommendations</h4>
                      <ul className="space-y-2 text-sm">
                        {brief.recommendations.map((rec, i) => (
                          <li key={i} className="flex gap-2"><span className="text-emerald-500">•</span>{rec}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="mt-6 pt-4 border-t flex justify-between items-center text-xs text-muted-foreground">
                    <span>Generated: {new Date(brief.createdDate).toLocaleDateString()}</span>
                    {brief.approvedBy && <span>Approved by: <span className="font-semibold text-foreground">{brief.approvedBy}</span></span>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="scenarios" className="space-y-4">
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Scenario</TableHead>
                    <TableHead>Lever / Change</TableHead>
                    <TableHead>Projected Impact</TableHead>
                    <TableHead>Affected / Budget</TableHead>
                    <TableHead>Confidence</TableHead>
                    <TableHead>Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingScenarios ? (
                    Array(4).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={6}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                  ) : scenarios?.map((scenario) => (
                    <TableRow key={scenario.id}>
                      <TableCell className="font-medium">
                        <div className="flex flex-col">
                          <span>{scenario.name}</span>
                          <span className="text-xs text-muted-foreground font-normal">{scenario.description}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-xs uppercase tracking-wider text-muted-foreground">{scenario.lever}</span>
                          <span className="font-mono text-sm">{scenario.parameterChange}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{scenario.projectedImpact}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-mono text-sm">{scenario.affectedLearners.toLocaleString()} learners</span>
                          <span className={`font-mono text-xs ${scenario.budgetImpact > 0 ? 'text-destructive' : 'text-emerald-500'}`}>
                            {scenario.budgetImpact > 0 ? '+' : ''}{scenario.budgetImpact.toLocaleString()} KES
                          </span>
                        </div>
                      </TableCell>
                      <TableCell><StatusBadge status={scenario.confidence} /></TableCell>
                      <TableCell className="text-sm text-muted-foreground">{new Date(scenario.createdDate).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="decisions" className="space-y-4">
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Decision / Expected Outcome</TableHead>
                    <TableHead>Decided By</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingDecisions ? (
                    Array(4).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={4}><Skeleton className="h-6 w-full" /></TableCell></TableRow>)
                  ) : decisions?.map((decision) => (
                    <TableRow key={decision.id}>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <span className="font-medium text-primary">{decision.title}</span>
                          <span className="text-sm">{decision.decisionTaken}</span>
                          <span className="text-xs text-muted-foreground border-l-2 pl-2 mt-1 border-muted">{decision.expectedOutcome}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{decision.decidedBy}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{new Date(decision.decisionDate).toLocaleDateString()}</TableCell>
                      <TableCell><StatusBadge status={decision.implementationStatus === 'completed' ? 'green' : decision.implementationStatus === 'in_progress' ? 'amber' : 'default'} label={decision.implementationStatus.replace('_', ' ')} /></TableCell>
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