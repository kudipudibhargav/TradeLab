package com.tradelab.controllers;

import com.tradelab.dto.AnalyticsDTO.AnalyticsResponse;
import com.tradelab.entities.User;
import com.tradelab.repositories.UserRepository;
import com.tradelab.services.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;
    private final UserRepository userRepository;

    @GetMapping("/metrics")
    public ResponseEntity<AnalyticsResponse> getMetrics(Authentication authentication) {
        if (authentication == null) {
            throw new IllegalStateException("User session unauthenticated.");
        }
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("User session unauthenticated or user not found."));

        AnalyticsResponse response = analyticsService.calculateAnalytics(user);
        return ResponseEntity.ok(response);
    }
}
