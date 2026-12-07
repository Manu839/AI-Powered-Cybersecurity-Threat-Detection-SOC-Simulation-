
import { useState } from "react";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Dashboard from "./pages/Dashboard";
import Alerts from "./pages/Alerts";
import Predictions from "./pages/Predictions";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import Simulation from "./pages/Simulation";
import Events from "./pages/Events";

import "./index.css";

export default function App() {
  const [currentPage, setCurrentPage] = useState("Dashboard");

  function renderPage() {
    switch (currentPage) {
      case "Dashboard":
        return <Dashboard />;

      case "Alerts":
        return <Alerts />;

      case "Simulation":
        return <Simulation />;

case "Security Events":
case "Events":
  return <Events />;

      case "Settings":
        return <Settings />;

      case "Predictions":
        return <Predictions />;

      case "Analytics":
        return <Analytics />;

      default:
        return (
          <div className="placeholder-page">
            <h2>{currentPage}</h2>
            <p>This module will be implemented next.</p>
          </div>
        );
    }
  }

  return (
    <div className="app-layout">
      <Sidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
      />

      <main className="main-area">
        <Header currentPage={currentPage} />
        {renderPage()}
      </main>
    </div>
  );
}
