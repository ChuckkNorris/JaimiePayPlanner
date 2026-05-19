import React from 'react'
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { employees, monthlyPerformance, payPlanTypes } from '../data/mockData'

const fmt = (n) =>
  n?.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }) ?? '—'

const tooltipStyle = {
  background: '#1a1d27',
  border: '1px solid #2e3250',
  borderRadius: '8px',
  fontSize: '13px',
  color: '#e8eaf6',
}

function avgAtt(id) {
  const perf = monthlyPerformance[id] ?? []
  if (!perf.length) return 0
  return Math.round(perf.reduce((s, m) => s + m.attainment, 0) / perf.length)
}

function ytd(id) {
  return (monthlyPerformance[id] ?? []).reduce((s, m) => s + m.earned, 0)
}

const PIE_COLORS = ['#6366f1', '#22c55e', '#f97316', '#06b6d4']

export default function TeamOverview() {
  const deptData = Object.entries(
    employees.reduce((acc, emp) => {
      if (!acc[emp.department]) acc[emp.department] = { dept: emp.department, count: 0, earned: 0 }
      acc[emp.department].count++
      acc[emp.department].earned += ytd(emp.id)
      return acc
    }, {})
  ).map(([, v]) => v)

  const planData = Object.values(payPlanTypes).map((plan) => {
    const emps = employees.filter((e) => e.payPlan === plan)
    return {
      plan,
      count: emps.length,
      earned: emps.reduce((s, e) => s + ytd(e.id), 0),
    }
  }).filter((d) => d.count > 0)

  const attainmentBuckets = [
    { label: '<80%', count: employees.filter((e) => avgAtt(e.id) < 80).length, color: '#ef4444' },
    { label: '80–100%', count: employees.filter((e) => { const a = avgAtt(e.id); return a >= 80 && a < 100 }).length, color: '#f97316' },
    { label: '100%+', count: employees.filter((e) => avgAtt(e.id) >= 100).length, color: '#22c55e' },
  ]

  const leaderboard = [...employees]
    .map((e) => ({ ...e, ytd: ytd(e.id), att: avgAtt(e.id) }))
    .sort((a, b) => b.att - a.att)
    .slice(0, 5)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>

        {/* Attainment distribution */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px' }}>
          <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '16px' }}>
            Attainment Distribution
          </h3>
          <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
            {attainmentBuckets.map((b) => (
              <div key={b.label} style={{
                flex: 1,
                background: `${b.color}15`,
                border: `1px solid ${b.color}44`,
                borderRadius: '10px',
                padding: '12px',
                textAlign: 'center',
              }}>
                <div style={{ fontSize: '26px', fontWeight: 700, color: b.color }}>{b.count}</div>
                <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }}>{b.label}</div>
              </div>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart
              data={employees.map((e) => ({ name: e.avatar, att: avgAtt(e.id) }))}
              margin={{ top: 4, right: 0, bottom: 0, left: -20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#2e3250" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#8b90b0', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8b90b0', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, 'Avg Attainment']} />
              <Bar dataKey="att" radius={[4, 4, 0, 0]}>
                {employees.map((e, i) => {
                  const a = avgAtt(e.id)
                  return <Cell key={i} fill={a >= 100 ? '#22c55e' : a >= 80 ? '#f97316' : '#ef4444'} />
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pay plan mix */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px' }}>
          <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '16px' }}>
            Pay Plan Mix
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={planData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                dataKey="count"
                nameKey="plan"
                paddingAngle={3}
              >
                {planData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(v, name, props) => [`${v} employees`, props.payload.plan]}
              />
              <Legend
                formatter={(value, entry) => (
                  <span style={{ color: '#8b90b0', fontSize: '12px' }}>{entry.payload.plan}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Dept payroll */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px' }}>
          <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '16px' }}>
            YTD Payroll by Department
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={deptData} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2e3250" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fill: '#8b90b0', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              />
              <YAxis
                type="category"
                dataKey="dept"
                tick={{ fill: '#8b90b0', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={80}
              />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => [fmt(v), 'YTD Earned']} />
              <Bar dataKey="earned" radius={[0, 4, 4, 0]} fill="#6366f1" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Leaderboard */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px' }}>
        <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '16px' }}>
          Top Performers (by Avg Attainment)
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {leaderboard.map((emp, i) => (
            <div key={emp.id} style={{
              display: 'flex', alignItems: 'center', gap: '14px',
              padding: '12px 14px',
              background: 'var(--surface2)',
              borderRadius: '10px',
              border: '1px solid var(--border)',
            }}>
              <span style={{
                width: '22px', height: '22px', borderRadius: '50%',
                background: i === 0 ? '#f59e0b' : i === 1 ? '#94a3b8' : i === 2 ? '#cd7c3e' : 'var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '11px', fontWeight: 700, flexShrink: 0, color: '#0f1117',
              }}>
                {i + 1}
              </span>
              <div style={{
                width: '34px', height: '34px', borderRadius: '50%',
                background: 'var(--accent)', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                fontSize: '12px', fontWeight: 700, flexShrink: 0,
              }}>
                {emp.avatar}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '14px' }}>{emp.name}</div>
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{emp.role}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700, color: emp.att >= 100 ? '#22c55e' : '#f97316' }}>{emp.att}%</div>
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{fmt(emp.ytd)} YTD</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
