import React from "react";

function PacketView({ packets, mode }) {
  return (
    <div style={{ padding: "10px", border: "1px solid #ccc", borderRadius: "5px" }}>
      <h3>Live Packet View</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {packets.map((p, i) => (
          <div key={i} style={{ 
            padding: "10px", 
            border: `2px solid ${p.isValid ? 'green' : (mode === 'UDP' && p.corrections > 0 ? 'purple' : 'red')}`, 
            borderRadius: "5px",
            background: "#fff"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #eee", paddingBottom: "5px", marginBottom: "5px" }}>
              <strong>Seq: {p.seq}</strong>
              <span style={{ color: p.isValid ? 'green' : 'red', fontWeight: "bold" }}>
                {p.status}
              </span>
            </div>
            <div style={{ fontSize: "12px", fontFamily: "monospace" }}>
              <div><span style={{ color: "gray" }}>Original Text:</span> {p.originalText}</div>
              <div><span style={{ color: "gray" }}>Transmitted Bits:</span> {p.transmittedPayload.slice(0, 32)}...</div>
              <div><span style={{ color: "gray" }}>Received Bits:</span> {p.receivedPayload.slice(0, 32)}...</div>
              {p.errorsInjected > 0 && <div style={{ color: "red" }}>Errors Injected: {p.errorsInjected} bit(s)</div>}
              
              <div style={{ marginTop: "5px", paddingTop: "5px", borderTop: "1px dashed #eee" }}>
                <div><span style={{ color: "gray" }}>Sender Checksum:</span> {p.checksum}</div>
                <div><span style={{ color: "gray" }}>Receiver Checksum:</span> <span style={{ color: p.isValid ? 'green' : 'red'}}>{p.receivedChecksum}</span></div>
                {mode === "UDP" && <div style={{ color: "purple" }}>Hamming Corrections: {p.corrections}</div>}
              </div>
              
              <div style={{ marginTop: "5px", paddingTop: "5px", borderTop: "1px dashed #eee", fontWeight: "bold" }}>
                <span style={{ color: "gray" }}>Decoded Text:</span> <span style={{ color: p.isValid ? "green" : "red" }}>{p.decodedText}</span>
              </div>
            </div>
          </div>
        ))}
        {packets.length === 0 && <div style={{ color: "gray", fontStyle: "italic" }}>No packets captured yet. Send a message to start.</div>}
      </div>
    </div>
  );
}

export default PacketView;