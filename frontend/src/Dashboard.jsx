import React, { useEffect, useState } from "react";
import { fetchAlerts } from "./api";
import { 
  ShieldAlert, ShieldCheck, Activity, Server, User, Globe, Info, 
  LayoutDashboard, Lock, FileWarning, Network, Shield,
  DoorOpenIcon
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

const severityConfig = {
  LOW: { color: "text-green-500", bg: "bg-green-500/10", border: "border-green-500/20", label: "LOW" },
  MEDIUM: { color: "text-yellow-500", bg: "bg-yellow-500/10", border: "border-yellow-500/20", label: "MEDIUM" },
  HIGH: { color: "text-orange-500", bg: "bg-orange-500/10", border: "border-orange-500/20", label: "HIGH" },
  CRITICAL: { color: "text-red-500", bg: "bg-red-500/10", border: "border-red-500/20", label: "CRITICAL" }
};

function Sidebar({ activeTab, setActiveTab }) {
  const navigate = useNavigate();
  function handleLogout(){
    navigate('/');
  }
  const menuItems = [
    { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { id: "brute_force", icon: Lock, label: "Brute Force" },
    { id: "login_failure", icon: FileWarning, label: "Login Failures" },
    { id: "api_abuse", icon: Network, label: "API Abuse" },
    { id: "suspicious_ip", icon: Globe, label: "Suspicious IPs" },
  ];

  return (
    <div className="w-64 bg-[#0f172a] border-r border-slate-800 flex flex-col h-screen fixed left-0 top-0 z-50">
      <div className="p-6 flex items-center gap-3">
        <Shield className="w-8 h-8 text-red-500 fill-current" />
        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">Sentinel AI</span>
      </div>
      
      <nav className="flex-1 px-4 space-y-2 mt-4">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === item.id 
                ? "bg-blue-600/10 text-blue-400 border border-blue-500/20" 
                : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
            }`}
          >
            <item.icon className="w-4 h-4" />
            {item.label}
          </button>
        ))}
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all hover:bg-slate-800/50 hover:text-slate-200" onClick={handleLogout}>
          <DoorOpenIcon className="w-4 h-4"/>Logout
        </button>
      </nav>
    </div>
  );
}

function StatCard({ title, value, color = "text-white" }) {
  return (
    <div className="bg-[#1e293b] p-6 rounded-2xl border border-slate-800">
      <h3 className="text-slate-400 text-sm font-medium mb-2">{title}</h3>
      <div className={`text-3xl font-bold ${color}`}>{value}</div>
    </div>
  );
}

function Dashboard() {
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState({ total: 0, critical: 0, high: 0, avgRisk: 0 });
  const [activeTab, setActiveTab] = useState("dashboard");

  useEffect(() => {
    const loadAlerts = async () => {
      const data = await fetchAlerts();
      setAlerts(data);
      
      // Calculate stats
      const total = data.length;
      const critical = data.filter(a => a.severity === 'CRITICAL').length;
      const high = data.filter(a => a.severity === 'HIGH').length;
      const avgRisk = total > 0 
        ? (data.reduce((acc, curr) => acc + (curr.risk_score || 0), 0) / total).toFixed(1)
        : 0;

      setStats({ total, critical, high, avgRisk });
    };

    loadAlerts();
    const interval = setInterval(loadAlerts, 3000);
    return () => clearInterval(interval);
  }, []);

  // Filter alerts based on active tab
  const getFilteredAlerts = () => {
    if (activeTab === "dashboard") return alerts;
    
    return alerts.filter(alert => {
      const signals = alert.signals || [];
      const signalString = signals.join(" ").toUpperCase();
      
      switch (activeTab) {
        case "brute_force":
          return signalString.includes("BRUTE_FORCE");
        case "login_failure":
          return signalString.includes("FAILED_LOGIN") || signalString.includes("LOGIN_FAILURE");
        case "api_abuse":
          return signalString.includes("API") || signalString.includes("RATE_LIMIT");
        case "suspicious_ip":
          return signalString.includes("SUSPICIOUS") || signalString.includes("IP");
        default:
          return true;
      }
    });
  };

  const filteredAlerts = getFilteredAlerts();

  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-100 font-sans pl-64">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="p-8 max-w-[1600px] mx-auto">
        {/* Header */}
        <header className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Threat Dashboard</h1>
            <p className="text-slate-400">Real-time AI-Security Monitoring</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-emerald-500 text-xs font-semibold uppercase tracking-wider">Live Monitoring</span>
          </div>
        </header>

        {/* Stats Row - Always show stats */}
        <div className="grid grid-cols-4 gap-6 mb-10">
          <StatCard title="Total Alerts" value={stats.total} />
          <StatCard title="Critical Risks" value={stats.critical} color="text-red-500" />
          <StatCard title="High Risks" value={stats.high} color="text-orange-500" />
          <StatCard title="Avg Risk Score" value={stats.avgRisk} />
        </div>

        {/* Active Threats */}
        <div>
          <h2 className="text-xl font-bold text-white mb-6">
            {activeTab === 'dashboard' ? 'Active Threats' : 
             activeTab.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
          </h2>
          
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <AnimatePresence mode="popLayout">
            {filteredAlerts.length === 0 ? (
               <motion.div 
                 initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                 className="col-span-full p-12 border border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center text-slate-500"
               >
                  <ShieldCheck className="w-12 h-12 mb-4 opacity-50" />
                  <p>No {activeTab === 'dashboard' ? 'active threats' : 'matching alerts'} detected</p>
               </motion.div>
            ) : filteredAlerts.map((alert, index) => {
               const config = severityConfig[alert.severity] || severityConfig.LOW;
               
               return (
                <motion.div
                  key={alert._id || index}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-[#1e293b] rounded-2xl border border-slate-800 p-6 relative overflow-hidden group"
                >
                  <div className="flex justify-between items-start mb-6">
                    <span className={`px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${config.bg} ${config.color} ${config.border} border`}>
                      {config.label}
                    </span>
                    <span className="text-slate-500 text-xs font-mono">
                      {alert.timestamp ? new Date(alert.timestamp * 1000).toLocaleTimeString() : 'Just now'}
                    </span>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex gap-2">
                        <span className="text-slate-400 font-medium w-16">IP:</span>
                        <span className="text-slate-200 font-mono">{alert.ip}</span>
                    </div>
                    <div className="flex gap-2">
                        <span className="text-slate-400 font-medium w-16">User:</span>
                        <span className="text-slate-200">{alert.user}</span>
                    </div>
                    <div className="flex gap-2">
                        <span className="text-slate-400 font-medium w-16">Signals:</span>
                        <div className="text-slate-400 text-sm flex-1">
                          {alert.signals?.join(", ")}
                        </div>
                    </div>
                  </div>

                  <div className="bg-[#0f172a] rounded-xl p-4 border border-slate-800/50 flex gap-4">
                    <div className="mt-1">
                        <ShieldAlert className="w-5 h-5 text-blue-500" />
                    </div>
                    <div>
                        <h4 className="text-blue-400 text-xs font-bold uppercase tracking-wide mb-1">AI Insight</h4>
                        <p className="text-slate-300 text-sm leading-relaxed">
                            {alert.summary || "Suspicious behavior detected based on security rules and anomaly analysis."}
                        </p>
                    </div>
                  </div>
                </motion.div>
            )})}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
