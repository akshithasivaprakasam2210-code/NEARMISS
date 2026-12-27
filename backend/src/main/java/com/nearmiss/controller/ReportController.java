package com.nearmiss.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.nearmiss.dto.ReportDtos.*;
import com.nearmiss.exception.BadRequestException;
import com.nearmiss.model.User;
import com.nearmiss.security.SecurityUtils;
import com.nearmiss.service.ReportService;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Valid;
import jakarta.validation.Validator;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;
    private final SecurityUtils securityUtils;
    private final ObjectMapper objectMapper;
    private final Validator validator;

    public ReportController(
            ReportService reportService,
            SecurityUtils securityUtils,
            ObjectMapper objectMapper,
            Validator validator) {
        this.reportService = reportService;
        this.securityUtils = securityUtils;
        this.objectMapper = objectMapper;
        this.validator = validator;
    }

    @PostMapping("/risk-preview")
    public ResponseEntity<RiskScoreResult> previewRisk(@Valid @RequestBody RiskPreviewRequest request) {
        return ResponseEntity.ok(reportService.previewRisk(request));
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ReportDetailDto> createReportJson(@Valid @RequestBody CreateReportRequest request) {
        User current = securityUtils.getCurrentUser();
        return ResponseEntity.status(HttpStatus.CREATED).body(reportService.createReport(current, request, null));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ReportDetailDto> createReportMultipart(
            @RequestPart("report") String reportJson,
            @RequestPart(value = "images", required = false) List<MultipartFile> images) {

        CreateReportRequest request;
        try {
            request = objectMapper.readValue(reportJson, CreateReportRequest.class);
        } catch (Exception ex) {
            throw new BadRequestException("Invalid report payload format.");
        }

        Set<ConstraintViolation<CreateReportRequest>> violations = validator.validate(request);
        if (!violations.isEmpty()) {
            throw new BadRequestException(violations.iterator().next().getMessage());
        }

        User current = securityUtils.getCurrentUser();
        return ResponseEntity.status(HttpStatus.CREATED).body(reportService.createReport(current, request, images));
    }

    @PostMapping(value = "/{id}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<List<ReportImageDto>> uploadImages(
            @PathVariable Long id,
            @RequestPart("images") List<MultipartFile> images) {
        User current = securityUtils.getCurrentUser();
        return ResponseEntity.status(HttpStatus.CREATED).body(reportService.addImages(id, current, images));
    }

    @GetMapping("/my")
    public ResponseEntity<List<ReportSummaryDto>> getMyReports(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String riskLevel,
            @RequestParam(required = false) Long categoryId) {
        User current = securityUtils.getCurrentUser();
        return ResponseEntity.ok(reportService.getMyReports(current, search, status, riskLevel, categoryId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ReportDetailDto> getReportById(@PathVariable Long id) {
        User current = securityUtils.getCurrentUser();
        return ResponseEntity.ok(reportService.getReportById(id, current));
    }
}
