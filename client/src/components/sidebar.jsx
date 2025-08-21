import { Activity, Cog, Bot, TrendingUp, Menu } from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";

export default function Sidebar() {
  const [location, navigate] = useLocation();
  const factoryMatch = location.match(/^\/factories\/([^\/]+)/);
  const factoryId = factoryMatch ? factoryMatch[1] : null;
  const [open, setOpen] = useState(false);
  return (
    <aside className="sticky top-24 self-start w-80 z-20 p-6">
      {/* Mobile toggle */}
      <button
        className="lg:hidden inline-flex items-center gap-2 px-3 py-2 mb-4 rounded-xl bg-white/10 text-white hover:bg-white/15"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="sidebar-panels"
      >
        <Menu className="w-5 h-5" />
        Sidebar
      </button>
      <div id="sidebar-panels" className={`flex flex-col space-y-6 pb-6 ${open ? '' : 'hidden lg:flex'}`}>
        {/* Prescriptive System Panel */}
        <div
          className="sidebar-panel rounded-2xl p-6 flex-1 cursor-pointer transition-transform transition-colors duration-200 hover:-translate-y-0.5 hover:bg-white/10 hover:shadow-lg"
          role="button"
          tabIndex={0}
          onClick={() => navigate(factoryId ? `/factories/${factoryId}/prescriptive` : '/prescriptive')}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') navigate(factoryId ? `/factories/${factoryId}/prescriptive` : '/prescriptive'); }}
        >
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
              <Bot className="text-white text-xl" />
            </div>
            <div>
              <h3 className="text-white text-xl font-semibold">Prescriptive System</h3>
              <p className="text-blue-200 text-sm">AI-powered insights</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="bg-white bg-opacity-10 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white text-sm font-medium">System Health</span>
                <span className="text-green-400 text-sm">98%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div className="bg-green-400 h-2 rounded-full" style={{width: '98%'}}></div>
              </div>
            </div>

            <div className="bg-white bg-opacity-10 rounded-xl p-4">
              <h4 className="text-white font-medium mb-3 flex items-center space-x-2">
                <Activity className="w-4 h-4" />
                <span>Recent Alerts</span>
              </h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                  <span className="text-blue-200 text-sm">Maintenance due in 2 days</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span className="text-blue-200 text-sm">Performance optimized</span>
                </div>
              </div>
            </div>

            <div className="bg-white bg-opacity-10 rounded-xl p-4">
              <div className="w-full h-32 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg mb-3 flex items-center justify-center">
                <TrendingUp className="w-12 h-12 text-white" />
              </div>
              <p className="text-blue-200 text-sm">AI recommendations ready</p>
            </div>
          </div>
        </div>

        {/* Spare Parts Management Panel */}
        <div
          className="sidebar-panel rounded-2xl p-6 flex-1 cursor-pointer transition-transform transition-colors duration-200 hover:-translate-y-0.5 hover:bg-white/10 hover:shadow-lg"
          role="button"
          tabIndex={0}
          onClick={() => navigate('/spares')}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') navigate('/spares'); }}
        >
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center">
              <Cog className="text-white text-xl" />
            </div>
            <div>
              <h3 className="text-white text-xl font-semibold">Spare Parts Management</h3>
              <p className="text-blue-200 text-sm">Inventory & maintenance</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-white bg-opacity-10 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white text-sm font-medium">Inventory Level</span>
                <span className="text-orange-400 text-sm">76%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div className="bg-orange-400 h-2 rounded-full" style={{width: '76%'}}></div>
              </div>
            </div>

            <div className="bg-white bg-opacity-10 rounded-xl p-4">
              <h4 className="text-white font-medium mb-3">Low Stock Items</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-blue-200 text-sm">Bearing Assembly</span>
                  <span className="text-red-400 text-sm">3 left</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-blue-200 text-sm">Hydraulic Pump</span>
                  <span className="text-yellow-400 text-sm">5 left</span>
                </div>
              </div>
            </div>

            <div className="bg-white bg-opacity-10 rounded-xl p-4">
              <div className="w-full h-32 bg-gradient-to-br from-orange-600 to-orange-800 rounded-lg mb-3 flex items-center justify-center">
                <Cog className="w-12 h-12 text-white" />
              </div>
              <button className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-lg text-sm font-medium transition-colors">
                Manage Inventory
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}