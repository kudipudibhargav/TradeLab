package com.tradelab.websocket;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.util.Set;
import java.util.concurrent.CopyOnWriteArraySet;

@Component
public class MarketWebSocketHandler extends TextWebSocketHandler {

    private static final Logger logger = LoggerFactory.getLogger(MarketWebSocketHandler.class);

    // Thread-safe session pool
    private final Set<WebSocketSession> sessions = new CopyOnWriteArraySet<>();

    // Reference to send initial values. Updated by simulator.
    private String latestPricesJson = "[]";

    public void setLatestPricesJson(String latestPricesJson) {
        this.latestPricesJson = latestPricesJson;
    }

    @Override
    public void afterConnectionEstablished(@NonNull WebSocketSession session) {
        sessions.add(session);
        logger.info("New WebSocket connection established: {}", session.getId());
        
        // Push initial prices list immediately on connect
        try {
            session.sendMessage(new TextMessage(latestPricesJson));
        } catch (IOException e) {
            logger.error("Failed to send initial prices payload: {}", e.getMessage());
        }
    }

    @Override
    public void afterConnectionClosed(@NonNull WebSocketSession session, @NonNull CloseStatus status) {
        sessions.remove(session);
        logger.info("WebSocket connection closed: {} (Status: {})", session.getId(), status.getCode());
    }

    public void broadcastPrices(String pricesJson) {
        this.latestPricesJson = pricesJson;
        
        if (sessions.isEmpty()) {
            return;
        }

        TextMessage message = new TextMessage(pricesJson);
        for (WebSocketSession session : sessions) {
            if (session.isOpen()) {
                try {
                    session.sendMessage(message);
                } catch (IOException e) {
                    logger.error("Failed to broadcast message to session {}: {}", session.getId(), e.getMessage());
                    sessions.remove(session);
                }
            }
        }
    }
}
