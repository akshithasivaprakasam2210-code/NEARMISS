import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { RoleBadge } from '../components/CommonUI';
import { authApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDateTime, getApiError, getInitials } from '../utils/formatters';

export function ProfilePage() {
  const { user, updateUserState } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    setSaving(true);
    try {
      const updated = await authApi.updateProfile({
        fullName: form.fullName.trim(),
        phone: form.phone.trim() || null,
      });
      updateUserState(updated);
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      setError(getApiError(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout title="My Profile">
      <div className="page-header">
        <div>
          <h1>Account Profile</h1>
          <p className="page-subtitle">Manage your contact information and view account status.</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 680 }}>
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div className="avatar avatar-light" style={{ width: 52, height: 52, fontSize: 18 }}>
              {getInitials(user?.fullName)}
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--navy-900)' }}>{user?.fullName}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                <RoleBadge role={user?.role} />
                {user?.department && (
                  <span style={{ fontSize: 12.5, color: 'var(--slate-500)' }}>{user.department}</span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="card-body">
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSave}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="prof-name">Full Name</label>
                <input
                  id="prof-name"
                  type="text"
                  className="form-input"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prof-phone">Phone Number</label>
                <input
                  id="prof-phone"
                  type="tel"
                  className="form-input"
                  placeholder="+91-98000-00000"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input type="email" className="form-input" value={user?.email || ''} disabled style={{ background: '#F8FAFC' }} />
              </div>

              <div className="form-group">
                <label className="form-label">Member Since</label>
                <input type="text" className="form-input" value={formatDateTime(user?.createdAt)} disabled style={{ background: '#F8FAFC' }} />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 22 }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={15} />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
