package com.tradelab.dto;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;

public record AssetPrice(
        String id,
        String name,
        String category,
        String ticker,
        BigDecimal price,
        BigDecimal change,
        String volume,
        List<BigDecimal> sparkline,
        int decimals,
        String symbol
) implements Serializable {}
