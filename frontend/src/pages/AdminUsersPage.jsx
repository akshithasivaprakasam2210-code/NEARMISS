import React, { useEffect, useState, useCallback } from 'react';
import { Search, Users as UsersIcon, ShieldCheck, UserX, UserCheck } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { LoadingState, EmptyState, RoleBadge } from '../components/CommonUI';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { adminApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate, getApiError, getInitials } from '../utils/formatters';

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toggleTarget, setToggleTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.getUsers(search.trim());
      setUsers(data);
    } catch (err) {
      setError(getApiError(err, 'Unable to load user directory.'));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(loadUsers, 180);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const handleToggleActive = async () => {
    if (!toggleTarget) return;
    setBusy(true);
    const nextActive = !toggleTarget.isActive;
    try {
      const updated = await adminApi.toggleUserStatus(toggleTarget.id, nextActive);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      showToast(
        `${updated.fullName} has been ${updated.isActive ? 'reactivated' : 'deactivated'}.`,
        'success'
      );
      setToggleTarget(null);
    } catch (err) {
      showToast(getApiError(err, 'Failed to update account status.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppLayout title="User Management">
      <div className="page-header">
        <div>
          <h1>User Directory</h1>
          <p className="page-subtitle">Review registered citizens and administrators, report counts, and account status.</p>
        </div>
      </div>

      <div className="card">
        <div className="filter-bar">
          <div className="search-box" style={{ maxWidth: 380 }}>
            <Search size={16} />
            <input
              type="text"
              placeholder="Search users by name, email, or department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span style={{ marginLeft: 'auto', fontSize: 13, fontWeight: 600, color: 'var(--slate-500)' }}>
            {users.length} account{users.length === 1 ? '' : 's'}
          </span>
        </div>

        {loading ? (
          <LoadingState message="Loading user accounts..." />
        ) : error ? (
          <div style={{ padding: 20 }}>
            <div className="alert alert-error" style={{ marginBottom: 0 }}>{error}</div>
          </div>
        ) : users.length === 0 ? (
          <EmptyState icon={UsersIcon} title="No users found" description="No accounts matched your search term." />
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Department / Contact</th>
                  <th>Reports</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <tr key={u.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                          <div className="avatar avatar-light" style={{ width: 34, height: 34, fontSize: 12 }}>
                            {getInitials(u.fullName)}
                          </div>
                          <div>
                            <div className="table-primary-text">
                              {u.fullName} {isSelf && <span style={{ fontSize: 11.5, color: 'var(--slate-500)' }}>(You)</span>}
                            </div>
                            <span className="table-sub-text">{u.email}</span>
                          </div>
                        </div>
                      </td>
                      <td><RoleBadge role={u.role} /></td>
                      <td>
                        <span className="table-primary-text" style={{ fontWeight: 500 }}>
                          {u.department || 'Public Citizen'}
                        </span>
                        <span className="table-sub-text">{u.phone || 'No phone provided'}</span>
                      </td>
                      <td>
                        <strong style={{ color: 'var(--navy-900)' }}>{u.reportCount ?? 0}</strong>
                      </td>
                      <td>
                        <span className={`badge ${u.isActive ? 'status-resolved' : 'status-rejected'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="table-sub-text">{formatDate(u.createdAt)}</td>
                      <td>
                        {isSelf ? (
                          <span style={{ fontSize: 12, color: 'var(--slate-400)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <ShieldCheck size={14} /> Current Admin
                          </span>
                        ) : (
                          <button
                            className={`btn btn-sm ${u.isActive ? 'btn-outline' : 'btn-primary'}`}
                            onClick={() => setToggleTarget(u)}
                          >
                            {u.isActive ? <UserX size={14} /> : <UserCheck size={14} />}
                            <span>{u.isActive ? 'Deactivate' : 'Activate'}</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        title={toggleTarget?.isActive ? 'Deactivate User Account' : 'Reactivate User Account'}
        message={
          toggleTarget?.isActive
            ? `Deactivate ${toggleTarget?.fullName}? They will not be able to sign in until reactivated.`
            : `Restore access for ${toggleTarget?.fullName}?`
        }
        confirmLabel={toggleTarget?.isActive ? 'Deactivate' : 'Reactivate'}
        variant={toggleTarget?.isActive ? 'danger' : 'primary'}
        loading={busy}
        onConfirm={handleToggleActive}
        onCancel={() => setToggleTarget(null)}
      />
    </AppLayout>
  );
}
