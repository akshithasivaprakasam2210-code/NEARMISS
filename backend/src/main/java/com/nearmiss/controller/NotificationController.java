package com.nearmiss.controller;

import com.nearmiss.dto.DashboardDtos.NotificationDto;
import com.nearmiss.dto.DashboardDtos.UnreadCountDto;
import com.nearmiss.model.User;
import com.nearmiss.security.SecurityUtils;
import com.nearmiss.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final SecurityUtils securityUtils;

    public NotificationController(NotificationService notificationService, SecurityUtils securityUtils) {
        this.notificationService = notificationService;
        this.securityUtils = securityUtils;
    }

    @GetMapping
    public ResponseEntity<List<NotificationDto>> getMyNotifications() {
        User current = securityUtils.getCurrentUser();
        return ResponseEntity.ok(notificationService.getUserNotifications(current.getId()));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<UnreadCountDto> getUnreadCount() {
        User current = securityUtils.getCurrentUser();
        return ResponseEntity.ok(new UnreadCountDto(notificationService.getUnreadCount(current.getId())));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<Void> markRead(@PathVariable Long id) {
        User current = securityUtils.getCurrentUser();
        notificationService.markAsRead(id, current.getId());
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/read-all")
    public ResponseEntity<Void> markAllRead() {
        User current = securityUtils.getCurrentUser();
        notificationService.markAllAsRead(current.getId());
        return ResponseEntity.noContent().build();
    }
}
