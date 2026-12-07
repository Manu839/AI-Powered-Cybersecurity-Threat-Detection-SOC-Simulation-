const API_BASE_URL = "http://127.0.0.1:8000";

// ==========================================
// GET DASHBOARD STATISTICS
// ==========================================

export async function fetchStatistics() {
  const response = await fetch(`${API_BASE_URL}/api/detection/statistics`);

  if (!response.ok) {
    throw new Error("Failed to fetch dashboard statistics");
  }

  return response.json();
}

// ==========================================
// GET SECURITY ALERTS
// ==========================================

export async function fetchAlerts() {
  const response = await fetch(`${API_BASE_URL}/api/detection/alerts?limit=50`);

  if (!response.ok) {
    throw new Error("Failed to fetch security alerts");
  }

  return response.json();
}

// ==========================================
// GET ML PREDICTION HISTORY
// ==========================================

export async function fetchPredictions() {
  const response = await fetch(
    `${API_BASE_URL}/api/detection/predictions?limit=50`,
  );

  if (!response.ok) {
    throw new Error("Failed to fetch prediction history");
  }

  return response.json();
}

// ==========================================
// UPDATE SECURITY ALERT STATUS
// ==========================================

export async function updateAlertStatus(alertId: string, status: string) {
  const response = await fetch(
    `${API_BASE_URL}/api/detection/alerts/${alertId}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    },
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to update alert status");
  }

  return response.json();
}

export async function runSimulation(
  scenario: "NORMAL" | "PORT_SCAN" | "BRUTE_FORCE" | "DOS",
  count: number,
) {
  const response = await fetch(`${API_BASE_URL}/api/simulation/run`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      scenario,
      count,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Simulation request failed");
  }

  return data;
}

// ==========================================
// GET SECURITY EVENTS WITH FILTERS
// ==========================================

export interface EventFilters {
  limit?: number;
  event_type?: string;
  severity?: string;
  is_simulated?: boolean;
  search?: string;
}

export async function fetchSecurityEvents(filters: EventFilters = {}) {
  const params = new URLSearchParams();

  if (filters.limit !== undefined) {
    params.append("limit", String(filters.limit));
  }

  if (filters.event_type) {
    params.append("event_type", filters.event_type);
  }

  if (filters.severity) {
    params.append("severity", filters.severity);
  }

  if (filters.is_simulated !== undefined) {
    params.append("is_simulated", String(filters.is_simulated));
  }

  if (filters.search) {
    params.append("search", filters.search);
  }

  const response = await fetch(
    `${API_BASE_URL}/api/events/?${params.toString()}`,
  );

  if (!response.ok) {
    throw new Error("Failed to fetch security events");
  }

  return response.json();
}
