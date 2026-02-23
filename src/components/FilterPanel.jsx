import React from 'react';

const palette = ['#f7f117','#8cf216','#06fff2','#247ea8','#a1b7f7','#960bf9','#f706a1','#f70b6a'];

export default function FilterPanel({ onFilter }) {
  return (
    <div className="filter-panel">
      <strong>Filter</strong>
      <div style={{marginTop:8}}>
        <input className="filter-input" placeholder="Search pubs by name" onChange={e => onFilter && onFilter(e.target.value)} />
      </div>

      {/* legend removed as requested (Top 1..Top 6) */}
    </div>
  );
}
