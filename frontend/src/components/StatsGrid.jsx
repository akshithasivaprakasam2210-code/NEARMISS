import React from 'react';
import {
  FileText,
  Clock,
  BadgeCheck,
  Wrench,
  CheckCircle2,
  AlertOctagon,
} from 'lucide-react';

export function StatsGrid({ stats }) {
  const cards = [
    {
      label: 'Total Reports',
      value: stats?.totalReports ?? 0,
      foot: 'All logged hazards',
      icon: FileText,
      bg: '#EFF6FF',
      color: '#1D4ED8',
    },
    {
      label: 'Pending Reports',
      value: stats?.pendingReports ?? 0,
      foot: 'Awaiting review',
      icon: Clock,
      bg: '#F1F5F9',
      color: '#475569',
    },
    {
      label: 'Verified Reports',
      value: stats?.verifiedReports ?? 0,
      foot: 'Confirmed hazards',
      icon: BadgeCheck,
      bg: '#E0E7FF',
      color: '#3730A3',
    },
    {
      label: 'In Progress',
      value: stats?.inProgressReports ?? 0,
      foot: 'Active field work',
      icon: Wrench,
      bg: '#FFF7ED',
      color: '#C2410C',
    },
    {
      label: 'Resolved Reports',
      value: stats?.resolvedReports ?? 0,
      foot: `${stats?.resolutionRate ?? 0}% resolution rate`,
      icon: CheckCircle2,
      bg: '#F0FDF4',
      color: '#15803D',
    },
    {
      label: 'Critical Risk',
      value: stats?.criticalRiskReports ?? 0,
      foot: `${stats?.highRiskReports ?? 0} high risk`,
      icon: AlertOctagon,
      bg: '#FEF2F2',
      color: '#DC2626',
    },
  ];

  return (
    <div className="stats-grid">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div className="stat-card" key={c.label}>
            <div className="stat-card-top">
              <span className="stat-label">{c.label}</span>
              <span className="stat-icon" style={{ background: c.bg, color: c.color }}>
                <Icon size={18} />
              </span>
            </div>
            <div className="stat-value">{c.value}</div>
            <div className="stat-foot">{c.foot}</div>
          </div>
        );
      })}
    </div>
  );
}
