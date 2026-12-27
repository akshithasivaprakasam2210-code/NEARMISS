package com.nearmiss.repository;

import com.nearmiss.model.ReportStatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReportStatusHistoryRepository extends JpaRepository<ReportStatusHistory, Long> {
    List<ReportStatusHistory> findByReportIdOrderByChangedAtDesc(Long reportId);
}
