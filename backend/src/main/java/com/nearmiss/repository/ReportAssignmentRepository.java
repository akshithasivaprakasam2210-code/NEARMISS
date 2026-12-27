package com.nearmiss.repository;

import com.nearmiss.model.ReportAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReportAssignmentRepository extends JpaRepository<ReportAssignment, Long> {
    List<ReportAssignment> findByReportIdOrderByAssignedAtDesc(Long reportId);
}
