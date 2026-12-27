import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, AlertTriangle } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { StatsGrid } from '../components/StatsGrid';
import { DashboardCharts } from '../components/DashboardCharts';
import { LoadingState, RiskBadge, StatusBadge } from '../components/CommonUI';
import { dashboardApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { formatDateTime, getApiError } from '../utils/formatters';

export function AdminDashboardPage() {
  const { refreshUnreadCount } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    refreshUnreadCount();
    dashboardApi
      .getAdminStats()
      .then(setStats)
      .catch((err) => setError(getApiError(err, 'Failed to load administrative statistics.')))
      .finally(() => setLoading(false));
  }, [refreshUnreadCount]);

  return (
    <AppLayout title="Administrator Dashboard">
      <div className="page-header">
        <div>
          <h1>Safety Command Overview</h1>
          <p className="page-subtitle">
            Real-time public hazard analytics, risk classification trends, and civic resolution metrics.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/admin/reports?riskLevel=CRITICAL" className="btn btn-outline btn-sm" style={{ color: 'var(--accent-red)', borderColor: '#FECACA' }}>
            <AlertTriangle size={15} />
            <span>High-Risk Queue</span>
          </Link>
          <Link to="/admin/reports" className="btn btn-primary btn-sm">
            <span>Manage All Reports</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading live municipal analytics..." />
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : (
        <>
          <StatsGrid stats={stats} />
          <DashboardCharts stats={stats} />

          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Latest Incoming Reports</div>
                <div className="card-subtitle">
                  {stats.totalUsers} registered accounts ({stats.activeCitizens} citizens) · {stats.assignedReports} assigned tickets
                </div>
              </div>
              <Link to="/admin/reports" className="btn btn-outline btn-sm">
                <span>Open Queue</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Report ID</th>
                    <th>Hazard &amp; Location</th>
                    <th>Reporter</th>
                    <th>Category</th>
                    <th>Risk Level</th>
                    <th>Status</th>
                    <th>Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentReports?.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <Link to={`/reports/${r.id}`} className="report-code">
                          {r.reportCode}
                        </Link>
                      </td>
                      <td>
                        <Link to={`/reports/${r.id}`} className="table-primary-text">
                          {r.title}
                        </Link>
                        <span className="table-sub-text">{r.location}</span>
                      </td>
                      <td>
                        <span className="table-primary-text" style={{ fontWeight: 500 }}>{r.reporterName}</span>
                        <span className="table-sub-text">{r.reporterEmail}</span>
                      </td>
                      <td>{r.categoryName}</td>
                      <td><RiskBadge level={r.riskLevel} score={r.riskScore} /></td>
                      <td><StatusBadge status={r.status} /></td>
                      <td className="table-sub-text">{formatDateTime(r.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </AppLayout>
  );
}
