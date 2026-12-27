import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from 'recharts';

const CATEGORY_COLORS = [
  '#0B172A', '#1E3A5F', '#EA580C', '#0F766E', '#D97706', '#DC2626', '#475569', '#2563EB',
];

const RISK_COLORS = {
  'Low Risk': '#0F766E',
  'Medium Risk': '#D97706',
  'High Risk': '#EA580C',
  'Critical Risk': '#DC2626',
};

const RESOLUTION_COLORS = ['#64748B', '#2563EB', '#4F46E5', '#D97706', '#EA580C', '#15803D', '#DC2626'];

export function DashboardCharts({ stats }) {
  const categoryData = stats?.categoryDistribution || [];
  const monthlyData = stats?.monthlyStats || [];
  const riskData = (stats?.riskDistribution || []).filter((d) => d.count > 0 || true);
  const resolutionData = stats?.resolutionStats || [];

  return (
    <div className="charts-grid">
      {/* Monthly Report Statistics */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Monthly Report Statistics</div>
            <div className="card-subtitle">Total submitted vs. resolved over the last 6 months</div>
          </div>
        </div>
        <div className="card-body">
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 8, right: 14, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0B172A" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0B172A" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#15803D" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#15803D" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 13 }}
                />
                <Legend wrapperStyle={{ fontSize: 12.5 }} />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Submitted"
                  stroke="#0B172A"
                  strokeWidth={2.4}
                  fill="url(#gradTotal)"
                />
                <Area
                  type="monotone"
                  dataKey="resolved"
                  name="Resolved"
                  stroke="#15803D"
                  strokeWidth={2.4}
                  fill="url(#gradResolved)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Risk Level Distribution */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Risk Level Distribution</div>
            <div className="card-subtitle">Automated risk classification breakdown</div>
          </div>
        </div>
        <div className="card-body">
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskData}
                  dataKey="count"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={92}
                  paddingAngle={2}
                >
                  {riskData.map((entry) => (
                    <Cell key={entry.label} fill={RISK_COLORS[entry.label] || '#64748B'} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 13 }}
                />
                <Legend wrapperStyle={{ fontSize: 12.5 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Hazard Category Distribution */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Hazard Category Distribution</div>
            <div className="card-subtitle">Report volume grouped by hazard type</div>
          </div>
        </div>
        <div className="card-body">
          <div className="chart-wrap">
            {categoryData.length === 0 ? (
              <div className="state-box" style={{ height: '100%', padding: 0 }}>
                <p style={{ color: 'var(--slate-500)', fontSize: 13.5 }}>No category data yet.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryData}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={140}
                    tick={{ fontSize: 11.5, fill: '#334155' }}
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 13 }}
                  />
                  <Bar dataKey="count" name="Reports" radius={[0, 5, 5, 0]}>
                    {categoryData.map((entry, idx) => (
                      <Cell key={entry.label} fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Report Resolution Statistics */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Report Resolution Pipeline</div>
            <div className="card-subtitle">Live counts across every workflow stage</div>
          </div>
        </div>
        <div className="card-body">
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={resolutionData} margin={{ top: 8, right: 12, left: -16, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  angle={-22}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 13 }}
                />
                <Bar dataKey="count" name="Reports" radius={[5, 5, 0, 0]}>
                  {resolutionData.map((entry, idx) => (
                    <Cell key={entry.label} fill={RESOLUTION_COLORS[idx % RESOLUTION_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
