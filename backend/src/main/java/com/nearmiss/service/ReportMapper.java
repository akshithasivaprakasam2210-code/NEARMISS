package com.nearmiss.service;

import com.nearmiss.dto.AuthDtos.UserDto;
import com.nearmiss.dto.ReportDtos.*;
import com.nearmiss.model.*;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ReportMapper {

    public UserDto toUserDto(User user, long reportCount) {
        return new UserDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole().name(),
                user.getDepartment(),
                user.getIsActive(),
                user.getCreatedAt() != null ? user.getCreatedAt().toString() : null,
                reportCount
        );
    }

    public CategoryDto toCategoryDto(HazardCategory c) {
        return new CategoryDto(
                c.getId(),
                c.getName(),
                c.getDescription(),
                c.getBaseRiskWeight(),
                c.getDefaultDepartment(),
                c.getIconName()
        );
    }

    public ReportImageDto toImageDto(ReportImage img) {
        return new ReportImageDto(
                img.getId(),
                img.getFileName(),
                img.getOriginalName(),
                img.getContentType(),
                img.getFileSize(),
                "/api/files/" + img.getFileName(),
                img.getUploadedAt() != null ? img.getUploadedAt().toString() : null
        );
    }

    public ReportAssignmentDto toAssignmentDto(ReportAssignment a) {
        return new ReportAssignmentDto(
                a.getId(),
                a.getDepartmentName(),
                a.getAssignedBy() != null ? a.getAssignedBy().getFullName() : "System",
                a.getAssignedToContact(),
                a.getPriority().name(),
                a.getTargetResolutionDate() != null ? a.getTargetResolutionDate().toString() : null,
                a.getNotes(),
                a.getAssignedAt() != null ? a.getAssignedAt().toString() : null
        );
    }

    public StatusHistoryDto toHistoryDto(ReportStatusHistory h) {
        return new StatusHistoryDto(
                h.getId(),
                h.getPreviousStatus() != null ? h.getPreviousStatus().name() : null,
                h.getNewStatus().name(),
                h.getChangedBy() != null ? h.getChangedBy().getFullName() : "System",
                h.getChangedBy() != null ? h.getChangedBy().getRole().name() : "SYSTEM",
                h.getRemarks(),
                h.getChangedAt() != null ? h.getChangedAt().toString() : null
        );
    }

    public ReportSummaryDto toSummaryDto(Report r) {
        String latestDept = r.getAssignments() != null && !r.getAssignments().isEmpty()
                ? r.getAssignments().get(0).getDepartmentName()
                : null;
        String thumb = r.getImages() != null && !r.getImages().isEmpty()
                ? "/api/files/" + r.getImages().get(0).getFileName()
                : null;
        return new ReportSummaryDto(
                r.getId(),
                r.getReportCode(),
                r.getTitle(),
                r.getCategory().getName(),
                r.getCategory().getId(),
                r.getLocation(),
                r.getSeverity().name(),
                r.getPotentialImpact().name(),
                r.getExposureLevel().name(),
                r.getRiskScore(),
                r.getRiskLevel().name(),
                r.getStatus().name(),
                r.getUser().getFullName(),
                r.getUser().getEmail(),
                latestDept,
                r.getImages() != null ? r.getImages().size() : 0,
                thumb,
                r.getIncidentDateTime() != null ? r.getIncidentDateTime().toString() : null,
                r.getCreatedAt() != null ? r.getCreatedAt().toString() : null,
                r.getUpdatedAt() != null ? r.getUpdatedAt().toString() : null
        );
    }

    public ReportDetailDto toDetailDto(Report r) {
        List<ReportImageDto> images = r.getImages().stream().map(this::toImageDto).toList();
        List<ReportAssignmentDto> assignments = r.getAssignments().stream().map(this::toAssignmentDto).toList();
        List<StatusHistoryDto> history = r.getStatusHistory().stream().map(this::toHistoryDto).toList();
        return new ReportDetailDto(
                r.getId(),
                r.getReportCode(),
                r.getTitle(),
                r.getDescription(),
                r.getCategory().getId(),
                r.getCategory().getName(),
                r.getCategory().getDefaultDepartment(),
                r.getLocation(),
                r.getLatitude(),
                r.getLongitude(),
                r.getSeverity().name(),
                r.getPotentialImpact().name(),
                r.getExposureLevel().name(),
                r.getRiskScore(),
                r.getRiskLevel().name(),
                r.getRiskBreakdown(),
                r.getStatus().name(),
                r.getAdminNotes(),
                r.getUser().getId(),
                r.getUser().getFullName(),
                r.getUser().getEmail(),
                r.getUser().getPhone(),
                r.getIncidentDateTime() != null ? r.getIncidentDateTime().toString() : null,
                r.getResolvedAt() != null ? r.getResolvedAt().toString() : null,
                r.getCreatedAt() != null ? r.getCreatedAt().toString() : null,
                r.getUpdatedAt() != null ? r.getUpdatedAt().toString() : null,
                images,
                assignments,
                history
        );
    }
}
