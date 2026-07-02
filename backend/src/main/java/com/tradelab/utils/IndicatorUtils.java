package com.tradelab.utils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

public class IndicatorUtils {

    /**
     * Calculates Simple Moving Average (SMA) for the given values and period.
     */
    public static List<BigDecimal> calculateSMA(List<BigDecimal> values, int period) {
        List<BigDecimal> sma = new ArrayList<>();
        
        for (int i = 0; i < values.size(); i++) {
            if (i < period - 1) {
                sma.add(null);
                continue;
            }
            
            BigDecimal sum = BigDecimal.ZERO;
            for (int j = 0; j < period; j++) {
                sum = sum.add(values.get(i - j));
            }
            
            sma.add(sum.divide(BigDecimal.valueOf(period), 6, RoundingMode.HALF_UP));
        }
        
        return sma;
    }

    /**
     * Calculates Exponential Moving Average (EMA) for the given values and period.
     */
    public static List<BigDecimal> calculateEMA(List<BigDecimal> values, int period) {
        List<BigDecimal> ema = new ArrayList<>();
        if (values.isEmpty()) return ema;

        double multiplier = 2.0 / (period + 1.0);
        BigDecimal bdMultiplier = BigDecimal.valueOf(multiplier);
        BigDecimal bdOneMinusMultiplier = BigDecimal.valueOf(1.0 - multiplier);

        // First value uses SMA as starting point
        List<BigDecimal> sma = calculateSMA(values, period);
        BigDecimal currentEma = null;

        for (int i = 0; i < values.size(); i++) {
            if (i < period - 1) {
                ema.add(null);
                continue;
            }
            
            if (currentEma == null) {
                currentEma = sma.get(i);
            } else {
                BigDecimal todayValue = values.get(i);
                currentEma = (todayValue.multiply(bdMultiplier))
                        .add(currentEma.multiply(bdOneMinusMultiplier))
                        .setScale(6, RoundingMode.HALF_UP);
            }
            
            ema.add(currentEma);
        }

        return ema;
    }

    /**
     * Calculates Bollinger Bands (Middle, Upper, Lower) for a 20-period close values series.
     */
    public static List<BollingerBand> calculateBollingerBands(List<BigDecimal> values, int period, double stdDevMultiplier) {
        List<BollingerBand> bands = new ArrayList<>();
        List<BigDecimal> sma = calculateSMA(values, period);

        for (int i = 0; i < values.size(); i++) {
            if (i < period - 1 || sma.get(i) == null) {
                bands.add(new BollingerBand(null, null, null));
                continue;
            }

            BigDecimal middle = sma.get(i);
            
            // Calculate Standard Deviation over the period
            double varianceSum = 0.0;
            double mean = middle.doubleValue();
            for (int j = 0; j < period; j++) {
                double diff = values.get(i - j).doubleValue() - mean;
                varianceSum += diff * diff;
            }
            
            double standardDeviation = Math.sqrt(varianceSum / period);
            BigDecimal offset = BigDecimal.valueOf(standardDeviation * stdDevMultiplier);

            BigDecimal upper = middle.add(offset).setScale(6, RoundingMode.HALF_UP);
            BigDecimal lower = middle.subtract(offset).setScale(6, RoundingMode.HALF_UP);

            bands.add(new BollingerBand(middle, upper, lower));
        }

        return bands;
    }

    /**
     * Calculates Relative Strength Index (RSI) for a 14-period close values series.
     */
    public static List<BigDecimal> calculateRSI(List<BigDecimal> values, int period) {
        List<BigDecimal> rsi = new ArrayList<>();
        if (values.size() <= period) {
            for (int i = 0; i < values.size(); i++) rsi.add(null);
            return rsi;
        }

        // Initialize change arrays
        double[] gains = new double[values.size()];
        double[] losses = new double[values.size()];

        for (int i = 1; i < values.size(); i++) {
            double difference = values.get(i).doubleValue() - values.get(i - 1).doubleValue();
            gains[i] = Math.max(0, difference);
            losses[i] = Math.max(0, -difference);
        }

        double avgGain = 0;
        double avgLoss = 0;

        // First RSI step: SMA of gains and losses over the period
        for (int i = 1; i <= period; i++) {
            avgGain += gains[i];
            avgLoss += losses[i];
        }
        avgGain /= period;
        avgLoss /= period;

        // Set nulls for first elements
        for (int i = 0; i < period; i++) {
            rsi.add(null);
        }

        // Add first RSI value
        rsi.add(calculateRsiVal(avgGain, avgLoss));

        // Subsequent steps: smoothed EMA of gains/losses
        for (int i = period + 1; i < values.size(); i++) {
            avgGain = (avgGain * (period - 1) + gains[i]) / period;
            avgLoss = (avgLoss * (period - 1) + losses[i]) / period;
            rsi.add(calculateRsiVal(avgGain, avgLoss));
        }

        return rsi;
    }

    private static BigDecimal calculateRsiVal(double avgGain, double avgLoss) {
        if (avgLoss == 0) {
            return BigDecimal.valueOf(100.0).setScale(2, RoundingMode.HALF_UP);
        }
        double rs = avgGain / avgLoss;
        double rsiVal = 100.0 - (100.0 / (1.0 + rs));
        return BigDecimal.valueOf(rsiVal).setScale(2, RoundingMode.HALF_UP);
    }

    public record BollingerBand(BigDecimal middle, BigDecimal upper, BigDecimal lower) {}
}
