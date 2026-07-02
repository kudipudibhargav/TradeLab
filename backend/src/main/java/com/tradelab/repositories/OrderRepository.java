package com.tradelab.repositories;

import com.tradelab.entities.Order;
import com.tradelab.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUser(User user);
    List<Order> findByUserAndStatus(User user, String status);
    List<Order> findByStatus(String status);
}
