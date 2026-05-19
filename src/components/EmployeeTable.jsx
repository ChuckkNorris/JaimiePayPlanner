import React, { useState } from 'react'
import { employees, monthlyPerformance } from '../data/mockData'
import AttainmentBadge from './AttainmentBadge'

const fmt = (n) => n?.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }) ?? '—'

function avgAttainment(empId) {
  const perf = monthlyPerformance[empId] ?? []
  if (!perf.length) return 0
  return Math.round(perf.reduce((s, m) => s + m.attainment, 0) / perf.length)
}

function ytdEarned(empId) {
  return (monthlyPerformance[empId] ?? []).reduce((s, m) => s + m.earned, 0)
}

const s = {
  wrap: { overflowX: 'auto' },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: '12px',
    overflow: 'hidden',
  },
  th: {
    padding: '12px 16px',
    textAlign: 'left',
    fontSize: '11px',
    fontWeight: 600,
    color: 'var(--muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    background: 'var(--surface2)',
    borderBottom: '1px solid var(--border)',
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    userSelect: 'none',
  },
  td: {
    padding: '14px 16px',
    borderBottom: '1px solid var(--border)',
    whiteSpace: 'nowrap',
  },
  avatar: {
    width: '34px',
    height: '34px',
    borderRadius: '50%',
    background: 'var(--accent)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: 700,
    flexShrink: 0,
  },
  nameCell: { display: 'flex', alignItems: 'center', gap: '10px' },
  name: { fontWeight: 600 },
  role: { fontSize: '12px', color: 'var(--muted)' },
  planBadge: {
    display: 'inline-block',
    padding: '2px 8px',
    borderRadius: '20px',
    fontSize: '11px',
    fontWeight: 500,
    background: 'var(--surface2)',
    color: 'var(--muted)',
    border: '1px solid var(--border)',
  },
  bar: {
    height: '6px',
    borderRadius: '3px',
    background: 'var(--border)',
    width: '80px',
    overflow: 'hidden',
    display: 'inline-block',
    verticalAlign: 'middle',
    marginRight: '6px',
  },
  barFill: (pct) => ({
    height: '100%',
    width: `${Math.min(pct, 100)}%`,
    borderRadius: '3px',
    background: pct >= 100 ? '#22c55e' : pct >= 80 ? '#f97316' : '#ef4444',
  }),
  row: (selected) => ({
    background: selected ? 'var(--surface2)' : 'transparent',
    cursor: 'pointer',
    transition: 'background 0.15s',
  }),
}

const COLS = [
  { key: 'name', label: 'Employee' },
  { key: 'department', label: 'Dept' },
  { key: 'payPlan', label: 'Pay Plan' },
  { key: 'baseSalary', label: 'Base Salary' },
  { key: 'targetOTE', label: 'Target OTE' },
  { key: 'ytdEarned', label: 'YTD Earned' },
  { key: 'attainment', label: 'Avg Attainment' },
]

export default function EmployeeTable({ onSelect, selectedId }) {
  const [sort, setSort] = useState({ col: 'attainment', dir: 'desc' })

  const rows = employees.map((e) => ({
    ...e,
    attainment: avgAttainment(e.id),
    ytdEarned: ytdEarned(e.id),
  }))

  const sorted = [...rows].sort((a, b) => {
    const va = a[sort.col] ?? ''
    const vb = b[sort.col] ?? ''
    const cmp = typeof va === 'number' ? va - vb : String(va).localeCompare(String(vb))
    return sort.dir === 'asc' ? cmp : -cmp
  })

  function toggleSort(col) {
    setSort((s) => s.col === col ? { col, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { col, dir: 'desc' })
  }

  return (
    <div style={s.wrap}>
      <table style={s.table}>
        <thead>
          <tr>
            {COLS.map((c) => (
              <th key={c.key} style={s.th} onClick={() => toggleSort(c.key)}>
                {c.label} {sort.col === c.key ? (sort.dir === 'asc' ? '↑' : '↓') : ''}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((emp, i) => (
            <tr
              key={emp.id}
              style={s.row(emp.id === selectedId)}
              onClick={() => onSelect(emp.id === selectedId ? null : emp.id)}
            >
              <td style={s.td}>
                <div style={s.nameCell}>
                  <div style={s.avatar}>{emp.avatar}</div>
                  <div>
                    <div style={s.name}>{emp.name}</div>
                    <div style={s.role}>{emp.role}</div>
                  </div>
                </div>
              </td>
              <td style={s.td}>{emp.department}</td>
              <td style={s.td}><span style={s.planBadge}>{emp.payPlan}</span></td>
              <td style={s.td}>{fmt(emp.baseSalary)}</td>
              <td style={s.td}>{fmt(emp.targetOTE)}</td>
              <td style={s.td}>{fmt(emp.ytdEarned)}</td>
              <td style={s.td}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={s.bar}>
                    <div style={s.barFill(emp.attainment)} />
                  </div>
                  <AttainmentBadge value={emp.attainment} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
