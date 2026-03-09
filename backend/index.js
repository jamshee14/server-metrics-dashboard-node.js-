const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const systeminformation = require('systeminformation');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
app.use(cors());

const wss = new WebSocket.Server({ server });
const clients = new Set();

async function getSystemStats() {
    try {
        const cpu = await systeminformation.currentLoad();
        const memory = await systeminformation.mem();
        const processesData = await systeminformation.processes();
        
        // Get top 5 processes by CPU usage
        const topProcesses = processesData.list
            .sort((a, b) => b.cpu - a.cpu)
            .slice(0, 5)
            .map(p => ({
                name: p.name,
                cpu: p.cpu.toFixed(1),
                memory: p.mem.toFixed(1),
                pid: p.pid
            }));

        return {
            timestamp: Date.now(),
            cpu: cpu.currentLoad,
            memory: {
                total: memory.total,
                used: memory.active
            },
            processes: topProcesses
        };
    } catch (error) {
        console.error('Error getting stats', error);
        return null;
    }
}

async function sendSystemStats(ws) {
    console.log("Sending initial status to client");
    try {
        const stats = await getSystemStats();
        if (stats) {
            ws.send(JSON.stringify(stats));
        }
    } catch (error) {
        console.error('Error sending stats', error);
    }
}

wss.on('connection', (ws) => {
    console.log('New client connected');
    clients.add(ws);
    sendSystemStats(ws);

    ws.on('close', () => {
        console.log('Client disconnected');
        clients.delete(ws);
    });
});

// Broadcast stats to all connected clients every second
setInterval(async () => {
    if (clients.size === 0) return;

    const stats = await getSystemStats();
    if (!stats) return;

    const message = JSON.stringify(stats);
    clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    });
}, 1000);

const PORT = 3001;
server.listen(PORT, () => {
    console.log(`Server running on port :${PORT}`);
});