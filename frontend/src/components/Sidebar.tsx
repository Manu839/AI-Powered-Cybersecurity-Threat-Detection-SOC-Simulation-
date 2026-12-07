
import {
  Shield,
  LayoutDashboard,
  Bell,
  BrainCircuit,
  ChartNoAxesCombined,
  Settings,
  Activity,
  ChevronRight,
  FileSearch
} from "lucide-react";

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Alerts", icon: Bell },
  { name: "Security Events", icon: FileSearch },
  { name: "Predictions", icon: BrainCircuit },
  { name: "Analytics", icon: ChartNoAxesCombined },
  { name: "Simulation", icon: Activity },
  { name: "Settings", icon: Settings }
  
];

export default function Sidebar({
  currentPage,
  onNavigate
}: SidebarProps) {
  return (
    <aside className="sidebar">

      <div className="brand">
        <div className="brand-icon">
          <Shield size={25} />
        </div>

        <div>
          <h2>AI-SOC</h2>
          <span>THREAT INTELLIGENCE</span>
        </div>
      </div>

      <div className="system-status">
        <span className="status-dot"></span>
        SYSTEM MONITORING
        <Activity size={15} />
      </div>

      <p className="menu-heading">MAIN MENU</p>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              onClick={() => onNavigate(item.name)}
              className={`nav-item ${
                currentPage === item.name ? "active" : ""
              }`}
            >
              <Icon size={19} />

              <span>{item.name}</span>

              {currentPage === item.name && (
                <ChevronRight size={16} className="nav-arrow" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="profile-avatar">SA</div>

        <div>
          <strong>Security Analyst</strong>
          <span>SOC Administrator</span>
        </div>
      </div>

    </aside>
  );
}
