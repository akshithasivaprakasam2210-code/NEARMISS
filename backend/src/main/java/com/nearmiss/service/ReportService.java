package com.nearmiss.service;

import com.nearmiss.dto.ReportDtos.*;
import com.nearmiss.exception.ForbiddenException;
import com.nearmiss.exception.ResourceNotFoundException;
import com.nearmiss.model.*;
import com.nearmiss.model.enums.*;
import com.nearmiss.repository.*;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.time.Year;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class ReportService {

    private final ReportRepository reportRepository;
    private final HazardCategoryRepository categoryRepository;
    private final ReportImageRepository imageRepository;
    private final ReportAssignmentRepository assignmentRepository;
    private final ReportStatusHistoryRepository historyRepository;
    private final RiskScoringEngine riskScoringEngine;
    private final FileStorageService fileStorageService;
    private final NotificationService notificationService;
    private final ReportMapper reportMapper;

    public ReportService(
            ReportRepository reportRepository,
            HazardCategoryRepository categoryRepository,
            ReportImageRepository imageRepository,
            ReportAssignmentRepository assignmentRepository,
            ReportStatusHistoryRepository historyRepository,
            RiskScoringEngine riskScoringEngine,
            FileStorageService fileStorageService,
            NotificationService notificationService,
            ReportMapper reportMapper) {
        this.reportRepository = reportRepository;
        this.categoryRepository = categoryRepository;
        this.imageRepository = imageRepository;
        this.assignmentRepository = assignmentRepository;
        this.historyRepository = historyRepository;
        this.riskScoringEngine = riskScoringEngine;
        this.fileStorageService = fileStorageService;
        this.notificationService = notificationService;
        this.reportMapper = reportMapper;
    }

    @Transactional(readOnly = true)
    public List<CategoryDto> getActiveCategories() {
        return categoryRepository.findByIsActiveTrueOrderByNameAsc().stream()
                .map(reportMapper::toCategoryDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public RiskScoreResult previewRisk(RiskPreviewRequest req) {
        HazardCategory category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Hazard category not found."));
        return riskScoringEngine.evaluate(category, req.severity(), req.potentialImpact(), req.exposureLevel());
    }

    @Transactional
    public ReportDetailDto createReport(User currentUser, CreateReportRequest req, List<MultipartFile> images) {
        HazardCategory category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Selected hazard category does not exist."));

        RiskScoreResult risk = riskScoringEngine.evaluate(
                category, req.severity(), req.potentialImpact(), req.exposureLevel()
        );

        Report report = new Report();
        report.setReportCode(generateReportCode());
        report.setUser(currentUser);
        report.setCategory(category);
        report.setTitle(req.title().trim());
        report.setDescription(req.description().trim());
        report.setLocation(req.location().trim());
        report.setLatitude(req.latitude());
        report.setLongitude(req.longitude());
        report.setSeverity(req.severity());
        report.setPotentialImpact(req.potentialImpact() != null ? req.potentialImpact() : PotentialImpact.MODERATE);
        report.setExposureLevel(req.exposureLevel() != null ? req.exposureLevel() : ExposureLevel.MEDIUM);
        report.setIncidentDateTime(req.incidentDateTime());
        report.setRiskScore(risk.score());
        report.setRiskLevel(risk.riskLevel());
        report.setRiskBreakdown(risk.breakdown());
        report.setStatus(ReportStatus.PENDING);

        report = reportRepository.save(report);

        // Save initial status history
        ReportStatusHistory history = new ReportStatusHistory();
        history.setReport(report);
        history.setPreviousStatus(null);
        history.setNewStatus(ReportStatus.PENDING);
        history.setChangedBy(currentUser);
        history.setRemarks("Hazard report submitted by citizen.");
        historyRepository.save(history);
        report.getStatusHistory().add(history);

        // Validate and store uploaded images (max 5)
        if (images != null && !images.isEmpty()) {
            int count = 0;
            for (MultipartFile file : images) {
                if (file == null || file.isEmpty()) continue;
                if (count >= 5) break;
                FileStorageService.StoredFile stored = fileStorageService.storeImage(file);
                ReportImage img = new ReportImage();
                img.setReport(report);
                img.setFileName(stored.fileName());
                img.setOriginalName(stored.originalName());
                img.setContentType(stored.contentType());
                img.setFileSize(stored.fileSize());
                img.setFilePath(stored.relativePath());
                imageRepository.save(img);
                report.getImages().add(img);
                count++;
            }
        }

        // Notify citizen
        notificationService.notifyUser(
                currentUser,
                report,
                "Report Submitted: " + report.getReportCode(),
                String.format("Your hazard report \"%s\" was logged with a %s Risk rating (%d/100).",
                        report.getTitle(), report.getRiskLevel().name(), report.getRiskScore()),
                NotificationType.REPORT_SUBMITTED
        );

        // Notify admins (escalate if high/critical)
        boolean urgent = risk.riskLevel() == RiskLevel.CRITICAL || risk.riskLevel() == RiskLevel.HIGH;
        notificationService.notifyAdmins(
                report,
                urgent ? "Urgent " + risk.riskLevel().name() + " Risk Hazard: " + report.getReportCode()
                       : "New Hazard Report: " + report.getReportCode(),
                String.format("%s reported \"%s\" at %s (Score: %d/100).",
                        currentUser.getFullName(), report.getTitle(), report.getLocation(), risk.score()),
                urgent ? NotificationType.HIGH_RISK_ALERT : NotificationType.REPORT_SUBMITTED
        );

        return reportMapper.toDetailDto(report);
    }

    @Transactional
    public List<ReportImageDto> addImages(Long reportId, User currentUser, List<MultipartFile> images) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found."));
        verifyAccess(report, currentUser);

        List<ReportImageDto> added = new ArrayList<>();
        if (images != null) {
            for (MultipartFile file : images) {
                if (file == null || file.isEmpty()) continue;
                FileStorageService.StoredFile stored = fileStorageService.storeImage(file);
                ReportImage img = new ReportImage();
                img.setReport(report);
                img.setFileName(stored.fileName());
                img.setOriginalName(stored.originalName());
                img.setContentType(stored.contentType());
                img.setFileSize(stored.fileSize());
                img.setFilePath(stored.relativePath());
                img = imageRepository.save(img);
                added.add(reportMapper.toImageDto(img));
            }
        }
        return added;
    }

    @Transactional(readOnly = true)
    public List<ReportSummaryDto> getMyReports(User currentUser, String search, String status, String riskLevel, Long categoryId) {
        return findFiltered(currentUser.getId(), search, status, riskLevel, categoryId);
    }

    @Transactional(readOnly = true)
    public List<ReportSummaryDto> getAllReports(String search, String status, String riskLevel, Long categoryId) {
        return findFiltered(null, search, status, riskLevel, categoryId);
    }

    @Transactional(readOnly = true)
    public ReportDetailDto getReportById(Long id, User currentUser) {
        Report report = reportRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hazard report not found."));
        verifyAccess(report, currentUser);
        return reportMapper.toDetailDto(report);
    }

    @Transactional
    public ReportDetailDto updateStatus(Long reportId, User adminUser, UpdateStatusRequest req) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Hazard report not found."));

        ReportStatus previous = report.getStatus();
        report.setStatus(req.status());
        if (req.adminNotes() != null && !req.adminNotes().isBlank()) {
            report.setAdminNotes(req.adminNotes().trim());
        }
        if (req.status() == ReportStatus.RESOLVED) {
            report.setResolvedAt(LocalDateTime.now());
        } else if (previous == ReportStatus.RESOLVED && req.status() != ReportStatus.RESOLVED) {
            report.setResolvedAt(null);
        }
        report = reportRepository.save(report);

        String remarks = (req.remarks() != null && !req.remarks().isBlank())
                ? req.remarks().trim()
                : "Status updated from " + formatEnum(previous) + " to " + formatEnum(req.status()) + ".";

        ReportStatusHistory history = new ReportStatusHistory();
        history.setReport(report);
        history.setPreviousStatus(previous);
        history.setNewStatus(req.status());
        history.setChangedBy(adminUser);
        history.setRemarks(remarks);
        historyRepository.save(history);

        NotificationType notifType = req.status() == ReportStatus.RESOLVED
                ? NotificationType.REPORT_RESOLVED
                : NotificationType.STATUS_UPDATED;

        notificationService.notifyUser(
                report.getUser(),
                report,
                "Status Updated: " + report.getReportCode(),
                String.format("Your report \"%s\" is now %s. %s",
                        report.getTitle(), formatEnum(req.status()), remarks),
                notifType
        );

        Report reloaded = reportRepository.findById(reportId).orElseThrow();
        return reportMapper.toDetailDto(reloaded);
    }

    @Transactional
    public ReportDetailDto assignReport(Long reportId, User adminUser, AssignReportRequest req) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Hazard report not found."));

        ReportAssignment assignment = new ReportAssignment();
        assignment.setReport(report);
        assignment.setDepartmentName(req.departmentName().trim());
        assignment.setAssignedBy(adminUser);
        assignment.setAssignedToContact(req.assignedToContact() != null ? req.assignedToContact().trim() : null);
        assignment.setPriority(req.priority() != null ? req.priority() : SeverityLevel.valueOf(report.getRiskLevel().name()));
        assignment.setTargetResolutionDate(req.targetResolutionDate());
        assignment.setNotes(req.notes() != null ? req.notes().trim() : null);
        assignmentRepository.save(assignment);

        ReportStatus previous = report.getStatus();
        if (previous == ReportStatus.PENDING || previous == ReportStatus.UNDER_REVIEW || previous == ReportStatus.VERIFIED) {
            report.setStatus(ReportStatus.ASSIGNED);
            reportRepository.save(report);

            ReportStatusHistory history = new ReportStatusHistory();
            history.setReport(report);
            history.setPreviousStatus(previous);
            history.setNewStatus(ReportStatus.ASSIGNED);
            history.setChangedBy(adminUser);
            history.setRemarks("Assigned to " + req.departmentName().trim() +
                    (req.notes() != null && !req.notes().isBlank() ? ". " + req.notes().trim() : "."));
            historyRepository.save(history);
        }

        notificationService.notifyUser(
                report.getUser(),
                report,
                "Report Assigned: " + report.getReportCode(),
                String.format("Your report \"%s\" has been assigned to %s for action.",
                        report.getTitle(), req.departmentName().trim()),
                NotificationType.REPORT_ASSIGNED
        );

        Report reloaded = reportRepository.findById(reportId).orElseThrow();
        return reportMapper.toDetailDto(reloaded);
    }

    @Transactional
    public void deleteReport(Long reportId) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Hazard report not found."));
        reportRepository.delete(report);
    }

    private List<ReportSummaryDto> findFiltered(Long ownerId, String search, String status, String riskLevel, Long categoryId) {
        Specification<Report> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (ownerId != null) {
                predicates.add(cb.equal(root.get("user").get("id"), ownerId));
            }
            if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
                predicates.add(cb.equal(root.get("status"), ReportStatus.valueOf(status.trim().toUpperCase())));
            }
            if (riskLevel != null && !riskLevel.isBlank() && !"ALL".equalsIgnoreCase(riskLevel)) {
                predicates.add(cb.equal(root.get("riskLevel"), RiskLevel.valueOf(riskLevel.trim().toUpperCase())));
            }
            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }
            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), pattern),
                        cb.like(cb.lower(root.get("location")), pattern),
                        cb.like(cb.lower(root.get("reportCode")), pattern),
                        cb.like(cb.lower(root.get("description")), pattern)
                ));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return reportRepository.findAll(spec, Sort.by(Sort.Direction.DESC, "createdAt")).stream()
                .map(reportMapper::toSummaryDto)
                .toList();
    }

    private void verifyAccess(Report report, User currentUser) {
        boolean isAdmin = currentUser.getRole() == Role.ADMIN;
        boolean isOwner = report.getUser().getId().equals(currentUser.getId());
        if (!isAdmin && !isOwner) {
            throw new ForbiddenException("You are only authorized to access your own hazard reports.");
        }
    }

    private String generateReportCode() {
        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
        return "NM-" + Year.now().getValue() + "-" + suffix;
    }

    private String formatEnum(ReportStatus s) {
        if (s == null) return "None";
        String[] parts = s.name().toLowerCase().split("_");
        StringBuilder sb = new StringBuilder();
        for (String p : parts) {
            if (!sb.isEmpty()) sb.append(' ');
            sb.append(Character.toUpperCase(p.charAt(0))).append(p.substring(1));
        }
        return sb.toString();
    }
}
