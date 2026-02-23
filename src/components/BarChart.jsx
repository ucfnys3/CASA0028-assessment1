import React from 'react';
import { Bar } from 'react-chartjs-2';

export default function BarChart({ data = {} }) {
  // this is a placeholder implementation that accepts chart.js formatted data
  const placeholder = {
    labels: data.labels || ['A','B','C'],
    datasets: data.datasets || [{ label: 'Count', data: [1,2,3], backgroundColor: '#8cf216', borderWidth: 0 }]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { color: '#ffffff' } },
      title: { display: true, text: 'Pubs by area', color: '#ffffff' }
    },
    scales: {
      x: { ticks: { color: '#ffffff' }, grid: { color: 'rgba(255,255,255,0.12)', borderColor: '#ffffff' } },
      y: { ticks: { color: '#ffffff' }, grid: { color: 'rgba(255,255,255,0.12)', borderColor: '#ffffff' } }
    }
  };

  return (
    <div style={{height: 300}}>
      <strong>BarChart</strong>
      <Bar key={JSON.stringify(placeholder)} data={placeholder} options={options} />
    </div>
  );
}
