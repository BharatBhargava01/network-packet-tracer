import { useState, useEffect } from "react";
import io from "socket.io-client";
import PacketView from "./PacketView";
import AnalysisDashboard from "./AnalysisDashboard";
import "./index.css";
import "./App.css";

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
      addLog(`Packet ${pkt.seq} ${pkt.isValid ? 'Delivered' : 'Corrupted'} | Errors: ${pkt.errorsInjected} | Corrected: ${pkt.corrections}`, pkt.isValid ? 'success' : 'error');
    });

    socket.on("packet_lost", (pkt) => {
      addLog(`Packet ${pkt.seq} LOST in transit!`, 'error');
    });

    socket.on("nack", (data) => {
      addLog(`NACK Received for Seq ${data.seq}. Checksum mismatched: ${data.receivedChecksum}. Retransmitting...`, 'warning');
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

  const addLog = (text, type = 'info') => {
    setLogs((prev) => [...prev.slice(-9), { text, type }]);
  };

  const send = () => {
    if (!msg.trim()) return;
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
    <div className="app-container">
      <div className="header-section">
        <h1 className="header-title">Network Packet Tracer</h1>
      </div>

      <div className="top-layout">
        <div className="glass-panel control-panel">
          <h3 className="panel-title">Control Panel</h3>
          
          <div className="control-group">
            <label className="control-label">Protocol Mode</label>
            <div className="button-group">
              <button 
                className={`btn btn-toggle ${mode === "TCP" ? "active-tcp" : ""}`}
                onClick={() => changeMode("TCP")}
              >
                TCP (ARQ + Checksum)
              </button>
              <button 
                className={`btn btn-toggle ${mode === "UDP" ? "active-udp" : ""}`}
                onClick={() => changeMode("UDP")}
              >
                UDP (FEC Hamming + Loss)
              </button>
            </div>
          </div>
          
          <div className="control-group">
            <label className="control-label">Bit Error Rate: {(errorRate * 100).toFixed(1)}%</label>
            <div className="range-container">
              <input 
                type="range" 
                className="input-range"
                min="0" max="0.2" step="0.01" 
                value={errorRate} 
                onChange={changeErrorRate} 
              />
            </div>
          </div>
          
          <div className="control-group">
            <label className="control-label">Payload Message</label>
            <div className="input-group">
              <input 
                className="input-field"
                value={msg} 
                onChange={(e) => setMsg(e.target.value)} 
                placeholder="Type a message to transmit..." 
                onKeyDown={(e) => e.key === 'Enter' && send()}
              />
              <button className="btn btn-primary" onClick={send}>
                Transmit
              </button>
            </div>
          </div>
        </div>

        <div className="glass-panel log-panel">
          <h3 className="panel-title">Network Event Log</h3>
          <div className="log-window">
            {logs.map((l, i) => (
              <div key={i} className={`log-entry ${l.type}`}>
                {l.text}
              </div>
            ))}
            {logs.length === 0 && <div className="log-entry" style={{ color: "var(--text-muted)", fontStyle: "italic" }}>Awaiting network activity...</div>}
          </div>
        </div>
      </div>

      <div className="bottom-layout">
        <div className="packet-section">
          <PacketView packets={packets} mode={mode} />
        </div>
        <div className="metric-section">
          <AnalysisDashboard metrics={metrics} mode={mode} />
        </div>
      </div>
    </div>
  );
}

export default App;