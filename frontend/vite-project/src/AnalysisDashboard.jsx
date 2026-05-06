import React from "react";

function AnalysisDashboard({ metrics, mode }) {
  if (!metrics) return (
    <div className="glass-panel" style={{ textAlign: "center", color: "var(--text-muted)" }}>
      Waiting for network metrics...
    </div>
  );

  const {
    totalPacketsSent,
    totalPacketsDelivered,
    totalPacketsLost,
    totalPacketsCorrupted,
    totalRetransmissions,
    totalErrorsCorrected,
    throughput
  } = metrics;

  return (
    <div className="glass-panel">
      <h3 className="panel-title">Analysis Dashboard</h3>
      <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "16px" }}>Live Network Health Metrics</p>
      
      <div className="metric-grid">
        <MetricCard title="Throughput" value={`${throughput.toFixed(2)} bps`} isFullWidth />
        <MetricCard title="Sent (Total)" value={totalPacketsSent} />
        <MetricCard title="Delivered" value={totalPacketsDelivered} colorClass="color-green" />
        <MetricCard title="Lost (UDP)" value={totalPacketsLost} colorClass="color-red" />
        <MetricCard title="Corrupted" value={totalPacketsCorrupted} colorClass="color-orange" />
        {mode === "TCP" && <MetricCard title="Retransmissions" value={totalRetransmissions} colorClass="color-blue" />}
        {mode === "UDP" && <MetricCard title="Errors Corrected" value={totalErrorsCorrected} colorClass="color-purple" />}
      </div>
    </div>
  );
}

function MetricCard({ title, value, colorClass = "", isFullWidth = false }) {
  return (
    <div className={`metric-card ${isFullWidth ? 'full-width' : ''}`}>
      <div className="metric-label">{title}</div>
      <div className={`metric-value ${colorClass}`}>{value}</div>
    </div>
  );
}

export default AnalysisDashboard;
