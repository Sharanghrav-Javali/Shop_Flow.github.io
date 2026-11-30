package com.shop.inventory.service;

import com.shop.inventory.model.Product;
import com.shop.inventory.repository.ProductRepository;
import org.springframework.stereotype.Service;
import java.util.List;

/**
 * Business logic for products.
 *
 * IMPLEMENTS {@link GenericService}, so it must provide findAll, findById,
 * save and deleteById. It also adds product-specific behaviour (search,
 * stock updates, low-stock list).
 *
 * {@code @Service} marks this as a Spring-managed component so it can be
 * injected into controllers automatically.
 */
@Service
public class ProductService implements GenericService<Product, Long> {

    private final ProductRepository productRepository;

    // CONSTRUCTOR injection: Spring passes in the repository for us.
    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Override
    public List<Product> findAll() {
        return productRepository.findAll();
    }

    @Override
    public Product findById(Long id) {
        // orElse(null): return the product if found, otherwise null.
        return productRepository.findById(id).orElse(null);
    }

    @Override
    public Product save(Product product) {
        return productRepository.save(product);
    }

    @Override
    public void deleteById(Long id) {
        productRepository.deleteById(id);
    }

    // ----- Product-specific methods -----

    /** Search by numeric ID (if the keyword is a number) or by name. */
    public List<Product> search(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return findAll();
        }
        // If the keyword is a number, try to find by ID first.
        if (keyword.matches("\\d+")) {
            Product byId = findById(Long.parseLong(keyword));
            if (byId != null) {
                return List.of(byId);
            }
        }
        return productRepository.findByNameContainingIgnoreCase(keyword);
    }

    /** Products that have reached their low-stock threshold. */
    public List<Product> findLowStock() {
        // We compare each product to its own threshold in Java because the
        // threshold can differ per product.
        return productRepository.findAll().stream()
                .filter(Product::isLowStock)
                .toList();
    }

    /** Set the stock to an exact new value (used by the inventory screen). */
    public Product updateStock(Long productId, int newStock) {
        Product product = findById(productId);
        if (product == null) {
            throw new IllegalArgumentException("Product not found: " + productId);
        }
        if (newStock < 0) {
            throw new IllegalArgumentException("Stock cannot be negative");
        }
        product.setStock(newStock);
        return productRepository.save(product);
    }

    /** Reduce stock after a sale. Prevents selling more than is available. */
    public void reduceStock(Long productId, int quantity) {
        Product product = findById(productId);
        if (product == null) {
            throw new IllegalArgumentException("Product not found: " + productId);
        }
        if (quantity > product.getStock()) {
            throw new IllegalArgumentException(
                    "Not enough stock for " + product.getName()
                            + ". Available: " + product.getStock() + ", requested: " + quantity);
        }
        product.setStock(product.getStock() - quantity);
        productRepository.save(product);
    }

    public long countProducts() {
        return productRepository.count();
    }

    public int totalStock() {
        return productRepository.findAll().stream()
                .mapToInt(Product::getStock)
                .sum();
    }
}
