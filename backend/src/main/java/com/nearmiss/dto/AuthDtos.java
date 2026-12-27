package com.nearmiss.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record RegisterRequest(
            @NotBlank(message = "Full name is required.")
            @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters.")
            String fullName,

            @NotBlank(message = "Email is required.")
            @Email(message = "Please enter a valid email address.")
            @Size(max = 160)
            String email,

            @NotBlank(message = "Password is required.")
            @Size(min = 8, max = 72, message = "Password must be at least 8 characters long.")
            String password,

            @Size(max = 30, message = "Phone number is too long.")
            String phone
    ) {}

    public record LoginRequest(
            @NotBlank(message = "Email is required.")
            @Email(message = "Please enter a valid email address.")
            String email,

            @NotBlank(message = "Password is required.")
            String password
    ) {}

    public record UpdateProfileRequest(
            @NotBlank(message = "Full name is required.")
            @Size(min = 2, max = 120)
            String fullName,

            @Size(max = 30)
            String phone
    ) {}

    public record UserDto(
            Long id,
            String fullName,
            String email,
            String phone,
            String role,
            String department,
            Boolean isActive,
            String createdAt,
            Long reportCount
    ) {}

    public record AuthResponse(
            String token,
            UserDto user
    ) {}
}
