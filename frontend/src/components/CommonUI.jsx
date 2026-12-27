import React from 'react';
import { formatEnum } from '../utils/formatters';

export function RiskBadge({ level, score }) {
  const norm = String(level || 'LOW').toLowerCase();
  return (
    <span className={`badge risk-${norm}`}>
      <span className="badge-dot" />
      {formatEnum(level)} Risk{typeof score === 'number' ? ` · ${score}` : ''}
    </span>
  );
}

export function StatusBadge({ status }) {
  const norm = String(status || 'PENDING').toLowerCase();
  return (
    <span className={`badge status-${norm}`}>
      {formatEnum(status)}
    </span>
  );
}

export function RoleBadge({ role }) {
  const isAdmin = String(role).toUpperCase() === 'ADMIN';
  return (
    <span className={`badge ${isAdmin ? 'role-admin' : 'role-citizen'}`}>
      {isAdmin ? 'Administrator' : 'Citizen'}
    </span>
  );
}

export function LoadingState({ message = 'Loading data...' }) {
  return (
    <div className="state-box">
      <div className="spinner" />
      <p style={{ color: 'var(--slate-500)', margin: '4px 0 0', fontSize: 14 }}>{message}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="state-box">
      {Icon && (
        <div className="state-icon">
          <Icon size={24} />
        </div>
      )}
      <h3 style={{ fontSize: 16, fontWeight: 700 }}>{title}</h3>
      {description && (
        <p style={{ color: 'var(--slate-500)', maxWidth: 420, margin: 0, fontSize: 13.5 }}>
          {description}
        </p>
      )}
      {action && <div style={{ marginTop: 10 }}>{action}</div>}
    </div>
  );
}
