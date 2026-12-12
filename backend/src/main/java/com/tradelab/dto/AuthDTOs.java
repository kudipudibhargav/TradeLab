package com.tradelab.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public class AuthDTOs {

    public record RegisterRequest(
            @NotBlank(message = "Please enter your name.")
            @Size(max = 120, message = "Name must be at most 120 characters.")
            String name,

            @NotBlank(message = "Email address is required.")
            @Email(message = "Please enter a valid email address.")
            @Size(max = 190, message = "Email must be at most 190 characters.")
            String email,

            @NotBlank(message = "Password is required.")
            @Size(min = 8, max = 100, message = "Password must be between 8 and 100 characters.")
            String password
    ) {}

    public record LoginRequest(
            @NotBlank(message = "Email address is required.")
            String email,

            @NotBlank(message = "Password is required.")
            String password
    ) {}

    public record AuthResponse(
            String accessToken,
            String tokenType,
            String email,
            String name,
            BigDecimal walletBalance
    ) {}

    public record TokenRefreshResponse(
            String accessToken,
            String tokenType
    ) {}

    public record MessageResponse(
            String message
    ) {}

    public record GoogleLoginRequest(
            String googleId,
            @NotBlank(message = "Email address is required.")
            @Email(message = "Please enter a valid email address.")
            String email,
            @NotBlank(message = "Name is required.")
            String name
    ) {}
}
