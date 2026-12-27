package com.nearmiss.service;

import com.nearmiss.dto.DashboardDtos.NotificationDto;
import com.nearmiss.exception.ForbiddenException;
import com.nearmiss.exception.ResourceNotFoundException;
import com.nearmiss.model.Notification;
import com.nearmiss.model.Report;
import com.nearmiss.model.User;
import com.nearmiss.model.enums.NotificationType;
import com.nearmiss.model.enums.Role;
import com.nearmiss.repository.NotificationRepository;
import com.nearmiss.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void notifyUser(User user, Report report, String title, String message, NotificationType type) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setReport(report);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type);
        notification.setIsRead(false);
        notificationRepository.save(notification);
    }

    @Transactional
    public void notifyAdmins(Report report, String title, String message, NotificationType type) {
        List<User> admins = userRepository.findByRole(Role.ADMIN);
        for (User admin : admins) {
            if (Boolean.TRUE.equals(admin.getIsActive())) {
                notifyUser(admin, report, title, message, type);
            }
        }
    }

    @Transactional(readOnly = true)
    public List<NotificationDto> getUserNotifications(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(n -> new NotificationDto(
                        n.getId(),
                        n.getReport() != null ? n.getReport().getId() : null,
                        n.getReport() != null ? n.getReport().getReportCode() : null,
                        n.getTitle(),
                        n.getMessage(),
                        n.getType().name(),
                        n.getIsRead(),
                        n.getCreatedAt().toString()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public void markAsRead(Long notificationId, Long userId) {
        Notification n = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found."));
        if (!n.getUser().getId().equals(userId)) {
            throw new ForbiddenException("You cannot modify another user's notification.");
        }
        n.setIsRead(true);
        notificationRepository.save(n);
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        List<Notification> list = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
        for (Notification n : list) {
            if (!Boolean.TRUE.equals(n.getIsRead())) {
                n.setIsRead(true);
            }
        }
        notificationRepository.saveAll(list);
    }
}
