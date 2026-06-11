import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import OnboardingPage from "./pages/OnboardingPage";
import GeneratingPage from "./pages/GeneratingPage";
import PlansPage from "./pages/PlansPage";
import PlanDetailPage from "./pages/PlanDetailPage";
import SharePage from "./pages/SharePage";
import SubscribePage from "./pages/SubscribePage";
import CollaboPage from "./pages/CollaboPage";
import TripActivePage from "./pages/TripActivePage";
import DeveloperPage from "./pages/DeveloperPage";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/onboarding" component={OnboardingPage} />
      <Route path="/generating" component={GeneratingPage} />
      <Route path="/plans" component={PlansPage} />
      <Route path="/plan/:id" component={PlanDetailPage} />
      <Route path="/share" component={SharePage} />
      <Route path="/subscribe" component={SubscribePage} />
      <Route path="/collabo" component={CollaboPage} />
      <Route path="/trip" component={TripActivePage} />
      <Route path="/developer" component={DeveloperPage} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
