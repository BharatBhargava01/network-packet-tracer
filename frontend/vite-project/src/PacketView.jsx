import React from "react";

function PacketView({ packets, mode }) {
  return (
    <div className="glass-panel" style={{ height: "100%" }}>
      <h3 className="panel-title">Live Packet Feed</h3>
      <div className="packet-list">
        {packets.map((p, i) => {
          let statusClass = "invalid";
          let badgeClass = "error";
          
          if (p.isValid) {
            statusClass = "valid";
            badgeClass = "success";
          } else if (mode === 'UDP' && p.corrections > 0) {
            statusClass = "corrected";
            badgeClass = "corrected";
          }

          return (
            <div key={i} className={`packet-card ${statusClass}`}>
              <div className="packet-header">
                <div className="packet-seq">SEQ: {p.seq}</div>
                <div className={`badge ${badgeClass}`}>
                  {p.status}
                </div>
              </div>
              
              <div className="packet-grid mono-text">
                <div className="packet-data-block">
                  <span className="data-label">Transmitted Payload</span>
                  <span className="data-value">{p.transmittedPayload.slice(0, 32)}...</span>
                </div>
                <div className="packet-data-block">
                  <span className="data-label">Received Payload</span>
                  <span className="data-value">{p.receivedPayload.slice(0, 32)}...</span>
                </div>
                
                <div className="packet-data-block">
                  <span className="data-label">Sender Checksum</span>
                  <span className="data-value">{p.checksum}</span>
                </div>
                <div className="packet-data-block">
                  <span className="data-label">Receiver Checksum</span>
                  <span className={`data-value ${p.isValid ? 'color-green' : 'color-red'}`}>
                    {p.receivedChecksum}
                  </span>
                </div>
              </div>
              
              <div className="packet-footer">
                <div>
                  {p.errorsInjected > 0 && <span className="badge error" style={{ marginRight: '8px' }}>{p.errorsInjected} Errors Injected</span>}
                  {mode === "UDP" && p.corrections > 0 && <span className="badge corrected">{p.corrections} Corrections</span>}
                </div>
                <div className="decoded-text">
                  <span className="data-label" style={{ marginRight: "8px" }}>Decoded:</span>
                  <span className={p.isValid ? "color-green" : "color-red"}>{p.decodedText}</span>
                </div>
              </div>
            </div>
          );
        })}
        {packets.length === 0 && (
          <div style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>
            <div style={{ fontSize: "2rem", marginBottom: "16px", opacity: 0.5 }}>📡</div>
            <div>No packets captured yet. Enter a payload and transmit.</div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PacketView;