# Real-Time Server Metrics Dashboard

A full‑stack application that monitors live server performance (CPU, memory, and top processes) and displays the data in a real‑time dashboard. Built with Node.js, WebSockets, React, and Chart.js.

## Features

- 🔄 **Real‑time updates** – Server pushes metrics every second via WebSocket.
- 📈 **Live CPU chart** – Line chart showing CPU usage over the last 20 seconds.
- 🧠 **Memory gauge** – Visual indicator of used vs. total memory.
- 📋 **Top processes table** – Displays the 5 most CPU‑intensive processes with PID, name, CPU %, and memory %.
- 📡 **Connection status** – Shows whether the dashboard is connected to the server.
- 🛡️ **Error handling** – Graceful handling of connection drops and automatic reconnection.

## Technologies Used

| Backend | Frontend |
|--------|---------|
| Node.js | React (Vite) |
| Express | Chart.js + react-chartjs-2 |
| WebSocket (ws) | CSS3 |
| systeminformation | |
| CORS | |

## Prerequisites

- Node.js (v14 or later)
- npm (v6 or later)

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/server-metrics-dashboard.git
   cd server-metrics-dashboard
