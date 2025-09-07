import { Book, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

export default function BottomNavigation() {
  const [location, setLocation] = useLocation();

  const isActive = (path: string) => {
    if (path === "/" && location === "/") return true;
    if (path !== "/" && location.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-card border-t border-border px-4 py-2">
      <div className="flex justify-around">
        <Button
          variant="ghost"
          onClick={() => setLocation("/")}
          className={`flex flex-col items-center py-2 px-3 ${
            isActive("/") ? "text-primary" : "text-muted-foreground"
          }`}
          data-testid="nav-catalog"
        >
          <Book className="h-5 w-5 mb-1" />
          <span className="text-xs">Каталог</span>
        </Button>
        <Button
          variant="ghost"
          onClick={() => setLocation("/admin")}
          className={`flex flex-col items-center py-2 px-3 ${
            isActive("/admin") ? "text-primary" : "text-muted-foreground"
          }`}
          data-testid="nav-admin"
        >
          <Settings className="h-5 w-5 mb-1" />
          <span className="text-xs">Админка</span>
        </Button>
      </div>
    </nav>
  );
}
