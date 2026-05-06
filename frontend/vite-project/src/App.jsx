import { useState, useEffect } from "react";
import io from "socket.io-client";
import PacketView from "./PacketView";
import AnalysisDashboard from "./AnalysisDashboard";
import "./index.css"; // Basic styling

const socket = io("http://localhost:5000");

function App() {
  const [msg, setMsg] = useState("");
  const [packets, setPackets] = useState([]);
  const [mode, setMode] = useState("TCP");
  const [errorRate, setErrorRate] = useState(0.02);
  const [metrics, setMetrics] = useState(null);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    socket.on("packet", (pkt) => {
      setPackets((prev) => [...prev, pkt]);
      addLog(`Packet ${pkt.seq} ${pkt.isValid ? 'Delivered' : 'Corrupted'} | Errors: ${pkt.errorsInjected} | Corrected: ${pkt.corrections}`);
    });

    socket.on("packet_lost", (pkt) => {
      addLog(`Packet ${pkt.seq} LOST in transit!`);
    });

    socket.on("nack", (data) => {
      addLog(`NACK Received for Seq ${data.seq}. Checksum mismatched: ${data.receivedChecksum}. Retransmitting...`);
    });

    socket.on("metrics", (m) => {
      setMetrics(m);
    });

    return () => {
      socket.off("packet");
      socket.off("packet_lost");
      socket.off("nack");
      socket.off("metrics");
    };
  }, []);

  const addLog = (l) => {
    setLogs((prev) => [...prev.slice(-10), l]);
  };

  const send = () => {
    socket.emit("send_message", msg);
    setMsg("");
  };

  const changeMode = (m) => {
    setMode(m);
    socket.emit("set_mode", m);
    setPackets([]);
    setLogs([]);
  };

  const changeErrorRate = (e) => {
    const rate = parseFloat(e.target.value);
    setErrorRate(rate);
    socket.emit("set_error_rate", rate);
  };

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h1>Advanced Network Packet Tracer</h1>
      <p>Master's Level Project - Simulating Link Layer Noise, Checksums & ARQ/FEC</p>

      <div style={{ display: "flex", gap: "20px", marginBottom: "20px" }}>
        <div style={{ padding: "10px", border: "1px solid #ccc", borderRadius: "5px" }}>
          <h3>Control Panel</h3>
          <div style={{ marginBottom: "10px" }}>
            <label style={{ marginRight: "10px" }}>Protocol Mode:</label>
            <button onClick={() => changeMode("TCP")} style={{ fontWeight: mode === "TCP" ? "bold" : "normal" }}>TCP (ARQ + Checksum)</button>
            <button onClick={() => changeMode("UDP")} style={{ fontWeight: mode === "UDP" ? "bold" : "normal" }}>UDP (FEC Hamming + Loss)</button>
          </div>
          <div style={{ marginBottom: "10px" }}>
            <label style={{ marginRight: "10px" }}>Bit Error Rate: {(errorRate * 100).toFixed(1)}%</label>
            <input type="range" min="0" max="0.2" step="0.01" value={errorRate} onChange={changeErrorRate} />
          </div>
          <div>
            <input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Type a message..." style={{ padding: "5px", width: "200px" }} />
            <button onClick={send} style={{ padding: "5px 10px", marginLeft: "10px" }}>Send Payload</button>
          </div>
        </div>

        <div style={{ padding: "10px", border: "1px solid #ccc", borderRadius: "5px", flex: 1 }}>
          <h3>Network Event Log</h3>
          <div style={{ height: "120px", overflowY: "auto", background: "#f9f9f9", padding: "5px", fontSize: "12px" }}>
            {logs.map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: "20px" }}>
        <div style={{ flex: 2 }}>
          <PacketView packets={packets} mode={mode} />
        </div>
        <div style={{ flex: 1 }}>
          <AnalysisDashboard metrics={metrics} mode={mode} />
        </div>
      </div>
    </div>
  );
}

export default App;