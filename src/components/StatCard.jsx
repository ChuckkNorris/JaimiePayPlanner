import React from 'react'

const styles = {
  card: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: '12px',
    padding: '20px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '12px',
    color: 'var(--muted)',
    fontWeight: 500,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  value: {
    fontSize: '28px',
    fontWeight: 700,
    color: 'var(--text)',
    lineHeight: 1.2,
  },
  sub: {
    fontSize: '12px',
    color: 'var(--muted)',
  },
  accent: {
    width: '3px',
    borderRadius: '2px',
    alignSelf: 'stretch',
  },
  row: {
    display: 'flex',
    gap: '12px',
    alignItems: 'stretch',
  },
}

export default function StatCard({ label, value, sub, color = 'var(--accent)' }) {
  return (
    <div style={styles.card}>
      <div style={styles.row}>
        <div style={{ ...styles.accent, background: color }} />
        <div>
          <div style={styles.label}>{label}</div>
          <div style={{ ...styles.value, color }}>{value}</div>
          {sub && <div style={styles.sub}>{sub}</div>}
        </div>
      </div>
    </div>
  )
}
