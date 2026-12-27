import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, X, Gauge, Send, MapPin } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { RiskBadge } from '../components/CommonUI';
import { categoryApi, reportApi } from '../api/services';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import {
  SEVERITY_OPTIONS,
  IMPACT_OPTIONS,
  EXPOSURE_OPTIONS,
  formatEnum,
  getApiError,
  getRiskColor,
} from '../utils/formatters';

function currentDateTimeLocal() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 16);
}

export function SubmitReportPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { refreshUnreadCount } = useAuth();
  const fileInputRef = useRef(null);

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    categoryId: '',
    location: '',
    latitude: '',
    longitude: '',
    severity: 'MEDIUM',
    potentialImpact: 'MODERATE',
    exposureLevel: 'MEDIUM',
    incidentDateTime: currentDateTimeLocal(),
  });
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [riskPreview, setRiskPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    categoryApi.getAll().then((list) => {
      setCategories(list);
      if (list.length > 0) {
        setForm((prev) => ({ ...prev, categoryId: String(list[0].id) }));
      }
    });
  }, []);

  // Live preview of backend rule-based risk score
  useEffect(() => {
    if (!form.categoryId) return;
    let active = true;
    reportApi
      .previewRisk({
        categoryId: Number(form.categoryId),
        severity: form.severity,
        potentialImpact: form.potentialImpact,
        exposureLevel: form.exposureLevel,
      })
      .then((res) => {
        if (active) setRiskPreview(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [form.categoryId, form.severity, form.potentialImpact, form.exposureLevel]);

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []);
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    const valid = [];

    for (const file of selected) {
      if (!allowed.includes(file.type)) {
        showToast(`${file.name} skipped: only JPEG, PNG, or WebP allowed.`, 'error');
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        showToast(`${file.name} skipped: exceeds 5 MB limit.`, 'error');
        continue;
      }
      valid.push(file);
    }

    const combined = [...files, ...valid].slice(0, 5);
    setFiles(combined);
    setPreviews(combined.map((f) => ({ name: f.name, url: URL.createObjectURL(f) })));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = (idx) => {
    URL.revokeObjectURL(previews[idx]?.url);
    const nextFiles = files.filter((_, i) => i !== idx);
    setFiles(nextFiles);
    setPreviews(previews.filter((_, i) => i !== idx));
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser.', 'error');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        }));
        showToast('GPS coordinates captured.', 'success');
      },
      () => showToast('Unable to retrieve location permission.', 'error')
    );
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim() || form.title.trim().length < 5) {
      next.title = 'Title must be at least 5 characters.';
    }
    if (!form.description.trim() || form.description.trim().length < 15) {
      next.description = 'Please provide a clear description (at least 15 characters).';
    }
    if (!form.categoryId) {
      next.categoryId = 'Select a hazard category.';
    }
    if (!form.location.trim() || form.location.trim().length < 3) {
      next.location = 'Enter the hazard location or landmark.';
    }
    if (form.latitude && (Number(form.latitude) < -90 || Number(form.latitude) > 90 || Number.isNaN(Number(form.latitude)))) {
      next.latitude = 'Latitude must be between -90 and 90.';
    }
    if (form.longitude && (Number(form.longitude) < -180 || Number(form.longitude) > 180 || Number.isNaN(Number(form.longitude)))) {
      next.longitude = 'Longitude must be between -180 and 180.';
    }
    if (!form.incidentDateTime) {
      next.incidentDateTime = 'Date and time is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        categoryId: Number(form.categoryId),
        location: form.location.trim(),
        latitude: form.latitude ? Number(form.latitude) : null,
        longitude: form.longitude ? Number(form.longitude) : null,
        severity: form.severity,
        potentialImpact: form.potentialImpact,
        exposureLevel: form.exposureLevel,
        incidentDateTime: form.incidentDateTime.length === 16
          ? `${form.incidentDateTime}:00`
          : form.incidentDateTime,
      };

      const created = await reportApi.createMultipart(payload, files);
      await refreshUnreadCount();
      showToast(`Report ${created.reportCode} submitted (${created.riskLevel} Risk).`, 'success');
      navigate(`/reports/${created.id}`);
    } catch (err) {
      setServerError(getApiError(err, 'Failed to submit hazard report.'));
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCat = categories.find((c) => String(c.id) === String(form.categoryId));

  return (
    <AppLayout title="Submit Hazard Report">
      <div className="page-header">
        <div>
          <h1>Report a Public Hazard</h1>
          <p className="page-subtitle">
            Provide accurate details so administrators can evaluate risk and dispatch the right team quickly.
          </p>
        </div>
      </div>

      <div className="split-grid-65-35">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Hazard Observation Form</div>
              <div className="card-subtitle">All fields marked with * are required</div>
            </div>
          </div>

          <div className="card-body">
            {serverError && (
              <div className="alert alert-error" role="alert">
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-grid">
                <div className="form-group full-span">
                  <label className="form-label" htmlFor="rpt-title">
                    Report Title <span className="req">*</span>
                  </label>
                  <input
                    id="rpt-title"
                    type="text"
                    className={`form-input ${errors.title ? 'invalid' : ''}`}
                    placeholder="e.g., Exposed electrical junction box near main bus shelter"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                  {errors.title && <span className="form-error">{errors.title}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="rpt-category">
                    Hazard Category <span className="req">*</span>
                  </label>
                  <select
                    id="rpt-category"
                    className={`form-select ${errors.categoryId ? 'invalid' : ''}`}
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  {selectedCat && (
                    <span className="form-hint">Default unit: {selectedCat.defaultDepartment}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="rpt-datetime">
                    Date &amp; Time Observed <span className="req">*</span>
                  </label>
                  <input
                    id="rpt-datetime"
                    type="datetime-local"
                    className={`form-input ${errors.incidentDateTime ? 'invalid' : ''}`}
                    value={form.incidentDateTime}
                    onChange={(e) => setForm({ ...form, incidentDateTime: e.target.value })}
                  />
                  {errors.incidentDateTime && (
                    <span className="form-error">{errors.incidentDateTime}</span>
                  )}
                </div>

                <div className="form-group full-span">
                  <label className="form-label" htmlFor="rpt-desc">
                    Detailed Description <span className="req">*</span>
                  </label>
                  <textarea
                    id="rpt-desc"
                    className={`form-textarea ${errors.description ? 'invalid' : ''}`}
                    placeholder="Describe the exact condition, potential danger to pedestrians or vehicles, and any immediate warning signs..."
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                  {errors.description && <span className="form-error">{errors.description}</span>}
                </div>

                <div className="form-group full-span">
                  <label className="form-label" htmlFor="rpt-location">
                    Hazard Location / Landmark <span className="req">*</span>
                  </label>
                  <input
                    id="rpt-location"
                    type="text"
                    className={`form-input ${errors.location ? 'invalid' : ''}`}
                    placeholder="Street name, intersection, ward, or nearby landmark"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  />
                  {errors.location && <span className="form-error">{errors.location}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="rpt-lat">Latitude (optional)</label>
                  <input
                    id="rpt-lat"
                    type="text"
                    className={`form-input ${errors.latitude ? 'invalid' : ''}`}
                    placeholder="e.g., 12.971599"
                    value={form.latitude}
                    onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                  />
                  {errors.latitude && <span className="form-error">{errors.latitude}</span>}
                </div>

                <div className="form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="form-label" htmlFor="rpt-lng">Longitude (optional)</label>
                    <button
                      type="button"
                      onClick={handleUseLocation}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--accent-orange)',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: 0,
                      }}
                    >
                      <MapPin size={13} /> Use my GPS
                    </button>
                  </div>
                  <input
                    id="rpt-lng"
                    type="text"
                    className={`form-input ${errors.longitude ? 'invalid' : ''}`}
                    placeholder="e.g., 77.594563"
                    value={form.longitude}
                    onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                  />
                  {errors.longitude && <span className="form-error">{errors.longitude}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="rpt-severity">
                    Reported Severity <span className="req">*</span>
                  </label>
                  <select
                    id="rpt-severity"
                    className="form-select"
                    value={form.severity}
                    onChange={(e) => setForm({ ...form, severity: e.target.value })}
                  >
                    {SEVERITY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{formatEnum(opt)}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="rpt-impact">Potential Impact</label>
                  <select
                    id="rpt-impact"
                    className="form-select"
                    value={form.potentialImpact}
                    onChange={(e) => setForm({ ...form, potentialImpact: e.target.value })}
                  >
                    {IMPACT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{formatEnum(opt)}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group full-span">
                  <label className="form-label" htmlFor="rpt-exposure">
                    Public Exposure / Traffic Level
                  </label>
                  <select
                    id="rpt-exposure"
                    className="form-select"
                    value={form.exposureLevel}
                    onChange={(e) => setForm({ ...form, exposureLevel: e.target.value })}
                  >
                    {EXPOSURE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {formatEnum(opt)}{opt === 'VERY_HIGH' ? ' (School, transit hub, arterial road)' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group full-span">
                  <label className="form-label">Hazard Photographs (optional, up to 5)</label>
                  <div
                    className="upload-zone"
                    onClick={() => fileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
                  >
                    <UploadCloud size={28} color="#EA580C" style={{ marginBottom: 6 }} />
                    <div style={{ fontWeight: 600, color: 'var(--navy-900)', fontSize: 14 }}>
                      Click to upload hazard photos
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--slate-500)', marginTop: 3 }}>
                      JPEG, PNG, or WebP · Max 5 MB per image · Verified server-side
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      hidden
                      onChange={handleFileChange}
                    />
                  </div>

                  {previews.length > 0 && (
                    <div className="upload-previews">
                      {previews.map((p, idx) => (
                        <div className="upload-preview-item" key={p.url}>
                          <img src={p.url} alt={p.name} />
                          <button
                            type="button"
                            className="upload-remove-btn"
                            onClick={() => removeFile(idx)}
                            aria-label={`Remove ${p.name}`}
                          >
                            <X size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => navigate(-1)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button type="submit" id="submit-report-btn" className="btn btn-primary" disabled={submitting}>
                  <Send size={15} />
                  <span>{submitting ? 'Submitting...' : 'Submit Hazard Report'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Live Rule-Based Risk Preview */}
        <aside className="risk-meter-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#FDBA74', fontSize: 12, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase' }}>
            <Gauge size={16} />
            <span>Live Risk Evaluation</span>
          </div>

          {riskPreview ? (
            <>
              <div className="risk-score-display">
                <span className="risk-score-big" style={{ color: getRiskColor(riskPreview.riskLevel) }}>
                  {riskPreview.score}
                </span>
                <span style={{ color: '#94A3B8', fontSize: 16 }}>/ 100</span>
              </div>

              <div style={{ marginBottom: 4 }}>
                <RiskBadge level={riskPreview.riskLevel} />
              </div>

              <div className="risk-bar-track">
                <div
                  className="risk-bar-fill"
                  style={{
                    width: `${riskPreview.score}%`,
                    background: getRiskColor(riskPreview.riskLevel),
                  }}
                />
              </div>

              <div>
                <div className="risk-factor-row">
                  <span>Category Base Weight</span>
                  <strong>{riskPreview.categoryScore} / 30</strong>
                </div>
                <div className="risk-factor-row">
                  <span>Reported Severity</span>
                  <strong>{riskPreview.severityScore} / 35</strong>
                </div>
                <div className="risk-factor-row">
                  <span>Potential Impact</span>
                  <strong>{riskPreview.impactScore} / 20</strong>
                </div>
                <div className="risk-factor-row">
                  <span>Exposure / Traffic</span>
                  <strong>{riskPreview.exposureScore} / 15</strong>
                </div>
              </div>

              <p style={{ fontSize: 12, color: '#94A3B8', marginTop: 16, lineHeight: 1.55, marginBottom: 0 }}>
                Calculated dynamically by the backend rule-based scoring engine. Thresholds: Low
                (0–34), Medium (35–59), High (60–79), Critical (80–100).
              </p>
            </>
          ) : (
            <p style={{ color: '#94A3B8', fontSize: 13, marginTop: 14 }}>
              Select a hazard category and severity to preview the automated risk score.
            </p>
          )}
        </aside>
      </div>
    </AppLayout>
  );
}
