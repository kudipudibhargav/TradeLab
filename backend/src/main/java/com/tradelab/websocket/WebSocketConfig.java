package com.tradelab.websocket;

import com.tradelab.security.WebSecurityConfig;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketConfigurer {

    private final MarketWebSocketHandler marketWebSocketHandler;

    @Value("${tradelab.cors.allowed-origins:}")
    private String extraAllowedOrigins;

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        // Same origin list as the REST CORS config, so a deployed frontend can connect.
        registry.addHandler(marketWebSocketHandler, "/ws/market")
                .setAllowedOriginPatterns(WebSecurityConfig.buildAllowedOrigins(extraAllowedOrigins).toArray(new String[0]));
    }
}
