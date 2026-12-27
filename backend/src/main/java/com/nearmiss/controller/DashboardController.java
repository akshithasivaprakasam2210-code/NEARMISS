package com.nearmiss.controller;

import com.nearmiss.dto.DashboardDtos.DashboardStatsDto;
import com.nearmiss.dto.DashboardDtos.PublicSummaryDto;
import com.nearmiss.model.User;
import com.nearmiss.security.SecurityUtils;
import com.nearmiss.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;
    private final SecurityUtils securityUtils;

    public DashboardController(DashboardService dashboardService, SecurityUtils securityUtils) {
        this.dashboardService = dashboardService;
        this.securityUtils = securityUtils;
    }

    @GetMapping("/public-summary")
    public ResponseEntity<PublicSummaryDto> publicSummary() {
        return ResponseEntity.ok(dashboardService.getPublicSummary());
    }

    @GetMapping("/user")
    public ResponseEntity<DashboardStatsDto> userDashboard() {
        User current = securityUtils.getCurrentUser();
        return ResponseEntity.ok(dashboardService.getUserStats(current.getId()));
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DashboardStatsDto> adminDashboard() {
        return ResponseEntity.ok(dashboardService.getAdminStats());
    }
}
