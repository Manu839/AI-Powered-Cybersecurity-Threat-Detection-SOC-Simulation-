
import { useEffect, useState } from "react";

import {
  ShieldAlert,
  AlertTriangle,
  Activity,
  CheckCircle,
  RefreshCw,
  Brain,
  ListChecks,
  ShieldCheck
} from "lucide-react";

import StatCard from "../components/StatCard";

import {
  fetchStatistics,
  fetchAlerts
} from "../services/api";

interface SecurityAlert {
  id: string;
  title: string;
  severity: string;
  status: string;
  source_ip?: string;
  timestamp: string;
  is_simulated?: boolean;
  detection_sources?: string[];
  alert_type?: string;
  ml_detected?: boolean;
  rule_detected?: boolean;
  matched_rules?: {
    rule_id: string;
    name: string;
    severity: string;
  }[];
  attack_probability?: number;
  classification?: string;
}

interface SecurityAlert {
  id: string;
  title: string;
  severity: string;
  status: string;
  source_ip?: string;
  timestamp: string;
  is_simulated?: boolean;
  detection_sources?: string[];
  alert_type?: string;
  matched_rules?: {
    rule_id: string;
    name: string;
    severity: string;
  }[];
  attack_probability?: number;
  classification?: string;
}

interface Statistics {
  total_alerts: number;
  active_alerts: number;
  simulated_alerts: number;
  status_breakdown: {
    open: number;
    acknowledged: number;
    investigating: number;
    resolved: number;
  };
  severity_breakdown: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
}

interface SecurityAlert {
  id: string;
  title: string;
  severity: string;
  status: string;
  source_ip?: string;
  timestamp: string;
  is_simulated?: boolean;
  detection_sources?: string[];
  matched_rules?: {
    rule_id: string;
    name: string;
    severity: string;
  }[];
  attack_probability?: number;
  classification?: string;
}

function getDetectionSource(alert: SecurityAlert) {
  const sources = (alert.detection_sources ?? []).map((source) =>
    source.toUpperCase().replaceAll("_", " ").replaceAll("-", " ").trim()
  );

  const hasAI =
    alert.ml_detected === true ||
    sources.some((source) =>
      ["AI MODEL", "ML MODEL", "AI", "RANDOM FOREST"].includes(source)
    );

  const hasRules =
    alert.rule_detected === true ||
    sources.some((source) =>
      ["RULE ENGINE", "RULE"].includes(source)
    ) ||
    alert.alert_type === "RULE_BASED_DETECTION";

  if (hasAI && hasRules) return "BOTH";
  if (hasAI) return "AI MODEL";
  if (hasRules) return "RULE ENGINE";

  return "NOT SPECIFIED";
}

export default function Dashboard() {
  const [stats, setStats] = useState<Statistics | null>(null);
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  async function loadDashboard() {
    try {
      setError("");

      const [statisticsData, alertsData] = await Promise.all([
        fetchStatistics(),
        fetchAlerts()
      ]);

      setStats(statisticsData);
      setAlerts(alertsData.alerts || []);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load dashboard"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadDashboard();

    const interval = setInterval(loadDashboard, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboard();
  };

  if (loading) {
    return <div className="loading">Loading SOC dashboard...</div>;
  }

  // These counts describe the alerts currently returned by fetchAlerts.
  const aiAlertCount = alerts.filter((alert) =>
    getDetectionSource(alert) === "AI MODEL" ||
    getDetectionSource(alert) === "BOTH"
  ).length;

  const ruleAlertCount = alerts.filter((alert) =>
    getDetectionSource(alert) === "RULE ENGINE" ||
    getDetectionSource(alert) === "BOTH"
  ).length;

  const bothAlertCount = alerts.filter(
    (alert) => getDetectionSource(alert) === "BOTH"
  ).length;

  const simulatedCount = alerts.filter(
    (alert) => alert.is_simulated === true
  ).length;

  return (
    <div className="dashboard-content">

      {/* HEADER */}

      <div className="welcome-section">
        <div>
          <h2>Security Overview</h2>
          <p>
            Monitor network threats, AI predictions and
            rule-based security incidents from one SOC dashboard.
          </p>
        </div>

        <button
          className="refresh-button"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "spin" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* ERROR */}

      {error && (
        <div className="error-message">
          {error}
          <p>Check that your FastAPI backend is running.</p>
        </div>
      )}

      {/* SYSTEM STATUS */}

      <div className="monitor-banner">
        <div className="monitor-icon">
          <Activity size={24} />
        </div>

        <div>
          <h3>Hybrid Threat Detection Engine</h3>
          <p>
            Random Forest ML + Custom Security Rule Engine
          </p>
        </div>

        <span className="monitor-badge">
          {stats ? "DATA RECEIVED" : "WAITING"}
        </span>
      </div>

      {/* MAIN STATISTICS */}

      <div className="stats-grid">

        <StatCard
          title="Total Alerts"
          value={stats?.total_alerts ?? 0}
          description="Recorded security alerts"
          icon={ShieldAlert}
          color="#38bdf8"
        />

        <StatCard
          title="Active Alerts"
          value={stats?.active_alerts ?? 0}
          description="Awaiting resolution"
          icon={AlertTriangle}
          color="#fb923c"
        />

        <StatCard
          title="Critical Threats"
          value={stats?.severity_breakdown.critical ?? 0}
          description="Critical severity alerts"
          icon={Activity}
          color="#f87171"
        />

        <StatCard
          title="High Threats"
          value={stats?.severity_breakdown.high ?? 0}
          description="High severity alerts"
          icon={ShieldAlert}
          color="#f97316"
        />

        <StatCard
          title="Resolved Alerts"
          value={stats?.status_breakdown.resolved ?? 0}
          description="Successfully resolved"
          icon={CheckCircle}
          color="#4ade80"
        />

      </div>

      {/* DETECTION METHOD OVERVIEW */}

      <div className="content-panel detection-overview">

        <div className="panel-heading">
          <div>
            <h3>Hybrid Detection Overview</h3>
            <p>
              Detection methods represented in the alerts
              currently returned by the API.
            </p>
          </div>
        </div>

        <div className="detection-overview-grid">

          <div className="detection-overview-card">
            <div className="detection-overview-icon ai">
              <Brain size={23} />
            </div>

            <div>
              <span>AI Model Alerts</span>
              <h2>{aiAlertCount}</h2>
              <p>Alerts involving ML detection</p>
            </div>
          </div>

          <div className="detection-overview-card">
            <div className="detection-overview-icon rules">
              <ListChecks size={23} />
            </div>

            <div>
              <span>Rule Engine Alerts</span>
              <h2>{ruleAlertCount}</h2>
              <p>Alerts involving custom rules</p>
            </div>
          </div>

          <div className="detection-overview-card">
            <div className="detection-overview-icon both">
              <ShieldCheck size={23} />
            </div>

            <div>
              <span>Hybrid Alerts</span>
              <h2>{bothAlertCount}</h2>
              <p>Both methods detected activity</p>
            </div>
          </div>

        </div>

      </div>

      {/* RECENT ALERTS */}

      <div className="content-panel">

        <div className="panel-heading">
          <div>
            <h3>Recent Security Alerts</h3>
            <p>Latest detected security incidents</p>
          </div>

          <span className="live-indicator">
            LIVE DATA
          </span>
        </div>

        <div className="table-container">

          <table>
            <thead>
              <tr>
                <th>Alert</th>
                <th>Source IP</th>
                <th>Detection Source</th>
                <th>Severity</th>
                <th>Status</th>
                <th>Type</th>
                <th>Timestamp</th>
              </tr>
            </thead>

            <tbody>
              {alerts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="empty-state">
                    No security alerts found.
                  </td>
                </tr>
              ) : (
                alerts.map((alert) => {
                  const source = getDetectionSource(alert);

                  return (
                    <tr key={alert.id}>

                      <td>
                        <strong>{alert.title}</strong>

                        {alert.matched_rules &&
                          alert.matched_rules.length > 0 && (
                            <div className="dashboard-rule-list">
                              {alert.matched_rules.map((rule) => (
                                <span key={rule.rule_id}>
                                  {rule.rule_id}
                                </span>
                              ))}
                            </div>
                          )}
                      </td>

                      <td>{alert.source_ip || "N/A"}</td>

                      <td>
                        <span
                          className={`detection-source-badge ${
                            source.toLowerCase().replaceAll(" ", "-")
                          }`}
                        >
                          {source}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`severity ${
                            alert.severity?.toLowerCase()
                          }`}
                        >
                          {alert.severity}
                        </span>
                      </td>

                      <td>{alert.status}</td>

<td>
  {alert.is_simulated === true
    ? "Simulated"
    : alert.is_simulated === false
      ? "Real"
      : "Unspecified"}
</td>

                      <td>
                        {new Date(alert.timestamp).toLocaleString()}
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

        </div>

      </div>

      {/* ALERT SOURCE SUMMARY */}

      <div className="dashboard-footer">
        AI-Powered Cybersecurity Threat Detection
        <span>
          UNSW-NB15 • Random Forest • Custom Rules • MongoDB
        </span>
      </div>

    </div>
  );
}
