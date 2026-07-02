package com.tradelab.dto;

import java.util.List;

public class BacktestDTOs {

    public record BacktestRequest(
            String ticker,
            String timeframe,
            String strategy // EMA_CROSSOVER, RSI_MEAN_REVERSION
    ) {}

    public record StrategyTrade(
            int id,
            String timestamp,
            String action, // BUY, SELL
            double price,
            double quantity,
            double pnl
    ) {}

    public record BacktestResponse(
            double totalReturn,
            double winRate,
            double maxDrawdown,
            double profitFactor,
            int totalTrades,
            List<Double> equityCurve,
            List<StrategyTrade> trades
    ) {}
}
