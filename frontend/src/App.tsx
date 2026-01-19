import { useState, useEffect } from 'react';
import { Chart } from './components/Chart';
import { Sidebar } from './components/Sidebar';

function App() {
  const [data, setData] = useState<any[]>([]);
  const [indicators, setIndicators] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchAnalysis = async () => {
    setLoading(true);
    try {
      // Fetch from Python Backend
      const response = await fetch('http://localhost:8000/analyze?ticker=AAPL');
      const result = await response.json();

      setData(result.candles);
      setIndicators(result.analysis_result);
    } catch (error) {
      console.error("Failed to fetch analysis:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalysis();
  }, []);

  return (
    <div className="layout">
      {/* Main Chart Area */}
      <div className="chart-area">
        <Chart data={data} indicators={indicators} />
      </div>

      {/* Sidebar Area */}
      <Sidebar
        indicators={indicators}
        onRefresh={fetchAnalysis}
        loading={loading}
      />
    </div>
  );
}

export default App;
