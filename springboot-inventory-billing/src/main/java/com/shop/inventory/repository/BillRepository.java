package com.shop.inventory.repository;

import com.shop.inventory.model.Bill;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

/**
 * Repository for Bill (invoices / sales records).
 */
public interface BillRepository extends JpaRepository<Bill, Long> {

    // Most recent bills first (used on the dashboard and sales page).
    List<Bill> findAllByOrderByCreatedAtDesc();
}
