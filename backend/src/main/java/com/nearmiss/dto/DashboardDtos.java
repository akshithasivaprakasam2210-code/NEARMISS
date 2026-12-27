package com.nearmiss.dto;

import java.util.List;

public class DashboardDtos {

    public record LabelCount(String label, long count) {}

    public record MonthlyStat(String month, long total, long resolved) {}

    public record DashboardStatsDto(
            long totalReports,
            long pendingReports,
            long underReviewReports,
            long verifiedReports,
            long assignedReports,
            long inProgressReports,
            long resolvedReports,
            long rejectedReports,
            long criticalRiskReports,
            long highRiskReports,
            long totalUsers,
            long activeCitizens,
            long resolutionRate,
            List<LabelCount> categoryDistribution,
            List<MonthlyStat> monthlyStats,
            List<LabelCount> riskDistribution,
            List<LabelCount> resolutionStats,
            List<ReportDtos.ReportSummaryDto> recentReports
    ) {}

    public record PublicSummaryDto(
            long totalReports,
            long resolvedReports,
            long activeHighRisk,
            long categoryCount
    ) {}

    public record NotificationDto(
            Long id,
            Long reportId,
            String reportCode,
            String title,
            String message,
            String type,
            Boolean isRead,
            String createdAt
    ) {}

    public record UnreadCountDto(long count) {}

    public record ToggleUserStatusRequest(Boolean isActive) {}

    public record UpdateUserRoleRequest(String role, String department) {}
}
