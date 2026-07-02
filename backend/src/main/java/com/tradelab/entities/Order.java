package com.tradelab.entities;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "user_orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String ticker;

    @Column(nullable = false)
    private String side; // BUY, SELL

    @Column(nullable = false)
    private String type; // MARKET, LIMIT, STOP_LOSS

    @Column(nullable = false, precision = 18, scale = 4)
    private BigDecimal quantity;

    @Column(precision = 18, scale = 4)
    private BigDecimal price; // Limit price or Stop trigger price

    @Column(nullable = false)
    private String status; // PENDING, FILLED, CANCELLED

    @Column(nullable = false)
    private Instant timestamp;
}
