package com.shop.inventory.repository;

import com.shop.inventory.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

/**
 * Repository for Customer. Spring generates the implementation automatically.
 */
public interface CustomerRepository extends JpaRepository<Customer, Long> {

    // Search by name OR phone, case-insensitive.
    List<Customer> findByNameContainingIgnoreCaseOrPhoneContaining(String name, String phone);
}
