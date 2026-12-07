
import { useEffect, useState } from "react";
import {
  Server,
  Database,
  BrainCircuit,
  ShieldCheck,
  RefreshCw,
  Activity
} from "lucide-react";

const API_BASE_URL = "http://127.0.0.1:8000";

interface HealthStatus {
  status: string;
  service: string;
}

export default function Settings() {
  const [backendStatus, setBackendStatus] = useState("Checking...");
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [lastChecked, setLastChecked] = useState("");

  async function checkBackend() {
    setBackendStatus("Checking...");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/health`
      );

      if (!response.ok) {
        throw new Error("Backend unavailable");
      }

      const data: HealthStatus = await response.json();

      setHealth(data);
      setBackendStatus("Connected");
      setLastChecked(new Date().toLocaleString());

    } catch {
      setHealth(null);
      setBackendStatus("Disconnected");
      setLastChecked(new Date().toLocaleString());
    }
  }

  useEffect(() => {
    checkBackend();
  }, []);

  return (
    <div className="dashboard-content">

      <div className="welcome-section">
        <div>
          <h2>System Settings</h2>
          <p>
            Monitor your SOC environment and view
            application configuration.
          </p>
        </div>

        <button
          className="refresh-button"
          onClick={checkBackend}
        >
          <RefreshCw size={16} />
          Check Connection
        </button>
      </div>

      {/* BACKEND STATUS */}

      <div className="content-panel settings-panel">

        <div className="panel-heading">
          <div>
            <h3>Backend Connection</h3>
            <p>FastAPI service connectivity</p>
          </div>

          <Server color="#38bdf8" size={22} />
        </div>

        <div className="settings-row">
          <div>
            <strong>API Server</strong>
            <p>{API_BASE_URL}</p>
          </div>

          <span className={
            backendStatus === "Connected"
              ? "connection-status connected"
              : backendStatus === "Checking..."
              ? "connection-status checking"
              : "connection-status disconnected"
          }>
            {backendStatus}
          </span>
        </div>

        <div className="settings-row">
          <div>
            <strong>Service</strong>
            <p>{health?.service || "FastAPI Backend"}</p>
          </div>

          <Activity size={19} color="#38bdf8" />
        </div>

        <div className="settings-row">
          <div>
            <strong>Last Connection Check</strong>
            <p>{lastChecked || "Not checked yet"}</p>
          </div>
        </div>

      </div>

      {/* DATABASE */}

      <div className="content-panel settings-panel">

        <div className="panel-heading">
          <div>
            <h3>Database Configuration</h3>
            <p>Application data storage</p>
          </div>

          <Database color="#4ade80" size={22} />
        </div>

        <div className="settings-row">
          <div>
            <strong>Database</strong>
            <p>MongoDB</p>
          </div>

          <span className="settings-tag">Configured</span>
        </div>

        <div className="settings-row">
          <div>
            <strong>Database Name</strong>
            <p>ai_soc_database</p>
          </div>
        </div>

        <div className="settings-row">
          <div>
            <strong>Collections</strong>
            <p>security_events, alerts, predictions</p>
          </div>
        </div>

      </div>

      {/* ML MODEL */}

      <div className="content-panel settings-panel">

        <div className="panel-heading">
          <div>
            <h3>Machine Learning Configuration</h3>
            <p>Threat classification engine</p>
          </div>

          <BrainCircuit color="#c084fc" size={22} />
        </div>

        <div className="settings-row">
          <div>
            <strong>Model</strong>
            <p>Random Forest Classifier</p>
          </div>

          <span className="settings-tag">Loaded</span>
        </div>

        <div className="settings-row">
          <div>
            <strong>Dataset</strong>
            <p>UNSW-NB15</p>
          </div>
        </div>

        <div className="settings-row">
          <div>
            <strong>Classification</strong>
            <p>Binary: Normal / Attack</p>
          </div>
        </div>

        <div className="settings-row">
          <div>
            <strong>Test Accuracy</strong>
            <p>90.37%</p>
          </div>
        </div>

        <div className="settings-row">
          <div>
            <strong>ROC-AUC</strong>
            <p>98.50%</p>
          </div>
        </div>

      </div>

      {/* DETECTION CONFIGURATION */}

      <div className="content-panel settings-panel">

        <div className="panel-heading">
          <div>
            <h3>Detection Configuration</h3>
            <p>Current threat alert configuration</p>
          </div>

          <ShieldCheck color="#f87171" size={22} />
        </div>

        <div className="settings-row">
          <div>
            <strong>Alert Threshold</strong>
            <p>0.70 (70% attack probability)</p>
          </div>
        </div>

        <div className="settings-row">
          <div>
            <strong>Critical Severity</strong>
            <p>Attack probability ≥ 95%</p>
          </div>
        </div>

        <div className="settings-row">
          <div>
            <strong>High Severity</strong>
            <p>Attack probability ≥ 85%</p>
          </div>
        </div>

        <div className="settings-row">
          <div>
            <strong>Medium Severity</strong>
            <p>Attack probability ≥ 70%</p>
          </div>
        </div>

      </div>

      <p className="analytics-note">
        Configuration values shown here reflect the current
        project implementation. Changes must be made in the
        backend configuration files.
      </p>

    </div>
  );
}
