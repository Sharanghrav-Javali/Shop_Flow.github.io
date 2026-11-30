package com.shop.inventory.config;

import com.shop.inventory.model.Customer;
import com.shop.inventory.model.Product;
import com.shop.inventory.repository.CustomerRepository;
import com.shop.inventory.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * Seeds some sample products and customers the FIRST time the application
 * runs (when the database is still empty). Because H2 is file-based, the data
 * then survives restarts, so this only adds records once.
 *
 * {@code CommandLineRunner.run(...)} is executed automatically by Spring Boot
 * right after the application starts.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;

    public DataInitializer(ProductRepository productRepository,
                           CustomerRepository customerRepository) {
        this.productRepository = productRepository;
        this.customerRepository = customerRepository;
    }

    @Override
    public void run(String... args) {
        if (productRepository.count() == 0) {
            productRepository.save(new Product("Basmati Rice 5kg", "GRO-001", "Groceries", 520.00, 40, 10));
            productRepository.save(new Product("Sunflower Oil 1L", "GRO-002", "Groceries", 145.00, 25, 8));
            productRepository.save(new Product("Toothpaste 150g", "PER-001", "Personal Care", 99.00, 6, 10));
            productRepository.save(new Product("Shampoo 340ml", "PER-002", "Personal Care", 210.00, 18, 6));
            productRepository.save(new Product("Notebook A4", "STA-001", "Stationery", 60.00, 120, 20));
            productRepository.save(new Product("Ball Pen (Pack of 10)", "STA-002", "Stationery", 90.00, 4, 15));
            productRepository.save(new Product("LED Bulb 9W", "ELE-001", "Electrical", 130.00, 30, 10));
            productRepository.save(new Product("Extension Board", "ELE-002", "Electrical", 450.00, 9, 5));
        }

        if (customerRepository.count() == 0) {
            customerRepository.save(new Customer("Ravi Kumar", "9876543210", "ravi@example.com", "12, MG Road, Bengaluru"));
            customerRepository.save(new Customer("Anita Sharma", "9811122233", "anita@example.com", "45, Park Street, Kolkata"));
            customerRepository.save(new Customer("Mohammed Irfan", "9123456780", "irfan@example.com", "7, Charminar Road, Hyderabad"));
            customerRepository.save(new Customer("Walk-in Customer", "-", "-", "Counter sale"));
        }
    }
}
