import { useEffect, useState } from "react";
import {
  BarChart3,
  ShieldAlert,
  Activity,
  Target,
  RefreshCw,
  Network,
  ListChecks
} from "lucide-react";

import {
  fetchPredictions,
  fetchAlerts,
  fetchSecurityEvents
} from "../services/api";

interface Prediction {
  id?: string;
  prediction: number;
  classification: string;
  confidence: number;
  attack_probability: number;
  timestamp: string;
  is_simulated: boolean;
}

interface SecurityAlert {
  alert_type?: string;
  is_simulated?: boolean;
  detection_sources?: string[];
}

interface SecurityEventStats {
  total: number;
  real: number;
  snort: number;
}

function isRuleBasedAlert(alert: SecurityAlert) {
  const sources = (alert.detection_sources ?? []).map((source) =>
    source.toUpperCase().replaceAll("_", " ").trim()
  );

  return (
    sources.includes("RULE ENGINE") ||
    sources.includes("RULE") ||
    alert.alert_type === "RULE_BASED_DETECTION"
  );
}

export default function Analytics() {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);

  const [securityEventStats, setSecurityEventStats] =
    useState<SecurityEventStats>({
      total: 0,
      real: 0,
      snort: 0
    });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAnalytics() {
    try {
      setLoading(true);
      setError("");

      const [
        predictionData,
        alertData,
        allEventsData,
        realEventsData,
        snortEventsData
      ] = await Promise.all([
        fetchPredictions(),
        fetchAlerts(),
        fetchSecurityEvents({ limit: 100 }),
        fetchSecurityEvents({
          limit: 100,
          is_simulated: false
        }),
        fetchSecurityEvents({
          limit: 100,
          event_type: "SNORT_ALERT"
        })
      ]);

      setPredictions(predictionData.predictions || []);
      setAlerts(alertData.alerts || []);

      setSecurityEventStats({
        total: allEventsData.total || 0,
        real: realEventsData.total || 0,
        snort: snortEventsData.total || 0
      });

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load analytics"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, []);

  // ML prediction analytics

  const total = predictions.length;

  const attacks = predictions.filter(
    (item) => item.classification === "Attack"
  ).length;

  const normal = predictions.filter(
    (item) => item.classification === "Normal"
  ).length;

  const attackPercentage = total
    ? (attacks / total) * 100
    : 0;

  const normalPercentage = total
    ? (normal / total) * 100
    : 0;

  const averageConfidence = total
    ? predictions.reduce(
        (sum, item) => sum + (item.confidence || 0),
        0
      ) / total
    : 0;

  const averageAttackProbability = total
    ? predictions.reduce(
        (sum, item) => sum + (item.attack_probability || 0),
        0
      ) / total
    : 0;

  const simulatedCount = predictions.filter(
    (item) => item.is_simulated
  ).length;

  // Count real rule-based alerts from the latest returned alert records.

  const realRuleAlerts = alerts.filter(
    (alert) =>
      alert.is_simulated === false &&
      isRuleBasedAlert(alert)
  ).length;

  // Group ML predictions by date for the activity chart.

  const dailyData = Object.values(
    predictions.reduce<
      Record<string, {
        date: string;
        attacks: number;
        normal: number;
      }>
    >(
      (groups, item) => {
        const date = new Date(
          item.timestamp
        ).toLocaleDateString();

        if (!groups[date]) {
          groups[date] = {
            date,
            attacks: 0,
            normal: 0
          };
        }

        if (item.classification === "Attack") {
          groups[date].attacks++;
        } else {
          groups[date].normal++;
        }

        return groups;
      },
      {}
    )
  ).slice(-7);

  const maxDailyValue = Math.max(
    1,
    ...dailyData.map(
      (item) => item.attacks + item.normal
    )
  );

  return (
    <div className="dashboard-content">

      {/* PAGE HEADER */}

      <div className="welcome-section">
        <div>
          <h2>Security Analytics</h2>
          <p>
            Visual analysis of AI-based network traffic
            classification and threat detection.
          </p>
        </div>

        <button
          className="refresh-button"
          onClick={loadAnalytics}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading">
          Loading analytics...
        </div>
      ) : (
        <>

          {/* ML PREDICTION KPI CARDS */}

          <div className="stats-grid">

            <div className="stat-card">
              <div className="stat-top">
                Total Analyzed
                <Activity color="#38bdf8" size={21} />
              </div>
              <h2>{total}</h2>
              <p>Retrieved prediction records</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                Attack Percentage
                <ShieldAlert color="#f87171" size={21} />
              </div>
              <h2>{attackPercentage.toFixed(1)}%</h2>
              <p>Traffic classified as attacks</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                Average Confidence
                <Target color="#c084fc" size={21} />
              </div>
              <h2>
                {(averageConfidence * 100).toFixed(1)}%
              </h2>
              <p>Average model confidence</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                Simulated Records
                <BarChart3 color="#4ade80" size={21} />
              </div>
              <h2>{simulatedCount}</h2>
              <p>Records marked as simulated</p>
            </div>

          </div>

          {/* SECURITY EVENT ANALYTICS */}

          <div className="content-panel analytics-panel">

            <div className="panel-heading">
              <div>
                <h3>Security Event Analytics</h3>
                <p>
                  Overview of events collected by the SOC system
                </p>
              </div>
            </div>

            <div className="stats-grid">

              <div className="stat-card">
                <div className="stat-top">
                  Total Security Events
                  <Activity color="#38bdf8" size={21} />
                </div>
                <h2>{securityEventStats.total}</h2>
                <p>All recorded security events</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  Real Security Events
                  <ShieldAlert color="#f87171" size={21} />
                </div>
                <h2>{securityEventStats.real}</h2>
                <p>Events not marked as simulated</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  Snort Events
                  <Network color="#c084fc" size={21} />
                </div>
                <h2>{securityEventStats.snort}</h2>
                <p>Events identified by Snort</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  Real Rule-Based Alerts
                  <ListChecks color="#4ade80" size={21} />
                </div>
                <h2>{realRuleAlerts}</h2>
                <p>Real alerts involving the rule engine</p>
              </div>

            </div>

            <p className="analytics-note">
              Event totals are based on backend event counts.
              Rule-based alert count uses the latest alerts
              returned by the backend.
            </p>

          </div>

          {/* CLASSIFICATION ANALYSIS */}

          <div className="analytics-grid">

            <div className="content-panel analytics-panel">

              <div className="panel-heading">
                <div>
                  <h3>Traffic Classification</h3>
                  <p>Attack vs Normal traffic</p>
                </div>
              </div>

              <div className="classification-chart">

                <div
                  className="donut-chart"
                  style={{
                    "--attack-percentage": `${attackPercentage}%`
                  } as React.CSSProperties}
                >
                  <div className="donut-center">
                    <strong>{total}</strong>
                    <span>Total</span>
                  </div>
                </div>

                <div className="chart-legend">

                  <div>
                    <span className="legend-dot attack-dot"></span>
                    <span>Attacks</span>
                    <strong>{attacks}</strong>
                    <small>
                      {attackPercentage.toFixed(1)}%
                    </small>
                  </div>

                  <div>
                    <span className="legend-dot normal-dot"></span>
                    <span>Normal</span>
                    <strong>{normal}</strong>
                    <small>
                      {normalPercentage.toFixed(1)}%
                    </small>
                  </div>

                </div>

              </div>

            </div>

            {/* PROBABILITY ANALYSIS */}

            <div className="content-panel analytics-panel">

              <div className="panel-heading">
                <div>
                  <h3>Model Probability Analysis</h3>
                  <p>
                    Average values from retrieved predictions
                  </p>
                </div>
              </div>

              <div className="probability-section">

                <div className="probability-item">
                  <div>
                    <span>Average Confidence</span>
                    <strong>
                      {(averageConfidence * 100).toFixed(1)}%
                    </strong>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill confidence-fill"
                      style={{
                        width: `${averageConfidence * 100}%`
                      }}
                    />
                  </div>
                </div>

                <div className="probability-item">
                  <div>
                    <span>Average Attack Probability</span>
                    <strong>
                      {(averageAttackProbability * 100).toFixed(1)}%
                    </strong>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill attack-fill"
                      style={{
                        width: `${averageAttackProbability * 100}%`
                      }}
                    />
                  </div>
                </div>

              </div>

            </div>

          </div>

          {/* DAILY ACTIVITY */}

          <div className="content-panel analytics-panel daily-panel">

            <div className="panel-heading">
              <div>
                <h3>Prediction Activity</h3>
                <p>
                  Classification counts grouped by date
                </p>
              </div>
            </div>

            {dailyData.length === 0 ? (
              <div className="empty-state">
                No prediction activity available.
              </div>
            ) : (
              <div className="daily-chart">

                {dailyData.map((item) => {
                  const totalForDay =
                    item.attacks + item.normal;

                  return (
                    <div
                      className="daily-row"
                      key={item.date}
                    >

                      <span className="daily-date">
                        {item.date}
                      </span>

                      <div className="daily-bar-track">

                        <div
                          className="daily-bar-attack"
                          style={{
                            width: `${
                              (item.attacks / maxDailyValue) * 100
                            }%`
                          }}
                        />

                        <div
                          className="daily-bar-normal"
                          style={{
                            width: `${
                              (item.normal / maxDailyValue) * 100
                            }%`
                          }}
                        />

                      </div>

                      <strong>{totalForDay}</strong>

                    </div>
                  );
                })}

                <div className="daily-legend">
                  <span>
                    <i className="legend-dot attack-dot"></i>
                    Attacks
                  </span>

                  <span>
                    <i className="legend-dot normal-dot"></i>
                    Normal
                  </span>
                </div>

              </div>
            )}

          </div>

          <p className="analytics-note">
            ML analytics are calculated from the latest 50
            prediction records returned by the backend.
            These figures are operational summaries, not
            model validation metrics.
          </p>

        </>
      )}

    </div>
  );
}