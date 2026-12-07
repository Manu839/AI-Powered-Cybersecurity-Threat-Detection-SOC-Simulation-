
import { useState } from "react";
import {
  Play,
  RefreshCw,
  ShieldAlert,
  Activity,
  CheckCircle,
  AlertTriangle,
  Network,
  Brain,
  ShieldCheck,
  ListChecks
} from "lucide-react";

import { runSimulation } from "../services/api";

type Scenario =
  | "NORMAL"
  | "PORT_SCAN"
  | "BRUTE_FORCE"
  | "DOS";

interface MatchedRule {
  rule_id: string;
  name: string;
  description: string;
  severity: string;
}

interface SimulationResult {
  event_id: string;
  prediction_id: string;
  scenario: string;
  classification: string;
  confidence: number;
  attack_probability: number;
  alert_generated: boolean;
  alert_id: string | null;
  is_simulated: boolean;

  // Hybrid detection fields
  ml_detected?: boolean;
  rule_detected?: boolean;
  matched_rules?: MatchedRule[];
  detection_sources?: string[];
  severity?: string | null;
  alert_severity?: string | null;
}

interface SimulationResponse {
  message: string;
  scenario: string;
  total_generated: number;
  total_attacks_classified: number;
  total_ml_detections?: number;
  total_rule_detections?: number;
  total_alerts_generated: number;
  results: SimulationResult[];
}

const scenarios = [
  {
    id: "NORMAL" as Scenario,
    name: "Normal Traffic",
    description: "Generate ordinary network activity.",
    icon: Activity
  },
  {
    id: "PORT_SCAN" as Scenario,
    name: "Port Scan",
    description: "Simulate network service scanning patterns.",
    icon: Network
  },
  {
    id: "BRUTE_FORCE" as Scenario,
    name: "Brute Force",
    description: "Generate repeated simulated login activity.",
    icon: ShieldAlert
  },
  {
    id: "DOS" as Scenario,
    name: "DoS-like Traffic",
    description: "Generate synthetic high-volume traffic patterns.",
    icon: AlertTriangle
  }
];

function getDetectionSource(item: SimulationResult) {
  const ml = item.ml_detected === true;
  const rule = item.rule_detected === true;

  if (ml && rule) return "BOTH";
  if (ml) return "AI MODEL";
  if (rule) return "RULE ENGINE";

  return "NONE";
}

function formatSource(source: string) {
  return source
    .replaceAll("_", " ")
    .replace("ML MODEL", "AI MODEL");
}

function getSeverity(item: SimulationResult) {
  if (item.alert_severity) return item.alert_severity;
  if (item.severity) return item.severity;

  const ruleSeverities = (item.matched_rules ?? [])
    .map((rule) => rule.severity);

  const priority = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];

  return priority.find((level) =>
    ruleSeverities.includes(level)
  ) ?? "INFORMATIONAL";
}

export default function Simulation() {
  const [scenario, setScenario] = useState<Scenario>("NORMAL");
  const [count, setCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] =
    useState<SimulationResponse | null>(null);

  async function handleSimulation() {
    try {
      setLoading(true);
      setError("");
      setResult(null);

      const data = await runSimulation(scenario, count);

      setResult(data as SimulationResponse);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Simulation failed"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="dashboard-content">

      {/* PAGE HEADER */}

      <div className="welcome-section">
        <div>
          <h2>Security Event Simulator</h2>
          <p>
            Generate synthetic network events and evaluate
            them using AI and custom security detection rules.
          </p>
        </div>

        <span className="simulation-badge">
          SIMULATION MODE
        </span>
      </div>

      {/* SCENARIO SELECTION */}

      <div className="content-panel simulation-panel">

        <div className="panel-heading">
          <div>
            <h3>Select Attack Scenario</h3>
            <p>
              Choose the type of network activity to simulate.
            </p>
          </div>
        </div>

        <div className="scenario-grid">

          {scenarios.map((item) => {
            const Icon = item.icon;
            const selected = scenario === item.id;

            return (
              <button
                key={item.id}
                type="button"
                className={`scenario-card ${
                  selected ? "selected" : ""
                }`}
                onClick={() => setScenario(item.id)}
                disabled={loading}
              >
                <Icon size={25} />

                <strong>{item.name}</strong>

                <span>{item.description}</span>

                {selected && (
                  <CheckCircle
                    className="scenario-check"
                    size={18}
                  />
                )}
              </button>
            );
          })}

        </div>

        {/* EVENT COUNT */}

        <div className="simulation-controls">

          <div>
            <label htmlFor="event-count">
              Number of Events
            </label>

            <p>
              Choose between 1 and 20 synthetic events.
            </p>
          </div>

          <select
            id="event-count"
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            disabled={loading}
          >
            {[1, 5, 10, 15, 20].map((number) => (
              <option key={number} value={number}>
                {number} Events
              </option>
            ))}
          </select>

        </div>

        {/* RUN BUTTON */}

        <button
          className="run-simulation-button"
          onClick={handleSimulation}
          disabled={loading}
        >
          {loading ? (
            <>
              <RefreshCw size={18} className="spin" />
              Running Simulation...
            </>
          ) : (
            <>
              <Play size={18} />
              Start Simulation
            </>
          )}
        </button>

        <p className="simulation-disclaimer">
          This module generates synthetic events only.
          It does not send attack traffic to real systems.
        </p>

      </div>

      {/* ERROR */}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* RESULTS */}

      {result && (
        <>

          <div className="simulation-results-heading">
            <div>
              <h3>Simulation Results</h3>
              <p>{result.scenario} scenario completed.</p>
            </div>

            <span className="simulation-badge">
              COMPLETED
            </span>
          </div>

          {/* SUMMARY CARDS */}

          <div className="stats-grid">

            <div className="stat-card">
              <div className="stat-top">
                Events Generated
                <Activity color="#38bdf8" size={21} />
              </div>
              <h2>{result.total_generated}</h2>
              <p>Synthetic records created</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                Attacks Classified
                <ShieldAlert color="#f87171" size={21} />
              </div>
              <h2>{result.total_attacks_classified}</h2>
              <p>ML classified as Attack</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                AI Detections
                <Brain color="#a78bfa" size={21} />
              </div>
              <h2>{result.total_ml_detections ?? 0}</h2>
              <p>ML detections meeting threshold</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                Rule Detections
                <ListChecks color="#38bdf8" size={21} />
              </div>
              <h2>{result.total_rule_detections ?? 0}</h2>
              <p>Custom security rules matched</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                Alerts Generated
                <AlertTriangle color="#facc15" size={21} />
              </div>
              <h2>{result.total_alerts_generated}</h2>
              <p>Combined detection alerts</p>
            </div>

          </div>

          {/* RESULT TABLE */}

          <div className="content-panel">

            <div className="panel-heading">
              <div>
                <h3>Individual Event Analysis</h3>
                <p>
                  AI predictions and custom rule evaluation
                  for every generated event.
                </p>
              </div>
            </div>

            <div className="table-container">

              <table>
                <thead>
                  <tr>
                    <th>Classification</th>
                    <th>Confidence</th>
                    <th>Attack Probability</th>
                    <th>Detection Source</th>
                    <th>Matched Rules</th>
                    <th>Severity</th>
                    <th>Alert</th>
                    <th>Simulation</th>
                  </tr>
                </thead>

                <tbody>
                  {result.results.map((item) => {
                    const source = getDetectionSource(item);
                    const rules = item.matched_rules ?? [];
                    const severity = getSeverity(item);

                    return (
                      <tr key={item.event_id}>

                        <td>
                          <span
                            className={`severity ${
                              item.classification.toLowerCase()
                            }`}
                          >
                            {item.classification}
                          </span>
                        </td>

                        <td>
                          {(item.confidence * 100).toFixed(2)}%
                        </td>

                        <td>
                          {(item.attack_probability * 100).toFixed(2)}%
                        </td>

                        <td>
                          <span
                            className={`detection-source-badge ${
                              source.toLowerCase().replaceAll(" ", "-")
                            }`}
                          >
                            {source === "BOTH" && <ShieldCheck size={14} />}
                            {source === "AI MODEL" && <Brain size={14} />}
                            {source === "RULE ENGINE" && <ListChecks size={14} />}
                            {source}
                          </span>
                        </td>

                        <td>
                          {rules.length > 0 ? (
                            <div className="matched-rules-list">
                              {rules.map((rule) => (
                                <span
                                  className="matched-rule-item"
                                  key={rule.rule_id}
                                  title={rule.description}
                                >
                                  {rule.rule_id}: {rule.name}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="simulation-no-alert">
                              No rules matched
                            </span>
                          )}
                        </td>

                        <td>
                          <span
                            className={`severity ${
                              severity.toLowerCase()
                            }`}
                          >
                            {severity}
                          </span>
                        </td>

                        <td>
                          {item.alert_generated ? (
                            <span className="simulation-alert">
                              Generated
                            </span>
                          ) : (
                            <span className="simulation-no-alert">
                              Not generated
                            </span>
                          )}
                        </td>

                        <td>
                          {item.is_simulated ? "Simulated" : "Real"}
                        </td>

                      </tr>
                    );
                  })}
                </tbody>

              </table>

            </div>

          </div>

        </>
      )}

    </div>
  );
}
