import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, AlertTriangle, CheckCircle2, Info, Building2, FileText } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { LoadingState, EmptyState } from '../components/CommonUI';
import { notificationApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDateTime, getApiError } from '../utils/formatters';

function getNotifMeta(type) {
  switch (type) {
    case 'HIGH_RISK_ALERT':
      return { icon: AlertTriangle, bg: '#FEE2E2', color: '#DC2626' };
    case 'REPORT_RESOLVED':
      return { icon: CheckCircle2, bg: '#DCFCE7', color: '#15803D' };
    case 'REPORT_ASSIGNED':
      return { icon: Building2, bg: '#FEF3C7', color: '#B45309' };
    case 'STATUS_UPDATED':
      return { icon: FileText, bg: '#DBEAFE', color: '#1D4ED8' };
    case 'REPORT_SUBMITTED':
      return { icon: Bell, bg: '#FFF7ED', color: '#EA580C' };
    default:
      return { icon: Info, bg: '#F1F5F9', color: '#475569' };
  }
}

export function NotificationsPage() {
  const { refreshUnreadCount } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const data = await notificationApi.getAll();
      setItems(data);
      await refreshUnreadCount();
    } catch (err) {
      setError(getApiError(err, 'Unable to load notifications.'));
    } finally {
      setLoading(false);
    }
  }, [refreshUnreadCount]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkRead = async (id) => {
    try {
      await notificationApi.markRead(id);
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
      await refreshUnreadCount();
    } catch (err) {
      showToast(getApiError(err), 'error');
    }
  };

  const handleMarkAll = async () => {
    try {
      await notificationApi.markAllRead();
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      await refreshUnreadCount();
      showToast('All notifications marked as read.', 'success');
    } catch (err) {
      showToast(getApiError(err), 'error');
    }
  };

  const unreadCount = items.filter((n) => !n.isRead).length;

  return (
    <AppLayout title="Notifications">
      <div className="page-header">
        <div>
          <h1>Notifications &amp; Alerts</h1>
          <p className="page-subtitle">
            {unreadCount > 0
              ? `You have ${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}.`
              : 'You are all caught up on hazard updates.'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button className="btn btn-outline btn-sm" onClick={handleMarkAll}>
            <CheckCheck size={16} />
            <span>Mark All Read</span>
          </button>
        )}
      </div>

      <div className="card">
        {loading ? (
          <LoadingState message="Loading notifications..." />
        ) : error ? (
          <div style={{ padding: 20 }}>
            <div className="alert alert-error" style={{ marginBottom: 0 }}>{error}</div>
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications yet"
            description="When your reports are verified, assigned, or resolved, updates will appear here automatically."
          />
        ) : (
          <div>
            {items.map((n) => {
              const meta = getNotifMeta(n.type);
              const Icon = meta.icon;
              return (
                <div className={`notif-item ${!n.isRead ? 'unread' : ''}`} key={n.id}>
                  <span className="notif-icon-wrap" style={{ background: meta.bg, color: meta.color }}>
                    <Icon size={18} />
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong style={{ color: 'var(--navy-900)', fontSize: 14 }}>{n.title}</strong>
                      {!n.isRead && (
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-orange)' }} />
                      )}
                    </div>
                    <p style={{ margin: '4px 0 6px', color: 'var(--slate-600)', fontSize: 13.5 }}>
                      {n.message}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 12, color: 'var(--slate-500)', flexWrap: 'wrap' }}>
                      <span>{formatDateTime(n.createdAt)}</span>
                      {n.reportId && (
                        <Link
                          to={`/reports/${n.reportId}`}
                          style={{ color: 'var(--accent-orange)', fontWeight: 600 }}
                        >
                          View Report {n.reportCode}
                        </Link>
                      )}
                      {!n.isRead && (
                        <button
                          onClick={() => handleMarkRead(n.id)}
                          style={{ background: 'none', border: 'none', color: 'var(--navy-700)', fontWeight: 600, cursor: 'pointer', padding: 0, fontSize: 12 }}
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
