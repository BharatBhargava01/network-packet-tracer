const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const CryptoJS = require("crypto-js");

const { packetizeMessage, simulateNetwork } = require("./packetEngine");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

let MODE = "TCP";
let errorProb = 0.02; // 2% bit error rate by default

// Statistics tracking
let stats = {
  totalPacketsSent: 0,
  totalPacketsDelivered: 0,
  totalPacketsLost: 0,
  totalPacketsCorrupted: 0,
  totalRetransmissions: 0,
  totalErrorsCorrected: 0,
  startTime: Date.now(),
  bytesTransmitted: 0
};

function broadcastStats() {
  io.emit("metrics", {
    ...stats,
    throughput: (stats.bytesTransmitted * 8) / (Math.max((Date.now() - stats.startTime) / 1000, 1)) // bps
  });
}
setInterval(broadcastStats, 2000);

app.post("/api/message", async (req, res) => {
  const text = req.body.text || req.body.message;
  if (!text) return res.status(400).json({ error: "Missing text in body" });
  
  await handleMessage(text);
  res.json({ success: true, message: "Message injected into network simulation" });
});

async function handleMessage(msg) {
  const encrypted = CryptoJS.AES.encrypt(msg, "key").toString();
  const packets = packetizeMessage(encrypted);
  
  const messageId = Date.now();

  for (let pkt of packets) {
    stats.totalPacketsSent++;
    stats.bytesTransmitted += pkt.originalText.length;
    
    let result = await simulateNetwork(pkt, MODE, errorProb);
    
    // TCP ARQ Simulation
    while (!result.isValid && result.status !== "LOST" && MODE === "TCP") {
      stats.totalPacketsCorrupted++;
      stats.totalRetransmissions++;
      io.emit("nack", { seq: pkt.seq, receivedChecksum: result.receivedChecksum });
      
      // Retransmit
      result = await simulateNetwork(pkt, MODE, errorProb);
      stats.totalPacketsSent++;
    }

    if (result.status === "LOST") {
      stats.totalPacketsLost++;
      io.emit("packet_lost", result);
      continue;
    }

    if (!result.isValid && MODE === "UDP") {
      stats.totalPacketsCorrupted++;
    } else {
      stats.totalPacketsDelivered++;
    }

    stats.totalErrorsCorrected += result.corrections || 0;

    io.emit("packet", {
      ...result,
      messageId,
      timestamp: Date.now()
    });
  }
}

io.on("connection", (socket) => {
  console.log("User connected");

  socket.on("set_mode", (mode) => {
    MODE = mode;
  });

  socket.on("set_error_rate", (rate) => {
    errorProb = parseFloat(rate);
  });

  socket.on("send_message", async (msg) => {
    await handleMessage(msg);
  });
});

server.listen(5000, () => console.log("Server running on port 5000"));