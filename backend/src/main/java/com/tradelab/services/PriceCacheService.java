package com.tradelab.services;

import com.tradelab.dto.AssetPrice;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class PriceCacheService {

    private final List<AssetPrice> cachedPrices = new CopyOnWriteArrayList<>();

    public void cachePrices(List<AssetPrice> prices) {
        cachedPrices.clear();
        cachedPrices.addAll(prices);
    }

    public List<AssetPrice> getPrices() {
        return cachedPrices;
    }
}
