package com.tradelab.services;

import com.tradelab.dto.AssetPrice;
import com.tradelab.entities.Order;
import com.tradelab.repositories.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MatchingEngine {

    private static final Logger logger = LoggerFactory.getLogger(MatchingEngine.class);

    private final OrderRepository orderRepository;
    private final TradeService tradeService;

    /**
     * Matches pending limit and stop orders against the active ticking prices.
     *
     * This method deliberately runs WITHOUT an outer transaction: each order is
     * filled in its own transaction below, so one failing order cannot roll back
     * the fills that already succeeded in the same 250ms pass.
     */
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    public void matchPendingOrders(List<AssetPrice> livePrices) {
        List<Order> pendingOrders = orderRepository.findByStatus("PENDING");
        if (pendingOrders.isEmpty()) {
            return;
        }

        for (Order order : pendingOrders) {
            // Find live asset price details
            AssetPrice asset = livePrices.stream()
                    .filter(p -> p.ticker().equalsIgnoreCase(order.getTicker()) || p.id().equalsIgnoreCase(order.getTicker()))
                    .findFirst()
                    .orElse(null);

            if (asset == null) {
                continue;
            }

            BigDecimal currentPrice = asset.price();
            BigDecimal orderPrice = order.getPrice();

            if (orderPrice == null) {
                continue;
            }

            boolean isTriggered = false;

            if ("BUY".equalsIgnoreCase(order.getSide())) {
                if ("LIMIT".equalsIgnoreCase(order.getType()) && currentPrice.compareTo(orderPrice) <= 0) {
                    isTriggered = true;
                } else if ("STOP_LOSS".equalsIgnoreCase(order.getType()) && currentPrice.compareTo(orderPrice) >= 0) {
                    isTriggered = true;
                }
            } else if ("SELL".equalsIgnoreCase(order.getSide())) {
                if ("LIMIT".equalsIgnoreCase(order.getType()) && currentPrice.compareTo(orderPrice) >= 0) {
                    isTriggered = true;
                } else if ("STOP_LOSS".equalsIgnoreCase(order.getType()) && currentPrice.compareTo(orderPrice) <= 0) {
                    isTriggered = true;
                }
            }

            if (!isTriggered) {
                continue;
            }

            try {
                fillOneOrder(order.getId(), currentPrice);
                logger.info("Matching Engine matched order {}: Filled {} at {}", order.getId(), order.getTicker(), currentPrice);
            } catch (Exception e) {
                logger.error("Failed to execute matching fill for order {}: {}", order.getId(), e.getMessage());
            }
        }
    }

    /**
     * Fills a single order in its own transaction, so a failure here is isolated.
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void fillOneOrder(Long orderId, BigDecimal fillPrice) {
        Order order = orderRepository.findById(orderId).orElse(null);
        if (order == null || !"PENDING".equals(order.getStatus())) {
            return;
        }

        // Execute trade fills first - if it throws, the status stays PENDING.
        tradeService.executeFillAdjustments(order, fillPrice);

        order.setStatus("FILLED");
        order.setTimestamp(Instant.now());
        orderRepository.save(order);
    }
}
