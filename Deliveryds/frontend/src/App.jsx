import { Activity, Bike, Boxes, Play, ShieldCheck } from "lucide-react";
import React from "react";
import { useEffect, useState } from "react";

const apiBase = "http://localhost:5000/api";

async function getJson(path, options) {
  const response = await fetch(`${apiBase}${path}`, options);
  if (!response.ok) throw new Error(await response.text());
  return response.json();
}

export default function App() {
  const [summary, setSummary] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function refresh() {
    const [nextSummary, nextAssignments, nextAgents] = await Promise.all([
      getJson("/summary"),
      getJson("/assignments"),
      getJson("/agents")
    ]);

    setSummary(nextSummary);
    setAssignments(nextAssignments);
    setAgents(nextAgents);
  }

  async function simulate() {
    setLoading(true);
    setError("");

    try {
      const nextMetrics = await getJson("/simulate", { method: "POST" });
      setMetrics(nextMetrics);
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh().catch((err) => setError(err.message));
  }, []);

  return (
    <main className="app">
      <header className="topbar">
        <div>
          <p className="eyebrow">Code2Create Round 2</p>
          <h1>Smart Delivery Dispatch</h1>
        </div>
        <button onClick={simulate} disabled={loading}>
          <Play size={18} />
          {loading ? "Running" : "Run Simulation"}
        </button>
      </header>

      {error && <section className="error">{error}</section>}

      <section className="stats">
        <Stat icon={<Boxes />} label="Orders" value={summary?.orders ?? 0} />
        <Stat icon={<Bike />} label="Agents" value={summary?.agents ?? 0} />
        <Stat icon={<Activity />} label="Assignments" value={summary?.assignments ?? 0} />
        <Stat icon={<ShieldCheck />} label="SLA Breach Rate" value={metrics ? `${Math.round(metrics.slaBreachRate * 100)}%` : "-"} />
      </section>

      {metrics && (
        <section className="metrics">
          <h2>Simulation Metrics</h2>
          <div className="metricGrid">
            <Metric label="Average delivery" value={`${metrics.averageDeliveryMinutes} min`} />
            <Metric label="High priority breach" value={`${Math.round(metrics.highPriorityBreachRate * 100)}%`} />
            <Metric label="Load variance" value={metrics.loadVariance} />
            <Metric label="Agent load range" value={`${metrics.minAgentLoad} - ${metrics.maxAgentLoad}`} />
          </div>
        </section>
      )}

      <section className="contentGrid">
        <Panel title="Recent Assignments">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Agent</th>
                <th>Priority</th>
                <th>Delivery</th>
                <th>SLA</th>
              </tr>
            </thead>
            <tbody>
              {assignments.slice(0, 12).map((item) => (
                <tr key={item._id}>
                  <td>{item.orderId}</td>
                  <td>{item.agentId}</td>
                  <td><span className={`pill ${item.priority}`}>{item.priority}</span></td>
                  <td>{item.deliveryMinutes} min</td>
                  <td className={item.slaBreached ? "bad" : "good"}>{item.slaBreached ? "Breach" : "Safe"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <Panel title="Agent Workload">
          <div className="agentList">
            {agents.slice(0, 12).map((agent) => (
              <div className="agentRow" key={agent._id}>
                <strong>{agent.agentId}</strong>
                <span>{agent.cumulativeAssignments} orders</span>
              </div>
            ))}
          </div>
        </Panel>
      </section>
    </main>
  );
}

function Stat({ icon, label, value }) {
  return (
    <article className="stat">
      <div className="icon">{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function Metric({ label, value }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Panel({ title, children }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
