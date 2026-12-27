package com.nearmiss.controller;

import com.nearmiss.dto.AuthDtos.UserDto;
import com.nearmiss.dto.DashboardDtos.ToggleUserStatusRequest;
import com.nearmiss.dto.DashboardDtos.UpdateUserRoleRequest;
import com.nearmiss.dto.ReportDtos.*;
import com.nearmiss.model.User;
import com.nearmiss.security.SecurityUtils;
import com.nearmiss.service.AdminService;
import com.nearmiss.service.ReportService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final ReportService reportService;
    private final AdminService adminService;
    private final SecurityUtils securityUtils;

    public AdminController(ReportService reportService, AdminService adminService, SecurityUtils securityUtils) {
        this.reportService = reportService;
        this.adminService = adminService;
        this.securityUtils = securityUtils;
    }

    @GetMapping("/reports")
    public ResponseEntity<List<ReportSummaryDto>> getAllReports(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String riskLevel,
            @RequestParam(required = false) Long categoryId) {
        return ResponseEntity.ok(reportService.getAllReports(search, status, riskLevel, categoryId));
    }

    @PatchMapping("/reports/{id}/status")
    public ResponseEntity<ReportDetailDto> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateStatusRequest request) {
        User admin = securityUtils.getCurrentUser();
        return ResponseEntity.ok(reportService.updateStatus(id, admin, request));
    }

    @PostMapping("/reports/{id}/assign")
    public ResponseEntity<ReportDetailDto> assignReport(
            @PathVariable Long id,
            @Valid @RequestBody AssignReportRequest request) {
        User admin = securityUtils.getCurrentUser();
        return ResponseEntity.ok(reportService.assignReport(id, admin, request));
    }

    @DeleteMapping("/reports/{id}")
    public ResponseEntity<Void> deleteReport(@PathVariable Long id) {
        reportService.deleteReport(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> listUsers(@RequestParam(required = false) String search) {
        return ResponseEntity.ok(adminService.listUsers(search));
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<UserDto> toggleUserStatus(
            @PathVariable Long id,
            @RequestBody ToggleUserStatusRequest request) {
        User admin = securityUtils.getCurrentUser();
        return ResponseEntity.ok(adminService.toggleUserStatus(id, admin, request));
    }

    @PatchMapping("/users/{id}/role")
    public ResponseEntity<UserDto> updateUserRole(
            @PathVariable Long id,
            @RequestBody UpdateUserRoleRequest request) {
        User admin = securityUtils.getCurrentUser();
        return ResponseEntity.ok(adminService.updateUserRole(id, admin, request));
    }
}
