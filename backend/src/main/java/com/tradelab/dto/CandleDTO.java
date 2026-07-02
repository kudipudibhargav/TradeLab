package com.tradelab.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record CandleDTO(
        Instant timestamp,
        BigDecimal open,
        BigDecimal high,
        BigDecimal low,
        BigDecimal close,
        BigDecimal volume,
        // Indicators (can be null for early periods)
        BigDecimal sma,
        BigDecimal ema,
        BigDecimal rsi,
        BigDecimal bbUpper,
        BigDecimal bbMiddle,
        BigDecimal bbLower
) {}
