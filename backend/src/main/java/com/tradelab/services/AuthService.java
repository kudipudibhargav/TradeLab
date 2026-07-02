package com.tradelab.services;

import com.tradelab.dto.AuthDTOs.*;
import com.tradelab.entities.RefreshToken;
import com.tradelab.entities.User;
import com.tradelab.entities.Wallet;
import com.tradelab.repositories.RefreshTokenRepository;
import com.tradelab.repositories.UserRepository;
import com.tradelab.repositories.WalletRepository;
import com.tradelab.security.JwtUtils;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final WalletRepository walletRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final AuthenticationManager authenticationManager;

    @Value("${tradelab.jwt.refresh-expiration-ms}")
    private Long refreshExpirationMs;

    private static final String REFRESH_TOKEN_COOKIE_NAME = "refreshToken";

    @Transactional
    public MessageResponse registerUser(RegisterRequest registerRequest) {
        if (userRepository.existsByEmail(registerRequest.email())) {
            throw new IllegalArgumentException("Error: Email is already in use!");
        }

        // 1. Create user entity
        User user = User.builder()
                .name(registerRequest.name())
                .email(registerRequest.email())
                .password(passwordEncoder.encode(registerRequest.password()))
                .build();

        User savedUser = userRepository.save(user);

        // 2. Initialize wallet with exactly ₹100,000 virtual cash
        Wallet wallet = Wallet.builder()
                .user(savedUser)
                .balance(new BigDecimal("100000.0000"))
                .build();

        walletRepository.save(wallet);

        return new MessageResponse("User registered successfully! Wallet initialized with ₹100,000.");
    }

    @Transactional
    public AuthResponse authenticateUser(LoginRequest loginRequest, HttpServletResponse response) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.email(), loginRequest.password())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);

        User user = userRepository.findByEmail(loginRequest.email())
                .orElseThrow(() -> new IllegalArgumentException("User not found after authentication!"));

        // Generate Access Token
        String accessToken = jwtUtils.generateTokenFromUsername(user.getEmail());

        // Create or Update Refresh Token
        RefreshToken refreshToken = createRefreshToken(user);

        // Set Refresh Token as HTTP-Only Cookie
        ResponseCookie cookie = generateRefreshTokenCookie(refreshToken.getToken());
        response.addHeader("Set-Cookie", cookie.toString());

        // Fetch Wallet balance
        BigDecimal walletBalance = walletRepository.findByUserId(user.getId())
                .map(Wallet::getBalance)
                .orElse(BigDecimal.ZERO);

        return new AuthResponse(
                accessToken,
                "Bearer",
                user.getEmail(),
                user.getName(),
                walletBalance
        );
    }

    public RefreshToken createRefreshToken(User user) {
        // Clear any existing tokens for the user (rotation logic)
        refreshTokenRepository.deleteByUser(user);

        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .token(UUID.randomUUID().toString())
                .expiryDate(Instant.now().plusMillis(refreshExpirationMs))
                .build();

        return refreshTokenRepository.save(refreshToken);
    }

    @Transactional
    public TokenRefreshResponse refreshAccessToken(HttpServletRequest request) {
        String token = getRefreshTokenFromCookie(request)
                .orElseThrow(() -> new IllegalArgumentException("Refresh token is missing!"));

        RefreshToken refreshToken = refreshTokenRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Refresh token is not in database!"));

        // Verify Expiration
        if (refreshToken.getExpiryDate().compareTo(Instant.now()) < 0) {
            refreshTokenRepository.delete(refreshToken);
            throw new IllegalArgumentException("Refresh token was expired. Please sign in again.");
        }

        // Generate new Access Token
        String accessToken = jwtUtils.generateTokenFromUsername(refreshToken.getUser().getEmail());

        return new TokenRefreshResponse(accessToken, "Bearer");
    }

    @Transactional
    public MessageResponse logoutUser(HttpServletRequest request, HttpServletResponse response) {
        Optional<String> tokenOpt = getRefreshTokenFromCookie(request);
        if (tokenOpt.isPresent()) {
            refreshTokenRepository.findByToken(tokenOpt.get())
                    .ifPresent(token -> refreshTokenRepository.deleteByUser(token.getUser()));
        }

        // Clear HTTP-Only Cookie
        ResponseCookie cookie = ResponseCookie.from(REFRESH_TOKEN_COOKIE_NAME, "")
                .path("/api/auth")
                .maxAge(0)
                .httpOnly(true)
                .secure(false) // Set false for local HTTP development environments
                .sameSite("Lax")
                .build();

        response.addHeader("Set-Cookie", cookie.toString());
        SecurityContextHolder.clearContext();

        return new MessageResponse("You have been logged out successfully!");
    }

    @Transactional
    public AuthResponse authenticateGoogleUser(GoogleLoginRequest googleRequest, HttpServletResponse response) {
        User user = userRepository.findByEmail(googleRequest.email())
                .orElseGet(() -> {
                    // Create new google user
                    User newUser = User.builder()
                            .name(googleRequest.name())
                            .email(googleRequest.email())
                            .googleId(googleRequest.googleId())
                            .isVerified(true)
                            .build();
                    User saved = userRepository.save(newUser);

                    // Initialize wallet with exactly ₹100,000 virtual cash
                    Wallet wallet = Wallet.builder()
                            .user(saved)
                            .balance(new BigDecimal("100000.0000"))
                            .build();
                    walletRepository.save(wallet);
                    return saved;
                });

        // Generate Access Token
        String accessToken = jwtUtils.generateTokenFromUsername(user.getEmail());

        // Create or Update Refresh Token
        RefreshToken refreshToken = createRefreshToken(user);

        // Set Refresh Token as HTTP-Only Cookie
        ResponseCookie cookie = generateRefreshTokenCookie(refreshToken.getToken());
        response.addHeader("Set-Cookie", cookie.toString());

        // Fetch Wallet balance
        BigDecimal walletBalance = walletRepository.findByUserId(user.getId())
                .map(Wallet::getBalance)
                .orElse(BigDecimal.ZERO);

        return new AuthResponse(
                accessToken,
                "Bearer",
                user.getEmail(),
                user.getName(),
                walletBalance
        );
    }

    private ResponseCookie generateRefreshTokenCookie(String token) {
        return ResponseCookie.from(REFRESH_TOKEN_COOKIE_NAME, token)
                .path("/api/auth")
                .maxAge(refreshExpirationMs / 1000)
                .httpOnly(true)
                .secure(false) // Set to false to support local HTTP development testing
                .sameSite("Lax") // CSRF mitigation
                .build();
    }

    private Optional<String> getRefreshTokenFromCookie(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if (REFRESH_TOKEN_COOKIE_NAME.equals(cookie.getName())) {
                    return Optional.of(cookie.getValue());
                }
            }
        }
        return Optional.empty();
    }
}
