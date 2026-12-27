import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, FilePlus2, FileSearch, Eye, RotateCcw } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { LoadingState, EmptyState, RiskBadge, StatusBadge } from '../components/CommonUI';
import { categoryApi, reportApi } from '../api/services';
import { STATUS_OPTIONS, RISK_OPTIONS, formatEnum, formatDateTime, getApiError } from '../utils/formatters';

export function MyReportsPage() {
  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ search: '', status: 'ALL', riskLevel: 'ALL', categoryId: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    categoryApi.getAll().then(setCategories).catch(() => {});
  }, []);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.status !== 'ALL') params.status = filters.status;
      if (filters.riskLevel !== 'ALL') params.riskLevel = filters.riskLevel;
      if (filters.categoryId) params.categoryId = Number(filters.categoryId);
      const data = await reportApi.getMyReports(params);
      setReports(data);
    } catch (err) {
      setError(getApiError(err, 'Unable to load your reports.'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const t = setTimeout(loadReports, 180);
    return () => clearTimeout(t);
  }, [loadReports]);

  const resetFilters = () =>
    setFilters({ search: '', status: 'ALL', riskLevel: 'ALL', categoryId: '' });

  return (
    <AppLayout title="My Hazard Reports">
      <div className="page-header">
        <div>
          <h1>My Reports</h1>
          <p className="page-subtitle">Track status updates, assigned departments, and risk scores for all your submissions.</p>
        </div>
        <Link to="/reports/new" className="btn btn-primary">
          <FilePlus2 size={16} />
          <span>Submit New Hazard</span>
        </Link>
      </div>

      <div className="card">
        <div className="filter-bar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by ID, title, or location..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>

          <select
            className="filter-select"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="ALL">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{formatEnum(s)}</option>
            ))}
          </select>

          <select
            className="filter-select"
            value={filters.riskLevel}
            onChange={(e) => setFilters({ ...filters, riskLevel: e.target.value })}
          >
            <option value="ALL">All Risk Levels</option>
            {RISK_OPTIONS.map((r) => (
              <option key={r} value={r}>{formatEnum(r)} Risk</option>
            ))}
          </select>

          <select
            className="filter-select"
            value={filters.categoryId}
            onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <button className="btn btn-ghost btn-sm" onClick={resetFilters} title="Reset filters">
            <RotateCcw size={15} />
            <span>Reset</span>
          </button>
        </div>

        {loading ? (
          <LoadingState message="Fetching your hazard reports..." />
        ) : error ? (
          <div style={{ padding: 20 }}>
            <div className="alert alert-error" style={{ marginBottom: 0 }}>{error}</div>
          </div>
        ) : reports.length === 0 ? (
          <EmptyState
            icon={FileSearch}
            title="No matching reports found"
            description="Try adjusting your search or filter criteria, or submit a new hazard report."
            action={
              <Link to="/reports/new" className="btn btn-primary btn-sm">
                <FilePlus2 size={15} />
                <span>Submit Hazard Report</span>
              </Link>
            }
          />
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Report</th>
                  <th>Hazard Details</th>
                  <th>Category</th>
                  <th>Risk Score</th>
                  <th>Status</th>
                  <th>Assigned Unit</th>
                  <th>Submitted</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <Link to={`/reports/${r.id}`} className="report-code">
                        {r.reportCode}
                      </Link>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                        {r.thumbnailUrl && (
                          <img src={r.thumbnailUrl} alt={r.title} className="table-thumb" />
                        )}
                        <div>
                          <Link to={`/reports/${r.id}`} className="table-primary-text">
                            {r.title}
                          </Link>
                          <span className="table-sub-text">{r.location}</span>
                        </div>
                      </div>
                    </td>
                    <td>{r.categoryName}</td>
                    <td>
                      <RiskBadge level={r.riskLevel} score={r.riskScore} />
                    </td>
                    <td>
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="table-sub-text">{r.assignedDepartment || 'Not assigned yet'}</td>
                    <td className="table-sub-text">{formatDateTime(r.createdAt)}</td>
                    <td>
                      <Link to={`/reports/${r.id}`} className="btn btn-outline btn-sm">
                        <Eye size={14} />
                        <span>View</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
