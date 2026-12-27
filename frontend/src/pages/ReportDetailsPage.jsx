import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  User,
  Building2,
  Trash2,
  ShieldCheck,
  History,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { LoadingState, RiskBadge, StatusBadge } from '../components/CommonUI';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { adminApi, reportApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  DEPARTMENTS,
  STATUS_OPTIONS,
  SEVERITY_OPTIONS,
  formatEnum,
  formatDateTime,
  formatDate,
  getApiError,
  getRiskColor,
} from '../utils/formatters';

export function ReportDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { showToast } = useToast();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lightboxUrl, setLightboxUrl] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [statusForm, setStatusForm] = useState({ status: 'UNDER_REVIEW', remarks: '', adminNotes: '' });
  const [assignForm, setAssignForm] = useState({
    departmentName: DEPARTMENTS[0],
    assignedToContact: '',
    priority: 'HIGH',
    targetResolutionDate: '',
    notes: '',
  });
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingAssign, setSavingAssign] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await reportApi.getById(id);
      setReport(data);
      setStatusForm({
        status: data.status,
        remarks: '',
        adminNotes: data.adminNotes || '',
      });
      setAssignForm((prev) => ({
        ...prev,
        departmentName: data.defaultDepartment || DEPARTMENTS[0],
        priority: data.riskLevel || 'MEDIUM',
      }));
    } catch (err) {
      setError(getApiError(err, 'Unable to load hazard report.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setSavingStatus(true);
    try {
      const updated = await adminApi.updateStatus(id, statusForm);
      setReport(updated);
      setStatusForm((prev) => ({ ...prev, remarks: '' }));
      showToast(`Report status updated to ${formatEnum(updated.status)}.`, 'success');
    } catch (err) {
      showToast(getApiError(err, 'Failed to update status.'), 'error');
    } finally {
      setSavingStatus(false);
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    setSavingAssign(true);
    try {
      const updated = await adminApi.assignReport(id, {
        ...assignForm,
        targetResolutionDate: assignForm.targetResolutionDate || null,
      });
      setReport(updated);
      setAssignForm((prev) => ({ ...prev, assignedToContact: '', notes: '' }));
      showToast(`Report assigned to ${assignForm.departmentName}.`, 'success');
    } catch (err) {
      showToast(getApiError(err, 'Failed to assign report.'), 'error');
    } finally {
      setSavingAssign(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await adminApi.deleteReport(id);
      showToast('Hazard report permanently deleted.', 'success');
      navigate('/admin/reports');
    } catch (err) {
      showToast(getApiError(err, 'Failed to delete report.'), 'error');
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const backLink = isAdmin ? '/admin/reports' : '/reports/my';

  return (
    <AppLayout title={report ? `Report ${report.reportCode}` : 'Report Details'}>
      <div style={{ marginBottom: 16 }}>
        <Link to={backLink} className="btn btn-ghost btn-sm" style={{ paddingLeft: 4 }}>
          <ArrowLeft size={16} />
          <span>Back to {isAdmin ? 'Report Management' : 'My Reports'}</span>
        </Link>
      </div>

      {loading ? (
        <LoadingState message="Loading hazard details..." />
      ) : error || !report ? (
        <div className="alert alert-error">{error || 'Report not found.'}</div>
      ) : (
        <>
          <div className="page-header">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
                <span className="report-code" style={{ fontSize: 13.5, background: '#E2E8F0', padding: '3px 9px', borderRadius: 6 }}>
                  {report.reportCode}
                </span>
                <RiskBadge level={report.riskLevel} score={report.riskScore} />
                <StatusBadge status={report.status} />
              </div>
              <h1>{report.title}</h1>
              <p className="page-subtitle">
                {report.categoryName} · Observed {formatDateTime(report.incidentDateTime)}
              </p>
            </div>
            {isAdmin && (
              <button className="btn btn-outline btn-sm" style={{ color: 'var(--accent-red)', borderColor: '#FECACA' }} onClick={() => setConfirmDelete(true)}>
                <Trash2 size={15} />
                <span>Delete Report</span>
              </button>
            )}
          </div>

          <div className="split-grid-65-35">
            {/* Left Main Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="card">
                <div className="card-header">
                  <div className="card-title">Hazard Overview</div>
                </div>
                <div className="card-body">
                  <p style={{ margin: '0 0 20px', color: 'var(--slate-700)', lineHeight: 1.68, whiteSpace: 'pre-line' }}>
                    {report.description}
                  </p>

                  <div className="form-grid" style={{ gap: 14, padding: 16, background: '#F8FAFC', borderRadius: 10, border: '1px solid var(--slate-100)' }}>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <MapPin size={18} color="#EA580C" style={{ flexShrink: 0, marginTop: 2 }} />
                      <div>
                        <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--slate-500)', textTransform: 'uppercase' }}>Location</div>
                        <div style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{report.location}</div>
                        {(report.latitude != null || report.longitude != null) && (
                          <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>
                            GPS: {report.latitude}, {report.longitude}
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 10 }}>
                      <Calendar size={18} color="#1D4ED8" style={{ flexShrink: 0, marginTop: 2 }} />
                      <div>
                        <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--slate-500)', textTransform: 'uppercase' }}>Timeline</div>
                        <div style={{ fontWeight: 600, color: 'var(--navy-900)' }}>
                          Submitted {formatDateTime(report.createdAt)}
                        </div>
                        {report.resolvedAt && (
                          <div style={{ fontSize: 12, color: 'var(--accent-green)' }}>
                            Resolved {formatDateTime(report.resolvedAt)}
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 10 }}>
                      <User size={18} color="#475569" style={{ flexShrink: 0, marginTop: 2 }} />
                      <div>
                        <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--slate-500)', textTransform: 'uppercase' }}>Reported By</div>
                        <div style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{report.reporterName}</div>
                        <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>{report.reporterEmail}</div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 10 }}>
                      <Building2 size={18} color="#0F766E" style={{ flexShrink: 0, marginTop: 2 }} />
                      <div>
                        <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--slate-500)', textTransform: 'uppercase' }}>Default Department</div>
                        <div style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{report.defaultDepartment}</div>
                      </div>
                    </div>
                  </div>

                  {report.adminNotes && (
                    <div className="alert alert-info" style={{ marginTop: 18, marginBottom: 0 }}>
                      <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                      <div>
                        <strong>Administrator Notes:</strong> {report.adminNotes}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Risk Breakdown Card */}
              <div className="card">
                <div className="card-header">
                  <div>
                    <div className="card-title">Risk Assessment Breakdown</div>
                    <div className="card-subtitle">Transparent rule-based evaluation stored in MySQL</div>
                  </div>
                  <RiskBadge level={report.riskLevel} score={report.riskScore} />
                </div>
                <div className="card-body">
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12, marginBottom: 14 }}>
                    <div style={{ padding: 12, background: '#F8FAFC', borderRadius: 8 }}>
                      <div style={{ fontSize: 11.5, color: 'var(--slate-500)', fontWeight: 600 }}>Severity</div>
                      <div style={{ fontWeight: 700, marginTop: 3 }}>{formatEnum(report.severity)}</div>
                    </div>
                    <div style={{ padding: 12, background: '#F8FAFC', borderRadius: 8 }}>
                      <div style={{ fontSize: 11.5, color: 'var(--slate-500)', fontWeight: 600 }}>Potential Impact</div>
                      <div style={{ fontWeight: 700, marginTop: 3 }}>{formatEnum(report.potentialImpact)}</div>
                    </div>
                    <div style={{ padding: 12, background: '#F8FAFC', borderRadius: 8 }}>
                      <div style={{ fontSize: 11.5, color: 'var(--slate-500)', fontWeight: 600 }}>Exposure Level</div>
                      <div style={{ fontWeight: 700, marginTop: 3 }}>{formatEnum(report.exposureLevel)}</div>
                    </div>
                    <div style={{ padding: 12, background: '#F8FAFC', borderRadius: 8 }}>
                      <div style={{ fontSize: 11.5, color: 'var(--slate-500)', fontWeight: 600 }}>Total Score</div>
                      <div style={{ fontWeight: 800, marginTop: 3, color: getRiskColor(report.riskLevel) }}>
                        {report.riskScore} / 100
                      </div>
                    </div>
                  </div>
                  <div className="risk-bar-track" style={{ background: '#E2E8F0', margin: '8px 0 10px' }}>
                    <div
                      className="risk-bar-fill"
                      style={{ width: `${report.riskScore}%`, background: getRiskColor(report.riskLevel) }}
                    />
                  </div>
                  {report.riskBreakdown && (
                    <div style={{ fontSize: 12.5, color: 'var(--slate-500)' }}>{report.riskBreakdown}</div>
                  )}
                </div>
              </div>

              {/* Uploaded Photos */}
              <div className="card">
                <div className="card-header">
                  <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <ImageIcon size={17} />
                    <span>Photographic Evidence ({report.images?.length || 0})</span>
                  </div>
                </div>
                <div className="card-body">
                  {!report.images?.length ? (
                    <p style={{ color: 'var(--slate-500)', margin: 0, fontSize: 13.5 }}>
                      No photographs were attached to this hazard report.
                    </p>
                  ) : (
                    <div className="gallery-grid">
                      {report.images.map((img) => (
                        <div className="gallery-item" key={img.id} onClick={() => setLightboxUrl(img.url)}>
                          <img src={img.url} alt={img.originalName} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Status History */}
              <div className="card">
                <div className="card-header">
                  <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <History size={17} />
                    <span>Status History</span>
                  </div>
                </div>
                <div className="card-body">
                  <div className="timeline">
                    {report.statusHistory?.map((h) => (
                      <div className="timeline-item" key={h.id}>
                        <span className={`timeline-dot ${String(h.newStatus).toLowerCase()}`} />
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <StatusBadge status={h.newStatus} />
                          {h.previousStatus && (
                            <span style={{ fontSize: 12, color: 'var(--slate-500)' }}>
                              from {formatEnum(h.previousStatus)}
                            </span>
                          )}
                        </div>
                        {h.remarks && (
                          <div style={{ fontSize: 13.5, color: 'var(--slate-700)', marginTop: 4 }}>
                            {h.remarks}
                          </div>
                        )}
                        <div className="timeline-meta">
                          {h.changedByName} ({formatEnum(h.changedByRole)}) · {formatDateTime(h.changedAt)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Sidebar Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Department Assignments */}
              <div className="card">
                <div className="card-header">
                  <div className="card-title">Department Assignments</div>
                </div>
                <div className="card-body">
                  {!report.assignments?.length ? (
                    <p style={{ color: 'var(--slate-500)', margin: 0, fontSize: 13.5 }}>
                      This hazard has not yet been assigned to a responding department.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {report.assignments.map((a) => (
                        <div key={a.id} style={{ padding: 13, background: '#F8FAFC', borderRadius: 8, border: '1px solid var(--slate-200)' }}>
                          <div style={{ fontWeight: 700, color: 'var(--navy-900)', fontSize: 14 }}>
                            {a.departmentName}
                          </div>
                          {a.assignedToContact && (
                            <div style={{ fontSize: 12.5, color: 'var(--slate-600)', marginTop: 3 }}>
                              Point of Contact: {a.assignedToContact}
                            </div>
                          )}
                          <div style={{ fontSize: 12, color: 'var(--slate-500)', marginTop: 6 }}>
                            Priority: <strong>{formatEnum(a.priority)}</strong>
                            {a.targetResolutionDate && ` · Target: ${formatDate(a.targetResolutionDate)}`}
                          </div>
                          {a.notes && (
                            <div style={{ fontSize: 12.5, color: 'var(--slate-600)', marginTop: 6 }}>
                              {a.notes}
                            </div>
                          )}
                          <div style={{ fontSize: 11.5, color: 'var(--slate-400)', marginTop: 6 }}>
                            Assigned by {a.assignedByName} on {formatDateTime(a.assignedAt)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Admin Controls */}
              {isAdmin && (
                <>
                  <div className="card">
                    <div className="card-header">
                      <div className="card-title">Update Report Status</div>
                    </div>
                    <div className="card-body">
                      <form onSubmit={handleStatusUpdate}>
                        <div className="form-group" style={{ marginBottom: 12 }}>
                          <label className="form-label" htmlFor="adm-status">New Status</label>
                          <select
                            id="adm-status"
                            className="form-select"
                            value={statusForm.status}
                            onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}
                          >
                            {STATUS_OPTIONS.map((s) => (
                              <option key={s} value={s}>{formatEnum(s)}</option>
                            ))}
                          </select>
                        </div>

                        <div className="form-group" style={{ marginBottom: 12 }}>
                          <label className="form-label" htmlFor="adm-remarks">Status Update Remarks</label>
                          <textarea
                            id="adm-remarks"
                            className="form-textarea"
                            style={{ minHeight: 74 }}
                            placeholder="Explain this status change (sent to reporter)..."
                            value={statusForm.remarks}
                            onChange={(e) => setStatusForm({ ...statusForm, remarks: e.target.value })}
                          />
                        </div>

                        <div className="form-group" style={{ marginBottom: 14 }}>
                          <label className="form-label" htmlFor="adm-notes">Public Administrator Notes</label>
                          <textarea
                            id="adm-notes"
                            className="form-textarea"
                            style={{ minHeight: 68 }}
                            placeholder="Optional field verification summary..."
                            value={statusForm.adminNotes}
                            onChange={(e) => setStatusForm({ ...statusForm, adminNotes: e.target.value })}
                          />
                        </div>

                        <button type="submit" className="btn btn-navy" style={{ width: '100%' }} disabled={savingStatus}>
                          {savingStatus ? 'Updating...' : 'Save Status Update'}
                        </button>
                      </form>
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header">
                      <div className="card-title">Assign to Department</div>
                    </div>
                    <div className="card-body">
                      <form onSubmit={handleAssign}>
                        <div className="form-group" style={{ marginBottom: 12 }}>
                          <label className="form-label" htmlFor="adm-dept">Department</label>
                          <select
                            id="adm-dept"
                            className="form-select"
                            value={assignForm.departmentName}
                            onChange={(e) => setAssignForm({ ...assignForm, departmentName: e.target.value })}
                          >
                            {DEPARTMENTS.map((d) => (
                              <option key={d} value={d}>{d}</option>
                            ))}
                          </select>
                        </div>

                        <div className="form-group" style={{ marginBottom: 12 }}>
                          <label className="form-label" htmlFor="adm-contact">Officer / Team Contact</label>
                          <input
                            id="adm-contact"
                            type="text"
                            className="form-input"
                            placeholder="e.g., Electrical Crew Zone B"
                            value={assignForm.assignedToContact}
                            onChange={(e) => setAssignForm({ ...assignForm, assignedToContact: e.target.value })}
                          />
                        </div>

                        <div className="form-grid" style={{ gap: 10, marginBottom: 12 }}>
                          <div className="form-group">
                            <label className="form-label" htmlFor="adm-priority">Priority</label>
                            <select
                              id="adm-priority"
                              className="form-select"
                              value={assignForm.priority}
                              onChange={(e) => setAssignForm({ ...assignForm, priority: e.target.value })}
                            >
                              {SEVERITY_OPTIONS.map((p) => (
                                <option key={p} value={p}>{formatEnum(p)}</option>
                              ))}
                            </select>
                          </div>

                          <div className="form-group">
                            <label className="form-label" htmlFor="adm-target">Target Date</label>
                            <input
                              id="adm-target"
                              type="date"
                              className="form-input"
                              value={assignForm.targetResolutionDate}
                              onChange={(e) => setAssignForm({ ...assignForm, targetResolutionDate: e.target.value })}
                            />
                          </div>
                        </div>

                        <div className="form-group" style={{ marginBottom: 14 }}>
                          <label className="form-label" htmlFor="adm-assign-notes">Dispatch Notes</label>
                          <textarea
                            id="adm-assign-notes"
                            className="form-textarea"
                            style={{ minHeight: 68 }}
                            placeholder="Instructions for responding unit..."
                            value={assignForm.notes}
                            onChange={(e) => setAssignForm({ ...assignForm, notes: e.target.value })}
                          />
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={savingAssign}>
                          {savingAssign ? 'Assigning...' : 'Assign Department'}
                        </button>
                      </form>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}

      {/* Lightbox Modal */}
      {lightboxUrl && (
        <div className="modal-backdrop" onClick={() => setLightboxUrl(null)}>
          <div style={{ position: 'relative', maxWidth: '90vw', maxHeight: '90vh' }} onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setLightboxUrl(null)}
              aria-label="Close image preview"
              style={{
                position: 'absolute',
                top: -14,
                right: -14,
                width: 34,
                height: 34,
                borderRadius: '50%',
                border: 'none',
                background: '#FFFFFF',
                color: '#0B172A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-md)',
              }}
            >
              <X size={18} />
            </button>
            <img
              src={lightboxUrl}
              alt="Hazard evidence"
              style={{ maxWidth: '88vw', maxHeight: '85vh', borderRadius: 10, display: 'block' }}
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Hazard Report"
        message={`Are you sure you want to permanently delete ${report?.reportCode}? This will also remove associated images, assignments, and status history.`}
        confirmLabel="Delete Permanently"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </AppLayout>
  );
}
