package com.nearmiss.repository;

import com.nearmiss.model.Report;
import com.nearmiss.model.enums.ReportStatus;
import com.nearmiss.model.enums.RiskLevel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface ReportRepository extends JpaRepository<Report, Long>, JpaSpecificationExecutor<Report> {
    Optional<Report> findByReportCode(String reportCode);
    List<Report> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Report> findAllByOrderByCreatedAtDesc();
    long countByStatus(ReportStatus status);
    long countByRiskLevel(RiskLevel riskLevel);
    long countByUserId(Long userId);
    long countByUserIdAndStatus(Long userId, ReportStatus status);
    long countByUserIdAndRiskLevel(Long userId, RiskLevel riskLevel);
    List<Report> findTop5ByOrderByCreatedAtDesc();
    List<Report> findTop5ByUserIdOrderByCreatedAtDesc(Long userId);

    @Query("SELECT r.category.name, COUNT(r) FROM Report r GROUP BY r.category.name ORDER BY COUNT(r) DESC")
    List<Object[]> countReportsByCategory();

    @Query("SELECT r.category.name, COUNT(r) FROM Report r WHERE r.user.id = :userId GROUP BY r.category.name ORDER BY COUNT(r) DESC")
    List<Object[]> countUserReportsByCategory(@Param("userId") Long userId);

    @Query("SELECT r.riskLevel, COUNT(r) FROM Report r GROUP BY r.riskLevel")
    List<Object[]> countReportsByRiskLevel();

    @Query("SELECT r.riskLevel, COUNT(r) FROM Report r WHERE r.user.id = :userId GROUP BY r.riskLevel")
    List<Object[]> countUserReportsByRiskLevel(@Param("userId") Long userId);

    @Query("SELECT r.status, COUNT(r) FROM Report r GROUP BY r.status")
    List<Object[]> countReportsByStatus();

    @Query("SELECT r.status, COUNT(r) FROM Report r WHERE r.user.id = :userId GROUP BY r.status")
    List<Object[]> countUserReportsByStatus(@Param("userId") Long userId);

    @Query("SELECT FUNCTION('DATE_FORMAT', r.createdAt, '%Y-%m') AS ym, COUNT(r) " +
           "FROM Report r GROUP BY FUNCTION('DATE_FORMAT', r.createdAt, '%Y-%m') ORDER BY ym ASC")
    List<Object[]> countMonthlyReports();

    @Query("SELECT FUNCTION('DATE_FORMAT', r.createdAt, '%Y-%m') AS ym, COUNT(r) " +
           "FROM Report r WHERE r.status = 'RESOLVED' GROUP BY FUNCTION('DATE_FORMAT', r.createdAt, '%Y-%m') ORDER BY ym ASC")
    List<Object[]> countMonthlyResolvedReports();

    @Query("SELECT FUNCTION('DATE_FORMAT', r.createdAt, '%Y-%m') AS ym, COUNT(r) " +
           "FROM Report r WHERE r.user.id = :userId GROUP BY FUNCTION('DATE_FORMAT', r.createdAt, '%Y-%m') ORDER BY ym ASC")
    List<Object[]> countUserMonthlyReports(@Param("userId") Long userId);

    @Query("SELECT FUNCTION('DATE_FORMAT', r.createdAt, '%Y-%m') AS ym, COUNT(r) " +
           "FROM Report r WHERE r.user.id = :userId AND r.status = 'RESOLVED' GROUP BY FUNCTION('DATE_FORMAT', r.createdAt, '%Y-%m') ORDER BY ym ASC")
    List<Object[]> countUserMonthlyResolvedReports(@Param("userId") Long userId);
}
