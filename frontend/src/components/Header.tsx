
import { Search, Bell, ShieldCheck } from "lucide-react";

interface HeaderProps {
  currentPage: string;
}

export default function Header({ currentPage }: HeaderProps) {
  return (
    <header className="top-header">

      <div>
        <h1>{currentPage}</h1>
        <p>Security Operations Center / {currentPage}</p>
      </div>

      <div className="header-actions">

        <div className="header-search">
          <Search size={17} />
          <input
            type="text"
            placeholder="Search security events..."
          />
        </div>

        <button className="header-icon">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="header-security">
          <ShieldCheck size={17} />
          <span>Protected</span>
        </div>

      </div>

    </header>
  );
}
