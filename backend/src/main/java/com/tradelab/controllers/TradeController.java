package com.tradelab.controllers;

import com.tradelab.dto.TradeDTOs.*;
import com.tradelab.entities.User;
import com.tradelab.repositories.UserRepository;
import com.tradelab.services.TradeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trade")
@RequiredArgsConstructor
public class TradeController {

    private final TradeService tradeService;
    private final UserRepository userRepository;

    @PostMapping("/order")
    public ResponseEntity<OrderResponse> placeOrder(@RequestBody OrderRequest request, Authentication authentication) {
        User user = getUserFromAuth(authentication);
        OrderResponse response = tradeService.placeOrder(user, request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/orders")
    public ResponseEntity<List<OrderResponse>> getOrders(Authentication authentication) {
        User user = getUserFromAuth(authentication);
        List<OrderResponse> responses = tradeService.getOrders(user);
        return ResponseEntity.ok(responses);
    }

    @GetMapping("/positions")
    public ResponseEntity<List<PositionResponse>> getPositions(Authentication authentication) {
        User user = getUserFromAuth(authentication);
        List<PositionResponse> responses = tradeService.getPositions(user);
        return ResponseEntity.ok(responses);
    }

    @DeleteMapping("/order/{id}")
    public ResponseEntity<OrderResponse> cancelOrder(@PathVariable Long id, Authentication authentication) {
        User user = getUserFromAuth(authentication);
        OrderResponse response = tradeService.cancelOrder(user, id);
        return ResponseEntity.ok(response);
    }

    private User getUserFromAuth(Authentication authentication) {
        if (authentication == null) {
            throw new IllegalStateException("User session unauthenticated.");
        }
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("User session unauthenticated or user not found."));
    }
}
