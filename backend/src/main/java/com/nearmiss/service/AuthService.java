package com.nearmiss.service;

import com.nearmiss.dto.AuthDtos.*;
import com.nearmiss.exception.BadRequestException;
import com.nearmiss.model.User;
import com.nearmiss.model.enums.NotificationType;
import com.nearmiss.model.enums.Role;
import com.nearmiss.repository.ReportRepository;
import com.nearmiss.repository.UserRepository;
import com.nearmiss.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final ReportRepository reportRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final NotificationService notificationService;
    private final ReportMapper reportMapper;

    public AuthService(
            UserRepository userRepository,
            ReportRepository reportRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager,
            NotificationService notificationService,
            ReportMapper reportMapper) {
        this.userRepository = userRepository;
        this.reportRepository = reportRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.notificationService = notificationService;
        this.reportMapper = reportMapper;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new BadRequestException("An account with this email already exists.");
        }

        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setPhone(req.phone() != null ? req.phone().trim() : null);
        user.setRole(Role.CITIZEN);
        user.setIsActive(true);
        user = userRepository.save(user);

        notificationService.notifyUser(
                user,
                null,
                "Welcome to NEARMISS",
                "Your citizen safety account is active. You can now submit public hazard reports and track risk resolutions.",
                NotificationType.SYSTEM
        );

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, reportMapper.toUserDto(user, 0L));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, req.password())
        );

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new BadRequestException("Invalid email or password."));

        long reportCount = reportRepository.countByUserId(user.getId());
        String token = jwtService.generateToken(user);
        return new AuthResponse(token, reportMapper.toUserDto(user, reportCount));
    }

    @Transactional(readOnly = true)
    public UserDto getProfile(User user) {
        long reportCount = reportRepository.countByUserId(user.getId());
        return reportMapper.toUserDto(user, reportCount);
    }

    @Transactional
    public UserDto updateProfile(User user, UpdateProfileRequest req) {
        user.setFullName(req.fullName().trim());
        user.setPhone(req.phone() != null ? req.phone().trim() : null);
        user = userRepository.save(user);
        long reportCount = reportRepository.countByUserId(user.getId());
        return reportMapper.toUserDto(user, reportCount);
    }
}
