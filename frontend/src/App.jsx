import { useState, useCallback } from 'react';
import axios from 'axios';
import { Scatter } from 'react-chartjs-2';
import { Chart as ChartJS, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import Particles from "react-tsparticles";
import { loadSlim } from "tsparticles-slim";

ChartJS.register(LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

function App() {
  const [chartData, setChartData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [starName, setStarName] = useState('TRAPPIST-1');

  // --- PARTICLES BACKGROUND SETUP ---
  const particlesInit = useCallback(async engine => {
    await loadSlim(engine);
  }, []);
  const particlesOptions = {
     background: { color: { value: "#1a1a1a" } },
     fpsLimit: 60,
     interactivity: { events: { onHover: { enable: true, mode: "repulse" } } },
     particles: {
         color: { value: "#ffffff" },
         links: { enable: false },
         move: { enable: true, speed: 0.4, direction: "none", outModes: "out" },
         number: { value: 150, density: { enable: true, area: 800 } },
         opacity: { value: { min: 0.1, max: 0.5 } },
         shape: { type: "circle" },
         size: { value: { min: 1, max: 3 } },
     },
  };
  // --- END PARTICLES BACKGROUND SETUP ---

  const fetchData = async () => {
    // ... (fetchData function remains exactly the same)
    setIsLoading(true);
    setError('');
    setChartData(null);
    try {
      const apiUrl = `http://127.0.0.1:8000/exoplanets/data?star_name=${starName}`;
      const response = await axios.get(apiUrl);
      const formattedData = {
        datasets: [{
          label: `Binned Flux of ${starName} Transit`,
          data: response.data.phase.map((p, i) => ({ x: p, y: response.data.flux[i] })),
          backgroundColor: 'rgba(75, 192, 192, 0.6)',
          pointRadius: 4,
        }],
      };
      setChartData(formattedData);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to fetch data. Is the backend running?');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <Particles id="tsparticles" init={particlesInit} options={particlesOptions} />
      <div style={{ position: 'relative', zIndex: 1, fontFamily: 'sans-serif', textAlign: 'center', color: 'white', minHeight: '100vh', padding: '20px' }}>
        <h1>Planetary Insights</h1>
        <h2>Exoplanet Transit Viewer</h2>
        <div style={{ margin: '20px' }}>
          <input
            type="text"
            value={starName}
            onChange={(e) => setStarName(e.target.value)}
            placeholder="Enter Star Name"
            style={{ padding: '10px', fontSize: '16px', marginRight: '10px' }}
          />
          <button onClick={fetchData} disabled={isLoading} style={{ padding: '10px 20px', fontSize: '16px', cursor: 'pointer' }}>
            {isLoading ? 'Loading...' : `Find Transit for ${starName}`}
          </button>
        </div>
        <div style={{ marginTop: '30px', padding: '10px' }}>
          {error && <p style={{ color: 'red' }}>Error: {error}</p>}
          {chartData ? (
            <Scatter
              data={chartData}
              options={{
                scales: {
                  x: { title: { display: true, text: 'Phase [JD]', color: 'white' }, ticks: { color: 'white' } },
                  y: { title: { display: true, text: 'Normalized Flux', color: 'white' }, ticks: { color: 'white' } },
                },
                plugins: { legend: { labels: { color: 'white' } } },
              }}
            />
          ) : (
            !isLoading && <p>Enter a star name and click the button. Try: TRAPPIST-1, Kepler-186, or K2-18.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;