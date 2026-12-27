import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Eye, Trash2, RotateCcw, ClipboardList } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { LoadingState, EmptyState, RiskBadge, StatusBadge } from '../components/CommonUI';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { adminApi, categoryApi } from '../api/services';
import { useToast } from '../context/ToastContext';
import { STATUS_OPTIONS, RISK_OPTIONS, formatEnum, formatDateTime, getApiError } from '../utils/formatters';

export function AdminReportsPage() {
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    status: searchParams.get('status') || 'ALL',
    riskLevel: searchParams.get('riskLevel') || 'ALL',
    categoryId: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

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
      const data = await adminApi.getReports(params);
      setReports(data);
    } catch (err) {
      setError(getApiError(err, 'Unable to load reports.'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const t = setTimeout(loadReports, 180);
    return () => clearTimeout(t);
  }, [loadReports]);

  const handleQuickStatus = async (reportId, nextStatus) => {
    try {
      await adminApi.updateStatus(reportId, {
        status: nextStatus,
        remarks: `Status updated to ${formatEnum(nextStatus)} via admin queue.`,
      });
      setReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status: nextStatus } : r))
      );
      showToast(`Updated report status to ${formatEnum(nextStatus)}.`, 'success');
    } catch (err) {
      showToast(getApiError(err, 'Failed to update status.'), 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteReport(deleteTarget.id);
      setReports((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      showToast(`Report ${deleteTarget.reportCode} deleted.`, 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(getApiError(err, 'Failed to delete report.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppLayout title="Report Management">
      <div className="page-header">
        <div>
          <h1>All Hazard Reports</h1>
          <p className="page-subtitle">
            Verify submissions, triage high-risk hazards, update statuses, and assign departments.
          </p>
        </div>
        <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--slate-600)' }}>
          {reports.length} matching report{reports.length === 1 ? '' : 's'}
        </div>
      </div>

      <div className="card">
        <div className="filter-bar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search ID, title, location, description..."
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

          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setFilters({ search: '', status: 'ALL', riskLevel: 'ALL', categoryId: '' })}
          >
            <RotateCcw size={15} />
            <span>Reset</span>
          </button>
        </div>

        {loading ? (
          <LoadingState message="Loading hazard reports..." />
        ) : error ? (
          <div style={{ padding: 20 }}>
            <div className="alert alert-error" style={{ marginBottom: 0 }}>{error}</div>
          </div>
        ) : reports.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No reports match these filters"
            description="Adjust the search text, status, or risk level filters to view other submissions."
          />
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Hazard &amp; Location</th>
                  <th>Reporter</th>
                  <th>Risk</th>
                  <th>Status</th>
                  <th>Department</th>
                  <th>Date</th>
                  <th>Actions</th>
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
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {r.thumbnailUrl && (
                          <img src={r.thumbnailUrl} alt={r.title} className="table-thumb" />
                        )}
                        <div>
                          <Link to={`/reports/${r.id}`} className="table-primary-text">
                            {r.title}
                          </Link>
                          <span className="table-sub-text">
                            {r.categoryName} · {r.location}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="table-primary-text" style={{ fontWeight: 500 }}>{r.reporterName}</span>
                      <span className="table-sub-text">{r.reporterEmail}</span>
                    </td>
                    <td><RiskBadge level={r.riskLevel} score={r.riskScore} /></td>
                    <td>
                      <select
                        className="filter-select"
                        style={{ minWidth: 132, padding: '6px 8px', fontSize: 12.5, fontWeight: 600 }}
                        value={r.status}
                        aria-label={`Change status for ${r.reportCode}`}
                        onChange={(e) => handleQuickStatus(r.id, e.target.value)}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>{formatEnum(s)}</option>
                        ))}
                      </select>
                    </td>
                    <td className="table-sub-text">{r.assignedDepartment || 'Unassigned'}</td>
                    <td className="table-sub-text">{formatDateTime(r.createdAt)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Link to={`/reports/${r.id}`} className="btn btn-outline btn-sm" title="Inspect & Assign">
                          <Eye size={14} />
                          <span>Manage</span>
                        </Link>
                        <button
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--accent-red)', padding: '6px 8px' }}
                          title="Delete report"
                          onClick={() => setDeleteTarget(r)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Hazard Report"
        message={`Permanently delete ${deleteTarget?.reportCode} ("${deleteTarget?.title}")? This action cannot be undone.`}
        confirmLabel="Delete Report"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppLayout>
  );
}
