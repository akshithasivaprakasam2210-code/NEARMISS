import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FilePlus2, ArrowRight, FileSearch } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { StatsGrid } from '../components/StatsGrid';
import { DashboardCharts } from '../components/DashboardCharts';
import { LoadingState, EmptyState, RiskBadge, StatusBadge } from '../components/CommonUI';
import { dashboardApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { formatDateTime, getApiError } from '../utils/formatters';

export function UserDashboardPage() {
  const { user, refreshUnreadCount } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    refreshUnreadCount();
    dashboardApi
      .getUserStats()
      .then(setStats)
      .catch((err) => setError(getApiError(err, 'Failed to load dashboard statistics.')))
      .finally(() => setLoading(false));
  }, [refreshUnreadCount]);

  return (
    <AppLayout title="Citizen Dashboard">
      <div className="page-header">
        <div>
          <h1>Welcome, {user?.fullName?.split(' ')[0] || 'Citizen'}</h1>
          <p className="page-subtitle">
            Monitor the risk ratings and resolution progress of hazards you have reported.
          </p>
        </div>
        <Link to="/reports/new" className="btn btn-primary">
          <FilePlus2 size={16} />
          <span>Submit New Hazard</span>
        </Link>
      </div>

      {loading ? (
        <LoadingState message="Loading your dashboard from database..." />
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : (
        <>
          <StatsGrid stats={stats} />
          <DashboardCharts stats={stats} />

          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Recent Submitted Reports</div>
                <div className="card-subtitle">Your 5 most recently logged public hazards</div>
              </div>
              <Link to="/reports/my" className="btn btn-outline btn-sm">
                <span>View All Reports</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {!stats?.recentReports?.length ? (
              <EmptyState
                icon={FileSearch}
                title="No hazard reports yet"
                description="Spotted an unsafe road, open junction box, or damaged drain? Submit your first report to alert municipal safety teams."
                action={
                  <Link to="/reports/new" className="btn btn-primary btn-sm">
                    <FilePlus2 size={15} />
                    <span>Report a Hazard</span>
                  </Link>
                }
              />
            ) : (
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Report ID</th>
                      <th>Hazard</th>
                      <th>Category</th>
                      <th>Risk Level</th>
                      <th>Status</th>
                      <th>Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentReports.map((r) => (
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
                        <td>{r.categoryName}</td>
                        <td>
                          <RiskBadge level={r.riskLevel} score={r.riskScore} />
                        </td>
                        <td>
                          <StatusBadge status={r.status} />
                        </td>
                        <td className="table-sub-text">{formatDateTime(r.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </AppLayout>
  );
}
