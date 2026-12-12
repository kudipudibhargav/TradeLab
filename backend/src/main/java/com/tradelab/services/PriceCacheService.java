package com.tradelab.services;

import com.tradelab.dto.AssetPrice;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Always-available in-memory price cache.
 *
 * Used as the source of truth for order fills, so paper trading keeps working
 * when Redis (the optional second-level cache) is not running.
 */
@Service
public class PriceCacheService {

    private final List<AssetPrice> cachedPrices = new CopyOnWriteArrayList<>();

    public void cachePrices(List<AssetPrice> prices) {
        cachedPrices.clear();
        cachedPrices.addAll(prices);
    }

    public List<AssetPrice> getPrices() {
        return List.copyOf(cachedPrices);
    }
}
