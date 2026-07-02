package com.tradelab.controllers;

import com.tradelab.dto.CandleDTO;
import com.tradelab.services.ChartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/charts")
@RequiredArgsConstructor
public class ChartController {

    private final ChartService chartService;

    @GetMapping("/history")
    public ResponseEntity<List<CandleDTO>> getChartHistory(
            @RequestParam(defaultValue = "NIFTY") String ticker,
            @RequestParam(defaultValue = "5m") String timeframe
    ) {
        List<CandleDTO> history = chartService.getChartHistory(ticker, timeframe);
        return ResponseEntity.ok(history);
    }
}
