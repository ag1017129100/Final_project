import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import FactoriesPage from "@/pages/factories";
import ShopsPage from "@/pages/shops";
import MachinesPage from "@/pages/machines";
import VideoBackground from "@/components/video-background";
import Navigation from "@/components/navigation";
import Sidebar from "@/components/sidebar";
import Prescriptive from "@/components/Prescriptive";
import SparePartsApp from "@/components/SparePartsApp";
import Ollama from "./components/Ollama";

function Router() {
  return (
    <Switch>
      <Route path="/" component={FactoriesPage} />
      
      <Route path="/factories/:factoryId/shops" component={ShopsPage} />
      <Route path="/factories/:factoryId/shops/:shopId/machines" component={MachinesPage} />
      <Route path="/factories/:factoryId/prescriptive" component={Prescriptive} />
      <Route path="/prescriptive" component={Prescriptive} />
      <Route path="/spares" component={SparePartsApp} />
      <Route path="/ollama" component={Ollama} />
    </Switch>
  );
}

function App() {
  const [location] = useLocation();
  const hideSidebar = location === '/' || location.startsWith('/spares') || location.startsWith('/prescriptive') || /\/factories\/[^/]+\/prescriptive/.test(location);
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-gray-900 overflow-x-hidden">
          <VideoBackground />
          <Navigation />
          <div className="relative z-20 flex min-h-screen flex-col lg:flex-row">
            <main className={`order-2 lg:order-1 flex-1 p-6`}>
              <Router />
            </main>
            {!hideSidebar && <Sidebar />}
          </div>
          <Toaster />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;