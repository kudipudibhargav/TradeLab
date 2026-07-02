package com.tradelab.dto;

import java.math.BigDecimal;
import java.time.Instant;

public class TradeDTOs {

    public record OrderRequest(
            String ticker,
            String side,       // BUY, SELL
            String type,       // MARKET, LIMIT, STOP_LOSS
            BigDecimal quantity,
            BigDecimal price   // Limit target price (null for market orders)
    ) {}

    public record OrderResponse(
            Long id,
            String ticker,
            String side,
            String type,
            BigDecimal quantity,
            BigDecimal price,
            String status,
            Instant timestamp
    ) {}

    public record PositionResponse(
            Long id,
            String ticker,
            BigDecimal quantity,
            BigDecimal averagePrice,
            BigDecimal realizedPnL,
            Instant timestamp
    ) {}
}
