package com.tradelab.services;

import com.tradelab.dto.CandleDTO;
import com.tradelab.utils.IndicatorUtils;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;

@Service
public class ChartService {

    /**
     * Generates a deterministic list of historical candles with indicator values.
     */
    public List<CandleDTO> getChartHistory(String ticker, String timeframe) {
        int length = 120; // Generate 120 historical candles
        
        // Use hash of ticker to seed Random, making it completely deterministic on refresh
        long seed = ticker.hashCode();
        Random seededRandom = new Random(seed);

        // Determine base price based on asset ticker
        double basePrice = getBasePriceForTicker(ticker);
        double volatility = getVolatilityForTicker(ticker);

        List<BigDecimal> opens = new ArrayList<>();
        List<BigDecimal> closes = new ArrayList<>();
        List<BigDecimal> highs = new ArrayList<>();
        List<BigDecimal> lows = new ArrayList<>();
        List<BigDecimal> volumes = new ArrayList<>();
        List<Instant> timestamps = new ArrayList<>();

        // Spacing duration
        Duration interval = getTimeframeInterval(timeframe);
        Instant now = Instant.now();

        double currentPrice = basePrice;
        
        for (int i = 0; i < length; i++) {
            double open = currentPrice;
            
            // Random walk close
            double percent = (seededRandom.nextDouble() - 0.495) * volatility;
            double close = open * (1 + (percent / 100));

            // Wicks
            double maxOC = Math.max(open, close);
            double minOC = Math.min(open, close);
            double high = maxOC + (seededRandom.nextDouble() * open * (volatility * 0.4 / 100));
            double low = minOC - (seededRandom.nextDouble() * open * (volatility * 0.4 / 100));

            // Volume
            double volume = (100 + seededRandom.nextInt(900)) * (basePrice * 0.05);

            opens.add(BigDecimal.valueOf(open).setScale(4, RoundingMode.HALF_UP));
            closes.add(BigDecimal.valueOf(close).setScale(4, RoundingMode.HALF_UP));
            highs.add(BigDecimal.valueOf(high).setScale(4, RoundingMode.HALF_UP));
            lows.add(BigDecimal.valueOf(low).setScale(4, RoundingMode.HALF_UP));
            volumes.add(BigDecimal.valueOf(volume).setScale(2, RoundingMode.HALF_UP));
            
            // Timestamp moving backward from now
            timestamps.add(now.minus(interval.multipliedBy(length - 1 - i)));

            currentPrice = close;
        }

        // Calculate indicators
        List<BigDecimal> sma = IndicatorUtils.calculateSMA(closes, 20);
        List<BigDecimal> ema = IndicatorUtils.calculateEMA(closes, 20);
        List<BigDecimal> rsi = IndicatorUtils.calculateRSI(closes, 14);
        List<IndicatorUtils.BollingerBand> bb = IndicatorUtils.calculateBollingerBands(closes, 20, 2.0);

        // Combine into CandleDTO
        List<CandleDTO> history = new ArrayList<>();
        for (int i = 0; i < length; i++) {
            IndicatorUtils.BollingerBand bBand = bb.get(i);
            history.add(new CandleDTO(
                    timestamps.get(i),
                    opens.get(i),
                    highs.get(i),
                    lows.get(i),
                    closes.get(i),
                    volumes.get(i),
                    sma.get(i),
                    ema.get(i),
                    rsi.get(i),
                    bBand.upper(),
                    bBand.middle(),
                    bBand.lower()
            ));
        }

        return history;
    }

    private double getBasePriceForTicker(String ticker) {
        return switch (ticker.toUpperCase()) {
            case "NIFTY" -> 23500.0;
            case "BANKNIFTY" -> 51000.0;
            case "SENSEX" -> 77000.0;
            case "USDINR" -> 83.5;
            case "EURINR" -> 89.3;
            case "GBPINR" -> 105.7;
            case "BTC" -> 61000.0;
            case "ETH" -> 3300.0;
            case "SOL" -> 138.0;
            default -> 100.0;
        };
    }

    private double getVolatilityForTicker(String ticker) {
        return switch (ticker.toUpperCase()) {
            case "BTC", "SOL", "ETH" -> 1.8; // High volatility crypto
            case "NIFTY", "BANKNIFTY", "SENSEX" -> 0.4; // Med volatility index
            case "USDINR", "EURINR" -> 0.08; // Low volatility forex
            default -> 0.8;
        };
    }

    private Duration getTimeframeInterval(String timeframe) {
        return switch (timeframe.toLowerCase()) {
            case "1m" -> Duration.ofMinutes(1);
            case "5m" -> Duration.ofMinutes(5);
            case "15m" -> Duration.ofMinutes(15);
            case "1h" -> Duration.ofHours(1);
            case "1d" -> Duration.ofDays(1);
            default -> Duration.ofMinutes(5);
        };
    }
}
