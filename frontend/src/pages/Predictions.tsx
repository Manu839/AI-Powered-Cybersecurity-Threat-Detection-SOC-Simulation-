
import { useEffect, useState } from "react";
import {
  BrainCircuit,
  RefreshCw,
  ShieldAlert,
  CheckCircle,
  Activity
} from "lucide-react";

import { fetchPredictions } from "../services/api";

interface Prediction {
  id: string;
  prediction_id: string;
  prediction: number;
  classification: string;
  confidence: number;
  attack_probability: number;
  model_name: string;
  model_version?: string;
  source_ip?: string;
  destination_ip?: string;
  timestamp: string;
  is_simulated: boolean;
}

export default function Predictions() {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [classification, setClassification] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadPredictions() {
    try {
      setLoading(true);
      setError("");

      const data = await fetchPredictions();

      setPredictions(data.predictions || []);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load predictions"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPredictions();
  }, []);

  const filteredPredictions = predictions.filter((item) => {
    return (
      !classification ||
      item.classification === classification
    );
  });

  const attackCount = predictions.filter(
    (item) => item.classification === "Attack"
  ).length;

  const normalCount = predictions.filter(
    (item) => item.classification === "Normal"
  ).length;

  const averageConfidence = predictions.length
    ? predictions.reduce(
        (sum, item) => sum + item.confidence,
        0
      ) / predictions.length
    : 0;

  return (
    <div className="dashboard-content">

      {/* Page Heading */}

      <div className="welcome-section">
        <div>
          <h2>ML Prediction History</h2>
          <p>
            Monitor network traffic classifications generated
            by the Random Forest detection model.
          </p>
        </div>

        <button
          className="refresh-button"
          onClick={loadPredictions}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}

      <div className="stats-grid">

        <div className="stat-card">
          <div className="stat-top">
            Total Predictions
            <BrainCircuit size={21} color="#38bdf8" />
          </div>

          <h2>{predictions.length}</h2>
          <p>Retrieved prediction records</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            Detected Attacks
            <ShieldAlert size={21} color="#f87171" />
          </div>

          <h2>{attackCount}</h2>
          <p>Classified as malicious</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            Normal Traffic
            <CheckCircle size={21} color="#4ade80" />
          </div>

          <h2>{normalCount}</h2>
          <p>Classified as normal</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            Average Confidence
            <Activity size={21} color="#c084fc" />
          </div>

          <h2>{(averageConfidence * 100).toFixed(1)}%</h2>
          <p>Across retrieved predictions</p>
        </div>

      </div>

      {/* Filters */}

      <div className="filter-panel">

        <div>
          <label>Filter by classification</label>

          <select
            value={classification}
            onChange={(e) => setClassification(e.target.value)}
          >
            <option value="">All Predictions</option>
            <option value="Attack">Attack</option>
            <option value="Normal">Normal</option>
          </select>
        </div>

      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* Prediction Table */}

      <div className="content-panel">

        <div className="panel-heading">
          <div>
            <h3>Prediction Records</h3>
            <p>
              Historical results from the AI threat detection engine
            </p>
          </div>

          <span className="live-indicator">
            ML HISTORY
          </span>
        </div>

        <div className="table-container">

          <table>
            <thead>
              <tr>
                <th>Classification</th>
                <th>Source IP</th>
                <th>Destination IP</th>
                <th>Confidence</th>
                <th>Attack Probability</th>
                <th>Model</th>
                <th>Event Type</th>
                <th>Timestamp</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan={8} className="empty-state">
                    Loading prediction history...
                  </td>
                </tr>
              ) : filteredPredictions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="empty-state">
                    No prediction records found.
                  </td>
                </tr>
              ) : (
                filteredPredictions.map((item) => (
                  <tr key={item.prediction_id || item.id}>

                    <td>
                      <span
                        className={`severity ${
                          item.classification.toLowerCase()
                        }`}
                      >
                        {item.classification}
                      </span>
                    </td>

                    <td>{item.source_ip || "N/A"}</td>

                    <td>{item.destination_ip || "N/A"}</td>

                    <td>
                      {(item.confidence * 100).toFixed(1)}%
                    </td>

                    <td>
                      {(item.attack_probability * 100).toFixed(1)}%
                    </td>

                    <td>{item.model_name || "Unknown"}</td>

                    <td>
                      {item.is_simulated ? "Simulated" : "Real"}
                    </td>

                    <td>
                      {new Date(item.timestamp).toLocaleString()}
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
