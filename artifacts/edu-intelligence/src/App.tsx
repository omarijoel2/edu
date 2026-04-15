import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "next-themes";
import { Layout } from "@/components/layout";
import NotFound from "@/pages/not-found";

// Page imports
import Dashboard from "@/pages/dashboard";
import Enrollment from "@/pages/enrollment";
import Attrition from "@/pages/attrition";
import Capacity from "@/pages/capacity";
import Ghost from "@/pages/ghost";
import Funding from "@/pages/funding";
import Reconciliation from "@/pages/reconciliation";
import Placement from "@/pages/placement";
import Skills from "@/pages/skills";
import Equity from "@/pages/equity";
import Executive from "@/pages/executive";
import Audit from "@/pages/audit";
import Integration from "@/pages/integration";
import Mdm from "@/pages/mdm";
import Admin from "@/pages/admin";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/enrollment" component={Enrollment} />
      <Route path="/attrition" component={Attrition} />
      <Route path="/capacity" component={Capacity} />
      <Route path="/ghost" component={Ghost} />
      <Route path="/funding" component={Funding} />
      <Route path="/reconciliation" component={Reconciliation} />
      <Route path="/placement" component={Placement} />
      <Route path="/skills" component={Skills} />
      <Route path="/equity" component={Equity} />
      <Route path="/executive" component={Executive} />
      <Route path="/audit" component={Audit} />
      <Route path="/integration" component={Integration} />
      <Route path="/mdm" component={Mdm} />
      <Route path="/admin" component={Admin} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
        <TooltipProvider delayDuration={150}>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Layout>
              <Router />
            </Layout>
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;