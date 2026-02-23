import React, { useState, useMemo } from 'react'
import './styles.css'
import PubMap from './components/PubMap'
import BarChart from './components/BarChart'
import FilterPanel from './components/FilterPanel'
import { londonPubs } from './data/londonPubs'

function App() {
  const [filter, setFilter] = useState('')
  const [selectedPub, setSelectedPub] = useState(null)

  const filteredPubs = useMemo(() => {
    if (!Array.isArray(londonPubs)) return []
    const q = filter.trim().toLowerCase()
    if (!q) return londonPubs
    return londonPubs.filter(p => (p.name || '').toLowerCase().includes(q))
  }, [filter])

  const chartData = useMemo(() => {
    // Group by postcode prefix (first token of postcode) as a simple area grouping
    const counts = {}
    filteredPubs.forEach(p => {
      const pc = (p.postcode || 'Unknown').split(' ')[0]
      counts[pc] = (counts[pc] || 0) + 1
    })
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10)
    // vibrant palette for bars (cycling if more than length)
    const palette = ['#f7f117','#8cf216','#06fff2','#247ea8','#a1b7f7','#960bf9','#f706a1','#f70b6a'];
    const bg = entries.map((_, i) => palette[i % palette.length]);

    return {
      labels: entries.map(e => e[0]),
      datasets: [{ label: 'Pubs', data: entries.map(e => e[1]), backgroundColor: bg, borderWidth: 0 }]
    }
  }, [filteredPubs])

  return (
    <div className="app-root" style={{padding: 18}}>
      <header style={{textAlign:'center', marginBottom:18}}>
        <div className="header-row">
          <div>
            <h1 className="title-glow" style={{margin:0, color:'#ffffff', fontSize:36}}>🍺London Pubs Explorer</h1>
            <div style={{marginTop:8, color:'#ffffff', fontSize:14}}>Explore pubs across London — filter, zoom and discover.</div>
          </div>
        </div>
      </header>

      <div className="grid-desktop" style={{display: 'grid', gridTemplateColumns: '1fr 380px', gap: 16}}>
        <main>
          <div className="card map-card">
            <PubMap pubs={filteredPubs} height={540} onSelect={p => setSelectedPub(p)} />
          </div>
        </main>

        <aside>
            <div className="card neon-bordered-red">
            <FilterPanel onFilter={v => setFilter(v)} />
            <div style={{marginTop:12}}>
              <div style={{fontSize:12,color:'var(--muted)'}}>Matched pubs</div>
              <div style={{fontSize:18,fontWeight:600}}>{filteredPubs.length}</div>
            </div>

            {selectedPub && (
              <div style={{marginTop:12}} className="card card-light">
                <strong style={{display:'block',marginBottom:8}}>{selectedPub.name}</strong>
                <div style={{fontSize:13}}>Address: {selectedPub.address || '—'}</div>
                <div style={{fontSize:13}}>Postcode: {selectedPub.postcode || '—'}</div>
                <div style={{fontSize:13}}>Phone: {selectedPub.phone || '—'}</div>
                <div style={{fontSize:12,color:'var(--muted)',marginTop:8}}>Click a marker to view here</div>
              </div>
            )}
          </div>

          <div style={{height:16}} />

            <div className="card neon-bordered-red">
            <BarChart data={chartData} />
          </div>
        </aside>
      </div>
    </div>
  )
}

export default App
