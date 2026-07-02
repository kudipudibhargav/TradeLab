package com.tradelab.dto;

import java.math.BigDecimal;

public class AuthDTOs {

    public record RegisterRequest(
            String name,
            String email,
            String password
    ) {}

    public record LoginRequest(
            String email,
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
            String email,
            String name
    ) {}
}
