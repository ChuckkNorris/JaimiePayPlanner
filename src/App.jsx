import React, { useState } from 'react'
import StatCard from './components/StatCard'
import EmployeeTable from './components/EmployeeTable'
import EmployeeDetail from './components/EmployeeDetail'
import TeamOverview from './components/TeamOverview'
import { employees, monthlyPerformance, teamSummary } from './data/mockData'

const fmt = (n) =>
  n?.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }) ?? '—'

function totalYTD() {
  return Object.values(monthlyPerformance)
    .flat()
    .reduce((s, m) => s + m.earned, 0)
}

function overQuotaCount() {
  return employees.filter((e) => {
    const perf = monthlyPerformance[e.id] ?? []
    if (!perf.length) return false
    const avg = perf.reduce((s, m) => s + m.attainment, 0) / perf.length
    return avg >= 100
  }).length
}

const TABS = ['Overview', 'Employees']

export default function App() {
  const [tab, setTab] = useState('Overview')
  const [selectedId, setSelectedId] = useState(null)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Top nav */}
      <header style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        padding: '0 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '60px',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <div style={{ fontWeight: 700, fontSize: '16px', color: 'var(--text)' }}>
            <span style={{ color: 'var(--accent)' }}>Pay</span>Plan Analytics
          </div>
          <nav style={{ display: 'flex', gap: '4px' }}>
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); setSelectedId(null) }}
                style={{
                  padding: '6px 14px',
                  borderRadius: '8px',
                  border: 'none',
                  background: tab === t ? 'var(--accent)' : 'transparent',
                  color: tab === t ? '#fff' : 'var(--muted)',
                  fontWeight: tab === t ? 600 : 400,
                  fontSize: '13px',
                  transition: 'all 0.15s',
                }}
              >
                {t}
              </button>
            ))}
          </nav>
        </div>
        <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
          H1 2025 · Mock Data
        </div>
      </header>

      <main style={{ padding: '32px', maxWidth: '1400px', margin: '0 auto' }}>
        {/* Stat cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '32px',
        }}>
          <StatCard
            label="Total Headcount"
            value={employees.length}
            sub={`${employees.filter(e => e.department === 'Sales').length} in Sales`}
            color="var(--accent)"
          />
          <StatCard
            label="YTD Payroll"
            value={fmt(totalYTD())}
            sub="All employees combined"
            color="#22c55e"
          />
          <StatCard
            label="At or Above Quota"
            value={`${overQuotaCount()} / ${employees.length}`}
            sub={`${Math.round((overQuotaCount() / employees.length) * 100)}% of team`}
            color="#06b6d4"
          />
          <StatCard
            label="Top Earner"
            value={teamSummary.topEarner.split(' ')[0]}
            sub={`${fmt(teamSummary.topEarnerAmount)} last month`}
            color="#f97316"
          />
        </div>

        {tab === 'Overview' && <TeamOverview />}

        {tab === 'Employees' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <EmployeeTable onSelect={setSelectedId} selectedId={selectedId} />
            {selectedId && (
              <EmployeeDetail
                employeeId={selectedId}
                onClose={() => setSelectedId(null)}
              />
            )}
          </div>
        )}
      </main>
    </div>
  )
}
