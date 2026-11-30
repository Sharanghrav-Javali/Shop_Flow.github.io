package com.shop.inventory.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * A Product sold by the shop.
 *
 * Demonstrates ENCAPSULATION: all fields are private and are protected by
 * getters/setters. The setters contain simple validation so the object can
 * never fall into an invalid state (for example, negative price or stock).
 */
@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private String sku;        // Stock Keeping Unit - a short product code

    private String category;

    private double price;

    private int stock;

    // When stock falls to or below this number, we flag the product as low.
    private int lowStockThreshold = 5;

    /** No-argument CONSTRUCTOR required by JPA. */
    public Product() {
    }

    /** Parameterized CONSTRUCTOR for creating products quickly in code. */
    public Product(String name, String sku, String category, double price, int stock, int lowStockThreshold) {
        this.name = name;
        this.sku = sku;
        this.category = category;
        this.price = price;
        this.stock = stock;
        this.lowStockThreshold = lowStockThreshold;
    }

    /**
     * Business behaviour that belongs to the object itself.
     * A Product knows whether it is running low on stock.
     */
    public boolean isLowStock() {
        return stock <= lowStockThreshold;
    }

    // ----- Getters and setters with validation (ENCAPSULATION) -----
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getSku() {
        return sku;
    }

    public void setSku(String sku) {
        this.sku = sku;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public double getPrice() {
        return price;
    }

    public void setPrice(double price) {
        // Validation: never allow a negative price.
        if (price < 0) {
            throw new IllegalArgumentException("Price cannot be negative");
        }
        this.price = price;
    }

    public int getStock() {
        return stock;
    }

    public void setStock(int stock) {
        // Validation: never allow negative stock.
        if (stock < 0) {
            throw new IllegalArgumentException("Stock cannot be negative");
        }
        this.stock = stock;
    }

    public int getLowStockThreshold() {
        return lowStockThreshold;
    }

    public void setLowStockThreshold(int lowStockThreshold) {
        this.lowStockThreshold = lowStockThreshold;
    }
}
