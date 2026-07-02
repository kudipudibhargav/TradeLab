package com.tradelab.dto;

import java.util.List;

public class AnalyticsDTO {

    public record CategoryPercentage(
            String category,
            double percentage,
            int tradeCount
    ) {}

    public record AnalyticsResponse(
            double sharpeRatio,
            double sortinoRatio,
            double maxDrawdown,      // Maximum peak-to-trough drop percentage
            double profitFactor,
            double winRate,
            int totalTrades,
            double averageWin,
            double averageLoss,
            List<CategoryPercentage> categoryMix,
            List<Double> equityTimeline
    ) {}
}
