import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Home } from "@/pages/Home";
import { XSSDemo } from "@/pages/XSSDemo";
import { SQLInjectionDemo } from "@/pages/SQLInjectionDemo";
import { DNSDemo } from "@/pages/DNSDemo";
import { ReconDemo } from "@/pages/ReconDemo";

// Placeholder components for future implementation
const Placeholder = ({ title }: { title: string }) => (
  <div className="h-screen flex items-center justify-center bg-background text-foreground">
    <div className="text-center space-y-4">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-muted-foreground">Coming Soon</p>
    </div>
  </div>
);

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/xss" component={XSSDemo} />
      <Route path="/sqli" component={SQLInjectionDemo} />
      <Route path="/dns" component={DNSDemo} />
      <Route path="/recon" component={ReconDemo} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
