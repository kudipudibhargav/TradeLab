package com.tradelab.services;

import com.tradelab.dto.BacktestDTOs.*;
import com.tradelab.dto.CandleDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BacktestService {

    private final ChartService chartService;

    /**
     * Executes a historical backtest for a strategy over an asset series.
     */
    public BacktestResponse runBacktest(String ticker, String timeframe, String strategy) {
        // 1. Load deterministic historical wicks (120 candles)
        List<CandleDTO> candles = chartService.getChartHistory(ticker, timeframe);

        List<StrategyTrade> trades = new ArrayList<>();
        List<Double> equityCurve = new ArrayList<>();

        double initialCapital = 100000.0;
        double capital = initialCapital;
        double positionQty = 0.0;
        double positionCost = 0.0;
        
        equityCurve.add(capital);

        int tradeIdCounter = 1;
        boolean hasPosition = false;

        // Skip first 20 candles to allow moving averages to settle
        for (int i = 20; i < candles.size(); i++) {
            CandleDTO current = candles.get(i);
            double closePrice = current.close().doubleValue();
            String timestamp = current.timestamp().toString();

            // Fetch indicators
            double emaVal = current.ema() != null ? current.ema().doubleValue() : closePrice;
            double smaVal = current.sma() != null ? current.sma().doubleValue() : closePrice;
            double rsiVal = current.rsi() != null ? current.rsi().doubleValue() : 50.0;

            boolean buySignal = false;
            boolean sellSignal = false;

            // Strategy conditions
            if ("EMA_CROSSOVER".equalsIgnoreCase(strategy)) {
                // Buy when EMA crosses above SMA, Sell when it crosses below
                CandleDTO prev = candles.get(i - 1);
                double prevEma = prev.ema() != null ? prev.ema().doubleValue() : prev.close().doubleValue();
                double prevSma = prev.sma() != null ? prev.sma().doubleValue() : prev.close().doubleValue();
                
                if (prevEma <= prevSma && emaVal > smaVal) {
                    buySignal = true;
                } else if (prevEma >= prevSma && emaVal < smaVal) {
                    sellSignal = true;
                }
            } else { // RSI_MEAN_REVERSION
                // Buy when oversold (< 32), Sell when overbought (> 68)
                if (rsiVal < 32.0) {
                    buySignal = true;
                } else if (rsiVal > 68.0) {
                    sellSignal = true;
                }
            }

            // Execute trading actions
            if (buySignal && !hasPosition) {
                positionQty = capital / closePrice;
                positionCost = capital;
                capital = 0.0;
                hasPosition = true;

                trades.add(new StrategyTrade(
                        tradeIdCounter++,
                        timestamp,
                        "BUY",
                        closePrice,
                        positionQty,
                        0.0
                ));
            } else if (sellSignal && hasPosition) {
                capital = positionQty * closePrice;
                double pnl = capital - positionCost;
                hasPosition = false;

                trades.add(new StrategyTrade(
                        tradeIdCounter++,
                        timestamp,
                        "SELL",
                        closePrice,
                        positionQty,
                        pnl
                ));
                positionQty = 0.0;
            }

            // Record current equity state
            double currentEquity = hasPosition ? (positionQty * closePrice) : capital;
            equityCurve.add(currentEquity);
        }

        // Close out remaining position at the final candle if still holding
        if (hasPosition && !candles.isEmpty()) {
            double finalClose = candles.get(candles.size() - 1).close().doubleValue();
            capital = positionQty * finalClose;
            double pnl = capital - positionCost;

            trades.add(new StrategyTrade(
                    tradeIdCounter++,
                    candles.get(candles.size() - 1).timestamp().toString(),
                    "SELL",
                    finalClose,
                    positionQty,
                    pnl
            ));
            equityCurve.add(capital);
        }

        // 2. Evaluate performance statistics
        int totalTrades = trades.size();
        int wins = 0;
        double grossProfits = 0;
        double grossLosses = 0;

        for (StrategyTrade trade : trades) {
            // We only look at SELL trades to measure complete trade cycle PnLs
            if ("SELL".equalsIgnoreCase(trade.action())) {
                if (trade.pnl() > 0) {
                    wins++;
                    grossProfits += trade.pnl();
                } else {
                    grossLosses += Math.abs(trade.pnl());
                }
            }
        }

        int completedTrades = (int) trades.stream().filter(t -> "SELL".equalsIgnoreCase(t.action())).count();
        double winRate = completedTrades > 0 ? ((double) wins / completedTrades) * 100.0 : 0.0;
        double profitFactor = grossLosses > 0 ? grossProfits / grossLosses : grossProfits;
        
        double totalReturn = ((equityCurve.get(equityCurve.size() - 1) - initialCapital) / initialCapital) * 100.0;
        double maxDrawdown = calculateMaxDrawdown(equityCurve);

        return new BacktestResponse(
                totalReturn,
                winRate,
                maxDrawdown,
                profitFactor,
                completedTrades,
                equityCurve,
                trades
        );
    }

    private double calculateMaxDrawdown(List<Double> timeline) {
        if (timeline.isEmpty()) return 0.0;
        double peak = timeline.get(0);
        double maxDd = 0.0;

        for (double val : timeline) {
            if (val > peak) {
                peak = val;
            }
            double dd = ((peak - val) / peak) * 100.0;
            if (dd > maxDd) {
                maxDd = dd;
            }
        }
        return maxDd;
    }
}
