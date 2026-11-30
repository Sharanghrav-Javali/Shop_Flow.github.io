package com.shop.inventory.repository;

import com.shop.inventory.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

/**
 * INTERFACE demonstration (Spring Data JPA).
 *
 * We only DECLARE this interface - we never write the implementation.
 * At start-up, Spring automatically creates a class that implements it and
 * provides ready-made database methods such as save(), findAll(), findById()
 * and deleteById().
 *
 * By following Spring's naming rules, we can add our own query methods just by
 * naming them correctly - Spring writes the SQL for us.
 */
public interface ProductRepository extends JpaRepository<Product, Long> {

    // SELECT * FROM products WHERE lower(name) LIKE %keyword%
    List<Product> findByNameContainingIgnoreCase(String keyword);

    // Products whose stock is at or below the given number (low stock list).
    List<Product> findByStockLessThanEqual(int threshold);
}
