package com.nearmiss.controller;

import com.nearmiss.dto.AuthDtos.UpdateProfileRequest;
import com.nearmiss.dto.AuthDtos.UserDto;
import com.nearmiss.model.User;
import com.nearmiss.security.SecurityUtils;
import com.nearmiss.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final AuthService authService;
    private final SecurityUtils securityUtils;

    public UserController(AuthService authService, SecurityUtils securityUtils) {
        this.authService = authService;
        this.securityUtils = securityUtils;
    }

    @GetMapping("/me")
    public ResponseEntity<UserDto> getProfile() {
        User current = securityUtils.getCurrentUser();
        return ResponseEntity.ok(authService.getProfile(current));
    }

    @PutMapping("/me")
    public ResponseEntity<UserDto> updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        User current = securityUtils.getCurrentUser();
        return ResponseEntity.ok(authService.updateProfile(current, request));
    }
}
