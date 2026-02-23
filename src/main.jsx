import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Register Chart.js components globally BEFORE importing the app
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js'
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

import App from './App.jsx'
import ErrorBoundary from './ErrorBoundary'
// Mapbox CSS for map rendering
import 'mapbox-gl/dist/mapbox-gl.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
