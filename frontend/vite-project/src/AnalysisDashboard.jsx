import React from "react";

function AnalysisDashboard({ metrics, mode }) {
  if (!metrics) return <div>Waiting for network metrics...</div>;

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
    <div style={{ padding: "15px", border: "1px solid #ccc", borderRadius: "5px", background: "#fafafa" }}>
      <h3>Analysis Dashboard</h3>
      <p style={{ fontSize: "12px", color: "gray" }}>Live Network Health Metrics</p>
      
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "15px" }}>
        <MetricCard title="Throughput" value={`${throughput.toFixed(2)} bps`} />
        <MetricCard title="Sent (Total)" value={totalPacketsSent} />
        <MetricCard title="Delivered" value={totalPacketsDelivered} color="green" />
        <MetricCard title="Lost (UDP)" value={totalPacketsLost} color="red" />
        <MetricCard title="Corrupted" value={totalPacketsCorrupted} color="orange" />
        {mode === "TCP" && <MetricCard title="Retransmissions" value={totalRetransmissions} color="blue" />}
        {mode === "UDP" && <MetricCard title="Errors Corrected" value={totalErrorsCorrected} color="purple" />}
      </div>
    </div>
  );
}

function MetricCard({ title, value, color = "#333" }) {
  return (
    <div style={{ padding: "10px", border: "1px solid #e0e0e0", borderRadius: "4px", background: "#fff", textAlign: "center" }}>
      <div style={{ fontSize: "12px", color: "#666", marginBottom: "5px" }}>{title}</div>
      <div style={{ fontSize: "18px", fontWeight: "bold", color }}>{value}</div>
    </div>
  );
}

export default AnalysisDashboard;
