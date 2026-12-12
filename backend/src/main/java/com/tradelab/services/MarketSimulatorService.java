package com.tradelab.services;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tradelab.dto.AssetPrice;
import com.tradelab.websocket.MarketWebSocketHandler;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.InitializingBean;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Service
@EnableScheduling
@RequiredArgsConstructor
public class MarketSimulatorService implements InitializingBean {

    private static final Logger logger = LoggerFactory.getLogger(MarketSimulatorService.class);
    private static final String REDIS_PRICES_KEY = "market:prices";

    private final MarketWebSocketHandler webSocketHandler;
    /** Optional - absent when tradelab.redis.enabled is not true. */
    private final ObjectProvider<RedisTemplate<String, Object>> redisTemplateProvider;
    private final ObjectMapper objectMapper;
    private final MatchingEngine matchingEngine;
    private final PriceCacheService priceCacheService;
    private final Random random = new Random();

    private final List<AssetPrice> activePrices = new ArrayList<>();

    @Override
    public void afterPropertiesSet() {
        initializeAssets();
    }

    private void initializeAssets() {
        // Initial setup for the 15 assets in the PRD
        activePrices.clear();

        // Indian Indices
        activePrices.add(createAsset("nifty", "NIFTY 50", "indian", "NIFTY", 23512.45, 0.82, "\u20b918,450 Cr", 2, "\u20b9"));
        activePrices.add(createAsset("banknifty", "BANK NIFTY", "indian", "BANKNIFTY", 51220.10, 1.24, "\u20b912,890 Cr", 2, "\u20b9"));
        activePrices.add(createAsset("sensex", "SENSEX", "indian", "SENSEX", 77310.80, 0.76, "\u20b93,420 Cr", 2, "\u20b9"));
        activePrices.add(createAsset("finnifty", "FIN NIFTY", "indian", "FINNIFTY", 23150.35, -0.15, "\u20b96,150 Cr", 2, "\u20b9"));
        activePrices.add(createAsset("midcap", "MIDCAP 50", "indian", "MIDCAP", 12430.60, 0.94, "\u20b91,850 Cr", 2, "\u20b9"));

        // Forex
        activePrices.add(createAsset("usdinr", "USD/INR", "forex", "USDINR", 83.54, 0.05, "$8.4B", 4, "\u20b9"));
        activePrices.add(createAsset("eurinr", "EUR/INR", "forex", "EURINR", 89.32, -0.12, "$5.1B", 4, "\u20b9"));
        activePrices.add(createAsset("gbpinr", "GBP/INR", "forex", "GBPINR", 105.74, 0.22, "$3.9B", 4, "\u20b9"));
        activePrices.add(createAsset("jpyinr", "JPY/INR", "forex", "JPYINR", 0.5234, -0.45, "$1.2B", 4, "\u20b9"));

        // Crypto
        activePrices.add(createAsset("btc", "Bitcoin", "crypto", "BTC", 61245.0, 3.42, "$28.4B", 2, "$"));
        activePrices.add(createAsset("eth", "Ethereum", "crypto", "ETH", 3382.4, 2.15, "$14.2B", 2, "$"));
        activePrices.add(createAsset("sol", "Solana", "crypto", "SOL", 138.65, 5.72, "$4.1B", 2, "$"));
        activePrices.add(createAsset("xrp", "XRP", "crypto", "XRP", 0.4782, -0.85, "$1.8B", 4, "$"));
        activePrices.add(createAsset("bnb", "BNB", "crypto", "BNB", 574.30, 1.08, "$2.2B", 2, "$"));
        activePrices.add(createAsset("doge", "Dogecoin", "crypto", "DOGE", 0.1224, -2.34, "$890M", 4, "$"));

        saveAndBroadcast();
    }

    private AssetPrice createAsset(String id, String name, String category, String ticker, double basePrice, double change, String volume, int decimals, String symbol) {
        BigDecimal bdPrice = BigDecimal.valueOf(basePrice);

        // Generate a mock initial sparkline curve
        List<BigDecimal> sparkline = new ArrayList<>();
        double current = basePrice;
        for (int i = 0; i < 15; i++) {
            current = current + (random.nextDouble() - 0.49) * (basePrice * 0.003);
            sparkline.add(BigDecimal.valueOf(current).setScale(decimals, RoundingMode.HALF_UP));
        }

        return new AssetPrice(
                id, name, category, ticker,
                bdPrice.setScale(decimals, RoundingMode.HALF_UP),
                BigDecimal.valueOf(change).setScale(2, RoundingMode.HALF_UP),
                volume, sparkline, decimals, symbol
        );
    }

    @Scheduled(fixedRate = 250) // Runs every 250ms
    public void tickPrices() {
        if (activePrices.isEmpty()) {
            return;
        }

        // Randomly select 2 assets to update on this tick (creates realistic staggered ticks)
        int tickCount = 2 + random.nextInt(3); // 2 to 4 ticks per cycle
        for (int i = 0; i < tickCount; i++) {
            int targetIdx = random.nextInt(activePrices.size());
            AssetPrice current = activePrices.get(targetIdx);

            // Generate a random walk step (-0.05% to +0.05% price change)
            double percent = (random.nextDouble() - 0.485) * 0.08; // Slight positive bias in drift
            BigDecimal multiplier = BigDecimal.valueOf(1 + (percent / 100));
            BigDecimal newPrice = current.price().multiply(multiplier).setScale(current.decimals(), RoundingMode.HALF_UP);

            // Calculate overall percentage change
            BigDecimal priceDiff = newPrice.subtract(current.price());
            BigDecimal changeDiff = priceDiff.divide(current.price(), 6, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100));
            BigDecimal newChange = current.change().add(changeDiff).setScale(2, RoundingMode.HALF_UP);

            // Shift sparkline
            List<BigDecimal> newSparkline = new ArrayList<>(current.sparkline());
            if (!newSparkline.isEmpty()) {
                newSparkline.remove(0);
            }
            newSparkline.add(newPrice);

            // Update details
            AssetPrice updated = new AssetPrice(
                    current.id(), current.name(), current.category(), current.ticker(),
                    newPrice, newChange, current.volume(), newSparkline,
                    current.decimals(), current.symbol()
            );

            activePrices.set(targetIdx, updated);
        }

        // Match limit/stop orders against the newly ticked prices.
        // Never let a matching failure kill the scheduled tick.
        try {
            matchingEngine.matchPendingOrders(List.copyOf(activePrices));
        } catch (Exception e) {
            logger.error("Matching engine pass failed: {}", e.getMessage());
        }

        saveAndBroadcast();
    }

    private void saveAndBroadcast() {
        try {
            // In-memory cache is the reliable layer (used for order fills)
            priceCacheService.cachePrices(activePrices);

            // 1. Serialize to JSON
            String json = objectMapper.writeValueAsString(activePrices);

            // 2. Optionally mirror into Redis when it is enabled AND reachable
            RedisTemplate<String, Object> redisTemplate = redisTemplateProvider.getIfAvailable();
            if (redisTemplate != null) {
                try {
                    redisTemplate.opsForValue().set(REDIS_PRICES_KEY, activePrices);
                } catch (Exception re) {
                    // Suppress Redis connection logs to avoid log spam
                }
            }

            // 3. Broadcast to all active WebSocket sessions
            webSocketHandler.broadcastPrices(json);

        } catch (Exception e) {
            logger.error("Error broadcasting market updates: {}", e.getMessage());
        }
    }
}
