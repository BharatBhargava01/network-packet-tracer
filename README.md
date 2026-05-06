# Network Packet Tracer

A comprehensive network simulation and packet tracing tool that visualizes how data moves across a network, handling protocols like TCP and UDP, error injection, checksums, and Hamming code error correction. 

## Features

*   **TCP/UDP Simulation:** Experience the differences between reliable (TCP with ARQ) and unreliable (UDP with Forward Error Correction) transmission protocols.
*   **Packet Visualization:** Trace packets as they are broken down, encoded, transmitted, and decoded in real-time.
*   **Error Injection:** Configurable bit error rates and packet loss probabilities to simulate realistic network conditions.
*   **Checksum & ARQ:** Visualizes 16-bit Internet Checksums and Automatic Repeat reQuest (ARQ) for TCP retransmissions.
*   **Hamming Code:** Implements Hamming (7,4) forward error correction (FEC) for UDP transmissions.
*   **Encryption:** Payloads are encrypted using AES (via crypto-js) before packetization.
*   **Real-time Metrics:** Live throughput, packet loss, corruption, retransmission, and error correction statistics using Socket.IO.
*   **Packet Sniffing:** A dedicated Python script using `scapy` to sniff packets on the network layer natively.

## Project Structure

*   `/backend` - Node.js server that runs the network simulation engine (`packetEngine.js`) and handles Socket.IO connections.
*   `/frontend/vite-project` - React + Vite application for real-time visualization and controls.
*   `/sniffer` - Python packet sniffer utilizing `scapy` to capture actual network traffic.

## Getting Started

### Prerequisites

*   Node.js (v14 or higher recommended)
*   npm or yarn
*   Python 3.x
*   Npcap or WinPcap (for Windows packet sniffing)

### Backend Setup

1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the server:
    ```bash
    node server.js
    ```
    The server will start on port `5000`.

### Frontend Setup

1.  Navigate to the frontend directory:
    ```bash
    cd frontend/vite-project
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```

### Running the Sniffer

1.  Navigate to the sniffer directory:
    ```bash
    cd sniffer
    ```
2.  Install `scapy`:
    ```bash
    pip install scapy
    ```
3.  Run the sniffer (Administrator privileges may be required):
    ```bash
    python sniffer.py
    ```

## Usage

1.  Open the frontend application in your browser.
2.  Select the desired protocol (TCP or UDP).
3.  Configure the Bit Error Rate.
4.  Enter a message and click Send.
5.  Watch the real-time simulation of packet transmission, errors, corrections, and delivery.
6.  Monitor network metrics and live packet logs.

## Technologies Used

*   **Frontend:** React, Vite, Socket.IO-client
*   **Backend:** Node.js, Express, Socket.IO, crypto-js
*   **Sniffer:** Python, Scapy
