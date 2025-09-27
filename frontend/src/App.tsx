import { useState } from 'react'
import './App.css'
import LineChart from './components/LineChart'
import ScatterPlot from './components/ScatterPlot'
import HierarchyTree from './components/HierarchyTree'
import ForceGraph from './components/ForceGraph'

function App() {
  type Tab = 'line' | 'scatter' | 'hierarchy' | 'graph'
  const [active, setActive] = useState<Tab>('line')

  const tabs: { id: Tab; label: string }[] = [
    { id: 'line', label: 'Line' },
    { id: 'scatter', label: 'Scatter' },
    { id: 'hierarchy', label: 'Hierarchy' },
    { id: 'graph', label: 'Force Graph' },
  ]

  return (
    <div className="App">
      <h1>go-d3-chart</h1>
      <div style={{ marginBottom: 16 }}>
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActive(t.id)}
            style={{
              marginRight: 8,
              padding: '6px 12px',
              background: active === t.id ? '#1976d2' : '#eee',
              color: active === t.id ? 'white' : 'black',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {active === 'line' && (
        <section>
          <h2>Line Chart</h2>
          <LineChart />
        </section>
      )}

      {active === 'scatter' && (
        <section>
          <h2>Scatter Plot</h2>
          <ScatterPlot />
        </section>
      )}

      {active === 'hierarchy' && (
        <section>
          <h2>Hierarchy (Tree)</h2>
          <HierarchyTree />
        </section>
      )}

      {active === 'graph' && (
        <section>
          <h2>Force Graph</h2>
          <ForceGraph />
        </section>
      )}
    </div>
  )
}

export default App

