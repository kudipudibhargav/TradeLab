package com.tradelab.controllers;

import com.tradelab.dto.BacktestDTOs.*;
import com.tradelab.dto.CandleDTO;
import com.tradelab.services.BacktestService;
import com.tradelab.services.ChartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class BacktestController {

    private final BacktestService backtestService;
    private final ChartService chartService;

    @PostMapping("/backtest/run")
    public ResponseEntity<BacktestResponse> runBacktest(@RequestBody BacktestRequest request) {
        BacktestResponse response = backtestService.runBacktest(
                request.ticker(),
                request.timeframe(),
                request.strategy()
        );
        return ResponseEntity.ok(response);
    }

    @GetMapping("/replay/candles")
    public ResponseEntity<List<CandleDTO>> getReplayCandles(
            @RequestParam(defaultValue = "BTC") String ticker,
            @RequestParam(defaultValue = "5m") String timeframe
    ) {
        List<CandleDTO> candles = chartService.getChartHistory(ticker, timeframe);
        return ResponseEntity.ok(candles);
    }
}
