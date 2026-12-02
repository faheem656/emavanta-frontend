'use client';

export function SkeletonBlock({ className = '', style = {} }) {
  return <span className={`skeleton-block ${className}`} style={style} aria-hidden="true" />;
}

export function CardGridSkeleton({ count = 4, columns = 2 }) {
  return <div className={`skeleton-card-grid cols-${columns}`} aria-hidden="true">
    {Array.from({ length: count }, (_, index) => <div className="skeleton-card" key={index}>
      <SkeletonBlock className="skeleton-circle" />
      <SkeletonBlock style={{ width: `${54 + (index % 3) * 10}%`, height: 10, marginTop: 18 }} />
      <SkeletonBlock style={{ width: `${75 - (index % 2) * 12}%`, height: 22, marginTop: 10 }} />
      <SkeletonBlock style={{ width: '92%', height: 8, marginTop: 14 }} />
      <SkeletonBlock style={{ width: '64%', height: 8, marginTop: 7 }} />
    </div>)}
  </div>;
}

export function ListSkeleton({ count = 4 }) {
  return <div className="skeleton-list" aria-hidden="true">
    {Array.from({ length: count }, (_, index) => <div className="skeleton-list-row-card" key={index}>
      <SkeletonBlock className="skeleton-circle" />
      <span><SkeletonBlock style={{ width: `${112 + (index % 3) * 18}px`, height: 9 }} />
        <SkeletonBlock style={{ width: `${155 + (index % 2) * 20}px`, height: 7, marginTop: 9 }} /></span>
      <SkeletonBlock style={{ width: 52, height: 17, marginLeft: 'auto' }} />
    </div>)}
  </div>;
}

export function TableSkeleton({ rows = 5, columns = 5 }) {
  return <div className="skeleton-table-wrap" aria-hidden="true">
    <div className="skeleton-table-head" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {Array.from({ length: columns }, (_, index) => <SkeletonBlock key={index} style={{ width: `${48 + (index % 3) * 12}%`, height: 8 }} />)}
    </div>
    {Array.from({ length: rows }, (_, row) => <div className="skeleton-table-row" key={row} style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {Array.from({ length: columns }, (_, col) => <SkeletonBlock key={col} style={{ width: `${54 + ((row + col) % 3) * 12}%`, height: 9 }} />)}
    </div>)}
  </div>;
}

// Compatibility export; actual pages select an explicit semantic layout.
export { default } from './PageSkeleton';
