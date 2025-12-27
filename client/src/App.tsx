import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import Roster from "@/pages/Roster";
import Titles from "@/pages/Titles";
import Calendar from "@/pages/Calendar";
import Office from "@/pages/Office";
import BulkImageUpload from "@/pages/BulkImageUpload";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/roster" component={Roster} />
      <Route path="/titles" component={Titles} />
      <Route path="/calendar" component={Calendar} />
      <Route path="/office" component={Office} />
      <Route path="/upload" component={BulkImageUpload} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
