import { useLocation } from "wouter";
import Prescriptive from "@/components/Prescriptive";
import { ChevronRight } from "lucide-react";

export default function Navigation() {
  const [location] = useLocation();
  
  const getBreadcrumbs = () => {
    const segments = location.split('/').filter(Boolean);
    
    if (segments.length === 0) {
      return [{ label: "Factories", path: "/" }];
    }
    
    const breadcrumbs = [{ label: "Factories", path: "/" }];
    
    if (segments.length >= 3 && segments[1] === "shops") {
      breadcrumbs.push({ 
        label: "Shops", 
        path: `/factories/${segments[1]}/shops` 
      });
    }
    
    if (segments.length >= 5 && segments[3] === "machines") {
      breadcrumbs.push({ 
        label: "Machines", 
        path: `/factories/${segments[1]}/shops/${segments[3]}/machines` 
      });
    }
    
    return breadcrumbs;
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <nav className="relative z-30 glass-card">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
              <span className="text-blue-600 font-bold text-xl">TM</span>
            </div>
            <div>
              <h1 className="text-white text-2xl font-bold">TATA MOTORS</h1>
              <p className="text-blue-200 text-sm">Factory Management System</p>
            </div>
          </div>
          
          <div className="hidden md:flex items-center space-x-2 text-white">
            {/* {breadcrumbs.map((crumb, index) => (
              <div key={crumb.path} className="flex items-center space-x-2">
                <span className="cursor-pointer hover:text-blue-300 transition-colors">
                  {crumb.label}
                </span>
                {index < breadcrumbs.length - 1 && (
                  <ChevronRight className="w-4 h-4 text-blue-300" />
                )}
              </div>
            ))} */}
          </div>

          <div className="flex items-center space-x-4">
            {/* <button className="text-white hover:text-blue-300 transition-colors">
              <i className="fas fa-bell text-xl"></i>
              
            </button> */}
            {/* <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
              <i className="fas fa-user text-white"></i>
            </div> */}
          </div>
        </div>
      </div>
    </nav>
  );
}