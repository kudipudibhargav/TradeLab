package com.tradelab.services;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tradelab.dto.AssetPrice;
import com.tradelab.dto.TradeDTOs.*;
import com.tradelab.entities.*;
import com.tradelab.repositories.*;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class TradeService {

    private static final Logger logger = LoggerFactory.getLogger(TradeService.class);
    private static final String REDIS_PRICES_KEY = "market:prices";

    private final OrderRepository orderRepository;
    private final PositionRepository positionRepository;
    private final WalletRepository walletRepository;
    private final RedisTemplate<String, Object> redisTemplate;
    private final ObjectMapper objectMapper;
    private final PriceCacheService priceCacheService;

    /**
     * Places a new paper trading order.
     */
    @Transactional
    public OrderResponse placeOrder(User user, OrderRequest request) {
        // 1. Fetch current price if it's a MARKET order
        BigDecimal fillPrice = request.price();
        if ("MARKET".equalsIgnoreCase(request.type())) {
            fillPrice = getCurrentPriceFromCache(request.ticker());
            if (fillPrice == null) {
                throw new IllegalArgumentException("Market price unavailable for asset: " + request.ticker());
            }
        }

        // 2. Validate balance for BUY orders
        Wallet wallet = walletRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalStateException("User wallet not initialized."));

        BigDecimal orderCost = request.quantity().multiply(fillPrice);
        if ("BUY".equalsIgnoreCase(request.side()) && wallet.getBalance().compareTo(orderCost) < 0) {
            throw new IllegalArgumentException("Insufficient funds. Required: ₹" + orderCost + ", Available: ₹" + wallet.getBalance());
        }

        // 3. Validate holdings for SELL orders
        if ("SELL".equalsIgnoreCase(request.side())) {
            Optional<Position> positionOpt = positionRepository.findByUserAndTicker(user, request.ticker());
            if (positionOpt.isEmpty() || positionOpt.get().getQuantity().compareTo(request.quantity()) < 0) {
                BigDecimal available = positionOpt.map(Position::getQuantity).orElse(BigDecimal.ZERO);
                throw new IllegalArgumentException("Insufficient holdings. Required: " + request.quantity() + ", Available: " + available);
            }
        }

        // 4. Create and save order
        Order order = Order.builder()
                .user(user)
                .ticker(request.ticker().toUpperCase())
                .side(request.side().toUpperCase())
                .type(request.type().toUpperCase())
                .quantity(request.quantity())
                .price(fillPrice)
                .status("MARKET".equalsIgnoreCase(request.type()) ? "FILLED" : "PENDING")
                .timestamp(Instant.now())
                .build();

        Order saved = orderRepository.save(order);

        // 5. If MARKET order, execute fill adjustments immediately
        if ("FILLED".equals(saved.getStatus())) {
            executeFillAdjustments(saved, fillPrice);
        }

        return mapToOrderResponse(saved);
    }

    /**
     * Executes wallet balance updates and position tracking upon an order fill.
     */
    @Transactional
    public void executeFillAdjustments(Order order, BigDecimal fillPrice) {
        User user = order.getUser();
        Wallet wallet = walletRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalStateException("User wallet not initialized."));

        BigDecimal tradeVal = order.getQuantity().multiply(fillPrice);

        if ("BUY".equalsIgnoreCase(order.getSide())) {
            // Deduct from wallet
            wallet.setBalance(wallet.getBalance().subtract(tradeVal));
            walletRepository.save(wallet);

            // Update Position
            Position position = positionRepository.findByUserAndTicker(user, order.getTicker())
                    .orElse(Position.builder()
                            .user(user)
                            .ticker(order.getTicker())
                            .quantity(BigDecimal.ZERO)
                            .averagePrice(BigDecimal.ZERO)
                            .realizedPnL(BigDecimal.ZERO)
                            .build());

            BigDecimal oldQty = position.getQuantity();
            BigDecimal oldAvg = position.getAveragePrice();
            BigDecimal newQty = oldQty.add(order.getQuantity());

            BigDecimal newAvg = (oldQty.multiply(oldAvg).add(tradeVal))
                    .divide(newQty, 6, RoundingMode.HALF_UP);

            position.setQuantity(newQty);
            position.setAveragePrice(newAvg);
            position.setTimestamp(Instant.now());
            positionRepository.save(position);

            logger.info("Executed BUY fill for {}: Qty={}, Price={}", order.getTicker(), order.getQuantity(), fillPrice);

        } else if ("SELL".equalsIgnoreCase(order.getSide())) {
            // Add proceeds to wallet
            wallet.setBalance(wallet.getBalance().add(tradeVal));
            walletRepository.save(wallet);

            // Update Position
            Position position = positionRepository.findByUserAndTicker(user, order.getTicker())
                    .orElseThrow(() -> new IllegalStateException("Position missing during sell fill."));

            BigDecimal oldQty = position.getQuantity();
            BigDecimal newQty = oldQty.subtract(order.getQuantity());

            // Realized Profit = (Sell Price - Average Cost) * Quantity
            BigDecimal unitGain = fillPrice.subtract(position.getAveragePrice());
            BigDecimal tradeGain = order.getQuantity().multiply(unitGain);

            position.setRealizedPnL(position.getRealizedPnL().add(tradeGain));

            if (newQty.compareTo(BigDecimal.ZERO) == 0) {
                // Closed position completely
                positionRepository.delete(position);
            } else {
                position.setQuantity(newQty);
                position.setTimestamp(Instant.now());
                positionRepository.save(position);
            }

            logger.info("Executed SELL fill for {}: Qty={}, Price={}, Realized PnL={}", order.getTicker(), order.getQuantity(), fillPrice, tradeGain);
        }
    }

    /**
     * Cancels a pending order.
     */
    @Transactional
    public OrderResponse cancelOrder(User user, Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with id: " + orderId));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Unauthorized cancellation request.");
        }

        if (!"PENDING".equals(order.getStatus())) {
            throw new IllegalStateException("Only pending orders can be cancelled. Current status: " + order.getStatus());
        }

        order.setStatus("CANCELLED");
        order.setTimestamp(Instant.now());
        Order saved = orderRepository.save(order);
        return mapToOrderResponse(saved);
    }

    public List<OrderResponse> getOrders(User user) {
        return orderRepository.findByUser(user).stream()
                .map(this::mapToOrderResponse)
                .toList();
    }

    public List<PositionResponse> getPositions(User user) {
        return positionRepository.findByUser(user).stream()
                .map(this::mapToPositionResponse)
                .toList();
    }

    private BigDecimal getCurrentPriceFromCache(String ticker) {
        List<AssetPrice> prices = null;
        try {
            Object cached = redisTemplate.opsForValue().get(REDIS_PRICES_KEY);
            if (cached != null) {
                if (cached instanceof List) {
                    prices = objectMapper.convertValue(cached, new TypeReference<List<AssetPrice>>() {});
                } else {
                    prices = objectMapper.readValue(cached.toString(), new TypeReference<List<AssetPrice>>() {});
                }
            }
        } catch (Exception e) {
            logger.warn("Failed to read price cache from Redis: {}", e.getMessage());
        }

        if (prices == null || prices.isEmpty()) {
            prices = priceCacheService.getPrices();
        }

        return prices.stream()
                .filter(p -> p.ticker().equalsIgnoreCase(ticker) || p.id().equalsIgnoreCase(ticker))
                .map(AssetPrice::price)
                .findFirst()
                .orElse(null);
    }

    private OrderResponse mapToOrderResponse(Order o) {
        return new OrderResponse(
                o.getId(),
                o.getTicker(),
                o.getSide(),
                o.getType(),
                o.getQuantity(),
                o.getPrice(),
                o.getStatus(),
                o.getTimestamp()
        );
    }

    private PositionResponse mapToPositionResponse(Position p) {
        return new PositionResponse(
                p.getId(),
                p.getTicker(),
                p.getQuantity(),
                p.getAveragePrice(),
                p.getRealizedPnL(),
                p.getTimestamp()
        );
    }
}
