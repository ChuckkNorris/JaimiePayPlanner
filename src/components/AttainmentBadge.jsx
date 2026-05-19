import React from 'react'

export default function AttainmentBadge({ value }) {
  const color =
    value >= 100 ? '#22c55e' :
    value >= 80  ? '#f97316' :
                   '#ef4444'

  return (
    <span style={{
      display: 'inline-block',
      padding: '2px 8px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: 600,
      background: `${color}22`,
      color,
      border: `1px solid ${color}44`,
    }}>
      {value}%
    </span>
  )
}
