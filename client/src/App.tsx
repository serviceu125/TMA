import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Catalog from "@/pages/catalog";
import Admin from "@/pages/admin";
import BookDetail from "@/pages/book-detail";
import BottomNavigation from "@/components/bottom-navigation";

function Router() {
  return (
    <div className="max-w-md mx-auto bg-card min-h-screen relative">
      <Switch>
        <Route path="/" component={Catalog} />
        <Route path="/admin" component={Admin} />
        <Route path="/book/:id" component={BookDetail} />
        <Route component={NotFound} />
      </Switch>
      <BottomNavigation />
    </div>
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
