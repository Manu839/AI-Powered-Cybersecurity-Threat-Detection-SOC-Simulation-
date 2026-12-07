
import { useEffect, useState } from "react";
import { RefreshCw, ShieldAlert } from "lucide-react";
import { updateAlertStatus } from "../services/api";


interface SecurityAlert {
  id: string;
  title: string;
  description?: string;
  severity: string;
  status: string;
  source_ip?: string;
  destination_ip?: string;
  attack_probability?: number;
  confidence?: number;
  timestamp: string;
  is_simulated: boolean;
}

const API_BASE_URL = "http://127.0.0.1:8000";

export default function Alerts() {
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [severity, setSeverity] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAlerts() {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (severity) params.append("severity", severity);
      if (status) params.append("status", status);

      const response = await fetch(
        `${API_BASE_URL}/api/detection/alerts?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch alerts");
      }

      const data = await response.json();
      setAlerts(data.alerts || []);

    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAlerts();
  }, [severity, status]);

  async function handleStatusChange(
    alertId: string,
    newStatus: string
  ) {
    try {
      await updateAlertStatus(alertId, newStatus);
      await loadAlerts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Status update failed"
      );
    }
  }

  return (
    <div className="dashboard-content">

      <div className="welcome-section">
        <div>
          <h2>Security Alerts</h2>
          <p>Monitor, investigate and manage detected security incidents.</p>
        </div>

        <button className="refresh-button" onClick={loadAlerts}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="alert-summary">
        <div>
          <ShieldAlert size={22} />
          <span>Showing {alerts.length} alerts</span>
        </div>
      </div>

      <div className="filter-panel">
        <div>
          <label>Filter by severity</label>
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
          >
            <option value="">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>

        <div>
          <label>Filter by status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="ACKNOWLEDGED">Acknowledged</option>
            <option value="INVESTIGATING">Investigating</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="error-message">{error}</div>
      )}

      <div className="content-panel">
        <div className="panel-heading">
          <div>
            <h3>Alert Management</h3>
            <p>Security incidents received from the AI detection engine</p>
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Alert</th>
                <th>Source IP</th>
                <th>Severity</th>
                <th>Confidence</th>
                <th>Type</th>
                <th>Status</th>
                <th>Timestamp</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="empty-state">
                    Loading alerts...
                  </td>
                </tr>
              ) : alerts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="empty-state">
                    No alerts found.
                  </td>
                </tr>
              ) : (
                alerts.map((alert) => (
                  <tr key={alert.id}>
                    <td>
                      <strong>{alert.title}</strong>
                    </td>

                    <td>{alert.source_ip || "N/A"}</td>

                    <td>
                      <span className={`severity ${alert.severity.toLowerCase()}`}>
                        {alert.severity}
                      </span>
                    </td>

                    <td>
                      {alert.confidence !== undefined
                        ? `${(alert.confidence * 100).toFixed(1)}%`
                        : "N/A"}
                    </td>

                    <td>
                      {alert.is_simulated ? "Simulated" : "Real"}
                    </td>

                    <td>
                      <select
                        className="status-select"
                        value={alert.status}
                        onChange={(e) =>
                          handleStatusChange(alert.id, e.target.value)
                        }
                      >
                        <option value="OPEN">Open</option>
                        <option value="ACKNOWLEDGED">Acknowledged</option>
                        <option value="INVESTIGATING">Investigating</option>
                        <option value="RESOLVED">Resolved</option>
                      </select>
                    </td>

                    <td>
                      {new Date(alert.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
