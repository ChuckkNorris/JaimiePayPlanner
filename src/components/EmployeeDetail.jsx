import React from 'react'
import {
  LineChart, Line, BarChart, Bar, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ReferenceLine, Cell,
} from 'recharts'
import {
  employees, monthlyPerformance, tieredRates, mboObjectives, payPlanTypes,
} from '../data/mockData'
import AttainmentBadge from './AttainmentBadge'

const fmt = (n) =>
  n?.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }) ?? '—'

const tooltipStyle = {
  background: '#1a1d27',
  border: '1px solid #2e3250',
  borderRadius: '8px',
  fontSize: '13px',
  color: '#e8eaf6',
}

function SectionTitle({ children }) {
  return (
    <h3 style={{
      fontSize: '13px',
      fontWeight: 600,
      color: 'var(--muted)',
      textTransform: 'uppercase',
      letterSpacing: '0.06em',
      marginBottom: '12px',
    }}>
      {children}
    </h3>
  )
}

function InfoRow({ label, value, highlight }) {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '10px 0',
      borderBottom: '1px solid var(--border)',
    }}>
      <span style={{ color: 'var(--muted)', fontSize: '13px' }}>{label}</span>
      <span style={{ fontWeight: 600, color: highlight ?? 'var(--text)' }}>{value}</span>
    </div>
  )
}

function MBOChart({ objectives }) {
  const data = objectives.map((o) => ({
    subject: o.objective,
    attainment: o.attainment,
    weight: o.weight,
  }))

  return (
    <ResponsiveContainer width="100%" height={220}>
      <RadarChart data={data} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
        <PolarGrid stroke="#2e3250" />
        <PolarAngleAxis dataKey="subject" tick={{ fill: '#8b90b0', fontSize: 11 }} />
        <Radar
          name="Attainment"
          dataKey="attainment"
          stroke="#6366f1"
          fill="#6366f1"
          fillOpacity={0.25}
          dot={{ fill: '#6366f1', r: 3 }}
        />
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(v) => [`${v}%`, 'Attainment']}
        />
      </RadarChart>
    </ResponsiveContainer>
  )
}

function TieredTable({ rates }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {rates.map((r) => (
        <div key={r.threshold} style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '8px 12px',
          background: 'var(--surface2)',
          borderRadius: '6px',
          border: `1px solid ${r.color}33`,
        }}>
          <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{r.threshold}</span>
          <span style={{ fontWeight: 700, color: r.color }}>{r.rate}</span>
        </div>
      ))}
    </div>
  )
}

export default function EmployeeDetail({ employeeId, onClose }) {
  const emp = employees.find((e) => e.id === employeeId)
  if (!emp) return null

  const perf = monthlyPerformance[employeeId] ?? []
  const ytdEarned = perf.reduce((s, m) => s + m.earned, 0)
  const avgAtt = perf.length
    ? Math.round(perf.reduce((s, m) => s + m.attainment, 0) / perf.length)
    : 0
  const lastMonth = perf[perf.length - 1]
  const rates = tieredRates[employeeId]
  const objectives = mboObjectives[employeeId]

  const barColor = (att) => att >= 100 ? '#22c55e' : att >= 80 ? '#f97316' : '#ef4444'

  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '16px',
      padding: '28px',
      display: 'flex',
      flexDirection: 'column',
      gap: '28px',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{
            width: '52px', height: '52px', borderRadius: '50%',
            background: 'var(--accent)', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            fontSize: '18px', fontWeight: 700,
          }}>
            {emp.avatar}
          </div>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 700 }}>{emp.name}</h2>
            <div style={{ color: 'var(--muted)', fontSize: '13px' }}>
              {emp.role} · {emp.department}
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'var(--surface2)', border: '1px solid var(--border)',
            color: 'var(--muted)', borderRadius: '8px',
            padding: '6px 12px', fontSize: '13px',
          }}
        >
          Close
        </button>
      </div>

      {/* KPI row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: '12px',
      }}>
        {[
          { label: 'Pay Plan', value: emp.payPlan, color: '#6366f1' },
          { label: 'Base Salary', value: fmt(emp.baseSalary), color: 'var(--text)' },
          { label: 'Target OTE', value: fmt(emp.targetOTE), color: 'var(--text)' },
          { label: 'YTD Earned', value: fmt(ytdEarned), color: '#22c55e' },
          { label: 'Avg Attainment', value: `${avgAtt}%`, color: avgAtt >= 100 ? '#22c55e' : avgAtt >= 80 ? '#f97316' : '#ef4444' },
          ...(emp.quota ? [{ label: 'Annual Quota', value: fmt(emp.quota * 12), color: 'var(--text)' }] : []),
        ].map((k) => (
          <div key={k.label} style={{
            background: 'var(--surface2)',
            borderRadius: '10px',
            padding: '14px 16px',
            border: '1px solid var(--border)',
          }}>
            <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{k.label}</div>
            <div style={{ fontWeight: 700, fontSize: '16px', color: k.color }}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Monthly attainment bar chart */}
      <div>
        <SectionTitle>Monthly Attainment</SectionTitle>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={perf} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2e3250" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: '#8b90b0', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis
              tick={{ fill: '#8b90b0', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${v}%`}
              domain={[0, 'dataMax + 20']}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(v) => [`${v}%`, 'Attainment']}
            />
            <ReferenceLine y={100} stroke="#6366f1" strokeDasharray="4 4" label={{ value: 'Quota', fill: '#6366f1', fontSize: 11 }} />
            <Bar dataKey="attainment" radius={[4, 4, 0, 0]}>
              {perf.map((entry, i) => (
                <Cell key={i} fill={barColor(entry.attainment)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Earnings trend */}
      <div>
        <SectionTitle>Monthly Earnings Trend</SectionTitle>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={perf} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2e3250" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: '#8b90b0', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis
              tick={{ fill: '#8b90b0', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(v) => [fmt(v), 'Earned']}
            />
            <Line
              type="monotone"
              dataKey="earned"
              stroke="#6366f1"
              strokeWidth={2}
              dot={{ fill: '#6366f1', r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Pay plan specifics */}
      {rates && (
        <div>
          <SectionTitle>Commission Tiers</SectionTitle>
          <TieredTable rates={rates} />
        </div>
      )}

      {objectives && (
        <div>
          <SectionTitle>MBO Objectives</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', alignItems: 'start' }}>
            <MBOChart objectives={objectives} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {objectives.map((o) => {
                const color = o.attainment >= 100 ? '#22c55e' : o.attainment >= 80 ? '#f97316' : '#ef4444'
                return (
                  <div key={o.objective} style={{
                    background: 'var(--surface2)',
                    borderRadius: '8px',
                    padding: '10px 12px',
                    border: '1px solid var(--border)',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 600 }}>{o.objective}</span>
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Weight: {o.weight}%</span>
                    </div>
                    <div style={{
                      height: '6px', borderRadius: '3px',
                      background: 'var(--border)', overflow: 'hidden',
                    }}>
                      <div style={{
                        height: '100%', width: `${Math.min(o.attainment, 100)}%`,
                        background: color, borderRadius: '3px',
                      }} />
                    </div>
                    <div style={{ fontSize: '11px', color, marginTop: '4px', textAlign: 'right' }}>
                      {o.attainment}%
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Last period detail */}
      {lastMonth && (
        <div>
          <SectionTitle>Latest Period ({lastMonth.month})</SectionTitle>
          <InfoRow label="Attainment" value={<AttainmentBadge value={lastMonth.attainment} />} />
          <InfoRow label="Earned" value={fmt(lastMonth.earned)} highlight="#22c55e" />
          {lastMonth.quota && (
            <>
              <InfoRow label="Monthly Quota" value={fmt(lastMonth.quota)} />
              <InfoRow label="Closed" value={fmt(lastMonth.closed)} />
            </>
          )}
        </div>
      )}
    </div>
  )
}
