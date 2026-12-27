package com.nearmiss.service;

import com.nearmiss.dto.DashboardDtos.*;
import com.nearmiss.dto.ReportDtos.ReportSummaryDto;
import com.nearmiss.model.enums.ReportStatus;
import com.nearmiss.model.enums.RiskLevel;
import com.nearmiss.model.enums.Role;
import com.nearmiss.repository.HazardCategoryRepository;
import com.nearmiss.repository.ReportRepository;
import com.nearmiss.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.*;

@Service
public class DashboardService {

    private final ReportRepository reportRepository;
    private final UserRepository userRepository;
    private final HazardCategoryRepository categoryRepository;
    private final ReportMapper reportMapper;

    public DashboardService(
            ReportRepository reportRepository,
            UserRepository userRepository,
            HazardCategoryRepository categoryRepository,
            ReportMapper reportMapper) {
        this.reportRepository = reportRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.reportMapper = reportMapper;
    }

    @Transactional(readOnly = true)
    public PublicSummaryDto getPublicSummary() {
        long total = reportRepository.count();
        long resolved = reportRepository.countByStatus(ReportStatus.RESOLVED);
        long activeHighRisk = reportRepository.countByRiskLevel(RiskLevel.CRITICAL)
                + reportRepository.countByRiskLevel(RiskLevel.HIGH);
        long categories = categoryRepository.count();
        return new PublicSummaryDto(total, resolved, activeHighRisk, categories);
    }

    @Transactional(readOnly = true)
    public DashboardStatsDto getAdminStats() {
        long total = reportRepository.count();
        long pending = reportRepository.countByStatus(ReportStatus.PENDING);
        long underReview = reportRepository.countByStatus(ReportStatus.UNDER_REVIEW);
        long verified = reportRepository.countByStatus(ReportStatus.VERIFIED);
        long assigned = reportRepository.countByStatus(ReportStatus.ASSIGNED);
        long inProgress = reportRepository.countByStatus(ReportStatus.IN_PROGRESS);
        long resolved = reportRepository.countByStatus(ReportStatus.RESOLVED);
        long rejected = reportRepository.countByStatus(ReportStatus.REJECTED);
        long critical = reportRepository.countByRiskLevel(RiskLevel.CRITICAL);
        long high = reportRepository.countByRiskLevel(RiskLevel.HIGH);
        long totalUsers = userRepository.count();
        long citizens = userRepository.countByRole(Role.CITIZEN);
        long resolutionRate = total > 0 ? Math.round((resolved * 100.0) / total) : 0;

        List<LabelCount> categoryDist = toLabelCounts(reportRepository.countReportsByCategory());
        List<LabelCount> riskDist = toOrderedRiskCounts(reportRepository.countReportsByRiskLevel());
        List<LabelCount> statusDist = toResolutionStats(reportRepository.countReportsByStatus());
        List<MonthlyStat> monthly = buildMonthlyStats(
                reportRepository.countMonthlyReports(),
                reportRepository.countMonthlyResolvedReports()
        );
        List<ReportSummaryDto> recent = reportRepository.findTop5ByOrderByCreatedAtDesc().stream()
                .map(reportMapper::toSummaryDto)
                .toList();

        return new DashboardStatsDto(
                total, pending, underReview, verified, assigned, inProgress, resolved, rejected,
                critical, high, totalUsers, citizens, resolutionRate,
                categoryDist, monthly, riskDist, statusDist, recent
        );
    }

    @Transactional(readOnly = true)
    public DashboardStatsDto getUserStats(Long userId) {
        long total = reportRepository.countByUserId(userId);
        long pending = reportRepository.countByUserIdAndStatus(userId, ReportStatus.PENDING);
        long underReview = reportRepository.countByUserIdAndStatus(userId, ReportStatus.UNDER_REVIEW);
        long verified = reportRepository.countByUserIdAndStatus(userId, ReportStatus.VERIFIED);
        long assigned = reportRepository.countByUserIdAndStatus(userId, ReportStatus.ASSIGNED);
        long inProgress = reportRepository.countByUserIdAndStatus(userId, ReportStatus.IN_PROGRESS);
        long resolved = reportRepository.countByUserIdAndStatus(userId, ReportStatus.RESOLVED);
        long rejected = reportRepository.countByUserIdAndStatus(userId, ReportStatus.REJECTED);
        long critical = reportRepository.countByUserIdAndRiskLevel(userId, RiskLevel.CRITICAL);
        long high = reportRepository.countByUserIdAndRiskLevel(userId, RiskLevel.HIGH);
        long resolutionRate = total > 0 ? Math.round((resolved * 100.0) / total) : 0;

        List<LabelCount> categoryDist = toLabelCounts(reportRepository.countUserReportsByCategory(userId));
        List<LabelCount> riskDist = toOrderedRiskCounts(reportRepository.countUserReportsByRiskLevel(userId));
        List<LabelCount> statusDist = toResolutionStats(reportRepository.countUserReportsByStatus(userId));
        List<MonthlyStat> monthly = buildMonthlyStats(
                reportRepository.countUserMonthlyReports(userId),
                reportRepository.countUserMonthlyResolvedReports(userId)
        );
        List<ReportSummaryDto> recent = reportRepository.findTop5ByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(reportMapper::toSummaryDto)
                .toList();

        return new DashboardStatsDto(
                total, pending, underReview, verified, assigned, inProgress, resolved, rejected,
                critical, high, 0, 0, resolutionRate,
                categoryDist, monthly, riskDist, statusDist, recent
        );
    }

    private List<LabelCount> toLabelCounts(List<Object[]> rows) {
        return rows.stream()
                .map(r -> new LabelCount(String.valueOf(r[0]), ((Number) r[1]).longValue()))
                .toList();
    }

    private List<LabelCount> toOrderedRiskCounts(List<Object[]> rows) {
        Map<RiskLevel, Long> map = new EnumMap<>(RiskLevel.class);
        for (RiskLevel rl : RiskLevel.values()) map.put(rl, 0L);
        for (Object[] r : rows) {
            RiskLevel rl = r[0] instanceof RiskLevel ? (RiskLevel) r[0] : RiskLevel.valueOf(String.valueOf(r[0]));
            map.put(rl, ((Number) r[1]).longValue());
        }
        return List.of(
                new LabelCount("Low Risk", map.get(RiskLevel.LOW)),
                new LabelCount("Medium Risk", map.get(RiskLevel.MEDIUM)),
                new LabelCount("High Risk", map.get(RiskLevel.HIGH)),
                new LabelCount("Critical Risk", map.get(RiskLevel.CRITICAL))
        );
    }

    private List<LabelCount> toResolutionStats(List<Object[]> rows) {
        Map<ReportStatus, Long> map = new EnumMap<>(ReportStatus.class);
        for (ReportStatus s : ReportStatus.values()) map.put(s, 0L);
        for (Object[] r : rows) {
            ReportStatus s = r[0] instanceof ReportStatus ? (ReportStatus) r[0] : ReportStatus.valueOf(String.valueOf(r[0]));
            map.put(s, ((Number) r[1]).longValue());
        }
        return List.of(
                new LabelCount("Pending", map.get(ReportStatus.PENDING)),
                new LabelCount("Under Review", map.get(ReportStatus.UNDER_REVIEW)),
                new LabelCount("Verified", map.get(ReportStatus.VERIFIED)),
                new LabelCount("Assigned", map.get(ReportStatus.ASSIGNED)),
                new LabelCount("In Progress", map.get(ReportStatus.IN_PROGRESS)),
                new LabelCount("Resolved", map.get(ReportStatus.RESOLVED)),
                new LabelCount("Rejected", map.get(ReportStatus.REJECTED))
        );
    }

    private List<MonthlyStat> buildMonthlyStats(List<Object[]> totalRows, List<Object[]> resolvedRows) {
        Map<String, Long> totals = new HashMap<>();
        Map<String, Long> resolved = new HashMap<>();
        for (Object[] r : totalRows) {
            totals.put(String.valueOf(r[0]), ((Number) r[1]).longValue());
        }
        for (Object[] r : resolvedRows) {
            resolved.put(String.valueOf(r[0]), ((Number) r[1]).longValue());
        }

        List<MonthlyStat> result = new ArrayList<>();
        YearMonth current = YearMonth.now();
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = current.minusMonths(i);
            String key = ym.toString(); // YYYY-MM
            String label = ym.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH) + " " + String.valueOf(ym.getYear()).substring(2);
            result.add(new MonthlyStat(label, totals.getOrDefault(key, 0L), resolved.getOrDefault(key, 0L)));
        }
        return result;
    }
}
