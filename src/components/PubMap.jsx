import React, { useState, useRef, useEffect } from 'react';

// this is the Mapbox token read from environment (do not hardcode tokens in source)
const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || '';

export default function PubMap({ pubs = [], height = 420, onSelect }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mapboxgl;
    let map;
    const markers = [];
    let mounted = true;

    (async () => {
      try {
        const m = await import('mapbox-gl');
        mapboxgl = m.default || m;
        if (!MAPBOX_TOKEN) {
          console.warn('Mapbox token is missing. Set VITE_MAPBOX_TOKEN in your .env for local development.');
        }
        mapboxgl.accessToken = MAPBOX_TOKEN;

        if (!mounted || !containerRef.current) return;

        map = new mapboxgl.Map({
          container: containerRef.current,
          // use official Mapbox deep dark theme
          style: 'mapbox://styles/mapbox/dark-v11',
          center: [-0.1278, 51.5074],
          zoom: 10
        });

        map.addControl(new mapboxgl.NavigationControl(), 'top-left');

        // Dim areas outside Greater London by loading a precomputed mask (world polygon with London as hole)
        map.on('load', async () => {
          // Recolor base style: make most line layers light-blue to create a black + cyan/blue aesthetic
          try {
            const style = map.getStyle();
            if (style && Array.isArray(style.layers)) {
              style.layers.forEach(layer => {
                try {
                  if (layer.type === 'line') {
                    // softer light-blue lines
                    map.setPaintProperty(layer.id, 'line-color', '#6fd4ff');
                    map.setPaintProperty(layer.id, 'line-opacity', 0.7);
                  }

                  if (layer.type === 'fill') {
                    // water layers often include 'water' in id or source-layer
                    if ((layer.id && layer.id.toLowerCase().includes('water')) || (layer['source-layer'] && String(layer['source-layer']).toLowerCase().includes('water'))) {
                      // make water darker and more transparent so it doesn't dominate the map
                      try {
                        map.setPaintProperty(layer.id, 'fill-color', '#01151a');
                        map.setPaintProperty(layer.id, 'fill-opacity', 0.45);
                      } catch (e) {}
                    }
                  }
                } catch (e) {
                  // ignore failing to set a paint property on some layers
                }
              });
            }
          } catch (e) {
            // ignore
          }
          try {
            const res = await fetch('/london-mask.geojson');
            if (!res.ok) return;
            const mask = await res.json();
            if (!map.getSource('london-mask')) {
              map.addSource('london-mask', { type: 'geojson', data: mask });
            } else {
              map.getSource('london-mask').setData(mask);
            }

            if (!map.getLayer('outside-london')) {
              map.addLayer({
                id: 'outside-london',
                type: 'fill',
                source: 'london-mask',
                layout: {},
                paint: {
                  'fill-color': 'rgba(0,0,0,0.95)',
                  'fill-opacity': 0.95
                }
              });
            }

            // Load London feature and add a highlighted blue fill on top
            try {
              const resp = await fetch('/london-feature.geojson');
              if (resp.ok) {
                const londonFeature = await resp.json();
                if (!map.getSource('london-feature')) {
                  map.addSource('london-feature', { type: 'geojson', data: londonFeature });
                } else {
                  map.getSource('london-feature').setData(londonFeature);
                }

                if (!map.getLayer('london-outline')) {
                  // soft glow layer (wider, low opacity) underneath
                  map.addLayer({
                    id: 'london-outline-glow',
                    type: 'line',
                    source: 'london-feature',
                    layout: {},
                    paint: {
                      'line-color': '#06fff2',
                      'line-width': 12,
                      'line-opacity': 0.12,
                      'line-blur': 4
                    }
                  });

                  // main outline on top
                  map.addLayer({
                    id: 'london-outline',
                    type: 'line',
                    source: 'london-feature',
                    layout: {},
                    paint: {
                      'line-color': '#06fff2',
                      'line-width': 2,
                      'line-opacity': 0.95
                    }
                  });
                }
              }
            } catch (e) {
              // ignore
            }
          } catch (e) {
            // fail silently
          }
        });

        const palette = ['#f7f117','#8cf216','#06fff2','#247ea8','#a1b7f7','#960bf9','#f706a1','#f70b6a'];

        // Create markers using plain beer emoji (no neon background) so emoji retains platform color
        pubs.forEach((p, i) => {
          if (p.lng == null || p.lat == null) return;
          const el = document.createElement('div');
          el.style.display = 'inline-flex';
          el.style.alignItems = 'center';
          el.style.justifyContent = 'center';
          // scale marker to 1.5x the current size
          el.style.fontSize = '18px';
          el.style.width = '27px';
          el.style.height = '27px';
          el.style.lineHeight = '18px';
          el.style.background = '#ffffff';
          el.style.borderRadius = '50%';
          el.style.boxShadow = '0 6px 14px rgba(0,0,0,0.32)';
          el.style.cursor = 'pointer';
          el.style.userSelect = 'none';
          el.style.fontFamily = 'Segoe UI Emoji, Apple Color Emoji, Noto Color Emoji, sans-serif';
          // small beer emoji for affordance (will render in system emoji color)
          el.textContent = '🍺';
          el.setAttribute('role', 'img');
          el.setAttribute('aria-label', p.name ? `${p.name} beer` : 'Pub');
          el.addEventListener('click', () => {
            if (onSelect) onSelect(p);
            if (map && p.lng != null && p.lat != null) {
              map.flyTo({ center: [p.lng, p.lat], zoom: 14 });
            }
          });

          const marker = new mapboxgl.Marker(el).setLngLat([p.lng, p.lat]).addTo(map);
          markers.push(marker);
        });

        mapRef.current = map;
      } catch (err) {
        console.error('mapbox load error', err);
        setError(err && (err.message || String(err)));
      }
    })();

    return () => {
      mounted = false;
      if (mapRef.current) {
        // remove markers
        try { markers.forEach(mk => mk.remove()); } catch (e) {}
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [pubs]);

  return (
    <div>
      <div ref={containerRef} style={{height, borderRadius: 8, overflow: 'hidden'}} className="card" />

      <div style={{marginTop:12}}>
        {error ? (
          <div className="card" style={{background:'#fee'}}>
            <strong>Map error</strong>
            <div style={{fontSize:13,color:'#7a1f1f',whiteSpace:'pre-wrap'}}>{String(error)}</div>
          </div>
        ) : (
          <div className="card marker-hint">Click a marker to view details (or use the filter)</div>
        )}
      </div>
    </div>
  );
}
