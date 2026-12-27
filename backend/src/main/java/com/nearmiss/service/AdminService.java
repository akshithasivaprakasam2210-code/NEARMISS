package com.nearmiss.service;

import com.nearmiss.dto.AuthDtos.UserDto;
import com.nearmiss.dto.DashboardDtos.ToggleUserStatusRequest;
import com.nearmiss.dto.DashboardDtos.UpdateUserRoleRequest;
import com.nearmiss.exception.BadRequestException;
import com.nearmiss.exception.ResourceNotFoundException;
import com.nearmiss.model.User;
import com.nearmiss.model.enums.Role;
import com.nearmiss.repository.ReportRepository;
import com.nearmiss.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final ReportRepository reportRepository;
    private final ReportMapper reportMapper;

    public AdminService(UserRepository userRepository, ReportRepository reportRepository, ReportMapper reportMapper) {
        this.userRepository = userRepository;
        this.reportRepository = reportRepository;
        this.reportMapper = reportMapper;
    }

    @Transactional(readOnly = true)
    public List<UserDto> listUsers(String search) {
        List<User> users = userRepository.findAllByOrderByCreatedAtDesc();
        String q = search != null ? search.trim().toLowerCase() : "";
        return users.stream()
                .filter(u -> q.isEmpty()
                        || u.getFullName().toLowerCase().contains(q)
                        || u.getEmail().toLowerCase().contains(q)
                        || (u.getDepartment() != null && u.getDepartment().toLowerCase().contains(q)))
                .map(u -> reportMapper.toUserDto(u, reportRepository.countByUserId(u.getId())))
                .toList();
    }

    @Transactional
    public UserDto toggleUserStatus(Long targetUserId, User currentAdmin, ToggleUserStatusRequest req) {
        if (targetUserId.equals(currentAdmin.getId()) && Boolean.FALSE.equals(req.isActive())) {
            throw new BadRequestException("Administrators cannot deactivate their own account.");
        }
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        user.setIsActive(Boolean.TRUE.equals(req.isActive()));
        user = userRepository.save(user);
        return reportMapper.toUserDto(user, reportRepository.countByUserId(user.getId()));
    }

    @Transactional
    public UserDto updateUserRole(Long targetUserId, User currentAdmin, UpdateUserRoleRequest req) {
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Role newRole = Role.valueOf(req.role().trim().toUpperCase());
        if (targetUserId.equals(currentAdmin.getId()) && newRole != Role.ADMIN) {
            throw new BadRequestException("You cannot revoke your own administrator privileges.");
        }
        user.setRole(newRole);
        if (req.department() != null) {
            user.setDepartment(req.department().trim().isEmpty() ? null : req.department().trim());
        }
        user = userRepository.save(user);
        return reportMapper.toUserDto(user, reportRepository.countByUserId(user.getId()));
    }
}
