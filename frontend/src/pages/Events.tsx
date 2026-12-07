
import { useEffect, useState } from "react";
import { Search, RefreshCw, Activity } from "lucide-react";
import { fetchSecurityEvents } from "../services/api";

interface SecurityEvent {
  id: string;
  source_ip: string;
  destination_ip: string;
  event_type: string;
  protocol: string;
  source_port?: number;
  destination_port?: number;
  description: string;
  severity: string;
  is_simulated: boolean;
  timestamp: string;
}

export default function Events() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [total, setTotal] = useState(0);

  const [search, setSearch] = useState("");
  const [eventType, setEventType] = useState("");
  const [severity, setSeverity] = useState("");
  const [eventSource, setEventSource] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  async function loadEvents() {
    try {
      setError("");

      const data = await fetchSecurityEvents({
        limit: 100,
        search: search || undefined,
        event_type: eventType || undefined,
        severity: severity || undefined,
        is_simulated:
          eventSource === ""
            ? undefined
            : eventSource === "simulated",
      });

      setEvents(data.events || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load security events"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, [search, eventType, severity, eventSource]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadEvents();
  };

  return (
    <div className="events-page">

      <div className="welcome-section">
        <div>
          <h2>Security Event Explorer</h2>
          <p>
            Monitor, search and investigate recorded security events.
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
          Refresh
        </button>
      </div>

      <div className="events-summary">
        <div className="events-summary-icon">
          <Activity size={24} />
        </div>
        <div>
          <span>Total Matching Events</span>
          <h2>{total}</h2>
        </div>
      </div>

      <div className="content-panel">
        <div className="panel-heading">
          <div>
            <h3>Event Filters</h3>
            <p>Find events using the available filters.</p>
          </div>
        </div>

        <div className="event-filters">

          <div className="event-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search IP address, event or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
          >
            <option value="">All Event Types</option>
            <option value="NORMAL">Normal</option>
            <option value="PORT_SCAN">Port Scan</option>
            <option value="BRUTE_FORCE">Brute Force</option>
            <option value="DOS">Denial of Service</option>
            <option value="SNORT_ALERT">Snort Alert</option>
          </select>

          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
          >
            <option value="">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
            <option value="INFORMATIONAL">Informational</option>
          </select>

          <select
            value={eventSource}
            onChange={(e) => setEventSource(e.target.value)}
          >
            <option value="">All Sources</option>
            <option value="simulated">Simulated</option>
            <option value="real">Real</option>
          </select>

        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="content-panel">
        <div className="panel-heading">
          <div>
            <h3>Security Events</h3>
            <p>Latest recorded network and security activity.</p>
          </div>

          <span className="live-indicator">
            EVENT LOGS
          </span>
        </div>

        <div className="table-container">
          {loading ? (
            <div className="loading">Loading security events...</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Event Type</th>
                  <th>Source IP</th>
                  <th>Destination IP</th>
                  <th>Protocol</th>
                  <th>Severity</th>
                  <th>Source</th>
                  <th>Timestamp</th>
                </tr>
              </thead>

              <tbody>
                {events.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="empty-state">
                      No matching security events found.
                    </td>
                  </tr>
                ) : (
                  events.map((event) => (
                    <tr key={event.id}>
                      <td>
                        <strong>{event.event_type}</strong>
                        <div className="event-description">
                          {event.description}
                        </div>
                      </td>

                      <td>{event.source_ip}</td>
                      <td>{event.destination_ip}</td>
                      <td>{event.protocol}</td>

                      <td>
                        <span
                          className={`severity ${event.severity?.toLowerCase()}`}
                        >
                          {event.severity}
                        </span>
                      </td>

                      <td>
                        <span
                          className={
                            event.is_simulated
                              ? "event-source simulated"
                              : "event-source real"
                          }
                        >
                          {event.is_simulated ? "Simulated" : "Real"}
                        </span>
                      </td>

                      <td>
                        {new Date(event.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
