import React, { useState, useEffect, useRef } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import './Dashboard.css'; // Make sure this file exists with your styles

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function Dashboard() {
  const [cpuData, setCpuData] = useState({ labels: [], datasets: [] });
  const [memory, setMemory] = useState({ percent: 0, used: 0, total: 0 });
  const [processes, setProcesses] = useState([]);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);
  const wsRef = useRef(null);

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:3001');
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('Connected to server');
      setConnected(true);
      setError(null);
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      console.log(data);

      // Update CPU chart
      setCpuData(prev => {
        const newLabels = [...prev.labels, new Date().toLocaleTimeString()];
        const newData = [...(prev.datasets[0]?.data || []), data.cpu];
        // Keep only last 20 points
        if (newLabels.length > 20) {
          newLabels.shift();
          newData.shift();
        }
        return {
          labels: newLabels,
          datasets: [{
            label: 'CPU %',
            data: newData,
            borderColor: 'rgb(75, 192, 192)',
            backgroundColor: 'rgba(75, 192, 192, 0.2)',
            tension: 0.4,
            fill: true
          }]
        };
      });

      // Update memory (convert bytes to GB)
      setMemory({
        percent: ((data.memory.used / data.memory.total) * 100).toFixed(1),
        used: (data.memory.used / (1024 ** 3)).toFixed(2),
        total: (data.memory.total / (1024 ** 3)).toFixed(2)
      });

      // Update processes
      setProcesses(data.processes || []);
    };

    ws.onclose = () => {
      console.log('Disconnected from server');
      setConnected(false);
    };

    ws.onerror = (err) => {
      console.error('WebSocket error', err);
      setError('Connection error. Retrying...');
    };

    // Cleanup on unmount
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  return (
    <div className="dashboard">
      {/* Connection Status */}
      <div className="status-bar">
        Status: {connected ? '🟢 Connected' : '🔴 Disconnected'}
        {error && <span className="error"> - {error}</span>}
      </div>

      {/* CPU Chart */}
      <div className="chart-container">
        <h2>CPU Usage (last 20s)</h2>
        <Line 
          data={cpuData} 
          options={{ 
            responsive: true, 
            maintainAspectRatio: false,
            scales: {
              y: {
                beginAtZero: true,
                max: 100,
                title: { display: true, text: 'CPU %' }
              }
            }
          }} 
        />
      </div>

      {/* Memory Gauge */}
      <div className="memory-container">
        <h2>Memory Usage</h2>
        <div className="memory-gauge">
          <div 
            className="gauge-fill" 
            style={{ width: `${memory.percent}%` }}
          ></div>
          <span>{memory.percent}%</span>
        </div>
        <p>Used: {memory.used} GB / Total: {memory.total} GB</p>
      </div>

      {/* Top Processes Table */}
      <div className="processes-container">
        <h2>Top Processes by CPU</h2>
        <table className="processes-table">
          <thead>
            <tr>
              <th>PID</th>
              <th>Process</th>
              <th>CPU %</th>
              <th>Memory %</th>
            </tr>
          </thead>
          <tbody>
            {processes.map(proc => (
              <tr key={proc.pid}>
                <td>{proc.pid}</td>
                <td>{proc.name}</td>
                <td>{proc.cpu}</td>
                <td>{proc.memory}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;