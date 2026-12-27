package com.nearmiss.dto;

import com.nearmiss.model.enums.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class ReportDtos {

    public record CreateReportRequest(
            @NotBlank(message = "Report title is required.")
            @Size(min = 5, max = 180, message = "Title must be between 5 and 180 characters.")
            String title,

            @NotBlank(message = "Description is required.")
            @Size(min = 15, max = 4000, message = "Description must be at least 15 characters.")
            String description,

            @NotNull(message = "Please select a hazard category.")
            Long categoryId,

            @NotBlank(message = "Location is required.")
            @Size(min = 3, max = 255, message = "Location must be at least 3 characters.")
            String location,

            @DecimalMin(value = "-90.0", message = "Latitude must be between -90 and 90.")
            @DecimalMax(value = "90.0", message = "Latitude must be between -90 and 90.")
            BigDecimal latitude,

            @DecimalMin(value = "-180.0", message = "Longitude must be between -180 and 180.")
            @DecimalMax(value = "180.0", message = "Longitude must be between -180 and 180.")
            BigDecimal longitude,

            @NotNull(message = "Please select a severity level.")
            SeverityLevel severity,

            PotentialImpact potentialImpact,
            ExposureLevel exposureLevel,

            @NotNull(message = "Date and time of observation is required.")
            LocalDateTime incidentDateTime
    ) {}

    public record UpdateStatusRequest(
            @NotNull(message = "New status is required.")
            ReportStatus status,

            @Size(max = 500)
            String remarks,

            @Size(max = 2000)
            String adminNotes
    ) {}

    public record AssignReportRequest(
            @NotBlank(message = "Department name is required.")
            @Size(max = 140)
            String departmentName,

            @Size(max = 140)
            String assignedToContact,

            SeverityLevel priority,
            LocalDate targetResolutionDate,

            @Size(max = 1000)
            String notes
    ) {}

    public record RiskPreviewRequest(
            @NotNull Long categoryId,
            @NotNull SeverityLevel severity,
            PotentialImpact potentialImpact,
            ExposureLevel exposureLevel
    ) {}

    public record RiskScoreResult(
            int score,
            RiskLevel riskLevel,
            int categoryScore,
            int severityScore,
            int impactScore,
            int exposureScore,
            String breakdown
    ) {}

    public record CategoryDto(
            Long id,
            String name,
            String description,
            Integer baseRiskWeight,
            String defaultDepartment,
            String iconName
    ) {}

    public record ReportImageDto(
            Long id,
            String fileName,
            String originalName,
            String contentType,
            Long fileSize,
            String url,
            String uploadedAt
    ) {}

    public record ReportAssignmentDto(
            Long id,
            String departmentName,
            String assignedByName,
            String assignedToContact,
            String priority,
            String targetResolutionDate,
            String notes,
            String assignedAt
    ) {}

    public record StatusHistoryDto(
            Long id,
            String previousStatus,
            String newStatus,
            String changedByName,
            String changedByRole,
            String remarks,
            String changedAt
    ) {}

    public record ReportSummaryDto(
            Long id,
            String reportCode,
            String title,
            String categoryName,
            Long categoryId,
            String location,
            String severity,
            String potentialImpact,
            String exposureLevel,
            Integer riskScore,
            String riskLevel,
            String status,
            String reporterName,
            String reporterEmail,
            String assignedDepartment,
            Integer imageCount,
            String thumbnailUrl,
            String incidentDateTime,
            String createdAt,
            String updatedAt
    ) {}

    public record ReportDetailDto(
            Long id,
            String reportCode,
            String title,
            String description,
            Long categoryId,
            String categoryName,
            String defaultDepartment,
            String location,
            BigDecimal latitude,
            BigDecimal longitude,
            String severity,
            String potentialImpact,
            String exposureLevel,
            Integer riskScore,
            String riskLevel,
            String riskBreakdown,
            String status,
            String adminNotes,
            Long reporterId,
            String reporterName,
            String reporterEmail,
            String reporterPhone,
            String incidentDateTime,
            String resolvedAt,
            String createdAt,
            String updatedAt,
            List<ReportImageDto> images,
            List<ReportAssignmentDto> assignments,
            List<StatusHistoryDto> statusHistory
    ) {}
}
